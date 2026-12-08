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
import { toCanonicalCbtSector } from './cbt-sector-pin-helper.js';
import { buildCrossSectorPinErrorMessage } from '../constants/cbtSectorPinConfig.js';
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
      const examCfg = getExamCollectionConfig(exam);
      const voucherRef = db.collection('vouchers').doc(voucherCode);
      const maskedPhone = maskPhoneNumber(phoneRaw);

      // Step A (Atomic Transaction 1): Validate UNUSED voucher, mark USED, and create UNUSED official exam PIN
      const stepA = await db.runTransaction(async (tx: any) => {
        const vSnap = await tx.get(voucherRef);
        if (!docExists(vSnap)) {
          throw new VoucherRedeemError(404, 'This PIN is invalid or already used');
        }

        const vData = vSnap.data() as VoucherRecord;
        if (!vData) {
          throw new VoucherRedeemError(403, 'This PIN is invalid or already used');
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
        if (vData.status !== 'UNUSED') {
          throw new VoucherRedeemError(403, 'This PIN is invalid or already used');
        }

        let generatedPin = '';
        for (let attempt = 0; attempt < 8; attempt++) {
          const candidate = generateExamPinCode(exam);
          const candidateSnap = await tx.get(db.collection(examCfg.pinsCollection).doc(candidate));
          if (!docExists(candidateSnap)) {
            generatedPin = candidate;
            break;
          }
        }
        if (!generatedPin) {
          throw new Error('Could not allocate exam access PIN.');
        }

        const nowIso = new Date().toISOString();
        const durationDays = Number(vData.durationDays || 30);
        const durationLabel =
          String(vData.durationLabel || '').trim() ||
          (durationDays === 1 ? '1 Day Practice' : `${durationDays} Days Practice`);
        const priceNgn = Number(vData.priceNgn || 1000);

        const pinDoc = {
          pin: generatedPin,
          pinCode: generatedPin,
          sector: toCanonicalCbtSector(exam),
          isUsed: false,
          type: 'SINGLE',
          priceNgn,
          durationDays,
          durationLabel,
          maxStudents: 1,
          usedCount: 0,
          status: 'UNUSED',
          deviceId: null,
          activatedByName: null,
          activatedByPhoneMasked: null,
          activatedAt: null,
          expiresAt: null,
          createdAt: nowIso,
          createdByEmail: 'voucher@e-fado.com',
          source: 'VOUCHER',
          paymentStatus: 'PAID',
          voucherCode,
          buyerName: studentName,
          buyerPhoneMasked: maskedPhone,
          ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
        };

        // Mark voucher strictly single-use USED & bind issuedPin
        tx.update(voucherRef, {
          status: 'USED',
          usedAt: nowIso,
          usedByName: studentName,
          usedByPhoneMasked: maskedPhone,
          usedDeviceId: deviceId,
          issuedPin: generatedPin,
        });

        tx.set(db.collection(examCfg.pinsCollection).doc(generatedPin), pinDoc);

        return {
          pin: generatedPin,
          durationDays,
          durationLabel,
          priceNgn,
          nowIso,
        };
      });

      // Step B (Transaction 2): Immediately bind & activate the newly created exam PIN for this device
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
          if ((pData.status !== 'UNUSED' && pData.status !== 'ACTIVE') || pData.isUsed === true || Number(pData.usedCount || 0) > 0) return;

          tx.update(pinRef, {
            ...pData,
            pinCode: stepA.pin,
            sector: toCanonicalCbtSector(exam),
            isUsed: true,
            status: 'ACTIVE',
            usedCount: 1,
            deviceId,
            activatedByName: studentName,
            activatedByPhoneMasked: maskedPhone,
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

      return res.json({
        ok: true,
        voucherCode,
        exam,
        pin: stepA.pin,
        activation: {
          pin: stepA.pin,
          type: 'SINGLE' as const,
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

      const examCfg = getExamCollectionConfig(payment.exam);
      const generatedPin = generateExamPinCode(payment.exam);
      const nowIso = new Date().toISOString();
      const batchId = generateBatchRecordId();

      const preparedPinDoc = {
        pin: generatedPin,
        pinCode: generatedPin,
        sector: toCanonicalCbtSector(payment.exam),
        isUsed: false,
        type: payment.packageType || 'SINGLE',
        priceNgn: Number(payment.amountNgn || 1000),
        durationDays: Number(payment.durationDays || 30),
        durationLabel: payment.packageLabel || '30 Days Practice',
        maxStudents: Number(payment.maxStudents || 1),
        usedCount: 0,
        status: 'UNUSED',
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
        buyerPhoneMasked: payment.studentPhoneMasked || maskPhoneNumber(payment.studentPhone),
        ...(payment.schoolId
          ? { schoolId: payment.schoolId, schoolName: payment.schoolName || payment.schoolId.toUpperCase() }
          : {}),
      };

      const preparedBatchLog: PinGenerationBatchRecord = {
        id: batchId,
        kind: 'BANK_TRANSFER_APPROVAL',
        exam: payment.exam,
        batchName: `TRANSFER-${payment.id}`,
        agentName: 'Access Bank Transfer',
        quantity: 1,
        priceNgn: Number(payment.amountNgn || 1000),
        commissionPerPinNgn: 0,
        durationDays: Number(payment.durationDays || 30),
        durationLabel: payment.packageLabel || '30 Days Practice',
        sampleCode: generatedPin,
        createdAt: nowIso,
        createdByEmail: session.email,
      };

      const updatedPayment: PendingPaymentRecord = {
        ...payment,
        status: 'APPROVED',
        issuedPin: generatedPin,
        reviewedByEmail: session.email,
        reviewedAt: nowIso,
        nexusDelivered: true,
        emailDelivered: Boolean(payment.studentEmail),
        updatedAt: nowIso,
      };

      try {
        await db.collection(examCfg.pinsCollection).doc(generatedPin).set(preparedPinDoc);
        await db.collection('pin_generation').doc(batchId).set(preparedBatchLog);
        await db.collection('pending_payments').doc(paymentId).update({
          status: 'APPROVED',
          issuedPin: generatedPin,
          reviewedByEmail: session.email,
          reviewedAt: nowIso,
          updatedAt: nowIso,
        });

        const delivery = await deliverPinToNexusAndEmail(db, updatedPayment, generatedPin);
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
          pin: generatedPin,
          payment: {
            ...updatedPayment,
            nexusDelivered: delivery.nexusDelivered,
            emailDelivered: delivery.emailDelivered,
          },
        });
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          return res.status(409).json({
            ok: false,
            code: 'NEEDS_CLIENT_ADMIN_SYNC',
            preparedApproval: {
              pinsCollection: examCfg.pinsCollection,
              pinDoc: preparedPinDoc,
              batchLog: preparedBatchLog,
              updatedPayment,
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
  // 7. BOSS ADMIN: Generate Store Scratch-Card Voucher Batch
  // =========================================================================
  app.post('/api/exam-payments/admin/vouchers/generate', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    try {
      const exam = normalizeExamType(req.body?.exam);
      if (!exam) {
        return res.status(400).json({ ok: false, message: 'Select Sector (WAEC / NECO / JAMB / Post-UTME / Job Interview).' });
      }

      const quantity = Math.min(1000, Math.max(1, Math.floor(Number(req.body?.quantity) || 1)));
      const priceNgn = Math.max(100, Math.min(1000000, Math.round(Number(req.body?.priceNgn) || 1000)));
      const durationDays = Math.max(1, Math.min(3650, Math.round(Number(req.body?.durationDays) || 30)));
      const durationLabel =
        String(req.body?.durationLabel || '').trim().slice(0, 120) || `${durationDays} Days Access`;
      const batchNameRaw = String(req.body?.batchName || '').trim().toUpperCase().replace(/[^A-Z0-9._-]/g, '-');
      const batchName = (batchNameRaw || `${EXAM_VOUCHER_SHORT_CODE[exam]}-BATCH-${Date.now().toString().slice(-4)}`).slice(0, 64);
      const agentName = String(req.body?.agentName || '').trim().slice(0, 120) || 'Direct Store / HQ';
      const commissionPerPinNgn = Math.max(
        0,
        Math.min(priceNgn, Math.round(Number(req.body?.commissionPerPinNgn) || 0))
      );

      const batchId = generateBatchRecordId();
      const nowIso = new Date().toISOString();
      const seen = new Set<string>();
      const preparedVouchers: VoucherRecord[] = [];

      while (preparedVouchers.length < quantity) {
        const code = generateVoucherCode(exam);
        if (seen.has(code)) continue;
        seen.add(code);
        preparedVouchers.push({
          code,
          exam,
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
          usedByPhoneMasked: null,
          usedDeviceId: null,
          issuedPin: null,
          blockedAt: null,
          blockedReason: null,
        });
      }

      const preparedBatch: PinGenerationBatchRecord = {
        id: batchId,
        kind: 'VOUCHER_BATCH',
        exam,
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

      const db = getServerDb();
      try {
        await db.collection('pin_generation').doc(batchId).set(preparedBatch);
        for (const v of preparedVouchers) {
          await db.collection('vouchers').doc(v.code).set(v);
        }
        return res.json({
          ok: true,
          batch: preparedBatch,
          vouchers: preparedVouchers,
        });
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          return res.status(409).json({
            ok: false,
            code: 'NEEDS_CLIENT_ADMIN_SYNC',
            preparedBatch,
            preparedVouchers,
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
  // 8. BOSS ADMIN: Disable / Block or Unblock a Voucher PIN (e.g. Stolen Cards)
  // =========================================================================
  app.post('/api/exam-payments/admin/vouchers/toggle-block', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = await verifyAnyBossAdminRequest(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'Boss Admin login required.' });
    }

    const code = normalizeVoucherCode(String(req.body?.code || ''));
    const action = req.body?.action === 'UNBLOCK' ? 'UNBLOCK' : 'BLOCK';
    const reason = String(req.body?.reason || 'Disabled / stolen voucher card').trim().slice(0, 240);

    if (!VOUCHER_CODE_REGEX.test(code)) {
      return res.status(400).json({ ok: false, message: 'Invalid voucher code format.' });
    }

    const nowIso = new Date().toISOString();
    try {
      const db = getServerDb();
      const vRef = db.collection('vouchers').doc(code);
      const snap = await vRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'Voucher PIN not found.' });
      }
      const existing = snap.data() as VoucherRecord;
      if (existing.status === 'USED') {
        return res.status(400).json({
          ok: false,
          message: 'This voucher was already redeemed by a student and cannot be altered.',
        });
      }

      if (action === 'BLOCK') {
        await vRef.update({
          status: 'BLOCKED',
          blockedAt: nowIso,
          blockedReason: reason,
        });
        return res.json({ ok: true, code, status: 'BLOCKED', blockedAt: nowIso });
      }

      await vRef.update({
        status: 'UNUSED',
        blockedAt: null,
        blockedReason: null,
      });
      return res.json({ ok: true, code, status: 'UNUSED', blockedAt: null });
    } catch (fsErr: any) {
      if (isPermissionDeniedError(fsErr)) {
        return res.status(409).json({
          ok: false,
          code: 'NEEDS_CLIENT_ADMIN_SYNC',
          preparedUpdate:
            action === 'BLOCK'
              ? { code, status: 'BLOCKED', blockedAt: nowIso, blockedReason: reason }
              : { code, status: 'UNUSED', blockedAt: null, blockedReason: null },
        });
      }
      console.error('[Voucher Toggle Block Error]', fsErr?.message || fsErr);
      return res.status(500).json({ ok: false, message: 'Could not update voucher status.' });
    }
  });
}
