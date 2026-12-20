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
  buildNexusPostClassMessage,
  buildNexusReminderMessage,
  buildNexusScheduleMessage,
  buildSeminarAccessMessage,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
  computeMatchedScheduleWindow,
  DEVICE_LOCK_TTL_MS,
  evaluateSeminarTimeLock,
  formatReadableDate,
  isValidSeminarAccessCode,
  normalizeJambSeminarPassRecord,
  normalizePhoneForWhatsApp,
  REPLAY_WINDOW_MS,
  SEMINAR_DEFAULT_TIMEZONE,
  type SeminarAccessCodeRecord,
  type SeminarAttendanceRecord,
  type SeminarCertificateInfo,
  type SeminarDispatchLogRecord,
  type SeminarFeedbackRecord,
  type SeminarMaterialRecord,
  type SeminarReplayRecord,
  type SeminarScheduleRecord,
} from '../constants/seminarManagerConfig.js';

interface SeminarDeviceLockRecord {
  code: string;
  deviceSessionId: string;
  studentName: string;
  lockedAt: string;
  lastHeartbeatAt: string;
}

interface SeminarManagerStateStore {
  codes: Record<string, SeminarAccessCodeRecord>;
  schedules: Record<string, SeminarScheduleRecord>;
  logs: SeminarDispatchLogRecord[];
  attendance: Record<string, SeminarAttendanceRecord>;
  materials: Record<string, SeminarMaterialRecord>;
  replays: Record<string, SeminarReplayRecord>;
  feedback: Record<string, SeminarFeedbackRecord>;
  deviceLocks: Record<string, SeminarDeviceLockRecord>;
  sentReminders: Record<string, string>;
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

function emptyStateStore(): SeminarManagerStateStore {
  return {
    codes: {},
    schedules: {},
    logs: [],
    attendance: {},
    materials: {},
    replays: {},
    feedback: {},
    deviceLocks: {},
    sentReminders: {},
  };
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
        logs: Array.isArray(parsed.logs) ? parsed.logs.slice(0, 350) : [],
        attendance: parsed.attendance && typeof parsed.attendance === 'object' ? parsed.attendance : {},
        materials: parsed.materials && typeof parsed.materials === 'object' ? parsed.materials : {},
        replays: parsed.replays && typeof parsed.replays === 'object' ? parsed.replays : {},
        feedback: parsed.feedback && typeof parsed.feedback === 'object' ? parsed.feedback : {},
        deviceLocks: parsed.deviceLocks && typeof parsed.deviceLocks === 'object' ? parsed.deviceLocks : {},
        sentReminders: parsed.sentReminders && typeof parsed.sentReminders === 'object' ? parsed.sentReminders : {},
      };
      return stateCache;
    }
  } catch (err: any) {
    console.warn('[SeminarManager] Cache read note:', err?.message || err);
  }
  stateCache = emptyStateStore();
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
    const [
      schedulesSnap,
      passesSnap,
      logsSnap,
      attendanceSnap,
      materialsSnap,
      replaysSnap,
      feedbackSnap,
      locksSnap,
    ] = await Promise.all([
      db.collection('seminar_schedules').limit(100).get().catch(() => null),
      db.collection('jamb_seminar_passes').limit(500).get().catch(() => null),
      db.collection('seminar_dispatch_logs').limit(200).get().catch(() => null),
      db.collection('seminar_attendance').limit(300).get().catch(() => null),
      db.collection('seminar_materials').limit(200).get().catch(() => null),
      db.collection('seminar_replays').limit(100).get().catch(() => null),
      db.collection('seminar_feedback').limit(200).get().catch(() => null),
      db.collection('seminar_device_locks').limit(200).get().catch(() => null),
    ]);

    if (schedulesSnap?.docs) {
      for (const d of schedulesSnap.docs) {
        const data = d.data() as SeminarScheduleRecord;
        if (data?.groupId) {
          state.schedules[String(data.groupId).toUpperCase()] = { ...data, id: d.id };
        }
      }
    }

    if (attendanceSnap?.docs) {
      for (const d of attendanceSnap.docs) {
        const data = d.data() as SeminarAttendanceRecord;
        if (data?.code) {
          state.attendance[d.id] = { ...data, id: d.id };
        }
      }
    }

    if (materialsSnap?.docs) {
      for (const d of materialsSnap.docs) {
        const data = d.data() as SeminarMaterialRecord;
        if (data?.groupId && data?.fileUrl) {
          state.materials[d.id] = { ...data, id: d.id };
        }
      }
    }

    if (replaysSnap?.docs) {
      for (const d of replaysSnap.docs) {
        const data = d.data() as SeminarReplayRecord;
        if (data?.groupId && data?.videoUrl) {
          state.replays[d.id] = { ...data, id: d.id };
        }
      }
    }

    if (feedbackSnap?.docs) {
      for (const d of feedbackSnap.docs) {
        const data = d.data() as SeminarFeedbackRecord;
        if (data?.code && data?.rating) {
          state.feedback[d.id] = { ...data, id: d.id };
        }
      }
    }

    if (locksSnap?.docs) {
      const nowMs = Date.now();
      for (const d of locksSnap.docs) {
        const data = d.data() as SeminarDeviceLockRecord;
        const beatMs = Date.parse(data?.lastHeartbeatAt || '');
        if (data?.code && data?.deviceSessionId && Number.isFinite(beatMs) && nowMs - beatMs < DEVICE_LOCK_TTL_MS) {
          state.deviceLocks[String(data.code).toUpperCase()] = data;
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

function computeNexusPhoneHash(rawPhone: string): string {
  const digits = normalizePhoneForWhatsApp(rawPhone);
  if (!digits || digits.length < 7) return '';
  // Match normalizeNexusPhoneKey from nexus-edu-connect-routes (234XXXXXXXXXX -> 0XXXXXXXXXX if needed, or digits)
  const local = digits.startsWith('234') && digits.length === 13 ? `0${digits.slice(3)}` : digits;
  return crypto.createHash('sha256').update(local).digest('hex');
}

function isSafeHttpUrl(rawUrl: unknown): string {
  const str = String(rawUrl || '').trim();
  if (!str) return '';
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {}
  return '';
}

function getLatestActiveReplayForGroup(
  state: SeminarManagerStateStore,
  groupId: string,
  nowMs: number = Date.now()
): SeminarReplayRecord | null {
  const matches = Object.values(state.replays)
    .filter((r) => r.groupId === groupId && Date.parse(r.expiresAtIso) >= nowMs)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return matches[0] || null;
}

function getMaterialsForGroup(state: SeminarManagerStateStore, groupId: string): SeminarMaterialRecord[] {
  return Object.values(state.materials)
    .filter((m) => m.groupId === groupId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

function computeCertificateInfoForCode(
  state: SeminarManagerStateStore,
  rec: SeminarAccessCodeRecord,
  schedule: SeminarScheduleRecord | null
): SeminarCertificateInfo {
  const records = Object.values(state.attendance).filter((a) => a.code === rec.code);
  const distinctDays = new Set<string>();
  let totalMinutes = 0;
  for (const a of records) {
    if (a.date) distinctDays.add(a.date);
    totalMinutes += Math.max(0, Number(a.totalMinutes || 0));
  }
  const attendedDays = distinctDays.size;
  const requiredDays = Math.max(1, Number(rec.days || 1));
  const eligible = attendedDays >= requiredDays;
  const digest = crypto
    .createHash('sha256')
    .update(`${rec.code}:${rec.groupId}:${rec.studentName}`)
    .digest('hex')
    .slice(0, 10)
    .toUpperCase();
  const certificateId = `CERT-${rec.code.replace(/[^A-Z0-9]/g, '')}-${digest}`;
  const verifyUrl = `https://www.e-fado.com/?verifyCert=${encodeURIComponent(certificateId)}&code=${encodeURIComponent(rec.code)}`;
  return {
    eligible,
    attendedDays,
    requiredDays,
    totalMinutes: Math.round(totalMinutes),
    certificateId,
    studentName: rec.studentName,
    course: schedule?.topic || rec.seminarTopic || `${rec.classLabel} Live Seminar`,
    hoursLabel: rec.hoursLabel,
    days: requiredDays,
    completedDate: records[0]?.date || schedule?.date || new Date().toISOString().slice(0, 10),
    code: rec.code,
    groupId: rec.groupId,
    verifyUrl,
  };
}

/**
 * Primary EFADO Nexus Hub Chat delivery helper.
 * Uses the exact same phone-hash room convention as nexus-edu-connect-routes.ts
 * (`edu-pin-${phoneHash.slice(0,16)}`, `edu_nexus_chat_accounts`, `edu_nexus_pin_messages`,
 * `gist_chat_messages`, and `efado_notifications`) so "same phone = same chat".
 */
async function deliverToNexusHubChat(params: {
  student: SeminarAccessCodeRecord;
  message: string;
  tag: 'SCHEDULE' | 'REMINDER_24H' | 'REMINDER_1H' | 'REMINDER_10M' | 'POST_CLASS';
  dedupKey: string;
  topic: string;
}): Promise<{ delivered: boolean; personalRoomId: string }> {
  const db = getServerDb();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const phoneHash = computeNexusPhoneHash(params.student.studentPhone);
  const personalRoomId = phoneHash
    ? `edu-pin-${phoneHash.slice(0, 16)}`
    : `seminar-${params.student.groupId.toLowerCase()}`;
  const digest = crypto
    .createHash('sha256')
    .update(`${params.dedupKey}:${params.student.code}`)
    .digest('hex')
    .slice(0, 20);
  const msgId = `pinmsg_sem_${digest}`;

  let delivered = false;
  try {
    await db.collection('edu_nexus_pin_messages').doc(msgId).set(
      {
        id: msgId,
        phoneHash: phoneHash || `code:${params.student.code}`,
        roomId: personalRoomId,
        groupRoomId: 'JAMB',
        seminarGroupId: params.student.groupId,
        sector: 'JAMB',
        sectorLabel: 'JAMB Seminar',
        pinCode: params.student.code,
        senderId: 'efado_seminar_desk',
        senderName: 'EFADO Live Seminar Desk',
        content: params.message,
        msgType: 'seminar_notice',
        noticeTag: params.tag,
        topic: params.topic,
        source: 'SEMINAR_MANAGER',
        createdAtIso: nowIso,
        createdAtMs: nowMs,
      },
      { merge: true }
    );
    delivered = true;
  } catch {}

  if (phoneHash) {
    try {
      const accRef = db.collection('edu_nexus_chat_accounts').doc(phoneHash);
      const snap = await accRef.get().catch(() => null);
      const exists = Boolean(snap && (typeof snap.exists === 'function' ? snap.exists() : snap.exists));
      const existingData = exists ? (snap.data() || {}) : {};
      const existingIds: string[] = Array.isArray(existingData.pinMessageIds) ? existingData.pinMessageIds : [];
      const existingGroups: string[] = Array.isArray(existingData.joinedGroups) ? existingData.joinedGroups : [];
      await accRef.set(
        {
          id: phoneHash,
          phoneHash,
          displayName: existingData.displayName || params.student.studentName,
          personalRoomId,
          joinedGroups: Array.from(new Set([...existingGroups, personalRoomId, 'JAMB', params.student.groupId])).slice(0, 25),
          pinMessageIds: Array.from(new Set([...existingIds, msgId])).slice(-30),
          lastSeminarCode: params.student.code,
          updatedAtIso: nowIso,
        },
        { merge: true }
      );
      delivered = true;
    } catch {}
  }

  try {
    await db.collection('gist_chat_messages').doc(msgId).set(
      {
        id: msgId,
        roomId: personalRoomId,
        groupId: params.student.groupId,
        senderId: 'efado_seminar_desk',
        senderName: 'EFADO Live Seminar Desk',
        receiverId: params.student.userId !== 'guest' ? params.student.userId : personalRoomId,
        recipientId: params.student.userId !== 'guest' ? params.student.userId : personalRoomId,
        content: params.message,
        msgType: 'seminar_notice',
        seminarCode: params.student.code,
        topic: params.topic,
        createdAtIso: nowIso,
        createdAtMs: nowMs,
      },
      { merge: true }
    );
    delivered = true;
  } catch {}

  try {
    await db.collection('efado_notifications').doc(`notif_${msgId}`).set(
      {
        id: `notif_${msgId}`,
        userId:
          params.student.userId && params.student.userId !== 'guest'
            ? params.student.userId
            : `phone:${normalizePhoneForWhatsApp(params.student.studentPhone)}`,
        type: `SEMINAR_${params.tag}`,
        title: `EFADO Seminar: ${params.topic}`,
        message: params.message,
        seminarCode: params.student.code,
        groupId: params.student.groupId,
        isRead: false,
        link: '/nexus',
        createdAt: nowIso,
      },
      { merge: true }
    );
    delivered = true;
  } catch {}

  return { delivered, personalRoomId };
}

let lastAutoReminderCheckMs = 0;

async function runAutomatedNexusReminders(state: SeminarManagerStateStore, force = false): Promise<{
  sent24h: number;
  sent1h: number;
  sent10m: number;
  sentPostClass: number;
}> {
  const nowMs = Date.now();
  const result = { sent24h: 0, sent1h: 0, sent10m: 0, sentPostClass: 0 };
  if (!force && nowMs - lastAutoReminderCheckMs < 60_000) return result;
  lastAutoReminderCheckMs = nowMs;

  for (const schedule of Object.values(state.schedules)) {
    const startMs = Date.parse(schedule.startAtIso || '');
    const endMs = Date.parse(schedule.endAtIso || '');
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;

    const startsInMs = startMs - nowMs;
    const students = Object.values(state.codes).filter(
      (c) => c.groupId === schedule.groupId && !(c.source === 'voucher' && c.voucherStatus === 'Unused')
    );
    if (students.length === 0) continue;

    let tag: 'REMINDER_24H' | 'REMINDER_1H' | 'REMINDER_10M' | 'POST_CLASS' | null = null;
    if (startsInMs > 60 * 60_000 && startsInMs <= 24 * 60 * 60_000) {
      tag = 'REMINDER_24H';
    } else if (startsInMs > 10 * 60_000 && startsInMs <= 60 * 60_000) {
      tag = 'REMINDER_1H';
    } else if (startsInMs > 0 && startsInMs <= 10 * 60_000) {
      tag = 'REMINDER_10M';
    } else if (nowMs > endMs && nowMs <= endMs + REPLAY_WINDOW_MS) {
      tag = 'POST_CLASS';
    }

    if (!tag) continue;
    const dedupKey = `${schedule.id}:${tag}`;
    if (state.sentReminders[dedupKey]) continue;

    state.sentReminders[dedupKey] = new Date(nowMs).toISOString();
    let count = 0;
    for (const student of students) {
      const msg =
        tag === 'POST_CLASS'
          ? buildNexusPostClassMessage({
              studentName: student.studentName,
              topic: schedule.topic,
              code: student.code,
            })
          : buildNexusReminderMessage({
              studentName: student.studentName,
              topic: schedule.topic,
              date: schedule.date,
              displayTimeRange: schedule.displayTimeRange,
              groupId: schedule.groupId,
              code: student.code,
              reminderKind: tag === 'REMINDER_24H' ? '24H' : tag === 'REMINDER_1H' ? '1H' : '10M',
            });
      const delivery = await deliverToNexusHubChat({
        student,
        message: msg,
        tag,
        dedupKey,
        topic: schedule.topic,
      });
      if (delivery.delivered) count += 1;
    }

    if (tag === 'REMINDER_24H') result.sent24h += count;
    if (tag === 'REMINDER_1H') result.sent1h += count;
    if (tag === 'REMINDER_10M') result.sent10m += count;
    if (tag === 'POST_CLASS') result.sentPostClass += count;

    await appendDispatchLog(state, {
      code: schedule.groupId,
      groupId: schedule.groupId,
      channel:
        tag === 'REMINDER_24H'
          ? 'NEXUS_REMINDER_24H'
          : tag === 'REMINDER_1H'
            ? 'NEXUS_REMINDER_1H'
            : tag === 'REMINDER_10M'
              ? 'NEXUS_REMINDER_10M'
              : 'NEXUS_POST_CLASS',
      recipientPhone: `${count} student(s) via Nexus Hub Chat`,
      message: `${tag} sent for "${schedule.topic}" (${schedule.groupId}).`,
      deliveryStatus: 'SENT',
      provider: 'efado_nexus_hub_chat',
    });
  }

  persistState(state);
  return result;
}

function isDeviceLockActiveForAnotherDevice(
  state: SeminarManagerStateStore,
  code: string,
  deviceSessionId: string,
  nowMs: number = Date.now()
): SeminarDeviceLockRecord | null {
  if (!deviceSessionId) return null;
  const existing = state.deviceLocks[code];
  if (!existing) return null;
  const beatMs = Date.parse(existing.lastHeartbeatAt || '');
  if (!Number.isFinite(beatMs) || nowMs - beatMs >= DEVICE_LOCK_TTL_MS) {
    delete state.deviceLocks[code];
    return null;
  }
  if (existing.deviceSessionId !== deviceSessionId) {
    return existing;
  }
  return null;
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
      const deviceSessionId = String(req.body?.deviceSessionId || '').trim().slice(0, 128);
      const isTutor = Boolean(req.body?.isTutor === true);

      // Non-blocking background check for due automated reminders / post-class notices
      void runAutomatedNexusReminders(state, false).catch(() => {});

      const activeReplay = getLatestActiveReplayForGroup(state, record.groupId);
      const groupMaterials = getMaterialsForGroup(state, record.groupId);
      const certificate = computeCertificateInfoForCode(state, record, schedule);

      // Single-Device Enforcement: Only block second device when attempting LIVE class entry
      if (timeLock.allowed && deviceSessionId && !isTutor) {
        const conflict = isDeviceLockActiveForAnotherDevice(state, record.code, deviceSessionId);
        if (conflict) {
          await appendDispatchLog(state, {
            code: record.code,
            groupId: record.groupId,
            channel: 'DEVICE_BLOCKED',
            recipientPhone: record.studentPhone || 'unknown',
            message: `Blocked second device session for ${record.code} (already active on another device).`,
            deliveryStatus: 'FAILED',
            provider: 'device_lock',
          });
          return res.status(409).json({
            success: false,
            found: true,
            allowed: false,
            deviceBlocked: true,
            code: record.code,
            record,
            schedule,
            timeLock,
            message: 'This code is already active on another device. Close the other session first.',
            serverNowIso: new Date().toISOString(),
          });
        }
      }

      return res.json({
        success: true,
        found: true,
        allowed: timeLock.allowed,
        waitingRoom: Boolean(timeLock.waitingRoom),
        roomMode: timeLock.roomMode,
        code: record.code,
        record,
        schedule,
        timeLock,
        replay: activeReplay,
        materialsCount: groupMaterials.length,
        certificate,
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

      const nowMs = Date.now();
      const activeDeviceLocks = Object.values(state.deviceLocks).filter(
        (l) => nowMs - Date.parse(l.lastHeartbeatAt || '') < DEVICE_LOCK_TTL_MS
      );

      // Opportunistically process any due Nexus Hub Chat reminders
      void runAutomatedNexusReminders(state, false).catch(() => {});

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
          activeDevices: activeDeviceLocks.length,
          attendanceCount: Object.keys(state.attendance).length,
          materialsCount: Object.keys(state.materials).length,
          replaysCount: Object.keys(state.replays).length,
          feedbackCount: Object.keys(state.feedback).length,
        },
        groups,
        codes: allCodes,
        batches,
        schedules: Object.values(state.schedules).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)),
        attendance: Object.values(state.attendance).sort((a, b) => Date.parse(b.joinTime) - Date.parse(a.joinTime)),
        materials: Object.values(state.materials).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
        replays: Object.values(state.replays).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
        feedback: Object.values(state.feedback).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
        deviceLocks: activeDeviceLocks,
        logs: state.logs.slice(0, 200),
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

      // Update ALL students belonging to this exact Automatic Class Group + send PRIMARY Nexus Hub Chat message
      const groupCodes = Object.values(state.codes).filter((c) => c.groupId === groupMeta.groupId);
      let nexusSentCount = 0;
      for (const rec of groupCodes) {
        const isUnused = rec.source === 'voucher' && rec.voucherStatus === 'Unused';
        const nexusMessage = buildNexusScheduleMessage({
          studentName: rec.studentName,
          topic: scheduleRecord.topic,
          date: scheduleRecord.date,
          displayTimeRange: scheduleRecord.displayTimeRange,
          groupId: rec.groupId,
          code: rec.code,
        });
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
          seminarTopic: scheduleRecord.topic,
          smsMessage: updatedMsg,
          whatsappUrl: buildWhatsAppShareUrl(rec.studentPhone, nexusMessage),
          smsUrl: buildSmsShareUrl(rec.studentPhone, nexusMessage),
          updatedAt: nowIso,
        };
        state.codes[rec.code] = updatedRec;
        await db.doc(`jamb_seminar_passes/${sanitizePassDocId(rec.code)}`).set(
          {
            status: 'SCHEDULED',
            scheduleId,
            seminarTopic: scheduleRecord.topic,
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

        if (!isUnused) {
          const delivery = await deliverToNexusHubChat({
            student: updatedRec,
            message: nexusMessage,
            tag: 'SCHEDULE',
            dedupKey: `${scheduleId}:SCHEDULE`,
            topic: scheduleRecord.topic,
          });
          if (delivery.delivered) nexusSentCount += 1;
        }
      }

      // Sync room topic on live_classes/{groupId} so whiteboard & header ALWAYS match scheduled topic
      await db.doc(`live_classes/${groupMeta.groupId}`).set(
        {
          seminarId: groupMeta.groupId,
          topic: scheduleRecord.topic,
          teacherName: 'EFADO - Facilitator',
          updatedBy: admin.email,
          updatedAt: nowIso,
        },
        { merge: true }
      ).catch(() => {});

      // Auto-create / update Seminar Group Chat in EFADO Connect (Tutor = Admin, all activated students added)
      const activatedMembers = Array.from(
        new Set(
          groupCodes
            .filter((r) => !(r.source === 'voucher' && r.voucherStatus === 'Unused') && r.userId && r.userId !== 'guest')
            .map((r) => r.userId)
        )
      );
      await db.doc(`gist_groups/${groupMeta.groupId}`).set(
        {
          id: groupMeta.groupId,
          name: `Seminar · ${groupMeta.groupId} (${scheduleRecord.topic})`,
          category: 'EFADO Live Seminar Group',
          groupId: groupMeta.groupId,
          adminEmail: admin.email,
          tutorRole: 'admin',
          isSeminarGroup: true,
          rules: 'Official EFADO Seminar Group Chat. Tutor is admin. Keep questions focused on today\'s topic.',
          members: activatedMembers,
          memberCount: activatedMembers.length,
          topic: scheduleRecord.topic,
          scheduleDate: scheduleRecord.date,
          displayTimeRange: scheduleRecord.displayTimeRange,
          updatedAtIso: nowIso,
        },
        { merge: true }
      ).catch(() => {});

      const groupMsgId = `semgrp_${sanitizePassDocId(groupMeta.groupId)}_${scheduleRecord.date}`;
      await db.doc(`chats/${groupMeta.groupId}`).set(
        {
          id: groupMeta.groupId,
          name: `Seminar · ${groupMeta.groupId}`,
          isSeminarGroup: true,
          lastMessage: `Class Scheduled: ${scheduleRecord.topic} (${scheduleRecord.displayTimeRange})`,
          lastSenderName: 'EFADO Live Seminar Desk',
          updatedAtIso: nowIso,
        },
        { merge: true }
      ).catch(() => {});

      await db.doc(`gist_chat_messages/${groupMsgId}`).set(
        {
          id: groupMsgId,
          roomId: groupMeta.groupId,
          groupId: groupMeta.groupId,
          senderId: 'efado_seminar_desk',
          senderName: 'EFADO Live Seminar Desk',
          content: `📢 Class Scheduled for ${groupMeta.groupId}: "${scheduleRecord.topic}" on ${formatReadableDate(scheduleRecord.date)}, ${scheduleRecord.displayTimeRange}. Tap below to view your schedule or join when class opens!`,
          msgType: 'seminar_notice',
          topic: scheduleRecord.topic,
          scheduleDate: scheduleRecord.date,
          displayTimeRange: scheduleRecord.displayTimeRange,
          createdAtIso: nowIso,
          createdAtMs: Date.now(),
        },
        { merge: true }
      ).catch(() => {});

      persistState(state);

      await Promise.all([
        appendDispatchLog(state, {
          code: groupMeta.groupId,
          groupId: groupMeta.groupId,
          channel: 'SCHEDULE_NOTICE',
          recipientPhone: `${groupCodes.length} student(s)`,
          message: `Scheduled "${scheduleRecord.topic}" for ${groupMeta.groupId} on ${formatReadableDate(dateStr)}, ${matched.displayTimeRange}.`,
          deliveryStatus: 'SENT',
          provider: 'boss_dashboard',
        }),
        appendDispatchLog(state, {
          code: groupMeta.groupId,
          groupId: groupMeta.groupId,
          channel: 'NEXUS_CHAT',
          recipientPhone: `${nexusSentCount} student(s) in Nexus Hub Chat`,
          message: `Sent schedule message for "${scheduleRecord.topic}" to ${nexusSentCount} activated student(s) inside EFADO Nexus Hub Chat.`,
          deliveryStatus: nexusSentCount > 0 ? 'SENT' : 'QUEUED_LINK',
          provider: 'efado_nexus_hub_chat',
        }),
      ]);

      return res.json({
        success: true,
        schedule: scheduleRecord,
        updatedStudents: groupCodes.length,
        nexusSentCount,
        message: `Scheduled "${scheduleRecord.topic}" for ${groupMeta.groupId} on ${formatReadableDate(dateStr)}, ${matched.displayTimeRange}. Sent to ${nexusSentCount} student(s) inside EFADO Nexus Hub Chat!`,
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

  // 11. Manual / Cron Trigger for Automated Nexus Hub Chat Reminders (24h, 1h, 10m, Post-Class)
  app.post('/api/jamb-admin/seminar/run-reminders', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) {
        return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
      }
      const state = await hydrateFromFirestore(true);
      const summary = await runAutomatedNexusReminders(state, true);
      const total = summary.sent24h + summary.sent1h + summary.sent10m + summary.sentPostClass;
      return res.json({
        success: true,
        summary,
        message:
          total > 0
            ? `Sent ${total} Nexus Hub Chat reminder(s) (24h: ${summary.sent24h}, 1h: ${summary.sent1h}, 10m: ${summary.sent10m}, Post-class: ${summary.sentPostClass}).`
            : 'All due reminders are already up to date (no new reminders pending right now).',
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to run reminders.' });
    }
  });

  // 12. Attendance Join + Single-Device Lock (One EFADO Code = One Device at a time)
  app.post('/api/seminar-manager/attendance/join', async (req, res) => {
    try {
      const body = req.body || {};
      const cleanCode = String(body.code || '').trim().toUpperCase();
      const deviceSessionId = String(body.deviceSessionId || '').trim().slice(0, 128);
      const isTutor = Boolean(body.isTutor === true);
      if (!cleanCode) {
        return res.status(400).json({ success: false, message: 'Missing Seminar Access Code.' });
      }

      const state = await hydrateFromFirestore(true);
      const rec = state.codes[cleanCode];
      if (!rec && !isTutor) {
        return res.status(404).json({ success: false, message: 'Seminar Access Code not found.' });
      }

      const schedule = rec ? getLatestScheduleForGroup(state, rec.groupId) : null;
      if (rec && !isTutor) {
        const timeLock = evaluateSeminarTimeLock(schedule, rec);
        if (!timeLock.allowed) {
          return res.status(403).json({
            success: false,
            blocked: true,
            timeLock,
            message: timeLock.message,
          });
        }

        if (deviceSessionId) {
          const conflict = isDeviceLockActiveForAnotherDevice(state, cleanCode, deviceSessionId);
          if (conflict) {
            await appendDispatchLog(state, {
              code: cleanCode,
              groupId: rec.groupId,
              channel: 'DEVICE_BLOCKED',
              recipientPhone: rec.studentPhone || 'unknown',
              message: `Second device blocked for ${cleanCode} during live class.`,
              deliveryStatus: 'FAILED',
              provider: 'device_lock',
            });
            return res.status(409).json({
              success: false,
              deviceBlocked: true,
              message: 'This code is already active on another device. Close the other session first.',
            });
          }
        }
      }

      const nowIso = new Date().toISOString();
      const todayDate = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10);
      const attId = `att_${sanitizePassDocId(cleanCode)}_${todayDate}_${crypto.randomBytes(2).toString('hex')}`;
      const db = getServerDb();

      if (rec && deviceSessionId && !isTutor) {
        const lockRec: SeminarDeviceLockRecord = {
          code: cleanCode,
          deviceSessionId,
          studentName: rec.studentName,
          lockedAt: nowIso,
          lastHeartbeatAt: nowIso,
        };
        state.deviceLocks[cleanCode] = lockRec;
        await db.doc(`seminar_device_locks/${sanitizePassDocId(cleanCode)}`).set(lockRec, { merge: true }).catch(() => {});
      }

      const attRec: SeminarAttendanceRecord = {
        id: attId,
        code: cleanCode,
        groupId: rec?.groupId || 'TEACHER',
        scheduleId: schedule?.id || null,
        studentName: String(body.studentName || rec?.studentName || 'Student').trim().slice(0, 120),
        studentPhone: rec?.studentPhone || '',
        date: todayDate,
        joinTime: nowIso,
        leaveTime: null,
        lastHeartbeatAt: nowIso,
        totalMinutes: 0,
        deviceSessionId,
        active: true,
      };
      state.attendance[attId] = attRec;
      persistState(state);
      await db.doc(`seminar_attendance/${attId}`).set(attRec, { merge: true }).catch(() => {});

      await appendDispatchLog(state, {
        code: cleanCode,
        groupId: attRec.groupId,
        channel: 'ATTENDANCE_JOIN',
        recipientPhone: attRec.studentPhone || attRec.studentName,
        message: `${attRec.studentName} (${cleanCode}) joined ${attRec.groupId}.`,
        deliveryStatus: 'SENT',
        provider: 'live_classroom',
      });

      return res.json({ success: true, attendance: attRec });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not log attendance join.' });
    }
  });

  // 13. Attendance Heartbeat (keeps single-device lock fresh & updates minutes)
  app.post('/api/seminar-manager/attendance/heartbeat', async (req, res) => {
    try {
      const body = req.body || {};
      const attendanceId = String(body.attendanceId || '').trim();
      const cleanCode = String(body.code || '').trim().toUpperCase();
      const deviceSessionId = String(body.deviceSessionId || '').trim().slice(0, 128);
      const state = await hydrateFromFirestore(false);
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const db = getServerDb();

      if (cleanCode && deviceSessionId) {
        const conflict = isDeviceLockActiveForAnotherDevice(state, cleanCode, deviceSessionId, nowMs);
        if (conflict) {
          return res.status(409).json({
            success: false,
            deviceBlocked: true,
            message: 'This code was opened on another device.',
          });
        }
        const existingLock = state.deviceLocks[cleanCode];
        if (existingLock && existingLock.deviceSessionId === deviceSessionId) {
          existingLock.lastHeartbeatAt = nowIso;
          await db.doc(`seminar_device_locks/${sanitizePassDocId(cleanCode)}`).set({ lastHeartbeatAt: nowIso }, { merge: true }).catch(() => {});
        }
      }

      if (attendanceId && state.attendance[attendanceId]) {
        const att = state.attendance[attendanceId];
        att.lastHeartbeatAt = nowIso;
        att.totalMinutes = Math.max(0, Math.round((nowMs - Date.parse(att.joinTime)) / 60_000));
        persistState(state);
        await db.doc(`seminar_attendance/${attendanceId}`).set(
          { lastHeartbeatAt: nowIso, totalMinutes: att.totalMinutes },
          { merge: true }
        ).catch(() => {});
      }

      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Heartbeat error.' });
    }
  });

  // 14. Attendance Leave + Release Device Lock
  app.post('/api/seminar-manager/attendance/leave', async (req, res) => {
    try {
      const body = req.body || {};
      const attendanceId = String(body.attendanceId || '').trim();
      const cleanCode = String(body.code || '').trim().toUpperCase();
      const deviceSessionId = String(body.deviceSessionId || '').trim().slice(0, 128);
      const state = await hydrateFromFirestore(false);
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const db = getServerDb();

      if (cleanCode && state.deviceLocks[cleanCode]) {
        if (!deviceSessionId || state.deviceLocks[cleanCode].deviceSessionId === deviceSessionId) {
          delete state.deviceLocks[cleanCode];
          await db.doc(`seminar_device_locks/${sanitizePassDocId(cleanCode)}`).delete().catch(() => {});
        }
      }

      if (attendanceId && state.attendance[attendanceId]) {
        const att = state.attendance[attendanceId];
        att.leaveTime = nowIso;
        att.lastHeartbeatAt = nowIso;
        att.active = false;
        att.totalMinutes = Math.max(1, Math.round((nowMs - Date.parse(att.joinTime)) / 60_000));
        await db.doc(`seminar_attendance/${attendanceId}`).set(att, { merge: true }).catch(() => {});
        await appendDispatchLog(state, {
          code: att.code,
          groupId: att.groupId,
          channel: 'ATTENDANCE_LEAVE',
          recipientPhone: att.studentPhone || att.studentName,
          message: `${att.studentName} (${att.code}) left ${att.groupId} after ${att.totalMinutes} min(s).`,
          deliveryStatus: 'SENT',
          provider: 'live_classroom',
        });
      }

      persistState(state);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not log leave.' });
    }
  });

  // 15. Boss: Upload / Add PDF or Slides Material for ONE Automatic Class Group
  app.post('/api/jamb-admin/seminar/materials/upload', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
      const body = req.body || {};
      const groupId = String(body.groupId || '').trim().toUpperCase();
      const title = String(body.title || '').trim().slice(0, 140);
      const fileName = String(body.fileName || title || 'study-material.pdf').trim().slice(0, 140);
      const fileUrl = isSafeHttpUrl(body.fileUrl);
      const fileType = String(body.fileType || 'PDF / Slides').trim().slice(0, 60);
      const sizeLabel = String(body.sizeLabel || 'PDF').trim().slice(0, 40);

      if (!ALL_CLASS_GROUPS.some((g) => g.groupId === groupId)) {
        return res.status(400).json({ success: false, error: 'Select a valid Automatic Class Group.' });
      }
      if (!title || !fileUrl) {
        return res.status(400).json({ success: false, error: 'Provide a Title and valid https:// file link (PDF / Slides).' });
      }

      const id = `mat_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      const record: SeminarMaterialRecord = {
        id,
        groupId,
        title,
        fileName,
        fileUrl,
        fileType,
        sizeLabel,
        uploadedByEmail: admin.email,
        createdAt: new Date().toISOString(),
      };
      const state = await hydrateFromFirestore(true);
      state.materials[id] = record;
      persistState(state);
      await getServerDb().doc(`seminar_materials/${id}`).set(record, { merge: true }).catch(() => {});

      await appendDispatchLog(state, {
        code: groupId,
        groupId,
        channel: 'MATERIAL_UPLOAD',
        recipientPhone: groupId,
        message: `Uploaded material "${title}" for ${groupId} only.`,
        deliveryStatus: 'SENT',
        provider: 'boss_dashboard',
      });

      return res.json({ success: true, material: record, message: `Saved "${title}" for ${groupId} students.` });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to save material.' });
    }
  });

  app.post('/api/jamb-admin/seminar/materials/delete', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
      const id = String(req.body?.id || '').trim();
      if (!id) return res.status(400).json({ success: false, error: 'Material id required.' });
      const state = await hydrateFromFirestore(true);
      delete state.materials[id];
      persistState(state);
      await getServerDb().doc(`seminar_materials/${id}`).delete().catch(() => {});
      return res.json({ success: true, message: 'Material deleted.' });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Could not delete material.' });
    }
  });

  // 16. Student: Fetch ONLY materials belonging to their EFADO code's exact group
  app.get('/api/seminar-manager/materials', async (req, res) => {
    try {
      const cleanCode = String(req.query.code || '').trim().toUpperCase();
      if (!cleanCode) return res.status(400).json({ success: false, message: 'EFADO code is required.' });
      const state = await hydrateFromFirestore(true);
      const rec = state.codes[cleanCode];
      if (!rec || (rec.source === 'voucher' && rec.voucherStatus === 'Unused')) {
        return res.status(403).json({ success: false, message: 'Valid activated EFADO code required to access group materials.' });
      }
      return res.json({
        success: true,
        groupId: rec.groupId,
        materials: getMaterialsForGroup(state, rec.groupId),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not load materials.' });
    }
  });

  // 17. Boss / Tutor: Publish Recording / Replay for 7 Days
  app.post('/api/jamb-admin/seminar/replays/save', async (req, res) => {
    try {
      const admin = await verifyAnyBossAdminRequest(req, true);
      if (!admin) return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
      const body = req.body || {};
      const groupId = String(body.groupId || '').trim().toUpperCase();
      const videoUrl = isSafeHttpUrl(body.videoUrl);
      const state = await hydrateFromFirestore(true);
      const schedule = state.schedules[groupId] || null;
      const topic = String(body.topic || schedule?.topic || `${groupId} Seminar Replay`).trim().slice(0, 140);

      if (!ALL_CLASS_GROUPS.some((g) => g.groupId === groupId)) {
        return res.status(400).json({ success: false, error: 'Select a valid Automatic Class Group.' });
      }
      if (!videoUrl) {
        return res.status(400).json({ success: false, error: 'Provide a valid https:// recording / replay URL.' });
      }

      const nowMs = Date.now();
      const endedAtIso = schedule?.endAtIso && Date.parse(schedule.endAtIso) <= nowMs ? schedule.endAtIso : new Date(nowMs).toISOString();
      const expiresAtIso = new Date(Date.parse(endedAtIso) + REPLAY_WINDOW_MS).toISOString();
      const id = `rep_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      const record: SeminarReplayRecord = {
        id,
        groupId,
        scheduleId: schedule?.id || null,
        topic,
        videoUrl,
        endedAtIso,
        expiresAtIso,
        uploadedByEmail: admin.email,
        createdAt: new Date(nowMs).toISOString(),
      };
      state.replays[id] = record;
      persistState(state);
      await getServerDb().doc(`seminar_replays/${id}`).set(record, { merge: true }).catch(() => {});

      await appendDispatchLog(state, {
        code: groupId,
        groupId,
        channel: 'REPLAY_PUBLISHED',
        recipientPhone: groupId,
        message: `Published 7-day replay for "${topic}" (${groupId}).`,
        deliveryStatus: 'SENT',
        provider: 'boss_dashboard',
      });

      // Notify students inside EFADO Nexus Hub Chat
      const students = Object.values(state.codes).filter(
        (c) => c.groupId === groupId && !(c.source === 'voucher' && c.voucherStatus === 'Unused')
      );
      for (const student of students) {
        const msg = buildNexusPostClassMessage({
          studentName: student.studentName,
          topic,
          code: student.code,
        });
        await deliverToNexusHubChat({
          student,
          message: msg,
          tag: 'POST_CLASS',
          dedupKey: `${id}:REPLAY`,
          topic,
        });
      }

      return res.json({
        success: true,
        replay: record,
        message: `Replay published for ${groupId} (available for 7 days) & sent to Nexus Hub Chat.`,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to save replay.' });
    }
  });

  // 18. Student: Access 7-day Replay with SAME EFADO code
  app.get('/api/seminar-manager/replay', async (req, res) => {
    try {
      const cleanCode = String(req.query.code || '').trim().toUpperCase();
      if (!cleanCode) return res.status(400).json({ success: false, message: 'EFADO code is required.' });
      const state = await hydrateFromFirestore(true);
      const rec = state.codes[cleanCode];
      if (!rec || (rec.source === 'voucher' && rec.voucherStatus === 'Unused')) {
        return res.status(403).json({ success: false, message: 'Valid activated EFADO code required.' });
      }
      const replay = getLatestActiveReplayForGroup(state, rec.groupId);
      if (!replay) {
        return res.status(404).json({
          success: false,
          message: 'No active replay is available right now (replays stay open for 7 days after class).',
        });
      }
      return res.json({ success: true, replay, groupId: rec.groupId });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not load replay.' });
    }
  });

  // 19. Student: Submit 1–5 Star Feedback
  app.post('/api/seminar-manager/feedback', async (req, res) => {
    try {
      const body = req.body || {};
      const cleanCode = String(body.code || '').trim().toUpperCase();
      const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating || 0))));
      const comment = String(body.comment || '').trim().slice(0, 500);
      if (!cleanCode || !Number.isFinite(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'Provide your EFADO code and a rating from 1 to 5 stars.' });
      }
      const state = await hydrateFromFirestore(true);
      const rec = state.codes[cleanCode];
      if (!rec || (rec.source === 'voucher' && rec.voucherStatus === 'Unused')) {
        return res.status(403).json({ success: false, message: 'Valid activated EFADO code required.' });
      }
      const schedule = getLatestScheduleForGroup(state, rec.groupId);
      const id = `fb_${sanitizePassDocId(cleanCode)}_${schedule?.id || 'general'}`;
      const feedbackRec: SeminarFeedbackRecord = {
        id,
        code: cleanCode,
        groupId: rec.groupId,
        scheduleId: schedule?.id || null,
        studentName: rec.studentName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      state.feedback[id] = feedbackRec;
      persistState(state);
      await getServerDb().doc(`seminar_feedback/${id}`).set(feedbackRec, { merge: true }).catch(() => {});

      await appendDispatchLog(state, {
        code: cleanCode,
        groupId: rec.groupId,
        channel: 'FEEDBACK',
        recipientPhone: rec.studentName,
        message: `${rec.studentName} rated ${rec.groupId}: ${rating}/5 stars${comment ? ` — "${comment}"` : ''}`,
        deliveryStatus: 'SENT',
        provider: 'nexus_hub_chat',
      });

      return res.json({ success: true, feedback: feedbackRec, message: 'Thank you! Your feedback has been saved.' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not submit feedback.' });
    }
  });

  // 20. Student: Check Auto PDF Certificate Eligibility & QR Metadata
  app.get('/api/seminar-manager/certificate', async (req, res) => {
    try {
      const cleanCode = String(req.query.code || '').trim().toUpperCase();
      if (!cleanCode) return res.status(400).json({ success: false, message: 'EFADO code is required.' });
      const state = await hydrateFromFirestore(true);
      const rec = state.codes[cleanCode];
      if (!rec || (rec.source === 'voucher' && rec.voucherStatus === 'Unused')) {
        return res.status(403).json({ success: false, message: 'Valid activated EFADO code required.' });
      }
      const schedule = getLatestScheduleForGroup(state, rec.groupId);
      const cert = computeCertificateInfoForCode(state, rec, schedule);
      if (cert.eligible) {
        await appendDispatchLog(state, {
          code: rec.code,
          groupId: rec.groupId,
          channel: 'CERTIFICATE',
          recipientPhone: rec.studentName,
          message: `Certificate ${cert.certificateId} verified for ${rec.studentName} (${cert.attendedDays}/${cert.requiredDays} days).`,
          deliveryStatus: 'SENT',
          provider: 'certificate_engine',
        }).catch(() => {});
      }
      return res.json({ success: true, certificate: cert });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not check certificate.' });
    }
  });

  app.get('/api/seminar-manager/certificate/verify', async (req, res) => {
    try {
      const certId = String(req.query.certId || '').trim().toUpperCase();
      const cleanCode = String(req.query.code || '').trim().toUpperCase();
      if (!certId || !cleanCode) {
        return res.status(400).json({ success: false, valid: false, message: 'Certificate ID and code are required.' });
      }
      const state = await hydrateFromFirestore(true);
      const rec = state.codes[cleanCode];
      if (!rec) return res.status(404).json({ success: false, valid: false, message: 'Certificate not found.' });
      const schedule = getLatestScheduleForGroup(state, rec.groupId);
      const cert = computeCertificateInfoForCode(state, rec, schedule);
      const valid = cert.certificateId === certId && cert.eligible;
      return res.json({ success: true, valid, certificate: valid ? cert : null });
    } catch (err: any) {
      return res.status(500).json({ success: false, valid: false, message: err?.message || 'Verification failed.' });
    }
  });
}
