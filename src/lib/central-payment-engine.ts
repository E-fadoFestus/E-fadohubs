import crypto from 'crypto';
import { getServerDb, getServerTimestamp } from './server-firestore.js';
import { verifyPaystackPayment, verifyPaystackSignature } from './paystack.js';
import { acquireInFlightLock, maskPhoneNumber, releaseInFlightLock } from './wallet-security.js';
import { sendAutoPinNotifications } from './auto-pin-delivery.js';
import {
  allocateSectorPinInTx,
  findAdminPoolCandidateIds,
  type CanonicalPoolSector,
} from './admin-pin-pool.js';
import {
  DEFAULT_PIN_PRICING,
  JAMB_PIN_ALPHABET,
  findPinPackageById,
  mergeJambPinPricing,
  normalizeNigerianPhoneDigits,
} from '../constants/jambPinConfig.js';
import {
  DEFAULT_WAEC_PIN_PRICING,
  WAEC_PIN_ALPHABET,
  findWaecPinPackageById,
  mergeWaecPinPricing,
} from '../constants/waecPinConfig.js';
import {
  DEFAULT_NECO_PIN_PRICING,
  NECO_PIN_ALPHABET,
  findNecoPinPackageById,
  mergeNecoPinPricing,
} from '../constants/necoPinConfig.js';
import {
  DEFAULT_POST_UTME_PIN_PRICING,
  POST_UTME_PIN_ALPHABET,
  findPostUtmePinPackageById,
  mergePostUtmePinPricing,
} from '../constants/postUtmePinConfig.js';
import {
  DEFAULT_JOB_PIN_PRICING,
  JOB_PIN_ALPHABET,
  findJobPinPackageById,
  mergeJobPinPricing,
} from '../constants/jobPinConfig.js';
import {
  OFFLINE_CONNECT_PLANS,
  OFFLINE_PIN_ALPHABET,
  findOfflinePlanById,
} from '../constants/offlineConnectConfig.js';
import {
  buildClassGroupMeta,
  calculateSeminarCurrencyAmount,
  generateClassCode,
} from '../constants/classGrouping.js';
import type { ExamPaymentType } from '../constants/paymentVoucherConfig.js';

export type SupportedGateway = 'paystack' | 'flutterwave' | 'squad';
export type EngineProductType =
  | 'WALLET_TOPUP'
  | 'EXAM_PIN'
  | 'SEMINAR'
  | 'CLASS'
  | 'LIVE_CLASS'
  | 'CBT_PRACTICE'
  | 'OFFLINE_CONNECT';

export interface CentralVerifyRequest {
  reference: string;
  transactionId?: string;
  gateway?: SupportedGateway | string;
  userId?: string;
  fromWebhook?: boolean;
  webhookPayload?: any;
  fallbackMetadata?: Record<string, any>;
}

export interface CentralFulfillmentResult {
  ok: boolean;
  status: 'VERIFIED' | 'ALREADY_VERIFIED' | 'NOT_PAID' | 'PENDING' | 'ERROR';
  alreadyVerified?: boolean;
  transientError?: boolean;
  reference: string;
  gateway?: SupportedGateway;
  productType?: EngineProductType;
  sector?: string;
  exam?: ExamPaymentType;
  amount?: number;
  currency?: string;
  pin?: string | null;
  classCode?: string | null;
  groupId?: string | null;
  classLabel?: string | null;
  classTime?: string | null;
  joinLink?: string | null;
  newBalance?: number | null;
  userId?: string | null;
  buyerName?: string | null;
  buyerPhone?: string | null;
  buyerEmail?: string | null;
  smsDelivered?: boolean;
  emailDelivered?: boolean;
  fulfilledAt?: string | null;
  message: string;
}

const ACTIVE_CURRENCIES = new Set(['NGN', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'GHS', 'ZAR', 'KES', 'XOF']);

const SECTOR_CONFIG: Record<
  ExamPaymentType,
  {
    pinsCollection: string;
    ordersCollection: string;
    phonePinsCollection: string;
    settingsCollection: string;
    pinPrefix: string;
    alphabet: string;
    label: string;
  }
> = {
  JAMB: {
    pinsCollection: 'jamb_cbt_pins',
    ordersCollection: 'jamb_cbt_paystack_orders',
    phonePinsCollection: 'jamb_cbt_phone_pins',
    settingsCollection: 'jamb_cbt_settings',
    pinPrefix: 'EFADO-JAMB',
    alphabet: JAMB_PIN_ALPHABET,
    label: 'JAMB',
  },
  WAEC: {
    pinsCollection: 'waec_cbt_pins',
    ordersCollection: 'waec_cbt_paystack_orders',
    phonePinsCollection: 'waec_cbt_phone_pins',
    settingsCollection: 'waec_cbt_settings',
    pinPrefix: 'EFADO-WAEC',
    alphabet: WAEC_PIN_ALPHABET,
    label: 'WAEC',
  },
  NECO: {
    pinsCollection: 'neco_cbt_pins',
    ordersCollection: 'neco_cbt_paystack_orders',
    phonePinsCollection: 'neco_cbt_phone_pins',
    settingsCollection: 'neco_cbt_settings',
    pinPrefix: 'EFADO-NECO',
    alphabet: NECO_PIN_ALPHABET,
    label: 'NECO',
  },
  POST_UTME: {
    pinsCollection: 'post_utme_cbt_pins',
    ordersCollection: 'post_utme_cbt_paystack_orders',
    phonePinsCollection: 'post_utme_cbt_phone_pins',
    settingsCollection: 'post_utme_cbt_settings',
    pinPrefix: 'EFADO-PUTME-UNI',
    alphabet: POST_UTME_PIN_ALPHABET,
    label: 'Post-UTME',
  },
  JOB: {
    pinsCollection: 'job_cbt_pins',
    ordersCollection: 'job_cbt_paystack_orders',
    phonePinsCollection: 'job_cbt_phone_pins',
    settingsCollection: 'job_cbt_settings',
    pinPrefix: 'EFADO-JOB INTERVIEW',
    alphabet: JOB_PIN_ALPHABET,
    label: 'EFADO JOB CBT HUB',
  },
};

function docExists(snap: any): boolean {
  if (!snap) return false;
  return typeof snap.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap.exists);
}

function cleanSecret(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/[;\s]/g, '');
}

function toMinorUnits(amount: number): number {
  const n = Number(amount);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function fromMinorUnits(minor: number): number {
  const n = Number(minor);
  return Number.isFinite(n) ? Math.round(n) / 100 : 0;
}

function generatePinCode(prefix: string, alphabet: string): string {
  const bytes = crypto.randomBytes(8);
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += alphabet[bytes[i] % alphabet.length];
    seg2 += alphabet[bytes[i + 4] % alphabet.length];
  }
  return `${prefix}-${seg1}-${seg2}`;
}

export function getPhoneLookupHashes(rawPhone: string): string[] {
  const digits = normalizeNigerianPhoneDigits(rawPhone || '');
  const trimmed = String(rawPhone || '').replace(/\D/g, '');
  const set = new Set<string>();
  if (digits) set.add(digits);
  if (digits.length === 11 && digits.startsWith('0')) {
    set.add(`234${digits.slice(1)}`);
    set.add(digits.slice(1));
  } else if (digits.length === 10 && /^[789]/.test(digits)) {
    set.add(`0${digits}`);
    set.add(`234${digits}`);
  } else if (digits.length === 13 && digits.startsWith('234')) {
    set.add(`0${digits.slice(3)}`);
    set.add(digits.slice(3));
  }
  if (trimmed && trimmed.length >= 7) {
    set.add(trimmed);
  }
  return Array.from(set).map((item) =>
    crypto.createHash('sha256').update(item).digest('hex')
  );
}

export function getEmailLookupHash(rawEmail: string): string | null {
  const clean = String(rawEmail || '').trim().toLowerCase();
  if (!clean || !clean.includes('@')) return null;
  return crypto.createHash('sha256').update(clean).digest('hex');
}

export function getSquadSecretKey(): string {
  return cleanSecret(
    process.env.SQUAD_SECRET_KEY ||
      process.env.SQUAD_LIVE_SECRET_KEY ||
      process.env.SQUAD_TEST_SECRET_KEY ||
      process.env.SQUAD_API_KEY
  );
}

export function verifySquadWebhookSignature(rawBody: string | Buffer, signatureHeader: string): boolean {
  const secret = getSquadSecretKey();
  if (!secret || !signatureHeader || !rawBody) return false;
  try {
    const hash = crypto
      .createHmac('sha512', secret)
      .update(rawBody)
      .digest('hex')
      .toUpperCase();
    const sigClean = String(signatureHeader || '').trim().toUpperCase();
    const a = Buffer.from(hash, 'utf8');
    const b = Buffer.from(sigClean, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export { verifyPaystackSignature };

async function getFlutterwaveBearer(): Promise<string> {
  const direct = cleanSecret(
    process.env.FLWSECK_LIVE ||
      process.env.FLW_SECRET_KEY ||
      process.env.FLUTTERWAVE_SECRET_KEY ||
      process.env.FLWSECK
  );
  if (direct) return direct;

  const clientId = cleanSecret(
    process.env.FLUTTERWAVE_CLIENT_ID ||
      process.env.VITE_FLUTTERWAVE_CLIENT_ID ||
      process.env.FLW_PUBLIC_KEY ||
      process.env.VITE_FLW_PUBLIC_KEY ||
      process.env.FLWPUBK_LIVE ||
      process.env.FLUTTERWAVE_PUBLIC_KEY
  );
  const clientSecret = cleanSecret(process.env.FLUTTERWAVE_CLIENT_SECRET);
  if (clientId && clientSecret) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 9000);
      const tokenRes = await fetch(
        'https://idp.flutterwave.com/realms/flutterwave/protocol/openid-connect/token',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'client_credentials',
          }).toString(),
          signal: controller.signal,
        }
      );
      clearTimeout(t);
      const tokenData: any = await tokenRes.json().catch(() => null);
      if (tokenRes.ok && tokenData?.access_token) {
        return String(tokenData.access_token);
      }
    } catch {
      // Fallback below
    }
    return clientSecret;
  }
  return '';
}

interface VerifiedGatewayPayment {
  status: 'PAID' | 'NOT_PAID' | 'TRANSIENT_ERROR';
  gateway: SupportedGateway;
  amount: number;
  amountMinor: number;
  currency: string;
  channel: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  paidAt: string;
  metadata: Record<string, any>;
  gatewayTransactionId?: string;
  reason?: string;
}

async function verifyPaystackGateway(reference: string): Promise<VerifiedGatewayPayment> {
  try {
    const res = await verifyPaystackPayment(reference);
    const d = res?.data;
    if (res?.status && d?.status === 'success') {
      const amountMinor = Number(d.amount || 0);
      return {
        status: 'PAID',
        gateway: 'paystack',
        amount: fromMinorUnits(amountMinor),
        amountMinor,
        currency: String(d.currency || 'NGN').trim().toUpperCase(),
        channel: String(d.channel || d.authorization?.channel || 'Paystack').trim(),
        customerEmail: String(d.customer?.email || d.metadata?.buyerEmail || '').trim().toLowerCase(),
        customerName: String(
          d.metadata?.buyerName ||
            d.metadata?.studentName ||
            [d.customer?.first_name, d.customer?.last_name].filter(Boolean).join(' ') ||
            ''
        ).trim(),
        customerPhone: String(
          d.metadata?.buyerPhone ||
            d.metadata?.studentPhone ||
            d.metadata?.phone ||
            d.customer?.phone ||
            ''
        ).trim(),
        paidAt: String(d.paid_at || d.paidAt || new Date().toISOString()),
        metadata: (d.metadata && typeof d.metadata === 'object' ? d.metadata : {}) as Record<string, any>,
        gatewayTransactionId: d.id ? String(d.id) : undefined,
      };
    }
    return {
      status: 'NOT_PAID',
      gateway: 'paystack',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Paystack',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: String(d?.gateway_response || res?.message || `Paystack status: ${d?.status || 'unpaid'}`),
    };
  } catch (err: any) {
    const code = Number(err?.status || 0);
    const msg = String(err?.message || '').toLowerCase();
    // 400 / 404 from Paystack "Transaction reference not found" -> NOT_PAID on Paystack
    if (code === 400 || code === 404 || msg.includes('not found')) {
      return {
        status: 'NOT_PAID',
        gateway: 'paystack',
        amount: 0,
        amountMinor: 0,
        currency: 'NGN',
        channel: 'Paystack',
        customerEmail: '',
        customerName: '',
        customerPhone: '',
        paidAt: '',
        metadata: {},
        reason: err?.message || 'Transaction reference not found on Paystack',
      };
    }
    if (msg.includes('not configured')) {
      return {
        status: 'NOT_PAID',
        gateway: 'paystack',
        amount: 0,
        amountMinor: 0,
        currency: 'NGN',
        channel: 'Paystack',
        customerEmail: '',
        customerName: '',
        customerPhone: '',
        paidAt: '',
        metadata: {},
        reason: 'Paystack secret key not configured',
      };
    }
    return {
      status: 'TRANSIENT_ERROR',
      gateway: 'paystack',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Paystack',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: err?.message || 'Paystack verification network error',
    };
  }
}

async function verifyFlutterwaveGateway(
  reference: string,
  transactionId?: string
): Promise<VerifiedGatewayPayment> {
  const token = await getFlutterwaveBearer();
  if (!token) {
    return {
      status: 'NOT_PAID',
      gateway: 'flutterwave',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Flutterwave',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: 'Flutterwave key not configured',
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const endpoint = transactionId
      ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`
      : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`;

    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const json: any = await res.json().catch(() => null);
    const d = json?.data;
    const flwStatus = String(d?.status || '').toLowerCase();

    if (
      res.ok &&
      json?.status === 'success' &&
      (flwStatus === 'successful' || flwStatus === 'completed')
    ) {
      const amount = Number(d.charged_amount || d.amount || 0);
      return {
        status: 'PAID',
        gateway: 'flutterwave',
        amount,
        amountMinor: toMinorUnits(amount),
        currency: String(d.currency || 'NGN').trim().toUpperCase(),
        channel: String(d.payment_type || 'Flutterwave').trim(),
        customerEmail: String(d.customer?.email || d.meta?.buyerEmail || '').trim().toLowerCase(),
        customerName: String(d.customer?.name || d.meta?.buyerName || d.meta?.studentName || '').trim(),
        customerPhone: String(
          d.customer?.phone_number || d.meta?.buyerPhone || d.meta?.studentPhone || ''
        ).trim(),
        paidAt: String(d.created_at || new Date().toISOString()),
        metadata: (d.meta && typeof d.meta === 'object' ? d.meta : {}) as Record<string, any>,
        gatewayTransactionId: d.id ? String(d.id) : transactionId,
      };
    }

    if (res.status >= 500) {
      return {
        status: 'TRANSIENT_ERROR',
        gateway: 'flutterwave',
        amount: 0,
        amountMinor: 0,
        currency: 'NGN',
        channel: 'Flutterwave',
        customerEmail: '',
        customerName: '',
        customerPhone: '',
        paidAt: '',
        metadata: {},
        reason: json?.message || `Flutterwave status ${res.status}`,
      };
    }

    return {
      status: 'NOT_PAID',
      gateway: 'flutterwave',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Flutterwave',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: String(json?.message || `Flutterwave status: ${flwStatus || 'unpaid'}`),
    };
  } catch (err: any) {
    return {
      status: 'TRANSIENT_ERROR',
      gateway: 'flutterwave',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Flutterwave',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: err?.message || 'Flutterwave network error',
    };
  }
}

async function verifySquadGateway(reference: string): Promise<VerifiedGatewayPayment> {
  const secret = getSquadSecretKey();
  if (!secret) {
    return {
      status: 'NOT_PAID',
      gateway: 'squad',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Squad',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: 'Squad key not configured',
    };
  }

  const baseUrl = secret.startsWith('sandbox_sk_')
    ? 'https://sandbox-api-d.squadco.com'
    : 'https://api-d.squadco.com';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${baseUrl}/transaction/verify/${encodeURIComponent(reference)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const json: any = await res.json().catch(() => null);
    const d = json?.data;
    const sqStatus = String(d?.transaction_status || '').toLowerCase();

    if (res.ok && (json?.status === 200 || json?.success === true) && (sqStatus === 'success' || sqStatus === 'successful')) {
      const rawMinor = Number(d.transaction_amount || 0);
      const amount = fromMinorUnits(rawMinor);
      const meta = (d.meta && typeof d.meta === 'object' ? d.meta : {}) as Record<string, any>;
      return {
        status: 'PAID',
        gateway: 'squad',
        amount,
        amountMinor: rawMinor,
        currency: String(d.transaction_currency_id || d.currency || 'NGN').trim().toUpperCase(),
        channel: String(d.transaction_type || 'Squad').trim(),
        customerEmail: String(d.email || meta?.buyerEmail || '').trim().toLowerCase(),
        customerName: String(d.customer_name || meta?.buyerName || meta?.studentName || '').trim(),
        customerPhone: String(meta?.buyerPhone || meta?.studentPhone || meta?.phone || '').trim(),
        paidAt: String(d.created_at || new Date().toISOString()),
        metadata: meta,
        gatewayTransactionId: d.transaction_ref ? String(d.transaction_ref) : reference,
      };
    }

    if (res.status >= 500) {
      return {
        status: 'TRANSIENT_ERROR',
        gateway: 'squad',
        amount: 0,
        amountMinor: 0,
        currency: 'NGN',
        channel: 'Squad',
        customerEmail: '',
        customerName: '',
        customerPhone: '',
        paidAt: '',
        metadata: {},
        reason: json?.message || `Squad status ${res.status}`,
      };
    }

    return {
      status: 'NOT_PAID',
      gateway: 'squad',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Squad',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: String(json?.message || `Squad status: ${sqStatus || 'unpaid'}`),
    };
  } catch (err: any) {
    return {
      status: 'TRANSIENT_ERROR',
      gateway: 'squad',
      amount: 0,
      amountMinor: 0,
      currency: 'NGN',
      channel: 'Squad',
      customerEmail: '',
      customerName: '',
      customerPhone: '',
      paidAt: '',
      metadata: {},
      reason: err?.message || 'Squad network error',
    };
  }
}

interface OrderContext {
  txDoc: any;
  pendingDoc: any;
  sectorOrder?: { exam: ExamPaymentType; collection: string; data: any };
  autoPinOrder?: any;
  offlineOrder?: any;
  existingSeminarPass?: any;
}

async function gatherOrderContext(db: any, reference: string): Promise<OrderContext> {
  const [
    txSnap,
    pendingSnap,
    jambSnap,
    waecSnap,
    necoSnap,
    putmeSnap,
    jobSnap,
    autoSnap,
    offlineSnap,
  ] = await Promise.all([
    db.doc(`transactions/${reference}`).get().catch(() => null),
    db.doc(`pendingPayments/${reference}`).get().catch(() => null),
    db.doc(`jamb_cbt_paystack_orders/${reference}`).get().catch(() => null),
    db.doc(`waec_cbt_paystack_orders/${reference}`).get().catch(() => null),
    db.doc(`neco_cbt_paystack_orders/${reference}`).get().catch(() => null),
    db.doc(`post_utme_cbt_paystack_orders/${reference}`).get().catch(() => null),
    db.doc(`job_cbt_paystack_orders/${reference}`).get().catch(() => null),
    db.doc(`auto_pin_orders/${reference}`).get().catch(() => null),
    db.doc(`offline_connect_orders/${reference}`).get().catch(() => null),
  ]);

  let sectorOrder: OrderContext['sectorOrder'];
  if (docExists(jambSnap)) {
    sectorOrder = { exam: 'JAMB', collection: 'jamb_cbt_paystack_orders', data: jambSnap.data() };
  } else if (docExists(waecSnap)) {
    sectorOrder = { exam: 'WAEC', collection: 'waec_cbt_paystack_orders', data: waecSnap.data() };
  } else if (docExists(necoSnap)) {
    sectorOrder = { exam: 'NECO', collection: 'neco_cbt_paystack_orders', data: necoSnap.data() };
  } else if (docExists(putmeSnap)) {
    sectorOrder = { exam: 'POST_UTME', collection: 'post_utme_cbt_paystack_orders', data: putmeSnap.data() };
  } else if (docExists(jobSnap)) {
    sectorOrder = { exam: 'JOB', collection: 'job_cbt_paystack_orders', data: jobSnap.data() };
  }

  let existingSeminarPass: any = null;
  try {
    const semQ = await db
      .collection('jamb_seminar_passes')
      .where('reference', '==', reference)
      .limit(1)
      .get();
    if (semQ?.docs?.length > 0) {
      existingSeminarPass = semQ.docs[0].data();
    }
  } catch {
    // Non-fatal
  }

  return {
    txDoc: docExists(txSnap) ? txSnap.data() : null,
    pendingDoc: docExists(pendingSnap) ? pendingSnap.data() : null,
    sectorOrder,
    autoPinOrder: docExists(autoSnap) ? autoSnap.data() : null,
    offlineOrder: docExists(offlineSnap) ? offlineSnap.data() : null,
    existingSeminarPass,
  };
}

function detectGatewaySequence(
  reference: string,
  explicitGateway?: string,
  ctx?: OrderContext
): SupportedGateway[] {
  const cleanExplicit = String(explicitGateway || '').trim().toLowerCase();
  if (cleanExplicit === 'paystack' || cleanExplicit === 'flutterwave' || cleanExplicit === 'squad') {
    const others = (['paystack', 'flutterwave', 'squad'] as SupportedGateway[]).filter(
      (g) => g !== cleanExplicit
    );
    return [cleanExplicit, ...others];
  }

  const dbGateway = String(
    ctx?.offlineOrder?.provider ||
      ctx?.autoPinOrder?.provider ||
      ctx?.pendingDoc?.gateway ||
      ctx?.txDoc?.gateway ||
      ''
  )
    .trim()
    .toLowerCase();

  if (dbGateway.includes('flutterwave')) return ['flutterwave', 'paystack', 'squad'];
  if (dbGateway.includes('squad')) return ['squad', 'paystack', 'flutterwave'];
  if (dbGateway.includes('paystack') || ctx?.sectorOrder) return ['paystack', 'flutterwave', 'squad'];

  const upper = reference.toUpperCase();
  if (upper.startsWith('EFADO-FLW-') || upper.startsWith('EFD-FLU-') || upper.startsWith('FLW')) {
    return ['flutterwave', 'paystack', 'squad'];
  }
  if (upper.startsWith('EFADO-SQD-') || upper.startsWith('EFD-SQU-') || upper.startsWith('SQD')) {
    return ['squad', 'paystack', 'flutterwave'];
  }
  return ['paystack', 'flutterwave', 'squad'];
}

async function resolveUserId(
  db: any,
  reference: string,
  ctx: OrderContext,
  meta: Record<string, any>,
  customerEmail: string,
  customerPhone: string
): Promise<string | null> {
  const candidates = [
    meta.userId,
    ctx.pendingDoc?.userId,
    ctx.txDoc?.userId,
    ctx.sectorOrder?.data?.userId,
    ctx.autoPinOrder?.userId,
    ctx.offlineOrder?.userId,
    ctx.existingSeminarPass?.userId,
  ];
  for (const cand of candidates) {
    const clean = String(cand || '').trim();
    if (clean && clean !== 'guest' && !clean.includes('@')) {
      return clean;
    }
  }

  // Fallback 1: Lookup user by email
  const email = String(customerEmail || meta.buyerEmail || ctx.txDoc?.email || '').trim().toLowerCase();
  if (email && email.includes('@') && !email.endsWith('@buyer.e-fado.com')) {
    try {
      const snap = await db.collection('users').where('email', '==', email).limit(1).get();
      if (snap?.docs?.length > 0) {
        return snap.docs[0].id;
      }
    } catch {
      // Ignore query errors
    }
  }

  // Fallback 2: Lookup user by phone
  const cleanDigits = normalizeNigerianPhoneDigits(customerPhone || '');
  if (cleanDigits && cleanDigits.length >= 10) {
    for (const phoneCandidate of [customerPhone.trim(), cleanDigits]) {
      try {
        const snap = await db.collection('users').where('phoneNumber', '==', phoneCandidate).limit(1).get();
        if (snap?.docs?.length > 0) {
          return snap.docs[0].id;
        }
      } catch {
        // Ignore
      }
    }
  }

  // Fallback 3: EFADO-FUND-{uidPrefix8}-{timestamp} pattern match when UID wasn't attached in metadata
  const fundMatch = reference.match(/^EFADO-FUND-([A-Za-z0-9]{6,10})-\d+/);
  if (fundMatch) {
    const prefix = fundMatch[1];
    try {
      const snap = await db.collection('users').limit(300).get();
      const matchedDoc = (snap?.docs || []).find((d: any) => String(d.id || '').startsWith(prefix));
      if (matchedDoc) {
        return matchedDoc.id;
      }
    } catch {
      // Ignore
    }
  }

  // Fallback 4: Email placeholder like {uid}@efado.com
  const efadoPseudoMatch = email.match(/^([a-zA-Z0-9_-]{20,36})@efado\.com$/);
  if (efadoPseudoMatch) {
    return efadoPseudoMatch[1];
  }

  return null;
}

function classifyExamSector(
  reference: string,
  ctx: OrderContext,
  meta: Record<string, any>
): { exam: ExamPaymentType; subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY' } | null {
  if (ctx.sectorOrder) {
    const sub = String(ctx.sectorOrder.data?.subSector || meta.subSector || '').toUpperCase();
    return {
      exam: ctx.sectorOrder.exam,
      subSector:
        ctx.sectorOrder.exam === 'POST_UTME'
          ? sub === 'POSTUTME_POLY'
            ? 'POSTUTME_POLY'
            : 'POSTUTME_UNI'
          : undefined,
    };
  }
  const rawExam = String(
    ctx.autoPinOrder?.subSector ||
      ctx.autoPinOrder?.exam ||
      ctx.autoPinOrder?.sector ||
      meta.subSector ||
      meta.sector ||
      meta.exam ||
      ''
  )
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

  if (rawExam.includes('POLY')) return { exam: 'POST_UTME', subSector: 'POSTUTME_POLY' };
  if (rawExam.includes('POST') || rawExam === 'PUTME' || rawExam === 'PUTM') {
    return { exam: 'POST_UTME', subSector: 'POSTUTME_UNI' };
  }
  if (rawExam.includes('WAEC')) return { exam: 'WAEC' };
  if (rawExam.includes('NECO')) return { exam: 'NECO' };
  if (rawExam.includes('JOB')) return { exam: 'JOB' };
  if (rawExam.includes('JAMB')) return { exam: 'JAMB' };

  const upper = reference.toUpperCase();
  if (upper.startsWith('EFADO-JAMB-')) return { exam: 'JAMB' };
  if (upper.startsWith('EFADO-WAEC-')) return { exam: 'WAEC' };
  if (upper.startsWith('EFADO-NECO-')) return { exam: 'NECO' };
  if (upper.startsWith('EFADO-PUTME-') || upper.startsWith('EFADO-POSTUTME-') || upper.startsWith('EFADO-PUTM-')) {
    return { exam: 'POST_UTME', subSector: 'POSTUTME_UNI' };
  }
  if (upper.startsWith('EFADO-JOB-')) return { exam: 'JOB' };

  return null;
}

function classifyProductType(
  reference: string,
  ctx: OrderContext,
  meta: Record<string, any>
): EngineProductType {
  const upper = reference.toUpperCase();
  const explicitProduct = String(meta.productType || ctx.pendingDoc?.productType || ctx.txDoc?.productType || '')
    .trim()
    .toUpperCase();
  const purpose = String(meta.purpose || ctx.pendingDoc?.purpose || ctx.txDoc?.purpose || '')
    .trim()
    .toLowerCase();

  if (explicitProduct === 'OFFLINE_CONNECT' || ctx.offlineOrder || upper.startsWith('EFADO-OFF-') || purpose.includes('offline')) {
    return 'OFFLINE_CONNECT';
  }
  if (
    explicitProduct === 'SEMINAR' ||
    explicitProduct === 'CLASS' ||
    explicitProduct === 'LIVE_CLASS' ||
    explicitProduct === 'CBT_PRACTICE' ||
    ctx.existingSeminarPass ||
    upper.startsWith('EFD-JAMB-') ||
    purpose.includes('jamb_class_enrollment') ||
    purpose.includes('seminar') ||
    purpose.includes('class') ||
    Boolean(meta.classTime || ctx.pendingDoc?.classTime || ctx.txDoc?.classTime)
  ) {
    if (explicitProduct === 'CBT_PRACTICE' || purpose.includes('cbt_practice')) return 'CBT_PRACTICE';
    if (explicitProduct === 'LIVE_CLASS' || purpose.includes('live_class')) return 'LIVE_CLASS';
    return meta.mode === 'master' ? 'CLASS' : 'SEMINAR';
  }
  if (
    explicitProduct === 'EXAM_PIN' ||
    ctx.sectorOrder ||
    ctx.autoPinOrder ||
    upper.startsWith('EFADO-JAMB-') ||
    upper.startsWith('EFADO-WAEC-') ||
    upper.startsWith('EFADO-NECO-') ||
    upper.startsWith('EFADO-PUTME-') ||
    upper.startsWith('EFADO-JOB-') ||
    upper.startsWith('EFADO-FLW-') ||
    purpose.includes('pin')
  ) {
    return 'EXAM_PIN';
  }
  return 'WALLET_TOPUP';
}

async function resolveDynamicExamPackage(
  db: any,
  exam: ExamPaymentType,
  packageId: string,
  paidAmountNgn: number,
  existingOrder?: any
): Promise<{
  id: string;
  type: 'SINGLE' | 'CENTRE';
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
}> {
  const cfg = SECTOR_CONFIG[exam];
  let pricingRaw: any = null;
  try {
    const snap = await db.collection(cfg.settingsCollection).doc('pin_pricing').get();
    if (docExists(snap)) pricingRaw = snap.data();
  } catch {
    // Use defaults
  }

  let foundPkg: any = null;
  if (exam === 'WAEC') {
    const p = mergeWaecPinPricing(pricingRaw || DEFAULT_WAEC_PIN_PRICING);
    foundPkg = findWaecPinPackageById(packageId, p);
  } else if (exam === 'NECO') {
    const p = mergeNecoPinPricing(pricingRaw || DEFAULT_NECO_PIN_PRICING);
    foundPkg = findNecoPinPackageById(packageId, p);
  } else if (exam === 'POST_UTME') {
    const p = mergePostUtmePinPricing(pricingRaw || DEFAULT_POST_UTME_PIN_PRICING);
    foundPkg = findPostUtmePinPackageById(packageId, p);
  } else if (exam === 'JOB') {
    const p = mergeJobPinPricing(pricingRaw || DEFAULT_JOB_PIN_PRICING);
    foundPkg = findJobPinPackageById(packageId, p);
  } else {
    const p = mergeJambPinPricing(pricingRaw || DEFAULT_PIN_PRICING);
    foundPkg = findPinPackageById(packageId, p);
  }

  const orderPrice = Number(existingOrder?.amountNgn || foundPkg?.priceNgn || paidAmountNgn || 0);
  return {
    id: String(existingOrder?.packageId || foundPkg?.id || packageId || 'custom_pin'),
    type: (existingOrder?.type || existingOrder?.packageType || foundPkg?.type || (orderPrice >= 2000 ? 'CENTRE' : 'SINGLE')) as 'SINGLE' | 'CENTRE',
    priceNgn: orderPrice > 0 ? orderPrice : paidAmountNgn,
    durationDays: Number(existingOrder?.durationDays || foundPkg?.durationDays || 30),
    durationLabel: String(existingOrder?.durationLabel || existingOrder?.packageLabel || foundPkg?.durationLabel || `${paidAmountNgn.toLocaleString()} PIN Access`),
    maxStudents: Number(existingOrder?.maxStudents || foundPkg?.maxStudents || 1),
  };
}

async function indexPinForPhoneAndEmail(
  db: any,
  phonePinsCollection: string,
  phoneRaw: string,
  emailRaw: string,
  reference: string,
  extraMeta?: { pin?: string; exam?: string; productType?: EngineProductType }
): Promise<void> {
  const nowIso = new Date().toISOString();
  const phone = String(phoneRaw || '').trim();
  if (phone && phone.replace(/\D/g, '').length >= 7) {
    const hashes = getPhoneLookupHashes(phone);
    for (const phoneHash of hashes) {
      try {
        const idxRef = db.collection(phonePinsCollection).doc(phoneHash);
        const snap = await idxRef.get();
        const existing = docExists(snap) && Array.isArray(snap.data()?.references)
          ? (snap.data().references as string[])
          : [];
        if (!existing.includes(reference)) {
          await idxRef.set(
            {
              phoneHash,
              references: [reference, ...existing].slice(0, 100),
              updatedAt: nowIso,
            },
            { merge: true }
          );
        }
      } catch {
        // Non-fatal index error
      }
    }
  }

  const emailHash = getEmailLookupHash(emailRaw);
  if (emailHash) {
    try {
      const eRef = db.collection('efado_email_access_index').doc(emailHash);
      const snap = await eRef.get();
      const existing = docExists(snap) && Array.isArray(snap.data()?.references)
        ? (snap.data().references as string[])
        : [];
      if (!existing.includes(reference)) {
        await eRef.set(
          {
            emailHash,
            email: String(emailRaw).trim().toLowerCase(),
            references: [reference, ...existing].slice(0, 100),
            lastPin: extraMeta?.pin || snap.data()?.lastPin || null,
            updatedAt: nowIso,
          },
          { merge: true }
        );
      }
    } catch {
      // Non-fatal
    }
  }
}

async function sendUniversalAccessAlert(
  db: any,
  params: {
    title: string;
    message: string;
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    userId?: string | null;
    reference: string;
    type: string;
    link?: string;
    extra?: Record<string, any>;
  }
): Promise<{ smsDelivered: boolean; emailDelivered: boolean }> {
  let smsDelivered = false;
  let emailDelivered = false;
  const nowIso = new Date().toISOString();

  // 1. SMS via Termii or Twilio
  const digits = normalizeNigerianPhoneDigits(params.buyerPhone || '');
  let termiiPhone = '';
  let e164 = '';
  if (digits.startsWith('234') && digits.length >= 13) {
    termiiPhone = digits;
    e164 = `+${digits}`;
  } else if (digits.startsWith('0') && digits.length === 11) {
    termiiPhone = `234${digits.slice(1)}`;
    e164 = `+${termiiPhone}`;
  } else if (digits.length === 10 && /^[789]/.test(digits)) {
    termiiPhone = `234${digits}`;
    e164 = `+${termiiPhone}`;
  }

  if (termiiPhone) {
    const termiiKey = cleanSecret(process.env.TERMII_API_KEY);
    const termiiSender = String(process.env.TERMII_SENDER_ID || 'EFADO').trim();
    const twilioSid = cleanSecret(process.env.TWILIO_ACCOUNT_SID);
    const twilioToken = cleanSecret(process.env.TWILIO_AUTH_TOKEN);
    const twilioFrom = cleanSecret(process.env.TWILIO_FROM_NUMBER);

    if (termiiKey) {
      try {
        const res = await fetch('https://api.ng.termii.com/api/sms/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: termiiPhone,
            from: termiiSender,
            sms: params.message,
            type: 'plain',
            channel: 'generic',
            api_key: termiiKey,
          }),
        });
        if (res.ok) smsDelivered = true;
      } catch {}
    } else if (twilioSid && twilioToken && twilioFrom) {
      try {
        const authBasic = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authBasic}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            To: e164,
            From: twilioFrom,
            Body: params.message,
          }).toString(),
        });
        if (res.ok) smsDelivered = true;
      } catch {}
    }
  }

  // 2. Email via Resend or SendGrid
  const cleanEmail = String(params.buyerEmail || '').trim().toLowerCase();
  const isRealEmail =
    cleanEmail.includes('@') &&
    !cleanEmail.endsWith('@buyer.e-fado.com') &&
    !cleanEmail.endsWith('@efado.com');

  if (isRealEmail) {
    const resendKey = cleanSecret(process.env.RESEND_API_KEY);
    const sendgridKey = cleanSecret(process.env.SENDGRID_API_KEY);
    const fromEmail = String(
      process.env.RESEND_FROM_EMAIL || process.env.OTP_FROM_EMAIL || 'EFADO Hub <noreply@e-fado.com>'
    ).trim();

    if (resendKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: fromEmail,
            to: [cleanEmail],
            subject: params.title,
            text: params.message,
          }),
        });
        if (res.ok) emailDelivered = true;
      } catch {}
    } else if (sendgridKey) {
      try {
        const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: { Authorization: `Bearer ${sendgridKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: cleanEmail }] }],
            from: { email: 'noreply@e-fado.com', name: 'EFADO Hub' },
            subject: params.title,
            content: [{ type: 'text/plain', value: params.message }],
          }),
        });
        if (res.ok) emailDelivered = true;
      } catch {}
    }
  }

  // 3. In-app Notification + EFADO Mailbox
  try {
    await db.collection('efado_notifications').add({
      id: `notif_pay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: params.userId || (digits ? `phone:${digits}` : `ref:${params.reference}`),
      type: params.type,
      title: params.title,
      message: params.message,
      reference: params.reference,
      isRead: false,
      link: params.link || '/',
      createdAt: nowIso,
      ...(params.extra || {}),
    });
  } catch {}

  if (params.userId || isRealEmail) {
    try {
      let accDocs: any[] = [];
      if (params.userId) {
        const snap = await db.collection('email_accounts').where('userId', '==', params.userId).limit(2).get();
        accDocs = snap?.docs || [];
      }
      if (accDocs.length === 0 && isRealEmail) {
        const snap = await db.collection('email_accounts').where('emailAddress', '==', cleanEmail).limit(2).get();
        accDocs = snap?.docs || [];
      }
      for (const accDoc of accDocs) {
        await db.collection('email_messages').add({
          accountId: accDoc.id,
          sender: 'noreply@e-fado.com',
          recipients: [accDoc.data()?.emailAddress || cleanEmail],
          subject: params.title,
          content: params.message,
          folder: 'inbox',
          isRead: false,
          hasAttachments: false,
          timestamp: getServerTimestamp(),
        });
        emailDelivered = true;
      }
    } catch {}
  }

  return { smsDelivered, emailDelivered };
}

/**
 * ONE CENTRAL PAYMENT AND ACCESS ENGINE
 * Handles ALL products & ALL gateways idempotently via gateway verification.
 */
export async function centralPaymentAndAccessEngine(
  input: CentralVerifyRequest
): Promise<CentralFulfillmentResult> {
  const reference = String(input.reference || '').trim();
  if (!reference) {
    return {
      ok: false,
      status: 'ERROR',
      reference: '',
      message: 'Payment Reference ID is required.',
    };
  }

  const lockKey = `central_engine_${reference.toUpperCase()}`;
  if (!acquireInFlightLock(lockKey)) {
    return {
      ok: false,
      status: 'PENDING',
      transientError: true,
      reference,
      message: 'Verification is already running for this reference. Please wait 3 seconds and check again.',
    };
  }

  try {
    const db = getServerDb();
    if (!db) {
      return {
        ok: false,
        status: 'ERROR',
        transientError: true,
        reference,
        message: 'Server database connection unavailable.',
      };
    }

    // 1. Fast Idempotency Check against canonical payment_fulfillments OR existing fulfilled docs
    const fulfillmentRef = db.doc(`payment_fulfillments/${reference}`);
    const fulfillmentSnap = await fulfillmentRef.get().catch(() => null);
    if (docExists(fulfillmentSnap) && fulfillmentSnap.data()?.fulfilled === true) {
      const f = fulfillmentSnap.data();
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: f.gateway,
        productType: f.productType,
        sector: f.sector,
        exam: f.exam,
        amount: f.amount,
        currency: f.currency,
        pin: f.pin || null,
        classCode: f.classCode || null,
        groupId: f.groupId || null,
        classLabel: f.classLabel || null,
        classTime: f.classTime || null,
        joinLink: f.joinLink || null,
        newBalance: f.newBalance ?? null,
        userId: f.userId || null,
        buyerName: f.buyerName || null,
        buyerPhone: f.buyerPhone || null,
        buyerEmail: f.buyerEmail || null,
        fulfilledAt: f.fulfilledAt || null,
        message: 'Already Verified',
      };
    }

    // Gather all context docs before hitting gateway
    const ctx = await gatherOrderContext(db, reference);

    // Check if an earlier legacy path already fulfilled this reference
    if (ctx.sectorOrder?.data?.status === 'SUCCESS' && ctx.sectorOrder?.data?.pin) {
      const ord = ctx.sectorOrder.data;
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: 'paystack',
        productType: 'EXAM_PIN',
        exam: ctx.sectorOrder.exam,
        sector: SECTOR_CONFIG[ctx.sectorOrder.exam].label,
        amount: Number(ord.amountNgn || 0),
        currency: 'NGN',
        pin: ord.pin,
        buyerName: ord.buyerName || null,
        buyerEmail: ord.buyerEmail || null,
        fulfilledAt: ord.paidAt || ord.updatedAt || null,
        message: 'Already Verified',
      };
    }
    if (ctx.autoPinOrder?.status === 'SUCCESS' && ctx.autoPinOrder?.pin) {
      const ord = ctx.autoPinOrder;
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: 'flutterwave',
        productType: 'EXAM_PIN',
        exam: ord.exam,
        sector: ord.sectorLabel || ord.exam,
        amount: Number(ord.amountNgn || 0),
        currency: 'NGN',
        pin: ord.pin,
        buyerName: ord.buyerName || null,
        buyerEmail: ord.buyerEmail || null,
        fulfilledAt: ord.paidAt || ord.updatedAt || null,
        message: 'Already Verified',
      };
    }
    if (ctx.offlineOrder?.status === 'SUCCESS' && ctx.offlineOrder?.pin) {
      const ord = ctx.offlineOrder;
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: String(ord.provider || 'paystack').toLowerCase() as SupportedGateway,
        productType: 'OFFLINE_CONNECT',
        amount: Number(ord.amountNgn || 0),
        currency: 'NGN',
        pin: ord.pin,
        buyerName: ord.buyerName || null,
        buyerPhone: ord.buyerPhone || null,
        buyerEmail: ord.buyerEmail || null,
        fulfilledAt: ord.paidAt || ord.updatedAt || null,
        message: 'Already Verified',
      };
    }
    if (ctx.txDoc?.credited === true && (ctx.txDoc?.status === 'completed' || ctx.txDoc?.status === 'success')) {
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: (ctx.txDoc.gateway || 'paystack') as SupportedGateway,
        productType: 'WALLET_TOPUP',
        amount: Number(ctx.txDoc.amount || 0),
        currency: String(ctx.txDoc.currency || 'NGN'),
        newBalance: ctx.txDoc.balanceAfter ?? null,
        userId: ctx.txDoc.userId || null,
        buyerEmail: ctx.txDoc.email || null,
        fulfilledAt: ctx.txDoc.createdAtIso || null,
        message: 'Already Verified',
      };
    }
    if (ctx.existingSeminarPass?.paid === true && ctx.existingSeminarPass?.code) {
      const sp = ctx.existingSeminarPass;
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: (sp.paymentMethod || 'paystack') as SupportedGateway,
        productType: sp.mode === 'master' ? 'CLASS' : 'SEMINAR',
        amount: Number(sp.amount || sp.amountNgn || 0),
        currency: String(sp.currency || 'NGN'),
        classCode: sp.code,
        groupId: sp.groupId || null,
        classLabel: sp.classLabel || null,
        classTime: sp.timeToken || null,
        joinLink: sp.groupId ? `/live-class/${sp.groupId}` : '/seminar',
        userId: sp.userId || null,
        buyerName: sp.name || null,
        buyerPhone: sp.phone || null,
        buyerEmail: sp.email || null,
        fulfilledAt: sp.createdAt || null,
        message: 'Already Verified',
      };
    }

    // 2. Verify Payment Directly with Gateway API (Trust Gateway Only)
    const gatewaySequence = detectGatewaySequence(reference, input.gateway, ctx);
    let verified: VerifiedGatewayPayment | null = null;
    let sawTransient = false;

    for (const gw of gatewaySequence) {
      let attempt: VerifiedGatewayPayment;
      if (gw === 'paystack') {
        attempt = await verifyPaystackGateway(reference);
      } else if (gw === 'flutterwave') {
        attempt = await verifyFlutterwaveGateway(reference, input.transactionId);
      } else {
        attempt = await verifySquadGateway(reference);
      }

      if (attempt.status === 'PAID') {
        verified = attempt;
        break;
      }
      if (attempt.status === 'TRANSIENT_ERROR') {
        sawTransient = true;
      }
    }

    if (!verified) {
      if (sawTransient) {
        return {
          ok: false,
          status: 'PENDING',
          transientError: true,
          reference,
          message: 'Payment Not Confirmed Yet, try again in 5 mins or contact support',
        };
      }
      return {
        ok: false,
        status: 'NOT_PAID',
        reference,
        message: 'Payment Not Confirmed Yet, try again in 5 mins or contact support',
      };
    }

    // 3. Merge Metadata & Resolve Product Type + Customer Info
    const mergedMeta: Record<string, any> = {
      ...(input.fallbackMetadata || {}),
      ...(input.userId ? { userId: input.userId } : {}),
      ...(ctx.pendingDoc || {}),
      ...(ctx.txDoc?.metadata || {}),
      ...(verified.metadata || {}),
    };

    const txCurrency = String(verified.currency || ctx.txDoc?.currency || 'NGN').trim().toUpperCase();
    if (!ACTIVE_CURRENCIES.has(txCurrency)) {
      return {
        ok: false,
        status: 'ERROR',
        reference,
        message: `Unsupported transaction currency "${txCurrency}".`,
      };
    }

    const productType = classifyProductType(reference, ctx, mergedMeta);
    const buyerName = String(
      ctx.sectorOrder?.data?.buyerName ||
        ctx.autoPinOrder?.buyerName ||
        ctx.offlineOrder?.buyerName ||
        mergedMeta.buyerName ||
        mergedMeta.studentName ||
        verified.customerName ||
        'EFADO Member'
    )
      .trim()
      .slice(0, 120);

    const buyerPhone = String(
      ctx.offlineOrder?.buyerPhone ||
        mergedMeta.buyerPhone ||
        mergedMeta.studentPhone ||
        mergedMeta.phone ||
        verified.customerPhone ||
        ctx.sectorOrder?.data?.buyerPhoneMasked ||
        ''
    )
      .trim()
      .slice(0, 40);

    const buyerEmail = String(
      ctx.sectorOrder?.data?.buyerEmail ||
        ctx.autoPinOrder?.buyerEmail ||
        ctx.offlineOrder?.buyerEmail ||
        mergedMeta.buyerEmail ||
        verified.customerEmail ||
        ctx.txDoc?.email ||
        ''
    )
      .trim()
      .toLowerCase()
      .slice(0, 160);

    const userId =
      (await resolveUserId(db, reference, ctx, mergedMeta, buyerEmail, buyerPhone)) ||
      (input.userId ? String(input.userId).trim() : null);
    const nowIso = new Date().toISOString();
    const serverTime = getServerTimestamp();

    // =====================================================================
    // BRANCH A: WALLET TOP-UP
    // =====================================================================
    if (productType === 'WALLET_TOPUP') {
      if (!userId) {
        return {
          ok: false,
          status: 'ERROR',
          reference,
          gateway: verified.gateway,
          productType: 'WALLET_TOPUP',
          amount: verified.amount,
          currency: txCurrency,
          message: 'Payment is confirmed on gateway, but your EFADO Wallet account could not be matched automatically. Please sign in and retry with this reference.',
        };
      }

      const walletRef = db.doc(`wallets/${userId}/${txCurrency}/depositWallet`);
      const globalTxRef = db.doc(`transactions/${reference}`);
      const userTxRef = db.doc(`wallets/${userId}/transactions/${reference}`);
      const pendingRef = db.doc(`pendingPayments/${reference}`);
      const userRef = db.doc(`users/${userId}`);

      const txOutcome = await db.runTransaction(async (tx: any) => {
        const [fSnap, gSnap, wSnap] = await Promise.all([
          tx.get(fulfillmentRef),
          tx.get(globalTxRef),
          tx.get(walletRef),
        ]);

        const currentBal = docExists(wSnap)
          ? Number(wSnap.data()?.balance ?? wSnap.data()?.depositWallet ?? 0)
          : 0;

        if (
          (docExists(fSnap) && fSnap.data()?.fulfilled === true) ||
          (docExists(gSnap) && gSnap.data()?.credited === true)
        ) {
          return { already: true, newBalance: currentBal };
        }

        const nextBalance = fromMinorUnits(toMinorUnits(currentBal) + toMinorUnits(verified!.amount));
        tx.set(
          walletRef,
          {
            balance: nextBalance,
            depositWallet: nextBalance,
            currency: txCurrency,
            userId,
            lastFundedRef: reference,
            createdAt: docExists(wSnap) ? wSnap.data()?.createdAt || serverTime : serverTime,
            updatedAt: serverTime,
          },
          { merge: true }
        );

        if (txCurrency === 'NGN') {
          tx.set(userRef, { depositWallet: nextBalance, updatedAt: serverTime }, { merge: true });
        }

        const successTx = {
          type: 'deposit',
          status: 'completed',
          credited: true,
          amount: verified!.amount,
          balanceAfter: nextBalance,
          currency: txCurrency,
          reference,
          tx_ref: reference,
          userId,
          email: buyerEmail || undefined,
          gateway: verified!.gateway,
          method: `${verified!.gateway.toUpperCase()} (${verified!.channel})`,
          purpose: 'Wallet Top-up',
          description: `Verified ${verified!.gateway} Deposit (${txCurrency}) [Ref: ${reference}]`,
          creditedPocket: `wallets/${userId}/${txCurrency}/depositWallet`,
          createdAtIso: (docExists(gSnap) && gSnap.data()?.createdAtIso) || nowIso,
          timestamp: serverTime,
          updatedAt: serverTime,
        };

        tx.set(globalTxRef, successTx, { merge: true });
        tx.set(userTxRef, successTx, { merge: true });
        tx.set(
          pendingRef,
          {
            status: 'completed',
            credited: true,
            userId,
            currency: txCurrency,
            amount: verified!.amount,
            gateway: verified!.gateway,
            updatedAt: serverTime,
          },
          { merge: true }
        );

        tx.set(
          fulfillmentRef,
          {
            fulfilled: true,
            reference,
            gateway: verified!.gateway,
            productType: 'WALLET_TOPUP',
            amount: verified!.amount,
            currency: txCurrency,
            newBalance: nextBalance,
            userId,
            buyerName,
            buyerPhone,
            buyerEmail,
            fulfilledAt: nowIso,
            updatedAt: serverTime,
          },
          { merge: true }
        );

        return { already: false, newBalance: nextBalance };
      });

      if (txOutcome.already) {
        return {
          ok: true,
          status: 'ALREADY_VERIFIED',
          alreadyVerified: true,
          reference,
          gateway: verified.gateway,
          productType: 'WALLET_TOPUP',
          amount: verified.amount,
          currency: txCurrency,
          newBalance: txOutcome.newBalance,
          userId,
          message: 'Already Verified',
        };
      }

      const alert = await sendUniversalAccessAlert(db, {
        title: `Wallet Credited: ${txCurrency} ${verified.amount.toLocaleString()}`,
        message: `Hello ${buyerName}, your EFADO ${txCurrency} Wallet has been credited with ${txCurrency} ${verified.amount.toLocaleString()} (Ref: ${reference}). New balance: ${txCurrency} ${txOutcome.newBalance.toLocaleString()}.`,
        buyerName,
        buyerPhone,
        buyerEmail,
        userId,
        reference,
        type: 'wallet_deposit',
        link: '/#wallet',
        extra: { amount: verified.amount, currency: txCurrency, newBalance: txOutcome.newBalance },
      });

      return {
        ok: true,
        status: 'VERIFIED',
        alreadyVerified: false,
        reference,
        gateway: verified.gateway,
        productType: 'WALLET_TOPUP',
        amount: verified.amount,
        currency: txCurrency,
        newBalance: txOutcome.newBalance,
        userId,
        buyerName,
        buyerEmail,
        smsDelivered: alert.smsDelivered,
        emailDelivered: alert.emailDelivered,
        fulfilledAt: nowIso,
        message: 'Payment Verified - Your Wallet is now active',
      };
    }

    // =====================================================================
    // BRANCH B: EXAM CBT PIN (JAMB, WAEC, NECO, POST-UTME, JOB CBT)
    // =====================================================================
    if (productType === 'EXAM_PIN') {
      const sectorInfo = classifyExamSector(reference, ctx, mergedMeta) || { exam: 'JAMB' as ExamPaymentType };
      const cfg = SECTOR_CONFIG[sectorInfo.exam];
      const existingOrd = ctx.sectorOrder?.data || ctx.autoPinOrder || null;
      const packageId = String(existingOrd?.packageId || mergedMeta.packageId || 'single_30d');
      const resolvedPkg = await resolveDynamicExamPackage(
        db,
        sectorInfo.exam,
        packageId,
        verified.amount,
        existingOrd
      );

      if (verified.amount < Number(resolvedPkg.priceNgn || 0) * 0.99) {
        return {
          ok: false,
          status: 'ERROR',
          reference,
          gateway: verified.gateway,
          productType: 'EXAM_PIN',
          message: `Underpaid amount: gateway confirmed ${txCurrency} ${verified.amount.toLocaleString()}, expected ₦${resolvedPkg.priceNgn.toLocaleString()}.`,
        };
      }

      const isPaystackOrderRef =
        /^EFADO-(JAMB|WAEC|NECO|POSTUTME|PUTM|JOB)-[0-9]{4,8}-[A-Z0-9]{4,12}$/.test(reference);
      const isAutoPinOrderRef = /^EFADO-(FLW|SQD)-[A-Z0-9_-]{4,54}$/.test(reference);
      const shouldWriteSectorOrder = isPaystackOrderRef || Boolean(ctx.sectorOrder);
      const shouldWriteAutoOrder = !shouldWriteSectorOrder && (isAutoPinOrderRef || Boolean(ctx.autoPinOrder));
      const orderDocRef = shouldWriteSectorOrder
        ? db.collection(cfg.ordersCollection).doc(reference)
        : db.collection('auto_pin_orders').doc(reference);
      const pinPrefix =
        sectorInfo.exam === 'POST_UTME' && sectorInfo.subSector === 'POSTUTME_POLY'
          ? 'EFADO-PUTME-POLY'
          : cfg.pinPrefix;

      const phoneMasked = existingOrd?.buyerPhoneMasked || maskPhoneNumber(buyerPhone || '08000000000');
      const phoneNormalized = buyerPhone ? normalizeNigerianPhoneDigits(buyerPhone) : null;
      const resolvedSubSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined =
        sectorInfo.exam === 'POST_UTME'
          ? sectorInfo.subSector === 'POSTUTME_POLY'
            ? 'POSTUTME_POLY'
            : 'POSTUTME_UNI'
          : undefined;
      const canonicalSectorLabel: CanonicalPoolSector =
        resolvedSubSector === 'POSTUTME_POLY'
          ? 'POSTUTME_POLY'
          : resolvedSubSector === 'POSTUTME_UNI'
            ? 'POSTUTME_UNI'
            : (sectorInfo.exam as CanonicalPoolSector);
      const schoolId =
        String(existingOrd?.schoolId || mergedMeta.schoolId || '').trim().toLowerCase() || null;
      const schoolName =
        String(existingOrd?.schoolName || mergedMeta.schoolName || '').trim() || null;
      const isPaystackGwOrderRef = verified.gateway === 'paystack' && isPaystackOrderRef;
      const pinSource: 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD' =
        verified.gateway === 'flutterwave'
          ? 'FLUTTERWAVE'
          : verified.gateway === 'squad'
            ? 'SQUAD'
            : 'PAYSTACK';

      const poolCandidateIds = await findAdminPoolCandidateIds(db, {
        pinsCollection: cfg.pinsCollection,
        pinType: resolvedPkg.type,
        priceNgn: resolvedPkg.priceNgn,
        durationDays: resolvedPkg.durationDays,
        maxStudents: resolvedPkg.maxStudents,
        subSector: resolvedSubSector,
        schoolId,
      });

      const txRes = await db.runTransaction(async (tx: any) => {
        const [fSnap, oSnap] = await Promise.all([
          tx.get(fulfillmentRef),
          shouldWriteSectorOrder || shouldWriteAutoOrder ? tx.get(orderDocRef) : Promise.resolve(null),
        ]);
        const curOrd = oSnap && docExists(oSnap) ? oSnap.data() : existingOrd;

        if (docExists(fSnap) && fSnap.data()?.fulfilled === true && fSnap.data()?.pin) {
          return { already: true, pin: String(fSnap.data().pin), order: curOrd };
        }
        if (curOrd?.status === 'SUCCESS' && curOrd?.pin) {
          return { already: true, pin: String(curOrd.pin), order: curOrd };
        }

        const allocated = await allocateSectorPinInTx(tx, db, poolCandidateIds, {
          pinsCollection: cfg.pinsCollection,
          pinPrefix,
          alphabet: cfg.alphabet,
          pinType: resolvedPkg.type,
          priceNgn: resolvedPkg.priceNgn,
          durationDays: resolvedPkg.durationDays,
          durationLabel: resolvedPkg.durationLabel,
          maxStudents: resolvedPkg.maxStudents,
          sectorCanonical: canonicalSectorLabel,
          examField: sectorInfo.exam,
          subSector: resolvedSubSector,
          schoolId,
          schoolName,
          soldSource: pinSource,
          paymentMethod: verified!.channel || verified!.gateway.toUpperCase(),
          orderReference: reference,
          paystackReference: isPaystackGwOrderRef ? reference : null,
          flutterwaveReference: !isPaystackGwOrderRef ? reference : null,
          userId: userId || null,
          buyerName,
          buyerPhoneMasked: phoneMasked,
          buyerPhoneNormalized: phoneNormalized,
          buyerEmail: buyerEmail || 'buyer@e-fado.com',
          nowIso,
        });
        const issuedPin = allocated.pin;

        const completedOrder = {
          reference,
          pin: issuedPin,
          exam: sectorInfo.exam,
          sector: canonicalSectorLabel,
          sectorLabel:
            resolvedSubSector === 'POSTUTME_POLY'
              ? 'Post-UTME Polytechnic'
              : resolvedSubSector === 'POSTUTME_UNI'
                ? 'Post-UTME University'
                : cfg.label,
          subSector: resolvedSubSector || null,
          type: resolvedPkg.type,
          packageId: resolvedPkg.id,
          amountNgn: resolvedPkg.priceNgn,
          durationDays: resolvedPkg.durationDays,
          durationLabel: resolvedPkg.durationLabel,
          maxStudents: resolvedPkg.maxStudents,
          buyerName,
          buyerPhoneMasked: phoneMasked,
          buyerEmail: buyerEmail || 'buyer@e-fado.com',
          userId: userId || null,
          provider: verified!.gateway.toUpperCase(),
          status: 'SUCCESS',
          paymentStatus: 'PAID',
          paymentMethod: verified!.channel || verified!.gateway.toUpperCase(),
          failureReason: null,
          webhookDelivered: Boolean(input.fromWebhook || curOrd?.webhookDelivered),
          createdAt: curOrd?.createdAt || nowIso,
          paidAt: verified!.paidAt || nowIso,
          updatedAt: nowIso,
          ...(schoolId ? { schoolId, schoolName } : {}),
        };

        // Write fulfillment + ORDER before PIN so Firestore getAfter() rule passes
        tx.set(
          fulfillmentRef,
          {
            fulfilled: true,
            reference,
            gateway: verified!.gateway,
            productType: 'EXAM_PIN',
            exam: sectorInfo.exam,
            sector: canonicalSectorLabel,
            subSector: resolvedSubSector || null,
            pin: issuedPin,
            amount: resolvedPkg.priceNgn,
            currency: 'NGN',
            userId: userId || null,
            buyerName,
            buyerPhone,
            buyerPhoneNormalized: phoneNormalized,
            buyerEmail,
            fulfilledAt: nowIso,
            updatedAt: serverTime,
          },
          { merge: true }
        );
        if (shouldWriteSectorOrder || shouldWriteAutoOrder) {
          tx.set(orderDocRef, completedOrder, { merge: true });
        }
        tx.set(db.collection(cfg.pinsCollection).doc(issuedPin), allocated.pinDoc);

        return { already: false, pin: issuedPin, order: completedOrder };
      });

      await indexPinForPhoneAndEmail(
        db,
        cfg.phonePinsCollection,
        buyerPhone,
        buyerEmail,
        reference,
        { pin: txRes.pin, exam: sectorInfo.exam, productType: 'EXAM_PIN' }
      );

      if (txRes.already) {
        return {
          ok: true,
          status: 'ALREADY_VERIFIED',
          alreadyVerified: true,
          reference,
          gateway: verified.gateway,
          productType: 'EXAM_PIN',
          exam: sectorInfo.exam,
          sector: canonicalSectorLabel,
          pin: txRes.pin,
          amount: resolvedPkg.priceNgn,
          currency: 'NGN',
          buyerName,
          buyerPhone,
          buyerEmail,
          message: 'Already Verified',
        };
      }

      const notif = await sendAutoPinNotifications(db, {
        sectorLabel:
          resolvedSubSector === 'POSTUTME_POLY'
            ? 'Post-UTME Polytechnic'
            : resolvedSubSector === 'POSTUTME_UNI'
              ? 'Post-UTME University'
              : cfg.label,
        exam: sectorInfo.exam,
        pin: txRes.pin,
        packageLabel: resolvedPkg.durationLabel,
        amountNgn: resolvedPkg.priceNgn,
        durationDays: resolvedPkg.durationDays,
        buyerName,
        buyerPhone: buyerPhone || phoneMasked,
        buyerEmail,
        reference,
        provider: verified.gateway.toUpperCase() as 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD',
        userUid: userId,
      }).catch(() => ({ smsDelivered: false, emailDelivered: false }));

      return {
        ok: true,
        status: 'VERIFIED',
        alreadyVerified: false,
        reference,
        gateway: verified.gateway,
        productType: 'EXAM_PIN',
        exam: sectorInfo.exam,
        sector: canonicalSectorLabel,
        pin: txRes.pin,
        amount: resolvedPkg.priceNgn,
        currency: 'NGN',
        userId,
        buyerName,
        buyerPhone,
        buyerEmail,
        smsDelivered: notif.smsDelivered,
        emailDelivered: notif.emailDelivered,
        fulfilledAt: nowIso,
        message: 'Payment Verified - Your PIN is now active',
      };
    }

    // =====================================================================
    // BRANCH C: OFFLINE CONNECT PIN
    // =====================================================================
    if (productType === 'OFFLINE_CONNECT') {
      const ord = ctx.offlineOrder;
      const planId = String(ord?.planId || mergedMeta.planId || '').trim();
      const matchedPlan =
        findOfflinePlanById(planId) ||
        OFFLINE_CONNECT_PLANS.find((p) => p.priceNgn === Math.round(verified.amount)) ||
        OFFLINE_CONNECT_PLANS[0];
      const expectedPrice = Number(ord?.amountNgn || matchedPlan.priceNgn);
      const durationDays = Number(ord?.durationDays || matchedPlan.durationDays);

      if (verified.amount < expectedPrice * 0.99) {
        return {
          ok: false,
          status: 'ERROR',
          reference,
          gateway: verified.gateway,
          productType: 'OFFLINE_CONNECT',
          message: `Underpaid amount: paid ₦${verified.amount.toLocaleString()}, expected ₦${expectedPrice.toLocaleString()}.`,
        };
      }

      const isOfflineOrderRef = /^EFADO-OFF-[A-Z0-9_-]{6,50}$/.test(reference);
      const shouldWriteOfflineOrder = isOfflineOrderRef || Boolean(ord);
      const offlineOrderRef = db.collection('offline_connect_orders').doc(reference);
      const projectedExp = new Date(Date.now() + durationDays * 86_400_000).toISOString();
      const phoneMasked = ord?.buyerPhoneMasked || maskPhoneNumber(buyerPhone || '08000000000');

      const txRes = await db.runTransaction(async (tx: any) => {
        const [fSnap, oSnap] = await Promise.all([
          tx.get(fulfillmentRef),
          shouldWriteOfflineOrder ? tx.get(offlineOrderRef) : Promise.resolve(null),
        ]);
        const curOrd = oSnap && docExists(oSnap) ? oSnap.data() : ord;
        if (docExists(fSnap) && fSnap.data()?.fulfilled === true && fSnap.data()?.pin) {
          return { already: true, pin: String(fSnap.data().pin), order: curOrd };
        }
        if (curOrd?.status === 'SUCCESS' && curOrd?.pin) {
          return { already: true, pin: String(curOrd.pin), order: curOrd };
        }

        let issuedPin = '';
        for (let i = 0; i < 10; i++) {
          const cand = generatePinCode('EFADO-OFFLINE', OFFLINE_PIN_ALPHABET);
          const pSnap = await tx.get(db.collection('offline_connect_pins').doc(cand));
          if (!docExists(pSnap)) {
            issuedPin = cand;
            break;
          }
        }
        if (!issuedPin) throw new Error('Could not allocate Offline Connect PIN.');

        const completedOrder = {
          reference,
          provider: verified!.gateway.toUpperCase(),
          planId: matchedPlan.id,
          planLabel: curOrd?.planLabel || matchedPlan.durationLabel,
          planBadge: curOrd?.planBadge || matchedPlan.badge,
          amountNgn: expectedPrice,
          durationDays,
          buyerName,
          buyerPhone: buyerPhone || phoneMasked,
          buyerPhoneMasked: phoneMasked,
          buyerEmail: buyerEmail || 'buyer@e-fado.com',
          pin: issuedPin,
          status: 'SUCCESS',
          paymentStatus: 'PAID',
          paymentMethod: verified!.channel || verified!.gateway.toUpperCase(),
          startDate: nowIso,
          expiresAt: projectedExp,
          createdAt: curOrd?.createdAt || nowIso,
          paidAt: verified!.paidAt || nowIso,
          updatedAt: nowIso,
        };

        const pinDoc = {
          pin: issuedPin,
          planId: matchedPlan.id,
          planLabel: completedOrder.planLabel,
          planBadge: completedOrder.planBadge,
          priceNgn: expectedPrice,
          durationDays,
          status: 'UNUSED',
          source:
            verified!.gateway === 'flutterwave'
              ? 'FLUTTERWAVE'
              : verified!.gateway === 'squad'
                ? 'SQUAD'
                : 'PAYSTACK',
          buyerName,
          buyerPhone: buyerPhone || phoneMasked,
          buyerPhoneMasked: phoneMasked,
          buyerEmail: buyerEmail || 'buyer@e-fado.com',
          activatedByName: null,
          activatedByPhone: null,
          activatedByPhoneMasked: null,
          activatedByEmail: null,
          deviceId: null,
          orderReference: reference,
          startDate: nowIso,
          activatedAt: null,
          expiresAt: projectedExp,
          createdAt: nowIso,
          createdByEmail: buyerEmail || `${verified!.gateway}@e-fado.com`,
        };

        // Write fulfillment first so Firestore getAfter(payment_fulfillments) validates cleanly across all gateways
        tx.set(
          fulfillmentRef,
          {
            fulfilled: true,
            reference,
            gateway: verified!.gateway,
            productType: 'OFFLINE_CONNECT',
            pin: issuedPin,
            amount: expectedPrice,
            currency: 'NGN',
            userId: userId || null,
            buyerName,
            buyerPhone,
            buyerEmail,
            fulfilledAt: nowIso,
            updatedAt: serverTime,
          },
          { merge: true }
        );
        if (shouldWriteOfflineOrder) {
          tx.set(offlineOrderRef, completedOrder, { merge: true });
        }
        tx.set(db.collection('offline_connect_pins').doc(issuedPin), pinDoc);

        return { already: false, pin: issuedPin, order: completedOrder };
      });

      await indexPinForPhoneAndEmail(
        db,
        'offline_connect_phone_pins',
        buyerPhone,
        buyerEmail,
        reference,
        { pin: txRes.pin, productType: 'OFFLINE_CONNECT' }
      );

      if (txRes.already) {
        return {
          ok: true,
          status: 'ALREADY_VERIFIED',
          alreadyVerified: true,
          reference,
          gateway: verified.gateway,
          productType: 'OFFLINE_CONNECT',
          pin: txRes.pin,
          amount: expectedPrice,
          currency: 'NGN',
          buyerName,
          buyerPhone,
          buyerEmail,
          message: 'Already Verified',
        };
      }

      const notif = await sendAutoPinNotifications(db, {
        sectorLabel: 'EFADO Offline Connect Mode',
        exam: 'JAMB',
        pin: txRes.pin,
        packageLabel: `${txRes.order.planBadge} (${txRes.order.planLabel})`,
        amountNgn: expectedPrice,
        durationDays,
        buyerName,
        buyerPhone: buyerPhone || phoneMasked,
        buyerEmail,
        reference,
        provider: verified.gateway.toUpperCase() as 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD',
        userUid: userId,
      }).catch(() => ({ smsDelivered: false, emailDelivered: false }));

      return {
        ok: true,
        status: 'VERIFIED',
        alreadyVerified: false,
        reference,
        gateway: verified.gateway,
        productType: 'OFFLINE_CONNECT',
        pin: txRes.pin,
        amount: expectedPrice,
        currency: 'NGN',
        userId,
        buyerName,
        buyerPhone,
        buyerEmail,
        smsDelivered: notif.smsDelivered,
        emailDelivered: notif.emailDelivered,
        fulfilledAt: nowIso,
        message: 'Payment Verified - Your Offline Connect PIN is now active',
      };
    }

    // =====================================================================
    // BRANCH D: SEMINAR / CLASS / LIVE CLASS / CBT PRACTICE
    // =====================================================================
    const minutesPerDay = Number(mergedMeta.minutesPerDay || 60);
    const daysCount = Math.max(1, Number(mergedMeta.days || mergedMeta.daysCount || 5));
    const rawClassTime = String(mergedMeta.classTime || '8AM').trim().toUpperCase();
    const classMeta = buildClassGroupMeta(minutesPerDay, rawClassTime) || buildClassGroupMeta(60, '8AM')!;
    const mode: 'seminar' | 'master' = mergedMeta.mode === 'master' ? 'master' : 'seminar';
    const pricingInfo = calculateSeminarCurrencyAmount(
      classMeta.minutesPerDay,
      daysCount,
      txCurrency,
      mode
    );
    const classCode = generateClassCode(classMeta.hoursToken, classMeta.timeToken);
    const effectiveUid = userId || `guest_${crypto.createHash('sha1').update(buyerPhone || buyerEmail || reference).digest('hex').slice(0, 12)}`;
    const memberId = `${effectiveUid}_${classCode}`.replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 128);
    const expiresAtIso = new Date(Date.now() + daysCount * 86_400_000).toISOString();
    const joinLink = `/live-class/${classMeta.groupId}?code=${encodeURIComponent(classCode)}`;

    const memberRecord = {
      memberId,
      groupId: classMeta.groupId,
      classLabel: classMeta.classLabel,
      hoursToken: classMeta.hoursToken,
      hoursLabel: classMeta.hoursLabel,
      minutesPerDay: classMeta.minutesPerDay,
      timeToken: classMeta.timeToken,
      timeLabel: classMeta.timeLabel,
      code: classCode,
      userId: effectiveUid,
      studentName: buyerName,
      phone: buyerPhone,
      email: buyerEmail,
      days: daysCount,
      amount: verified.amount || pricingInfo.amount,
      amountNgn: verified.currency === 'NGN' ? verified.amount : pricingInfo.amountNgn,
      currency: txCurrency,
      paymentMethod: verified.gateway === 'paystack' ? 'paystack' : 'other',
      gateway: verified.gateway,
      reference,
      mode,
      joinLink,
      joinedAt: nowIso,
      expiresAt: expiresAtIso,
    };

    const semOutcome = await db.runTransaction(async (tx: any) => {
      const fSnap = await tx.get(fulfillmentRef);
      if (docExists(fSnap) && fSnap.data()?.fulfilled === true) {
        return { already: true, existing: fSnap.data() };
      }

      tx.set(
        db.doc(`class_groups/${classMeta.groupId}`),
        {
          groupId: classMeta.groupId,
          classLabel: classMeta.classLabel,
          hoursToken: classMeta.hoursToken,
          hoursLabel: classMeta.hoursLabel,
          minutesPerDay: classMeta.minutesPerDay,
          timeToken: classMeta.timeToken,
          timeLabel: classMeta.timeLabel,
          reference,
          updatedAt: nowIso,
        },
        { merge: true }
      );
      tx.set(db.doc(`class_groups/${classMeta.groupId}/members/${memberId}`), memberRecord, {
        merge: true,
      });
      tx.set(
        db.doc(`jamb_seminar_passes/${classCode}`),
        {
          code: classCode,
          groupId: classMeta.groupId,
          classLabel: classMeta.classLabel,
          hoursToken: classMeta.hoursToken,
          timeToken: classMeta.timeToken,
          classTime: classMeta.timeLabel,
          name: buyerName,
          phone: buyerPhone,
          email: buyerEmail,
          userId: effectiveUid,
          paid: true,
          mode,
          seminarTopic:
            mergedMeta.seminarTopic ||
            `${classMeta.classLabel} (${classMeta.hoursLabel} • ${classMeta.timeLabel})`,
          minutesPerDay: classMeta.minutesPerDay,
          days: daysCount,
          amount: memberRecord.amount,
          amountNgn: memberRecord.amountNgn,
          currency: txCurrency,
          paymentMethod: memberRecord.paymentMethod,
          gateway: verified!.gateway,
          reference,
          joinLink,
          createdAt: nowIso,
          expiresAt: expiresAtIso,
          updatedAt: serverTime,
        },
        { merge: true }
      );
      tx.set(
        db.doc(`student_schedules/${effectiveUid}/items/sched_${reference}`),
        {
          id: `sched_${reference}`,
          groupId: classMeta.groupId,
          classLabel: classMeta.classLabel,
          timeToken: classMeta.timeToken,
          timeLabel: classMeta.timeLabel,
          hoursLabel: classMeta.hoursLabel,
          topic:
            mergedMeta.seminarTopic ||
            `Live Class (${classMeta.hoursLabel} • ${classMeta.timeLabel})`,
          meetingLink: joinLink,
          classCode,
          reference,
          createdAt: nowIso,
          createdAtMs: Date.now(),
        },
        { merge: true }
      );
      tx.set(
        db.doc(`transactions/${reference}`),
        {
          type: 'payment',
          status: 'completed',
          credited: true,
          amount: memberRecord.amount,
          currency: txCurrency,
          reference,
          userId: effectiveUid,
          email: buyerEmail || undefined,
          gateway: verified!.gateway,
          method: verified!.gateway,
          purpose: `${classMeta.classLabel} (${classMeta.timeLabel})`,
          classCode,
          groupId: classMeta.groupId,
          classTime: classMeta.timeLabel,
          createdAtIso: nowIso,
          timestamp: serverTime,
          updatedAt: serverTime,
        },
        { merge: true }
      );
      tx.set(
        fulfillmentRef,
        {
          fulfilled: true,
          reference,
          gateway: verified!.gateway,
          productType,
          classCode,
          groupId: classMeta.groupId,
          classLabel: classMeta.classLabel,
          classTime: classMeta.timeLabel,
          joinLink,
          amount: memberRecord.amount,
          currency: txCurrency,
          userId: effectiveUid,
          buyerName,
          buyerPhone,
          buyerEmail,
          fulfilledAt: nowIso,
          updatedAt: serverTime,
        },
        { merge: true }
      );

      return { already: false, existing: null };
    });

    await indexPinForPhoneAndEmail(
      db,
      'jamb_cbt_phone_pins',
      buyerPhone,
      buyerEmail,
      reference,
      { pin: classCode, productType }
    );

    if (semOutcome.already && semOutcome.existing) {
      const ex = semOutcome.existing;
      return {
        ok: true,
        status: 'ALREADY_VERIFIED',
        alreadyVerified: true,
        reference,
        gateway: verified.gateway,
        productType,
        classCode: ex.classCode || classCode,
        groupId: ex.groupId || classMeta.groupId,
        classLabel: ex.classLabel || classMeta.classLabel,
        classTime: ex.classTime || classMeta.timeLabel,
        joinLink: ex.joinLink || joinLink,
        amount: ex.amount || memberRecord.amount,
        currency: ex.currency || txCurrency,
        userId: effectiveUid,
        message: 'Already Verified',
      };
    }

    const alert = await sendUniversalAccessAlert(db, {
      title: `Class Enrolled: ${classMeta.classLabel} (${classCode})`,
      message: `Hello ${buyerName}, your ${classMeta.classLabel} (${classMeta.hoursLabel} • Class Time: ${classMeta.timeLabel}) is active! Class Code: ${classCode}. Reference: ${reference}.`,
      buyerName,
      buyerPhone,
      buyerEmail,
      userId: effectiveUid,
      reference,
      type: 'CLASS_ENROLLED',
      link: '/education',
      extra: { classCode, groupId: classMeta.groupId, classTime: classMeta.timeLabel },
    });

    return {
      ok: true,
      status: 'VERIFIED',
      alreadyVerified: false,
      reference,
      gateway: verified.gateway,
      productType,
      classCode,
      groupId: classMeta.groupId,
      classLabel: classMeta.classLabel,
      classTime: classMeta.timeLabel,
      joinLink,
      amount: memberRecord.amount,
      currency: txCurrency,
      userId: effectiveUid,
      buyerName,
      buyerPhone,
      buyerEmail,
      smsDelivered: alert.smsDelivered,
      emailDelivered: alert.emailDelivered,
      fulfilledAt: nowIso,
      message: 'Payment Verified - Your Class is now active',
    };
  } catch (err: any) {
    console.error('[CentralPaymentEngine Error]:', err?.message || err);
    return {
      ok: false,
      status: 'ERROR',
      transientError: true,
      reference,
      message: err?.message || 'Verification failed. Please try again in a moment.',
    };
  } finally {
    releaseInFlightLock(lockKey);
  }
}

/**
 * Universal Lookup across ALL products by phone + email + payment reference + userId
 */
export async function lookupUserAccess(params: {
  phone?: string;
  email?: string;
  reference?: string;
  userId?: string;
  sector?: ExamPaymentType | string;
}): Promise<{
  pins: any[];
  classes: any[];
  offlinePins: any[];
  walletTransactions: any[];
  fulfillments: any[];
}> {
  const db = getServerDb();
  const cleanPhone = String(params.phone || '').trim();
  const cleanEmail = String(params.email || '').trim().toLowerCase();
  const cleanRef = String(params.reference || '').trim();
  const cleanUid = String(params.userId || '').trim();

  const refSet = new Set<string>();
  if (cleanRef) refSet.add(cleanRef);

  const pinsMap = new Map<string, any>();
  const offlineMap = new Map<string, any>();
  const classesMap = new Map<string, any>();
  const walletTxMap = new Map<string, any>();
  const fulfillmentsMap = new Map<string, any>();

  // 1. Collect references from phone indexes
  if (cleanPhone && cleanPhone.replace(/\D/g, '').length >= 7) {
    const hashes = getPhoneLookupHashes(cleanPhone);
    const collections = [
      'jamb_cbt_phone_pins',
      'waec_cbt_phone_pins',
      'neco_cbt_phone_pins',
      'post_utme_cbt_phone_pins',
      'job_cbt_phone_pins',
      'offline_connect_phone_pins',
    ];
    await Promise.all(
      collections.flatMap((col) =>
        hashes.map(async (h) => {
          try {
            const snap = await db.collection(col).doc(h).get();
            if (docExists(snap) && Array.isArray(snap.data()?.references)) {
              for (const r of snap.data().references) {
                if (r) refSet.add(String(r).trim());
              }
            }
          } catch {}
        })
      )
    );
  }

  // 2. Collect references from email index + direct email queries
  const emailHash = getEmailLookupHash(cleanEmail);
  if (emailHash) {
    try {
      const snap = await db.collection('efado_email_access_index').doc(emailHash).get();
      if (docExists(snap) && Array.isArray(snap.data()?.references)) {
        for (const r of snap.data().references) {
          if (r) refSet.add(String(r).trim());
        }
      }
    } catch {}
  }

  // 3. Direct queries on payment_fulfillments by email / phoneNormalized / userId / reference
  const queries: Promise<any>[] = [];
  if (cleanRef) {
    queries.push(
      db.doc(`payment_fulfillments/${cleanRef}`).get().then((s: any) => (docExists(s) ? [s.data()] : [])).catch(() => [])
    );
  }
  if (cleanEmail) {
    queries.push(
      db.collection('payment_fulfillments').where('buyerEmail', '==', cleanEmail).limit(40).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('jamb_seminar_passes').where('email', '==', cleanEmail).limit(30).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('offline_connect_pins').where('buyerEmail', '==', cleanEmail).limit(20).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('auto_pin_orders').where('buyerEmail', '==', cleanEmail).limit(30).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('transactions').where('email', '==', cleanEmail).limit(30).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => [])
    );
  }
  if (cleanPhone && cleanPhone.replace(/\D/g, '').length >= 7) {
    const digits = normalizeNigerianPhoneDigits(cleanPhone);
    queries.push(
      db.collection('payment_fulfillments').where('buyerPhoneNormalized', '==', digits).limit(40).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('offline_connect_pins').where('buyerPhone', '==', cleanPhone).limit(20).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('jamb_seminar_passes').where('phone', '==', cleanPhone).limit(20).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => [])
    );
  }
  if (cleanUid) {
    queries.push(
      db.collection('payment_fulfillments').where('userId', '==', cleanUid).limit(40).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('jamb_seminar_passes').where('userId', '==', cleanUid).limit(30).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => []),
      db.collection('transactions').where('userId', '==', cleanUid).limit(40).get().then((s: any) => (s?.docs || []).map((d: any) => d.data())).catch(() => [])
    );
  }

  // Also direct email/phone queries on each sector's pins & paystack orders
  const sectorFilter = params.sector ? String(params.sector).toUpperCase() : '';
  const sectorsToCheck = (Object.keys(SECTOR_CONFIG) as ExamPaymentType[]).filter(
    (s) => !sectorFilter || s === sectorFilter || (sectorFilter.startsWith('POST') && s === 'POST_UTME')
  );
  for (const sKey of sectorsToCheck) {
    const sc = SECTOR_CONFIG[sKey];
    if (cleanEmail) {
      queries.push(
        db.collection(sc.ordersCollection).where('buyerEmail', '==', cleanEmail).limit(25).get().then((s: any) => (s?.docs || []).map((d: any) => ({ ...d.data(), _exam: sKey }))).catch(() => []),
        db.collection(sc.pinsCollection).where('buyerEmail', '==', cleanEmail).limit(25).get().then((s: any) => (s?.docs || []).map((d: any) => ({ ...d.data(), _exam: sKey, _isPinDoc: true }))).catch(() => [])
      );
    }
    if (cleanPhone && cleanPhone.replace(/\D/g, '').length >= 7) {
      const digits = normalizeNigerianPhoneDigits(cleanPhone);
      queries.push(
        db.collection(sc.pinsCollection).where('buyerPhoneNormalized', '==', digits).limit(25).get().then((s: any) => (s?.docs || []).map((d: any) => ({ ...d.data(), _exam: sKey, _isPinDoc: true }))).catch(() => [])
      );
    }
  }

  const queryResults = await Promise.all(queries);
  for (const rows of queryResults) {
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      if (!row) continue;
      if (row.reference) refSet.add(String(row.reference));
      if (row.paystackReference) refSet.add(String(row.paystackReference));
      if (row.orderReference) refSet.add(String(row.orderReference));

      if (row.fulfilled === true && row.reference) {
        fulfillmentsMap.set(row.reference, row);
        if (row.productType === 'EXAM_PIN' && row.pin) {
          pinsMap.set(row.pin, {
            pin: row.pin,
            exam: row.exam || 'JAMB',
            sector: row.sector || row.exam || 'JAMB',
            priceNgn: Number(row.amount || 0),
            paystackReference: row.reference,
            buyerName: row.buyerName || 'Student',
            buyerEmail: row.buyerEmail || '',
            status: 'UNUSED',
            createdAt: row.fulfilledAt || new Date().toISOString(),
          });
        } else if (row.productType === 'OFFLINE_CONNECT' && row.pin) {
          offlineMap.set(row.pin, row);
        } else if (row.classCode) {
          classesMap.set(row.classCode, row);
        }
      } else if (row._isPinDoc && row.pin) {
        pinsMap.set(row.pin, { ...row, exam: row._exam || row.exam || 'JAMB' });
      } else if (row.code && row.groupId && row.paid) {
        classesMap.set(row.code, row);
      } else if (row.planBadge && row.pin) {
        offlineMap.set(row.pin, row);
      } else if (row.reference && (row.type === 'deposit' || row.type === 'payment')) {
        walletTxMap.set(row.reference, row);
      } else if (row.pin && row.status === 'SUCCESS') {
        pinsMap.set(row.pin, {
          pin: row.pin,
          exam: row._exam || row.exam || 'JAMB',
          type: row.type || 'SINGLE',
          priceNgn: Number(row.amountNgn || 0),
          durationDays: Number(row.durationDays || 30),
          durationLabel: row.durationLabel || '30 Days',
          maxStudents: Number(row.maxStudents || 1),
          usedCount: 0,
          status: 'UNUSED',
          buyerName: row.buyerName || 'Student',
          buyerPhoneMasked: row.buyerPhoneMasked || '',
          paystackReference: row.reference,
          createdAt: row.paidAt || row.createdAt || new Date().toISOString(),
        });
      }
    }
  }

  // 4. Resolve each collected reference (auto-verifying any PENDING ones via central engine!)
  const refs = Array.from(refSet).slice(0, 35);
  await Promise.all(
    refs.map(async (ref) => {
      try {
        const ctx = await gatherOrderContext(db, ref);
        const isPendingOrder =
          (ctx.sectorOrder && ctx.sectorOrder.data?.status === 'PENDING') ||
          (ctx.autoPinOrder && ctx.autoPinOrder?.status === 'PENDING') ||
          (ctx.offlineOrder && ctx.offlineOrder?.status === 'PENDING') ||
          (ctx.txDoc && String(ctx.txDoc.status || '').toLowerCase() === 'pending');

        if (isPendingOrder) {
          await centralPaymentAndAccessEngine({ reference: ref }).catch(() => null);
        }

        const fSnap = await db.doc(`payment_fulfillments/${ref}`).get().catch(() => null);
        if (docExists(fSnap) && fSnap.data()?.fulfilled === true) {
          const f = fSnap.data();
          fulfillmentsMap.set(ref, f);
          if (f.productType === 'EXAM_PIN' && f.pin && !pinsMap.has(f.pin)) {
            pinsMap.set(f.pin, {
              pin: f.pin,
              exam: f.exam || 'JAMB',
              sector: f.sector || f.exam || 'JAMB',
              priceNgn: Number(f.amount || 0),
              paystackReference: ref,
              buyerName: f.buyerName || 'Student',
              buyerEmail: f.buyerEmail || '',
              status: 'UNUSED',
              createdAt: f.fulfilledAt || new Date().toISOString(),
            });
          } else if (f.productType === 'OFFLINE_CONNECT' && f.pin) {
            offlineMap.set(f.pin, f);
          } else if (f.classCode) {
            classesMap.set(f.classCode, f);
          }
        }
      } catch {}
    })
  );

  return {
    pins: Array.from(pinsMap.values()),
    classes: Array.from(classesMap.values()),
    offlinePins: Array.from(offlineMap.values()),
    walletTransactions: Array.from(walletTxMap.values()),
    fulfillments: Array.from(fulfillmentsMap.values()),
  };
}

/**
 * Automatic Retry Sweeper:
 * Retries any PENDING payment created within the last 65 minutes (every 5 minutes for 1 hour)
 * so dropped webhooks auto-recover with zero user action.
 */
export async function retryPendingPayments(options?: {
  maxAgeMinutes?: number;
  limit?: number;
  minRetryIntervalMs?: number;
}): Promise<{
  checked: number;
  fulfilled: number;
  results: Array<{ reference: string; status: string; productType?: string }>;
}> {
  const db = getServerDb();
  if (!db) return { checked: 0, fulfilled: 0, results: [] };

  const maxAgeMs = (options?.maxAgeMinutes ?? 65) * 60_000;
  const minIntervalMs = options?.minRetryIntervalMs ?? 4 * 60_000;
  const maxItems = options?.limit ?? 35;
  const nowMs = Date.now();
  const candidates = new Set<string>();

  const collectionsToScan: Array<{ name: string; field: string; val: string }> = [
    { name: 'transactions', field: 'status', val: 'pending' },
    { name: 'pendingPayments', field: 'status', val: 'pending' },
    { name: 'jamb_cbt_paystack_orders', field: 'status', val: 'PENDING' },
    { name: 'waec_cbt_paystack_orders', field: 'status', val: 'PENDING' },
    { name: 'neco_cbt_paystack_orders', field: 'status', val: 'PENDING' },
    { name: 'post_utme_cbt_paystack_orders', field: 'status', val: 'PENDING' },
    { name: 'job_cbt_paystack_orders', field: 'status', val: 'PENDING' },
    { name: 'auto_pin_orders', field: 'status', val: 'PENDING' },
    { name: 'offline_connect_orders', field: 'status', val: 'PENDING' },
  ];

  await Promise.all(
    collectionsToScan.map(async (c) => {
      try {
        const snap = await db.collection(c.name).where(c.field, '==', c.val).limit(15).get();
        for (const d of snap?.docs || []) {
          const data = d.data() || {};
          const ref = String(data.reference || data.tx_ref || d.id || '').trim();
          if (!ref) continue;
          const createdMs = data.createdAtIso
            ? new Date(data.createdAtIso).getTime()
            : typeof data.createdAt === 'string'
              ? new Date(data.createdAt).getTime()
              : data.createdAt?.seconds
                ? data.createdAt.seconds * 1000
                : nowMs;
          const lastRetryMs = Number(data.lastRetryAtMs || 0);
          const retryCount = Number(data.retryCount || 0);
          if (
            nowMs - createdMs <= maxAgeMs &&
            nowMs - lastRetryMs >= minIntervalMs &&
            retryCount < 12
          ) {
            candidates.add(ref);
            await db
              .doc(`${c.name}/${d.id}`)
              .set({ lastRetryAtMs: nowMs, retryCount: retryCount + 1 }, { merge: true })
              .catch(() => {});
          }
        }
      } catch {
        // Skip collections without index or read access
      }
    })
  );

  const results: Array<{ reference: string; status: string; productType?: string }> = [];
  let fulfilled = 0;

  for (const ref of Array.from(candidates).slice(0, maxItems)) {
    const res = await centralPaymentAndAccessEngine({ reference: ref, fromWebhook: true });
    results.push({ reference: ref, status: res.status, productType: res.productType });
    if (res.ok && res.status === 'VERIFIED') {
      fulfilled += 1;
    }
  }

  return { checked: results.length, fulfilled, results };
}
