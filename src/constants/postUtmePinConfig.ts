export type PostUtmePinType = 'SINGLE' | 'CENTRE';
export type PostUtmePinStatus = 'UNUSED' | 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'BLOCKED';
export type PostUtmeSubSector = 'POSTUTME_UNI' | 'POSTUTME_POLY';

export interface PostUtmeSinglePinPackage {
  id: string;
  priceNgn: number;
  durationDays: number;
  label: string;
  isBundle?: boolean;
  originalPriceNgn?: number;
  savingsBadge?: string;
}

export interface PostUtmeCentrePinPackage {
  id: string;
  priceNgn: number;
  maxStudents: number;
  durationDays: number;
  label: string;
}

export const POST_UTME_SINGLE_PIN_PACKAGES: PostUtmeSinglePinPackage[] = [
  { id: 'single_7d', priceNgn: 500, durationDays: 1, label: '1 Day Post-UTME Practice' },
  { id: 'single_30d', priceNgn: 1000, durationDays: 30, label: '30 Days Post-UTME Practice' },
  { id: 'single_60d', priceNgn: 2000, durationDays: 60, label: '60 Days Post-UTME Practice' },
  {
    id: 'single_season',
    priceNgn: 5000,
    durationDays: 365,
    label: '12 Months of POST UTME Mock / Practice',
  },
  {
    id: 'bundle_30d',
    priceNgn: 1500,
    durationDays: 30,
    label: 'UTME + Post-UTME Bundle (30 Days)',
    isBundle: true,
    originalPriceNgn: 2000,
    savingsBadge: 'SAVE ₦500 (25% OFF)',
  },
  {
    id: 'bundle_season',
    priceNgn: 7500,
    durationDays: 365,
    label: 'UTME + Post-UTME 12 Months Bundle',
    isBundle: true,
    originalPriceNgn: 10000,
    savingsBadge: 'SAVE ₦2,500 (25% OFF)',
  },
];

export const POST_UTME_CENTRE_PIN_PACKAGES: PostUtmeCentrePinPackage[] = [
  { id: 'centre_10', priceNgn: 5000, maxStudents: 10, durationDays: 90, label: '10 Aspirants' },
  { id: 'centre_20', priceNgn: 10000, maxStudents: 20, durationDays: 90, label: '20 Aspirants' },
  { id: 'centre_40', priceNgn: 20000, maxStudents: 40, durationDays: 90, label: '40 Aspirants' },
  { id: 'centre_60', priceNgn: 30000, maxStudents: 60, durationDays: 120, label: '60 Aspirants' },
  {
    id: 'centre_100',
    priceNgn: 50000,
    maxStudents: 100,
    durationDays: 180,
    label: '100 Aspirants - Unlimited Centre',
  },
];

// Excludes O, 0, I, 1 for unambiguous reading/typing on printed vendor cards
export const POST_UTME_PIN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const POST_UTME_UNI_PIN_REGEX =
  /^EFADO-PUTME-UNI-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const POST_UTME_POLY_PIN_REGEX =
  /^EFADO-PUTME-POLY-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const POST_UTME_PRIMARY_PIN_REGEX =
  /^EFADO-POSTUTME-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const POST_UTME_LEGACY_PIN_REGEX =
  /^EFADO-PUTM-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const POST_UTME_PIN_REGEX =
  /^EFADO-(PUTME-UNI|PUTME-POLY|POSTUTME|PUTM)-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const POST_UTME_PIN_ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

export function isPostUtmePinAdmin(
  user?: { email?: string | null; role?: string | null; is_super_admin?: boolean } | null
): boolean {
  if (!user) return false;
  if (user.role === 'admin' || user.role === 'post_utme_boss_admin' || user.is_super_admin) {
    return true;
  }
  const cleanEmail = String(user.email || '').trim().toLowerCase();
  return Boolean(cleanEmail && POST_UTME_PIN_ADMIN_EMAILS.has(cleanEmail));
}

export function normalizePostUtmePin(raw: string): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  if (POST_UTME_PIN_REGEX.test(cleaned)) return cleaned;

  const alnumOnly = cleaned.replace(/-/g, '');
  if (alnumOnly.startsWith('EFADOPUTMEUNI') && alnumOnly.length === 21) {
    return `EFADO-PUTME-UNI-${alnumOnly.slice(13, 17)}-${alnumOnly.slice(17, 21)}`;
  }
  if (alnumOnly.startsWith('EFADOPUTMEPOLY') && alnumOnly.length === 22) {
    return `EFADO-PUTME-POLY-${alnumOnly.slice(14, 18)}-${alnumOnly.slice(18, 22)}`;
  }
  if (alnumOnly.startsWith('EFADOPOSTUTME') && alnumOnly.length === 21) {
    const p1 = alnumOnly.slice(13, 17);
    const p2 = alnumOnly.slice(17, 21);
    return `EFADO-POSTUTME-${p1}-${p2}`;
  }
  if (alnumOnly.startsWith('EFADOPUTM') && alnumOnly.length === 17) {
    const p1 = alnumOnly.slice(9, 13);
    const p2 = alnumOnly.slice(13, 17);
    return `EFADO-PUTM-${p1}-${p2}`;
  }
  return cleaned;
}

export function generateSinglePostUtmePinCodeBrowser(
  subSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' = 'POSTUTME_UNI'
): string {
  const bytes = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += POST_UTME_PIN_ALPHABET[bytes[i] % POST_UTME_PIN_ALPHABET.length];
    seg2 += POST_UTME_PIN_ALPHABET[bytes[i + 4] % POST_UTME_PIN_ALPHABET.length];
  }
  const prefix = subSector === 'POSTUTME_POLY' ? 'EFADO-PUTME-POLY' : 'EFADO-PUTME-UNI';
  return `${prefix}-${seg1}-${seg2}`;
}

export interface PostUtmePinRecord {
  pin: string;
  pinCode?: string;
  sector?: 'POSTUTME' | 'POSTUTME_UNI' | 'POSTUTME_POLY';
  subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY' | null;
  isUsed?: boolean;
  type: PostUtmePinType;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  usedCount: number;
  status: PostUtmePinStatus;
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
  schoolId?: string | null;
  schoolName?: string | null;
}

export interface PostUtmePinStudentRecord {
  id: string;
  pinCode: string;
  pinType: PostUtmePinType;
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

export interface PostUtmeVendorRecord {
  id: string;
  vendorName: string;
  phone: string;
  location: string;
  accessCode: string;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string;
}

export interface PostUtmeBlockedDeviceRecord {
  deviceId: string;
  pinCode?: string | null;
  studentName?: string | null;
  reason?: string | null;
  blockedAt: string;
  blockedByEmail: string;
}

export type PostUtmeAdminControlSection =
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

export type PostUtmeSinglePackageId =
  | 'single_7d'
  | 'single_30d'
  | 'single_60d'
  | 'single_season'
  | 'bundle_30d'
  | 'bundle_season';

export type PostUtmeCentrePackageId =
  | 'centre_10'
  | 'centre_20'
  | 'centre_40'
  | 'centre_60'
  | 'centre_100';

export type PostUtmePinPackageId = PostUtmeSinglePackageId | PostUtmeCentrePackageId;

export interface PostUtmePinPricingSettings {
  single: Record<PostUtmeSinglePackageId, number>;
  centre: Record<PostUtmeCentrePackageId, number>;
  updatedAt?: string;
  updatedByEmail?: string;
}

export const DEFAULT_POST_UTME_PIN_PRICING: PostUtmePinPricingSettings = {
  single: {
    single_7d: 500,
    single_30d: 1000,
    single_60d: 2000,
    single_season: 5000,
    bundle_30d: 1500,
    bundle_season: 7500,
  },
  centre: {
    centre_10: 5000,
    centre_20: 10000,
    centre_40: 20000,
    centre_60: 30000,
    centre_100: 50000,
  },
};

export function mergePostUtmePinPricing(
  raw?: Partial<PostUtmePinPricingSettings> | null
): PostUtmePinPricingSettings {
  const s = raw?.single || ({} as Partial<Record<PostUtmeSinglePackageId, number>>);
  const c = raw?.centre || ({} as Partial<Record<PostUtmeCentrePackageId, number>>);
  const cleanPrice = (val: unknown, fallback: number): number => {
    const n = Number(val);
    return Number.isFinite(n) && n >= 100 && n <= 1000000 ? Math.round(n) : fallback;
  };
  return {
    single: {
      single_7d: cleanPrice(s.single_7d, DEFAULT_POST_UTME_PIN_PRICING.single.single_7d),
      single_30d: cleanPrice(s.single_30d, DEFAULT_POST_UTME_PIN_PRICING.single.single_30d),
      single_60d: cleanPrice(s.single_60d, DEFAULT_POST_UTME_PIN_PRICING.single.single_60d),
      single_season: cleanPrice(s.single_season, DEFAULT_POST_UTME_PIN_PRICING.single.single_season),
      bundle_30d: cleanPrice(s.bundle_30d, DEFAULT_POST_UTME_PIN_PRICING.single.bundle_30d),
      bundle_season: cleanPrice(s.bundle_season, DEFAULT_POST_UTME_PIN_PRICING.single.bundle_season),
    },
    centre: {
      centre_10: cleanPrice(c.centre_10, DEFAULT_POST_UTME_PIN_PRICING.centre.centre_10),
      centre_20: cleanPrice(c.centre_20, DEFAULT_POST_UTME_PIN_PRICING.centre.centre_20),
      centre_40: cleanPrice(c.centre_40, DEFAULT_POST_UTME_PIN_PRICING.centre.centre_40),
      centre_60: cleanPrice(c.centre_60, DEFAULT_POST_UTME_PIN_PRICING.centre.centre_60),
      centre_100: cleanPrice(c.centre_100, DEFAULT_POST_UTME_PIN_PRICING.centre.centre_100),
    },
    updatedAt: raw?.updatedAt,
    updatedByEmail: raw?.updatedByEmail,
  };
}

export function getPostUtmeSinglePackagesWithPricing(
  pricing: PostUtmePinPricingSettings
): PostUtmeSinglePinPackage[] {
  return POST_UTME_SINGLE_PIN_PACKAGES.map((pkg) => ({
    ...pkg,
    priceNgn: pricing.single[pkg.id as PostUtmeSinglePackageId] ?? pkg.priceNgn,
  }));
}

export function getPostUtmeCentrePackagesWithPricing(
  pricing: PostUtmePinPricingSettings
): PostUtmeCentrePinPackage[] {
  return POST_UTME_CENTRE_PIN_PACKAGES.map((pkg) => ({
    ...pkg,
    priceNgn: pricing.centre[pkg.id as PostUtmeCentrePackageId] ?? pkg.priceNgn,
  }));
}

export function findPostUtmePinPackageById(
  packageId: string,
  pricing: PostUtmePinPricingSettings
): {
  type: PostUtmePinType;
  id: string;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
} | null {
  const singlePkg = getPostUtmeSinglePackagesWithPricing(pricing).find((p) => p.id === packageId);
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
  const centrePkg = getPostUtmeCentrePackagesWithPricing(pricing).find((p) => p.id === packageId);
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

export const PAYSTACK_POST_UTME_PIN_REF_REGEX = /^EFADO-(POSTUTME|PUTM)-[0-9]{4,8}-[A-Z0-9]{4,12}$/;

export function generatePaystackPostUtmePinReference(): string {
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
  return `EFADO-POSTUTME-${datePart}-${rand}`;
}

export function normalizePostUtmeNigerianPhoneDigits(raw: string): string {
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

export type PostUtmePaystackOrderStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface PostUtmePaystackPinOrderRecord {
  reference: string;
  pin: string | null;
  type: PostUtmePinType;
  packageId: string;
  amountNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  buyerName: string;
  buyerPhoneMasked: string;
  buyerEmail: string;
  status: PostUtmePaystackOrderStatus;
  paymentStatus: 'UNPAID' | 'PAID' | 'FAILED';
  paymentMethod?: string | null;
  failureReason?: string | null;
  webhookDelivered?: boolean;
  createdAt: string;
  paidAt: string | null;
  updatedAt: string;
  schoolId?: string | null;
  schoolName?: string | null;
}

export interface PostUtmeMyPinListItem {
  pin: string;
  type: PostUtmePinType;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
  usedCount: number;
  status: PostUtmePinStatus;
  buyerName: string;
  buyerPhoneMasked: string;
  paystackReference: string;
  expiresAt: string | null;
  activatedAt: string | null;
  paidAt?: string | null;
  createdAt: string;
  webhookDelivered?: boolean;
  schoolId?: string | null;
  schoolName?: string | null;
}
