import type express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getServerDb } from './server-firestore.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';
import { checkRateLimit, verifyBearerUser, acquireInFlightLock, releaseInFlightLock } from './wallet-security.js';
import {
  ALL_CLASS_GROUPS,
  buildClassGroupMeta,
  calculateSeminarNgnAmount,
  generateClassCode,
  type ClassTimeValue,
} from '../constants/classGrouping.js';
import {
  buildSeminarAccessMessage,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
  computeMatchedScheduleWindow,
  evaluateSeminarTimeLock,
  formatReadableDate,
  isValidSeminarAccessCode,
  normalizeJambSeminarPassRecord,
  normalizePhoneForWhatsApp,
  SEMINAR_DEFAULT_TIMEZONE,
  type SeminarAccessCodeRecord,
  type SeminarDispatchLogRecord,
  type SeminarScheduleRecord,
} from '../constants/seminarManagerConfig.js';

interface SeminarManagerStateStore {
  codes: Record<string, SeminarAccessCodeRecord>;
  schedules: Record<string, SeminarScheduleRecord>;
  logs: SeminarDispatchLogRecord[];
}

let stateCache: SeminarManagerStateStore | null = null;
let hydratedFromDb = false;

function resolveCacheFilePath(): string {
  const candidates = [
    path.resolve(process.cwd(), '.efado-seminar-cache'),
    path.join(os.tmpdir(), 'efado-seminar-cache'),
  ];
  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      return path.join(dir, 'seminar-manager-state.json');
    } catch {
      // try next fallback (e.g. read-only Vercel /var/task)
    }
  }
  return path.join(os.tmpdir(), 'efado-seminar-manager-state.json');
}

function loadState(): SeminarManagerStateStore {
  if (stateCache) return stateCache;
  try {
    const filePath = resolveCacheFilePath();
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<SeminarManagerStateStore>;
      stateCache = {
        codes: parsed.codes && typeof parsed.codes === 'object' ? parsed.codes : {},
        schedules: parsed.schedules && typeof parsed.schedules === 'object' ? parsed.schedules : {},
        logs: Array.isArray(parsed.logs) ? parsed.logs.slice(0, 250) : [],
      };
      return stateCache;
    }
  } catch (err: any) {
    console.warn('[SeminarManager] Cache read note:', err?.message || err);
  }
  stateCache = { codes: {}, schedules: {}, logs: [] };
  return stateCache;
}

function persistState(state: SeminarManagerStateStore): void {
  stateCache = state;
  try {
    const filePath = resolveCacheFilePath();
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('[SeminarManager] Cache write note:', err?.message || err);
  }
}

async function hydrateFromFirestore(force = false): Promise<SeminarManagerStateStore> {
  const state = loadState();
  if (hydratedFromDb && !force) return state;
  try {
    const db = getServerDb();
    const [schedulesSnap, passesSnap, logsSnap] = await Promise.all([
      db.collection('seminar_schedules').limit(100).get().catch(() => null),
      db.collection('jamb_seminar_passes').limit(500).get().catch(() => null),
      db.collection('seminar_dispatch_logs').limit(150).get().catch(() => null),
    ]);

    if (schedulesSnap?.docs) {
      for (const d of schedulesSnap.docs) {
        const data = d.data() as SeminarScheduleRecord;
        if (data?.groupId) {
          state.schedules[String(data.groupId).toUpperCase()] = { ...data, id: d.id };
        }
      }
    }

    if (passesSnap?.docs) {
      for (const d of passesSnap.docs) {
        const raw = d.data() as Record<string, any>;
        if (!raw) continue;
        const isVoucher = raw.source === 'voucher' || raw.paymentMethod === 'voucher';
        if (!isVoucher && raw.paid === false) continue;
        const codeGuess = String(raw.code || d.id || '').trim().toUpperCase();
        if (!codeGuess) continue;
        const groupIdGuess = String(raw.groupId || '').trim().toUpperCase();
        const schedule = groupIdGuess ? state.schedules[groupIdGuess] || null : null;
        const normalized = normalizeJambSeminarPassRecord(raw, codeGuess, schedule);
        if (normalized) {
          state.codes[normalized.code] = normalized;
        }
      }
    }

    // Defensive union: ensure any paid member stored only under class_groups/{groupId}/members is also visible
    const memberSnaps = await Promise.all(
      ALL_CLASS_GROUPS.map((g) =>
        db.collection(`class_groups/${g.groupId}/members`).limit(200).get().catch(() => null)
      )
    );
    for (const snap of memberSnaps) {
      if (!snap?.docs) continue;
      for (const d of snap.docs) {
        const raw = d.data() as Record<string, any>;
        const code = String(raw?.code || '').trim().toUpperCase();
        if (!code || state.codes[code]) continue;
        const groupIdGuess = String(raw.groupId || '').trim().toUpperCase();
        const schedule = groupIdGuess ? state.schedules[groupIdGuess] || null : null;
        const normalized = normalizeJambSeminarPassRecord(raw, code, schedule);
        if (normalized) {
          state.codes[normalized.code] = normalized;
        }
      }
    }

    // Re-sync statuses against the latest schedules in memory
    for (const rec of Object.values(state.codes)) {
      const sched = state.schedules[rec.groupId] || null;
      if (sched) {
        const endMs = Date.parse(sched.endAtIso || '');
        rec.status = Number.isFinite(endMs) && Date.now() > endMs ? 'ENDED' : 'SCHEDULED';
        rec.scheduleId = sched.id;
      } else if (rec.status === 'SCHEDULED') {
        rec.status = 'WAIT_FOR_SCHEDULE';
        rec.scheduleId = null;
      }
    }

    if (logsSnap?.docs) {
      const seen = new Set(state.logs.map((l) => l.id));
      for (const d of logsSnap.docs) {
        const data = d.data() as SeminarDispatchLogRecord;
        if (data?.id && !seen.has(data.id)) {
          seen.add(data.id);
          state.logs.push({ ...data, id: d.id });
        }
      }
      state.logs.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      state.logs = state.logs.slice(0, 250);
    }
    persistState(state);
  } catch (err: any) {
    console.warn('[SeminarManager] Firestore hydrate note:', err?.message || err);
  } finally {
    hydratedFromDb = true;
  }
  return state;
}

function sanitizePassDocId(code: string): string {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_.-]/g, '_')
    .slice(0, 128);
}

function normalizePhoneE164Nigeria(rawPhone: string): string {
  const digits = normalizePhoneForWhatsApp(rawPhone);
  return digits ? `+${digits}` : '';
}

async function dispatchSmsAndWhatsApp(params: {
  phone: string;
  message: string;
}): Promise<{
  smsStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED';
  smsProvider: string;
  whatsappStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED';
  whatsappProvider: string;
  whatsappUrl: string;
  smsUrl: string;
}> {
  const e164Phone = normalizePhoneE164Nigeria(params.phone);
  const waDigits = normalizePhoneForWhatsApp(params.phone);
  const whatsappUrl = buildWhatsAppShareUrl(params.phone, params.message);
  const smsUrl = buildSmsShareUrl(params.phone, params.message);

  let smsStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED' = 'QUEUED_LINK';
  let smsProvider = 'device_sms_link';
  let whatsappStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED' = 'QUEUED_LINK';
  let whatsappProvider = 'whatsapp_direct_link';

  const termiiKey = String(process.env.TERMII_API_KEY || '').trim();
  const termiiSender = String(process.env.TERMII_SENDER_ID || 'EFADO').trim();
  const twilioSid = String(process.env.TWILIO_ACCOUNT_SID || '').trim();
  const twilioToken = String(process.env.TWILIO_AUTH_TOKEN || '').trim();
  const twilioFrom = String(process.env.TWILIO_FROM_NUMBER || '').trim();
  const twilioWaFrom = String(process.env.TWILIO_WHATSAPP_FROM || '').trim();

  if (termiiKey && waDigits) {
    try {
      const resp = await fetch('https://api.ng.termii.com/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: waDigits,
          from: termiiSender,
          sms: params.message,
          type: 'plain',
          channel: 'generic',
          api_key: termiiKey,
        }),
      });
      if (resp.ok) {
        smsStatus = 'SENT';
        smsProvider = 'termii';
      } else {
        smsStatus = 'FAILED';
        smsProvider = 'termii';
      }
    } catch {
      smsStatus = 'FAILED';
      smsProvider = 'termii';
    }
  } else if (twilioSid && twilioToken && twilioFrom && e164Phone) {
    try {
      const form = new URLSearchParams({
        To: e164Phone,
        From: twilioFrom,
        Body: params.message,
      });
      const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      if (resp.ok) {
        smsStatus = 'SENT';
        smsProvider = 'twilio_sms';
      } else {
        smsStatus = 'FAILED';
        smsProvider = 'twilio_sms';
      }
    } catch {
      smsStatus = 'FAILED';
      smsProvider = 'twilio_sms';
    }
  }

  if (twilioSid && twilioToken && twilioWaFrom && e164Phone) {
    try {
      const fromWa = twilioWaFrom.startsWith('whatsapp:') ? twilioWaFrom : `whatsapp:${twilioWaFrom}`;
      const form = new URLSearchParams({
        To: `whatsapp:${e164Phone}`,
        From: fromWa,
        Body: params.message,
      });
      const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      if (resp.ok) {
        whatsappStatus = 'SENT';
        whatsappProvider = 'twilio_whatsapp';
      } else {
        whatsappStatus = 'FAILED';
        whatsappProvider = 'twilio_whatsapp';
      }
    } catch {
      whatsappStatus = 'FAILED';
      whatsappProvider = 'twilio_whatsapp';
    }
  }

  return {
    smsStatus,
    smsProvider,
    whatsappStatus,
    whatsappProvider,
    whatsappUrl,
    smsUrl,
  };
}

async function appendDispatchLog(
  state: SeminarManagerStateStore,
  entry: Omit<SeminarDispatchLogRecord, 'id' | 'createdAt'>
): Promise<SeminarDispatchLogRecord> {
  const id = `semlog_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const rec: SeminarDispatchLogRecord = {
    ...entry,
    id,
    createdAt: new Date().toISOString(),
  };
  state.logs.unshift(rec);
  state.logs = state.logs.slice(0, 250);
  persistState(state);
  try {
    const db = getServerDb();
    await db.doc(`seminar_dispatch_logs/${id}`).set(rec, { merge: true });
  } catch (err: any) {
    console.warn('[SeminarManager] Log write note:', err?.message || err);
  }
  return rec;
}

function getLatestScheduleForGroup(
  state: SeminarManagerStateStore,
  groupId: string
): SeminarScheduleRecord | null {
  return state.schedules[groupId] || null;
}

function getClientIp(req: express.Request): string {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function normalizeMinutesAndTime(rawMinutes: unknown, rawTime: unknown): {
  minutesPerDay: number;
  timeToken: ClassTimeValue;
} | null {
  const mins = Number(rawMinutes);
  const timeStr = String(rawTime || '').trim().toUpperCase() as ClassTimeValue;
  const meta = buildClassGroupMeta(mins, timeStr);
  if (!meta) return null;
  return { minutesPerDay: meta.minutesPerDay, timeToken: meta.timeToken };
}

export function registerSeminarManagerRoutes(app: express.Express): void {
  // 1. Register / enrich unified EFADO-[Hours]-[Time]-[Number] Seminar Access Code inside jamb_seminar_passes
  app.post('/api/seminar-manager/issue-code', async (req, res) => {
    try {
      const rate = checkRateLimit(`sem_issue_${getClientIp(req)}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          success: false,
          message: `Too many requests. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const state = await hydrateFromFirestore();
      const body = req.body || {};
      const paymentReference = String(body.paymentReference || body.reference || '').trim().slice(0, 120);
      const providedCode = String(body.code || body.classCode || body.originalClassCode || '').trim().toUpperCase().slice(0, 64);
      const norm = normalizeMinutesAndTime(body.minutesPerDay, body.classTime || body.timeToken);
      const days = Math.max(1, Math.min(365, Math.floor(Number(body.days || 1))));

      if (!norm) {
        return res.status(400).json({
          success: false,
          message: 'Please provide valid (A) Hours Per Day and (C) Class Time.',
        });
      }

      const meta = buildClassGroupMeta(norm.minutesPerDay, norm.timeToken)!;
      const unifiedCode = providedCode || generateClassCode(meta.hoursToken, meta.timeToken);

      // Idempotency: return existing pass record if already registered for this code or paymentReference
      const existing =
        state.codes[unifiedCode] ||
        (paymentReference
          ? Object.values(state.codes).find((c) => c.paymentReference === paymentReference)
          : undefined);

      if (existing && existing.smsMessage && existing.smsMessage.includes(existing.code) && existing.smsStatus) {
        const schedule = getLatestScheduleForGroup(state, existing.groupId);
        const timeLock = evaluateSeminarTimeLock(schedule, existing);
        return res.json({
          success: true,
          alreadyIssued: true,
          code: existing.code,
          record: existing,
          schedule,
          timeLock,
        });
      }

      const authUser = await verifyBearerUser(req).catch(() => null);
      const studentName = String(body.studentName || body.name || existing?.studentName || authUser?.name || 'JAMB Student').trim().slice(0, 120);
      const studentPhone = String(body.studentPhone || body.phone || existing?.studentPhone || '').trim().slice(0, 40);
      const studentEmail = String(body.studentEmail || body.email || existing?.studentEmail || authUser?.email || '').trim().toLowerCase().slice(0, 160);
      const userId = String(authUser?.uid || body.userId || existing?.userId || 'guest').trim().slice(0, 128);
      const amount = Number(body.amount || existing?.amount || 0);
      const amountNgn = Number(body.amountNgn || existing?.amountNgn || amount || 0);
      const currency = String(body.currency || existing?.currency || 'NGN').trim().toUpperCase().slice(0, 10);
      const paymentMethod = String(body.paymentMethod || existing?.paymentMethod || 'wallet').trim().slice(0, 32);
      const mode: 'seminar' | 'master' = body.mode === 'master' || existing?.mode === 'master' ? 'master' : 'seminar';
      const finalCode = existing?.code || unifiedCode;

      const existingSchedule = getLatestScheduleForGroup(state, meta.groupId);
      const nowIso = new Date().toISOString();

      const smsMessage = buildSeminarAccessMessage({
        code: finalCode,
        studentName,
        groupId: meta.groupId,
        hoursLabel: meta.hoursLabel,
        days,
        timeLabel: meta.timeLabel,
        scheduleDate: existingSchedule?.date || null,
        displayTimeRange: existingSchedule?.displayTimeRange || null,
      });

      const dispatch = await dispatchSmsAndWhatsApp({
        phone: studentPhone,
        message: smsMessage,
      });

      const record: SeminarAccessCodeRecord = {
        code: finalCode,
        paymentReference: paymentReference || existing?.paymentReference || finalCode,
        groupId: meta.groupId,
        classLabel: meta.classLabel,
        hoursToken: meta.hoursToken,
        hoursLabel: meta.hoursLabel,
        minutesPerDay: meta.minutesPerDay,
        days,
        classTime: meta.timeToken,
        timeLabel: meta.timeLabel,
        studentName,
        studentPhone,
        studentEmail,
        userId,
        amount,
        amountNgn,
        currency,
        paymentMethod,
        mode,
        paid: true,
        status: existingSchedule ? 'SCHEDULED' : 'WAIT_FOR_SCHEDULE',
        scheduleId: existingSchedule?.id || null,
        smsMessage,
        smsStatus: dispatch.smsStatus,
        whatsappStatus: dispatch.whatsappStatus,
        whatsappUrl: dispatch.whatsappUrl,
        smsUrl: dispatch.smsUrl,
        createdAt: existing?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      state.codes[finalCode] = record;
      persistState(state);

      // Merge into the ONE unified collection: jamb_seminar_passes/{code}
      try {
        const db = getServerDb();
        await db.doc(`jamb_seminar_passes/${sanitizePassDocId(finalCode)}`).set(
          {
            code: finalCode,
            groupId: meta.groupId,
            classLabel: meta.classLabel,
            hoursToken: meta.hoursToken,
            hoursLabel: meta.hoursLabel,
            timeToken: meta.timeToken,
            timeLabel: meta.timeLabel,
            classTime: meta.timeToken,
            name: studentName,
            studentName,
            phone: studentPhone,
            studentPhone,
            email: studentEmail,
            userId,
            paid: true,
            mode,
            minutesPerDay: meta.minutesPerDay,
            days,
            amount,
            amountNgn,
            currency,
            paymentMethod,
            reference: record.paymentReference,
            paymentReference: record.paymentReference,
            status: record.status,
            scheduleId: record.scheduleId,
            smsMessage,
            smsStatus: dispatch.smsStatus,
            whatsappStatus: dispatch.whatsappStatus,
            whatsappUrl: dispatch.whatsappUrl,
            smsUrl: dispatch.smsUrl,
            createdAt: record.createdAt,
            updatedAt: nowIso,
          },
          { merge: true }
        );
      } catch (err: any) {
        console.warn('[SeminarManager] Persist unified pass note:', err?.message || err);
      }

      await Promise.all([
        appendDispatchLog(state, {
          code: finalCode,
          groupId: meta.groupId,
          channel: 'SMS',
          recipientPhone: studentPhone,
          message: smsMessage,
          deliveryStatus: dispatch.smsStatus,
          provider: dispatch.smsProvider,
        }),
        appendDispatchLog(state, {
          code: finalCode,
          groupId: meta.groupId,
          channel: 'WHATSAPP',
          recipientPhone: studentPhone,
          message: smsMessage,
          deliveryStatus: dispatch.whatsappStatus,
          provider: dispatch.whatsappProvider,
        }),
      ]);

      const timeLock = evaluateSeminarTimeLock(existingSchedule, record);

      return res.json({
        success: true,
        alreadyIssued: false,
        code: finalCode,
        record,
        schedule: existingSchedule,
        timeLock,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Could not update Seminar Access Code.',
      });
    }
  });

  // 2. Student "Click to See Your Schedule" endpoint — reads directly from unified jamb_seminar_passes
  app.get('/api/seminar-manager/my-schedule', async (req, res) => {
    try {
      const state = await hydrateFromFirestore(true);
      const authUser = await verifyBearerUser(req).catch(() => null);
      const codeQuery = String(req.query.code || '').trim().toUpperCase();
      const refQuery = String(req.query.reference || '').trim();
      const phoneDigits = normalizePhoneForWhatsApp(String(req.query.phone || ''));
      const userIdQuery = String(authUser?.uid || req.query.userId || '').trim();

      let matches: SeminarAccessCodeRecord[] = [];
      if (codeQuery) {
        let direct = state.codes[codeQuery] || null;
        if (!direct) {
          try {
            const db = getServerDb();
            const snap = await db.doc(`jamb_seminar_passes/${sanitizePassDocId(codeQuery)}`).get();
            if (snap.exists && snap.data()?.paid !== false) {
              const raw = snap.data() as Record<string, any>;
              const groupIdGuess = String(raw.groupId || '').trim().toUpperCase();
              const sched = groupIdGuess ? state.schedules[groupIdGuess] || null : null;
              direct = normalizeJambSeminarPassRecord(raw, codeQuery, sched);
              if (direct) {
                state.codes[direct.code] = direct;
                persistState(state);
              }
            }
          } catch {}
        }
        if (direct && (direct.source !== 'voucher' || direct.voucherStatus === 'Used')) {
          matches = [direct];
        }
      } else if (refQuery) {
        matches = Object.values(state.codes).filter((c) => c.paymentReference === refQuery);
      } else {
        matches = Object.values(state.codes).filter((c) => {
          const uidMatch = Boolean(userIdQuery && userIdQuery !== 'guest' && c.userId === userIdQuery);
          const phoneMatch = Boolean(phoneDigits && normalizePhoneForWhatsApp(c.studentPhone) === phoneDigits);
          const emailMatch = Boolean(authUser?.email && c.studentEmail && c.studentEmail.toLowerCase() === authUser.email.toLowerCase());
          return uidMatch || phoneMatch || emailMatch;
        });
      }

      matches.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

      const items = matches.map((record) => {
        const schedule = getLatestScheduleForGroup(state, record.groupId);
        const timeLock = evaluateSeminarTimeLock(schedule, record);
        return {
          record,
          schedule,
          timeLock,
        };
      });

      return res.json({
        success: true,
        items,
        serverNowIso: new Date().toISOString(),
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Could not load your seminar schedule.',
      });
    }
  });

  // 3. Verify unified EFADO-[Hours]-[Time]-[Number] pass + check group schedule Time Lock
  app.post('/api/seminar-manager/verify-code', async (req, res) => {
    try {
      const rate = checkRateLimit(`sem_verify_${getClientIp(req)}`, 40, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          success: false,
          allowed: false,
          message: `Too many attempts. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const rawCode = String(req.body?.code || '').trim().toUpperCase();
      if (!rawCode) {
        return res.status(400).json({
          success: false,
          allowed: false,
          message: 'Please enter your Seminar Access Code (e.g. EFADO-30M-8AM-8854).',
        });
      }

      const state = await hydrateFromFirestore(true);
      let record = state.codes[rawCode] || null;

      if (!record) {
        try {
          const db = getServerDb();
          const snap = await db.doc(`jamb_seminar_passes/${sanitizePassDocId(rawCode)}`).get();
          if (snap.exists && snap.data()?.paid !== false) {
            const raw = snap.data() as Record<string, any>;
            const groupIdGuess = String(raw.groupId || '').trim().toUpperCase();
            const sched = groupIdGuess ? state.schedules[groupIdGuess] || null : null;
            record = normalizeJambSeminarPassRecord(raw, rawCode, sched);
            if (record?.code) {
              state.codes[record.code] = record;
              persistState(state);
            }
          }
        } catch {}
      }

      if (!record) {
        return res.status(404).json({
          success: false,
          allowed: false,
          found: false,
          message: isValidSeminarAccessCode(rawCode)
            ? 'Seminar Access Code not found or not paid yet.'
            : 'Code not found or not paid yet.',
        });
      }

      if (record.source === 'voucher' && record.voucherStatus === 'Unused') {
        return res.status(403).json({
          success: false,
          allowed: false,
          found: true,
          unactivated: true,
          message: 'This seminar code has not been activated yet. Open Pay For Seminar → Enter Seminar Code to activate it first.',
        });
      }

      const schedule = getLatestScheduleForGroup(state, record.groupId);
      const timeLock = evaluateSeminarTimeLock(schedule, record);

      return res.json({
        success: true,
        found: true,
        allowed: timeLock.allowed,
        code: record.code,
        record,
        schedule,
        timeLock,
        message: timeLock.message,
        serverNowIso: new Date().toISOString(),
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        allowed: false,
        message: err?.message || 'Could not verify Seminar Access Code.',
      });
    }
  });

  // 4. Boss Dashboard: Seminar Manager Overview (same Boss Admin login as PIN Manager & CBT Manager)
  app.get('/api/jamb-admin/seminar/overview', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, false);
      if (!admin) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized Boss Admin session.',
        });
      }

      const state = await hydrateFromFirestore(true);

      // Build grouped overview using the EXACT existing Automatic Class Group (groupId)
      const groups = ALL_CLASS_GROUPS.map((meta) => {
        const members = Object.values(state.codes)
          .filter((c) => c.groupId === meta.groupId)
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        const schedule = getLatestScheduleForGroup(state, meta.groupId);
        const matched = computeMatchedScheduleWindow(meta.minutesPerDay, meta.timeToken);
        const timeLock = evaluateSeminarTimeLock(schedule, {
          groupId: meta.groupId,
          hoursLabel: meta.hoursLabel,
          timeLabel: meta.timeLabel,
          minutesPerDay: meta.minutesPerDay,
          classTime: meta.timeToken,
        });

        return {
          ...meta,
          matchedStartTime: matched?.startTime || '',
          matchedEndTime: matched?.endTime || '',
          matchedDisplayRange: matched?.displayTimeRange || '',
          memberCount: members.length,
          members,
          schedule,
          timeLock,
        };
      });

      const allCodes = Object.values(state.codes).sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );

      // Build grouped batch summaries for Boss Seminar Code Creator (vouchers stored in jamb_seminar_passes)
      const batchMap = new Map<
        string,
        {
          batchId: string;
          groupId: string;
          classLabel: string;
          hoursLabel: string;
          minutesPerDay: number;
          days: number;
          classTime: string;
          timeLabel: string;
          seminarTopic: string;
          priceNgn: number;
          vendorName: string;
          totalCount: number;
          unusedCount: number;
          usedCount: number;
          createdAt: string;
          codes: string[];
        }
      >();

      for (const c of allCodes) {
        if (c.source !== 'voucher') continue;
        const bKey = c.batchId || `SINGLE-${c.groupId}-${c.days}D-${c.createdAt.slice(0, 10)}`;
        const existing = batchMap.get(bKey);
        if (!existing) {
          batchMap.set(bKey, {
            batchId: bKey,
            groupId: c.groupId,
            classLabel: c.classLabel,
            hoursLabel: c.hoursLabel,
            minutesPerDay: c.minutesPerDay,
            days: c.days,
            classTime: c.classTime,
            timeLabel: c.timeLabel,
            seminarTopic: c.seminarTopic || `${c.classLabel} Live Seminar`,
            priceNgn: c.amountNgn || c.amount || 0,
            vendorName: c.vendorName || '',
            totalCount: 1,
            unusedCount: c.voucherStatus === 'Unused' ? 1 : 0,
            usedCount: c.voucherStatus === 'Used' ? 1 : 0,
            createdAt: c.createdAt,
            codes: [c.code],
          });
        } else {
          existing.totalCount += 1;
          if (c.voucherStatus === 'Unused') existing.unusedCount += 1;
          else existing.usedCount += 1;
          if (!existing.vendorName && c.vendorName) existing.vendorName = c.vendorName;
          existing.codes.push(c.code);
          if (Date.parse(c.createdAt) < Date.parse(existing.createdAt)) {
            existing.createdAt = c.createdAt;
          }
        }
      }

      const batches = Array.from(batchMap.values()).sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );

      return res.json({
        success: true,
        adminEmail: admin.email,
        timezone: SEMINAR_DEFAULT_TIMEZONE,
        totals: {
          totalCodes: allCodes.length,
          waitingForSchedule: allCodes.filter((c) => c.status === 'WAIT_FOR_SCHEDULE' && c.voucherStatus !== 'Unused').length,
          scheduledCodes: allCodes.filter((c) => c.status === 'SCHEDULED' && c.voucherStatus !== 'Unused').length,
          scheduledGroups: Object.keys(state.schedules).length,
          onlineCodes: allCodes.filter((c) => c.source !== 'voucher').length,
          unusedVouchers: allCodes.filter((c) => c.source === 'voucher' && c.voucherStatus === 'Unused').length,
          usedVouchers: allCodes.filter((c) => c.source === 'voucher' && c.voucherStatus === 'Used').length,
        },
        groups,
        codes: allCodes,
        batches,
        schedules: Object.values(state.schedules).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)),
        logs: state.logs.slice(0, 120),
        serverNowIso: new Date().toISOString(),
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to load Seminar Manager overview.',
      });
    }
  });

  // 5. Boss Dashboard: Schedule Class for an existing Automatic Class Group (strictly validates Hours + Class Time match)
  app.post('/api/jamb-admin/seminar/schedule', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized Boss Admin session.',
        });
      }

      const body = req.body || {};
      const groupIdInput = String(body.groupId || '').trim().toUpperCase();
      const dateStr = String(body.date || '').trim();
      const topic = String(body.topic || 'JAMB Live Seminar').trim().slice(0, 160);
      const meetingLink = String(body.meetingLink || '').trim().slice(0, 500);
      const submittedStartTime = String(body.startTime || '').trim();
      const submittedEndTime = String(body.endTime || '').trim();

      const groupMeta = ALL_CLASS_GROUPS.find((g) => g.groupId === groupIdInput);
      if (!groupMeta) {
        return res.status(400).json({
          success: false,
          error: 'Please select a valid existing Automatic Class Group (same Hours + Class Time).',
        });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return res.status(400).json({
          success: false,
          error: 'Please select a valid Schedule Date (YYYY-MM-DD).',
        });
      }
      if (meetingLink && !/^https?:\/\//i.test(meetingLink)) {
        return res.status(400).json({
          success: false,
          error: 'Meeting link must start with https:// or http://',
        });
      }

      const matched = computeMatchedScheduleWindow(groupMeta.minutesPerDay, groupMeta.timeToken, dateStr);
      if (!matched || !matched.startAtIso || !matched.endAtIso) {
        return res.status(400).json({
          success: false,
          error: 'Could not compute exact matched time window for this group.',
        });
      }

      // STRICT NO-MIXING GUARD: startTime & endTime MUST match the user's existing (A) Hours + (C) Class Time
      if (
        (submittedStartTime && submittedStartTime !== matched.startTime) ||
        (submittedEndTime && submittedEndTime !== matched.endTime)
      ) {
        return res.status(400).json({
          success: false,
          error: `Schedule time does not match ${groupMeta.groupId} (${groupMeta.hoursLabel} + ${groupMeta.timeLabel}). Required window is ${matched.displayTimeRange} (${matched.startTime} - ${matched.endTime}).`,
        });
      }

      const state = await hydrateFromFirestore(true);
      const scheduleId = `semsched_${groupMeta.groupId}_${dateStr}`.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const nowIso = new Date().toISOString();

      const scheduleRecord: SeminarScheduleRecord = {
        id: scheduleId,
        groupId: groupMeta.groupId,
        classLabel: groupMeta.classLabel,
        hoursToken: groupMeta.hoursToken,
        hoursLabel: groupMeta.hoursLabel,
        minutesPerDay: groupMeta.minutesPerDay,
        timeToken: groupMeta.timeToken,
        timeLabel: groupMeta.timeLabel,
        date: dateStr,
        startTime: matched.startTime,
        endTime: matched.endTime,
        displayTimeRange: matched.displayTimeRange,
        startAtIso: matched.startAtIso,
        endAtIso: matched.endAtIso,
        topic: topic || `${groupMeta.classLabel} Live Seminar`,
        meetingLink,
        timezone: SEMINAR_DEFAULT_TIMEZONE,
        scheduledByEmail: admin.email,
        createdAt: state.schedules[groupMeta.groupId]?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      state.schedules[groupMeta.groupId] = scheduleRecord;

      const db = getServerDb();
      await db.doc(`seminar_schedules/${scheduleId}`).set(scheduleRecord, { merge: true }).catch((err: any) => {
        console.warn('[SeminarManager] Save schedule note:', err?.message || err);
      });

      // Update ALL students belonging to this exact Automatic Class Group
      const groupCodes = Object.values(state.codes).filter((c) => c.groupId === groupMeta.groupId);
      for (const rec of groupCodes) {
        const updatedMsg = buildSeminarAccessMessage({
          code: rec.code,
          studentName: rec.studentName,
          groupId: rec.groupId,
          hoursLabel: rec.hoursLabel,
          days: rec.days,
          timeLabel: rec.timeLabel,
          scheduleDate: scheduleRecord.date,
          displayTimeRange: scheduleRecord.displayTimeRange,
        });
        const updatedRec: SeminarAccessCodeRecord = {
          ...rec,
          status: 'SCHEDULED',
          scheduleId,
          smsMessage: updatedMsg,
          whatsappUrl: buildWhatsAppShareUrl(rec.studentPhone, updatedMsg),
          smsUrl: buildSmsShareUrl(rec.studentPhone, updatedMsg),
          updatedAt: nowIso,
        };
        state.codes[rec.code] = updatedRec;
        await db.doc(`jamb_seminar_passes/${sanitizePassDocId(rec.code)}`).set(
          {
            status: 'SCHEDULED',
            scheduleId,
            scheduleDate: scheduleRecord.date,
            scheduleStartTime: scheduleRecord.startTime,
            scheduleEndTime: scheduleRecord.endTime,
            scheduleDisplayRange: scheduleRecord.displayTimeRange,
            smsMessage: updatedMsg,
            whatsappUrl: updatedRec.whatsappUrl,
            smsUrl: updatedRec.smsUrl,
            updatedAt: nowIso,
          },
          { merge: true }
        ).catch(() => {});
      }

      persistState(state);

      await appendDispatchLog(state, {
        code: groupMeta.groupId,
        groupId: groupMeta.groupId,
        channel: 'SCHEDULE_NOTICE',
        recipientPhone: `${groupCodes.length} student(s)`,
        message: `Scheduled ${groupMeta.groupId} on ${formatReadableDate(dateStr)}, ${matched.displayTimeRange}.`,
        deliveryStatus: 'SENT',
        provider: 'boss_dashboard',
      });

      return res.json({
        success: true,
        schedule: scheduleRecord,
        updatedStudents: groupCodes.length,
        message: `Scheduled ${groupMeta.groupId} for ${formatReadableDate(dateStr)}, ${matched.displayTimeRange}. ${groupCodes.length} student(s) updated.`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to schedule seminar class.',
      });
    }
  });

  // 6. Boss Dashboard: Clear / Delete a Group Schedule
  app.post('/api/jamb-admin/seminar/delete-schedule', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized Boss Admin session.',
        });
      }

      const groupId = String(req.body?.groupId || '').trim().toUpperCase();
      const state = await hydrateFromFirestore(true);
      const existing = state.schedules[groupId];
      if (!existing) {
        return res.status(404).json({ success: false, error: 'Schedule not found for this group.' });
      }

      delete state.schedules[groupId];
      const nowIso = new Date().toISOString();
      const db = getServerDb();
      await db.doc(`seminar_schedules/${existing.id}`).delete().catch(() => {});

      for (const rec of Object.values(state.codes)) {
        if (rec.groupId === groupId) {
          const msg = buildSeminarAccessMessage({
            code: rec.code,
            studentName: rec.studentName,
            groupId: rec.groupId,
            hoursLabel: rec.hoursLabel,
            days: rec.days,
            timeLabel: rec.timeLabel,
          });
          const nextRec: SeminarAccessCodeRecord = {
            ...rec,
            status: 'WAIT_FOR_SCHEDULE',
            scheduleId: null,
            smsMessage: msg,
            whatsappUrl: buildWhatsAppShareUrl(rec.studentPhone, msg),
            smsUrl: buildSmsShareUrl(rec.studentPhone, msg),
            updatedAt: nowIso,
          };
          state.codes[rec.code] = nextRec;
          await db.doc(`jamb_seminar_passes/${sanitizePassDocId(rec.code)}`).set(
            {
              status: 'WAIT_FOR_SCHEDULE',
              scheduleId: null,
              scheduleDate: null,
              scheduleStartTime: null,
              scheduleEndTime: null,
              scheduleDisplayRange: null,
              smsMessage: msg,
              whatsappUrl: nextRec.whatsappUrl,
              smsUrl: nextRec.smsUrl,
              updatedAt: nowIso,
            },
            { merge: true }
          ).catch(() => {});
        }
      }

      persistState(state);
      return res.json({
        success: true,
        message: `Removed schedule for ${groupId}. Members reset to Wait for Schedule Date.`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to delete schedule.',
      });
    }
  });

  // 7. Boss Dashboard: Resend SMS / WhatsApp for a student's unified EFADO-[Hours]-[Time]-[Number] code
  app.post('/api/jamb-admin/seminar/resend-message', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized Boss Admin session.',
        });
      }

      const code = String(req.body?.code || '').trim().toUpperCase();
      const state = await hydrateFromFirestore(true);
      const rec = state.codes[code];
      if (!rec) {
        return res.status(404).json({ success: false, error: 'Seminar Access Code not found.' });
      }

      const schedule = getLatestScheduleForGroup(state, rec.groupId);
      const message = buildSeminarAccessMessage({
        code: rec.code,
        studentName: rec.studentName,
        groupId: rec.groupId,
        hoursLabel: rec.hoursLabel,
        days: rec.days,
        timeLabel: rec.timeLabel,
        scheduleDate: schedule?.date || null,
        displayTimeRange: schedule?.displayTimeRange || null,
      });

      const dispatch = await dispatchSmsAndWhatsApp({ phone: rec.studentPhone, message });
      const updatedRec: SeminarAccessCodeRecord = {
        ...rec,
        smsMessage: message,
        smsStatus: dispatch.smsStatus,
        whatsappStatus: dispatch.whatsappStatus,
        whatsappUrl: dispatch.whatsappUrl,
        smsUrl: dispatch.smsUrl,
        updatedAt: new Date().toISOString(),
      };
      state.codes[code] = updatedRec;
      persistState(state);

      const db = getServerDb();
      await db.doc(`jamb_seminar_passes/${sanitizePassDocId(code)}`).set(
        {
          smsMessage: message,
          smsStatus: dispatch.smsStatus,
          whatsappStatus: dispatch.whatsappStatus,
          whatsappUrl: dispatch.whatsappUrl,
          smsUrl: dispatch.smsUrl,
          updatedAt: updatedRec.updatedAt,
        },
        { merge: true }
      ).catch(() => {});

      await Promise.all([
        appendDispatchLog(state, {
          code,
          groupId: rec.groupId,
          channel: 'SMS',
          recipientPhone: rec.studentPhone,
          message,
          deliveryStatus: dispatch.smsStatus,
          provider: dispatch.smsProvider,
        }),
        appendDispatchLog(state, {
          code,
          groupId: rec.groupId,
          channel: 'WHATSAPP',
          recipientPhone: rec.studentPhone,
          message,
          deliveryStatus: dispatch.whatsappStatus,
          provider: dispatch.whatsappProvider,
        }),
      ]);

      return res.json({
        success: true,
        record: updatedRec,
        message:
          dispatch.smsStatus === 'SENT' || dispatch.whatsappStatus === 'SENT'
            ? `Message sent for ${code}.`
            : `Direct SMS & WhatsApp links refreshed for ${code}.`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to resend message.',
      });
    }
  });

  // 8. Boss Dashboard: Bulk Generate Seminar Codes for Sale (Voucher System) inside jamb_seminar_passes
  app.post('/api/jamb-admin/seminar/vouchers/generate', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized Boss Admin session.',
        });
      }

      const body = req.body || {};
      const norm = normalizeMinutesAndTime(body.minutesPerDay, body.classTime || body.timeToken);
      const days = Math.floor(Number(body.days));
      const quantity = Math.floor(Number(body.quantity));
      const seminarTopic = String(body.topic || body.seminarTopic || '').trim().slice(0, 160);
      const vendorName = String(body.vendorName || body.vendor || '').trim().slice(0, 120);

      if (!norm) {
        return res.status(400).json({
          success: false,
          error: 'Please select valid (A) Hours Per Day and (C) Class Time.',
        });
      }
      if (!Number.isFinite(days) || days < 1 || days > 365) {
        return res.status(400).json({
          success: false,
          error: 'Please select valid (B) Number of Days.',
        });
      }
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 200) {
        return res.status(400).json({
          success: false,
          error: 'Quantity must be between 1 and 200 codes per batch.',
        });
      }

      const meta = buildClassGroupMeta(norm.minutesPerDay, norm.timeToken)!;
      const priceNgn = calculateSeminarNgnAmount(meta.minutesPerDay, days, 'seminar');
      const finalTopic = seminarTopic || `${meta.classLabel} (${meta.hoursLabel} · ${meta.timeLabel})`;
      const state = await hydrateFromFirestore(true);
      const existingSchedule = getLatestScheduleForGroup(state, meta.groupId);
      const nowIso = new Date().toISOString();
      const dateTag = nowIso.slice(0, 10).replace(/-/g, '');
      const batchId = `BATCH-${dateTag}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const generatedRecords: SeminarAccessCodeRecord[] = [];
      const dbDocsToWrite: Array<{ path: string; data: Record<string, any> }> = [];
      const takenCodes = new Set(Object.keys(state.codes));

      for (let i = 0; i < quantity; i++) {
        let code = '';
        for (let attempt = 0; attempt < 80; attempt++) {
          const candidate = generateClassCode(meta.hoursToken, meta.timeToken);
          if (!takenCodes.has(candidate)) {
            code = candidate;
            takenCodes.add(candidate);
            break;
          }
        }
        if (!code) {
          return res.status(409).json({
            success: false,
            error: `Could not generate ${quantity} unique 4-digit codes for ${meta.groupId}. Please try a smaller quantity.`,
          });
        }

        const smsMessage = buildSeminarAccessMessage({
          code,
          groupId: meta.groupId,
          hoursLabel: meta.hoursLabel,
          days,
          timeLabel: meta.timeLabel,
          scheduleDate: existingSchedule?.date || null,
          displayTimeRange: existingSchedule?.displayTimeRange || null,
        });

        const rec: SeminarAccessCodeRecord = {
          code,
          paymentReference: `VOUCHER-${batchId}-${code}`,
          groupId: meta.groupId,
          classLabel: meta.classLabel,
          hoursToken: meta.hoursToken,
          hoursLabel: meta.hoursLabel,
          minutesPerDay: meta.minutesPerDay,
          days,
          classTime: meta.timeToken,
          timeLabel: meta.timeLabel,
          studentName: '— (Not Activated)',
          studentPhone: '',
          studentEmail: '',
          userId: '',
          amount: priceNgn,
          amountNgn: priceNgn,
          currency: 'NGN',
          paymentMethod: 'voucher',
          mode: 'seminar',
          paid: false,
          source: 'voucher',
          voucherStatus: 'Unused',
          vendorName,
          batchId,
          seminarTopic: finalTopic,
          usedAt: null,
          status: existingSchedule ? 'SCHEDULED' : 'WAIT_FOR_SCHEDULE',
          scheduleId: existingSchedule?.id || null,
          smsMessage,
          smsStatus: 'QUEUED_LINK',
          whatsappStatus: 'QUEUED_LINK',
          whatsappUrl: buildWhatsAppShareUrl('', smsMessage),
          smsUrl: buildSmsShareUrl('', smsMessage),
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        state.codes[code] = rec;
        generatedRecords.push(rec);

        dbDocsToWrite.push({
          path: `jamb_seminar_passes/${sanitizePassDocId(code)}`,
          data: {
            code,
            groupId: meta.groupId,
            classLabel: meta.classLabel,
            hoursToken: meta.hoursToken,
            hoursLabel: meta.hoursLabel,
            timeToken: meta.timeToken,
            timeLabel: meta.timeLabel,
            classTime: meta.timeToken,
            name: '',
            studentName: '',
            phone: '',
            studentPhone: '',
            email: '',
            userId: '',
            paid: false,
            source: 'voucher',
            voucherStatus: 'Unused',
            vendorName,
            batchId,
            createdByEmail: admin.email,
            mode: 'seminar',
            seminarTopic: finalTopic,
            minutesPerDay: meta.minutesPerDay,
            days,
            amount: priceNgn,
            amountNgn: priceNgn,
            currency: 'NGN',
            paymentMethod: 'voucher',
            reference: rec.paymentReference,
            paymentReference: rec.paymentReference,
            status: rec.status,
            scheduleId: rec.scheduleId,
            smsMessage,
            smsStatus: 'QUEUED_LINK',
            whatsappStatus: 'QUEUED_LINK',
            whatsappUrl: rec.whatsappUrl,
            smsUrl: rec.smsUrl,
            createdAt: nowIso,
            updatedAt: nowIso,
            usedAt: null,
          },
        });
      }

      // Persist to Firestore in parallel chunks of 15
      const db = getServerDb();
      let persistedCount = 0;
      for (let i = 0; i < dbDocsToWrite.length; i += 15) {
        const chunk = dbDocsToWrite.slice(i, i + 15);
        await Promise.all(
          chunk.map(async (item) => {
            try {
              await db.doc(item.path).set(item.data, { merge: true });
              persistedCount += 1;
            } catch (err: any) {
              console.warn(`[SeminarManager] Voucher write note (${item.path}):`, err?.message || err);
            }
          })
        );
      }

      persistState(state);

      await appendDispatchLog(state, {
        code: batchId,
        groupId: meta.groupId,
        channel: 'SCHEDULE_NOTICE',
        recipientPhone: vendorName || `${quantity} voucher(s)`,
        message: `Generated ${quantity} Seminar Code(s) for ${meta.groupId} (${meta.hoursLabel} · ${days} ${days === 1 ? 'Day' : 'Days'} · ${meta.timeLabel}) @ ₦${priceNgn.toLocaleString()} each.${vendorName ? ` Assigned to ${vendorName}.` : ''}`,
        deliveryStatus: persistedCount > 0 ? 'SENT' : 'QUEUED_LINK',
        provider: 'boss_code_creator',
      });

      return res.json({
        success: true,
        batchId,
        quantity: generatedRecords.length,
        persistedCount,
        groupId: meta.groupId,
        classLabel: meta.classLabel,
        hoursLabel: meta.hoursLabel,
        days,
        timeLabel: meta.timeLabel,
        priceNgn,
        totalValueNgn: priceNgn * generatedRecords.length,
        seminarTopic: finalTopic,
        vendorName,
        codes: generatedRecords,
        message: `Generated ${generatedRecords.length} EFADO Seminar Code(s) in ${meta.groupId} (${priceNgn.toLocaleString()} NGN each).`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to generate Seminar Codes.',
      });
    }
  });

  // 9. Boss Dashboard: Assign or Update Vendor / Agent for a batch or list of Seminar Codes
  app.post('/api/jamb-admin/seminar/vouchers/assign-vendor', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized Boss Admin session.',
        });
      }

      const body = req.body || {};
      const vendorName = String(body.vendorName || body.vendor || '').trim().slice(0, 120);
      const batchId = String(body.batchId || '').trim();
      const codesInput = Array.isArray(body.codes)
        ? body.codes.map((c: unknown) => String(c || '').trim().toUpperCase()).filter(Boolean)
        : [];

      if (!vendorName) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a Vendor / Agent name.',
        });
      }
      if (!batchId && codesInput.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Please specify a batchId or at least one Seminar Code.',
        });
      }

      const state = await hydrateFromFirestore(true);
      const targetRecords = Object.values(state.codes).filter((c) => {
        if (batchId && c.batchId === batchId) return true;
        if (codesInput.length > 0 && codesInput.includes(c.code)) return true;
        return false;
      });

      if (targetRecords.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'No matching Seminar Codes found for vendor assignment.',
        });
      }

      const nowIso = new Date().toISOString();
      const db = getServerDb();

      for (let i = 0; i < targetRecords.length; i += 15) {
        const chunk = targetRecords.slice(i, i + 15);
        await Promise.all(
          chunk.map(async (rec) => {
            rec.vendorName = vendorName;
            rec.updatedAt = nowIso;
            state.codes[rec.code] = rec;
            await db
              .doc(`jamb_seminar_passes/${sanitizePassDocId(rec.code)}`)
              .set({ vendorName, updatedAt: nowIso }, { merge: true })
              .catch(() => {});
          })
        );
      }

      persistState(state);

      return res.json({
        success: true,
        updatedCount: targetRecords.length,
        vendorName,
        message: `Assigned ${targetRecords.length} code(s) to ${vendorName}.`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to assign Vendor / Agent.',
      });
    }
  });

  // 10. Student Tab 2 ("Enter Seminar Code"): Atomically activate an Unused EFADO voucher code
  app.post('/api/seminar-manager/activate-voucher', async (req, res) => {
    let lockKey = '';
    try {
      const rate = checkRateLimit(`sem_activate_${getClientIp(req)}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          success: false,
          message: `Too many attempts. Try again in ${rate.retryAfterSec}s.`,
        });
      }

      const body = req.body || {};
      const cleanCode = String(body.code || '').trim().toUpperCase();
      const studentName = String(body.name || body.studentName || '').trim().slice(0, 120);
      const studentPhone = String(body.phone || body.studentPhone || '').trim().slice(0, 40);

      if (!studentName) {
        return res.status(400).json({ success: false, message: 'Please enter your Full Name.' });
      }
      if (!studentPhone || studentPhone.replace(/\D/g, '').length < 7) {
        return res.status(400).json({ success: false, message: 'Please enter a valid Phone Number.' });
      }
      if (!cleanCode || !isValidSeminarAccessCode(cleanCode)) {
        return res.status(404).json({
          success: false,
          errorType: 'INVALID',
          message: 'Invalid code',
        });
      }

      lockKey = `sem_voucher:${cleanCode}`;
      if (!acquireInFlightLock(lockKey)) {
        return res.status(409).json({
          success: false,
          message: 'This code is currently being activated. Please wait a moment.',
        });
      }

      const authUser = await verifyBearerUser(req).catch(() => null);
      const state = await hydrateFromFirestore(true);
      const db = getServerDb();

      // Always fetch fresh document from jamb_seminar_passes before deciding Unused vs Used
      let rawPass: Record<string, any> | null = null;
      try {
        const snap = await db.doc(`jamb_seminar_passes/${sanitizePassDocId(cleanCode)}`).get();
        if (snap.exists) {
          rawPass = snap.data() as Record<string, any>;
        }
      } catch {}

      if (!rawPass) {
        const memRec = state.codes[cleanCode];
        if (!memRec) {
          return res.status(404).json({
            success: false,
            errorType: 'INVALID',
            message: 'Invalid code',
          });
        }
        rawPass = { ...memRec };
      }

      const isVoucher = rawPass.source === 'voucher' || rawPass.paymentMethod === 'voucher';
      const alreadyUsed =
        rawPass.voucherStatus === 'Used' ||
        rawPass.paid === true ||
        (!isVoucher && rawPass.paid !== false);

      if (alreadyUsed) {
        return res.status(409).json({
          success: false,
          errorType: 'ALREADY_USED',
          message: 'This code has already been used',
        });
      }

      const schedule = getLatestScheduleForGroup(state, String(rawPass.groupId || '').toUpperCase());
      const normalizedBase = normalizeJambSeminarPassRecord(rawPass, cleanCode, schedule);
      if (!normalizedBase) {
        return res.status(404).json({
          success: false,
          errorType: 'INVALID',
          message: 'Invalid code',
        });
      }

      const nowIso = new Date().toISOString();
      const expiresAt = new Date(Date.now() + Math.max(1, normalizedBase.days) * 24 * 60 * 60 * 1000).toISOString();
      const userId = String(authUser?.uid || body.userId || 'guest').trim().slice(0, 128);
      const studentEmail = String(authUser?.email || body.email || '').trim().toLowerCase().slice(0, 160);

      const smsMessage = buildSeminarAccessMessage({
        code: normalizedBase.code,
        studentName,
        groupId: normalizedBase.groupId,
        hoursLabel: normalizedBase.hoursLabel,
        days: normalizedBase.days,
        timeLabel: normalizedBase.timeLabel,
        scheduleDate: schedule?.date || null,
        displayTimeRange: schedule?.displayTimeRange || null,
      });

      const dispatch = await dispatchSmsAndWhatsApp({
        phone: studentPhone,
        message: smsMessage,
      });

      const activatedRecord: SeminarAccessCodeRecord = {
        ...normalizedBase,
        studentName,
        studentPhone,
        studentEmail,
        userId,
        paid: true,
        source: 'voucher',
        voucherStatus: 'Used',
        usedAt: nowIso,
        status: schedule ? 'SCHEDULED' : 'WAIT_FOR_SCHEDULE',
        scheduleId: schedule?.id || null,
        smsMessage,
        smsStatus: dispatch.smsStatus,
        whatsappStatus: dispatch.whatsappStatus,
        whatsappUrl: dispatch.whatsappUrl,
        smsUrl: dispatch.smsUrl,
        updatedAt: nowIso,
      };

      state.codes[normalizedBase.code] = activatedRecord;
      persistState(state);

      // Update ONE unified document in jamb_seminar_passes/{code}
      const updatePayload: Record<string, any> = {
        code: normalizedBase.code,
        groupId: normalizedBase.groupId,
        classLabel: normalizedBase.classLabel,
        hoursToken: normalizedBase.hoursToken,
        hoursLabel: normalizedBase.hoursLabel,
        timeToken: normalizedBase.classTime,
        timeLabel: normalizedBase.timeLabel,
        classTime: normalizedBase.classTime,
        minutesPerDay: normalizedBase.minutesPerDay,
        days: normalizedBase.days,
        name: studentName,
        studentName,
        phone: studentPhone,
        studentPhone,
        email: studentEmail,
        userId,
        paid: true,
        source: 'voucher',
        voucherStatus: 'Used',
        usedAt: nowIso,
        expiresAt,
        status: activatedRecord.status,
        scheduleId: activatedRecord.scheduleId,
        smsMessage,
        smsStatus: dispatch.smsStatus,
        whatsappStatus: dispatch.whatsappStatus,
        whatsappUrl: dispatch.whatsappUrl,
        smsUrl: dispatch.smsUrl,
        updatedAt: nowIso,
      };

      await db.doc(`jamb_seminar_passes/${sanitizePassDocId(normalizedBase.code)}`).set(updatePayload, { merge: true }).catch((err: any) => {
        console.warn('[SeminarManager] Activate voucher pass write note:', err?.message || err);
      });

      // Mirror enrollment into the automatic class group's members collection so group & facilitator views stay synced
      const memberId = `${userId}_${normalizedBase.code}`.replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 128);
      await db
        .doc(`class_groups/${normalizedBase.groupId}/members/${memberId}`)
        .set(
          {
            memberId,
            groupId: normalizedBase.groupId,
            classLabel: normalizedBase.classLabel,
            hoursToken: normalizedBase.hoursToken,
            hoursLabel: normalizedBase.hoursLabel,
            minutesPerDay: normalizedBase.minutesPerDay,
            timeToken: normalizedBase.classTime,
            timeLabel: normalizedBase.timeLabel,
            code: normalizedBase.code,
            userId,
            studentName,
            phone: studentPhone,
            email: studentEmail,
            days: normalizedBase.days,
            amount: normalizedBase.amount,
            amountNgn: normalizedBase.amountNgn,
            currency: normalizedBase.currency,
            paymentMethod: 'voucher',
            gateway: 'voucher',
            reference: normalizedBase.paymentReference,
            mode: 'seminar',
            joinedAt: nowIso,
            expiresAt,
          },
          { merge: true }
        )
        .catch(() => {});

      await Promise.all([
        appendDispatchLog(state, {
          code: normalizedBase.code,
          groupId: normalizedBase.groupId,
          channel: 'SMS',
          recipientPhone: studentPhone,
          message: smsMessage,
          deliveryStatus: dispatch.smsStatus,
          provider: dispatch.smsProvider,
        }),
        appendDispatchLog(state, {
          code: normalizedBase.code,
          groupId: normalizedBase.groupId,
          channel: 'WHATSAPP',
          recipientPhone: studentPhone,
          message: smsMessage,
          deliveryStatus: dispatch.whatsappStatus,
          provider: dispatch.whatsappProvider,
        }),
      ]);

      const timeLock = evaluateSeminarTimeLock(schedule, activatedRecord);

      return res.json({
        success: true,
        code: normalizedBase.code,
        groupId: normalizedBase.groupId,
        classLabel: normalizedBase.classLabel,
        record: activatedRecord,
        schedule,
        timeLock,
        expiresAt,
        message: `Payment Successful. Your Class Code is ${normalizedBase.code}. You are in ${normalizedBase.classLabel}.`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Could not activate seminar code right now. Please try again.',
      });
    } finally {
      if (lockKey) releaseInFlightLock(lockKey);
    }
  });
}
