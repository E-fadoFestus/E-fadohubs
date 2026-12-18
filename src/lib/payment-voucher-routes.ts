import type express from 'express';
import crypto from 'crypto';
import { getServerDb, getServerTimestamp } from './server-firestore.js';
import {
  acquireInFlightLock,
  checkRateLimit,
  maskPhoneNumber,
  releaseInFlightLock,
  verifyBearerUser,
} from './wallet-security.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';
import { sendAutoPinNotifications } from './auto-pin-delivery.js';
import {
  connectEducationUserToNexusChat,
  normalizeNexusPhoneKey,
  sendPinToNexusChat,
} from './nexus-edu-connect-routes.js';
import { toCanonicalCbtSector } from './cbt-sector-pin-helper.js';
import { centralPaymentAndAccessEngine } from './central-payment-engine.js';
import {
  allocateSectorPinInTx,
  findAdminPoolCandidateIds,
  type CanonicalPoolSector,
} from './admin-pin-pool.js';
import {
  ADMIN_PIN_SECTORS,
  buildCrossSectorPinErrorMessage,
  type CanonicalAdminSectorCode,
} from '../constants/cbtSectorPinConfig.js';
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
  BANK_TRANSFER_DETAILS,
  EXAM_PAYMENT_LABELS,
  EXAM_VOUCHER_SHORT_CODE,
  PENDING_PAYMENT_ID_REGEX,
  VOUCHER_ALPHABET,
  VOUCHER_CODE_REGEX,
  buildVoucherAnalytics,
  extractExamFromVoucherCode,
  extractSectorFromVoucherCode,
  generateBatchRecordId,
  generatePendingPaymentId,
  normalizeVoucherCode,
  type ExamPaymentType,
  type PendingPaymentRecord,
  type PinGenerationBatchRecord,
  type VoucherRecord,
} from '../constants/paymentVoucherConfig.js';

function getClientIp(req: express.Request): string {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
}

function docExists(snap: any): boolean {
  if (!snap) return false;
  return typeof snap.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap.exists);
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
    msg.includes('missing or insufficient permissions')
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

function normalizeExamType(raw: unknown): ExamPaymentType | null {
  const upper = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (upper === 'WAEC') return 'WAEC';
  if (upper === 'NECO') return 'NECO';
  if (upper === 'JAMB') return 'JAMB';
  if (upper === 'POST_UTME' || upper === 'POSTUTME' || upper === 'PUTM') return 'POST_UTME';
  if (upper === 'JOB' || upper === 'JOB_INTERVIEW' || upper === 'JOB_CBT' || upper === 'JOBINTERVIEW' || upper === 'JOBCBT') {
    return 'JOB';
  }
  return null;
}

function getExamCollectionConfig(
  exam: ExamPaymentType,
  postUtmeSubSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY'
): {
  pinsCollection: string;
  studentsCollection: string;
  settingsCollection: string;
  pinPrefix: string;
  alphabet: string;
} {
  switch (exam) {
    case 'WAEC':
      return {
        pinsCollection: 'waec_cbt_pins',
        studentsCollection: 'waec_cbt_pin_students',
        settingsCollection: 'waec_cbt_settings',
        pinPrefix: 'EFADO-WAEC',
        alphabet: WAEC_PIN_ALPHABET,
      };
    case 'NECO':
      return {
        pinsCollection: 'neco_cbt_pins',
        studentsCollection: 'neco_cbt_pin_students',
        settingsCollection: 'neco_cbt_settings',
        pinPrefix: 'EFADO-NECO',
        alphabet: NECO_PIN_ALPHABET,
      };
    case 'POST_UTME':
      return {
        pinsCollection: 'post_utme_cbt_pins',
        studentsCollection: 'post_utme_cbt_pin_students',
        settingsCollection: 'post_utme_cbt_settings',
        pinPrefix: postUtmeSubSector === 'POSTUTME_POLY' ? 'EFADO-PUTME-POLY' : 'EFADO-PUTME-UNI',
        alphabet: POST_UTME_PIN_ALPHABET,
      };
    case 'JOB':
      return {
        pinsCollection: 'job_cbt_pins',
        studentsCollection: 'job_cbt_pin_students',
        settingsCollection: 'job_cbt_settings',
        pinPrefix: 'EFADO-JOB INTERVIEW',
        alphabet: JOB_PIN_ALPHABET,
      };
    case 'JAMB':
    default:
      return {
        pinsCollection: 'jamb_cbt_pins',
        studentsCollection: 'jamb_cbt_pin_students',
        settingsCollection: 'jamb_cbt_settings',
        pinPrefix: 'EFADO-JAMB',
        alphabet: JAMB_PIN_ALPHABET,
      };
  }
}

function resolveCanonicalAdminSector(
  rawSector: unknown,
  rawSubSector?: unknown
): {
  sector: CanonicalAdminSectorCode;
  exam: ExamPaymentType;
  subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY';
  sectorLabel: string;
} | null {
  const combined = String(rawSector || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  const sub = String(rawSubSector || '').trim().toUpperCase().replace(/[\s-]+/g, '_');

  if (combined === 'POSTUTME_POLY' || combined === 'POST_UTME_POLY' || combined === 'POLYTECHNIC' || (combined.startsWith('POST') && sub === 'POSTUTME_POLY')) {
    return { sector: 'POSTUTME_POLY', exam: 'POST_UTME', subSector: 'POSTUTME_POLY', sectorLabel: 'Post-UTME Polytechnic' };
  }
  if (combined === 'POSTUTME_UNI' || combined === 'POST_UTME_UNI' || combined === 'POST_UTME' || combined === 'POSTUTME' || combined === 'PUTM') {
    return { sector: 'POSTUTME_UNI', exam: 'POST_UTME', subSector: 'POSTUTME_UNI', sectorLabel: 'Post-UTME University' };
  }
  if (combined === 'JAMB') {
    return { sector: 'JAMB', exam: 'JAMB', sectorLabel: 'JAMB' };
  }
  if (combined === 'WAEC') {
    return { sector: 'WAEC', exam: 'WAEC', sectorLabel: 'WAEC' };
  }
  if (combined === 'NECO') {
    return { sector: 'NECO', exam: 'NECO', sectorLabel: 'NECO' };
  }
  if (combined === 'JOB' || combined === 'JOB_INTERVIEW' || combined === 'JOB_CBT' || combined === 'EFADO_JOB_CBT_HUB') {
    return { sector: 'JOB', exam: 'JOB', sectorLabel: 'EFADO JOB CBT HUB' };
  }
  const byMeta = ADMIN_PIN_SECTORS.find((s) => s.id === rawSector || s.label.toUpperCase() === String(rawSector || '').trim().toUpperCase());
  if (byMeta) {
    return resolveCanonicalAdminSector(byMeta.id);
  }
  return null;
}

function generateFlutterwaveOrderReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `EFADO-FLW-${ts}-${rnd}`;
}

const FLUTTERWAVE_ORDER_REF_REGEX = /^EFADO-FLW-[A-Z0-9_-]{4,54}$/;

async function getConfiguredFlutterwaveKeys(db: any): Promise<{ publicKey: string; secretKey: string }> {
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

function generateExamPinCode(
  exam: ExamPaymentType,
  postUtmeSubSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY'
): string {
  const cfg = getExamCollectionConfig(exam, postUtmeSubSector);
  const bytes = crypto.randomBytes(8);
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += cfg.alphabet[bytes[i] % cfg.alphabet.length];
    seg2 += cfg.alphabet[bytes[i + 4] % cfg.alphabet.length];
  }
  return `${cfg.pinPrefix}-${seg1}-${seg2}`;
}

function generateVoucherCode(exam: ExamPaymentType): string {
  const shortTag = EXAM_VOUCHER_SHORT_CODE[exam];
  const bytes = crypto.randomBytes(8);
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i++) {
    seg1 += VOUCHER_ALPHABET[bytes[i] % VOUCHER_ALPHABET.length];
    seg2 += VOUCHER_ALPHABET[bytes[i + 4] % VOUCHER_ALPHABET.length];
  }
  return `E-FADO-${shortTag}-${seg1}-${seg2}`;
}

async function resolveAuthoritativeExamPackage(
  db: any,
  exam: ExamPaymentType,
  packageId: string
): Promise<{
  type: 'SINGLE' | 'CENTRE';
  id: string;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  maxStudents: number;
} | null> {
  const cfg = getExamCollectionConfig(exam);
  let rawPricing: any = null;
  try {
    const snap = await db.collection(cfg.settingsCollection).doc('pin_pricing').get();
    if (docExists(snap)) {
      rawPricing = snap.data();
    }
  } catch {
    // Fallback to defaults
  }

  if (exam === 'WAEC') {
    const pricing = mergeWaecPinPricing(rawPricing || DEFAULT_WAEC_PIN_PRICING);
    return findWaecPinPackageById(packageId, pricing);
  }
  if (exam === 'NECO') {
    const pricing = mergeNecoPinPricing(rawPricing || DEFAULT_NECO_PIN_PRICING);
    return findNecoPinPackageById(packageId, pricing);
  }
  if (exam === 'POST_UTME') {
    const pricing = mergePostUtmePinPricing(rawPricing || DEFAULT_POST_UTME_PIN_PRICING);
    return findPostUtmePinPackageById(packageId, pricing);
  }
  if (exam === 'JOB') {
    const pricing = mergeJobPinPricing(rawPricing || DEFAULT_JOB_PIN_PRICING);
    return findJobPinPackageById(packageId, pricing);
  }
  const pricing = mergeJambPinPricing(rawPricing || DEFAULT_PIN_PRICING);
  return findPinPackageById(packageId, pricing);
}

async function deliverPinToNexusAndEmail(
  db: any,
  payment: PendingPaymentRecord,
  pin: string
): Promise<{ nexusDelivered: boolean; emailDelivered: boolean }> {
  let nexusDelivered = false;
  let emailDelivered = false;
  const nowIso = new Date().toISOString();
  const examLabel = EXAM_PAYMENT_LABELS[payment.exam];
  const title = `${examLabel} PIN Approved: ${pin}`;
  const body = `Hello ${payment.studentName}, your bank transfer of ₦${payment.amountNgn.toLocaleString()} (${payment.packageLabel}) has been approved! Your official ${examLabel} PIN is: ${pin}. Open the ${examLabel} page and tap ACTIVATE PIN to start immediately.`;

  // 1. EFADO Nexus Connect notification & chat/alert delivery
  try {
    await db.collection('efado_notifications').add({
      id: `notif_pin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: payment.studentUid || `phone:${normalizeNigerianPhoneDigits(payment.studentPhone)}`,
      type: 'EXAM_PIN_APPROVED',
      title,
      message: body,
      pinCode: pin,
      exam: payment.exam,
      paymentId: payment.id,
      isRead: false,
      link: '/nexus',
      createdAt: nowIso,
    });
    nexusDelivered = true;
  } catch {
    // Non-fatal
  }

  if (payment.studentUid) {
    try {
      await db.collection('gist_chat_messages').add({
        senderId: 'efado_admin_ceo',
        senderName: 'EFADO Admissions & PIN Desk',
        receiverId: payment.studentUid,
        recipientId: payment.studentUid,
        groupId: 'post_utme_nexus_connect',
        content: `[PIN DELIVERY • ${examLabel}] ${payment.studentName}: Your PIN ${pin} is active and ready. Do not share publicly.`,
        type: 'text',
        createdAt: getServerTimestamp(),
        createdAtIso: nowIso,
      });
      nexusDelivered = true;
    } catch {
      // Non-fatal
    }
  }

  if (payment.studentPhone && !payment.studentPhone.includes('*') && normalizeNexusPhoneKey(payment.studentPhone)) {
    try {
      await sendPinToNexusChat(db, {
        phone: payment.studentPhone,
        email: payment.studentEmail || '',
        name: payment.studentName,
        sector: payment.exam,
        pin,
        uid: payment.studentUid || null,
        source: 'BANK_TRANSFER_APPROVAL',
      });
      nexusDelivered = true;
    } catch {
      // Non-fatal
    }
  }

  // 2. Deliver to EFADO in-app mailbox if student has an email_accounts record
  if (payment.studentUid || payment.studentEmail) {
    try {
      let accDocs: any[] = [];
      if (payment.studentUid) {
        const snap = await db
          .collection('email_accounts')
          .where('userId', '==', payment.studentUid)
          .limit(3)
          .get();
        accDocs = snap.docs || [];
      }
      if (accDocs.length === 0 && payment.studentEmail) {
        const snap = await db
          .collection('email_accounts')
          .where('emailAddress', '==', payment.studentEmail.toLowerCase())
          .limit(3)
          .get();
        accDocs = snap.docs || [];
      }
      for (const accDoc of accDocs) {
        await db.collection('email_messages').add({
          accountId: accDoc.id,
          sender: BANK_TRANSFER_DETAILS.proofEmail,
          recipients: [accDoc.data()?.emailAddress || payment.studentEmail || 'student@e-fado.com'],
          subject: title,
          content: body,
          folder: 'inbox',
          isRead: false,
          hasAttachments: false,
          timestamp: getServerTimestamp(),
        });
        emailDelivered = true;
      }
    } catch {
      // Non-fatal
    }
  }

  // 3. Optional transactional external email if RESEND_API_KEY is configured
  const resendKey = String(process.env.RESEND_API_KEY || '').trim();
  if (resendKey && payment.studentEmail && payment.studentEmail.includes('@')) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'EFADO CBT <noreply@e-fado.com>',
          to: [payment.studentEmail],
          reply_to: BANK_TRANSFER_DETAILS.proofEmail,
          subject: title,
          text: body,
        }),
      });
      if (resp.ok) {
        emailDelivered = true;
      }
    } catch {
      // Non-fatal
    }
  }

  return { nexusDelivered, emailDelivered };
}

class VoucherRedeemError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function registerPaymentVoucherRoutes(app: express.Application): void {
  // =========================================================================
  // 1. STUDENT: Submit Bank Transfer ("I Have Paid") for WAEC / NECO / JAMB / Post-UTME
  // =========================================================================
  app.post('/api/exam-payments/bank-transfer/submit', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`exam_bt_submit_${ip}`, 15, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const exam = normalizeExamType(req.body?.exam);
      const packageId = String(req.body?.packageId || 'single_30d').trim().slice(0, 48);
      const studentName = String(req.body?.studentName || req.body?.name || '').trim().slice(0, 120);
      const studentPhone = String(req.body?.studentPhone || req.body?.phone || '').trim().slice(0, 40);
      const studentEmail = String(req.body?.studentEmail || req.body?.email || '').trim().toLowerCase().slice(0, 160);
      const proofNote = String(req.body?.proofNote || '').trim().slice(0, 400);
      const schoolId = String(req.body?.schoolId || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .slice(0, 40);
      const schoolName = String(req.body?.schoolName || '').trim().slice(0, 100);
      const resolvedSubSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined =
        exam === 'POST_UTME'
          ? String(req.body?.subSector || req.body?.sector || '').trim().toUpperCase().includes('POLY')
            ? 'POSTUTME_POLY'
            : 'POSTUTME_UNI'
          : undefined;

      if (!exam) {
        return res.status(400).json({ ok: false, message: 'Please select a valid exam.' });
      }
      if (!studentName || studentName.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your Full Name.' });
      }
      const digits = normalizeNigerianPhoneDigits(studentPhone);
      if (!digits || digits.length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid Phone Number.' });
      }

      const verifiedUser = await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();

      // Always verify price from authoritative exam settings (never trust client price)
      const pkg = await resolveAuthoritativeExamPackage(db, exam, packageId);
      if (!pkg) {
        return res.status(400).json({ ok: false, message: 'Selected PIN plan is invalid.' });
      }

      const paymentId = generatePendingPaymentId();
      const nowIso = new Date().toISOString();
      const record: PendingPaymentRecord = {
        id: paymentId,
        exam,
        ...(resolvedSubSector ? { subSector: resolvedSubSector } : {}),
        packageId: pkg.id,
        packageType: pkg.type,
        packageLabel: pkg.durationLabel,
        amountNgn: pkg.priceNgn,
        durationDays: pkg.durationDays,
        maxStudents: pkg.maxStudents,
        studentName,
        studentPhone,
        studentPhoneMasked: maskPhoneNumber(studentPhone),
        studentEmail: studentEmail || '',
        studentUid: verifiedUser?.uid || null,
        proofNote:
          proofNote || `Bank transfer to ${BANK_TRANSFER_DETAILS.bankName} ${BANK_TRANSFER_DETAILS.accountNumber}`,
        transferReference: paymentId,
        status: 'PENDING',
        issuedPin: null,
        reviewedByEmail: null,
        reviewedAt: null,
        rejectionReason: null,
        nexusDelivered: false,
        emailDelivered: false,
        createdAt: nowIso,
        updatedAt: nowIso,
        ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
      };

      await db.collection('pending_payments').doc(paymentId).set(record);

      if (normalizeNexusPhoneKey(studentPhone)) {
        await connectEducationUserToNexusChat(db, {
          phone: studentPhone,
          email: studentEmail,
          name: studentName,
          sector: exam,
          uid: verifiedUser?.uid || null,
          source: 'BANK_TRANSFER_SUBMIT',
        }).catch(() => {});
      }

      return res.json({
        ok: true,
        payment: record,
        message: 'Transfer logged! Send your proof via EFADO Nexus Connect or efado228@gmail.com for fast PIN approval.',
      });
    } catch (err: any) {
      console.error('[Bank Transfer Submit Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not submit bank transfer confirmation right now. Please try again.',
      });
    }
  });

  // =========================================================================
  // 1B. STUDENT: Auto PIN Flutterwave Config, Prepare & Live Verify
  // =========================================================================
  app.get('/api/exam-payments/auto-pin/config', async (_req: express.Request, res: express.Response) => {
    try {
      const db = getServerDb();
      const { publicKey, secretKey } = await getConfiguredFlutterwaveKeys(db);
      return res.json({
        ok: true,
        flutterwave: {
          configured: Boolean(publicKey && secretKey),
          publicKey,
          mode: 'LIVE',
        },
      });
    } catch {
      return res.json({
        ok: true,
        flutterwave: { configured: false, publicKey: '', mode: 'LIVE' },
      });
    }
  });

  app.post('/api/exam-payments/auto-pin/flutterwave/prepare', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`flw_prepare_${ip}`, 25, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many requests. Try again in ${rate.retryAfterSec}s.` });
      }

      const canonical =
        resolveCanonicalAdminSector(req.body?.sector || req.body?.exam, req.body?.subSector) || null;
      if (!canonical) {
        return res.status(400).json({ ok: false, message: 'Please select a valid exam sector.' });
      }

      const packageId = String(req.body?.packageId || '').trim();
      const buyerName = String(req.body?.name || req.body?.studentName || '').trim().slice(0, 120);
      const phoneRaw = String(req.body?.phone || req.body?.studentPhone || '').trim().slice(0, 40);
      const emailRaw = String(req.body?.email || req.body?.studentEmail || '').trim().toLowerCase().slice(0, 160);
      const schoolId = String(req.body?.schoolId || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .slice(0, 40);
      const schoolName = String(req.body?.schoolName || '').trim().slice(0, 100);

      if (!buyerName || buyerName.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your Full Name.' });
      }
      const cleanDigits = normalizeNigerianPhoneDigits(phoneRaw);
      if (!cleanDigits || cleanDigits.length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid Phone Number.' });
      }

      const db = getServerDb();
      const pkg = await resolveAuthoritativeExamPackage(db, canonical.exam, packageId);
      if (!pkg) {
        return res.status(400).json({ ok: false, message: 'Selected PIN plan is invalid.' });
      }

      const { publicKey, secretKey } = await getConfiguredFlutterwaveKeys(db);
      if (!publicKey || !secretKey) {
        return res.status(503).json({
          ok: false,
          message: 'Flutterwave Live checkout is being configured. Use Paystack, Bank Transfer, or Store Voucher.',
        });
      }

      const reference = generateFlutterwaveOrderReference();
      const nowIso = new Date().toISOString();
      const customerEmail =
        emailRaw && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)
          ? emailRaw
          : `student.${cleanDigits}@buyer.e-fado.com`;

      const pendingOrder = {
        reference,
        provider: 'FLUTTERWAVE' as const,
        exam: canonical.exam,
        sector: canonical.sector,
        subSector: canonical.subSector || null,
        sectorLabel: canonical.sectorLabel,
        packageId: pkg.id,
        packageType: pkg.type,
        amountNgn: pkg.priceNgn,
        durationDays: pkg.durationDays,
        durationLabel: pkg.durationLabel,
        maxStudents: pkg.maxStudents,
        buyerName,
        buyerPhone: phoneRaw,
        buyerPhoneMasked: maskPhoneNumber(phoneRaw),
        buyerEmail: customerEmail,
        pin: null,
        status: 'PENDING' as const,
        paymentStatus: 'UNPAID' as const,
        smsDelivered: false,
        emailDelivered: false,
        createdAt: nowIso,
        updatedAt: nowIso,
        ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
      };

      await db.collection('auto_pin_orders').doc(reference).set(pendingOrder);

      return res.json({
        ok: true,
        reference,
        publicKey,
        currency: 'NGN',
        amountNgn: pkg.priceNgn,
        email: customerEmail,
        phone: phoneRaw,
        name: buyerName,
        sector: canonical.sector,
        sectorLabel: canonical.sectorLabel,
        package: pkg,
        meta: {
          purpose: 'efado_auto_pin',
          reference,
          sector: canonical.sector,
          exam: canonical.exam,
          subSector: canonical.subSector || null,
          packageId: pkg.id,
          expectedPriceNgn: pkg.priceNgn,
          buyerName,
          buyerPhone: phoneRaw,
          buyerEmail: customerEmail,
          ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
        },
      });
    } catch (err: any) {
      console.error('[Flutterwave Auto PIN Prepare Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not initialize Flutterwave checkout.' });
    }
  });

  app.post('/api/exam-payments/auto-pin/flutterwave/verify', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`flw_verify_${ip}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many requests. Try again in ${rate.retryAfterSec}s.` });
      }

      const reference = String(req.body?.reference || req.body?.tx_ref || '').trim().toUpperCase();
      const transactionId = String(req.body?.transactionId || req.body?.transaction_id || '').trim();
      if (!reference && !transactionId) {
        return res.status(400).json({
          ok: false,
          message: 'Payment not confirmed. If money was deducted, contact support with reference.',
        });
      }

      const verifiedUser = await verifyBearerUser(req).catch(() => null);
      const result = await centralPaymentAndAccessEngine({
        reference: reference || `FLW_TX_${transactionId}`,
        transactionId: transactionId || undefined,
        gateway: 'flutterwave',
        userId: verifiedUser?.uid || undefined,
      });

      if (!result.ok || !result.pin) {
        return res.status(result.transientError ? 502 : 402).json({
          ok: false,
          networkError: Boolean(result.transientError),
          message: result.message || 'Payment not confirmed. If money was deducted, contact support with reference.',
        });
      }

      const db = getServerDb();
      const orderSnap = await db.collection('auto_pin_orders').doc(result.reference).get().catch(() => null);
      const orderData = orderSnap && docExists(orderSnap) ? orderSnap.data() : {
        reference: result.reference,
        pin: result.pin,
        sector: result.sector || result.exam || 'JAMB',
        sectorLabel: result.exam || 'JAMB',
        status: 'SUCCESS',
        paymentStatus: 'PAID',
        amountNgn: result.amount,
      };

      return res.json({
        ok: true,
        status: 'SUCCESS',
        pin: result.pin,
        sector: orderData?.sector || result.sector || result.exam || 'JAMB',
        sectorLabel: orderData?.sectorLabel || result.exam || 'JAMB',
        durationLabel: orderData?.durationLabel || 'Practice PIN',
        smsDelivered: Boolean(result.smsDelivered),
        emailDelivered: Boolean(result.emailDelivered),
        order: orderData,
        message: result.message,
      });
    } catch (err: any) {
      console.error('[Flutterwave Auto PIN Verify Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        networkError: true,
        message: 'Checking payment... Please wait. Do not pay again.',
      });
    }
  });

  // =========================================================================
  // 2. STUDENT: Redeem Store Scratch-Card Voucher (E-FADO-<EXAM>-XXXX-XXXX)
  // =========================================================================
  app.post('/api/exam-payments/vouchers/redeem', async (req: express.Request, res: express.Response) => {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`exam_voucher_redeem_${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return res.status(429).json({
        ok: false,
        message: `Too many voucher attempts. Try again in ${rate.retryAfterSec}s.`,
      });
    }

    const exam = normalizeExamType(req.body?.exam);
    const voucherCode = normalizeVoucherCode(String(req.body?.voucherCode || req.body?.code || ''));
    const studentName = String(req.body?.name || req.body?.studentName || 'EFADO Student').trim().slice(0, 120) || 'EFADO Student';
    const phoneRaw = String(req.body?.phone || req.body?.studentPhone || '').trim().slice(0, 40) || '08000000000';
    const studentEmail = String(req.body?.email || req.body?.studentEmail || '').trim().toLowerCase().slice(0, 160);
    const deviceId = sanitizeDeviceId(req.body?.deviceId);
    const schoolId = String(req.body?.schoolId || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .slice(0, 40);
    const schoolName = String(req.body?.schoolName || '').trim().slice(0, 100);

    if (!exam || !VOUCHER_CODE_REGEX.test(voucherCode)) {
      return res.status(400).json({
        ok: false,
        message: 'This PIN is invalid or already used',
      });
    }

    const codeExam = extractExamFromVoucherCode(voucherCode);
    if (!codeExam) {
      return res.status(400).json({
        ok: false,
        message: 'This PIN is invalid or already used',
      });
    }
    if (codeExam !== exam) {
      return res.status(403).json({
        ok: false,
        message: buildCrossSectorPinErrorMessage(
          toCanonicalCbtSector(codeExam),
          toCanonicalCbtSector(exam)
        ),
      });
    }

    if (!deviceId || deviceId.length < 6) {
      return res.status(400).json({
        ok: false,
        message: 'Device identifier is required to unlock your exam.',
      });
    }

    const lockKey = `voucher_redeem_${voucherCode}`;
    if (!acquireInFlightLock(lockKey)) {
      return res.status(409).json({
        ok: false,
        message: 'Voucher verification in progress. Please wait a moment.',
      });
    }

    try {
      const db = getServerDb();
      const voucherSector = extractSectorFromVoucherCode(voucherCode);
      const requestedSubSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined =
        exam === 'POST_UTME'
          ? String(req.body?.subSector || '').trim().toUpperCase() === 'POSTUTME_POLY'
            ? 'POSTUTME_POLY'
            : String(req.body?.subSector || '').trim().toUpperCase() === 'POSTUTME_UNI'
              ? 'POSTUTME_UNI'
              : undefined
          : undefined;
      if (
        exam === 'POST_UTME' &&
        requestedSubSector &&
        voucherSector &&
        (voucherSector === 'POSTUTME_UNI' || voucherSector === 'POSTUTME_POLY') &&
        voucherSector !== requestedSubSector
      ) {
        return res.status(403).json({
          ok: false,
          message: buildCrossSectorPinErrorMessage(voucherSector, requestedSubSector),
        });
      }

      const effectivePostUtmeSubSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined =
        exam === 'POST_UTME'
          ? voucherSector === 'POSTUTME_POLY'
            ? 'POSTUTME_POLY'
            : voucherSector === 'POSTUTME_UNI'
              ? 'POSTUTME_UNI'
              : requestedSubSector || 'POSTUTME_UNI'
          : undefined;

      const examCfg = getExamCollectionConfig(exam, effectivePostUtmeSubSector);
      const voucherRef = db.collection('vouchers').doc(voucherCode);
      const maskedPhone = maskPhoneNumber(phoneRaw);
      const isSectorNativeVoucher = !voucherCode.startsWith('E-FADO-');

      // Step A (Atomic Transaction 1): Validate UNUSED voucher, mark USED, and ensure official exam PIN exists
      const stepA = await db.runTransaction(async (tx: any) => {
        const vSnap = await tx.get(voucherRef);
        if (!docExists(vSnap)) {
          throw new VoucherRedeemError(404, 'PIN not found');
        }

        const vData = vSnap.data() as VoucherRecord;
        if (!vData) {
          throw new VoucherRedeemError(403, 'PIN not found');
        }
        if (vData.exam && vData.exam !== exam) {
          throw new VoucherRedeemError(
            403,
            buildCrossSectorPinErrorMessage(
              toCanonicalCbtSector(vData.exam),
              toCanonicalCbtSector(exam)
            )
          );
        }
        if (
          exam === 'POST_UTME' &&
          requestedSubSector &&
          vData.subSector &&
          vData.subSector !== requestedSubSector
        ) {
          throw new VoucherRedeemError(
            403,
            buildCrossSectorPinErrorMessage(vData.subSector, requestedSubSector)
          );
        }
        if (vData.status === 'BLOCKED') {
          throw new VoucherRedeemError(403, 'This PIN has been blocked by Admin.');
        }
        if (vData.status !== 'UNUSED' && vData.status !== 'ACTIVE') {
          throw new VoucherRedeemError(403, 'PIN already used');
        }

        const finalSubSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined =
          exam === 'POST_UTME'
            ? (vData.subSector as 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined) || effectivePostUtmeSubSector
            : undefined;

        let generatedPin = isSectorNativeVoucher ? voucherCode : '';
        if (!generatedPin) {
          for (let attempt = 0; attempt < 8; attempt++) {
            const candidate = generateExamPinCode(exam, finalSubSector);
            const candidateSnap = await tx.get(db.collection(examCfg.pinsCollection).doc(candidate));
            if (!docExists(candidateSnap)) {
              generatedPin = candidate;
              break;
            }
          }
        }
        if (!generatedPin) {
          throw new Error('Could not allocate exam access PIN.');
        }

        const existingPinSnap = isSectorNativeVoucher
          ? await tx.get(db.collection(examCfg.pinsCollection).doc(generatedPin))
          : null;

        const nowIso = new Date().toISOString();
        const durationDays = Number(vData.durationDays || 30);
        const durationLabel =
          String(vData.durationLabel || '').trim() ||
          (durationDays === 1 ? '1 Day Practice' : `${durationDays} Days Practice`);
        const priceNgn = Number(vData.priceNgn || 1000);
        const expiresAtPreview = new Date(Date.now() + durationDays * 86_400_000).toISOString();

        // Mark voucher strictly single-use USED & bind issuedPin
        tx.update(voucherRef, {
          status: 'USED',
          usedAt: nowIso,
          usedByName: studentName,
          usedByPhone: phoneRaw,
          usedByPhoneMasked: maskedPhone,
          usedDeviceId: deviceId,
          issuedPin: generatedPin,
          expiresAt: expiresAtPreview,
        });

        if (!existingPinSnap || !docExists(existingPinSnap)) {
          const pinDoc = {
            pin: generatedPin,
            pinCode: generatedPin,
            sector: exam === 'POST_UTME' ? 'POSTUTME' : toCanonicalCbtSector(exam),
            ...(finalSubSector ? { subSector: finalSubSector } : {}),
            isUsed: false,
            type: 'SINGLE',
            priceNgn,
            durationDays,
            durationLabel,
            maxStudents: 1,
            usedCount: 0,
            status: 'SOLD',
            isSold: true,
            soldAt: nowIso,
            soldSource: 'VOUCHER',
            deviceId: null,
            activatedByName: null,
            activatedByPhoneMasked: null,
            activatedAt: null,
            expiresAt: null,
            createdAt: nowIso,
            createdByEmail: 'voucher@e-fado.com',
            source: 'VOUCHER',
            voucherType: 'STORE',
            paymentStatus: 'PAID',
            voucherCode,
            batchId: vData.batchId || null,
            batchName: vData.batchName || null,
            buyerName: studentName,
            buyerPhoneMasked: maskedPhone,
            buyerPhoneNormalized: normalizeNigerianPhoneDigits(phoneRaw) || null,
            ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
          };
          tx.set(db.collection(examCfg.pinsCollection).doc(generatedPin), pinDoc);
        }

        return {
          pin: generatedPin,
          durationDays,
          durationLabel,
          priceNgn,
          nowIso,
          subSector: finalSubSector,
        };
      });

      // Step B (Transaction 2): Immediately bind & activate the exam PIN for this device
      const nowMs = Date.now();
      const activatedAtIso = new Date(nowMs).toISOString();
      const expiresAtIso = new Date(nowMs + stepA.durationDays * 86_400_000).toISOString();
      const pinRef = db.collection(examCfg.pinsCollection).doc(stepA.pin);
      const studentDocId = `${stepA.pin}_${deviceId}`;
      const studentRef = db.collection(examCfg.studentsCollection).doc(studentDocId);

      try {
        await db.runTransaction(async (tx: any) => {
          const pSnap = await tx.get(pinRef);
          if (!docExists(pSnap)) return;
          const pData = pSnap.data();
          if (
            (pData.status !== 'UNUSED' && pData.status !== 'SOLD' && pData.status !== 'ACTIVE') ||
            pData.isUsed === true ||
            Number(pData.usedCount || 0) > 0
          ) {
            return;
          }

          tx.update(pinRef, {
            ...pData,
            pinCode: stepA.pin,
            sector: exam === 'POST_UTME' ? 'POSTUTME' : toCanonicalCbtSector(exam),
            ...(stepA.subSector ? { subSector: stepA.subSector } : {}),
            isUsed: true,
            status: 'ACTIVE',
            usedCount: 1,
            deviceId,
            activatedByName: studentName,
            activatedByPhoneMasked: maskedPhone,
            buyerName: studentName,
            buyerPhoneMasked: maskedPhone,
            buyerPhoneNormalized: normalizeNigerianPhoneDigits(phoneRaw) || null,
            activatedAt: activatedAtIso,
            expiresAt: expiresAtIso,
          });

          tx.set(studentRef, {
            id: studentDocId,
            pinCode: stepA.pin,
            pinType: 'SINGLE',
            studentName,
            studentPhoneMasked: maskedPhone,
            deviceId,
            slotNumber: 1,
            activatedAt: activatedAtIso,
            expiresAt: expiresAtIso,
          });
        });
      } catch (claimErr: any) {
        console.warn('[Voucher Auto-Activate Notice]', claimErr?.message || claimErr);
      }

      if (
        phoneRaw &&
        !phoneRaw.includes('*') &&
        phoneRaw !== '08000000000' &&
        normalizeNexusPhoneKey(phoneRaw)
      ) {
        await sendPinToNexusChat(db, {
          phone: phoneRaw,
          email: studentEmail,
          name: studentName,
          sector: exam,
          pin: stepA.pin,
          source: 'VOUCHER_REDEEM',
        }).catch(() => {});
      }

      return res.json({
        ok: true,
        voucherCode,
        exam,
        pin: stepA.pin,
        activation: {
          pin: stepA.pin,
          type: 'SINGLE' as const,
          ...(stepA.subSector ? { subSector: stepA.subSector } : {}),
          name: studentName,
          phone: maskedPhone,
          deviceId,
          durationDays: stepA.durationDays,
          durationLabel: stepA.durationLabel,
          activatedAt: activatedAtIso,
          expiresAt: expiresAtIso,
          verifiedOnlineAt: activatedAtIso,
          ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
        },
        message: 'Voucher accepted! Exam unlocked immediately.',
      });
    } catch (err: any) {
      if (err instanceof VoucherRedeemError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      if (isPermissionDeniedError(err)) {
        return res.status(503).json({
          ok: false,
          message: 'Voucher verification rules need deployment. Please contact EFADO Admin.',
        });
      }
      console.error('[Voucher Redeem Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not verify voucher right now. Please try again.',
      });
    } finally {
      releaseInFlightLock(lockKey);
    }
  });

  // =========================================================================
  // 3. BOSS ADMIN: List Pending Bank Transfer Payments
  // =========================================================================
  app.get('/api/exam-payments/admin/pending-payments', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, false);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const db = getServerDb();
      let payments: PendingPaymentRecord[] = [];
      let needsClientFirestoreSync = false;

      try {
        const snap = await db.collection('pending_payments').get();
        payments = (snap.docs || [])
          .map((d: any) => d.data() as PendingPaymentRecord)
          .sort((a: PendingPaymentRecord, b: PendingPaymentRecord) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          needsClientFirestoreSync = true;
        } else {
          console.warn('[Pending Payments Load Notice]', fsErr?.message || fsErr);
        }
      }

      return res.json({
        ok: true,
        needsClientFirestoreSync,
        payments,
      });
    } catch (err: any) {
      console.error('[Pending Payments Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load pending payments.' });
    }
  });

  // =========================================================================
  // 4. BOSS ADMIN: Approve Bank Transfer -> Generate Exam PIN & Deliver
  // =========================================================================
  app.post('/api/exam-payments/admin/pending-payments/approve', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    const paymentId = String(req.body?.paymentId || '').trim();
    if (!PENDING_PAYMENT_ID_REGEX.test(paymentId)) {
      return res.status(400).json({ ok: false, message: 'Invalid pending payment ID.' });
    }

    const lockKey = `approve_bt_${paymentId}`;
    if (!acquireInFlightLock(lockKey)) {
      return res.status(409).json({ ok: false, message: 'Approval already in progress.' });
    }

    try {
      const db = getServerDb();
      let payment: PendingPaymentRecord | null = null;
      try {
        const snap = await db.collection('pending_payments').doc(paymentId).get();
        if (docExists(snap)) {
          payment = snap.data() as PendingPaymentRecord;
        }
      } catch (fsErr: any) {
        if (!isPermissionDeniedError(fsErr)) throw fsErr;
        // Starter Tier fallback if client passed full payment snapshot from signed-in Google Admin
        if (req.body?.fallbackPayment && req.body.fallbackPayment.id === paymentId) {
          payment = req.body.fallbackPayment as PendingPaymentRecord;
        }
      }

      if (!payment) {
        return res.status(404).json({ ok: false, message: 'Pending payment record not found.' });
      }
      if (payment.status === 'APPROVED' && payment.issuedPin) {
        return res.json({ ok: true, payment, pin: payment.issuedPin, alreadyApproved: true });
      }
      if (payment.status === 'REJECTED') {
        return res.status(400).json({ ok: false, message: 'This payment was already rejected.' });
      }

      const approvedSubSector: 'POSTUTME_UNI' | 'POSTUTME_POLY' | undefined =
        payment.exam === 'POST_UTME'
          ? payment.subSector === 'POSTUTME_POLY'
            ? 'POSTUTME_POLY'
            : 'POSTUTME_UNI'
          : undefined;
      const examCfg = getExamCollectionConfig(payment.exam, approvedSubSector);
      const nowIso = new Date().toISOString();
      const batchId = generateBatchRecordId();
      const pinType = payment.packageType || 'SINGLE';
      const priceNgn = Number(payment.amountNgn || 1000);
      const durationDays = Number(payment.durationDays || 30);
      const durationLabel = payment.packageLabel || '30 Days Practice';
      const maxStudents = Number(payment.maxStudents || 1);
      const phoneMasked = payment.studentPhoneMasked || maskPhoneNumber(payment.studentPhone);
      const phoneNormalized = normalizeNigerianPhoneDigits(payment.studentPhone) || null;
      const sectorCanonical: CanonicalPoolSector =
        approvedSubSector === 'POSTUTME_POLY'
          ? 'POSTUTME_POLY'
          : approvedSubSector === 'POSTUTME_UNI'
            ? 'POSTUTME_UNI'
            : (toCanonicalCbtSector(payment.exam) as CanonicalPoolSector);

      const poolCandidateIds = await findAdminPoolCandidateIds(db, {
        pinsCollection: examCfg.pinsCollection,
        pinType,
        priceNgn,
        durationDays,
        maxStudents,
        subSector: approvedSubSector,
        schoolId: payment.schoolId || null,
      });

      const fallbackPin = generateExamPinCode(payment.exam, approvedSubSector);
      const fallbackPinDoc = {
        pin: fallbackPin,
        pinCode: fallbackPin,
        sector: payment.exam === 'POST_UTME' ? 'POSTUTME' : toCanonicalCbtSector(payment.exam),
        ...(approvedSubSector ? { subSector: approvedSubSector } : {}),
        isUsed: false,
        type: pinType,
        priceNgn,
        durationDays,
        durationLabel,
        maxStudents,
        usedCount: 0,
        status: 'SOLD',
        isSold: true,
        soldAt: nowIso,
        soldSource: 'BANK_TRANSFER',
        deviceId: null,
        activatedByName: null,
        activatedByPhoneMasked: null,
        activatedAt: null,
        expiresAt: null,
        createdAt: nowIso,
        createdByEmail: session.email,
        source: 'BANK_TRANSFER',
        paymentStatus: 'PAID',
        paystackReference: null,
        buyerName: payment.studentName,
        buyerPhoneMasked: phoneMasked,
        buyerPhoneNormalized: phoneNormalized,
        ...(payment.studentEmail ? { buyerEmail: payment.studentEmail } : {}),
        ...(payment.schoolId
          ? { schoolId: payment.schoolId, schoolName: payment.schoolName || payment.schoolId.toUpperCase() }
          : {}),
      };

      let issuedPin = fallbackPin;
      let preparedPinDoc: Record<string, any> = fallbackPinDoc;

      const buildBatchAndPayment = (pinCodeValue: string) => {
        const batchLog: PinGenerationBatchRecord = {
          id: batchId,
          kind: 'BANK_TRANSFER_APPROVAL',
          exam: payment!.exam,
          ...(approvedSubSector ? { sector: approvedSubSector } : {}),
          batchName: `TRANSFER-${payment!.id}`,
          agentName: 'Access Bank Transfer',
          quantity: 1,
          priceNgn,
          commissionPerPinNgn: 0,
          durationDays,
          durationLabel,
          sampleCode: pinCodeValue,
          createdAt: nowIso,
          createdByEmail: session.email,
        };

        const paymentOut: PendingPaymentRecord = {
          ...payment!,
          ...(approvedSubSector ? { subSector: approvedSubSector } : {}),
          status: 'APPROVED',
          issuedPin: pinCodeValue,
          reviewedByEmail: session.email,
          reviewedAt: nowIso,
          nexusDelivered: true,
          emailDelivered: Boolean(payment!.studentEmail),
          updatedAt: nowIso,
        };
        return { batchLog, paymentOut };
      };

      try {
        const txApprove = await db.runTransaction(async (tx: any) => {
          const allocated = await allocateSectorPinInTx(tx, db, poolCandidateIds, {
            pinsCollection: examCfg.pinsCollection,
            pinPrefix: examCfg.pinPrefix,
            alphabet: examCfg.alphabet,
            pinType,
            priceNgn,
            durationDays,
            durationLabel,
            maxStudents,
            sectorCanonical,
            examField: payment!.exam,
            subSector: approvedSubSector,
            schoolId: payment!.schoolId || null,
            schoolName: payment!.schoolName || null,
            soldSource: 'BANK_TRANSFER',
            paymentMethod: 'Bank Transfer',
            orderReference: paymentId,
            paystackReference: null,
            flutterwaveReference: null,
            userId: payment!.studentUid || null,
            buyerName: payment!.studentName,
            buyerPhoneMasked: phoneMasked,
            buyerPhoneNormalized: phoneNormalized,
            buyerEmail: payment!.studentEmail || session.email,
            nowIso,
          });
          const { batchLog, paymentOut } = buildBatchAndPayment(allocated.pin);
          tx.set(db.collection(examCfg.pinsCollection).doc(allocated.pin), allocated.pinDoc);
          tx.set(db.collection('pin_generation').doc(batchId), batchLog);
          tx.update(db.collection('pending_payments').doc(paymentId), {
            status: 'APPROVED',
            issuedPin: allocated.pin,
            reviewedByEmail: session.email,
            reviewedAt: nowIso,
            updatedAt: nowIso,
          });
          return { pin: allocated.pin, pinDoc: allocated.pinDoc, batchLog, paymentOut };
        });

        issuedPin = txApprove.pin;
        preparedPinDoc = txApprove.pinDoc;
        const delivery = await deliverPinToNexusAndEmail(db, txApprove.paymentOut, issuedPin);
        await db
          .collection('pending_payments')
          .doc(paymentId)
          .update({
            nexusDelivered: delivery.nexusDelivered,
            emailDelivered: delivery.emailDelivered,
          })
          .catch(() => {});

        return res.json({
          ok: true,
          pin: issuedPin,
          payment: {
            ...txApprove.paymentOut,
            nexusDelivered: delivery.nexusDelivered,
            emailDelivered: delivery.emailDelivered,
          },
        });
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          const { batchLog, paymentOut } = buildBatchAndPayment(issuedPin);
          return res.status(409).json({
            ok: false,
            code: 'NEEDS_CLIENT_ADMIN_SYNC',
            preparedApproval: {
              pinsCollection: examCfg.pinsCollection,
              pinDoc: preparedPinDoc,
              batchLog,
              updatedPayment: paymentOut,
            },
            message: 'Sync Google Admin session to approve transfer and issue PIN.',
          });
        }
        throw fsErr;
      }
    } catch (err: any) {
      console.error('[Approve Pending Payment Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not approve pending payment.' });
    } finally {
      releaseInFlightLock(lockKey);
    }
  });

  // =========================================================================
  // 5. BOSS ADMIN: Reject Pending Bank Transfer
  // =========================================================================
  app.post('/api/exam-payments/admin/pending-payments/reject', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    const paymentId = String(req.body?.paymentId || '').trim();
    const reason = String(req.body?.reason || 'Proof could not be verified').trim().slice(0, 240);
    if (!PENDING_PAYMENT_ID_REGEX.test(paymentId)) {
      return res.status(400).json({ ok: false, message: 'Invalid pending payment ID.' });
    }

    const nowIso = new Date().toISOString();
    try {
      const db = getServerDb();
      await db.collection('pending_payments').doc(paymentId).update({
        status: 'REJECTED',
        rejectionReason: reason,
        reviewedByEmail: session.email,
        reviewedAt: nowIso,
        updatedAt: nowIso,
      });
      return res.json({ ok: true, paymentId, status: 'REJECTED', rejectionReason: reason, reviewedAt: nowIso });
    } catch (fsErr: any) {
      if (isPermissionDeniedError(fsErr)) {
        return res.status(409).json({
          ok: false,
          code: 'NEEDS_CLIENT_ADMIN_SYNC',
          preparedRejection: {
            paymentId,
            status: 'REJECTED',
            rejectionReason: reason,
            reviewedByEmail: session.email,
            reviewedAt: nowIso,
            updatedAt: nowIso,
          },
        });
      }
      console.error('[Reject Pending Payment Error]', fsErr?.message || fsErr);
      return res.status(500).json({ ok: false, message: 'Could not reject pending payment.' });
    }
  });

  // =========================================================================
  // 6. BOSS ADMIN: Voucher Dashboard Overview (vouchers, batches, agent analytics)
  // =========================================================================
  app.get('/api/exam-payments/admin/vouchers', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, false);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const db = getServerDb();
      let vouchers: VoucherRecord[] = [];
      let batches: PinGenerationBatchRecord[] = [];
      let needsClientFirestoreSync = false;

      try {
        const [vSnap, bSnap] = await Promise.all([
          db.collection('vouchers').get(),
          db.collection('pin_generation').get(),
        ]);
        vouchers = (vSnap.docs || [])
          .map((d: any) => d.data() as VoucherRecord)
          .sort((a: VoucherRecord, b: VoucherRecord) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        batches = (bSnap.docs || [])
          .map((d: any) => d.data() as PinGenerationBatchRecord)
          .filter((b: PinGenerationBatchRecord) => b && b.kind === 'VOUCHER_BATCH')
          .sort(
            (a: PinGenerationBatchRecord, b: PinGenerationBatchRecord) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          needsClientFirestoreSync = true;
        } else {
          console.warn('[Load Vouchers Error]', fsErr?.message || fsErr);
        }
      }

      const analytics = buildVoucherAnalytics(vouchers);
      return res.json({
        ok: true,
        needsClientFirestoreSync,
        vouchers,
        batches,
        analytics,
      });
    } catch (err: any) {
      console.error('[Voucher Overview Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load voucher inventory.' });
    }
  });

  // =========================================================================
  // 7. BOSS ADMIN: Generate Store Scratch-Card Voucher Batch (All 6 Sectors)
  // =========================================================================
  app.post('/api/exam-payments/admin/vouchers/generate', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const canonical =
        resolveCanonicalAdminSector(req.body?.sector || req.body?.exam, req.body?.subSector) || null;
      if (!canonical) {
        return res.status(400).json({
          ok: false,
          message: 'Select Sector (JAMB / Post-UTME University / Post-UTME Polytechnic / WAEC / NECO / EFADO JOB CBT HUB).',
        });
      }

      const db = getServerDb();
      const packageId = String(req.body?.packageId || '').trim();
      const resolvedPkg = packageId ? await resolveAuthoritativeExamPackage(db, canonical.exam, packageId) : null;

      const quantity = Math.min(1000, Math.max(1, Math.floor(Number(req.body?.quantity) || 10)));
      const priceNgn = resolvedPkg
        ? resolvedPkg.priceNgn
        : Math.max(100, Math.min(1000000, Math.round(Number(req.body?.priceNgn) || 500)));
      const durationDays = resolvedPkg
        ? resolvedPkg.durationDays
        : Math.max(1, Math.min(3650, Math.round(Number(req.body?.durationDays) || 1)));
      const durationLabel = resolvedPkg
        ? resolvedPkg.durationLabel
        : String(req.body?.durationLabel || '').trim().slice(0, 120) ||
          (durationDays === 1 ? '500 Naira for 1 Day' : `${durationDays} Days Access`);

      const shortCodeMap: Record<CanonicalAdminSectorCode, string> = {
        JAMB: 'JAMB',
        POSTUTME_UNI: 'PUTME-UNI',
        POSTUTME_POLY: 'PUTME-POLY',
        WAEC: 'WAEC',
        NECO: 'NECO',
        JOB: 'JOB-HUB',
      };
      const batchNameRaw = String(req.body?.batchName || '').trim().toUpperCase().replace(/[^A-Z0-9._-]/g, '-');
      const batchName = (batchNameRaw || `${shortCodeMap[canonical.sector]}-STORE-${Date.now().toString().slice(-4)}`).slice(0, 64);
      const agentName = String(req.body?.storeName || req.body?.agentName || '').trim().slice(0, 120) || 'Direct Store / HQ';
      const commissionPerPinNgn = Math.max(
        0,
        Math.min(priceNgn, Math.round(Number(req.body?.commissionPerPinNgn) || 0))
      );

      const batchId = generateBatchRecordId();
      const nowIso = new Date().toISOString();
      const examCfg = getExamCollectionConfig(canonical.exam, canonical.subSector);
      const seen = new Set<string>();
      const preparedVouchers: VoucherRecord[] = [];
      const preparedSectorPins: Record<string, any>[] = [];

      while (preparedVouchers.length < quantity) {
        const code = generateExamPinCode(canonical.exam, canonical.subSector);
        if (seen.has(code)) continue;
        seen.add(code);

        preparedVouchers.push({
          code,
          exam: canonical.exam,
          sector: canonical.sector,
          ...(canonical.subSector ? { subSector: canonical.subSector } : {}),
          voucherType: 'STORE',
          priceNgn,
          durationDays,
          durationLabel,
          batchId,
          batchName,
          agentName,
          commissionPerPinNgn,
          status: 'UNUSED',
          createdAt: nowIso,
          createdByEmail: session.email,
          usedAt: null,
          usedByName: null,
          usedByPhone: null,
          usedByPhoneMasked: null,
          usedDeviceId: null,
          issuedPin: code,
          expiresAt: null,
          blockedAt: null,
          blockedReason: null,
        });

        preparedSectorPins.push({
          pin: code,
          pinCode: code,
          sector: toCanonicalCbtSector(canonical.exam),
          ...(canonical.subSector ? { subSector: canonical.subSector } : {}),
          isUsed: false,
          type: 'SINGLE',
          priceNgn,
          durationDays,
          durationLabel,
          maxStudents: 1,
          usedCount: 0,
          status: 'ACTIVE',
          deviceId: null,
          activatedByName: null,
          activatedByPhoneMasked: null,
          activatedAt: null,
          expiresAt: null,
          createdAt: nowIso,
          createdByEmail: session.email,
          source: 'VOUCHER',
          voucherType: 'STORE',
          voucherCode: code,
          batchId,
          batchName,
          paymentStatus: 'PAID',
          buyerName: null,
          buyerPhoneMasked: null,
          vendorName: agentName,
        });
      }

      const preparedBatch: PinGenerationBatchRecord = {
        id: batchId,
        kind: 'VOUCHER_BATCH',
        exam: canonical.exam,
        sector: canonical.sector,
        batchName,
        agentName,
        quantity,
        priceNgn,
        commissionPerPinNgn,
        durationDays,
        durationLabel,
        sampleCode: preparedVouchers[0]?.code || null,
        createdAt: nowIso,
        createdByEmail: session.email,
      };

      try {
        await db.collection('pin_generation').doc(batchId).set(preparedBatch);
        for (const v of preparedVouchers) {
          await db.collection('vouchers').doc(v.code).set(v);
        }
        for (const p of preparedSectorPins) {
          await db.collection(examCfg.pinsCollection).doc(p.pin).set(p);
        }
        return res.json({
          ok: true,
          batch: preparedBatch,
          vouchers: preparedVouchers,
          pinsCollection: examCfg.pinsCollection,
        });
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          return res.status(409).json({
            ok: false,
            code: 'NEEDS_CLIENT_ADMIN_SYNC',
            preparedBatch,
            preparedVouchers,
            preparedSectorPins,
            pinsCollection: examCfg.pinsCollection,
            message: 'Sync Google Admin session to save generated voucher batch.',
          });
        }
        throw fsErr;
      }
    } catch (err: any) {
      console.error('[Generate Vouchers Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Failed to generate voucher batch.' });
    }
  });

  // =========================================================================
  // 8. BOSS ADMIN: Deactivate / Block or Reactivate a Voucher PIN (Dual-Sync)
  // =========================================================================
  app.post('/api/exam-payments/admin/vouchers/toggle-block', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    const code = normalizeVoucherCode(String(req.body?.code || ''));
    const action = req.body?.action === 'UNBLOCK' ? 'UNBLOCK' : 'BLOCK';
    const reason = String(req.body?.reason || 'Deactivated by Admin').trim().slice(0, 240);

    if (!VOUCHER_CODE_REGEX.test(code)) {
      return res.status(400).json({ ok: false, message: 'Invalid voucher code format.' });
    }

    const inferredExam = extractExamFromVoucherCode(code);
    const fallbackCfg = getExamCollectionConfig(inferredExam || 'JAMB');
    const nowIso = new Date().toISOString();

    try {
      const db = getServerDb();
      const vRef = db.collection('vouchers').doc(code);
      const snap = await vRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'Voucher PIN not found.' });
      }
      const existing = snap.data() as VoucherRecord;
      const pinExam = normalizeExamType(existing.exam) || inferredExam || 'JAMB';
      const examCfg = getExamCollectionConfig(pinExam);
      const targetPinCode = String(existing.issuedPin || code).trim().toUpperCase();

      if (action === 'BLOCK') {
        await vRef.update({
          status: 'BLOCKED',
          blockedAt: nowIso,
          blockedReason: reason,
        });
        await db.collection(examCfg.pinsCollection).doc(targetPinCode).update({
          status: 'BLOCKED',
          blockedAt: nowIso,
          blockedReason: reason,
        }).catch(() => {});
        return res.json({ ok: true, code, status: 'BLOCKED', blockedAt: nowIso });
      }

      const restoreVoucherStatus = existing.usedAt ? 'USED' : 'UNUSED';
      await vRef.update({
        status: restoreVoucherStatus,
        blockedAt: null,
        blockedReason: null,
      });
      await db.collection(examCfg.pinsCollection).doc(targetPinCode).update({
        status: 'ACTIVE',
        blockedAt: null,
        blockedReason: null,
      }).catch(() => {});
      return res.json({ ok: true, code, status: restoreVoucherStatus, blockedAt: null });
    } catch (fsErr: any) {
      if (isPermissionDeniedError(fsErr)) {
        return res.status(409).json({
          ok: false,
          code: 'NEEDS_CLIENT_ADMIN_SYNC',
          preparedUpdate:
            action === 'BLOCK'
              ? {
                  code,
                  status: 'BLOCKED',
                  blockedAt: nowIso,
                  blockedReason: reason,
                  pinsCollection: fallbackCfg.pinsCollection,
                  pinStatus: 'BLOCKED',
                }
              : {
                  code,
                  status: 'UNUSED',
                  blockedAt: null,
                  blockedReason: null,
                  pinsCollection: fallbackCfg.pinsCollection,
                  pinStatus: 'ACTIVE',
                },
        });
      }
      console.error('[Voucher Toggle Block Error]', fsErr?.message || fsErr);
      return res.status(500).json({ ok: false, message: 'Could not update voucher status.' });
    }
  });
}
