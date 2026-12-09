export type OfflinePlanId =
  | 'starter_7d'
  | 'popular_14d'
  | 'standard_30d'
  | 'group_60d'
  | 'value_90d';

export type OfflinePinStatus = 'UNUSED' | 'ACTIVE' | 'USED' | 'EXPIRED' | 'BLOCKED';
export type OfflineDisplayStatus = 'UNUSED' | 'USED' | 'EXPIRED' | 'DEACTIVATED';
export type OfflinePaymentProvider = 'PAYSTACK' | 'FLUTTERWAVE' | 'VOUCHER' | 'ADMIN';

export type OfflineTransportChannel =
  | 'BLUETOOTH_MESH'
  | 'WIFI_DIRECT'
  | 'LOCAL_MESH'
  | 'LOW_DATA_API'
  | 'MESH_RELAY'
  | 'SMS_FALLBACK'
  | 'GPS_ROUTING'
  | 'SATELLITE_READY';

export interface OfflineConnectPlan {
  id: OfflinePlanId;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  badge: string;
  subtitle: string;
}

export const OFFLINE_CONNECT_PLANS: OfflineConnectPlan[] = [
  {
    id: 'starter_7d',
    priceNgn: 100,
    durationDays: 7,
    durationLabel: '1 Week (7 Days)',
    badge: 'STARTER',
    subtitle: 'Try Full Offline & Normal Mode anywhere',
  },
  {
    id: 'popular_14d',
    priceNgn: 500,
    durationDays: 14,
    durationLabel: '2 Weeks (14 Days)',
    badge: 'POPULAR',
    subtitle: 'Most picked for campus, church & town',
  },
  {
    id: 'standard_30d',
    priceNgn: 1000,
    durationDays: 30,
    durationLabel: '1 Month (30 Days)',
    badge: 'STANDARD',
    subtitle: 'Full month limitless chat, calls & offline media',
  },
  {
    id: 'group_60d',
    priceNgn: 1500,
    durationDays: 60,
    durationLabel: '2 Months (60 Days)',
    badge: 'BEST FOR GROUPS',
    subtitle: 'Communities, channels, screen share & file vaults',
  },
  {
    id: 'value_90d',
    priceNgn: 2000,
    durationDays: 90,
    durationLabel: '3 Months (90 Days)',
    badge: 'BEST VALUE',
    subtitle: 'Lowest daily rate for non-stop far & near reach',
  },
];

export const OFFLINE_PIN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const OFFLINE_PIN_REGEX =
  /^EFADO-OFFLINE-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const OFFLINE_VOUCHER_REGEX =
  /^(?:E-?FADO-OFFLINE-|EFADO-OFFLINE-)[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const OFFLINE_ORDER_REF_REGEX = /^EFADO-OFF-[A-Z0-9_-]{6,50}$/;

export function findOfflinePlanById(planId: string): OfflineConnectPlan | null {
  return OFFLINE_CONNECT_PLANS.find((p) => p.id === planId) || null;
}

export function normalizeOfflinePin(raw: string): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  if (OFFLINE_PIN_REGEX.test(cleaned)) return cleaned;
  const alnum = cleaned.replace(/-/g, '');
  if (alnum.startsWith('EFADOOFFLINE') && alnum.length === 20) {
    return `EFADO-OFFLINE-${alnum.slice(12, 16)}-${alnum.slice(16, 20)}`;
  }
  return cleaned;
}

export function generateOfflinePinCode(): string {
  const bytes = new Uint8Array(8);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += OFFLINE_PIN_ALPHABET[bytes[i] % OFFLINE_PIN_ALPHABET.length];
    seg2 += OFFLINE_PIN_ALPHABET[bytes[i + 4] % OFFLINE_PIN_ALPHABET.length];
  }
  return `EFADO-OFFLINE-${seg1}-${seg2}`;
}

export interface OfflinePinRecord {
  pin: string;
  planId: OfflinePlanId;
  planLabel: string;
  planBadge: string;
  priceNgn: number;
  durationDays: number;
  status: OfflinePinStatus;
  source: OfflinePaymentProvider;
  buyerName: string | null;
  buyerPhone: string | null;
  buyerPhoneMasked: string | null;
  buyerEmail: string | null;
  activatedByName: string | null;
  activatedByPhone: string | null;
  activatedByPhoneMasked: string | null;
  activatedByEmail: string | null;
  deviceId: string | null;
  orderReference?: string | null;
  voucherCode?: string | null;
  startDate: string;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  createdByEmail: string;
  blockedAt?: string | null;
  blockedReason?: string | null;
  smsDelivered?: boolean;
  emailDelivered?: boolean;
}

export interface OfflineOrderRecord {
  reference: string;
  provider: OfflinePaymentProvider;
  planId: OfflinePlanId;
  planLabel: string;
  planBadge: string;
  amountNgn: number;
  durationDays: number;
  buyerName: string;
  buyerPhone: string;
  buyerPhoneMasked: string;
  buyerEmail: string;
  pin: string | null;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  paymentStatus: 'UNPAID' | 'PAID' | 'FAILED';
  paymentMethod?: string | null;
  startDate: string;
  expiresAt: string | null;
  smsDelivered?: boolean;
  emailDelivered?: boolean;
  createdAt: string;
  paidAt?: string | null;
  updatedAt: string;
}

export interface OfflineActivationLicense {
  pin: string;
  planId: OfflinePlanId;
  planLabel: string;
  planBadge: string;
  durationDays: number;
  deviceId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  activatedAt: string;
  expiresAt: string;
  verifiedAt: string;
  signature: string;
}

export interface OfflinePeerPresence {
  peerId: string;
  uid: string;
  displayName: string;
  phoneMasked?: string;
  city: string;
  country: string;
  hubSpot: string;
  lat?: number | null;
  lng?: number | null;
  mode: 'NORMAL' | 'OFFLINE';
  pinActivated: boolean;
  channels: OfflineTransportChannel[];
  lastSeenIso: string;
  online: boolean;
  distanceKm?: number | null;
}

export interface OfflineGroupRoom {
  id: string;
  name: string;
  description: string;
  joinCode: string;
  category: 'GROUP' | 'COMMUNITY' | 'BROADCAST';
  ownerId: string;
  ownerName: string;
  memberCount: number;
  createdAtIso: string;
}

export interface OfflineConnectMessage {
  id: string;
  clientMsgId: string;
  roomId: string;
  roomName?: string;
  senderId: string;
  senderName: string;
  recipientId?: string;
  content: string;
  msgType:
    | 'text'
    | 'voice'
    | 'video'
    | 'image'
    | 'file'
    | 'pdf'
    | 'note'
    | 'document'
    | 'poll'
    | 'announcement'
    | 'broadcast'
    | 'sticker'
    | 'status'
    | 'screen_share'
    | 'call_signal';
  mediaUrl?: string | null;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
  voiceDuration?: number;
  poll?: {
    question: string;
    options: Array<{ label: string; votes: string[] }>;
  } | null;
  replyTo?: {
    id: string;
    senderName: string;
    snippet: string;
  } | null;
  forwardedFrom?: string | null;
  reactions?: Record<string, string[]>;
  savedOffline?: boolean;
  downloadedOffline?: boolean;
  transportChannel: OfflineTransportChannel;
  queueStatus: 'QUEUED' | 'SYNCED' | 'DELIVERED_NEARBY';
  mode: 'NORMAL' | 'OFFLINE';
  createdAtMs: number;
  createdAtIso: string;
  syncedAtIso?: string;
}

export function getOfflinePinDisplayStatus(rec: OfflinePinRecord): OfflineDisplayStatus {
  if (rec.status === 'BLOCKED') return 'DEACTIVATED';
  if (
    rec.status === 'EXPIRED' ||
    (rec.expiresAt && Date.now() >= new Date(rec.expiresAt).getTime())
  ) {
    return 'EXPIRED';
  }
  if (rec.status === 'USED' || Boolean(rec.activatedAt) || Boolean(rec.deviceId)) {
    return 'USED';
  }
  return 'UNUSED';
}

export function computeOfflineDaysRemaining(expiresAt?: string | null): {
  expired: boolean;
  daysLeft: number;
  hoursLeft: number;
  msLeft: number;
  showOneDayWarning: boolean;
} {
  if (!expiresAt) {
    return { expired: true, daysLeft: 0, hoursLeft: 0, msLeft: 0, showOneDayWarning: false };
  }
  const msLeft = new Date(expiresAt).getTime() - Date.now();
  if (!Number.isFinite(msLeft) || msLeft <= 0) {
    return { expired: true, daysLeft: 0, hoursLeft: 0, msLeft: 0, showOneDayWarning: false };
  }
  const hoursLeft = Math.ceil(msLeft / 3_600_000);
  const daysLeft = Math.ceil(msLeft / 86_400_000);
  return {
    expired: false,
    daysLeft,
    hoursLeft,
    msLeft,
    showOneDayWarning: daysLeft <= 1,
  };
}
