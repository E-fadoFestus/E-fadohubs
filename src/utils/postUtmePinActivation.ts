import type { PostUtmePinType } from '../constants/postUtmePinConfig';

const POST_UTME_DEVICE_ID_LS_KEY = 'efado_post_utme_device_id';
const POST_UTME_PIN_ACTIVATION_LS_KEY = 'efado_post_utme_pin_activation';
const POST_UTME_FREE_TRIAL_USED_LS_KEY = 'efado_post_utme_free_trial_tests_used';
const POST_UTME_IDB_NAME = 'efado_post_utme_cbt_offline_db';
const POST_UTME_IDB_STORE_META = 'metadata';

const POST_UTME_SCHOOL_PIN_MAP_LS_KEY = 'efado_post_utme_school_pin_activations';

export const POST_UTME_FREE_TRIAL_TEST_LIMIT = 1;

export interface LocalPostUtmePinActivation {
  pin: string;
  type: PostUtmePinType;
  name: string;
  phone: string;
  deviceId: string;
  durationDays: number;
  durationLabel: string;
  activatedAt: string;
  expiresAt: string;
  verifiedOnlineAt: string;
  schoolId?: string | null;
  schoolName?: string | null;
}

export interface PostUtmePinLicenseEvaluation {
  hasActivation: boolean;
  isActive: boolean;
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number;
  formattedExpiry: string;
  activation: LocalPostUtmePinActivation | null;
}

function writeMetaToIdb(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !('indexedDB' in window)) return;
    const req = window.indexedDB.open(POST_UTME_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('banks')) {
        db.createObjectStore('banks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(POST_UTME_IDB_STORE_META)) {
        db.createObjectStore(POST_UTME_IDB_STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction(POST_UTME_IDB_STORE_META, 'readwrite');
        tx.objectStore(POST_UTME_IDB_STORE_META).put({ key, value });
        tx.oncomplete = () => db.close();
      } catch {
        db.close();
      }
    };
  } catch {
    // Non-fatal IndexedDB cache failure
  }
}

export function getOrCreatePostUtmeDeviceId(): string {
  try {
    const existing = localStorage.getItem(POST_UTME_DEVICE_ID_LS_KEY);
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

  const newId = `EFPUTMDEV-${randomPart}`;
  try {
    localStorage.setItem(POST_UTME_DEVICE_ID_LS_KEY, newId);
  } catch {
    // ignore
  }
  writeMetaToIdb('device_id', newId);
  return newId;
}

export function saveLocalPostUtmePinActivation(activation: LocalPostUtmePinActivation): void {
  try {
    localStorage.setItem(POST_UTME_PIN_ACTIVATION_LS_KEY, JSON.stringify(activation));
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', activation);
}

export function clearLocalPostUtmePinActivation(): void {
  try {
    localStorage.removeItem(POST_UTME_PIN_ACTIVATION_LS_KEY);
  } catch {
    // ignore
  }
  writeMetaToIdb('pin_activation', null);
}

export function readLocalPostUtmePinActivation(): LocalPostUtmePinActivation | null {
  try {
    const raw = localStorage.getItem(POST_UTME_PIN_ACTIVATION_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalPostUtmePinActivation;
    const currentDeviceId = getOrCreatePostUtmeDeviceId();
    if (!parsed || !parsed.pin || !parsed.expiresAt || parsed.deviceId !== currentDeviceId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function evaluatePostUtmePinLicense(): PostUtmePinLicenseEvaluation {
  const activation = readLocalPostUtmePinActivation();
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

function readSchoolActivationMap(): Record<string, LocalPostUtmePinActivation> {
  try {
    const raw = localStorage.getItem(POST_UTME_SCHOOL_PIN_MAP_LS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSchoolPostUtmePinActivation(
  schoolId: string,
  activation: LocalPostUtmePinActivation
): void {
  const cleanId = String(schoolId || '').trim().toLowerCase();
  if (!cleanId) return;
  const scopedActivation: LocalPostUtmePinActivation = {
    ...activation,
    schoolId: cleanId,
  };
  try {
    const current = readSchoolActivationMap();
    current[cleanId] = scopedActivation;
    localStorage.setItem(POST_UTME_SCHOOL_PIN_MAP_LS_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors
  }
  writeMetaToIdb(`school_pin_${cleanId}`, scopedActivation);
}

export function clearSchoolPostUtmePinActivation(schoolId: string): void {
  const cleanId = String(schoolId || '').trim().toLowerCase();
  if (!cleanId) return;
  try {
    const current = readSchoolActivationMap();
    delete current[cleanId];
    localStorage.setItem(POST_UTME_SCHOOL_PIN_MAP_LS_KEY, JSON.stringify(current));
  } catch {
    // ignore
  }
  writeMetaToIdb(`school_pin_${cleanId}`, null);
}

export function readSchoolPostUtmePinActivation(schoolId: string): LocalPostUtmePinActivation | null {
  const cleanId = String(schoolId || '').trim().toLowerCase();
  if (!cleanId) return null;
  const map = readSchoolActivationMap();
  const hit = map[cleanId];
  const currentDeviceId = getOrCreatePostUtmeDeviceId();
  if (hit && hit.pin && hit.expiresAt && hit.deviceId === currentDeviceId) {
    return hit;
  }
  const general = readLocalPostUtmePinActivation();
  if (general && String(general.schoolId || '').trim().toLowerCase() === cleanId) {
    return general;
  }
  return null;
}

export function evaluatePostUtmePinLicenseForSchool(schoolId: string): PostUtmePinLicenseEvaluation {
  const activation = readSchoolPostUtmePinActivation(schoolId);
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

export function getPostUtmeFreeTestsUsedCount(): number {
  try {
    const raw = Number(localStorage.getItem(POST_UTME_FREE_TRIAL_USED_LS_KEY) || '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.min(POST_UTME_FREE_TRIAL_TEST_LIMIT, raw) : 0;
  } catch {
    return 0;
  }
}

export function hasUsedFreePostUtmeTest(): boolean {
  return getPostUtmeFreeTestsUsedCount() >= POST_UTME_FREE_TRIAL_TEST_LIMIT;
}

export function markFreePostUtmeTestUsed(): number {
  const next = POST_UTME_FREE_TRIAL_TEST_LIMIT;
  try {
    localStorage.setItem(POST_UTME_FREE_TRIAL_USED_LS_KEY, String(next));
  } catch {
    // ignore
  }
  writeMetaToIdb('free_trial_used', next);
  return next;
}

export function getPostUtmeFreeTestsRemaining(): number {
  return Math.max(0, POST_UTME_FREE_TRIAL_TEST_LIMIT - getPostUtmeFreeTestsUsedCount());
}
