import type { JambPinType } from '../constants/jambPinConfig';
import { formatRemainingDuration } from '../constants/cbtSectorPinConfig';

const DEVICE_ID_LS_KEY = 'efado_jamb_device_id';
const PIN_ACTIVATION_LS_KEY = 'efado_jamb_pin_activation';
const DEMO_COUNT_LS_KEY = 'efado_jamb_demo_answered_count';
const IDB_NAME = 'efado_jamb_cbt_offline_db';
const IDB_STORE_META = 'metadata';

export const DEMO_FREE_QUESTION_LIMIT = 10;

export interface LocalPinActivation {
  pin: string;
  type: JambPinType;
  name: string;
  phone: string;
  deviceId: string;
  durationDays: number;
  durationLabel: string;
  activatedAt: string;
  expiresAt: string;
  verifiedOnlineAt: string;
}

export interface PinLicenseEvaluation {
  hasActivation: boolean;
  isActive: boolean;
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  timeRemainingLabel: string;
  formattedExpiry: string;
  activation: LocalPinActivation | null;
}

function writeMetaToIdb(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !('indexedDB' in window)) return;
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('subjects')) {
        db.createObjectStore('subjects', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(IDB_STORE_META)) {
        db.createObjectStore(IDB_STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction(IDB_STORE_META, 'readwrite');
        tx.objectStore(IDB_STORE_META).put({ key, value });
        tx.oncomplete = () => db.close();
      } catch {
        db.close();
      }
    };
  } catch {
    // ignore IndexedDB optional mirror failure
  }
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_LS_KEY);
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

  const newId = `EFDEV-${randomPart}`;
  try {
    localStorage.setItem(DEVICE_ID_LS_KEY, newId);
  } catch {
    // ignore
  }
  writeMetaToIdb('device_id', newId);
  return newId;
}

export function saveLocalPinActivation(activation: LocalPinActivation): void {
  try {
    localStorage.setItem(PIN_ACTIVATION_LS_KEY, JSON.stringify(activation));
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', activation);
}

export function clearLocalPinActivation(): void {
  try {
    localStorage.removeItem(PIN_ACTIVATION_LS_KEY);
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', null);
}

export function readLocalPinActivation(): LocalPinActivation | null {
  try {
    const raw = localStorage.getItem(PIN_ACTIVATION_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalPinActivation;
    const currentDeviceId = getOrCreateDeviceId();
    // Anti-tampering check: local activation must belong to this device ID
    if (!parsed || !parsed.pin || !parsed.expiresAt || parsed.deviceId !== currentDeviceId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function evaluatePinLicense(): PinLicenseEvaluation {
  const activation = readLocalPinActivation();
  if (!activation) {
    return {
      hasActivation: false,
      isActive: false,
      isExpired: false,
      isExpiringSoon: false,
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      timeRemainingLabel: '',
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
      hoursRemaining: 0,
      minutesRemaining: 0,
      timeRemainingLabel: 'Expired',
      formattedExpiry: new Date(activation.expiresAt).toLocaleDateString('en-NG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      activation,
    };
  }

  const msLeft = expiresMs - nowMs;
  const duration = formatRemainingDuration(msLeft);
  const formattedExpiry = new Date(expiresMs).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    hasActivation: true,
    isActive: true,
    isExpired: false,
    isExpiringSoon: msLeft <= 3 * 86_400_000,
    daysRemaining: duration.daysRemaining,
    hoursRemaining: duration.hoursRemaining,
    minutesRemaining: duration.minutesRemaining,
    timeRemainingLabel: duration.timeRemainingLabel,
    formattedExpiry,
    activation,
  };
}

export function getDemoUsedCount(): number {
  try {
    const raw = Number(localStorage.getItem(DEMO_COUNT_LS_KEY) || '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.min(DEMO_FREE_QUESTION_LIMIT, raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementDemoUsedCount(by = 1): number {
  const next = Math.min(DEMO_FREE_QUESTION_LIMIT, getDemoUsedCount() + Math.max(0, by));
  try {
    localStorage.setItem(DEMO_COUNT_LS_KEY, String(next));
  } catch {
    // ignore
  }
  return next;
}

export function getDemoRemainingCount(): number {
  return Math.max(0, DEMO_FREE_QUESTION_LIMIT - getDemoUsedCount());
}
