import type express from 'express';
import { getServerDb } from './server-firestore.js';
import { checkRateLimit, maskPhoneNumber } from './wallet-security.js';
import {
  JAMB_PIN_REGEX,
  normalizeJambPin,
  type JambPinRecord,
  type JambPinStudentRecord,
} from '../constants/jambPinConfig.js';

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

class PinVerificationError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function registerJambPinRoutes(app: express.Application): void {
  // 1. Online PIN Verification & Device-Bound Activation
  app.post('/api/jamb-pins/activate', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`jamb_pin_activate_${ip}`, 20, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many PIN attempts. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const name = String(req.body?.name || '').trim().slice(0, 120);
      const phoneRaw = String(req.body?.phone || '').trim().slice(0, 40);
      const pin = normalizeJambPin(String(req.body?.pin || ''));
      const deviceId = sanitizeDeviceId(req.body?.deviceId);

      if (!name || name.length < 2) {
        return res.status(400).json({ ok: false, message: 'Please enter your full name.' });
      }
      if (!phoneRaw || phoneRaw.length < 7) {
        return res.status(400).json({ ok: false, message: 'Please enter a valid phone number.' });
      }
      if (!JAMB_PIN_REGEX.test(pin)) {
        return res.status(400).json({ ok: false, message: 'Invalid PIN. Check and try again.' });
      }
      if (!deviceId || deviceId.length < 6) {
        return res.status(400).json({ ok: false, message: 'Device identifier is required for PIN security.' });
      }

      const db = getServerDb();
      const pinRef = db.collection('jamb_cbt_pins').doc(pin);
      const studentDocId = `${pin}_${deviceId}`;
      const studentRef = db.collection('jamb_cbt_pin_students').doc(studentDocId);

      // Fast check for Centre PIN already bound to this exact device (no duplicate seat consumption)
      const prePinSnap = await pinRef.get();
      if (!docExists(prePinSnap)) {
        return res.status(404).json({ ok: false, message: 'Invalid PIN. Check and try again.' });
      }
      const prePin = prePinSnap.data() as JambPinRecord;

      const nowMs = Date.now();
      if (prePin.expiresAt && nowMs >= new Date(prePin.expiresAt).getTime()) {
        return res.status(403).json({ ok: false, message: 'This PIN has expired. Buy new PIN.' });
      }
      if (prePin.status === 'EXPIRED') {
        return res.status(403).json({ ok: false, message: 'This PIN has expired. Buy new PIN.' });
      }

      if (prePin.type === 'CENTRE') {
        const existingStudentSnap = await studentRef.get();
        if (docExists(existingStudentSnap)) {
          const existingStudent = existingStudentSnap.data() as JambPinStudentRecord;
          if (existingStudent.expiresAt && nowMs >= new Date(existingStudent.expiresAt).getTime()) {
            return res.status(403).json({ ok: false, message: 'This PIN has expired. Buy new PIN.' });
          }
          const expiresAt = existingStudent.expiresAt || prePin.expiresAt || new Date(nowMs + prePin.durationDays * 86_400_000).toISOString();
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
            welcomeMessage: `Welcome ${existingStudent.studentName || name}. Your PIN is active until ${formatExpiryDate(expiresAt)}. Jamb Made Easy!`,
          });
        }
      }

      const maskedPhone = maskPhoneNumber(phoneRaw);

      const txResult = await db.runTransaction(async (tx: any) => {
        const pinSnap = await tx.get(pinRef);
        if (!docExists(pinSnap)) {
          throw new PinVerificationError(404, 'Invalid PIN. Check and try again.');
        }

        const pinData = pinSnap.data() as JambPinRecord;
        const txNowMs = Date.now();
        const txNowIso = new Date(txNowMs).toISOString();

        if (pinData.status === 'EXPIRED') {
          throw new PinVerificationError(403, 'This PIN has expired. Buy new PIN.');
        }
        if (pinData.expiresAt && txNowMs >= new Date(pinData.expiresAt).getTime()) {
          throw new PinVerificationError(403, 'This PIN has expired. Buy new PIN.');
        }

        if (pinData.type === 'SINGLE') {
          if (pinData.status !== 'UNUSED' || pinData.usedCount > 0 || pinData.deviceId) {
            if (pinData.deviceId && pinData.deviceId !== deviceId) {
              throw new PinVerificationError(403, 'This PIN is already used on another device.');
            }
            throw new PinVerificationError(403, 'This PIN has been used.');
          }

          const expiresAt = new Date(txNowMs + Number(pinData.durationDays || 30) * 86_400_000).toISOString();
          const updatedPin: JambPinRecord = {
            ...pinData,
            status: 'ACTIVE',
            usedCount: 1,
            deviceId,
            activatedByName: name,
            activatedByPhoneMasked: maskedPhone,
            activatedAt: txNowIso,
            expiresAt,
          };

          const studentRecord: JambPinStudentRecord = {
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
          const prevStudent = existingCenterStudent.data() as JambPinStudentRecord;
          if (prevStudent.expiresAt && txNowMs >= new Date(prevStudent.expiresAt).getTime()) {
            throw new PinVerificationError(403, 'This PIN has expired. Buy new PIN.');
          }
          return { updatedPin: pinData, studentRecord: prevStudent };
        }

        const currentUsed = Number(pinData.usedCount || 0);
        const maxStudents = Number(pinData.maxStudents || 10);
        if (currentUsed >= maxStudents) {
          throw new PinVerificationError(403, 'Centre PIN student limit reached. Buy new PIN.');
        }

        const expiresAt =
          pinData.expiresAt ||
          new Date(txNowMs + Number(pinData.durationDays || 90) * 86_400_000).toISOString();
        const nextSlot = currentUsed + 1;

        const updatedPin: JambPinRecord = {
          ...pinData,
          status: 'ACTIVE',
          usedCount: nextSlot,
          activatedByName: pinData.activatedByName || name,
          activatedByPhoneMasked: pinData.activatedByPhoneMasked || maskedPhone,
          activatedAt: pinData.activatedAt || txNowIso,
          expiresAt,
        };

        const studentRecord: JambPinStudentRecord = {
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
        welcomeMessage: `Welcome ${txResult.studentRecord.studentName}. Your PIN is active until ${formatExpiryDate(expiresAt)}. Jamb Made Easy!`,
      });
    } catch (err: any) {
      if (err instanceof PinVerificationError) {
        return res.status(err.statusCode).json({ ok: false, message: err.message });
      }
      console.error('[JAMB PIN Activate Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not verify PIN right now. Please try again.',
      });
    }
  });

  // 2. Online PIN Status Check (verifies device binding & expiry when online)
  app.post('/api/jamb-pins/check-status', async (req: express.Request, res: express.Response) => {
    try {
      const pin = normalizeJambPin(String(req.body?.pin || ''));
      const deviceId = sanitizeDeviceId(req.body?.deviceId);
      if (!JAMB_PIN_REGEX.test(pin) || !deviceId) {
        return res.status(400).json({ ok: false, valid: false, message: 'Invalid PIN. Check and try again.' });
      }

      const db = getServerDb();
      const pinSnap = await db.collection('jamb_cbt_pins').doc(pin).get();
      if (!docExists(pinSnap)) {
        return res.status(404).json({ ok: false, valid: false, message: 'Invalid PIN. Check and try again.' });
      }

      const pinData = pinSnap.data() as JambPinRecord;
      if (pinData.status === 'EXPIRED' || (pinData.expiresAt && Date.now() >= new Date(pinData.expiresAt).getTime())) {
        return res.status(403).json({ ok: false, valid: false, expired: true, message: 'This PIN has expired. Buy new PIN.' });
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
      console.error('[JAMB PIN Check Error]', err?.message || err);
      return res.status(500).json({ ok: false, valid: false, message: 'PIN verification unavailable.' });
    }
  });

  // 3. Centre Owner Dashboard - List Registered Students for a Centre PIN
  app.post('/api/jamb-pins/centre-students', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`jamb_centre_dash_${ip}`, 25, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const pin = normalizeJambPin(String(req.body?.pin || ''));
      if (!JAMB_PIN_REGEX.test(pin)) {
        return res.status(400).json({ ok: false, message: 'Invalid PIN. Check and try again.' });
      }

      const db = getServerDb();
      const pinSnap = await db.collection('jamb_cbt_pins').doc(pin).get();
      if (!docExists(pinSnap)) {
        return res.status(404).json({ ok: false, message: 'Invalid PIN. Check and try again.' });
      }

      const pinData = pinSnap.data() as JambPinRecord;
      if (pinData.type !== 'CENTRE') {
        return res.status(400).json({
          ok: false,
          message: 'This is a Single PIN. Enter a Centre PIN to view your tutorial centre students.',
        });
      }

      const studentsSnap = await db
        .collection('jamb_cbt_pin_students')
        .where('pinCode', '==', pin)
        .get();

      const students: JambPinStudentRecord[] = (studentsSnap.docs || [])
        .map((d: any) => d.data() as JambPinStudentRecord)
        .filter((s: JambPinStudentRecord) => s && s.pinType === 'CENTRE')
        .sort((a: JambPinStudentRecord, b: JambPinStudentRecord) => (a.slotNumber || 0) - (b.slotNumber || 0));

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
      console.error('[JAMB Centre Students Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not load Centre students right now. Please try again.',
      });
    }
  });
}
