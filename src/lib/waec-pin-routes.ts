import type express from 'express';
import crypto from 'crypto';
import { getServerDb } from './server-firestore.js';
import {
  acquireInFlightLock,
  checkRateLimit,
  maskPhoneNumber,
  releaseInFlightLock,
  verifyBearerUser,
} from './wallet-security.js';
import { registerBossAdminSessionVerifier } from './boss-admin-session-registry.js';
import { sendAutoPinNotifications, syncStoreVoucherOnPinActivate } from './auto-pin-delivery.js';
import { centralPaymentAndAccessEngine, lookupUserAccess } from './central-payment-engine.js';
import { allocateSectorPinInTx, findAdminPoolCandidateIds } from './admin-pin-pool.js';
import {
  checkCrossSectorPinFormat,
  doesBackendNameMatchRecord,
  doesBackendPhoneMatchRecord,
  findForeignSectorPinInCollections,
  verifyPinRecordSector,
} from './cbt-sector-pin-helper.js';
import {
  DEFAULT_WAEC_PIN_PRICING,
  PAYSTACK_WAEC_PIN_REF_REGEX,
  WAEC_PIN_ALPHABET,
  WAEC_PIN_REGEX,
  findWaecPinPackageById,
  isWaecPinAdmin,
  mergeWaecPinPricing,
  normalizeWaecNigerianPhoneDigits,
  normalizeWaecPin,
  type WaecBlockedDeviceRecord,
  type WaecMyPinListItem,
  type WaecPaystackPinOrderRecord,
  type WaecPinPricingSettings,
  type WaecPinRecord,
  type WaecPinStatus,
  type WaecPinStudentRecord,
  type WaecVendorRecord,
} from '../constants/waecPinConfig.js';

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

function formatExpiryDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

class WaecPinVerificationError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function registerWaecPinRoutes(app: express.Application): void {
  // 1. Online WAEC PIN Verification & Device-Bound Activation
  app.post('/api/waec-pins/activate', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`waec_pin_activate_${ip}`, 20, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many PIN attempts. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const name = String(req.body?.name || '').trim().slice(0, 120);
      const phoneRaw = String(req.body?.phone || '').trim().slice(0, 40);
      const rawPinInput = String(req.body?.pin || '');
      const deviceId = sanitizeDeviceId(req.body?.deviceId);

      if (!name || name.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your full name.' });
      }
      if (!phoneRaw || phoneRaw.length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid phone number.' });
      }

      const crossCheck = checkCrossSectorPinFormat(rawPinInput, 'WAEC');
      if (crossCheck.mismatch) {
        return res.status(403).json({ ok: false, message: crossCheck.message });
      }

      const pin = normalizeWaecPin(rawPinInput);
      if (!WAEC_PIN_REGEX.test(pin)) {
        return res.status(400).json({ ok: false, message: 'Invalid WAEC PIN. Check and try again.' });
      }
      if (!deviceId || deviceId.length < 6) {
        return res.status(400).json({ ok: false, message: 'Device identifier is required for PIN security.' });
      }

      const db = getServerDb();
      const pinRef = db.collection('waec_cbt_pins').doc(pin);
      const blockedDeviceRef = db.collection('waec_cbt_blocked_devices').doc(deviceId);
      const studentDocId = `${pin}_${deviceId}`;
      const studentRef = db.collection('waec_cbt_pin_students').doc(studentDocId);

      try {
        const blockedDeviceSnap = await blockedDeviceRef.get();
        if (docExists(blockedDeviceSnap)) {
          return res.status(403).json({ ok: false, message: 'This student/device has been blocked by Admin.' });
        }
      } catch {
        // Check inside transaction below
      }

      const prePinSnap = await pinRef.get();
      if (!docExists(prePinSnap)) {
        const foreign = await findForeignSectorPinInCollections(db, pin, 'WAEC');
        if (foreign.found) {
          return res.status(403).json({ ok: false, message: foreign.message });
        }
        return res.status(404).json({ ok: false, message: 'PIN not found' });
      }
      const prePin = prePinSnap.data() as WaecPinRecord;

      const preSectorCheck = verifyPinRecordSector(prePin, 'WAEC');
      if (!preSectorCheck.ok) {
        return res.status(403).json({ ok: false, message: preSectorCheck.message });
      }

      if (prePin.status === 'BLOCKED') {
        return res.status(403).json({ ok: false, message: 'This PIN has been deactivated by Admin.' });
      }

      const nowMs = Date.now();
      if (prePin.expiresAt && nowMs >= new Date(prePin.expiresAt).getTime()) {
        return res.status(403).json({ ok: false, message: 'PIN expired - Buy New PIN' });
      }
      if (prePin.status === 'EXPIRED') {
        return res.status(403).json({ ok: false, message: 'PIN expired - Buy New PIN' });
      }
      if (!doesBackendNameMatchRecord(name, prePin) || !doesBackendPhoneMatchRecord(phoneRaw, prePin)) {
        return res.status(403).json({ ok: false, message: 'Name/Phone does not match' });
      }

      if (prePin.type === 'CENTRE') {
        const existingStudentSnap = await studentRef.get();
        if (docExists(existingStudentSnap)) {
          const existingStudent = existingStudentSnap.data() as WaecPinStudentRecord;
          if (existingStudent.blocked) {
            return res.status(403).json({ ok: false, message: 'This student has been blocked by Admin.' });
          }
          if (existingStudent.expiresAt && nowMs >= new Date(existingStudent.expiresAt).getTime()) {
            return res.status(403).json({ ok: false, message: 'PIN expired - Buy New PIN' });
          }
          const expiresAt =
            existingStudent.expiresAt ||
            prePin.expiresAt ||
            new Date(nowMs + prePin.durationDays * 86_400_000).toISOString();
          return res.json({
            ok: true,
            activation: {
              pin,
              type: 'CENTRE',
              name: existingStudent.studentName || name,
              phone: existingStudent.studentPhoneMasked || maskPhoneNumber(phoneRaw),
              deviceId,
              durationDays: prePin.durationDays,
              durationLabel: prePin.durationLabel,
              activatedAt: existingStudent.activatedAt,
              expiresAt,
              verifiedOnlineAt: new Date(nowMs).toISOString(),
            },
            welcomeMessage: `Welcome ${existingStudent.studentName || name}. Your WAEC PIN is active until ${formatExpiryDate(expiresAt)}. WASSCE Made Easy!`,
          });
        }
      }

      const maskedPhone = maskPhoneNumber(phoneRaw);

      const txResult = await db.runTransaction(async (tx: any) => {
        const pinSnap = await tx.get(pinRef);
        if (!docExists(pinSnap)) {
          throw new WaecPinVerificationError(404, 'PIN not found');
        }

        const blockedSnap = await tx.get(blockedDeviceRef).catch(() => null);
        if (docExists(blockedSnap)) {
          throw new WaecPinVerificationError(403, 'This student/device has been blocked by Admin.');
        }

        const pinData = pinSnap.data() as WaecPinRecord;
        const txSectorCheck = verifyPinRecordSector(pinData, 'WAEC');
        if (!txSectorCheck.ok) {
          throw new WaecPinVerificationError(403, txSectorCheck.message);
        }

        const txNowMs = Date.now();
        const txNowIso = new Date(txNowMs).toISOString();

        if (pinData.status === 'BLOCKED') {
          throw new WaecPinVerificationError(403, 'This PIN has been deactivated by Admin.');
        }
        if (pinData.status === 'EXPIRED') {
          throw new WaecPinVerificationError(403, 'PIN expired - Buy New PIN');
        }
        if (pinData.expiresAt && txNowMs >= new Date(pinData.expiresAt).getTime()) {
          throw new WaecPinVerificationError(403, 'PIN expired - Buy New PIN');
        }
        if (!doesBackendNameMatchRecord(name, pinData) || !doesBackendPhoneMatchRecord(phoneRaw, pinData)) {
          throw new WaecPinVerificationError(403, 'Name/Phone does not match');
        }

        if (pinData.type === 'SINGLE') {
          if (pinData.status === 'ACTIVE' && Boolean(pinData.deviceId) && pinData.deviceId === deviceId) {
            const existingStudentSnap = await tx.get(studentRef).catch(() => null);
            const fallbackActivatedAt = pinData.activatedAt || txNowIso;
            const fallbackExpiresAt =
              pinData.expiresAt || new Date(txNowMs + Number(pinData.durationDays || 1) * 86_400_000).toISOString();
            if (docExists(existingStudentSnap)) {
              const prevStudent = existingStudentSnap.data() as WaecPinStudentRecord;
              if (prevStudent.blocked) {
                throw new WaecPinVerificationError(403, 'This student has been blocked by Admin.');
              }
              return { updatedPin: pinData, studentRecord: prevStudent };
            }
            return {
              updatedPin: pinData,
              studentRecord: {
                id: studentDocId,
                pinCode: pin,
                pinType: 'SINGLE' as const,
                studentName: pinData.activatedByName || name,
                studentPhoneMasked: pinData.activatedByPhoneMasked || maskedPhone,
                deviceId,
                slotNumber: 1,
                activatedAt: fallbackActivatedAt,
                expiresAt: fallbackExpiresAt,
              },
            };
          }

          const isUnclaimedAdminActive =
            pinData.status === 'ACTIVE' &&
            pinData.isUsed !== true &&
            Number(pinData.usedCount || 0) === 0 &&
            !pinData.deviceId;
          const isClaimable =
            pinData.status === 'UNUSED' ||
            pinData.status === 'SOLD' ||
            isUnclaimedAdminActive;

          if (pinData.isUsed === true || !isClaimable || Number(pinData.usedCount || 0) > 0 || Boolean(pinData.deviceId)) {
            if (pinData.deviceId && pinData.deviceId !== deviceId) {
              throw new WaecPinVerificationError(403, 'PIN already used on another device');
            }
            throw new WaecPinVerificationError(403, 'PIN already used');
          }

          const expiresAt = new Date(txNowMs + Number(pinData.durationDays || 1) * 86_400_000).toISOString();
          const updatedPin: WaecPinRecord = {
            ...pinData,
            pinCode: pin,
            sector: 'WAEC',
            isUsed: true,
            status: 'ACTIVE',
            usedCount: 1,
            deviceId,
            activatedByName: name,
            activatedByPhoneMasked: maskedPhone,
            activatedAt: txNowIso,
            expiresAt,
          };

          const studentRecord: WaecPinStudentRecord = {
            id: studentDocId,
            pinCode: pin,
            pinType: 'SINGLE',
            studentName: name,
            studentPhoneMasked: maskedPhone,
            deviceId,
            slotNumber: 1,
            activatedAt: txNowIso,
            expiresAt,
          };

          tx.update(pinRef, updatedPin);
          tx.set(studentRef, studentRecord);
          return { updatedPin, studentRecord };
        }

        // CENTRE PIN flow
        const existingCenterStudent = await tx.get(studentRef);
        if (docExists(existingCenterStudent)) {
          const prevStudent = existingCenterStudent.data() as WaecPinStudentRecord;
          if (prevStudent.blocked) {
            throw new WaecPinVerificationError(403, 'This student has been blocked by Admin.');
          }
          if (prevStudent.expiresAt && txNowMs >= new Date(prevStudent.expiresAt).getTime()) {
            throw new WaecPinVerificationError(403, 'PIN Expired - Buy New PIN');
          }
          return { updatedPin: pinData, studentRecord: prevStudent };
        }

        const currentUsed = Number(pinData.usedCount || 0);
        const maxStudents = Number(pinData.maxStudents || 10);
        if (currentUsed >= maxStudents) {
          throw new WaecPinVerificationError(403, 'Centre PIN student limit reached. Buy new PIN.');
        }

        const expiresAt =
          pinData.expiresAt ||
          new Date(txNowMs + Number(pinData.durationDays || 90) * 86_400_000).toISOString();
        const nextSlot = currentUsed + 1;

        const updatedPin: WaecPinRecord = {
          ...pinData,
          pinCode: pin,
          sector: 'WAEC',
          isUsed: nextSlot >= maxStudents,
          status: 'ACTIVE',
          usedCount: nextSlot,
          activatedByName: pinData.activatedByName || name,
          activatedByPhoneMasked: pinData.activatedByPhoneMasked || maskedPhone,
          activatedAt: pinData.activatedAt || txNowIso,
          expiresAt,
        };

        const studentRecord: WaecPinStudentRecord = {
          id: studentDocId,
          pinCode: pin,
          pinType: 'CENTRE',
          studentName: name,
          studentPhoneMasked: maskedPhone,
          deviceId,
          slotNumber: nextSlot,
          activatedAt: txNowIso,
          expiresAt,
        };

        tx.update(pinRef, updatedPin);
        tx.set(studentRef, studentRecord);
        return { updatedPin, studentRecord };
      });

      void syncStoreVoucherOnPinActivate(db, {
        pin,
        pinData: txResult.updatedPin,
        name,
        phoneRaw,
        maskedPhone,
        deviceId,
        activatedAt: txResult.studentRecord.activatedAt,
        expiresAt: txResult.studentRecord.expiresAt,
      });

      const expiresAt = txResult.studentRecord.expiresAt;
      return res.json({
        ok: true,
        activation: {
          pin,
          type: txResult.updatedPin.type,
          name: txResult.studentRecord.studentName,
          phone: txResult.studentRecord.studentPhoneMasked,
          deviceId,
          durationDays: txResult.updatedPin.durationDays,
          durationLabel: txResult.updatedPin.durationLabel,
          activatedAt: txResult.studentRecord.activatedAt,
          expiresAt,
          verifiedOnlineAt: new Date().toISOString(),
        },
        welcomeMessage: `Welcome ${txResult.studentRecord.studentName}. Your WAEC PIN is active until ${formatExpiryDate(expiresAt)}. WASSCE Made Easy!`,
      });
    } catch (err: any) {
      if (err instanceof WaecPinVerificationError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      console.error('[WAEC PIN Activate Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not verify WAEC PIN right now. Please try again.',
      });
    }
  });

  // 2. Online WAEC PIN Status Check
  app.post('/api/waec-pins/check-status', async (req: express.Request, res: express.Response) => {
    try {
      const rawPinInput = String(req.body?.pin || '');
      const crossCheck = checkCrossSectorPinFormat(rawPinInput, 'WAEC');
      if (crossCheck.mismatch) {
        return res.status(403).json({ ok: false, valid: false, message: crossCheck.message });
      }

      const pin = normalizeWaecPin(rawPinInput);
      const deviceId = sanitizeDeviceId(req.body?.deviceId);
      if (!WAEC_PIN_REGEX.test(pin) || !deviceId) {
        return res.status(400).json({ ok: false, valid: false, message: 'Invalid WAEC PIN. Check and try again.' });
      }

      const db = getServerDb();
      const [pinSnap, blockedDeviceSnap, studentSnap] = await Promise.all([
        db.collection('waec_cbt_pins').doc(pin).get(),
        db.collection('waec_cbt_blocked_devices').doc(deviceId).get().catch(() => null),
        db.collection('waec_cbt_pin_students').doc(`${pin}_${deviceId}`).get().catch(() => null),
      ]);
      if (!docExists(pinSnap)) {
        const foreign = await findForeignSectorPinInCollections(db, pin, 'WAEC');
        if (foreign.found) {
          return res.status(403).json({ ok: false, valid: false, message: foreign.message });
        }
        return res.status(404).json({ ok: false, valid: false, message: 'Invalid WAEC PIN. Check and try again.' });
      }

      const pinData = pinSnap.data() as WaecPinRecord;
      const sectorCheck = verifyPinRecordSector(pinData, 'WAEC');
      if (!sectorCheck.ok) {
        return res.status(403).json({ ok: false, valid: false, message: sectorCheck.message });
      }
      if (pinData.status === 'BLOCKED') {
        return res.status(403).json({ ok: false, valid: false, blocked: true, message: 'This WAEC PIN has been blocked by Admin.' });
      }
      if (docExists(blockedDeviceSnap) || (docExists(studentSnap) && studentSnap.data()?.blocked === true)) {
        return res.status(403).json({ ok: false, valid: false, blocked: true, message: 'This student/device has been blocked by Admin.' });
      }
      if (pinData.status === 'EXPIRED' || (pinData.expiresAt && Date.now() >= new Date(pinData.expiresAt).getTime())) {
        return res.status(403).json({ ok: false, valid: false, expired: true, message: 'PIN Expired - Buy New PIN' });
      }
      if (pinData.type === 'SINGLE' && pinData.deviceId && pinData.deviceId !== deviceId) {
        return res.status(403).json({ ok: false, valid: false, message: 'This PIN is already used on another device.' });
      }

      return res.json({
        ok: true,
        valid: true,
        type: pinData.type,
        expiresAt: pinData.expiresAt,
      });
    } catch (err: any) {
      console.error('[WAEC PIN Check Error]', err?.message || err);
      return res.status(500).json({ ok: false, valid: false, message: 'WAEC PIN verification unavailable.' });
    }
  });

  // 3. Centre Owner Dashboard - List Registered Students for a WAEC Centre PIN
  app.post('/api/waec-pins/centre-students', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`waec_centre_dash_${ip}`, 25, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const rawPinInput = String(req.body?.pin || '');
      const crossCheck = checkCrossSectorPinFormat(rawPinInput, 'WAEC');
      if (crossCheck.mismatch) {
        return res.status(403).json({ ok: false, message: crossCheck.message });
      }

      const pin = normalizeWaecPin(rawPinInput);
      if (!WAEC_PIN_REGEX.test(pin)) {
        return res.status(400).json({ ok: false, message: 'Invalid WAEC PIN. Check and try again.' });
      }

      const db = getServerDb();
      const pinSnap = await db.collection('waec_cbt_pins').doc(pin).get();
      if (!docExists(pinSnap)) {
        const foreign = await findForeignSectorPinInCollections(db, pin, 'WAEC');
        if (foreign.found) {
          return res.status(403).json({ ok: false, message: foreign.message });
        }
        return res.status(404).json({ ok: false, message: 'Invalid WAEC PIN. Check and try again.' });
      }

      const pinData = pinSnap.data() as WaecPinRecord;
      const sectorCheck = verifyPinRecordSector(pinData, 'WAEC');
      if (!sectorCheck.ok) {
        return res.status(403).json({ ok: false, message: sectorCheck.message });
      }
      if (pinData.type !== 'CENTRE') {
        return res.status(400).json({
          ok: false,
          message: 'This is a Single PIN. Enter a Centre PIN to view your tutorial centre students.',
        });
      }

      const studentsSnap = await db
        .collection('waec_cbt_pin_students')
        .where('pinCode', '==', pin)
        .get();

      const students: WaecPinStudentRecord[] = (studentsSnap.docs || [])
        .map((d: any) => d.data() as WaecPinStudentRecord)
        .filter((s: WaecPinStudentRecord) => s && s.pinType === 'CENTRE')
        .sort((a: WaecPinStudentRecord, b: WaecPinStudentRecord) => (a.slotNumber || 0) - (b.slotNumber || 0));

      return res.json({
        ok: true,
        centreInfo: {
          pin: pinData.pin,
          priceNgn: pinData.priceNgn,
          durationDays: pinData.durationDays,
          durationLabel: pinData.durationLabel,
          maxStudents: pinData.maxStudents,
          usedCount: pinData.usedCount,
          status: pinData.status,
          activatedAt: pinData.activatedAt,
          expiresAt: pinData.expiresAt,
          createdAt: pinData.createdAt,
        },
        students,
      });
    } catch (err: any) {
      console.error('[WAEC Centre Students Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not load Centre students right now. Please try again.',
      });
    }
  });

  // ==========================================================================
  // LIVE PAYSTACK - SHARED BANK WITH JAMB CBT (LIVE MODE ONLY)
  // ==========================================================================

  let runtimeAdminPaystackSecret = '';

  function cleanPaystackKey(raw?: unknown): string {
    return String(raw || '')
      .trim()
      .replace(/^['"]|['"]$/g, '')
      .replace(/[;\s]/g, '');
  }

  function getServerPaystackSecretKey(): string {
    // LIVE PAYSTACK ONLY - Same server keys & bank as JAMB
    const candidate = cleanPaystackKey(
      runtimeAdminPaystackSecret ||
        process.env.PAYSTACK_SECRET_KEY ||
        process.env.PAYSTACK_LIVE ||
        process.env.PAYSTACK_LIVE_SECRET_KEY ||
        process.env.PAYSTACK_SECRET
    );
    if (!candidate) return '';
    if (candidate.startsWith('sk_test_')) {
      return '';
    }
    return candidate;
  }

  function maskSecretPreview(secret: string): string {
    if (!secret) return '';
    if (secret.length <= 12) return '****';
    return `${secret.slice(0, 8)}****${secret.slice(-4)}`;
  }

  async function getConfiguredPublicPaystackKey(db: any): Promise<string> {
    // LIVE PAYSTACK ONLY - Check WAEC config, fallback seamlessly to shared JAMB Paystack config, then env
    for (const coll of ['waec_cbt_settings', 'jamb_cbt_settings']) {
      try {
        const cfgSnap = await db.collection(coll).doc('paystack_config').get();
        if (docExists(cfgSnap)) {
          const storedPub = cleanPaystackKey(cfgSnap.data()?.publicKey);
          if (storedPub && !storedPub.startsWith('pk_test_') && /^pk_live_[a-zA-Z0-9_-]+$/.test(storedPub)) {
            return storedPub;
          }
        }
      } catch {
        // Fallback cleanly
      }
    }
    const envPub = cleanPaystackKey(
      process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
        process.env.VITE_PAYSTACK_PUBLIC_KEY ||
        process.env.PAYSTACK_PUBLIC_KEY
    );
    if (envPub && envPub.startsWith('pk_test_')) {
      return '';
    }
    return envPub;
  }

  async function loadAuthoritativePricing(db: any): Promise<WaecPinPricingSettings> {
    try {
      const pricingSnap = await db.collection('waec_cbt_settings').doc('pin_pricing').get();
      if (docExists(pricingSnap)) {
        return mergeWaecPinPricing(pricingSnap.data() as Partial<WaecPinPricingSettings>);
      }
    } catch {
      // Fallback to default pricing
    }
    return mergeWaecPinPricing(DEFAULT_WAEC_PIN_PRICING);
  }

  function generateServerWaecPinCode(): string {
    const bytes = crypto.randomBytes(8);
    let seg1 = '';
    let seg2 = '';
    for (let i = 0; i < 4; i++) {
      seg1 += WAEC_PIN_ALPHABET[bytes[i] % WAEC_PIN_ALPHABET.length];
      seg2 += WAEC_PIN_ALPHABET[bytes[i + 4] % WAEC_PIN_ALPHABET.length];
    }
    return `EFADO-WAEC-${seg1}-${seg2}`;
  }

  function generatePaystackWaecRefServer(): string {
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = String(now.getUTCMonth() + 1).padStart(2, '0');
    const d = String(now.getUTCDate()).padStart(2, '0');
    const bytes = crypto.randomBytes(6);
    let rand = '';
    for (let i = 0; i < 6; i++) {
      rand += WAEC_PIN_ALPHABET[bytes[i] % WAEC_PIN_ALPHABET.length];
    }
    return `EFADO-WAEC-${y}${m}${d}-${rand}`;
  }

  function hashPhoneLookup(digits: string): string {
    return crypto
      .createHash('sha256')
      .update(`efado_waec_pin_phone:${digits}`)
      .digest('hex');
  }

  function getPhoneLookupHashes(phoneRaw: string): string[] {
    const rawDigits = String(phoneRaw || '').replace(/\D/g, '');
    const normalized = normalizeWaecNigerianPhoneDigits(phoneRaw);
    const set = new Set<string>();
    if (normalized.length >= 7) set.add(hashPhoneLookup(normalized));
    if (rawDigits.length >= 7) set.add(hashPhoneLookup(rawDigits));
    if (normalized.startsWith('234') && normalized.length >= 13) {
      set.add(hashPhoneLookup(`0${normalized.slice(3)}`));
    }
    return Array.from(set);
  }

  async function indexReferenceForPhone(db: any, phoneRaw: string, reference: string): Promise<void> {
    const hashes = getPhoneLookupHashes(phoneRaw);
    const nowIso = new Date().toISOString();
    for (const phoneHash of hashes) {
      try {
        const idxRef = db.collection('waec_cbt_phone_pins').doc(phoneHash);
        const snap = await idxRef.get();
        const existingRefs: string[] =
          docExists(snap) && Array.isArray(snap.data()?.references) ? snap.data().references : [];
        if (!existingRefs.includes(reference)) {
          const nextRefs = [reference, ...existingRefs].slice(0, 100);
          await idxRef.set({
            phoneHash,
            references: nextRefs,
            updatedAt: nowIso,
          });
        }
      } catch (idxErr) {
        console.warn('[WAEC PIN Phone Index Notice]', idxErr);
      }
    }
  }

  function formatPaystackChannel(rawChannel?: unknown): string {
    const ch = String(rawChannel || '').trim().toLowerCase();
    if (!ch) return 'Card';
    if (ch === 'card') return 'Card';
    if (ch === 'bank_transfer' || ch === 'dedicated_nuban' || ch === 'bank') return 'Transfer';
    if (ch === 'ussd') return 'USSD';
    if (ch === 'qr') return 'QR';
    if (ch === 'mobile_money') return 'Mobile Money';
    return ch.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()).slice(0, 40);
  }

  async function verifyTransactionWithPaystackApi(reference: string): Promise<{
    ok: boolean;
    apiStatus?: string;
    amountKobo?: number;
    currency?: string;
    paidAt?: string | null;
    channel?: string;
    gatewayResponse?: string;
    metadata?: any;
    customerEmail?: string;
    errorMessage?: string;
  }> {
    const secret = getServerPaystackSecretKey();
    if (!secret) {
      return {
        ok: false,
        errorMessage: 'Paystack Live secret key is not configured on the server.',
      };
    }

    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 12_000);
    try {
      const resp = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${secret}`,
            Accept: 'application/json',
          },
          signal: ctrl.signal,
        }
      );
      clearTimeout(timeout);

      const json: any = await resp.json().catch(() => ({}));
      const tx = json?.data;
      if (!resp.ok || !json?.status || !tx) {
        return {
          ok: false,
          errorMessage: json?.message || 'Payment verification failed.',
        };
      }

      return {
        ok: true,
        apiStatus: String(tx.status || '').toLowerCase(),
        amountKobo: Number(tx.amount || 0),
        currency: String(tx.currency || '').toUpperCase(),
        paidAt: tx.paid_at || tx.transaction_date || null,
        channel: formatPaystackChannel(tx.channel || tx.authorization?.channel),
        gatewayResponse: String(tx.gateway_response || ''),
        metadata: tx.metadata || {},
        customerEmail: String(tx.customer?.email || ''),
      };
    } catch (err: any) {
      clearTimeout(timeout);
      return {
        ok: false,
        errorMessage:
          err?.name === 'AbortError'
            ? 'Paystack verification timed out.'
            : 'Network error verifying Paystack transaction.',
      };
    }
  }

  async function issueIdempotentWaecPinFromPaystack(params: {
    db: any;
    reference: string;
    verifiedAmountKobo: number;
    verifiedCurrency: string;
    verifiedPaidAt: string | null;
    verifiedChannel?: string;
    metadata?: any;
    customerEmail?: string;
    fromWebhook: boolean;
  }): Promise<{
    ok: boolean;
    pin?: string;
    order?: WaecPaystackPinOrderRecord;
    alreadyIssued?: boolean;
    smsDelivered?: boolean;
    emailDelivered?: boolean;
    errorMessage?: string;
  }> {
    const {
      db,
      reference,
      verifiedAmountKobo,
      verifiedCurrency,
      verifiedPaidAt,
      verifiedChannel,
      metadata,
      customerEmail,
      fromWebhook,
    } = params;
    const lockKey = `waec_paystack_issue_${reference}`;
    if (!acquireInFlightLock(lockKey)) {
      await new Promise((r) => setTimeout(r, 400));
    }

    try {
      if (verifiedCurrency !== 'NGN') {
        return {
          ok: false,
          errorMessage: 'Payment not confirmed. If money was deducted, contact support with reference.',
        };
      }

      const pricing = await loadAuthoritativePricing(db);
      const orderRef = db.collection('waec_cbt_paystack_orders').doc(reference);
      const existingSnap = await orderRef.get();
      const existingOrder = docExists(existingSnap)
        ? (existingSnap.data() as WaecPaystackPinOrderRecord)
        : null;

      if (existingOrder?.status === 'SUCCESS' && existingOrder.pin) {
        if (fromWebhook && !existingOrder.webhookDelivered) {
          await orderRef
            .update({ webhookDelivered: true, updatedAt: new Date().toISOString() })
            .catch(() => {});
        }
        return { ok: true, pin: existingOrder.pin, order: existingOrder, alreadyIssued: true };
      }

      const pkgId = String(existingOrder?.packageId || metadata?.packageId || '');
      const pkg = findWaecPinPackageById(pkgId, pricing);
      const expectedPriceNgn =
        existingOrder?.amountNgn || pkg?.priceNgn || Number(metadata?.expectedPriceNgn || 0);

      if (!pkg && !existingOrder) {
        return {
          ok: false,
          errorMessage: 'Order package metadata missing. Contact support with reference.',
        };
      }

      if (!Number.isFinite(expectedPriceNgn) || expectedPriceNgn < 100) {
        return { ok: false, errorMessage: 'Invalid package amount configuration.' };
      }

      const expectedKobo = Math.round(expectedPriceNgn * 100);
      if (verifiedAmountKobo < expectedKobo) {
        const nowIso = new Date().toISOString();
        if (existingOrder) {
          await orderRef
            .update({
              status: 'FAILED',
              paymentStatus: 'FAILED',
              failureReason: `Underpaid amount: paid ₦${(verifiedAmountKobo / 100).toLocaleString()} vs expected ₦${expectedPriceNgn.toLocaleString()}`,
              updatedAt: nowIso,
            })
            .catch(() => {});
        }
        return {
          ok: false,
          errorMessage: 'Payment not confirmed. If money was deducted, contact support with reference.',
        };
      }

      const resolvedType = existingOrder?.type || pkg?.type || 'SINGLE';
      const resolvedDurationDays = existingOrder?.durationDays || pkg?.durationDays || 30;
      const resolvedDurationLabel =
        existingOrder?.durationLabel || pkg?.durationLabel || '30 Days Practice';
      const resolvedMaxStudents = existingOrder?.maxStudents || pkg?.maxStudents || 1;
      const poolCandidateIds = await findAdminPoolCandidateIds(db, {
        pinsCollection: 'waec_cbt_pins',
        pinType: resolvedType,
        priceNgn: expectedPriceNgn,
        durationDays: resolvedDurationDays,
        maxStudents: resolvedMaxStudents,
      });

      const txResult = await db.runTransaction(async (tx: any) => {
        const snap = await tx.get(orderRef);
        const currentOrder = docExists(snap)
          ? (snap.data() as WaecPaystackPinOrderRecord)
          : existingOrder;

        if (currentOrder?.status === 'SUCCESS' && currentOrder.pin) {
          return { pin: currentOrder.pin, order: currentOrder, alreadyIssued: true };
        }

        const nowIso = new Date().toISOString();
        const txType = currentOrder?.type || pkg?.type || 'SINGLE';
        const txDurationDays = currentOrder?.durationDays || pkg?.durationDays || 30;
        const txDurationLabel =
          currentOrder?.durationLabel || pkg?.durationLabel || '30 Days Practice';
        const txMaxStudents = currentOrder?.maxStudents || pkg?.maxStudents || 1;
        const resolvedBuyerName = String(
          currentOrder?.buyerName || metadata?.buyerName || 'EFADO WAEC Student'
        )
          .trim()
          .slice(0, 120);
        const resolvedPhoneRaw = String(metadata?.buyerPhone || '').trim();
        const resolvedPhoneMasked =
          currentOrder?.buyerPhoneMasked || maskPhoneNumber(resolvedPhoneRaw || '08000000000');
        const resolvedEmail = String(
          currentOrder?.buyerEmail || metadata?.buyerEmail || customerEmail || 'buyer@e-fado.com'
        )
          .trim()
          .slice(0, 160);

        const allocated = await allocateSectorPinInTx(tx, db, poolCandidateIds, {
          pinsCollection: 'waec_cbt_pins',
          pinPrefix: 'EFADO-WAEC',
          alphabet: WAEC_PIN_ALPHABET,
          pinType: txType,
          priceNgn: expectedPriceNgn,
          durationDays: txDurationDays,
          durationLabel: txDurationLabel,
          maxStudents: txMaxStudents,
          sectorCanonical: 'WAEC',
          examField: 'WAEC',
          soldSource: 'PAYSTACK',
          paymentMethod: verifiedChannel || currentOrder?.paymentMethod || 'Card',
          orderReference: reference,
          paystackReference: reference,
          flutterwaveReference: null,
          userId: (currentOrder as { userId?: string | null } | null)?.userId || metadata?.userId || null,
          buyerName: resolvedBuyerName,
          buyerPhoneMasked: resolvedPhoneMasked,
          buyerPhoneNormalized: resolvedPhoneRaw ? normalizeWaecNigerianPhoneDigits(resolvedPhoneRaw) : null,
          buyerEmail: resolvedEmail,
          nowIso,
        });
        const generatedPin = allocated.pin;

        const completedOrder: WaecPaystackPinOrderRecord = {
          reference,
          pin: generatedPin,
          type: txType,
          packageId: pkg?.id || currentOrder?.packageId || 'single_30d',
          amountNgn: expectedPriceNgn,
          durationDays: txDurationDays,
          durationLabel: txDurationLabel,
          maxStudents: txMaxStudents,
          buyerName: resolvedBuyerName,
          buyerPhoneMasked: resolvedPhoneMasked,
          buyerEmail: resolvedEmail,
          status: 'SUCCESS',
          paymentStatus: 'PAID',
          paymentMethod: verifiedChannel || currentOrder?.paymentMethod || 'Card',
          failureReason: null,
          webhookDelivered: fromWebhook || Boolean(currentOrder?.webhookDelivered),
          createdAt: currentOrder?.createdAt || nowIso,
          paidAt: verifiedPaidAt || nowIso,
          updatedAt: nowIso,
        };

        tx.set(orderRef, completedOrder);
        tx.set(db.collection('waec_cbt_pins').doc(generatedPin), allocated.pinDoc);

        return { pin: generatedPin, order: completedOrder, alreadyIssued: false };
      });

      const phoneForIndex = String(metadata?.buyerPhone || '').trim();
      if (phoneForIndex) {
        await indexReferenceForPhone(db, phoneForIndex, reference);
      }

      let smsDelivered = false;
      let emailDelivered = false;
      if (!txResult.alreadyIssued) {
        const delivery = await sendAutoPinNotifications(db, {
          sectorLabel: 'WAEC',
          exam: 'WAEC',
          pin: txResult.pin,
          packageLabel: txResult.order.durationLabel || 'Practice PIN',
          amountNgn: Number(txResult.order.amountNgn || 0),
          durationDays: Number(txResult.order.durationDays || 1),
          buyerName: txResult.order.buyerName,
          buyerPhone: phoneForIndex || txResult.order.buyerPhoneMasked,
          buyerEmail: txResult.order.buyerEmail,
          reference,
          provider: 'PAYSTACK',
        });
        smsDelivered = delivery.smsDelivered;
        emailDelivered = delivery.emailDelivered;
      }

      return {
        ok: true,
        pin: txResult.pin,
        order: txResult.order,
        alreadyIssued: txResult.alreadyIssued,
        smsDelivered,
        emailDelivered,
      };
    } finally {
      releaseInFlightLock(lockKey);
    }
  }

  // 4. Public WAEC Buy PIN Config (Dynamic Pricing + Same Live Public Key)
  app.get('/api/waec-pins/buy-config', async (_req: express.Request, res: express.Response) => {
    try {
      const db = getServerDb();
      const [pricing, publicKey] = await Promise.all([
        loadAuthoritativePricing(db),
        getConfiguredPublicPaystackKey(db),
      ]);
      const secretConfigured = Boolean(getServerPaystackSecretKey());
      return res.json({
        ok: true,
        pricing,
        publicKey,
        secretConfigured,
        mode: 'LIVE',
      });
    } catch (err: any) {
      console.error('[WAEC Buy Config Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load WAEC Paystack PIN pricing config.' });
    }
  });

  // 5. Prepare Live Paystack Checkout for WAEC PIN
  app.post('/api/waec-pins/paystack/prepare', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`waec_pin_prepare_${ip}`, 25, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const packageId = String(req.body?.packageId || '').trim();
      const buyerName = String(req.body?.name || '').trim().slice(0, 120);
      const phoneRaw = String(req.body?.phone || '').trim().slice(0, 40);
      const emailRaw = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);

      if (!buyerName || buyerName.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your Name.' });
      }
      const cleanDigits = normalizeWaecNigerianPhoneDigits(phoneRaw);
      if (!cleanDigits || cleanDigits.length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid Phone Number.' });
      }

      const db = getServerDb();
      const pricing = await loadAuthoritativePricing(db);
      const pkg = findWaecPinPackageById(packageId, pricing);
      if (!pkg) {
        return res.status(400).json({ ok: false, message: 'Selected WAEC PIN package is invalid.' });
      }

      if (pkg.type === 'CENTRE' && (!emailRaw || !emailRaw.includes('@'))) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid Email for Centre PIN receipt.' });
      }

      const publicKey = await getConfiguredPublicPaystackKey(db);
      const secretKey = getServerPaystackSecretKey();
      if (!publicKey || !secretKey) {
        return res.status(503).json({
          ok: false,
          message: 'Paystack Live payment is being configured. Contact EFADO Admin.',
        });
      }

      const reference = generatePaystackWaecRefServer();
      const nowIso = new Date().toISOString();
      const paystackEmail =
        emailRaw && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)
          ? emailRaw
          : `waec.student.${cleanDigits}@buyer.e-fado.com`;

      const pendingOrder: WaecPaystackPinOrderRecord = {
        reference,
        pin: null,
        type: pkg.type,
        packageId: pkg.id,
        amountNgn: pkg.priceNgn,
        durationDays: pkg.durationDays,
        durationLabel: pkg.durationLabel,
        maxStudents: pkg.maxStudents,
        buyerName,
        buyerPhoneMasked: maskPhoneNumber(phoneRaw),
        buyerEmail: paystackEmail,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        failureReason: null,
        webhookDelivered: false,
        createdAt: nowIso,
        paidAt: null,
        updatedAt: nowIso,
      };

      await db.collection('waec_cbt_paystack_orders').doc(reference).set(pendingOrder);
      await indexReferenceForPhone(db, phoneRaw, reference);

      return res.json({
        ok: true,
        reference,
        publicKey,
        currency: 'NGN',
        amountNgn: pkg.priceNgn,
        amountKobo: Math.round(pkg.priceNgn * 100),
        email: paystackEmail,
        package: pkg,
        metadata: {
          purpose: 'efado_waec_cbt_pin',
          packageId: pkg.id,
          pinType: pkg.type,
          durationLabel: pkg.durationLabel,
          durationDays: pkg.durationDays,
          maxStudents: pkg.maxStudents,
          expectedPriceNgn: pkg.priceNgn,
          buyerName,
          buyerPhone: phoneRaw,
          buyerEmail: paystackEmail,
          reference,
        },
      });
    } catch (err: any) {
      console.error('[WAEC PIN Prepare Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not initialize Paystack checkout.' });
    }
  });

  // 6. Server-Side Paystack Verification & Atomic WAEC PIN Generation
  app.post('/api/waec-pins/paystack/verify', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`waec_pin_verify_${ip}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const reference = String(req.body?.reference || '').trim().toUpperCase();
      if (!PAYSTACK_WAEC_PIN_REF_REGEX.test(reference)) {
        return res.status(400).json({
          ok: false,
          confirmed: false,
          message: 'Payment not confirmed. If money was deducted, contact support with reference.',
        });
      }

      const db = getServerDb();
      const orderRef = db.collection('waec_cbt_paystack_orders').doc(reference);
      const existingSnap = await orderRef.get();
      if (docExists(existingSnap)) {
        const existingOrder = existingSnap.data() as WaecPaystackPinOrderRecord;
        if (existingOrder.status === 'SUCCESS' && existingOrder.pin) {
          return res.json({
            ok: true,
            status: 'SUCCESS',
            pin: existingOrder.pin,
            order: existingOrder,
          });
        }
      }

      const verifyRes = await verifyTransactionWithPaystackApi(reference);
      if (!verifyRes.ok) {
        return res.status(502).json({
          ok: false,
          networkError: true,
          message: 'Checking payment... Please wait. Do not pay again.',
        });
      }

      if (verifyRes.apiStatus !== 'success') {
        if (
          verifyRes.apiStatus === 'failed' ||
          verifyRes.apiStatus === 'reversed' ||
          verifyRes.apiStatus === 'abandoned'
        ) {
          if (docExists(existingSnap)) {
            await orderRef
              .update({
                status: 'FAILED',
                paymentStatus: 'FAILED',
                failureReason: verifyRes.gatewayResponse || `Paystack status: ${verifyRes.apiStatus}`,
                updatedAt: new Date().toISOString(),
              })
              .catch(() => {});
          }
        }
        return res.status(402).json({
          ok: false,
          confirmed: false,
          message: 'Payment not confirmed. If money was deducted, contact support with reference.',
        });
      }

      const issued = await issueIdempotentWaecPinFromPaystack({
        db,
        reference,
        verifiedAmountKobo: Number(verifyRes.amountKobo || 0),
        verifiedCurrency: String(verifyRes.currency || 'NGN'),
        verifiedPaidAt: verifyRes.paidAt || null,
        verifiedChannel: verifyRes.channel,
        metadata: verifyRes.metadata,
        customerEmail: verifyRes.customerEmail,
        fromWebhook: false,
      });

      if (!issued.ok || !issued.pin) {
        return res.status(400).json({
          ok: false,
          confirmed: false,
          message:
            issued.errorMessage || 'Payment not confirmed. If money was deducted, contact support with reference.',
        });
      }

      return res.json({
        ok: true,
        status: 'SUCCESS',
        pin: issued.pin,
        order: issued.order,
        smsDelivered: Boolean(issued.smsDelivered),
        emailDelivered: Boolean(issued.emailDelivered),
      });
    } catch (err: any) {
      console.error('[WAEC PIN Verify Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        networkError: true,
        message: 'Checking payment... Please wait. Do not pay again.',
      });
    }
  });

  // 7. WAEC Paystack Webhook
  app.post('/api/waec-pins/paystack-webhook', async (req: express.Request, res: express.Response) => {
    try {
      const secret = getServerPaystackSecretKey();
      const signature = String(req.headers['x-paystack-signature'] || '').trim();
      const rawBody: Buffer | string = (req as any).rawBody || JSON.stringify(req.body || {});

      if (!secret || !signature || !rawBody) {
        return res.status(401).json({ ok: false, message: 'Invalid webhook signature' });
      }

      const computedHash = crypto
        .createHmac('sha512', secret)
        .update(typeof rawBody === 'string' ? rawBody : Buffer.from(rawBody))
        .digest('hex');

      const hashBuf = Buffer.from(computedHash, 'utf8');
      const sigBuf = Buffer.from(signature, 'utf8');
      if (hashBuf.length !== sigBuf.length || !crypto.timingSafeEqual(hashBuf, sigBuf)) {
        return res.status(401).json({ ok: false, message: 'Invalid webhook signature' });
      }

      let payload: any = req.body;
      if (!payload || typeof payload !== 'object' || Object.keys(payload).length === 0) {
        try {
          payload = JSON.parse(typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8'));
        } catch {
          payload = {};
        }
      }

      const event = String(payload?.event || '');
      const data = payload?.data || {};
      const reference = String(data?.reference || '').trim().toUpperCase();

      if (event !== 'charge.success' || !reference) {
        return res.status(200).json({ ok: true, ignored: true });
      }

      const result = await centralPaymentAndAccessEngine({
        reference,
        gateway: 'paystack',
        fromWebhook: true,
        webhookPayload: data,
      });

      return res.status(200).json({
        ok: true,
        processed: result.ok,
        productType: result.productType,
        alreadyVerified: result.alreadyVerified,
      });
    } catch (err: any) {
      console.error('[WAEC Paystack Webhook Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Webhook processing error' });
    }
  });

  // 8. My WAEC PINs Lookup (/waec/my-pins) by Buyer Phone Number (+ optional local refs)
  app.post('/api/waec-pins/my-pins', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`waec_my_pins_${ip}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const phoneRaw = String(req.body?.phone || '').trim().slice(0, 40);
      const emailRaw = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);
      const singleRef = String(req.body?.reference || '').trim().toUpperCase();
      const extraRefs: string[] = Array.isArray(req.body?.references)
        ? req.body.references
            .map((r: unknown) => String(r || '').trim().toUpperCase())
            .filter((r: string) => PAYSTACK_WAEC_PIN_REF_REGEX.test(r))
            .slice(0, 20)
        : [];
      if (singleRef && PAYSTACK_WAEC_PIN_REF_REGEX.test(singleRef) && !extraRefs.includes(singleRef)) {
        extraRefs.unshift(singleRef);
      }

      const db = getServerDb();
      const refSet = new Set<string>(extraRefs);

      if (phoneRaw) {
        const hashes = getPhoneLookupHashes(phoneRaw);
        for (const h of hashes) {
          const idxSnap = await db.collection('waec_cbt_phone_pins').doc(h).get();
          if (docExists(idxSnap) && Array.isArray(idxSnap.data()?.references)) {
            for (const r of idxSnap.data().references) {
              if (PAYSTACK_WAEC_PIN_REF_REGEX.test(String(r))) {
                refSet.add(String(r));
              }
            }
          }
        }
      }

      const refs = Array.from(refSet).slice(0, 40);
      const items: WaecMyPinListItem[] = [];
      const seenPins = new Set<string>();
      let hasReadyWebhookPin = false;

      for (const ref of refs) {
        const orderSnap = await db.collection('waec_cbt_paystack_orders').doc(ref).get();
        if (!docExists(orderSnap)) continue;
        let order = orderSnap.data() as WaecPaystackPinOrderRecord;

        if (order.status === 'PENDING' && !order.pin) {
          const check = await verifyTransactionWithPaystackApi(ref);
          if (check.ok && check.apiStatus === 'success') {
            const issued = await issueIdempotentWaecPinFromPaystack({
              db,
              reference: ref,
              verifiedAmountKobo: Number(check.amountKobo || 0),
              verifiedCurrency: String(check.currency || 'NGN'),
              verifiedPaidAt: check.paidAt || null,
              metadata: check.metadata,
              customerEmail: check.customerEmail,
              fromWebhook: true,
            });
            if (issued.ok && issued.order) {
              order = issued.order;
            }
          }
        }

        if (order.status !== 'SUCCESS' || !order.pin || seenPins.has(order.pin)) continue;
        seenPins.add(order.pin);

        let pinStatus: WaecPinStatus = 'UNUSED';
        let expiresAt: string | null = null;
        let activatedAt: string | null = null;
        let usedCount = 0;

        try {
          const pinSnap = await db.collection('waec_cbt_pins').doc(order.pin).get();
          if (docExists(pinSnap)) {
            const pinRec = pinSnap.data() as WaecPinRecord;
            pinStatus = pinRec.status || 'UNUSED';
            expiresAt = pinRec.expiresAt || null;
            activatedAt = pinRec.activatedAt || null;
            usedCount = Number(pinRec.usedCount || 0);
            if (expiresAt && Date.now() >= new Date(expiresAt).getTime()) {
              pinStatus = 'EXPIRED';
            }
          }
        } catch {
          // Keep defaults if read fails
        }

        if (order.webhookDelivered && pinStatus === 'UNUSED') {
          hasReadyWebhookPin = true;
        }

        items.push({
          pin: order.pin,
          type: order.type,
          priceNgn: order.amountNgn,
          durationDays: order.durationDays,
          durationLabel: order.durationLabel,
          maxStudents: order.maxStudents,
          usedCount,
          status: pinStatus,
          buyerName: order.buyerName,
          buyerPhoneMasked: order.buyerPhoneMasked,
          paystackReference: order.reference,
          expiresAt,
          activatedAt,
          createdAt: order.paidAt || order.createdAt,
          webhookDelivered: Boolean(order.webhookDelivered),
        });
      }

      if (phoneRaw || emailRaw || singleRef) {
        const central = await lookupUserAccess({
          phone: phoneRaw,
          email: emailRaw,
          reference: singleRef,
          sector: 'WAEC',
        }).catch(() => null);
        if (central?.pins?.length) {
          for (const p of central.pins) {
            const code = String(p.pin || '').trim();
            if (!code || seenPins.has(code)) continue;
            seenPins.add(code);
            items.push({
              pin: code,
              type: p.type === 'CENTRE' ? 'CENTRE' : 'SINGLE',
              priceNgn: Number(p.priceNgn || 0),
              durationDays: Number(p.durationDays || 30),
              durationLabel: String(p.durationLabel || '30 Days Practice'),
              maxStudents: Number(p.maxStudents || 1),
              usedCount: Number(p.usedCount || 0),
              status: (p.status || 'UNUSED') as WaecPinStatus,
              buyerName: String(p.buyerName || 'EFADO Student'),
              buyerPhoneMasked: String(p.buyerPhoneMasked || ''),
              paystackReference: String(p.paystackReference || p.orderReference || ''),
              expiresAt: p.expiresAt || null,
              activatedAt: p.activatedAt || null,
              createdAt: String(p.createdAt || new Date().toISOString()),
              webhookDelivered: true,
            });
          }
        }
      }

      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return res.json({
        ok: true,
        pins: items,
        hasReadyWebhookPin,
      });
    } catch (err: any) {
      console.error('[WAEC My PINs Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load your WAEC PINs right now.' });
    }
  });

  // 9. Admin Overview (Bearer Auth)
  app.get('/api/waec-pins/admin/overview', async (req: express.Request, res: express.Response) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser || !isWaecPinAdmin({ email: authUser.email })) {
        return res.status(403).json({ ok: false, message: 'WAEC Admin authentication required.' });
      }

      const db = getServerDb();
      const [pricing, publicKey] = await Promise.all([
        loadAuthoritativePricing(db),
        getConfiguredPublicPaystackKey(db),
      ]);

      const secret = getServerPaystackSecretKey();
      const secretSource = runtimeAdminPaystackSecret ? 'admin_override' : secret ? 'env' : 'missing';

      let orders: WaecPaystackPinOrderRecord[] = [];
      try {
        const ordersSnap = await db.collection('waec_cbt_paystack_orders').get();
        orders = (ordersSnap.docs || [])
          .map((d: any) => d.data() as WaecPaystackPinOrderRecord)
          .sort(
            (a: WaecPaystackPinOrderRecord, b: WaecPaystackPinOrderRecord) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      } catch {
        // Admin client fallback
      }

      const now = new Date();
      const todayKey = now.toISOString().slice(0, 10);
      const monthKey = now.toISOString().slice(0, 7);
      let salesTodayNgn = 0;
      let salesMonthNgn = 0;
      let salesTodayCount = 0;
      let salesMonthCount = 0;

      for (const ord of orders) {
        if (ord.status !== 'SUCCESS') continue;
        const dateStr = String(ord.paidAt || ord.createdAt || '');
        if (dateStr.startsWith(todayKey)) {
          salesTodayNgn += Number(ord.amountNgn || 0);
          salesTodayCount += 1;
        }
        if (dateStr.startsWith(monthKey)) {
          salesMonthNgn += Number(ord.amountNgn || 0);
          salesMonthCount += 1;
        }
      }

      return res.json({
        ok: true,
        pricing,
        paystackSettings: {
          publicKey,
          secretConfigured: Boolean(secret),
          secretMasked: maskSecretPreview(secret),
          secretSource,
        },
        salesSummary: {
          salesTodayNgn,
          salesTodayCount,
          salesMonthNgn,
          salesMonthCount,
        },
        orders,
      });
    } catch (err: any) {
      console.error('[WAEC Admin Overview Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load WAEC admin overview.' });
    }
  });

  // ==========================================================================
  // WAEC BOSS CONTROL ADMIN DASHBOARD (/api/waec-admin/*)
  // ==========================================================================

  const WAEC_ADMIN_SESSION_COOKIE = 'efado_waec_admin_session';
  const WAEC_ADMIN_SESSION_SECRET = (() => {
    const explicit = String(process.env.WAEC_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '').trim();
    if (explicit) return explicit;
    const seed = [
      process.env.WAEC_ADMIN_PASSWORD,
      process.env.WAEC_ADMIN_SECRET_CODE,
      process.env.JAMB_ADMIN_PASSWORD,
      process.env.JAMB_PIN_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_SECRET_CODE,
      process.env.SECRET_ADMIN_CODE,
      process.env.PAYSTACK_SECRET_KEY,
      process.env.FIREBASE_PROJECT_ID,
    ]
      .filter(Boolean)
      .join(':');
    if (seed) {
      return crypto.createHash('sha256').update(`efado_waec_admin_sess:${seed}`).digest('hex');
    }
    return crypto.randomBytes(32).toString('hex');
  })();
  const WAEC_ADMIN_LOCKOUT_MS = 15 * 60 * 1000;
  const WAEC_ADMIN_MAX_FAILED_ATTEMPTS = 3;

  const waecAdminLoginAttempts = new Map<string, { attempts: number; lockedUntil: number }>();
  const revokedWaecAdminTokenJtis = new Set<string>();

  interface StoredWaecAdminCredentialRecord {
    email: string;
    passwordHash: string;
    secretCodeHash: string;
    claimedAt: string;
  }
  let runtimeClaimedWaecAdminCreds: StoredWaecAdminCredentialRecord | null = null;

  function hashSecretScrypt(value: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(value, salt, 64).toString('hex');
    return `scrypt:${salt}:${derived}`;
  }

  function verifySecretScrypt(candidate: string, storedHash: string): boolean {
    if (!candidate || !storedHash) return false;
    const parts = storedHash.split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const [, salt, hexDigest] = parts;
    if (!salt || !hexDigest) return false;
    const candidateBuf = crypto.scryptSync(candidate, salt, 64);
    const expectedBuf = Buffer.from(hexDigest, 'hex');
    if (candidateBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(candidateBuf, expectedBuf);
  }

  function timingSafeEqualString(a: string, b: string): boolean {
    const aBuf = crypto.createHash('sha256').update(a).digest();
    const bBuf = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(aBuf, bBuf);
  }

  function getEnvWaecAdminCredentials(): { password: string; secretCode: string; email?: string } | null {
    const password = String(
      process.env.WAEC_ADMIN_PASSWORD ||
        process.env.WAEC_PIN_ADMIN_PASSWORD ||
        process.env.JAMB_ADMIN_PASSWORD ||
        process.env.JAMB_PIN_ADMIN_PASSWORD ||
        ''
    ).trim();
    const secretCode = String(
      process.env.WAEC_ADMIN_SECRET_CODE ||
        process.env.WAEC_PIN_ADMIN_SECRET_CODE ||
        process.env.JAMB_ADMIN_SECRET_CODE ||
        process.env.JAMB_PIN_ADMIN_SECRET_CODE ||
        process.env.SECRET_ADMIN_CODE ||
        ''
    ).trim();
    const email = String(
      process.env.WAEC_ADMIN_EMAIL ||
        process.env.WAEC_PIN_ADMIN_EMAIL ||
        process.env.JAMB_ADMIN_EMAIL ||
        ''
    )
      .trim()
      .toLowerCase();
    if (password && secretCode) {
      return { password, secretCode, ...(email ? { email } : {}) };
    }
    return null;
  }

  async function loadStoredWaecAdminCredentials(
    db: any
  ): Promise<StoredWaecAdminCredentialRecord | null> {
    if (runtimeClaimedWaecAdminCreds) return runtimeClaimedWaecAdminCreds;
    try {
      const snap = await db.collection('waec_cbt_settings').doc('admin_credentials').get();
      if (docExists(snap)) {
        const data = snap.data() as StoredWaecAdminCredentialRecord;
        if (data?.passwordHash && data?.secretCodeHash && data?.email) {
          runtimeClaimedWaecAdminCreds = data;
          return data;
        }
      }
    } catch {
      // Expected if Starter Tier rules lock admin_credentials
    }
    return null;
  }

  async function isWaecAdminAuthConfigured(db: any): Promise<boolean> {
    if (getEnvWaecAdminCredentials()) return true;
    const stored = await loadStoredWaecAdminCredentials(db);
    return Boolean(stored);
  }

  function createWaecAdminSessionToken(email: string): { token: string; exp: number; jti: string } {
    const jti = crypto.randomBytes(12).toString('hex');
    const exp = Date.now() + 12 * 60 * 60 * 1000;
    const payloadObj = { email: email.toLowerCase(), exp, jti, role: 'waec_boss_admin' };
    const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', WAEC_ADMIN_SESSION_SECRET)
      .update(payloadB64)
      .digest('base64url');
    return { token: `efwadm_${payloadB64}.${sig}`, exp, jti };
  }

  function parseAndVerifyWaecAdminToken(rawToken?: string | null): {
    email: string;
    exp: number;
    jti: string;
  } | null {
    if (!rawToken || !rawToken.startsWith('efwadm_')) return null;
    const body = rawToken.slice('efwadm_'.length);
    const dotIdx = body.indexOf('.');
    if (dotIdx <= 0) return null;
    const payloadB64 = body.slice(0, dotIdx);
    const sig = body.slice(dotIdx + 1);
    const expectedSig = crypto
      .createHmac('sha256', WAEC_ADMIN_SESSION_SECRET)
      .update(payloadB64)
      .digest('base64url');
    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    try {
      const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
      if (!parsed || parsed.role !== 'waec_boss_admin' || !parsed.email || !parsed.exp || !parsed.jti) {
        return null;
      }
      if (Date.now() > Number(parsed.exp) || revokedWaecAdminTokenJtis.has(String(parsed.jti))) {
        return null;
      }
      if (!isWaecPinAdmin({ email: parsed.email })) return null;
      return { email: String(parsed.email), exp: Number(parsed.exp), jti: String(parsed.jti) };
    } catch {
      return null;
    }
  }

  function extractCookie(req: express.Request, name: string): string {
    const rawCookie = String(req.headers.cookie || '');
    if (!rawCookie) return '';
    const parts = rawCookie.split(';');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx <= 0) continue;
      const k = part.slice(0, idx).trim();
      if (k === name) {
        return decodeURIComponent(part.slice(idx + 1).trim());
      }
    }
    return '';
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

  function emitWaecAdminSessionCookie(res: express.Response, token: string): void {
    const cookieStr = `${WAEC_ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=43200`;
    res.setHeader('Set-Cookie', cookieStr);
  }

  function clearWaecAdminSessionCookie(res: express.Response): void {
    res.setHeader(
      'Set-Cookie',
      `${WAEC_ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
    );
  }

  function verifyWaecAdminRequestSession(
    req: express.Request,
    requireCsrfOnCookie: boolean
  ): { email: string; exp: number; jti: string; authSource: 'header' | 'cookie' } | null {
    const authHeader = String(req.headers['x-admin-session'] || req.headers.authorization || '').trim();
    if (authHeader.startsWith('Bearer efwadm_')) {
      const verified = parseAndVerifyWaecAdminToken(authHeader.slice('Bearer '.length).trim());
      if (verified) return { ...verified, authSource: 'header' };
    } else if (authHeader.startsWith('efwadm_')) {
      const verified = parseAndVerifyWaecAdminToken(authHeader);
      if (verified) return { ...verified, authSource: 'header' };
    }

    const cookieToken = extractCookie(req, WAEC_ADMIN_SESSION_COOKIE);
    if (cookieToken) {
      if (requireCsrfOnCookie) {
        const xrw = String(req.headers['x-requested-with'] || '');
        const originHeader = String(req.headers.origin || '');
        const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '');
        let originMatchesHost = false;
        if (originHeader && expectedHost) {
          try {
            originMatchesHost = new URL(originHeader).host === expectedHost;
          } catch {
            originMatchesHost = false;
          }
        }
        if (xrw !== 'EFADO-WAEC-Admin' && xrw !== 'EFADO-Admin' && !originMatchesHost) {
          return null;
        }
      }
      const verified = parseAndVerifyWaecAdminToken(cookieToken);
      if (verified) return { ...verified, authSource: 'cookie' };
    }

    return null;
  }

  registerBossAdminSessionVerifier(verifyWaecAdminRequestSession);

  function maskSecretLast4Only(secret: string): string {
    if (!secret) return '';
    if (secret.length <= 4) return '****';
    return `************${secret.slice(-4)}`;
  }

  function getLockoutState(key: string): { locked: boolean; remainingSec: number } {
    const entry = waecAdminLoginAttempts.get(key);
    if (!entry) return { locked: false, remainingSec: 0 };
    if (entry.lockedUntil && Date.now() < entry.lockedUntil) {
      return {
        locked: true,
        remainingSec: Math.max(1, Math.ceil((entry.lockedUntil - Date.now()) / 1000)),
      };
    }
    if (entry.lockedUntil && Date.now() >= entry.lockedUntil) {
      waecAdminLoginAttempts.delete(key);
    }
    return { locked: false, remainingSec: 0 };
  }

  function recordFailedAttempt(key: string): { locked: boolean; remainingAttempts: number } {
    const prev = waecAdminLoginAttempts.get(key) || { attempts: 0, lockedUntil: 0 };
    const nextAttempts = prev.attempts + 1;
    if (nextAttempts >= WAEC_ADMIN_MAX_FAILED_ATTEMPTS) {
      waecAdminLoginAttempts.set(key, {
        attempts: nextAttempts,
        lockedUntil: Date.now() + WAEC_ADMIN_LOCKOUT_MS,
      });
      return { locked: true, remainingAttempts: 0 };
    }
    waecAdminLoginAttempts.set(key, { attempts: nextAttempts, lockedUntil: 0 });
    return { locked: false, remainingAttempts: WAEC_ADMIN_MAX_FAILED_ATTEMPTS - nextAttempts };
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

  // 10. WAEC Boss Control Auth Status
  app.get('/api/waec-admin/auth-status', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    try {
      const db = getServerDb();
      const configured = await isWaecAdminAuthConfigured(db);
      const session = verifyWaecAdminRequestSession(req, false);
      const ip = getClientIp(req);
      const lockState = getLockoutState(`ip:${ip}`);
      return res.json({
        ok: true,
        configured,
        authenticated: Boolean(session),
        adminEmail: session?.email || null,
        locked: lockState.locked,
        lockoutRemainingSec: lockState.remainingSec,
      });
    } catch {
      return res.status(500).json({ ok: false, message: 'Could not check WAEC admin status.' });
    }
  });

  // 11. First-Run One-Time WAEC Admin Setup
  app.post('/api/waec-admin/setup', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    try {
      const db = getServerDb();
      const alreadyConfigured = await isWaecAdminAuthConfigured(db);
      if (alreadyConfigured) {
        return res.status(409).json({
          ok: false,
          message: 'WAEC Admin credentials are already configured. Please log in normally.',
        });
      }

      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '').trim();
      const secretCode = String(req.body?.secretCode || '').trim();

      if (!email || !isWaecPinAdmin({ email })) {
        return res.status(403).json({
          ok: false,
          message: 'Only an authorized EFADO Admin email can claim WAEC Boss Control.',
        });
      }
      if (password.length < 8) {
        return res.status(400).json({
          ok: false,
          message: 'Password must be at least 8 characters.',
        });
      }
      if (secretCode.length < 4) {
        return res.status(400).json({
          ok: false,
          message: 'Secret Admin Code must be at least 4 characters.',
        });
      }

      const creds: StoredWaecAdminCredentialRecord = {
        email,
        passwordHash: hashSecretScrypt(password),
        secretCodeHash: hashSecretScrypt(secretCode),
        claimedAt: new Date().toISOString(),
      };
      runtimeClaimedWaecAdminCreds = creds;
      try {
        await db.collection('waec_cbt_settings').doc('admin_credentials').set(creds);
      } catch {
        // Starter Tier preview fallback persists in memory for server lifetime
      }

      const session = createWaecAdminSessionToken(email);
      emitWaecAdminSessionCookie(res, session.token);

      return res.json({
        ok: true,
        adminEmail: email,
        token: session.token,
        expiresAt: session.exp,
      });
    } catch (err: any) {
      console.error('[WAEC Admin Setup Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not configure WAEC admin credentials.' });
    }
  });

  // 12. WAEC Admin Login (/waec-admin/login) - Email + Password + Secret Admin Code + 3-Attempt 15-Min Lockout
  app.post('/api/waec-admin/login', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    try {
      const ip = getClientIp(req);
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const secretCode = String(req.body?.secretCode || '');

      const ipLockKey = `ip:${ip}`;
      const emailLockKey = `email:${ip}:${email || 'anon'}`;

      const ipLock = getLockoutState(ipLockKey);
      const emailLock = getLockoutState(emailLockKey);
      if (ipLock.locked || emailLock.locked) {
        return res.status(429).json({
          ok: false,
          locked: true,
          remainingSec: Math.max(ipLock.remainingSec, emailLock.remainingSec),
          message: 'Too many attempts. Try again later.',
        });
      }

      const db = getServerDb();
      const envCreds = getEnvWaecAdminCredentials();
      const storedCreds = await loadStoredWaecAdminCredentials(db);

      if (!envCreds && !storedCreds) {
        return res.status(400).json({
          ok: false,
          needsSetup: true,
          message: 'WAEC Admin credentials not configured yet. Complete first-time setup.',
        });
      }

      const emailAllowed = Boolean(
        email && (isWaecPinAdmin({ email }) || (envCreds?.email && email === envCreds.email))
      );
      let credentialsMatch = false;

      if (envCreds) {
        credentialsMatch =
          emailAllowed &&
          timingSafeEqualString(password.trim(), envCreds.password) &&
          timingSafeEqualString(secretCode.trim(), envCreds.secretCode);
      } else if (storedCreds) {
        credentialsMatch =
          emailAllowed &&
          email === storedCreds.email &&
          verifySecretScrypt(password.trim(), storedCreds.passwordHash) &&
          verifySecretScrypt(secretCode.trim(), storedCreds.secretCodeHash);
      }

      if (!credentialsMatch) {
        const ipRes = recordFailedAttempt(ipLockKey);
        const emailRes = recordFailedAttempt(emailLockKey);
        if (ipRes.locked || emailRes.locked) {
          return res.status(429).json({
            ok: false,
            locked: true,
            remainingSec: Math.ceil(WAEC_ADMIN_LOCKOUT_MS / 1000),
            message: 'Too many attempts. Try again later.',
          });
        }
        const rem = Math.min(ipRes.remainingAttempts, emailRes.remainingAttempts);
        return res.status(401).json({
          ok: false,
          locked: false,
          remainingAttempts: rem,
          message: `Invalid Email, Password, or Secret Admin Code. ${rem} attempt${rem === 1 ? '' : 's'} remaining before 15-minute lock.`,
        });
      }

      waecAdminLoginAttempts.delete(ipLockKey);
      waecAdminLoginAttempts.delete(emailLockKey);

      const session = createWaecAdminSessionToken(email);
      emitWaecAdminSessionCookie(res, session.token);

      return res.json({
        ok: true,
        adminEmail: email,
        token: session.token,
        expiresAt: session.exp,
      });
    } catch (err: any) {
      console.error('[WAEC Admin Login Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'WAEC Admin login failed. Please try again.' });
    }
  });

  // 13. Check Current WAEC Admin Session
  app.get('/api/waec-admin/session', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, false);
    if (!session) {
      return res.status(401).json({ ok: false, authenticated: false, message: 'WAEC Admin login required.' });
    }
    const refreshed = createWaecAdminSessionToken(session.email);
    emitWaecAdminSessionCookie(res, refreshed.token);
    return res.json({
      ok: true,
      authenticated: true,
      adminEmail: session.email,
      token: refreshed.token,
      expiresAt: refreshed.exp,
    });
  });

  // 14. WAEC Admin Logout
  app.post('/api/waec-admin/logout', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, false);
    if (session?.jti) {
      revokedWaecAdminTokenJtis.add(session.jti);
    }
    clearWaecAdminSessionCookie(res);
    return res.json({ ok: true });
  });

  // 15. WAEC Boss Control Full Data Overview
  app.get('/api/waec-admin/overview', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, false);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });
    }

    try {
      const db = getServerDb();
      const [pricing, publicKey] = await Promise.all([
        loadAuthoritativePricing(db),
        getConfiguredPublicPaystackKey(db),
      ]);
      const activeSecret = getServerPaystackSecretKey();

      let needsClientFirestoreSync = false;
      let pins: WaecPinRecord[] = [];
      let students: WaecPinStudentRecord[] = [];
      let orders: WaecPaystackPinOrderRecord[] = [];
      let vendors: WaecVendorRecord[] = [];
      let blockedDevices: WaecBlockedDeviceRecord[] = [];

      try {
        const [pinsSnap, studentsSnap, ordersSnap, vendorsSnap, blockedSnap] = await Promise.all([
          db.collection('waec_cbt_pins').get(),
          db.collection('waec_cbt_pin_students').get(),
          db.collection('waec_cbt_paystack_orders').get(),
          db.collection('waec_cbt_vendors').get(),
          db.collection('waec_cbt_blocked_devices').get(),
        ]);

        pins = (pinsSnap.docs || [])
          .map((d: any) => d.data() as WaecPinRecord)
          .sort((a: WaecPinRecord, b: WaecPinRecord) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        students = (studentsSnap.docs || [])
          .map((d: any) => d.data() as WaecPinStudentRecord)
          .sort(
            (a: WaecPinStudentRecord, b: WaecPinStudentRecord) =>
              new Date(b.activatedAt).getTime() - new Date(a.activatedAt).getTime()
          );
        orders = (ordersSnap.docs || [])
          .map((d: any) => d.data() as WaecPaystackPinOrderRecord)
          .sort(
            (a: WaecPaystackPinOrderRecord, b: WaecPaystackPinOrderRecord) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        vendors = (vendorsSnap.docs || [])
          .map((d: any) => d.data() as WaecVendorRecord)
          .sort((a: WaecVendorRecord, b: WaecVendorRecord) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        blockedDevices = (blockedSnap.docs || []).map((d: any) => d.data() as WaecBlockedDeviceRecord);
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          needsClientFirestoreSync = true;
        } else {
          console.warn('[WAEC Boss Overview Firestore Notice]', fsErr?.message || fsErr);
        }
      }

      return res.json({
        ok: true,
        needsClientFirestoreSync,
        adminEmail: session.email,
        pricing,
        paystackSettings: {
          publicKey,
          secretConfigured: Boolean(activeSecret),
          secretMasked: maskSecretLast4Only(activeSecret),
          secretSource: runtimeAdminPaystackSecret ? 'admin_override' : activeSecret ? 'env' : 'missing',
        },
        pins,
        students,
        orders,
        vendors,
        blockedDevices,
      });
    } catch (err: any) {
      console.error('[WAEC Boss Overview Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load WAEC admin dashboard overview.' });
    }
  });

  // 16. Server-Side Generate Batch WAEC PINs
  app.post('/api/waec-admin/pins/generate', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) {
      return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });
    }

    try {
      const pinType = req.body?.type === 'CENTRE' ? 'CENTRE' : 'SINGLE';
      const qty = Math.min(500, Math.max(1, Math.floor(Number(req.body?.quantity) || 1)));
      const priceNgn = Math.max(0, Math.min(1000000, Math.round(Number(req.body?.priceNgn) || 0)));
      const durationDays = Math.max(1, Math.min(3650, Math.round(Number(req.body?.durationDays) || 30)));
      const maxStudents =
        pinType === 'SINGLE' ? 1 : Math.max(1, Math.min(5000, Math.round(Number(req.body?.maxStudents) || 10)));
      const durationLabel =
        String(req.body?.durationLabel || '').trim().slice(0, 120) ||
        (pinType === 'SINGLE'
          ? durationDays === 1
            ? '1 Day Practice'
            : `${durationDays} Days Practice`
          : `${maxStudents} Students`);
      const studentName = String(req.body?.studentName || req.body?.name || '').trim().slice(0, 120) || null;
      const phoneRaw = String(req.body?.phone || '').trim().slice(0, 40);
      const phoneNormalized = phoneRaw ? normalizeWaecNigerianPhoneDigits(phoneRaw) : null;
      const phoneMasked = phoneRaw ? maskPhoneNumber(phoneRaw) : null;

      const db = getServerDb();
      const nowIso = new Date().toISOString();
      const generated: WaecPinRecord[] = [];
      const seen = new Set<string>();

      while (generated.length < qty) {
        const candidate = generateServerWaecPinCode();
        if (seen.has(candidate)) continue;
        seen.add(candidate);
        generated.push({
          pin: candidate,
          pinCode: candidate,
          sector: 'WAEC',
          isUsed: false,
          type: pinType,
          priceNgn,
          durationDays,
          durationLabel,
          maxStudents,
          usedCount: 0,
          status: 'ACTIVE',
          deviceId: null,
          activatedByName: null,
          activatedByPhoneMasked: null,
          activatedAt: null,
          expiresAt: null,
          createdAt: nowIso,
          createdByEmail: session.email,
          source: 'ADMIN',
          paymentStatus: 'ADMIN_BATCH',
          paystackReference: null,
          studentName,
          buyerName: studentName,
          buyerPhoneNormalized: phoneNormalized || null,
          buyerPhoneMasked: phoneMasked,
        });
      }

      try {
        for (const rec of generated) {
          await db.collection('waec_cbt_pins').doc(rec.pin).set(rec);
        }
        return res.json({ ok: true, pins: generated });
      } catch (fsErr: any) {
        if (isPermissionDeniedError(fsErr)) {
          return res.status(409).json({
            ok: false,
            code: 'NEEDS_CLIENT_ADMIN_SYNC',
            preparedPins: generated,
            message: 'Sync Google Admin session to write generated WAEC PINs.',
          });
        }
        throw fsErr;
      }
    } catch (err: any) {
      console.error('[WAEC Admin Generate PINs Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Failed to generate WAEC PINs.' });
    }
  });

  // 17. Block / Unblock / Delete UNUSED or Unclaimed ACTIVE WAEC PIN
  app.post('/api/waec-admin/pins/block', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const pin = normalizeWaecPin(String(req.body?.pin || ''));
    const reason = String(req.body?.reason || 'Blocked by Admin').trim().slice(0, 240);
    if (!WAEC_PIN_REGEX.test(pin)) {
      return res.status(400).json({ ok: false, message: 'Invalid WAEC PIN code.' });
    }

    try {
      const db = getServerDb();
      const nowIso = new Date().toISOString();
      const pinRef = db.collection('waec_cbt_pins').doc(pin);
      const snap = await pinRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'WAEC PIN not found.' });
      }
      await pinRef.update({
        status: 'BLOCKED',
        blockedAt: nowIso,
        blockedReason: reason,
      });
      return res.json({ ok: true, pin, status: 'BLOCKED', blockedAt: nowIso });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({ ok: false, code: 'NEEDS_CLIENT_ADMIN_SYNC' });
      }
      return res.status(500).json({ ok: false, message: 'Could not block WAEC PIN.' });
    }
  });

  app.post('/api/waec-admin/pins/unblock', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const pin = normalizeWaecPin(String(req.body?.pin || ''));
    if (!WAEC_PIN_REGEX.test(pin)) {
      return res.status(400).json({ ok: false, message: 'Invalid WAEC PIN code.' });
    }

    try {
      const db = getServerDb();
      const pinRef = db.collection('waec_cbt_pins').doc(pin);
      const snap = await pinRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'WAEC PIN not found.' });
      }
      const rec = snap.data() as WaecPinRecord;
      const isExpired = Boolean(rec.expiresAt && Date.now() >= new Date(rec.expiresAt).getTime());
      const restoredStatus: WaecPinStatus = isExpired ? 'EXPIRED' : 'ACTIVE';

      await pinRef.update({
        status: restoredStatus,
        blockedAt: null,
        blockedReason: null,
      });
      return res.json({ ok: true, pin, status: restoredStatus });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({ ok: false, code: 'NEEDS_CLIENT_ADMIN_SYNC' });
      }
      return res.status(500).json({ ok: false, message: 'Could not unblock WAEC PIN.' });
    }
  });

  app.post('/api/waec-admin/pins/delete', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const pin = normalizeWaecPin(String(req.body?.pin || ''));
    if (!WAEC_PIN_REGEX.test(pin)) {
      return res.status(400).json({ ok: false, message: 'Invalid WAEC PIN code.' });
    }

    try {
      const db = getServerDb();
      const pinRef = db.collection('waec_cbt_pins').doc(pin);
      const snap = await pinRef.get();
      if (!docExists(snap)) {
        return res.status(404).json({ ok: false, message: 'WAEC PIN not found.' });
      }
      const rec = snap.data() as WaecPinRecord;
      if (
        (rec.status !== 'UNUSED' && rec.status !== 'ACTIVE') ||
        rec.isSold === true ||
        Number(rec.usedCount || 0) > 0 ||
        rec.isUsed
      ) {
        return res.status(400).json({ ok: false, message: 'Only unused WAEC PINs can be deleted.' });
      }
      await pinRef.delete();
      return res.json({ ok: true, pin });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({ ok: false, code: 'NEEDS_CLIENT_ADMIN_SYNC' });
      }
      return res.status(500).json({ ok: false, message: 'Could not delete WAEC PIN.' });
    }
  });

  // 18. Centre PIN Management: Add Extra Slots or Extend Expiry
  app.post('/api/waec-admin/centres/update', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const pin = normalizeWaecPin(String(req.body?.pin || ''));
    const addSlots = Math.max(0, Math.min(2000, Math.round(Number(req.body?.addSlots || 0))));
    const extendDays = Math.max(0, Math.min(730, Math.round(Number(req.body?.extendDays || 0))));

    if (!WAEC_PIN_REGEX.test(pin) || (addSlots === 0 && extendDays === 0)) {
      return res.status(400).json({ ok: false, message: 'Specify a valid Centre PIN and slots or days to add.' });
    }

    try {
      const db = getServerDb();
      const pinRef = db.collection('waec_cbt_pins').doc(pin);
      const snap = await pinRef.get();
      if (!docExists(snap)) return res.status(404).json({ ok: false, message: 'Centre PIN not found.' });

      const rec = snap.data() as WaecPinRecord;
      if (rec.type !== 'CENTRE') {
        return res.status(400).json({ ok: false, message: 'Selected PIN is not a Centre PIN.' });
      }

      const nextMaxStudents = Math.min(5000, Number(rec.maxStudents || 10) + addSlots);
      const nextDurationDays = Math.min(3650, Number(rec.durationDays || 90) + extendDays);
      let nextExpiresAt = rec.expiresAt;
      if (extendDays > 0) {
        const baseMs = rec.expiresAt
          ? Math.max(Date.now(), new Date(rec.expiresAt).getTime())
          : Date.now() + Number(rec.durationDays || 90) * 86_400_000;
        nextExpiresAt = new Date(baseMs + extendDays * 86_400_000).toISOString();
      }
      const nextStatus: WaecPinStatus =
        rec.status === 'BLOCKED'
          ? 'BLOCKED'
          : rec.status === 'EXPIRED' && nextExpiresAt && new Date(nextExpiresAt).getTime() > Date.now()
            ? Number(rec.usedCount || 0) > 0
              ? 'ACTIVE'
              : 'UNUSED'
            : rec.status;

      await pinRef.update({
        maxStudents: nextMaxStudents,
        durationDays: nextDurationDays,
        durationLabel: `${nextMaxStudents} Students`,
        expiresAt: nextExpiresAt,
        status: nextStatus,
      });

      return res.json({
        ok: true,
        pin,
        maxStudents: nextMaxStudents,
        durationDays: nextDurationDays,
        expiresAt: nextExpiresAt,
        status: nextStatus,
      });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({ ok: false, code: 'NEEDS_CLIENT_ADMIN_SYNC' });
      }
      return res.status(500).json({ ok: false, message: 'Could not update WAEC Centre PIN.' });
    }
  });

  // 19. Student Management: Block / Unblock Student
  app.post('/api/waec-admin/students/block', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const studentId = String(req.body?.studentId || '').trim();
    const pin = normalizeWaecPin(String(req.body?.pinCode || ''));
    const deviceId = sanitizeDeviceId(req.body?.deviceId);
    const studentName = String(req.body?.studentName || 'Student').trim().slice(0, 120);
    const block = req.body?.block !== false;
    const reason = String(req.body?.reason || 'Blocked by Admin for exam malpractice / policy violation')
      .trim()
      .slice(0, 240);

    if (!deviceId || !WAEC_PIN_REGEX.test(pin)) {
      return res.status(400).json({ ok: false, message: 'Valid student WAEC PIN and Device ID are required.' });
    }

    try {
      const db = getServerDb();
      const nowIso = new Date().toISOString();
      const pinRef = db.collection('waec_cbt_pins').doc(pin);
      const pinSnap = await pinRef.get();
      if (!docExists(pinSnap)) return res.status(404).json({ ok: false, message: 'WAEC PIN not found.' });
      const pinData = pinSnap.data() as WaecPinRecord;

      const deviceRef = db.collection('waec_cbt_blocked_devices').doc(deviceId);
      if (block) {
        await deviceRef.set({
          deviceId,
          pinCode: pin,
          studentName,
          reason,
          blockedAt: nowIso,
          blockedByEmail: session.email,
        });
        if (studentId) {
          await db
            .collection('waec_cbt_pin_students')
            .doc(studentId)
            .update({
              blocked: true,
              blockedAt: nowIso,
              blockedReason: reason,
            })
            .catch(() => {});
        }
        if (pinData.type === 'SINGLE') {
          await pinRef.update({
            status: 'BLOCKED',
            blockedAt: nowIso,
            blockedReason: reason,
          });
        }
      } else {
        await deviceRef.delete().catch(() => {});
        if (studentId) {
          await db
            .collection('waec_cbt_pin_students')
            .doc(studentId)
            .update({
              blocked: false,
              blockedAt: null,
              blockedReason: null,
            })
            .catch(() => {});
        }
        if (pinData.type === 'SINGLE' && pinData.status === 'BLOCKED') {
          const isExpired = Boolean(pinData.expiresAt && Date.now() >= new Date(pinData.expiresAt).getTime());
          await pinRef.update({
            status: isExpired ? 'EXPIRED' : 'ACTIVE',
            blockedAt: null,
            blockedReason: null,
          });
        }
      }

      return res.json({ ok: true, blocked: block, pin, deviceId });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({ ok: false, code: 'NEEDS_CLIENT_ADMIN_SYNC' });
      }
      return res.status(500).json({ ok: false, message: 'Could not update WAEC student block status.' });
    }
  });

  // 20. Re-Check Pending WAEC Paystack Transaction
  app.post('/api/waec-admin/transactions/recheck', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const reference = String(req.body?.reference || '').trim().toUpperCase();
    if (!PAYSTACK_WAEC_PIN_REF_REGEX.test(reference)) {
      return res.status(400).json({ ok: false, message: 'Invalid WAEC Paystack reference.' });
    }

    try {
      const db = getServerDb();
      const verifyRes = await verifyTransactionWithPaystackApi(reference);
      if (!verifyRes.ok) {
        return res.status(502).json({ ok: false, message: verifyRes.errorMessage || 'Paystack check failed.' });
      }

      if (verifyRes.apiStatus !== 'success') {
        if (
          verifyRes.apiStatus === 'failed' ||
          verifyRes.apiStatus === 'abandoned' ||
          verifyRes.apiStatus === 'reversed'
        ) {
          await db
            .collection('waec_cbt_paystack_orders')
            .doc(reference)
            .update({
              status: 'FAILED',
              paymentStatus: 'FAILED',
              failureReason: verifyRes.gatewayResponse || `Paystack: ${verifyRes.apiStatus}`,
              updatedAt: new Date().toISOString(),
            })
            .catch(() => {});
        }
        return res.json({
          ok: true,
          status:
            verifyRes.apiStatus === 'failed' || verifyRes.apiStatus === 'abandoned' ? 'FAILED' : 'PENDING',
          gatewayResponse: verifyRes.gatewayResponse,
          message: `Paystack status: ${verifyRes.apiStatus || 'pending'}`,
        });
      }

      const issued = await issueIdempotentWaecPinFromPaystack({
        db,
        reference,
        verifiedAmountKobo: Number(verifyRes.amountKobo || 0),
        verifiedCurrency: String(verifyRes.currency || 'NGN'),
        verifiedPaidAt: verifyRes.paidAt || null,
        verifiedChannel: verifyRes.channel,
        metadata: verifyRes.metadata,
        customerEmail: verifyRes.customerEmail,
        fromWebhook: false,
      });

      if (!issued.ok || !issued.pin) {
        return res.status(400).json({ ok: false, message: issued.errorMessage || 'Verification failed.' });
      }

      return res.json({
        ok: true,
        status: 'SUCCESS',
        pin: issued.pin,
        order: issued.order,
        message: `Payment verified! WAEC PIN ${issued.pin} issued.`,
      });
    } catch (err: any) {
      console.error('[WAEC Admin Recheck Tx Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not re-check Paystack payment.' });
    }
  });

  // 21. Admin Save Price Control & Paystack Live Settings (/waec-admin/settings)
  app.post('/api/waec-admin/settings', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    try {
      const db = getServerDb();
      const nowIso = new Date().toISOString();

      let needsClientSyncPricing: WaecPinPricingSettings | null = null;
      let needsClientSyncPubKey: { publicKey: string; updatedAt: string; updatedByEmail: string } | null = null;

      if (req.body?.pricing) {
        const merged = mergeWaecPinPricing({
          ...req.body.pricing,
          updatedAt: nowIso,
          updatedByEmail: session.email,
        });
        try {
          await db.collection('waec_cbt_settings').doc('pin_pricing').set(merged);
        } catch (fsErr: any) {
          if (isPermissionDeniedError(fsErr)) {
            needsClientSyncPricing = merged;
          } else {
            throw fsErr;
          }
        }
      }

      if (typeof req.body?.publicKey === 'string') {
        const cleanPub = cleanPaystackKey(req.body.publicKey);
        if (cleanPub.startsWith('pk_test_')) {
          return res.status(400).json({
            ok: false,
            message: 'LIVE PAYSTACK ONLY: Test public keys (pk_test_...) are not allowed.',
          });
        }
        if (cleanPub && !/^pk_live_[a-zA-Z0-9_-]+$/.test(cleanPub)) {
          return res.status(400).json({
            ok: false,
            message: 'Enter a valid Live Paystack Public Key starting with pk_live_...',
          });
        }
        if (cleanPub) {
          const pubPayload = {
            publicKey: cleanPub,
            updatedAt: nowIso,
            updatedByEmail: session.email,
          };
          try {
            await db.collection('waec_cbt_settings').doc('paystack_config').set(pubPayload);
          } catch (fsErr: any) {
            if (isPermissionDeniedError(fsErr)) {
              needsClientSyncPubKey = pubPayload;
            } else {
              throw fsErr;
            }
          }
        }
      }

      if (typeof req.body?.secretKey === 'string' && req.body.secretKey.trim()) {
        const cleanSec = cleanPaystackKey(req.body.secretKey);
        if (cleanSec.startsWith('sk_test_')) {
          return res.status(400).json({
            ok: false,
            message: 'LIVE PAYSTACK ONLY: Test secret keys (sk_test_...) are not allowed.',
          });
        }
        if (!/^sk_live_[a-zA-Z0-9_-]+$/.test(cleanSec)) {
          return res.status(400).json({
            ok: false,
            message: 'Enter a valid Live Paystack Secret Key starting with sk_live_...',
          });
        }
        runtimeAdminPaystackSecret = cleanSec;
      }

      const [pricing, publicKey] = await Promise.all([
        loadAuthoritativePricing(db),
        getConfiguredPublicPaystackKey(db),
      ]);
      const activeSecret = getServerPaystackSecretKey();

      return res.json({
        ok: true,
        needsClientFirestoreSync: Boolean(needsClientSyncPricing || needsClientSyncPubKey),
        clientSyncPayload: {
          pricing: needsClientSyncPricing,
          paystackConfig: needsClientSyncPubKey,
        },
        pricing: needsClientSyncPricing || pricing,
        paystackSettings: {
          publicKey: needsClientSyncPubKey?.publicKey || publicKey,
          secretConfigured: Boolean(activeSecret),
          secretMasked: maskSecretLast4Only(activeSecret),
          secretSource: runtimeAdminPaystackSecret ? 'admin_override' : activeSecret ? 'env' : 'missing',
        },
      });
    } catch (err: any) {
      console.error('[WAEC Boss Settings Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not save WAEC settings.' });
    }
  });

  // 22. Vendor Management: Create Vendor & Assign UNUSED WAEC PINs (/waec-admin/vendors)
  app.post('/api/waec-admin/vendors/create', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const vendorName = String(req.body?.vendorName || '').trim().slice(0, 120);
    const phone = String(req.body?.phone || '').trim().slice(0, 40);
    const location = String(req.body?.location || '').trim().slice(0, 160);

    if (vendorName.length < 2 || phone.length < 5 || location.length < 2) {
      return res.status(400).json({
        ok: false,
        message: 'Enter Vendor Name, Phone, and Location.',
      });
    }

    const nowIso = new Date().toISOString();
    const vendorId = `wvnd_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const accessCode = `WVND-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const vendorDoc: WaecVendorRecord = {
      id: vendorId,
      vendorName,
      phone,
      location,
      accessCode,
      createdAt: nowIso,
      updatedAt: nowIso,
      createdByEmail: session.email,
    };

    try {
      const db = getServerDb();
      await db.collection('waec_cbt_vendors').doc(vendorId).set(vendorDoc);
      return res.json({ ok: true, vendor: vendorDoc });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({
          ok: false,
          code: 'NEEDS_CLIENT_ADMIN_SYNC',
          preparedVendor: vendorDoc,
        });
      }
      return res.status(500).json({ ok: false, message: 'Could not create WAEC vendor.' });
    }
  });

  app.post('/api/waec-admin/vendors/assign-pins', async (req: express.Request, res: express.Response) => {
    setAdminCorsHeaders(req, res);
    const session = verifyWaecAdminRequestSession(req, true);
    if (!session) return res.status(401).json({ ok: false, message: 'WAEC Admin login required.' });

    const vendorId = String(req.body?.vendorId || '').trim();
    const vendorName = String(req.body?.vendorName || '').trim().slice(0, 120);
    const pinCodes: string[] = Array.isArray(req.body?.pins)
      ? req.body.pins
          .map((p: unknown) => normalizeWaecPin(String(p || '')))
          .filter((p: string) => WAEC_PIN_REGEX.test(p))
          .slice(0, 200)
      : [];

    if (!vendorId || pinCodes.length === 0) {
      return res.status(400).json({ ok: false, message: 'Select a Vendor and at least one UNUSED WAEC PIN.' });
    }

    try {
      const db = getServerDb();
      const vendorSnap = await db.collection('waec_cbt_vendors').doc(vendorId).get();
      if (!docExists(vendorSnap)) {
        return res.status(404).json({ ok: false, message: 'Vendor not found.' });
      }
      const vendor = vendorSnap.data() as WaecVendorRecord;
      const nowIso = new Date().toISOString();
      const assigned: string[] = [];

      for (const pin of pinCodes) {
        const pinRef = db.collection('waec_cbt_pins').doc(pin);
        const snap = await pinRef.get();
        if (!docExists(snap)) continue;
        const rec = snap.data() as WaecPinRecord;
        if (rec.status !== 'UNUSED' || rec.isSold === true) continue;
        await pinRef.update({
          vendorId: vendor.id,
          vendorName: vendor.vendorName || vendorName,
          assignedAt: nowIso,
        });
        assigned.push(pin);
      }

      return res.json({ ok: true, assignedPins: assigned, assignedAt: nowIso });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(409).json({ ok: false, code: 'NEEDS_CLIENT_ADMIN_SYNC' });
      }
      return res.status(500).json({ ok: false, message: 'Could not assign WAEC PINs to vendor.' });
    }
  });

  // 23. WAEC Vendor Portal Lookup
  app.post('/api/waec-pins/vendor-portal', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`waec_vendor_portal_${ip}`, 20, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many requests. Try again in ${rate.retryAfterSec}s.` });
      }

      const vendorId = String(req.body?.vendorId || '').trim();
      const accessCode = String(req.body?.accessCode || '').trim().toUpperCase();
      if (!vendorId || !accessCode) {
        return res.status(400).json({ ok: false, message: 'Vendor ID and Access Code are required.' });
      }

      const db = getServerDb();
      const vendorSnap = await db.collection('waec_cbt_vendors').doc(vendorId).get();
      if (!docExists(vendorSnap)) {
        return res.status(404).json({ ok: false, message: 'Vendor not found or access denied.' });
      }
      const vendor = vendorSnap.data() as WaecVendorRecord;
      if (!timingSafeEqualString(accessCode, String(vendor.accessCode || '').toUpperCase())) {
        return res.status(403).json({ ok: false, message: 'Invalid Vendor Access Code.' });
      }

      const pinsSnap = await db.collection('waec_cbt_pins').where('vendorId', '==', vendor.id).get();
      const vendorPins = (pinsSnap.docs || []).map((d: any) => d.data() as WaecPinRecord);

      return res.json({
        ok: true,
        vendor: {
          id: vendor.id,
          vendorName: vendor.vendorName,
          phone: vendor.phone,
          location: vendor.location,
        },
        pins: vendorPins,
      });
    } catch (err: any) {
      if (isPermissionDeniedError(err)) {
        return res.status(403).json({
          ok: false,
          message:
            'Direct Vendor Portal login requires Firebase Admin SDK enabled on server. Ask Admin to inspect Vendor View inside /waec-admin/vendors.',
        });
      }
      return res.status(500).json({ ok: false, message: 'Could not load vendor WAEC PINs.' });
    }
  });
}
