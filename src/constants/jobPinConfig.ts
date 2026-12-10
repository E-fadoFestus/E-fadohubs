export type JobPinType = 'SINGLE' | 'CENTRE';
export type JobPinStatus = 'UNUSED' | 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'BLOCKED';

export interface JobSinglePinPackage {
  id: string;
  priceNgn: number;
  durationDays: number;
  label: string;
}

export interface JobCentrePinPackage {
  id: string;
  priceNgn: number;
  maxStudents: number;
  durationDays: number;
  label: string;
}

export const JOB_SINGLE_PIN_PACKAGES: JobSinglePinPackage[] = [
  { id: 'single_7d', priceNgn: 500, durationDays: 1, label: '1 Day Practice' },
  { id: 'single_30d', priceNgn: 1000, durationDays: 30, label: '30 Days Practice' },
  { id: 'single_60d', priceNgn: 2000, durationDays: 60, label: '60 Days Practice' },
  {
    id: 'single_season',
    priceNgn: 5000,
    durationDays: 365,
    label: '12 Months of Job Interview Mock / Practice',
  },
];

export const JOB_CENTRE_PIN_PACKAGES: JobCentrePinPackage[] = [
  { id: 'centre_10', priceNgn: 5000, maxStudents: 10, durationDays: 90, label: '10 Candidates' },
  { id: 'centre_20', priceNgn: 10000, maxStudents: 20, durationDays: 90, label: '20 Candidates' },
  { id: 'centre_40', priceNgn: 20000, maxStudents: 40, durationDays: 90, label: '40 Candidates' },
  { id: 'centre_60', priceNgn: 30000, maxStudents: 60, durationDays: 120, label: '60 Candidates' },
  {
    id: 'centre_100',
    priceNgn: 50000,
    maxStudents: 100,
    durationDays: 180,
    label: '100 Candidates - Unlimited Centre',
  },
];

export const JOB_PIN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const JOB_PRIMARY_PIN_REGEX =
  /^EFADO-JOB INTERVIEW-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const JOB_LEGACY_PIN_REGEX =
  /^EFADO-JOB-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const JOB_PIN_REGEX =
  /^EFADO-(JOB INTERVIEW|JOB)-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const JOB_PIN_ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

export function isJobPinAdmin(
  user?: { email?: string | null; role?: string | null; is_super_admin?: boolean } | null
): boolean {
  if (!user) return false;
  if (user.role === 'admin' || user.role === 'job_boss_admin' || user.is_super_admin) return true;
  const cleanEmail = String(user.email || '').trim().toLowerCase();
  return Boolean(cleanEmail && JOB_PIN_ADMIN_EMAILS.has(cleanEmail));
}

export function normalizeJobPin(raw: string): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/[^A-Z0-9-\s]/g, '')
    .trim();
  if (JOB_PIN_REGEX.test(cleaned)) return cleaned;

  const alnumOnly = cleaned.replace(/[\s-]+/g, '');
  if (alnumOnly.startsWith('EFADOJOBINTERVIEW') && alnumOnly.length === 25) {
    const p1 = alnumOnly.slice(17, 21);
    const p2 = alnumOnly.slice(21, 25);
    return `EFADO-JOB INTERVIEW-${p1}-${p2}`;
  }
  if (alnumOnly.startsWith('EFADOJOB') && alnumOnly.length === 16) {
    const p1 = alnumOnly.slice(8, 12);
    const p2 = alnumOnly.slice(12, 16);
    return `EFADO-JOB-${p1}-${p2}`;
  }
  return cleaned;
}

export function generateSingleJobPinCodeBrowser(): string {
  const bytes = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += JOB_PIN_ALPHABET[bytes[i] % JOB_PIN_ALPHABET.length];
    seg2 += JOB_PIN_ALPHABET[bytes[i + 4] % JOB_PIN_ALPHABET.length];
  }
  return `EFADO-JOB INTERVIEW-${seg1}-${seg2}`;
}

export interface JobPinRecord {
  pin: string;
  pinCode?: string;
  sector?: 'JOB';
  isUsed?: boolean;
  type: JobPinType;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  usedCount: number;
  status: JobPinStatus;
  deviceId: string | null;
  activatedByName: string | null;
  activatedByPhoneMasked: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  createdByEmail: string;
  source?: 'ADMIN' | 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD' | 'VOUCHER' | 'BANK_TRANSFER';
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

export interface JobPinStudentRecord {
  id: string;
  pinCode: string;
  pinType: JobPinType;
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

export interface JobVendorRecord {
  id: string;
  vendorName: string;
  phone: string;
  location: string;
  accessCode: string;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string;
}

export interface JobBlockedDeviceRecord {
  deviceId: string;
  pinCode?: string | null;
  studentName?: string | null;
  reason?: string | null;
  blockedAt: string;
  blockedByEmail: string;
}

export type JobAdminControlSection =
  | 'login'
  | 'dashboard'
  | 'pin-generator'
  | 'centres'
  | 'students'
  | 'transactions'
  | 'pending-payments'
  | 'voucher-generator'
  | 'settings'
  | 'vendors';

export type JobSinglePackageId = 'single_7d' | 'single_30d' | 'single_60d' | 'single_season';
export type JobCentrePackageId = 'centre_10' | 'centre_20' | 'centre_40' | 'centre_60' | 'centre_100';
export type JobPinPackageId = JobSinglePackageId | JobCentrePackageId;

export interface JobPinPricingSettings {
  single: Record<JobSinglePackageId, number>;
  centre: Record<JobCentrePackageId, number>;
  updatedAt?: string;
  updatedByEmail?: string;
}

export const DEFAULT_JOB_PIN_PRICING: JobPinPricingSettings = {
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

export function mergeJobPinPricing(
  raw?: Partial<JobPinPricingSettings> | null
): JobPinPricingSettings {
  const s = raw?.single || ({} as Partial<Record<JobSinglePackageId, number>>);
  const c = raw?.centre || ({} as Partial<Record<JobCentrePackageId, number>>);
  const cleanPrice = (val: unknown, fallback: number): number => {
    const n = Number(val);
    return Number.isFinite(n) && n >= 100 && n <= 1000000 ? Math.round(n) : fallback;
  };
  return {
    single: {
      single_7d: cleanPrice(s.single_7d, DEFAULT_JOB_PIN_PRICING.single.single_7d),
      single_30d: cleanPrice(s.single_30d, DEFAULT_JOB_PIN_PRICING.single.single_30d),
      single_60d: cleanPrice(s.single_60d, DEFAULT_JOB_PIN_PRICING.single.single_60d),
      single_season: cleanPrice(s.single_season, DEFAULT_JOB_PIN_PRICING.single.single_season),
    },
    centre: {
      centre_10: cleanPrice(c.centre_10, DEFAULT_JOB_PIN_PRICING.centre.centre_10),
      centre_20: cleanPrice(c.centre_20, DEFAULT_JOB_PIN_PRICING.centre.centre_20),
      centre_40: cleanPrice(c.centre_40, DEFAULT_JOB_PIN_PRICING.centre.centre_40),
      centre_60: cleanPrice(c.centre_60, DEFAULT_JOB_PIN_PRICING.centre.centre_60),
      centre_100: cleanPrice(c.centre_100, DEFAULT_JOB_PIN_PRICING.centre.centre_100),
    },
    updatedAt: raw?.updatedAt,
    updatedByEmail: raw?.updatedByEmail,
  };
}

export function getJobSinglePackagesWithPricing(
  pricing: JobPinPricingSettings
): JobSinglePinPackage[] {
  return JOB_SINGLE_PIN_PACKAGES.map((pkg) => ({
    ...pkg,
    priceNgn: pricing.single[pkg.id as JobSinglePackageId] ?? pkg.priceNgn,
  }));
}

export function getJobCentrePackagesWithPricing(
  pricing: JobPinPricingSettings
): JobCentrePinPackage[] {
  return JOB_CENTRE_PIN_PACKAGES.map((pkg) => ({
    ...pkg,
    priceNgn: pricing.centre[pkg.id as JobCentrePackageId] ?? pkg.priceNgn,
  }));
}

export function findJobPinPackageById(
  packageId: string,
  pricing: JobPinPricingSettings
): {
  type: JobPinType;
  id: string;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
} | null {
  const singlePkg = getJobSinglePackagesWithPricing(pricing).find((p) => p.id === packageId);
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
  const centrePkg = getJobCentrePackagesWithPricing(pricing).find((p) => p.id === packageId);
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

export const PAYSTACK_JOB_PIN_REF_REGEX = /^EFADO-JOB-[0-9]{4,8}-[A-Z0-9]{4,12}$/;

export function generatePaystackJobPinReference(): string {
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
  return `EFADO-JOB-${datePart}-${rand}`;
}

export function normalizeJobNigerianPhoneDigits(raw: string): string {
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

export type JobPaystackOrderStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface JobPaystackPinOrderRecord {
  reference: string;
  pin: string | null;
  type: JobPinType;
  packageId: string;
  amountNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  buyerName: string;
  buyerPhoneMasked: string;
  buyerEmail: string;
  status: JobPaystackOrderStatus;
  paymentStatus: 'UNPAID' | 'PAID' | 'FAILED';
  paymentMethod?: string | null;
  failureReason?: string | null;
  webhookDelivered?: boolean;
  createdAt: string;
  paidAt: string | null;
  updatedAt: string;
}

export interface JobMyPinListItem {
  pin: string;
  type: JobPinType;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  usedCount: number;
  status: JobPinStatus;
  buyerName: string;
  buyerPhoneMasked: string;
  paystackReference: string;
  expiresAt: string | null;
  activatedAt: string | null;
  paidAt?: string | null;
  createdAt: string;
  webhookDelivered?: boolean;
}
