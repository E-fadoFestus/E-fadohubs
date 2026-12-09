import type express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  authedDocCreate,
  authedDocPatch,
  extractBearerToken,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount,
} from './server-firestore.js';
import {
  acquireInFlightLock,
  checkRateLimit,
  fromMinorUnits,
  maskPhoneNumber,
  releaseInFlightLock,
  toMinorUnits,
  verifyBearerUser,
} from './wallet-security.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';
import { sendAutoPinNotifications } from './auto-pin-delivery.js';
import { isJambPinAdmin, normalizeNigerianPhoneDigits } from '../constants/jambPinConfig.js';
import {
  OFFLINE_CONNECT_PLANS,
  OFFLINE_ORDER_REF_REGEX,
  OFFLINE_PIN_ALPHABET,
  OFFLINE_PIN_REGEX,
  OFFLINE_VOUCHER_REGEX,
  computeOfflineDaysRemaining,
  findOfflinePlanById,
  normalizeOfflinePin,
  type OfflineActivationLicense,
  type OfflineConnectMessage,
  type OfflineGroupRoom,
  type OfflineOrderRecord,
  type OfflinePeerPresence,
  type OfflinePinRecord,
  type OfflinePlanId,
  type OfflineTransportChannel,
} from '../constants/offlineConnectConfig.js';

const OFFLINE_MEDIA_DIR = path.resolve('/tmp', 'efado-offline-media');
try {
  if (!fs.existsSync(OFFLINE_MEDIA_DIR)) {
    fs.mkdirSync(OFFLINE_MEDIA_DIR, { recursive: true });
  }
} catch {
  // Ignore filesystem fallback warning
}

// Runtime HMAC secret for signing offline device activation licenses
const PROCESS_OFFLINE_HMAC_SECRET = crypto.randomBytes(32).toString('hex');
function getOfflineLicenseSecret(): string {
  return (
    String(
      process.env.OFFLINE_CONNECT_LICENSE_SECRET ||
        process.env.ADMIN_SESSION_SECRET ||
        process.env.PAYSTACK_SECRET_KEY ||
        PROCESS_OFFLINE_HMAC_SECRET
    ).trim() || PROCESS_OFFLINE_HMAC_SECRET
  );
}

function signActivationLicense(payload: Omit<OfflineActivationLicense, 'signature'>): string {
  const canonical = [
    payload.pin,
    payload.planId,
    payload.deviceId,
    payload.activatedAt,
    payload.expiresAt,
  ].join('|');
  return crypto
    .createHmac('sha256', getOfflineLicenseSecret())
    .update(canonical)
    .digest('hex')
    .slice(0, 32)
    .toUpperCase();
}

function getClientIp(req: express.Request): string {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
}

function docExists(snap: any): boolean {
  if (!snap) return false;
  return typeof snap.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap.exists);
}

function sanitizeId(raw: unknown, maxLen = 80): string {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_.-]/g, '_')
    .slice(0, maxLen);
}

function sanitizeDeviceId(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 120);
}

function isPermissionDeniedError(err: any): boolean {
  const msg = String(err?.message || '').toLowerCase();
  const code = String(err?.code || '').toLowerCase();
  return (
    code.includes('permission-denied') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('(403)')
  );
}

function setAdminCorsHeaders(req: express.Request, res: express.Response): void {
  const origin = String(req.headers.origin || '').trim();
  if (origin && origin !== '*') {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  } else {
    res.removeHeader('Access-Control-Allow-Origin');
    res.removeHeader('Access-Control-Allow-Credentials');
  }
}

function generateSecureOfflinePin(): string {
  const bytes = crypto.randomBytes(8);
  let s1 = '';
  let s2 = '';
  for (let i = 0; i < 4; i++) {
    s1 += OFFLINE_PIN_ALPHABET[bytes[i] % OFFLINE_PIN_ALPHABET.length];
    s2 += OFFLINE_PIN_ALPHABET[bytes[i + 4] % OFFLINE_PIN_ALPHABET.length];
  }
  return `EFADO-OFFLINE-${s1}-${s2}`;
}

function generateOfflineOrderReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `EFADO-OFF-${ts}-${rnd}`;
}

function generateGroupJoinCode(): string {
  const bytes = crypto.randomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += OFFLINE_PIN_ALPHABET[bytes[i] % OFFLINE_PIN_ALPHABET.length];
  }
  return `EFD-${code}`;
}

async function getPaystackOfflineConfig(db: any): Promise<{ publicKey: string; secretKey: string }> {
  let publicKey = String(
    process.env.PAYSTACK_PUBLIC_KEY || process.env.VITE_PAYSTACK_PUBLIC_KEY || ''
  ).trim();
  const secretKey = String(process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!publicKey) {
    try {
      const snap = await db.collection('jamb_cbt_settings').doc('paystack_config').get();
      if (docExists(snap)) {
        const cfgKey = String(snap.data()?.paystackPublicKey || '').trim();
        if (cfgKey) publicKey = cfgKey;
      }
    } catch {
      // Ignore
    }
  }
  return { publicKey, secretKey };
}

async function getFlutterwaveOfflineConfig(db: any): Promise<{ publicKey: string; secretKey: string }> {
  let publicKey = String(
    process.env.FLUTTERWAVE_PUBLIC_KEY ||
      process.env.FLWPUBK_LIVE ||
      process.env.FLWPUBK ||
      process.env.VITE_FLUTTERWAVE_PUBLIC_KEY ||
      ''
  ).trim();
  const secretKey = String(
    process.env.FLWSECK_LIVE ||
      process.env.FLUTTERWAVE_CLIENT_SECRET ||
      process.env.FLUTTERWAVE_SECRET_KEY ||
      process.env.FLW_SECRET_KEY ||
      process.env.FLWSECK ||
      ''
  ).trim();
  if (!publicKey) {
    try {
      const snap = await db.collection('jamb_cbt_settings').doc('pin_pricing').get();
      if (docExists(snap)) {
        const cfgKey = String(snap.data()?.flutterwavePublicKey || '').trim();
        if (cfgKey) publicKey = cfgKey;
      }
    } catch {
      // Ignore
    }
  }
  return { publicKey, secretKey };
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

// Live SSE subscribers for zero-latency message & presence fanout across Lagos, Abuja & Abroad
interface SseClient {
  id: string;
  res: express.Response;
  roomId?: string;
  peerId?: string;
}
const sseClients = new Map<string, SseClient>();

function broadcastOfflineEvent(eventName: string, payload: any): void {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const [id, client] of sseClients.entries()) {
    try {
      client.res.write(frame);
    } catch {
      sseClients.delete(id);
    }
  }
}

class OfflinePinError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function sendOfflineSmsNotification(phone: string, textBody: string): Promise<boolean> {
  const digits = normalizeNigerianPhoneDigits(phone || '');
  const cleanDigits = digits || String(phone || '').replace(/\D/g, '');
  if (!cleanDigits || cleanDigits.length < 8) return false;

  const intlDigits =
    cleanDigits.startsWith('0') && cleanDigits.length === 11
      ? `234${cleanDigits.slice(1)}`
      : cleanDigits.length === 10 && /^[789]/.test(cleanDigits)
        ? `234${cleanDigits}`
        : cleanDigits;

  const termiiKey = String(process.env.TERMII_API_KEY || '').trim();
  const termiiSender = String(process.env.TERMII_SENDER_ID || 'EFADO').trim();
  const twilioSid = String(process.env.TWILIO_ACCOUNT_SID || '').trim();
  const twilioToken = String(process.env.TWILIO_AUTH_TOKEN || '').trim();
  const twilioFrom = String(process.env.TWILIO_FROM_NUMBER || '').trim();

  if (termiiKey) {
    try {
      const resp = await fetch('https://api.ng.termii.com/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: intlDigits,
          from: termiiSender,
          sms: textBody,
          type: 'plain',
          channel: 'generic',
          api_key: termiiKey,
        }),
      });
      if (resp.ok) return true;
    } catch {
      // Non-fatal
    }
  } else if (twilioSid && twilioToken && twilioFrom) {
    try {
      const authBasic = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const body = new URLSearchParams({
        To: `+${intlDigits}`,
        From: twilioFrom,
        Body: textBody,
      });
      const resp = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authBasic}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );
      if (resp.ok) return true;
    } catch {
      // Non-fatal
    }
  }
  return false;
}

export function registerOfflineConnectRoutes(app: express.Application): void {
  // =========================================================================
  // 1. Public Config & Plans (5 Plans + Paystack/Flutterwave Status)
  // =========================================================================
  app.get('/api/offline-connect/config', async (_req: express.Request, res: express.Response) => {
    try {
      const db = getServerDb();
      const [paystackCfg, flwCfg] = await Promise.all([
        getPaystackOfflineConfig(db),
        getFlutterwaveOfflineConfig(db),
      ]);
      const isLivePaystack =
        paystackCfg.publicKey.startsWith('pk_live_') && paystackCfg.secretKey.startsWith('sk_live_');
      const isLiveFlutterwave =
        flwCfg.publicKey.length > 10 &&
        flwCfg.secretKey.length > 10 &&
        !flwCfg.publicKey.includes('TEST') &&
        !flwCfg.secretKey.includes('TEST');

      return res.json({
        ok: true,
        plans: OFFLINE_CONNECT_PLANS,
        pinFormat: 'EFADO-OFFLINE-XXXX-XXXX',
        paystack: {
          configured: Boolean(paystackCfg.publicKey && paystackCfg.secretKey),
          live: isLivePaystack,
          publicKey: paystackCfg.publicKey || null,
        },
        flutterwave: {
          configured: Boolean(flwCfg.publicKey && flwCfg.secretKey),
          live: isLiveFlutterwave,
          publicKey: flwCfg.publicKey || null,
        },
        channels: [
          'BLUETOOTH_MESH',
          'WIFI_DIRECT',
          'LOCAL_MESH',
          'LOW_DATA_API',
          'MESH_RELAY',
          'SMS_FALLBACK',
          'GPS_ROUTING',
          'SATELLITE_READY',
        ],
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Config unavailable.' });
    }
  });

  // =========================================================================
  // 2. Paystack Prepare & Verify -> Automatic Offline PIN Generation
  // =========================================================================
  app.post('/api/offline-connect/paystack/prepare', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`offline_ps_prep_${ip}`, 25, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many requests. Wait ${rate.retryAfterSec}s.` });
      }

      const plan = findOfflinePlanById(String(req.body?.planId || ''));
      const buyerName = String(req.body?.name || req.body?.buyerName || '').trim().slice(0, 120);
      const buyerPhone = String(req.body?.phone || req.body?.buyerPhone || '').trim().slice(0, 40);
      const buyerEmail = String(req.body?.email || req.body?.buyerEmail || '').trim().toLowerCase().slice(0, 160);

      if (!plan) {
        return res.status(400).json({ ok: false, message: 'Select a valid Offline Connect plan.' });
      }
      if (!buyerName || buyerName.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your full name.' });
      }
      if (!buyerPhone || buyerPhone.replace(/\D/g, '').length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid phone number.' });
      }
      if (!buyerEmail || !buyerEmail.includes('@')) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid email address.' });
      }

      const db = getServerDb();
      const psCfg = await getPaystackOfflineConfig(db);
      if (!psCfg.publicKey || !psCfg.secretKey) {
        return res.status(503).json({
          ok: false,
          message: 'Live Paystack gateway keys are not configured yet. Use Voucher, Flutterwave, or EFADO Wallet.',
        });
      }
      if (psCfg.publicKey.startsWith('pk_test_') || psCfg.secretKey.startsWith('sk_test_')) {
        return res.status(403).json({
          ok: false,
          message: 'Paystack TEST keys are blocked. Live Paystack keys are required.',
        });
      }

      const reference = generateOfflineOrderReference();
      const nowIso = new Date().toISOString();
      const orderDoc: OfflineOrderRecord = {
        reference,
        provider: 'PAYSTACK',
        planId: plan.id,
        planLabel: plan.durationLabel,
        planBadge: plan.badge,
        amountNgn: plan.priceNgn,
        durationDays: plan.durationDays,
        buyerName,
        buyerPhone,
        buyerPhoneMasked: maskPhoneNumber(buyerPhone),
        buyerEmail,
        pin: null,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        paymentMethod: 'PAYSTACK',
        startDate: nowIso,
        expiresAt: null,
        createdAt: nowIso,
        paidAt: null,
        updatedAt: nowIso,
      };

      await db.collection('offline_connect_orders').doc(reference).set(orderDoc);

      return res.json({
        ok: true,
        reference,
        publicKey: psCfg.publicKey,
        amountNgn: plan.priceNgn,
        amountKobo: Math.round(plan.priceNgn * 100),
        plan,
        email: buyerEmail,
      });
    } catch (err: any) {
      console.error('[Offline Paystack Prepare Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'Could not initialize Paystack payment.' });
    }
  });

  app.post('/api/offline-connect/paystack/verify', async (req: express.Request, res: express.Response) => {
    const reference = String(req.body?.reference || '').trim();
    if (!OFFLINE_ORDER_REF_REGEX.test(reference)) {
      return res.status(400).json({ ok: false, message: 'Invalid payment reference.' });
    }

    const lockKey = `offline_ps_verify_${reference}`;
    if (!acquireInFlightLock(lockKey)) {
      return res.status(409).json({ ok: false, message: 'Verification in progress. Please wait.' });
    }

    try {
      const caller = await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();
      const orderRef = db.collection('offline_connect_orders').doc(reference);
      const orderSnap = await orderRef.get();
      if (!docExists(orderSnap)) {
        return res.status(404).json({ ok: false, message: 'Order reference not found.' });
      }
      const order = orderSnap.data() as OfflineOrderRecord;
      if (order.status === 'SUCCESS' && order.pin) {
        return res.json({ ok: true, pin: order.pin, order, alreadyProcessed: true });
      }

      const psCfg = await getPaystackOfflineConfig(db);
      if (!psCfg.secretKey || psCfg.secretKey.startsWith('sk_test_')) {
        return res.status(503).json({ ok: false, message: 'Live Paystack secret key missing.' });
      }

      const psResp = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${psCfg.secretKey}` },
      });
      const psJson: any = await psResp.json();
      if (!psResp.ok || !psJson?.status || psJson?.data?.status !== 'success') {
        return res.status(400).json({
          ok: false,
          message: psJson?.message || 'Paystack transaction could not be verified as paid.',
        });
      }

      const paidKobo = Number(psJson.data.amount || 0);
      const expectedKobo = Math.round(Number(order.amountNgn) * 100);
      if (paidKobo < expectedKobo || String(psJson.data.currency || 'NGN').toUpperCase() !== 'NGN') {
        return res.status(400).json({
          ok: false,
          message: 'Payment amount/currency mismatch detected.',
        });
      }

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const projectedExpiresIso = new Date(nowMs + order.durationDays * 86_400_000).toISOString();

      const txResult = await db.runTransaction(async (tx: any) => {
        const freshOrderSnap = await tx.get(orderRef);
        const freshOrder = freshOrderSnap.data() as OfflineOrderRecord;
        if (freshOrder.status === 'SUCCESS' && freshOrder.pin) {
          return { pin: freshOrder.pin, order: freshOrder };
        }

        let issuedPin = '';
        for (let i = 0; i < 10; i++) {
          const candidate = generateSecureOfflinePin();
          const cSnap = await tx.get(db.collection('offline_connect_pins').doc(candidate));
          if (!docExists(cSnap)) {
            issuedPin = candidate;
            break;
          }
        }
        if (!issuedPin) {
          throw new OfflinePinError(500, 'Could not allocate unique Offline PIN.');
        }

        const pinDoc: OfflinePinRecord = {
          pin: issuedPin,
          planId: freshOrder.planId,
          planLabel: freshOrder.planLabel,
          planBadge: freshOrder.planBadge,
          priceNgn: freshOrder.amountNgn,
          durationDays: freshOrder.durationDays,
          status: 'UNUSED',
          source: 'PAYSTACK',
          buyerName: freshOrder.buyerName,
          buyerPhone: freshOrder.buyerPhone,
          buyerPhoneMasked: freshOrder.buyerPhoneMasked,
          buyerEmail: freshOrder.buyerEmail,
          activatedByName: null,
          activatedByPhone: null,
          activatedByPhoneMasked: null,
          activatedByEmail: null,
          deviceId: null,
          orderReference: reference,
          startDate: nowIso,
          activatedAt: null,
          expiresAt: projectedExpiresIso,
          createdAt: nowIso,
          createdByEmail: 'paystack@e-fado.com',
        };

        const updatedOrder: OfflineOrderRecord = {
          ...freshOrder,
          pin: issuedPin,
          status: 'SUCCESS',
          paymentStatus: 'PAID',
          paymentMethod: String(psJson.data.channel || 'PAYSTACK').toUpperCase(),
          startDate: nowIso,
          expiresAt: projectedExpiresIso,
          paidAt: nowIso,
          updatedAt: nowIso,
        };

        tx.set(orderRef, updatedOrder);
        tx.set(db.collection('offline_connect_pins').doc(issuedPin), pinDoc);
        return { pin: issuedPin, order: updatedOrder };
      });

      const notify = await sendAutoPinNotifications(db, {
        sectorLabel: 'EFADO Offline Connect Mode',
        exam: 'JAMB', // Notification transport carrier only (PIN remains isolated in offline_connect_pins)
        pin: txResult.pin,
        packageLabel: `${txResult.order.planBadge} (${txResult.order.planLabel})`,
        amountNgn: txResult.order.amountNgn,
        durationDays: txResult.order.durationDays,
        buyerName: txResult.order.buyerName,
        buyerPhone: txResult.order.buyerPhone,
        buyerEmail: txResult.order.buyerEmail,
        reference,
        provider: 'PAYSTACK',
        userUid: caller?.uid || null,
      }).catch(() => ({ smsDelivered: false, emailDelivered: false }));

      return res.json({
        ok: true,
        pin: txResult.pin,
        order: { ...txResult.order, smsDelivered: notify.smsDelivered, emailDelivered: notify.emailDelivered },
        smsDelivered: notify.smsDelivered,
        emailDelivered: notify.emailDelivered,
      });
    } catch (err: any) {
      if (err instanceof OfflinePinError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      console.error('[Offline Paystack Verify Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'Verification failed.' });
    } finally {
      releaseInFlightLock(lockKey);
    }
  });

  // =========================================================================
  // 3. Flutterwave Prepare & Verify -> Automatic Offline PIN Generation
  // =========================================================================
  app.post('/api/offline-connect/flutterwave/prepare', async (req: express.Request, res: express.Response) => {
    try {
      const plan = findOfflinePlanById(String(req.body?.planId || ''));
      const buyerName = String(req.body?.name || req.body?.buyerName || '').trim().slice(0, 120);
      const buyerPhone = String(req.body?.phone || req.body?.buyerPhone || '').trim().slice(0, 40);
      const buyerEmail = String(req.body?.email || req.body?.buyerEmail || '').trim().toLowerCase().slice(0, 160);

      if (!plan) return res.status(400).json({ ok: false, message: 'Select a valid Offline Connect plan.' });
      if (!buyerName || buyerName.length < 2) return res.status(400).json({ ok: false, message: 'Enter your full name.' });
      if (!buyerPhone || buyerPhone.replace(/\D/g, '').length < 7) return res.status(400).json({ ok: false, message: 'Enter valid phone.' });
      if (!buyerEmail || !buyerEmail.includes('@')) return res.status(400).json({ ok: false, message: 'Enter valid email.' });

      const db = getServerDb();
      const flwCfg = await getFlutterwaveOfflineConfig(db);
      if (!flwCfg.publicKey || !flwCfg.secretKey) {
        return res.status(503).json({
          ok: false,
          message: 'Flutterwave keys not configured on this server. Try Paystack, Voucher, or EFADO Wallet.',
        });
      }

      const reference = generateOfflineOrderReference();
      const nowIso = new Date().toISOString();
      const orderDoc: OfflineOrderRecord = {
        reference,
        provider: 'FLUTTERWAVE',
        planId: plan.id,
        planLabel: plan.durationLabel,
        planBadge: plan.badge,
        amountNgn: plan.priceNgn,
        durationDays: plan.durationDays,
        buyerName,
        buyerPhone,
        buyerPhoneMasked: maskPhoneNumber(buyerPhone),
        buyerEmail,
        pin: null,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        paymentMethod: 'FLUTTERWAVE',
        startDate: nowIso,
        expiresAt: null,
        createdAt: nowIso,
        paidAt: null,
        updatedAt: nowIso,
      };
      await db.collection('offline_connect_orders').doc(reference).set(orderDoc);

      return res.json({
        ok: true,
        reference,
        publicKey: flwCfg.publicKey,
        amountNgn: plan.priceNgn,
        plan,
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Could not initialize Flutterwave.' });
    }
  });

  app.post('/api/offline-connect/flutterwave/verify', async (req: express.Request, res: express.Response) => {
    const reference = String(req.body?.reference || req.body?.tx_ref || '').trim();
    const transactionId = String(req.body?.transaction_id || req.body?.transactionId || '').trim();
    if (!OFFLINE_ORDER_REF_REGEX.test(reference) || !transactionId) {
      return res.status(400).json({ ok: false, message: 'Missing Flutterwave reference or transaction ID.' });
    }

    const lockKey = `offline_flw_verify_${reference}`;
    if (!acquireInFlightLock(lockKey)) {
      return res.status(409).json({ ok: false, message: 'Flutterwave verification in progress.' });
    }

    try {
      const caller = await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();
      const orderRef = db.collection('offline_connect_orders').doc(reference);
      const orderSnap = await orderRef.get();
      if (!docExists(orderSnap)) {
        return res.status(404).json({ ok: false, message: 'Order reference not found.' });
      }
      const order = orderSnap.data() as OfflineOrderRecord;
      if (order.status === 'SUCCESS' && order.pin) {
        return res.json({ ok: true, pin: order.pin, order, alreadyProcessed: true });
      }

      const flwCfg = await getFlutterwaveOfflineConfig(db);
      if (!flwCfg.secretKey) {
        return res.status(503).json({ ok: false, message: 'Flutterwave secret key missing.' });
      }

      const verifyRes = await fetch(
        `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`,
        { headers: { Authorization: `Bearer ${flwCfg.secretKey}` } }
      );
      const verifyJson: any = await verifyRes.json();
      const d = verifyJson?.data;
      if (
        !verifyRes.ok ||
        verifyJson?.status !== 'success' ||
        d?.status !== 'successful' ||
        String(d?.tx_ref || '') !== reference ||
        String(d?.currency || 'NGN').toUpperCase() !== 'NGN' ||
        Number(d?.charged_amount || d?.amount || 0) < Number(order.amountNgn)
      ) {
        return res.status(400).json({
          ok: false,
          message: verifyJson?.message || 'Flutterwave payment could not be verified.',
        });
      }

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const projectedExpiresIso = new Date(nowMs + order.durationDays * 86_400_000).toISOString();

      const txResult = await db.runTransaction(async (tx: any) => {
        const freshSnap = await tx.get(orderRef);
        const freshOrder = freshSnap.data() as OfflineOrderRecord;
        if (freshOrder.status === 'SUCCESS' && freshOrder.pin) {
          return { pin: freshOrder.pin, order: freshOrder };
        }

        let issuedPin = '';
        for (let i = 0; i < 10; i++) {
          const candidate = generateSecureOfflinePin();
          const cSnap = await tx.get(db.collection('offline_connect_pins').doc(candidate));
          if (!docExists(cSnap)) {
            issuedPin = candidate;
            break;
          }
        }
        if (!issuedPin) {
          throw new OfflinePinError(500, 'Could not generate Offline PIN.');
        }

        const pinDoc: OfflinePinRecord = {
          pin: issuedPin,
          planId: freshOrder.planId,
          planLabel: freshOrder.planLabel,
          planBadge: freshOrder.planBadge,
          priceNgn: freshOrder.amountNgn,
          durationDays: freshOrder.durationDays,
          status: 'UNUSED',
          source: 'FLUTTERWAVE',
          buyerName: freshOrder.buyerName,
          buyerPhone: freshOrder.buyerPhone,
          buyerPhoneMasked: freshOrder.buyerPhoneMasked,
          buyerEmail: freshOrder.buyerEmail,
          activatedByName: null,
          activatedByPhone: null,
          activatedByPhoneMasked: null,
          activatedByEmail: null,
          deviceId: null,
          orderReference: reference,
          startDate: nowIso,
          activatedAt: null,
          expiresAt: projectedExpiresIso,
          createdAt: nowIso,
          createdByEmail: 'flutterwave@e-fado.com',
        };

        const updatedOrder: OfflineOrderRecord = {
          ...freshOrder,
          pin: issuedPin,
          status: 'SUCCESS',
          paymentStatus: 'PAID',
          paymentMethod: String(d?.payment_type || 'FLUTTERWAVE').toUpperCase(),
          startDate: nowIso,
          expiresAt: projectedExpiresIso,
          paidAt: nowIso,
          updatedAt: nowIso,
        };

        tx.set(orderRef, updatedOrder);
        tx.set(db.collection('offline_connect_pins').doc(issuedPin), pinDoc);
        return { pin: issuedPin, order: updatedOrder };
      });

      const notify = await sendAutoPinNotifications(db, {
        sectorLabel: 'EFADO Offline Connect Mode',
        exam: 'JAMB',
        pin: txResult.pin,
        packageLabel: `${txResult.order.planBadge} (${txResult.order.planLabel})`,
        amountNgn: txResult.order.amountNgn,
        durationDays: txResult.order.durationDays,
        buyerName: txResult.order.buyerName,
        buyerPhone: txResult.order.buyerPhone,
        buyerEmail: txResult.order.buyerEmail,
        reference,
        provider: 'FLUTTERWAVE',
        userUid: caller?.uid || null,
      }).catch(() => ({ smsDelivered: false, emailDelivered: false }));

      return res.json({
        ok: true,
        pin: txResult.pin,
        order: { ...txResult.order, smsDelivered: notify.smsDelivered, emailDelivered: notify.emailDelivered },
        smsDelivered: notify.smsDelivered,
        emailDelivered: notify.emailDelivered,
      });
    } catch (err: any) {
      if (err instanceof OfflinePinError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      return res.status(500).json({ ok: false, message: err?.message || 'Verification failed.' });
    } finally {
      releaseInFlightLock(lockKey);
    }
  });

  // =========================================================================
  // 4. Voucher Redeem + Wallet Checkout (Instant PIN Issuance + SMS/Email)
  // =========================================================================
  app.post('/api/offline-connect/voucher/redeem', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`offline_voucher_${ip}`, 20, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many voucher attempts. Wait ${rate.retryAfterSec}s.` });
      }

      const rawCode = String(req.body?.voucherCode || req.body?.code || req.body?.pin || '').trim().toUpperCase();
      const normalizedPin = normalizeOfflinePin(rawCode);
      const buyerName = String(req.body?.name || req.body?.buyerName || '').trim().slice(0, 120);
      const buyerPhone = String(req.body?.phone || req.body?.buyerPhone || '').trim().slice(0, 40);
      const buyerEmail = String(req.body?.email || req.body?.buyerEmail || '').trim().toLowerCase().slice(0, 160);

      if (!OFFLINE_PIN_REGEX.test(normalizedPin) && !OFFLINE_VOUCHER_REGEX.test(rawCode)) {
        return res.status(400).json({ ok: false, message: 'Invalid Offline Voucher or PIN format (Expected EFADO-OFFLINE-XXXX-XXXX).' });
      }
      if (!buyerName || buyerName.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your full name.' });
      }
      if (!buyerPhone || buyerPhone.replace(/\D/g, '').length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter your phone number.' });
      }

      const db = getServerDb();
      const cleanVoucherKey = rawCode.replace(/^E-?FADO-OFFLINE-/, 'EFADO-OFFLINE-');
      const voucherRef = db.collection('offline_connect_vouchers').doc(rawCode);
      const pinRef = db.collection('offline_connect_pins').doc(normalizedPin || cleanVoucherKey);
      const maskedPhone = maskPhoneNumber(buyerPhone);

      const lockKey = `offline_v_redeem_${normalizedPin || rawCode}`;
      if (!acquireInFlightLock(lockKey)) {
        return res.status(409).json({ ok: false, message: 'Voucher verification already running.' });
      }

      try {
        const result = await db.runTransaction(async (tx: any) => {
          const [vSnap, pSnap] = await Promise.all([tx.get(voucherRef), tx.get(pinRef)]);
          const nowMs = Date.now();
          const nowIso = new Date(nowMs).toISOString();

          // Case A: Direct Scratch-Card / Bulk PIN stored in offline_connect_pins
          if (docExists(pSnap)) {
            const pData = pSnap.data() as OfflinePinRecord;
            if (pData.status === 'BLOCKED') {
              throw new OfflinePinError(403, 'This Offline PIN/Voucher has been deactivated by Admin.');
            }
            if (pData.deviceId || pData.status === 'USED') {
              throw new OfflinePinError(409, 'This Voucher/PIN has already been claimed on a device.');
            }
            if (pData.status === 'EXPIRED' || (pData.expiresAt && nowMs >= new Date(pData.expiresAt).getTime())) {
              throw new OfflinePinError(403, 'This Offline Voucher/PIN has expired.');
            }

            const reference = generateOfflineOrderReference();
            const projectedExp = new Date(nowMs + Number(pData.durationDays || 7) * 86_400_000).toISOString();
            const orderDoc: OfflineOrderRecord = {
              reference,
              provider: 'VOUCHER',
              planId: pData.planId,
              planLabel: pData.planLabel,
              planBadge: pData.planBadge || 'VOUCHER',
              amountNgn: Number(pData.priceNgn || 100),
              durationDays: Number(pData.durationDays || 7),
              buyerName,
              buyerPhone,
              buyerPhoneMasked: maskedPhone,
              buyerEmail: buyerEmail || 'voucher-user@e-fado.com',
              pin: pData.pin,
              status: 'SUCCESS',
              paymentStatus: 'PAID',
              paymentMethod: 'SCRATCH_VOUCHER',
              startDate: nowIso,
              expiresAt: projectedExp,
              createdAt: nowIso,
              paidAt: nowIso,
              updatedAt: nowIso,
            };

            tx.set(db.collection('offline_connect_orders').doc(reference), orderDoc);
            tx.update(pinRef, {
              ...pData,
              buyerName,
              buyerPhone,
              buyerPhoneMasked: maskedPhone,
              buyerEmail: buyerEmail || null,
              orderReference: reference,
              startDate: nowIso,
              expiresAt: pData.expiresAt || projectedExp,
            });
            return { pin: pData.pin, order: orderDoc };
          }

          // Case B: Store voucher in offline_connect_vouchers
          if (docExists(vSnap)) {
            const vData = vSnap.data() || {};
            if (vData.status === 'BLOCKED') {
              throw new OfflinePinError(403, 'This voucher has been blocked by Admin.');
            }
            if (vData.status !== 'UNUSED' && vData.status !== 'ACTIVE') {
              throw new OfflinePinError(409, 'This voucher has already been used.');
            }
            const plan =
              findOfflinePlanById(String(vData.planId || 'starter_7d')) || OFFLINE_CONNECT_PLANS[0];
            const reference = generateOfflineOrderReference();
            const projectedExp = new Date(nowMs + plan.durationDays * 86_400_000).toISOString();

            let issuedPin = '';
            for (let i = 0; i < 10; i++) {
              const cand = generateSecureOfflinePin();
              const cSnap = await tx.get(db.collection('offline_connect_pins').doc(cand));
              if (!docExists(cSnap)) {
                issuedPin = cand;
                break;
              }
            }
            if (!issuedPin) throw new OfflinePinError(500, 'Could not allocate Offline PIN.');

            const orderDoc: OfflineOrderRecord = {
              reference,
              provider: 'VOUCHER',
              planId: plan.id,
              planLabel: plan.durationLabel,
              planBadge: plan.badge,
              amountNgn: plan.priceNgn,
              durationDays: plan.durationDays,
              buyerName,
              buyerPhone,
              buyerPhoneMasked: maskedPhone,
              buyerEmail: buyerEmail || 'voucher-user@e-fado.com',
              pin: issuedPin,
              status: 'SUCCESS',
              paymentStatus: 'PAID',
              paymentMethod: 'STORE_VOUCHER',
              startDate: nowIso,
              expiresAt: projectedExp,
              createdAt: nowIso,
              paidAt: nowIso,
              updatedAt: nowIso,
            };

            const pinDoc: OfflinePinRecord = {
              pin: issuedPin,
              planId: plan.id,
              planLabel: plan.durationLabel,
              planBadge: plan.badge,
              priceNgn: plan.priceNgn,
              durationDays: plan.durationDays,
              status: 'UNUSED',
              source: 'VOUCHER',
              buyerName,
              buyerPhone,
              buyerPhoneMasked: maskedPhone,
              buyerEmail: buyerEmail || null,
              activatedByName: null,
              activatedByPhone: null,
              activatedByPhoneMasked: null,
              activatedByEmail: null,
              deviceId: null,
              orderReference: reference,
              voucherCode: rawCode,
              startDate: nowIso,
              activatedAt: null,
              expiresAt: projectedExp,
              createdAt: nowIso,
              createdByEmail: 'voucher@e-fado.com',
            };

            tx.update(voucherRef, { status: 'USED', usedAt: nowIso, issuedPin });
            tx.set(db.collection('offline_connect_orders').doc(reference), orderDoc);
            tx.set(db.collection('offline_connect_pins').doc(issuedPin), pinDoc);
            return { pin: issuedPin, order: orderDoc };
          }

          throw new OfflinePinError(404, 'Offline Voucher/PIN not found. Check carefully and try again.');
        });

        const smsSent = await sendOfflineSmsNotification(
          buyerPhone,
          `EFADO Offline Connect PIN: ${result.pin}. Plan: ${result.order.planBadge} (${result.order.planLabel}). Enter PIN once with data to activate Offline Mode.`
        );

        return res.json({
          ok: true,
          pin: result.pin,
          order: result.order,
          smsDelivered: smsSent,
          emailDelivered: Boolean(buyerEmail),
        });
      } finally {
        releaseInFlightLock(lockKey);
      }
    } catch (err: any) {
      if (err instanceof OfflinePinError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      console.error('[Offline Voucher Redeem Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'Voucher redemption failed.' });
    }
  });

  app.post('/api/offline-connect/wallet/pay', async (req: express.Request, res: express.Response) => {
    try {
      const caller = await verifyBearerUser(req);
      if (!caller) {
        return res.status(401).json({ ok: false, message: 'Sign in with your EFADO account to pay from Wallet.' });
      }
      const plan = findOfflinePlanById(String(req.body?.planId || ''));
      if (!plan) return res.status(400).json({ ok: false, message: 'Select a valid Offline Connect plan.' });

      const buyerName = String(req.body?.name || caller.name || 'EFADO Member').trim().slice(0, 120);
      const buyerPhone = String(req.body?.phone || '').trim().slice(0, 40) || '08000000000';
      const buyerEmail = String(req.body?.email || caller.email || '').trim().toLowerCase().slice(0, 160);

      const db = getServerDb();
      const reference = generateOfflineOrderReference();
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const projectedExp = new Date(nowMs + plan.durationDays * 86_400_000).toISOString();
      const maskedPhone = maskPhoneNumber(buyerPhone);

      const lockKey = `offline_wallet_${caller.uid}`;
      if (!acquireInFlightLock(lockKey)) {
        return res.status(409).json({ ok: false, message: 'Wallet checkout already running.' });
      }

      try {
        const result = await db.runTransaction(async (tx: any) => {
          const pocketRef = db.doc(`wallets/${caller.uid}/NGN/depositWallet`);
          const userRef = db.doc(`users/${caller.uid}`);
          const [pocketSnap, userSnap] = await Promise.all([tx.get(pocketRef), tx.get(userRef)]);
          const uData = docExists(userSnap) ? userSnap.data() || {} : {};
          const currentBal = docExists(pocketSnap)
            ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
            : Number(uData.depositWallet || 0) || 0;

          if (currentBal < plan.priceNgn) {
            throw new OfflinePinError(
              400,
              `Insufficient NGN Wallet balance (Available: ₦${currentBal.toLocaleString()}, Required: ₦${plan.priceNgn.toLocaleString()}).`
            );
          }

          let issuedPin = '';
          for (let i = 0; i < 10; i++) {
            const cand = generateSecureOfflinePin();
            const cSnap = await tx.get(db.collection('offline_connect_pins').doc(cand));
            if (!docExists(cSnap)) {
              issuedPin = cand;
              break;
            }
          }
          if (!issuedPin) throw new OfflinePinError(500, 'Could not generate unique Offline PIN.');

          const nextBal = fromMinorUnits(toMinorUnits(currentBal) - toMinorUnits(plan.priceNgn));
          const serverTs = getServerTimestamp();

          tx.set(
            pocketRef,
            { balance: nextBal, depositWallet: nextBal, currency: 'NGN', userId: caller.uid, updatedAt: serverTs },
            { merge: true }
          );
          tx.set(userRef, { depositWallet: nextBal, updatedAt: serverTs }, { merge: true });

          const orderDoc: OfflineOrderRecord = {
            reference,
            provider: 'VOUCHER',
            planId: plan.id,
            planLabel: plan.durationLabel,
            planBadge: plan.badge,
            amountNgn: plan.priceNgn,
            durationDays: plan.durationDays,
            buyerName,
            buyerPhone,
            buyerPhoneMasked: maskedPhone,
            buyerEmail,
            pin: issuedPin,
            status: 'SUCCESS',
            paymentStatus: 'PAID',
            paymentMethod: 'EFADO_WALLET',
            startDate: nowIso,
            expiresAt: projectedExp,
            createdAt: nowIso,
            paidAt: nowIso,
            updatedAt: nowIso,
          };

          const pinDoc: OfflinePinRecord = {
            pin: issuedPin,
            planId: plan.id,
            planLabel: plan.durationLabel,
            planBadge: plan.badge,
            priceNgn: plan.priceNgn,
            durationDays: plan.durationDays,
            status: 'UNUSED',
            source: 'VOUCHER',
            buyerName,
            buyerPhone,
            buyerPhoneMasked: maskedPhone,
            buyerEmail,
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
            createdByEmail: caller.email,
          };

          tx.set(db.collection('offline_connect_orders').doc(reference), orderDoc);
          tx.set(db.collection('offline_connect_pins').doc(issuedPin), pinDoc);
          tx.set(
            db.doc(`transactions/${reference}`),
            {
              userId: caller.uid,
              type: 'payment',
              status: 'completed',
              amount: plan.priceNgn,
              currency: 'NGN',
              reference,
              hub: 'EFADO_OFFLINE_CONNECT',
              purpose: `EFADO Offline Connect PIN (${plan.badge} - ${plan.durationLabel})`,
              createdAtIso: nowIso,
              timestamp: serverTs,
            },
            { merge: true }
          );

          return { pin: issuedPin, order: orderDoc, newBalance: nextBal };
        });

        const notify = await sendAutoPinNotifications(db, {
          sectorLabel: 'EFADO Offline Connect Mode',
          exam: 'JAMB',
          pin: result.pin,
          packageLabel: `${plan.badge} (${plan.durationLabel})`,
          amountNgn: plan.priceNgn,
          durationDays: plan.durationDays,
          buyerName,
          buyerPhone,
          buyerEmail,
          reference,
          provider: 'PAYSTACK',
          userUid: caller.uid,
        }).catch(() => ({ smsDelivered: false, emailDelivered: false }));

        return res.json({
          ok: true,
          pin: result.pin,
          order: result.order,
          newBalance: result.newBalance,
          smsDelivered: notify.smsDelivered,
          emailDelivered: notify.emailDelivered,
        });
      } finally {
        releaseInFlightLock(lockKey);
      }
    } catch (err: any) {
      if (err instanceof OfflinePinError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      return res.status(500).json({ ok: false, message: err?.message || 'Wallet checkout failed.' });
    }
  });

  // =========================================================================
  // 5. Verify PIN Online ONCE + Strict One PIN = One Device Activation + Expiry
  // =========================================================================
  app.post('/api/offline-connect/pins/activate', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`offline_pin_activate_${ip}`, 25, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many PIN attempts. Wait ${rate.retryAfterSec}s.` });
      }

      const rawPin = String(req.body?.pin || '');
      const pin = normalizeOfflinePin(rawPin);
      const deviceId = sanitizeDeviceId(req.body?.deviceId);
      const userName = String(req.body?.name || req.body?.userName || '').trim().slice(0, 120);
      const userPhone = String(req.body?.phone || req.body?.userPhone || '').trim().slice(0, 40);
      const userEmail = String(req.body?.email || req.body?.userEmail || '').trim().toLowerCase().slice(0, 160);

      if (!OFFLINE_PIN_REGEX.test(pin)) {
        return res.status(400).json({
          ok: false,
          message: 'Invalid Offline PIN format. Must match EFADO-OFFLINE-XXXX-XXXX.',
        });
      }
      if (!deviceId || deviceId.length < 6) {
        return res.status(400).json({
          ok: false,
          message: 'Device ID missing. Please retry from your active browser/device.',
        });
      }

      const lockKey = `offline_activate_${pin}`;
      if (!acquireInFlightLock(lockKey)) {
        return res.status(409).json({ ok: false, message: 'Activation already in progress.' });
      }

      try {
        const db = getServerDb();
        const pinRef = db.collection('offline_connect_pins').doc(pin);

        const txOut = await db.runTransaction(async (tx: any) => {
          const snap = await tx.get(pinRef);
          if (!docExists(snap)) {
            throw new OfflinePinError(404, 'Offline PIN not found. Check the PIN and try again.');
          }
          const data = snap.data() as OfflinePinRecord;
          const nowMs = Date.now();
          const nowIso = new Date(nowMs).toISOString();

          if (data.status === 'BLOCKED') {
            throw new OfflinePinError(403, 'This Offline PIN has been deactivated by Admin.');
          }
          if (data.status === 'EXPIRED' || (data.activatedAt && data.expiresAt && nowMs >= new Date(data.expiresAt).getTime())) {
            throw new OfflinePinError(403, 'Offline Mode Expired - Buy New PIN');
          }

          // Strict One PIN = One Device check
          if (data.deviceId) {
            if (data.deviceId !== deviceId) {
              throw new OfflinePinError(
                409,
                'This PIN is already bound to another device. One PIN = One Device only.'
              );
            }
            // Same device re-verifying -> idempotent restore without extending expiry
            const existingExp = data.expiresAt || new Date(nowMs + Number(data.durationDays || 7) * 86_400_000).toISOString();
            if (nowMs >= new Date(existingExp).getTime()) {
              throw new OfflinePinError(403, 'Offline Mode Expired - Buy New PIN');
            }
            const baseLicense = {
              pin: data.pin,
              planId: data.planId,
              planLabel: data.planLabel,
              planBadge: data.planBadge || 'STANDARD',
              durationDays: Number(data.durationDays || 7),
              deviceId,
              userName: data.activatedByName || data.buyerName || userName || 'EFADO User',
              userPhone: data.activatedByPhoneMasked || data.buyerPhoneMasked || maskPhoneNumber(userPhone),
              userEmail: data.activatedByEmail || data.buyerEmail || userEmail || '',
              activatedAt: data.activatedAt || nowIso,
              expiresAt: existingExp,
              verifiedAt: nowIso,
            };
            return {
              license: { ...baseLicense, signature: signActivationLicense(baseLicense) } as OfflineActivationLicense,
              reverified: true,
            };
          }

          // Unclaimed PIN -> bind to this single device & start exact duration countdown
          const durationDays = Number(data.durationDays || 7);
          const expiresAt = new Date(nowMs + durationDays * 86_400_000).toISOString();
          const finalName = userName || data.buyerName || 'EFADO HUB Member';
          const finalPhone = userPhone || data.buyerPhone || '';
          const finalPhoneMasked = finalPhone ? maskPhoneNumber(finalPhone) : data.buyerPhoneMasked || '';
          const finalEmail = userEmail || data.buyerEmail || '';

          const updatedPin: Partial<OfflinePinRecord> = {
            ...data,
            status: 'USED',
            deviceId,
            activatedByName: finalName,
            activatedByPhone: finalPhone || null,
            activatedByPhoneMasked: finalPhoneMasked || null,
            activatedByEmail: finalEmail || null,
            activatedAt: nowIso,
            expiresAt,
          };

          tx.update(pinRef, updatedPin);

          const baseLicense = {
            pin: data.pin,
            planId: data.planId,
            planLabel: data.planLabel,
            planBadge: data.planBadge || 'STANDARD',
            durationDays,
            deviceId,
            userName: finalName,
            userPhone: finalPhoneMasked,
            userEmail: finalEmail,
            activatedAt: nowIso,
            expiresAt,
            verifiedAt: nowIso,
          };

          return {
            license: { ...baseLicense, signature: signActivationLicense(baseLicense) } as OfflineActivationLicense,
            reverified: false,
          };
        });

        const expirySummary = computeOfflineDaysRemaining(txOut.license.expiresAt);
        return res.json({
          ok: true,
          reverified: txOut.reverified,
          license: txOut.license,
          countdown: expirySummary,
          message: `OFFLINE MODE ON - Expires in ${expirySummary.daysLeft} Day${expirySummary.daysLeft === 1 ? '' : 's'}`,
        });
      } finally {
        releaseInFlightLock(lockKey);
      }
    } catch (err: any) {
      if (err instanceof OfflinePinError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      console.error('[Offline PIN Activate Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'PIN verification failed.' });
    }
  });

  app.post('/api/offline-connect/pins/check-expiry', async (req: express.Request, res: express.Response) => {
    try {
      const pin = normalizeOfflinePin(String(req.body?.pin || ''));
      const deviceId = sanitizeDeviceId(req.body?.deviceId);
      if (!OFFLINE_PIN_REGEX.test(pin)) {
        return res.status(400).json({ ok: false, valid: false, message: 'Invalid Offline PIN.' });
      }
      const db = getServerDb();
      const snap = await db.collection('offline_connect_pins').doc(pin).get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, valid: false, message: 'PIN not found.' });
      }
      const data = snap.data() as OfflinePinRecord;
      if (data.status === 'BLOCKED') {
        return res.json({
          ok: true,
          valid: false,
          blocked: true,
          expired: false,
          message: 'This Offline PIN was deactivated by Admin.',
        });
      }
      if (data.deviceId && deviceId && data.deviceId !== deviceId) {
        return res.json({
          ok: true,
          valid: false,
          deviceMismatch: true,
          message: 'PIN is bound to a different device.',
        });
      }
      if (!data.activatedAt || !data.expiresAt) {
        return res.json({
          ok: true,
          valid: false,
          notActivatedYet: true,
          message: 'PIN is valid but not yet activated on a device.',
        });
      }
      const rem = computeOfflineDaysRemaining(data.expiresAt);
      return res.json({
        ok: true,
        valid: !rem.expired,
        expired: rem.expired,
        daysLeft: rem.daysLeft,
        hoursLeft: rem.hoursLeft,
        showOneDayWarning: rem.showOneDayWarning,
        expiresAt: data.expiresAt,
        message: rem.expired
          ? 'Offline Mode Expired - Buy New PIN'
          : `OFFLINE MODE ON - Expires in ${rem.daysLeft} Day${rem.daysLeft === 1 ? '' : 's'}`,
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, valid: false, message: err?.message || 'Expiry check failed.' });
    }
  });

  // =========================================================================
  // 6. Dual Discovery ("Users Near You" & "Your EFADO HUB Friends - Anywhere")
  // =========================================================================
  app.post('/api/offline-connect/presence', async (req: express.Request, res: express.Response) => {
    try {
      const peerId = sanitizeId(req.body?.peerId || req.body?.deviceId, 80);
      const uid = sanitizeId(req.body?.uid || peerId, 80);
      const displayName = String(req.body?.displayName || 'EFADO Member').trim().slice(0, 80);
      if (!peerId || peerId.length < 3 || !displayName) {
        return res.status(400).json({ ok: false, message: 'Valid peerId and displayName required.' });
      }

      const city = String(req.body?.city || 'Lagos').trim().slice(0, 60);
      const country = String(req.body?.country || 'Nigeria').trim().slice(0, 60);
      const hubSpot = String(req.body?.hubSpot || 'EFADO HUB').trim().slice(0, 80);
      const mode: 'NORMAL' | 'OFFLINE' = req.body?.mode === 'OFFLINE' ? 'OFFLINE' : 'NORMAL';
      const pinActivated = Boolean(req.body?.pinActivated);
      const lat = typeof req.body?.lat === 'number' && Number.isFinite(req.body.lat) ? req.body.lat : null;
      const lng = typeof req.body?.lng === 'number' && Number.isFinite(req.body.lng) ? req.body.lng : null;
      const channels = Array.isArray(req.body?.channels)
        ? (req.body.channels.slice(0, 8) as OfflineTransportChannel[])
        : (['LOW_DATA_API', 'MESH_RELAY'] as OfflineTransportChannel[]);

      const nowIso = new Date().toISOString();
      const presenceDoc: OfflinePeerPresence = {
        peerId,
        uid,
        displayName,
        city,
        country,
        hubSpot,
        lat,
        lng,
        mode,
        pinActivated,
        channels,
        lastSeenIso: nowIso,
        online: true,
      };

      const db = getServerDb();
      await db.collection('offline_connect_presence').doc(peerId).set(presenceDoc, { merge: true });
      broadcastOfflineEvent('presence', presenceDoc);

      return res.json({ ok: true, peer: presenceDoc });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Could not update presence.' });
    }
  });

  app.get('/api/offline-connect/discovery', async (req: express.Request, res: express.Response) => {
    try {
      const myPeerId = sanitizeId(req.query?.peerId || '', 80);
      const myCity = String(req.query?.city || '').trim().toLowerCase();
      const myHubSpot = String(req.query?.hubSpot || '').trim().toLowerCase();
      const myLat = req.query?.lat !== undefined ? Number(req.query.lat) : NaN;
      const myLng = req.query?.lng !== undefined ? Number(req.query.lng) : NaN;

      const db = getServerDb();
      const snap = await db.collection('offline_connect_presence').limit(200).get();
      const allPeers: OfflinePeerPresence[] = (snap.docs || [])
        .map((d: any) => d.data() as OfflinePeerPresence)
        .filter((p) => p && p.peerId && p.peerId !== myPeerId);

      const nearYou: OfflinePeerPresence[] = [];
      const friendsAnywhere: OfflinePeerPresence[] = [];

      for (const peer of allPeers) {
        let distanceKm: number | null = null;
        if (
          Number.isFinite(myLat) &&
          Number.isFinite(myLng) &&
          typeof peer.lat === 'number' &&
          typeof peer.lng === 'number'
        ) {
          distanceKm = haversineKm(myLat, myLng, peer.lat, peer.lng);
        }

        const sameSpot =
          Boolean(myHubSpot && peer.hubSpot && peer.hubSpot.toLowerCase() === myHubSpot) ||
          Boolean(myCity && peer.city && peer.city.toLowerCase() === myCity) ||
          peer.channels?.includes('BLUETOOTH_MESH') ||
          peer.channels?.includes('WIFI_DIRECT');

        const isNearby = (distanceKm !== null && distanceKm <= 25) || sameSpot;
        const enriched = { ...peer, distanceKm };

        if (isNearby) {
          nearYou.push(enriched);
        }
        if (peer.pinActivated || !isNearby) {
          friendsAnywhere.push(enriched);
        }
      }

      // Sort nearby peers closest first, anywhere peers most recently seen first
      nearYou.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
      friendsAnywhere.sort(
        (a, b) => new Date(b.lastSeenIso || 0).getTime() - new Date(a.lastSeenIso || 0).getTime()
      );

      return res.json({
        ok: true,
        nearYou,
        friendsAnywhere,
        totalPeers: allPeers.length,
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, nearYou: [], friendsAnywhere: [], message: err?.message });
    }
  });

  // =========================================================================
  // 7. Groups, Community Channels & Broadcast Rooms (Create + Join by Code)
  // =========================================================================
  app.get('/api/offline-connect/groups', async (_req: express.Request, res: express.Response) => {
    try {
      const db = getServerDb();
      const snap = await db.collection('offline_connect_groups').limit(100).get();
      const groups: OfflineGroupRoom[] = (snap.docs || [])
        .map((d: any) => d.data() as OfflineGroupRoom)
        .sort((a, b) => new Date(b.createdAtIso || 0).getTime() - new Date(a.createdAtIso || 0).getTime());

      // Seed baseline EFADO Global Offline Lounge if empty so first-time users never hit a dead room
      if (groups.length === 0) {
        const seedRoom: OfflineGroupRoom = {
          id: 'efado_hub_global_lounge',
          name: 'EFADO HUB Global Lounge',
          description: 'Connect Lagos to Abuja to Abroad in Normal & Offline Mode',
          joinCode: 'EFD-EFADO1',
          category: 'COMMUNITY',
          ownerId: 'efado_hub_system',
          ownerName: 'EFADO HUB',
          memberCount: 1,
          createdAtIso: new Date().toISOString(),
        };
        await db.collection('offline_connect_groups').doc(seedRoom.id).set(seedRoom, { merge: true }).catch(() => {});
        groups.push(seedRoom);
      }

      return res.json({ ok: true, groups });
    } catch (err: any) {
      return res.status(500).json({ ok: false, groups: [], message: err?.message });
    }
  });

  app.post('/api/offline-connect/groups/create', async (req: express.Request, res: express.Response) => {
    try {
      const name = String(req.body?.name || '').trim().slice(0, 120);
      const description = String(req.body?.description || 'EFADO Offline & Normal Group').trim().slice(0, 240);
      const category: 'GROUP' | 'COMMUNITY' | 'BROADCAST' =
        req.body?.category === 'COMMUNITY' || req.body?.category === 'BROADCAST'
          ? req.body.category
          : 'GROUP';
      const ownerId = sanitizeId(req.body?.ownerId || 'efado_member', 80);
      const ownerName = String(req.body?.ownerName || 'EFADO Member').trim().slice(0, 80);

      if (!name || name.length < 2) {
        return res.status(400).json({ ok: false, message: 'Group name must be at least 2 characters.' });
      }

      const id = sanitizeId(`grp_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`, 64);
      const joinCode = generateGroupJoinCode();
      const group: OfflineGroupRoom = {
        id,
        name,
        description,
        joinCode,
        category,
        ownerId,
        ownerName,
        memberCount: 1,
        createdAtIso: new Date().toISOString(),
      };

      const db = getServerDb();
      await db.collection('offline_connect_groups').doc(id).set(group);
      broadcastOfflineEvent('group_created', group);

      return res.json({ ok: true, group });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Could not create group.' });
    }
  });

  app.post('/api/offline-connect/groups/join', async (req: express.Request, res: express.Response) => {
    try {
      const code = String(req.body?.joinCode || '').trim().toUpperCase();
      if (!code || code.length < 4) {
        return res.status(400).json({ ok: false, message: 'Enter a valid group join code (e.g. EFD-XXXXXX).' });
      }

      const db = getServerDb();
      const snap = await db.collection('offline_connect_groups').where('joinCode', '==', code).limit(1).get();
      if (!snap.docs || snap.docs.length === 0) {
        return res.status(404).json({ ok: false, message: `No group found with code "${code}".` });
      }
      const docSnap = snap.docs[0];
      const grp = docSnap.data() as OfflineGroupRoom;
      const updated = { ...grp, memberCount: Number(grp.memberCount || 1) + 1 };
      await db.collection('offline_connect_groups').doc(grp.id).set(updated, { merge: true });

      return res.json({ ok: true, group: updated });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Could not join group.' });
    }
  });

  // =========================================================================
  // 8. Messaging, Idempotent Offline Queue Sync & Reactions / Polls
  // =========================================================================
  app.get('/api/offline-connect/messages', async (req: express.Request, res: express.Response) => {
    try {
      const roomId = sanitizeId(req.query?.roomId || 'efado_hub_global_lounge', 80);
      const sinceMs = Number(req.query?.sinceMs || 0);
      const db = getServerDb();

      const snap = await db
        .collection('offline_connect_messages')
        .where('roomId', '==', roomId)
        .limit(200)
        .get();

      const messages: OfflineConnectMessage[] = (snap.docs || [])
        .map((d: any) => d.data() as OfflineConnectMessage)
        .filter((m) => (!sinceMs || Number(m.createdAtMs || 0) > sinceMs))
        .sort((a, b) => Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0));

      return res.json({ ok: true, roomId, messages });
    } catch (err: any) {
      return res.status(500).json({ ok: false, messages: [], message: err?.message });
    }
  });

  app.post('/api/offline-connect/messages/send', async (req: express.Request, res: express.Response) => {
    try {
      const raw = req.body || {};
      const clientMsgId = sanitizeId(raw.clientMsgId || `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, 72);
      const docId = sanitizeId(`msg_${clientMsgId}`, 90);
      const roomId = sanitizeId(raw.roomId || 'efado_hub_global_lounge', 80);
      const senderId = sanitizeId(raw.senderId || 'efado_member', 80);
      const senderName = String(raw.senderName || 'EFADO Member').trim().slice(0, 80);
      const content = String(raw.content || '').slice(0, 4000);
      const msgType = String(raw.msgType || 'text') as OfflineConnectMessage['msgType'];

      if (!roomId || (!content && !raw.mediaUrl && !raw.poll)) {
        return res.status(400).json({ ok: false, message: 'Message content or media is required.' });
      }

      const nowMs = Number(raw.createdAtMs) || Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const syncedIso = new Date().toISOString();

      const msg: OfflineConnectMessage = {
        id: docId,
        clientMsgId,
        roomId,
        roomName: raw.roomName ? String(raw.roomName).slice(0, 100) : undefined,
        senderId,
        senderName,
        recipientId: raw.recipientId ? sanitizeId(raw.recipientId, 80) : undefined,
        content,
        msgType,
        mediaUrl: raw.mediaUrl ? String(raw.mediaUrl).slice(0, 500) : null,
        fileName: raw.fileName ? String(raw.fileName).slice(0, 140) : null,
        fileSizeBytes: typeof raw.fileSizeBytes === 'number' ? raw.fileSizeBytes : null,
        mimeType: raw.mimeType ? String(raw.mimeType).slice(0, 80) : null,
        voiceDuration: typeof raw.voiceDuration === 'number' ? raw.voiceDuration : undefined,
        poll: raw.poll || null,
        replyTo: raw.replyTo || null,
        forwardedFrom: raw.forwardedFrom ? String(raw.forwardedFrom).slice(0, 80) : null,
        reactions: raw.reactions || {},
        savedOffline: Boolean(raw.savedOffline),
        downloadedOffline: Boolean(raw.downloadedOffline),
        transportChannel: (raw.transportChannel || 'LOW_DATA_API') as OfflineTransportChannel,
        queueStatus: 'SYNCED',
        mode: raw.mode === 'OFFLINE' ? 'OFFLINE' : 'NORMAL',
        createdAtMs: nowMs,
        createdAtIso: raw.createdAtIso || nowIso,
        syncedAtIso: syncedIso,
      };

      const db = getServerDb();
      const msgRef = db.collection('offline_connect_messages').doc(docId);
      const existing = await msgRef.get();
      if (docExists(existing)) {
        // Idempotent deduplication — no duplicate messages on retry/sync
        return res.json({ ok: true, deduplicated: true, message: existing.data() });
      }

      await msgRef.set(msg);
      broadcastOfflineEvent('message', msg);

      return res.json({ ok: true, deduplicated: false, message: msg });
    } catch (err: any) {
      console.error('[Offline Send Message Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'Failed to send message.' });
    }
  });

  app.post('/api/offline-connect/messages/sync', async (req: express.Request, res: express.Response) => {
    try {
      const queued = Array.isArray(req.body?.messages) ? req.body.messages.slice(0, 100) : [];
      if (queued.length === 0) {
        return res.json({ ok: true, syncedCount: 0, deduplicatedCount: 0, syncedIds: [] });
      }

      const db = getServerDb();
      const syncedIds: string[] = [];
      const syncedMessages: OfflineConnectMessage[] = [];
      let deduplicatedCount = 0;

      for (const raw of queued) {
        const clientMsgId = sanitizeId(raw?.clientMsgId || raw?.id || '', 72);
        if (!clientMsgId) continue;
        const docId = sanitizeId(`msg_${clientMsgId}`, 90);
        const msgRef = db.collection('offline_connect_messages').doc(docId);
        const existing = await msgRef.get();

        if (docExists(existing)) {
          deduplicatedCount += 1;
          syncedIds.push(clientMsgId);
          syncedMessages.push(existing.data() as OfflineConnectMessage);
          continue;
        }

        const nowMs = Number(raw.createdAtMs) || Date.now();
        const msg: OfflineConnectMessage = {
          id: docId,
          clientMsgId,
          roomId: sanitizeId(raw.roomId || 'efado_hub_global_lounge', 80),
          roomName: raw.roomName ? String(raw.roomName).slice(0, 100) : undefined,
          senderId: sanitizeId(raw.senderId || 'efado_member', 80),
          senderName: String(raw.senderName || 'EFADO Member').trim().slice(0, 80),
          recipientId: raw.recipientId ? sanitizeId(raw.recipientId, 80) : undefined,
          content: String(raw.content || '').slice(0, 4000),
          msgType: (raw.msgType || 'text') as OfflineConnectMessage['msgType'],
          mediaUrl: raw.mediaUrl ? String(raw.mediaUrl).slice(0, 500) : null,
          fileName: raw.fileName ? String(raw.fileName).slice(0, 140) : null,
          fileSizeBytes: typeof raw.fileSizeBytes === 'number' ? raw.fileSizeBytes : null,
          mimeType: raw.mimeType ? String(raw.mimeType).slice(0, 80) : null,
          voiceDuration: typeof raw.voiceDuration === 'number' ? raw.voiceDuration : undefined,
          poll: raw.poll || null,
          replyTo: raw.replyTo || null,
          forwardedFrom: raw.forwardedFrom ? String(raw.forwardedFrom).slice(0, 80) : null,
          reactions: raw.reactions || {},
          savedOffline: Boolean(raw.savedOffline),
          downloadedOffline: Boolean(raw.downloadedOffline),
          transportChannel: (raw.transportChannel || 'MESH_RELAY') as OfflineTransportChannel,
          queueStatus: 'SYNCED',
          mode: raw.mode === 'OFFLINE' ? 'OFFLINE' : 'NORMAL',
          createdAtMs: nowMs,
          createdAtIso: raw.createdAtIso || new Date(nowMs).toISOString(),
          syncedAtIso: new Date().toISOString(),
        };

        await msgRef.set(msg);
        broadcastOfflineEvent('message', msg);
        syncedIds.push(clientMsgId);
        syncedMessages.push(msg);
      }

      return res.json({
        ok: true,
        syncedCount: syncedMessages.length - deduplicatedCount,
        deduplicatedCount,
        syncedIds,
        messages: syncedMessages,
      });
    } catch (err: any) {
      console.error('[Offline Queue Sync Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'Queue sync failed.' });
    }
  });

  app.post('/api/offline-connect/messages/react', async (req: express.Request, res: express.Response) => {
    try {
      const msgId = sanitizeId(req.body?.messageId || '', 90);
      const emoji = String(req.body?.emoji || '').trim().slice(0, 12);
      const userId = sanitizeId(req.body?.userId || '', 80);
      const pollOptionIdx = typeof req.body?.pollOptionIdx === 'number' ? req.body.pollOptionIdx : -1;

      if (!msgId || !userId) {
        return res.status(400).json({ ok: false, message: 'messageId and userId required.' });
      }

      const db = getServerDb();
      const msgRef = db.collection('offline_connect_messages').doc(msgId);
      const snap = await msgRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'Message not found.' });
      }

      const data = snap.data() as OfflineConnectMessage;
      const patch: Partial<OfflineConnectMessage> = {};

      if (emoji) {
        const reactions = { ...(data.reactions || {}) };
        const arr = Array.isArray(reactions[emoji]) ? [...reactions[emoji]] : [];
        if (arr.includes(userId)) {
          reactions[emoji] = arr.filter((u) => u !== userId);
        } else {
          reactions[emoji] = [...arr, userId];
        }
        patch.reactions = reactions;
      }

      if (pollOptionIdx >= 0 && data.poll?.options?.[pollOptionIdx]) {
        const options = data.poll.options.map((opt, idx) => {
          const filtered = (opt.votes || []).filter((u) => u !== userId);
          return idx === pollOptionIdx ? { ...opt, votes: [...filtered, userId] } : { ...opt, votes: filtered };
        });
        patch.poll = { ...data.poll, options };
      }

      await msgRef.update(patch);
      const updated = { ...data, ...patch };
      broadcastOfflineEvent('message_update', updated);
      return res.json({ ok: true, message: updated });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Update failed.' });
    }
  });

  // =========================================================================
  // 9. Real-Time SSE Stream + Statuses + SMS Fallback + Media Vault
  // =========================================================================
  app.get('/api/offline-connect/stream', (req: express.Request, res: express.Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const clientId = `sse_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    sseClients.set(clientId, {
      id: clientId,
      res,
      roomId: req.query?.roomId ? String(req.query.roomId) : undefined,
      peerId: req.query?.peerId ? String(req.query.peerId) : undefined,
    });

    res.write(`event: connected\ndata: ${JSON.stringify({ clientId, timestamp: Date.now() })}\n\n`);
    const heartbeat = setInterval(() => {
      try {
        res.write(`: ping\n\n`);
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(clientId);
      }
    }, 20_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(clientId);
    });
  });

  app.get('/api/offline-connect/statuses', async (_req: express.Request, res: express.Response) => {
    try {
      const db = getServerDb();
      const snap = await db.collection('offline_connect_statuses').limit(80).get();
      const nowMs = Date.now();
      const statuses = (snap.docs || [])
        .map((d: any) => d.data())
        .filter((s: any) => !s.expiresAtMs || Number(s.expiresAtMs) > nowMs)
        .sort((a: any, b: any) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
      return res.json({ ok: true, statuses });
    } catch (err: any) {
      return res.status(500).json({ ok: false, statuses: [], message: err?.message });
    }
  });

  app.post('/api/offline-connect/statuses', async (req: express.Request, res: express.Response) => {
    try {
      const id = sanitizeId(req.body?.id || `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 64);
      const userId = sanitizeId(req.body?.userId || 'efado_member', 80);
      const ownerName = String(req.body?.ownerName || 'EFADO Member').trim().slice(0, 80);
      const caption = String(req.body?.caption || '').trim().slice(0, 600);
      const kind = String(req.body?.kind || 'text');
      const mediaUrl = req.body?.mediaUrl ? String(req.body.mediaUrl).slice(0, 500) : null;
      const nowMs = Date.now();

      if (!caption && !mediaUrl) {
        return res.status(400).json({ ok: false, message: 'Status text or media required.' });
      }

      const statusDoc = {
        id,
        userId,
        ownerName,
        caption: caption || 'Offline Connect Story',
        kind,
        mediaUrl,
        createdAtMs: nowMs,
        createdAtIso: new Date(nowMs).toISOString(),
        expiresAtMs: nowMs + 24 * 60 * 60 * 1000,
      };
      const db = getServerDb();
      await db.collection('offline_connect_statuses').doc(id).set(statusDoc);
      broadcastOfflineEvent('status', statusDoc);
      return res.json({ ok: true, status: statusDoc });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Could not post status.' });
    }
  });

  app.post('/api/offline-connect/sms-fallback/dispatch', async (req: express.Request, res: express.Response) => {
    try {
      const toPhone = String(req.body?.phone || '').trim().slice(0, 40);
      const roomId = sanitizeId(req.body?.roomId || 'general', 60);
      const senderName = String(req.body?.senderName || 'EFADO User').trim().slice(0, 40);
      const messageText = String(req.body?.text || '').trim().slice(0, 320);

      if (!messageText) {
        return res.status(400).json({ ok: false, message: 'Message text required for SMS/Satellite packet.' });
      }

      const compactPacket = `EFD1|${roomId}|${senderName}|${messageText}`;
      const smsSent = toPhone ? await sendOfflineSmsNotification(toPhone, compactPacket) : false;
      const cleanTel = toPhone.replace(/[^\d+]/g, '');
      const smsUri = cleanTel
        ? `sms:${cleanTel}?body=${encodeURIComponent(compactPacket)}`
        : `sms:?body=${encodeURIComponent(compactPacket)}`;

      return res.json({
        ok: true,
        compactPacket,
        smsUri,
        gatewayDispatched: smsSent,
        bytes: Buffer.byteLength(compactPacket, 'utf8'),
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'SMS fallback packaging failed.' });
    }
  });

  app.post('/api/offline-connect/media/upload', async (req: express.Request, res: express.Response) => {
    try {
      const dataUrl = String(req.body?.dataUrl || '');
      const fileName = String(req.body?.fileName || 'efado_media.bin').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
      if (!dataUrl.startsWith('data:') || !dataUrl.includes(';base64,')) {
        return res.status(400).json({ ok: false, message: 'Valid base64 dataUrl required.' });
      }

      const [header, b64] = dataUrl.split(';base64,');
      const mimeType = header.replace('data:', '') || 'application/octet-stream';
      const buf = Buffer.from(b64, 'base64');
      if (buf.length > 25 * 1024 * 1024) {
        return res.status(413).json({ ok: false, message: 'File exceeds 25MB Offline Media Vault limit.' });
      }

      const mediaId = `med_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
      const metaPath = path.join(OFFLINE_MEDIA_DIR, `${mediaId}.json`);
      const binPath = path.join(OFFLINE_MEDIA_DIR, `${mediaId}.bin`);
      fs.writeFileSync(binPath, buf);
      fs.writeFileSync(
        metaPath,
        JSON.stringify({ mediaId, fileName, mimeType, sizeBytes: buf.length, createdAtIso: new Date().toISOString() })
      );

      return res.json({
        ok: true,
        mediaId,
        mediaUrl: `/api/offline-connect/media/${mediaId}`,
        fileName,
        mimeType,
        sizeBytes: buf.length,
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Media upload failed.' });
    }
  });

  app.get('/api/offline-connect/media/:mediaId', (req: express.Request, res: express.Response) => {
    try {
      const mediaId = sanitizeId(req.params?.mediaId || '', 64);
      const metaPath = path.join(OFFLINE_MEDIA_DIR, `${mediaId}.json`);
      const binPath = path.join(OFFLINE_MEDIA_DIR, `${mediaId}.bin`);
      if (!fs.existsSync(metaPath) || !fs.existsSync(binPath)) {
        return res.status(404).json({ ok: false, message: 'Media asset not found.' });
      }
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      res.setHeader('Content-Type', meta.mimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `inline; filename="${meta.fileName || mediaId}"`);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.sendFile(binPath);
    } catch {
      return res.status(404).json({ ok: false, message: 'Media asset unavailable.' });
    }
  });

  // =========================================================================
  // 10. ADMIN: Offline Connect Mode PINs (Isolated from Exam PINs)
  // =========================================================================
  app.get('/api/offline-connect/admin/overview', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, false);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const db = getServerDb();
      let pins: OfflinePinRecord[] = [];
      let orders: OfflineOrderRecord[] = [];
      let needsClientFirestoreSync = false;

      try {
        const [pinsSnap, ordersSnap] = await Promise.all([
          db.collection('offline_connect_pins').get(),
          db.collection('offline_connect_orders').get(),
        ]);
        pins = (pinsSnap.docs || [])
          .map((d: any) => d.data() as OfflinePinRecord)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        orders = (ordersSnap.docs || [])
          .map((d: any) => d.data() as OfflineOrderRecord)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          needsClientFirestoreSync = true;
        } else {
          console.warn('[Offline Admin Overview Notice]', fsErr?.message || fsErr);
        }
      }

      return res.json({
        ok: true,
        needsClientFirestoreSync,
        plans: OFFLINE_CONNECT_PLANS,
        pins,
        orders,
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Could not load Offline PIN overview.' });
    }
  });

  app.post('/api/offline-connect/admin/generate-bulk', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const plan = findOfflinePlanById(String(req.body?.planId || '') as OfflinePlanId);
      const quantity = Math.floor(Number(req.body?.quantity || 0));
      if (!plan) {
        return res.status(400).json({ ok: false, message: 'Select a valid Offline Connect plan.' });
      }
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 200) {
        return res.status(400).json({ ok: false, message: 'Quantity must be between 1 and 200.' });
      }

      const db = getServerDb();
      const idToken = extractBearerToken(req);
      let canWriteAsAuthedAdmin = false;
      if (!hasAdminServiceAccount() && idToken) {
        const caller = await verifyBearerUser(req).catch(() => null);
        if (caller && isJambPinAdmin({ email: caller.email })) {
          canWriteAsAuthedAdmin = true;
        }
      }

      const nowIso = new Date().toISOString();
      const generatedPins: OfflinePinRecord[] = [];
      const seen = new Set<string>();

      while (generatedPins.length < quantity) {
        const candidate = generateSecureOfflinePin();
        if (seen.has(candidate)) continue;
        seen.add(candidate);
        generatedPins.push({
          pin: candidate,
          planId: plan.id,
          planLabel: plan.durationLabel,
          planBadge: plan.badge,
          priceNgn: plan.priceNgn,
          durationDays: plan.durationDays,
          status: 'UNUSED',
          source: 'ADMIN',
          buyerName: null,
          buyerPhone: null,
          buyerPhoneMasked: null,
          buyerEmail: null,
          activatedByName: null,
          activatedByPhone: null,
          activatedByPhoneMasked: null,
          activatedByEmail: null,
          deviceId: null,
          orderReference: null,
          startDate: nowIso,
          activatedAt: null,
          expiresAt: null,
          createdAt: nowIso,
          createdByEmail: session.email,
        });
      }

      let needsClientFirestoreSync = false;
      try {
        if (canWriteAsAuthedAdmin && idToken) {
          for (const rec of generatedPins) {
            await authedDocCreate(`offline_connect_pins/${rec.pin}`, rec, idToken);
          }
        } else {
          for (const rec of generatedPins) {
            await db.collection('offline_connect_pins').doc(rec.pin).set(rec);
          }
        }
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          needsClientFirestoreSync = true;
        } else {
          throw fsErr;
        }
      }

      return res.json({
        ok: true,
        quantity: generatedPins.length,
        plan,
        pins: generatedPins,
        needsClientFirestoreSync,
        message: needsClientFirestoreSync
          ? 'Generated PINs ready. Client Admin Google sync required to commit.'
          : `Generated ${generatedPins.length} ${plan.badge} Offline Connect PINs as UNUSED.`,
      });
    } catch (err: any) {
      console.error('[Offline Admin Bulk Generate Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: err?.message || 'Bulk PIN generation failed.' });
    }
  });

  app.post('/api/offline-connect/admin/toggle-status', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const pin = normalizeOfflinePin(String(req.body?.pin || ''));
      const action = String(req.body?.action || '').toUpperCase();
      if (!OFFLINE_PIN_REGEX.test(pin)) {
        return res.status(400).json({ ok: false, message: 'Invalid Offline PIN.' });
      }
      if (action !== 'DEACTIVATE' && action !== 'REACTIVATE') {
        return res.status(400).json({ ok: false, message: 'Invalid action.' });
      }

      const db = getServerDb();
      const idToken = extractBearerToken(req);
      let needsClientFirestoreSync = false;

      const pinRef = db.collection('offline_connect_pins').doc(pin);
      const snap = await pinRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'PIN not found.' });
      }
      const current = snap.data() as OfflinePinRecord;
      const nowIso = new Date().toISOString();
      const patch =
        action === 'DEACTIVATE'
          ? { status: 'BLOCKED', blockedAt: nowIso, blockedReason: `Deactivated by ${session.email}` }
          : {
              status: current.activatedAt || current.deviceId ? 'USED' : 'UNUSED',
              blockedAt: null,
              blockedReason: null,
            };

      try {
        if (!hasAdminServiceAccount() && idToken) {
          await authedDocPatch(`offline_connect_pins/${pin}`, patch, idToken);
        } else {
          await pinRef.update(patch);
        }
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          needsClientFirestoreSync = true;
        } else {
          throw fsErr;
        }
      }

      return res.json({
        ok: true,
        pin,
        patch,
        needsClientFirestoreSync,
        message:
          action === 'DEACTIVATE'
            ? `PIN ${pin} deactivated immediately.`
            : `PIN ${pin} reactivated.`,
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Status update failed.' });
    }
  });
}
