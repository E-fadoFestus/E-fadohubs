export type JambPinType = 'SINGLE' | 'CENTRE';
export type JambPinStatus = 'UNUSED' | 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'BLOCKED';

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
  { id: 'single_7d', priceNgn: 500, durationDays: 1, label: '1 Day Practice' },
  { id: 'single_30d', priceNgn: 1000, durationDays: 30, label: '30 Days Practice' },
  { id: 'single_60d', priceNgn: 2000, durationDays: 60, label: '60 Days Practice' },
  {
    id: 'single_season',
    priceNgn: 5000,
    durationDays: 365,
    label: '12 Months of JAMB Mock / Practice',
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
  pinCode?: string;
  sector?: 'JAMB';
  isUsed?: boolean;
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
  source?: 'ADMIN' | 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD' | 'BANK_TRANSFER' | 'VOUCHER';
  isSold?: boolean;
  soldAt?: string | null;
  soldSource?: string | null;
  paymentStatus?: 'ADMIN_BATCH' | 'PAID' | 'UNPAID';
  paymentMethod?: string;
  paystackReference?: string | null;
  studentName?: string | null;
  buyerName?: string | null;
  buyerPhoneMasked?: string | null;
  buyerPhoneNormalized?: string | null;
  buyerEmail?: string;
  blockedAt?: string | null;
  blockedReason?: string | null;
  vendorId?: string | null;
  vendorName?: string | null;
  assignedAt?: string | null;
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
  blocked?: boolean;
  blockedAt?: string | null;
  blockedReason?: string | null;
}

export interface JambVendorRecord {
  id: string;
  vendorName: string;
  phone: string;
  location: string;
  accessCode: string;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string;
}

export interface JambBlockedDeviceRecord {
  deviceId: string;
  pinCode?: string | null;
  studentName?: string | null;
  reason?: string | null;
  blockedAt: string;
  blockedByEmail: string;
}

export type AdminControlSection =
  | 'login'
  | 'dashboard'
  | 'pin-generator'
  | 'cbt-manager'
  | 'seminar-manager'
  | 'offline-connect-pins'
  | 'centres'
  | 'students'
  | 'transactions'
  | 'pending-payments'
  | 'voucher-generator'
  | 'settings'
  | 'vendors';

export type SinglePackageId = 'single_7d' | 'single_30d' | 'single_60d' | 'single_season';
export type CentrePackageId = 'centre_10' | 'centre_20' | 'centre_40' | 'centre_60' | 'centre_100';
export type JambPinPackageId = SinglePackageId | CentrePackageId;

export interface JambPinPricingSettings {
  single: Record<SinglePackageId, number>;
  centre: Record<CentrePackageId, number>;
  updatedAt?: string;
  updatedByEmail?: string;
}

export const DEFAULT_PIN_PRICING: JambPinPricingSettings = {
  single: {
    single_7d: 500,
    single_30d: 1000,
    single_60d: 2000,
    single_season: 5000,
  },
  centre: {
    centre_10: 5000,
    centre_20: 10000,
    centre_40: 20000,
    centre_60: 30000,
    centre_100: 50000,
  },
};

export function mergeJambPinPricing(raw?: Partial<JambPinPricingSettings> | null): JambPinPricingSettings {
  const s = raw?.single || ({} as Partial<Record<SinglePackageId, number>>);
  const c = raw?.centre || ({} as Partial<Record<CentrePackageId, number>>);
  const cleanPrice = (val: unknown, fallback: number): number => {
    const n = Number(val);
    return Number.isFinite(n) && n >= 100 && n <= 1000000 ? Math.round(n) : fallback;
  };
  return {
    single: {
      single_7d: cleanPrice(s.single_7d, DEFAULT_PIN_PRICING.single.single_7d),
      single_30d: cleanPrice(s.single_30d, DEFAULT_PIN_PRICING.single.single_30d),
      single_60d: cleanPrice(s.single_60d, DEFAULT_PIN_PRICING.single.single_60d),
      single_season: cleanPrice(s.single_season, DEFAULT_PIN_PRICING.single.single_season),
    },
    centre: {
      centre_10: cleanPrice(c.centre_10, DEFAULT_PIN_PRICING.centre.centre_10),
      centre_20: cleanPrice(c.centre_20, DEFAULT_PIN_PRICING.centre.centre_20),
      centre_40: cleanPrice(c.centre_40, DEFAULT_PIN_PRICING.centre.centre_40),
      centre_60: cleanPrice(c.centre_60, DEFAULT_PIN_PRICING.centre.centre_60),
      centre_100: cleanPrice(c.centre_100, DEFAULT_PIN_PRICING.centre.centre_100),
    },
    updatedAt: raw?.updatedAt,
    updatedByEmail: raw?.updatedByEmail,
  };
}

export function getSinglePackagesWithPricing(pricing: JambPinPricingSettings): SinglePinPackage[] {
  return SINGLE_PIN_PACKAGES.map((pkg) => ({
    ...pkg,
    priceNgn: pricing.single[pkg.id as SinglePackageId] ?? pkg.priceNgn,
  }));
}

export function getCentrePackagesWithPricing(pricing: JambPinPricingSettings): CentrePinPackage[] {
  return CENTRE_PIN_PACKAGES.map((pkg) => ({
    ...pkg,
    priceNgn: pricing.centre[pkg.id as CentrePackageId] ?? pkg.priceNgn,
  }));
}

export function findPinPackageById(
  packageId: string,
  pricing: JambPinPricingSettings
): {
  type: JambPinType;
  id: string;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
} | null {
  const singlePkg = getSinglePackagesWithPricing(pricing).find((p) => p.id === packageId);
  if (singlePkg) {
    return {
      type: 'SINGLE',
      id: singlePkg.id,
      priceNgn: singlePkg.priceNgn,
      durationDays: singlePkg.durationDays,
      durationLabel: singlePkg.label,
      maxStudents: 1,
    };
  }
  const centrePkg = getCentrePackagesWithPricing(pricing).find((p) => p.id === packageId);
  if (centrePkg) {
    return {
      type: 'CENTRE',
      id: centrePkg.id,
      priceNgn: centrePkg.priceNgn,
      durationDays: centrePkg.durationDays,
      durationLabel: centrePkg.label,
      maxStudents: centrePkg.maxStudents,
    };
  }
  return null;
}

export const PAYSTACK_PIN_REF_REGEX = /^EFADO-JAMB-[0-9]{4,8}-[A-Z0-9]{4,12}$/;

export function generatePaystackPinReference(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const datePart = `${y}${m}${d}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `EFADO-JAMB-${datePart}-${rand}`;
}

export function normalizeNigerianPhoneDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('234') && digits.length >= 13) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  if (digits.length === 10 && /^[789]/.test(digits)) {
    return `234${digits}`;
  }
  return digits;
}

export type PaystackOrderStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface PaystackPinOrderRecord {
  reference: string;
  pin: string | null;
  type: JambPinType;
  packageId: string;
  amountNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  buyerName: string;
  buyerPhoneMasked: string;
  buyerEmail: string;
  status: PaystackOrderStatus;
  paymentStatus: 'UNPAID' | 'PAID' | 'FAILED';
  paymentMethod?: string | null;
  failureReason?: string | null;
  webhookDelivered?: boolean;
  createdAt: string;
  paidAt: string | null;
  updatedAt: string;
}

export interface MyPinListItem {
  pin: string;
  type: JambPinType;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  usedCount: number;
  status: JambPinStatus;
  buyerName: string;
  buyerPhoneMasked: string;
  paystackReference: string;
  expiresAt: string | null;
  activatedAt: string | null;
  createdAt: string;
  webhookDelivered?: boolean;
}

