export type JambPinType = 'SINGLE' | 'CENTRE';
export type JambPinStatus = 'UNUSED' | 'ACTIVE' | 'EXPIRED';

export interface SinglePinPackage {
  id: string;
  priceNgn: number;
  durationDays: number;
  label: string;
}

export interface CentrePinPackage {
  id: string;
  priceNgn: number;
  maxStudents: number;
  durationDays: number;
  label: string;
}

export const SINGLE_PIN_PACKAGES: SinglePinPackage[] = [
  { id: 'single_7d', priceNgn: 500, durationDays: 7, label: '7 Days Practice' },
  { id: 'single_30d', priceNgn: 1000, durationDays: 30, label: '30 Days Practice' },
  { id: 'single_60d', priceNgn: 2000, durationDays: 60, label: '60 Days Practice' },
  {
    id: 'single_season',
    priceNgn: 5000,
    durationDays: 180,
    label: 'Until JAMB Exam - Full Season',
  },
];

export const CENTRE_PIN_PACKAGES: CentrePinPackage[] = [
  { id: 'centre_10', priceNgn: 5000, maxStudents: 10, durationDays: 90, label: '10 Students' },
  { id: 'centre_20', priceNgn: 10000, maxStudents: 20, durationDays: 90, label: '20 Students' },
  { id: 'centre_40', priceNgn: 20000, maxStudents: 40, durationDays: 90, label: '40 Students' },
  { id: 'centre_60', priceNgn: 30000, maxStudents: 60, durationDays: 120, label: '60 Students' },
  {
    id: 'centre_100',
    priceNgn: 50000,
    maxStudents: 100,
    durationDays: 180,
    label: '100 Students - Unlimited Centre',
  },
];

// Excludes O, 0, I, 1 for unambiguous reading/typing on printed vendor cards
export const JAMB_PIN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const JAMB_PIN_REGEX = /^EFADO-JAMB-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const JAMB_PIN_ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

export function isJambPinAdmin(user?: { email?: string | null; role?: string | null; is_super_admin?: boolean } | null): boolean {
  if (!user) return false;
  if (user.role === 'admin' || user.is_super_admin) return true;
  const cleanEmail = String(user.email || '').trim().toLowerCase();
  return Boolean(cleanEmail && JAMB_PIN_ADMIN_EMAILS.has(cleanEmail));
}

export function normalizeJambPin(raw: string): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  if (JAMB_PIN_REGEX.test(cleaned)) return cleaned;

  const alnumOnly = cleaned.replace(/-/g, '');
  if (alnumOnly.startsWith('EFADOJAMB') && alnumOnly.length === 17) {
    const p1 = alnumOnly.slice(9, 13);
    const p2 = alnumOnly.slice(13, 17);
    return `EFADO-JAMB-${p1}-${p2}`;
  }
  return cleaned;
}

export function generateSinglePinCodeBrowser(): string {
  const bytes = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += JAMB_PIN_ALPHABET[bytes[i] % JAMB_PIN_ALPHABET.length];
    seg2 += JAMB_PIN_ALPHABET[bytes[i + 4] % JAMB_PIN_ALPHABET.length];
  }
  return `EFADO-JAMB-${seg1}-${seg2}`;
}

export interface JambPinRecord {
  pin: string;
  type: JambPinType;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  usedCount: number;
  status: JambPinStatus;
  deviceId: string | null;
  activatedByName: string | null;
  activatedByPhoneMasked: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  createdByEmail: string;
}

export interface JambPinStudentRecord {
  id: string;
  pinCode: string;
  pinType: JambPinType;
  studentName: string;
  studentPhoneMasked: string;
  deviceId: string;
  slotNumber: number;
  activatedAt: string;
  expiresAt: string;
}
