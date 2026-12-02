import type { NecoPinType } from '../constants/necoPinConfig';

const NECO_DEVICE_ID_LS_KEY = 'efado_neco_device_id';
const NECO_PIN_ACTIVATION_LS_KEY = 'efado_neco_pin_activation';
const NECO_DEMO_COUNT_LS_KEY = 'efado_neco_demo_answered_count';
const NECO_IDB_NAME = 'efado_neco_cbt_offline_db';
const NECO_IDB_STORE_META = 'metadata';

export const NECO_DEMO_FREE_QUESTION_LIMIT = 10;

export interface LocalNecoPinActivation {
  pin: string;
  type: NecoPinType;
  name: string;
  phone: string;
  deviceId: string;
  durationDays: number;
  durationLabel: string;
  activatedAt: string;
  expiresAt: string;
  verifiedOnlineAt: string;
}

export interface NecoPinLicenseEvaluation {
  hasActivation: boolean;
  isActive: boolean;
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number;
  formattedExpiry: string;
  activation: LocalNecoPinActivation | null;
}

function writeMetaToIdb(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !('indexedDB' in window)) return;
    const req = window.indexedDB.open(NECO_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('subjects')) {
        db.createObjectStore('subjects', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(NECO_IDB_STORE_META)) {
        db.createObjectStore(NECO_IDB_STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction(NECO_IDB_STORE_META, 'readwrite');
        tx.objectStore(NECO_IDB_STORE_META).put({ key, value });
        tx.oncomplete = () => db.close();
      } catch {
        db.close();
      }
    };
  } catch {
    // ignore IndexedDB optional mirror failure
  }
}

export function getOrCreateNecoDeviceId(): string {
  try {
    const existing = localStorage.getItem(NECO_DEVICE_ID_LS_KEY);
    if (existing && existing.length >= 8) {
      return existing;
    }
  } catch {
    // ignore
  }

  let randomPart = '';
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(8);
    window.crypto.getRandomValues(arr);
    randomPart = Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } else {
    randomPart = Math.random().toString(36).slice(2, 14).toUpperCase();
  }

  const newId = `EFNDEV-${randomPart}`;
  try {
    localStorage.setItem(NECO_DEVICE_ID_LS_KEY, newId);
  } catch {
    // ignore
  }
  writeMetaToIdb('device_id', newId);
  return newId;
}

export function saveLocalNecoPinActivation(activation: LocalNecoPinActivation): void {
  try {
    localStorage.setItem(NECO_PIN_ACTIVATION_LS_KEY, JSON.stringify(activation));
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', activation);
}

export function clearLocalNecoPinActivation(): void {
  try {
    localStorage.removeItem(NECO_PIN_ACTIVATION_LS_KEY);
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', null);
}

export function readLocalNecoPinActivation(): LocalNecoPinActivation | null {
  try {
    const raw = localStorage.getItem(NECO_PIN_ACTIVATION_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalNecoPinActivation;
    const currentDeviceId = getOrCreateNecoDeviceId();
    if (!parsed || !parsed.pin || !parsed.expiresAt || parsed.deviceId !== currentDeviceId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function evaluateNecoPinLicense(): NecoPinLicenseEvaluation {
  const activation = readLocalNecoPinActivation();
  if (!activation) {
    return {
      hasActivation: false,
      isActive: false,
      isExpired: false,
      isExpiringSoon: false,
      daysRemaining: 0,
      formattedExpiry: '',
      activation: null,
    };
  }

  const nowMs = Date.now();
  const expiresMs = new Date(activation.expiresAt).getTime();
  if (!Number.isFinite(expiresMs) || nowMs >= expiresMs) {
    return {
      hasActivation: true,
      isActive: false,
      isExpired: true,
      isExpiringSoon: false,
      daysRemaining: 0,
      formattedExpiry: new Date(activation.expiresAt).toLocaleDateString('en-NG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      activation,
    };
  }

  const msLeft = expiresMs - nowMs;
  const daysRemaining = Math.ceil(msLeft / (24 * 60 * 60 * 1000));
  const formattedExpiry = new Date(expiresMs).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    hasActivation: true,
    isActive: true,
    isExpired: false,
    isExpiringSoon: daysRemaining <= 3,
    daysRemaining,
    formattedExpiry,
    activation,
  };
}

export function getNecoDemoUsedCount(): number {
  try {
    const raw = Number(localStorage.getItem(NECO_DEMO_COUNT_LS_KEY) || '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.min(NECO_DEMO_FREE_QUESTION_LIMIT, raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementNecoDemoUsedCount(by = 1): number {
  const next = Math.min(
    NECO_DEMO_FREE_QUESTION_LIMIT,
    getNecoDemoUsedCount() + Math.max(0, by)
  );
  try {
    localStorage.setItem(NECO_DEMO_COUNT_LS_KEY, String(next));
  } catch {
    // ignore
  }
  return next;
}

export function getNecoDemoRemainingCount(): number {
  return Math.max(0, NECO_DEMO_FREE_QUESTION_LIMIT - getNecoDemoUsedCount());
}
