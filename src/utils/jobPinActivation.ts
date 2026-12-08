import type { JobPinType } from '../constants/jobPinConfig';
import { formatRemainingDuration } from '../constants/cbtSectorPinConfig';

const JOB_DEVICE_ID_LS_KEY = 'efado_job_device_id';
const JOB_PIN_ACTIVATION_LS_KEY = 'efado_job_pin_activation';
const JOB_IDB_NAME = 'efado_job_cbt_offline_db';
const JOB_IDB_STORE_META = 'metadata';

export interface LocalJobPinActivation {
  pin: string;
  type: JobPinType;
  name: string;
  phone: string;
  deviceId: string;
  durationDays: number;
  durationLabel: string;
  activatedAt: string;
  expiresAt: string;
  verifiedOnlineAt: string;
}

export interface JobPinLicenseEvaluation {
  hasActivation: boolean;
  isActive: boolean;
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  timeRemainingLabel: string;
  formattedExpiry: string;
  activation: LocalJobPinActivation | null;
}

function writeMetaToIdb(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !('indexedDB' in window)) return;
    const req = window.indexedDB.open(JOB_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(JOB_IDB_STORE_META)) {
        db.createObjectStore(JOB_IDB_STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction(JOB_IDB_STORE_META, 'readwrite');
        tx.objectStore(JOB_IDB_STORE_META).put({ key, value });
        tx.oncomplete = () => db.close();
      } catch {
        db.close();
      }
    };
  } catch {
    // ignore IndexedDB failure
  }
}

export function getOrCreateJobDeviceId(): string {
  try {
    const existing = localStorage.getItem(JOB_DEVICE_ID_LS_KEY);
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

  const newId = `EFJDEV-${randomPart}`;
  try {
    localStorage.setItem(JOB_DEVICE_ID_LS_KEY, newId);
  } catch {
    // ignore
  }
  writeMetaToIdb('device_id', newId);
  return newId;
}

export function saveLocalJobPinActivation(activation: LocalJobPinActivation): void {
  try {
    localStorage.setItem(JOB_PIN_ACTIVATION_LS_KEY, JSON.stringify(activation));
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', activation);
}

export function clearLocalJobPinActivation(): void {
  try {
    localStorage.removeItem(JOB_PIN_ACTIVATION_LS_KEY);
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', null);
}

export function readLocalJobPinActivation(): LocalJobPinActivation | null {
  try {
    const raw = localStorage.getItem(JOB_PIN_ACTIVATION_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalJobPinActivation;
    const currentDeviceId = getOrCreateJobDeviceId();
    if (!parsed || !parsed.pin || !parsed.expiresAt || parsed.deviceId !== currentDeviceId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function evaluateJobPinLicense(nowMs = Date.now()): JobPinLicenseEvaluation {
  const activation = readLocalJobPinActivation();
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

  const expiryMs = Date.parse(activation.expiresAt);
  if (!Number.isFinite(expiryMs)) {
    return {
      hasActivation: true,
      isActive: false,
      isExpired: true,
      isExpiringSoon: false,
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      timeRemainingLabel: 'Expired',
      formattedExpiry: 'Invalid date',
      activation,
    };
  }

  const diffMs = expiryMs - nowMs;
  const isExpired = diffMs <= 0;
  const duration = formatRemainingDuration(diffMs);
  const formattedExpiry = new Date(expiryMs).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    hasActivation: true,
    isActive: !isExpired,
    isExpired,
    isExpiringSoon: !isExpired && diffMs <= 3 * 86_400_000,
    daysRemaining: duration.daysRemaining,
    hoursRemaining: duration.hoursRemaining,
    minutesRemaining: duration.minutesRemaining,
    timeRemainingLabel: isExpired ? 'Expired' : duration.timeRemainingLabel,
    formattedExpiry,
    activation,
  };
}
