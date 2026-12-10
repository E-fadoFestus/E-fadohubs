import type express from 'express';
import crypto from 'crypto';
import { getServerDb, getServerTimestamp } from './server-firestore.js';
import {
  acquireInFlightLock,
  createWalletAlert,
  fromMinorUnits,
  releaseInFlightLock,
  toMinorUnits,
  verifyBearerUser,
} from './wallet-security.js';
import { initializePaystackPayment, verifyPaystackPayment } from './paystack.js';
import {
  ALL_CLASS_GROUPS,
  buildClassGroupMeta,
  calculateSeminarCurrencyAmount,
  generateClassCode,
  isReachFacilitator,
  parseClassCode,
  type ClassGroupMeta,
} from '../constants/classGrouping.js';
import { centralPaymentAndAccessEngine, lookupUserAccess } from './central-payment-engine.js';

export interface ClassGroupMemberRecord {
  memberId: string;
  groupId: string;
  classLabel: string;
  hoursToken: string;
  hoursLabel: string;
  minutesPerDay: number;
  timeToken: '8AM' | '2PM' | '6PM';
  timeLabel: string;
  code: string;
  userId: string;
  studentName: string;
  phone: string;
  email: string;
  days: number;
  amount: number;
  amountNgn: number;
  currency: string;
  paymentMethod: 'wallet' | 'paystack' | 'other';
  gateway: string;
  reference: string;
  mode: 'seminar' | 'master';
  joinedAt: string;
  expiresAt: string;
}

export interface ClassGroupScheduleRecord {
  id: string;
  groupId: string;
  classLabel: string;
  date: string;
  startTime: string;
  endTime: string;
  topic: string;
  meetingLink: string;
  facilitatorName: string;
  facilitatorEmail: string;
  createdAt: string;
  createdAtMs: number;
  deliverySummary?: {
    memberCount: number;
    phoneNotifications: number;
    emailsQueuedOrSent: number;
    groupChatPosted: boolean;
    profileSchedulesUpdated: number;
  };
}

export interface ClassGroupChatMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  role: 'student' | 'teacher' | 'system';
  type: 'text' | 'schedule';
  text: string;
  scheduleId?: string;
  schedule?: {
    date: string;
    startTime: string;
    endTime: string;
    topic: string;
    meetingLink: string;
  };
  time: string;
  createdAt: string;
  createdAtMs: number;
}

export interface ClassGroupNotificationRecord {
  id: string;
  userId: string;
  groupId: string;
  scheduleId: string;
  title: string;
  message: string;
  date: string;
  startTime: string;
  endTime: string;
  topic: string;
  meetingLink: string;
  read: boolean;
  createdAt: string;
  createdAtMs: number;
}

export interface ClassGroupEmailLogRecord {
  id: string;
  userId: string;
  toEmail: string;
  groupId: string;
  scheduleId: string;
  subject: string;
  body: string;
  provider: 'resend' | 'sendgrid' | 'efado_mailbox';
  sentAt: string;
}

interface GroupBucket {
  meta: ClassGroupMeta;
  members: Map<string, ClassGroupMemberRecord>;
  schedules: ClassGroupScheduleRecord[];
  messages: ClassGroupChatMessage[];
  hydrated: boolean;
}

const groupBuckets = new Map<string, GroupBucket>();
const referenceToEnrollment = new Map<string, ClassGroupMemberRecord>();
const codeToEnrollment = new Map<string, ClassGroupMemberRecord>();
const userNotificationsMap = new Map<string, ClassGroupNotificationRecord[]>();
const userEmailLogsMap = new Map<string, ClassGroupEmailLogRecord[]>();
const sseClients = new Set<{ res: express.Response; userId?: string; groupIds?: Set<string> }>();

function ensureBucket(groupId: string): GroupBucket {
  const existing = groupBuckets.get(groupId);
  if (existing) return existing;
  const meta = ALL_CLASS_GROUPS.find((g) => g.groupId === groupId);
  if (!meta) {
    throw new Error(`Invalid Class Group ID: ${groupId}`);
  }
  const bucket: GroupBucket = {
    meta,
    members: new Map(),
    schedules: [],
    messages: [],
    hydrated: false,
  };
  groupBuckets.set(groupId, bucket);
  return bucket;
}

// Pre-initialize all 21 isolated buckets in memory
for (const meta of ALL_CLASS_GROUPS) {
  ensureBucket(meta.groupId);
}

export function sanitizeGroupDocId(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_.-]/g, '_')
    .slice(0, 128);
}

function isSafeHttpUrl(raw: string): boolean {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function hydrateBucketFromFirestore(groupId: string): Promise<GroupBucket> {
  const bucket = ensureBucket(groupId);
  if (bucket.hydrated) return bucket;
  try {
    const db = getServerDb();
    const [membersSnap, schedulesSnap, messagesSnap] = await Promise.all([
      db.collection(`class_groups/${groupId}/members`).limit(200).get(),
      db.collection(`class_groups/${groupId}/schedules`).orderBy('createdAtMs', 'desc').limit(50).get(),
      db.collection(`class_groups/${groupId}/messages`).orderBy('createdAtMs', 'asc').limit(150).get(),
    ]);

    membersSnap.docs.forEach((d: any) => {
      const m = d.data() as ClassGroupMemberRecord;
      if (m && m.groupId === groupId && m.code) {
        const key = m.memberId || d.id;
        bucket.members.set(key, { ...m, memberId: key });
        codeToEnrollment.set(m.code.toUpperCase(), { ...m, memberId: key });
        if (m.reference) referenceToEnrollment.set(m.reference, { ...m, memberId: key });
      }
    });

    const loadedSchedules: ClassGroupScheduleRecord[] = schedulesSnap.docs
      .map((d: any) => ({ ...(d.data() || {}), id: d.id } as ClassGroupScheduleRecord))
      .filter((s: ClassGroupScheduleRecord) => s.groupId === groupId);
    if (loadedSchedules.length > 0) {
      bucket.schedules = loadedSchedules;
    }

    const loadedMessages: ClassGroupChatMessage[] = messagesSnap.docs
      .map((d: any) => ({ ...(d.data() || {}), id: d.id } as ClassGroupChatMessage))
      .filter((msg: ClassGroupChatMessage) => msg.groupId === groupId);
    if (loadedMessages.length > 0) {
      bucket.messages = loadedMessages;
    }
  } catch (err: any) {
    console.warn(`[ClassGrouping] Hydration note for ${groupId}:`, err?.message || err);
  } finally {
    bucket.hydrated = true;
  }
  return bucket;
}

async function hydrateAllBuckets(): Promise<void> {
  await Promise.all(ALL_CLASS_GROUPS.map((g) => hydrateBucketFromFirestore(g.groupId)));
}

function broadcastSseEvent(
  eventName: string,
  payload: any,
  scope?: { groupId?: string; userIds?: Set<string> }
) {
  const frame = `data: ${JSON.stringify({ type: eventName, ...payload })}\n\n`;
  for (const client of sseClients) {
    if (scope?.groupId && client.groupIds && client.groupIds.size > 0) {
      if (!client.groupIds.has(scope.groupId) && !scope.userIds?.has(client.userId || '')) {
        continue;
      }
    }
    if (scope?.userIds && client.userId && !scope.userIds.has(client.userId)) {
      if (!client.groupIds || !scope.groupId || !client.groupIds.has(scope.groupId)) {
        continue;
      }
    }
    try {
      client.res.write(frame);
    } catch {
      sseClients.delete(client);
    }
  }
}

function getUserEnrollments(userId?: string, email?: string): ClassGroupMemberRecord[] {
  const cleanUid = String(userId || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanUid && !cleanEmail) return [];

  const results: ClassGroupMemberRecord[] = [];
  const seenCodes = new Set<string>();
  for (const bucket of groupBuckets.values()) {
    for (const m of bucket.members.values()) {
      const uidMatch = Boolean(cleanUid && m.userId === cleanUid);
      const emailMatch = Boolean(cleanEmail && m.email && m.email.toLowerCase() === cleanEmail);
      if ((uidMatch || emailMatch) && !seenCodes.has(m.code)) {
        seenCodes.add(m.code);
        results.push(m);
      }
    }
  }
  return results.sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
}

function generateUniqueGroupCode(meta: ClassGroupMeta): string {
  for (let i = 0; i < 20; i++) {
    const candidate = generateClassCode(meta.hoursToken, meta.timeToken);
    if (!codeToEnrollment.has(candidate)) return candidate;
  }
  return generateClassCode(meta.hoursToken, meta.timeToken);
}

async function enrollStudentIntoClassGroup(params: {
  meta: ClassGroupMeta;
  userId: string;
  studentName: string;
  phone: string;
  email: string;
  days: number;
  amount: number;
  amountNgn: number;
  currency: string;
  paymentMethod: 'wallet' | 'paystack' | 'other';
  gateway: string;
  reference: string;
  mode: 'seminar' | 'master';
}): Promise<ClassGroupMemberRecord> {
  const existingByRef = params.reference ? referenceToEnrollment.get(params.reference) : undefined;
  if (existingByRef) {
    return existingByRef;
  }

  const bucket = await hydrateBucketFromFirestore(params.meta.groupId);
  const code = generateUniqueGroupCode(params.meta);
  const nowIso = new Date().toISOString();
  const expiresAt = new Date(Date.now() + Math.max(1, params.days) * 24 * 60 * 60 * 1000).toISOString();
  const memberId = sanitizeGroupDocId(`${params.userId}_${code}`);

  const record: ClassGroupMemberRecord = {
    memberId,
    groupId: params.meta.groupId,
    classLabel: params.meta.classLabel,
    hoursToken: params.meta.hoursToken,
    hoursLabel: params.meta.hoursLabel,
    minutesPerDay: params.meta.minutesPerDay,
    timeToken: params.meta.timeToken,
    timeLabel: params.meta.timeLabel,
    code,
    userId: params.userId,
    studentName: params.studentName,
    phone: params.phone,
    email: params.email,
    days: params.days,
    amount: params.amount,
    amountNgn: params.amountNgn,
    currency: params.currency,
    paymentMethod: params.paymentMethod,
    gateway: params.gateway,
    reference: params.reference,
    mode: params.mode,
    joinedAt: nowIso,
    expiresAt,
  };

  bucket.members.set(memberId, record);
  codeToEnrollment.set(code.toUpperCase(), record);
  if (params.reference) {
    referenceToEnrollment.set(params.reference, record);
  }

  // Persist to Firestore cleanly
  try {
    const db = getServerDb();
    const serverTime = getServerTimestamp();
    await Promise.all([
      db.doc(`class_groups/${params.meta.groupId}`).set(
        {
          groupId: params.meta.groupId,
          classLabel: params.meta.classLabel,
          hoursToken: params.meta.hoursToken,
          hoursLabel: params.meta.hoursLabel,
          minutesPerDay: params.meta.minutesPerDay,
          timeToken: params.meta.timeToken,
          timeLabel: params.meta.timeLabel,
          memberCount: bucket.members.size,
          updatedAt: nowIso,
        },
        { merge: true }
      ),
      db.doc(`class_groups/${params.meta.groupId}/members/${memberId}`).set(record, { merge: true }),
      db.doc(`jamb_seminar_passes/${sanitizeGroupDocId(code)}`).set(
        {
          code,
          groupId: params.meta.groupId,
          classLabel: params.meta.classLabel,
          hoursToken: params.meta.hoursToken,
          timeToken: params.meta.timeToken,
          name: params.studentName,
          phone: params.phone,
          email: params.email,
          userId: params.userId,
          paid: true,
          mode: params.mode,
          seminarTopic: `${params.meta.classLabel} (${params.meta.hoursLabel} · ${params.meta.timeLabel})`,
          minutesPerDay: params.meta.minutesPerDay,
          days: params.days,
          amount: params.amount,
          amountNgn: params.amountNgn,
          currency: params.currency,
          paymentMethod: params.paymentMethod,
          reference: params.reference,
          createdAt: nowIso,
          expiresAt,
          updatedAt: serverTime,
        },
        { merge: true }
      ),
    ]);
  } catch (err: any) {
    console.warn('[ClassGrouping] Enrollment Firestore note:', err?.message || err);
  }

  // Post welcome system message into that group's chat only
  const welcomeMsg: ClassGroupChatMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    groupId: params.meta.groupId,
    senderId: 'system',
    senderName: 'EFADO Class System',
    role: 'system',
    type: 'text',
    text: `${params.studentName} joined ${params.meta.classLabel} (${params.meta.hoursLabel} · ${params.meta.timeLabel}) with code ${code}.`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    createdAt: nowIso,
    createdAtMs: Date.now(),
  };
  bucket.messages.push(welcomeMsg);
  try {
    const db = getServerDb();
    await db.doc(`class_groups/${params.meta.groupId}/messages/${welcomeMsg.id}`).set(welcomeMsg, { merge: true });
  } catch {}

  broadcastSseEvent(
    'member_enrolled',
    {
      groupId: params.meta.groupId,
      member: record,
      message: welcomeMsg,
    },
    { groupId: params.meta.groupId }
  );

  return record;
}

async function dispatchScheduleEmail(params: {
  toEmail: string;
  studentName: string;
  groupId: string;
  classLabel: string;
  schedule: ClassGroupScheduleRecord;
}): Promise<'resend' | 'sendgrid' | 'efado_mailbox'> {
  const { toEmail, studentName, groupId, classLabel, schedule } = params;
  const subject = `[${groupId}] New Class Schedule: ${schedule.topic}`;
  const textBody = [
    `Hello ${studentName || 'Student'},`,
    '',
    `REACH Facilitation has published a new class schedule for your group (${classLabel} / ${groupId}):`,
    `• Topic: ${schedule.topic}`,
    `• Date: ${schedule.date}`,
    `• Time: ${schedule.startTime} - ${schedule.endTime}`,
    `• Meeting Link: ${schedule.meetingLink || 'Open EFADO Seminar Portal to join'}`,
    '',
    'Log in to EFADO > Profile > My Schedule or open your Class Group Chat for details.',
  ].join('\n');

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const sendgridKey = (process.env.SENDGRID_API_KEY || '').trim();
  const fromEmail = (process.env.OTP_FROM_EMAIL || 'facilitation@e-fado.com').trim();

  if (toEmail && toEmail.includes('@')) {
    if (resendKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            subject,
            text: textBody,
          }),
        });
        if (res.ok) return 'resend';
      } catch (err) {
        console.warn('[Schedule Email Resend Notice]:', err);
      }
    } else if (sendgridKey) {
      try {
        const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${sendgridKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: toEmail }] }],
            from: { email: fromEmail },
            subject,
            content: [{ type: 'text/plain', value: textBody }],
          }),
        });
        if (res.ok) return 'sendgrid';
      } catch (err) {
        console.warn('[Schedule Email SendGrid Notice]:', err);
      }
    }
  }
  return 'efado_mailbox';
}

async function verifyExternalGatewayReference(params: {
  gateway: string;
  reference: string;
  expectedAmount: number;
  expectedAmountNgn?: number;
  expectedCurrency: string;
  userId: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { gateway, reference, expectedAmount, expectedAmountNgn, expectedCurrency, userId } = params;
  const cleanGw = String(gateway || '').trim().toLowerCase();

  // Check if reference already created an enrollment (idempotent)
  if (referenceToEnrollment.has(reference)) {
    return { ok: true };
  }

  if (cleanGw === 'paystack') {
    try {
      const psVerify = await verifyPaystackPayment(reference);
      if (!psVerify?.status || psVerify?.data?.status !== 'success') {
        return { ok: false, error: psVerify?.data?.gateway_response || 'Paystack payment not confirmed.' };
      }
      const paidMajor = fromMinorUnits(Number(psVerify.data.amount || 0));
      const paidCur = String(psVerify.data.currency || expectedCurrency).toUpperCase();
      if (paidCur === expectedCurrency && toMinorUnits(paidMajor) + 5 < toMinorUnits(expectedAmount)) {
        return { ok: false, error: 'Paid Paystack amount is below the required class amount.' };
      }
      if (paidCur === 'NGN' && expectedAmountNgn && toMinorUnits(paidMajor) + 5 < toMinorUnits(expectedAmountNgn)) {
        return { ok: false, error: 'Paid Paystack NGN amount is below the required class amount.' };
      }
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Could not verify Paystack payment.' };
    }
  }

  if (cleanGw === 'flutterwave') {
    const flwSecret = (
      process.env.FLWSECK_LIVE ||
      process.env.FLUTTERWAVE_SECRET_KEY ||
      process.env.FLW_SECRET_KEY ||
      process.env.FLWSECK ||
      ''
    ).trim();
    if (flwSecret) {
      try {
        const res = await fetch(
          `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
          { headers: { Authorization: `Bearer ${flwSecret}` } }
        );
        const json: any = await res.json().catch(() => null);
        if (json?.status === 'success' && String(json?.data?.status || '').toLowerCase() === 'successful') {
          return { ok: true };
        }
        return { ok: false, error: json?.message || 'Flutterwave payment not confirmed yet.' };
      } catch (err: any) {
        return { ok: false, error: err?.message || 'Flutterwave verification failed.' };
      }
    }
  }

  // Check verified transaction record in Firestore (e.g. OPay webhook or Flutterwave verify already saved it)
  try {
    const db = getServerDb();
    const candidates = [reference, `OPAY-${reference}`];
    for (const id of candidates) {
      const snap = await db.doc(`transactions/${id}`).get();
      if (snap.exists) {
        const d = snap.data() || {};
        if (d.status === 'completed' && (!d.userId || d.userId === userId)) {
          return { ok: true };
        }
      }
    }
  } catch {}

  return { ok: false, error: 'Payment reference could not be verified yet.' };
}

export function registerClassGroupingRoutes(app: express.Express) {
  // 1. Real-time SSE stream for schedule notifications & group chat
  app.get('/api/class-groups/stream', async (req, res) => {
    const userId = typeof req.query.userId === 'string' ? req.query.userId.trim() : undefined;
    const rawGroups = typeof req.query.groupIds === 'string' ? req.query.groupIds : '';
    const groupIds = new Set(
      rawGroups
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    );

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const clientEntry = { res, userId, groupIds };
    sseClients.add(clientEntry);

    await hydrateAllBuckets();
    res.write(`data: ${JSON.stringify({ type: 'connected', ts: Date.now() })}\n\n`);

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(clientEntry);
    });
  });

  // 2. Get overall Class Groups summary (Facilitator sees all groups; Student sees only enrolled groups + schedules)
  app.get('/api/class-groups/state', async (req, res) => {
    try {
      await hydrateAllBuckets();
      const filterGroupId = typeof req.query.groupId === 'string' ? req.query.groupId.trim().toUpperCase() : '';
      const userId = typeof req.query.userId === 'string' ? req.query.userId.trim() : '';
      const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';

      const groups = ALL_CLASS_GROUPS.map((meta) => {
        const b = ensureBucket(meta.groupId);
        return {
          ...meta,
          memberCount: b.members.size,
          scheduleCount: b.schedules.length,
          messageCount: b.messages.length,
          latestSchedule: b.schedules[0] || null,
        };
      });

      let members: ClassGroupMemberRecord[] = [];
      let schedules: ClassGroupScheduleRecord[] = [];
      let messages: ClassGroupChatMessage[] = [];

      if (filterGroupId && groupBuckets.has(filterGroupId)) {
        const b = ensureBucket(filterGroupId);
        members = Array.from(b.members.values());
        schedules = [...b.schedules];
        messages = [...b.messages];
      }

      const myEnrollments = getUserEnrollments(userId, email);
      const myGroupIds = Array.from(new Set(myEnrollments.map((m) => m.groupId)));
      const mySchedules = myGroupIds.flatMap((gid) => ensureBucket(gid).schedules).sort((a, b) => b.createdAtMs - a.createdAtMs);
      const myNotifications = userId ? userNotificationsMap.get(userId) || [] : [];
      const myEmailLogs = userId ? userEmailLogsMap.get(userId) || [] : [];

      return res.json({
        success: true,
        groups,
        members,
        schedules,
        messages,
        myEnrollments,
        myGroupIds,
        mySchedules,
        myNotifications,
        myEmailLogs,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load class groups.' });
    }
  });

  // 3. Dedicated Student "My Schedule" endpoint (searches userId AND email AND phone AND reference)
  app.get('/api/class-groups/my-schedule', async (req, res) => {
    try {
      await hydrateAllBuckets();
      const bearerUser = await verifyBearerUser(req);
      const userId = String(bearerUser?.uid || req.query.userId || '').trim();
      const email = String(bearerUser?.email || req.query.email || '').trim().toLowerCase();
      const phone = String(req.query.phone || '').trim();
      const reference = String(req.query.reference || '').trim();
      const codeParam = String(req.query.code || '').trim().toUpperCase();

      const enrollments = getUserEnrollments(userId, email);
      if (codeParam && codeToEnrollment.has(codeParam)) {
        const byCode = codeToEnrollment.get(codeParam)!;
        if (!enrollments.some((e) => e.code === byCode.code)) {
          enrollments.push(byCode);
        }
      }

      if (userId || email || phone || reference) {
        const lookup = await lookupUserAccess({ userId, email, phone, reference }).catch(() => null);
        if (lookup?.classes?.length) {
          for (const cls of lookup.classes) {
            const code = String(cls.classCode || cls.code || '').trim();
            const groupId = String(cls.groupId || '').trim();
            if (!code || !groupId) continue;
            if (!enrollments.some((e) => e.code === code || (cls.reference && e.reference === cls.reference))) {
              const parsed = parseClassCode(code);
              const meta =
                ALL_CLASS_GROUPS.find((g) => g.groupId === groupId) ||
                (parsed ? buildClassGroupMeta(parsed.hoursToken === '30M' ? 30 : 60, parsed.timeToken) : null);
              enrollments.push({
                memberId: `${cls.userId || userId || 'student'}_${code}`,
                groupId,
                classLabel: cls.classLabel || meta?.classLabel || groupId,
                hoursToken: cls.hoursToken || meta?.hoursToken || '1H',
                hoursLabel: cls.hoursLabel || meta?.hoursLabel || '1 Hour / Day',
                minutesPerDay: Number(cls.minutesPerDay || meta?.minutesPerDay || 60),
                timeToken: (cls.timeToken || meta?.timeToken || '8AM') as '8AM' | '2PM' | '6PM',
                timeLabel: cls.classTime || cls.timeLabel || meta?.timeLabel || '8:00 AM',
                code,
                userId: cls.userId || userId,
                studentName: cls.buyerName || cls.name || 'Student',
                phone: cls.buyerPhone || cls.phone || phone,
                email: cls.buyerEmail || cls.email || email,
                days: Number(cls.days || 5),
                amount: Number(cls.amount || 0),
                amountNgn: Number(cls.amountNgn || cls.amount || 0),
                currency: cls.currency || 'NGN',
                paymentMethod: cls.paymentMethod === 'wallet' ? 'wallet' : 'paystack',
                gateway: cls.gateway || 'paystack',
                reference: cls.reference || reference || '',
                mode: cls.mode === 'master' ? 'master' : 'seminar',
                joinedAt: cls.fulfilledAt || cls.createdAt || new Date().toISOString(),
                expiresAt: cls.expiresAt || new Date(Date.now() + 30 * 86400000).toISOString(),
              });
            }
          }
        }
      }

      const myGroupIds = Array.from(new Set(enrollments.map((e) => e.groupId)));
      const schedules = myGroupIds
        .flatMap((gid) => ensureBucket(gid).schedules)
        .sort((a, b) => b.createdAtMs - a.createdAtMs);

      const groupChats: Record<string, ClassGroupChatMessage[]> = {};
      for (const gid of myGroupIds) {
        groupChats[gid] = [...ensureBucket(gid).messages];
      }

      return res.json({
        success: true,
        enrollments,
        groupIds: myGroupIds,
        schedules,
        groupChats,
        notifications: userId ? userNotificationsMap.get(userId) || [] : [],
        emailLogs: userId ? userEmailLogsMap.get(userId) || [] : [],
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Could not load student schedule.' });
    }
  });

  // 4. Pay with Wallet Balance (atomic debit + automatic class grouping + unique code)
  app.post('/api/class-groups/pay-wallet', async (req, res) => {
    let lockKey = '';
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser) {
        return res.status(401).json({
          success: false,
          message: 'Please sign in first to pay using your Wallet Balance.',
        });
      }

      const body = req.body || {};
      const minutesPerDay = Number(body.minutesPerDay);
      const daysCount = Number(body.daysCount ?? body.days);
      const classTime = String(body.classTime || '').trim().toUpperCase();
      const currency = String(body.currency || 'NGN').trim().toUpperCase();
      const mode: 'seminar' | 'master' = body.mode === 'master' ? 'master' : 'seminar';
      const studentName = String(body.studentName || authUser.name || 'JAMB Student').trim().slice(0, 120);
      const studentPhone = String(body.studentPhone || '').trim().slice(0, 40);

      const meta = buildClassGroupMeta(minutesPerDay, classTime);
      if (!meta) {
        return res.status(400).json({
          success: false,
          message: 'Please select Hours Per Day and Class Time before paying.',
        });
      }
      if (!Number.isFinite(daysCount) || daysCount < 1 || daysCount > 365) {
        return res.status(400).json({
          success: false,
          message: 'Please select Number of Days before paying.',
        });
      }

      const pricing = calculateSeminarCurrencyAmount(minutesPerDay, daysCount, currency, mode);
      lockKey = `jamb-wallet-pay:${authUser.uid}`;
      if (!acquireInFlightLock(lockKey)) {
        return res.status(409).json({
          success: false,
          message: 'A wallet payment is already being processed. Please wait a moment.',
        });
      }

      const db = getServerDb();
      const serverTime = getServerTimestamp();
      const reference = `EFD-WALLET-JAMB-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      const walletPocketRef = db.doc(`wallets/${authUser.uid}/${pricing.currency}/depositWallet`);
      const ngnPocketRef = db.doc(`wallets/${authUser.uid}/NGN/depositWallet`);
      const userDocRef = db.doc(`users/${authUser.uid}`);
      const globalTxRef = db.doc(`transactions/${reference}`);
      const userTxRef = db.doc(`wallets/${authUser.uid}/transactions/${reference}`);

      let newBalance = 0;
      let debitedCurrency = pricing.currency;
      let debitedAmount = pricing.amount;
      let debitedSymbol = pricing.symbol;

      await db.runTransaction(async (tx: any) => {
        const [pocketSnap, ngnPocketSnap, userSnap] = await Promise.all([
          tx.get(walletPocketRef),
          pricing.currency === 'NGN' ? Promise.resolve(null) : tx.get(ngnPocketRef),
          tx.get(userDocRef),
        ]);

        const pocketBalRaw = pocketSnap.exists
          ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0)
          : null;
        const userDocData = userSnap.exists ? (userSnap.data() || {}) : {};
        const userDepositBal = Number(userDocData.depositWallet ?? 0) || 0;
        const ngnPocketBalRaw =
          pricing.currency === 'NGN'
            ? pocketBalRaw
            : ngnPocketSnap?.exists
              ? Number(ngnPocketSnap.data()?.balance ?? ngnPocketSnap.data()?.depositWallet ?? 0)
              : null;

        const effectiveActiveBal =
          pricing.currency === 'NGN'
            ? (pocketBalRaw !== null && pocketBalRaw > 0 ? pocketBalRaw : Math.max(pocketBalRaw ?? 0, userDepositBal))
            : (pocketBalRaw ?? 0);
        const effectiveNgnBal =
          ngnPocketBalRaw !== null && ngnPocketBalRaw > 0
            ? ngnPocketBalRaw
            : Math.max(ngnPocketBalRaw ?? 0, userDepositBal);

        const activeMinor = toMinorUnits(effectiveActiveBal);
        const requiredActiveMinor = toMinorUnits(pricing.amount);
        const ngnMinor = toMinorUnits(effectiveNgnBal);
        const requiredNgnMinor = toMinorUnits(pricing.amountNgn);

        if (activeMinor >= requiredActiveMinor) {
          newBalance = fromMinorUnits(activeMinor - requiredActiveMinor);
          debitedCurrency = pricing.currency;
          debitedAmount = pricing.amount;
          debitedSymbol = pricing.symbol;

          tx.set(
            walletPocketRef,
            {
              balance: newBalance,
              depositWallet: newBalance,
              currency: pricing.currency,
              userId: authUser.uid,
              lastDebitRef: reference,
              updatedAt: serverTime,
            },
            { merge: true }
          );

          if (pricing.currency === 'NGN') {
            tx.set(userDocRef, { depositWallet: newBalance, updatedAt: serverTime }, { merge: true });
          }
        } else if (pricing.currency !== 'NGN' && ngnMinor >= requiredNgnMinor) {
          // Seamless NGN main wallet fallback when student selects foreign display currency
          newBalance = fromMinorUnits(ngnMinor - requiredNgnMinor);
          debitedCurrency = 'NGN';
          debitedAmount = pricing.amountNgn;
          debitedSymbol = '₦';

          tx.set(
            ngnPocketRef,
            {
              balance: newBalance,
              depositWallet: newBalance,
              currency: 'NGN',
              userId: authUser.uid,
              lastDebitRef: reference,
              updatedAt: serverTime,
            },
            { merge: true }
          );
          tx.set(userDocRef, { depositWallet: newBalance, updatedAt: serverTime }, { merge: true });
        } else {
          throw new Error(
            `INSUFFICIENT_BALANCE::${pricing.currency}::${effectiveActiveBal}::${pricing.amount}::${effectiveNgnBal}::${pricing.amountNgn}`
          );
        }

        const txRecord = {
          userId: authUser.uid,
          type: 'payment',
          status: 'completed',
          credited: false,
          amount: debitedAmount,
          currency: debitedCurrency,
          balanceAfter: newBalance,
          sourceWallet: 'depositWallet',
          hub: 'EDUCATION',
          method: 'Wallet Balance',
          purpose: `JAMB Class Group (${meta.groupId})`,
          description: `Paid ${debitedSymbol}${debitedAmount.toLocaleString()} from Wallet for ${meta.classLabel} (${daysCount} days)`,
          reference,
          createdAtIso: new Date().toISOString(),
          timestamp: serverTime,
          updatedAt: serverTime,
        };
        tx.set(globalTxRef, txRecord, { merge: true });
        tx.set(userTxRef, txRecord, { merge: true });
      });

      await createWalletAlert(
        authUser.uid,
        'withdrawal',
        'JAMB Seminar Paid via Wallet',
        `Deducted ${debitedSymbol}${debitedAmount.toLocaleString()} for ${meta.classLabel}.`,
        { reference, groupId: meta.groupId }
      );

      const member = await enrollStudentIntoClassGroup({
        meta,
        userId: authUser.uid,
        studentName,
        phone: studentPhone,
        email: authUser.email,
        days: daysCount,
        amount: debitedAmount,
        amountNgn: pricing.amountNgn,
        currency: debitedCurrency,
        paymentMethod: 'wallet',
        gateway: 'wallet',
        reference,
        mode,
      });

      return res.json({
        success: true,
        reference,
        newBalance,
        currency: debitedCurrency,
        code: member.code,
        groupId: member.groupId,
        classLabel: member.classLabel,
        member,
        message: `Payment Successful. Your Class Code is ${member.code}. You are in ${member.classLabel}.`,
      });
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.startsWith('INSUFFICIENT_BALANCE::')) {
        const [, cur, avail, reqAmt, ngnAvail, ngnReq] = msg.split('::');
        const extraNgn = cur !== 'NGN' ? ` (NGN Wallet: ₦${Number(ngnAvail || 0).toLocaleString()} / Need ₦${Number(ngnReq || 0).toLocaleString()})` : '';
        return res.status(400).json({
          success: false,
          code: 'INSUFFICIENT_WALLET_BALANCE',
          message: `Wallet balance is not enough. Available: ${cur} ${Number(avail).toLocaleString()}, Required: ${cur} ${Number(reqAmt).toLocaleString()}${extraNgn}.`,
        });
      }
      return res.status(500).json({
        success: false,
        message: msg || 'Wallet payment failed. Please try again.',
      });
    } finally {
      if (lockKey) releaseInFlightLock(lockKey);
    }
  });

  // 4B. Education Hub Dedicated Paystack Initializer (Live keys, never misclassified as wallet top-up)
  app.post('/api/class-groups/paystack-initialize', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser) {
        return res.status(401).json({
          success: false,
          message: 'Please sign in first to pay with Paystack.',
        });
      }

      const body = req.body || {};
      const minutesPerDay = Number(body.minutesPerDay);
      const daysCount = Number(body.daysCount ?? body.days);
      const classTime = String(body.classTime || '').trim().toUpperCase();
      const currency = String(body.currency || 'NGN').trim().toUpperCase();
      const mode: 'seminar' | 'master' = body.mode === 'master' ? 'master' : 'seminar';
      const studentName = String(body.studentName || authUser.name || 'JAMB Student').trim().slice(0, 120);
      const studentPhone = String(body.studentPhone || '').trim().slice(0, 40);

      const meta = buildClassGroupMeta(minutesPerDay, classTime);
      if (!meta) {
        return res.status(400).json({
          success: false,
          message: 'Please select Hours Per Day and Class Time before continuing.',
        });
      }
      if (!Number.isFinite(daysCount) || daysCount < 1 || daysCount > 365) {
        return res.status(400).json({
          success: false,
          message: 'Please select Number of Days before continuing.',
        });
      }

      const pricing = calculateSeminarCurrencyAmount(minutesPerDay, daysCount, currency, mode);
      const reference =
        String(body.reference || '').trim() ||
        `EFD-JAMB-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const customerEmail = (
        authUser.email ||
        String(body.email || '').trim() ||
        `${authUser.uid}@efado.com`
      )
        .trim()
        .toLowerCase();

      const originHeader = req.get('origin') || 'https://www.e-fado.com';
      const callbackUrl = `${originHeader.replace(/\/+$/, '')}/payment/callback`;
      const metadata = {
        userId: authUser.uid,
        purpose: 'jamb_class_enrollment',
        hub: 'EDUCATION',
        groupId: meta.groupId,
        mode,
        minutesPerDay,
        days: daysCount,
        classTime,
        studentName,
        studentPhone,
        displayCurrency: pricing.currency,
        displayAmount: pricing.amount,
      };

      let psInit: any;
      let chargedCurrency = pricing.currency;
      let chargedAmount = pricing.amount;

      try {
        psInit = await initializePaystackPayment(
          customerEmail,
          pricing.amount,
          reference,
          metadata,
          callbackUrl,
          pricing.currency
        );
      } catch (psErr: any) {
        const errMsg = String(psErr?.message || '').toLowerCase();
        // If merchant account restricts a foreign currency (e.g. CAD/AUD/EUR), fall back cleanly to NGN
        if (
          pricing.currency !== 'NGN' &&
          (errMsg.includes('currency') || errMsg.includes('supported') || errMsg.includes('merchant'))
        ) {
          chargedCurrency = 'NGN';
          chargedAmount = pricing.amountNgn;
          psInit = await initializePaystackPayment(
            customerEmail,
            pricing.amountNgn,
            `${reference}-NGN`,
            { ...metadata, fallbackToNgn: true },
            callbackUrl,
            'NGN'
          );
        } else {
          throw psErr;
        }
      }

      const authUrl = psInit?.data?.authorization_url || psInit?.authorization_url;
      const finalRef = psInit?.data?.reference || psInit?.reference || (chargedCurrency === 'NGN' && pricing.currency !== 'NGN' ? `${reference}-NGN` : reference);
      if (!authUrl) {
        return res.status(502).json({
          success: false,
          message: psInit?.message || 'Paystack did not return a checkout URL.',
        });
      }

      // Persist pending class enrollment metadata so webhooks, 5-min auto-retry & Plan B restore exact classTime + schedule
      try {
        const db = getServerDb();
        const serverTime = getServerTimestamp();
        const nowIso = new Date().toISOString();
        const pendingRecord = {
          type: 'payment',
          productType: mode === 'master' ? 'LIVE_CLASS' : 'SEMINAR',
          purpose: 'jamb_class_enrollment',
          hub: 'EDUCATION',
          gateway: 'paystack',
          status: 'pending',
          credited: false,
          reference: finalRef,
          userId: authUser.uid,
          email: customerEmail,
          buyerEmail: customerEmail,
          buyerName: studentName,
          studentName,
          buyerPhone: studentPhone,
          studentPhone,
          groupId: meta.groupId,
          classLabel: meta.classLabel,
          minutesPerDay,
          days: daysCount,
          classTime,
          mode,
          amount: chargedAmount,
          amountNgn: pricing.amountNgn,
          currency: chargedCurrency,
          metadata,
          createdAtIso: nowIso,
          timestamp: serverTime,
          updatedAt: serverTime,
        };
        await Promise.all([
          db.doc(`transactions/${finalRef}`).set(pendingRecord, { merge: true }),
          db.doc(`pendingPayments/${finalRef}`).set(pendingRecord, { merge: true }),
        ]);
      } catch (persistErr) {
        console.warn('[ClassGrouping] Pending save notice:', persistErr);
      }

      return res.json({
        success: true,
        authorization_url: authUrl,
        reference: finalRef,
        chargedCurrency,
        chargedAmount,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Failed to initialize Paystack checkout.',
      });
    }
  });

  // 5. Enroll student after Paystack / Other Payment verification
  app.post('/api/class-groups/enroll', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser) {
        return res.status(401).json({
          success: false,
          message: 'Please sign in first to complete class enrollment.',
        });
      }

      const body = req.body || {};
      const minutesPerDay = Number(body.minutesPerDay);
      const daysCount = Number(body.daysCount ?? body.days);
      const classTime = String(body.classTime || '').trim().toUpperCase();
      const currency = String(body.currency || 'NGN').trim().toUpperCase();
      const mode: 'seminar' | 'master' = body.mode === 'master' ? 'master' : 'seminar';
      const gateway = String(body.gateway || 'paystack').trim().toLowerCase();
      const paymentMethod: 'paystack' | 'other' = gateway === 'paystack' ? 'paystack' : 'other';
      const reference = String(body.reference || '').trim();
      const studentName = String(body.studentName || authUser.name || 'JAMB Student').trim().slice(0, 120);
      const studentPhone = String(body.studentPhone || '').trim().slice(0, 40);

      const meta = buildClassGroupMeta(minutesPerDay, classTime);
      if (!meta) {
        return res.status(400).json({
          success: false,
          message: 'Please select Hours Per Day and Class Time before continuing.',
        });
      }
      if (!Number.isFinite(daysCount) || daysCount < 1 || daysCount > 365) {
        return res.status(400).json({
          success: false,
          message: 'Please select Number of Days before continuing.',
        });
      }
      if (!reference) {
        return res.status(400).json({
          success: false,
          message: 'Payment reference is required.',
        });
      }

      const pricing = calculateSeminarCurrencyAmount(minutesPerDay, daysCount, currency, mode);
      const check = await verifyExternalGatewayReference({
        gateway,
        reference,
        expectedAmount: pricing.amount,
        expectedAmountNgn: pricing.amountNgn,
        expectedCurrency: pricing.currency,
        userId: authUser.uid,
      });

      if (!check.ok) {
        return res.status(402).json({
          success: false,
          message: check.error || 'Payment could not be confirmed.',
        });
      }

      const member = await enrollStudentIntoClassGroup({
        meta,
        userId: authUser.uid,
        studentName,
        phone: studentPhone,
        email: authUser.email,
        days: daysCount,
        amount: pricing.amount,
        amountNgn: pricing.amountNgn,
        currency: pricing.currency,
        paymentMethod,
        gateway,
        reference,
        mode,
      });

      return res.json({
        success: true,
        code: member.code,
        groupId: member.groupId,
        classLabel: member.classLabel,
        member,
        message: `Payment Successful. Your Class Code is ${member.code}. You are in ${member.classLabel}.`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Could not assign student to class group.',
      });
    }
  });

  // 6. Verify Class Code (supports EFADO-JAMB-0045 and EFADO-[HOURS]-[TIME]-[4DIGIT])
  app.post('/api/class-groups/verify-code', async (req, res) => {
    try {
      await hydrateAllBuckets();
      const rawCode = String(req.body?.code || '').trim().toUpperCase();
      if (!rawCode) {
        return res.status(400).json({ success: false, valid: false, message: 'Code is required.' });
      }

      if (rawCode === 'EFADO-JAMB-0045') {
        return res.json({
          success: true,
          valid: true,
          code: 'EFADO-JAMB-0045',
          groupId: 'CLASS-30M-8AM',
          classLabel: 'Class 30M-8AM',
          minutesPerDay: 30,
          seminarTopic: 'Maths Speed Tactics',
        });
      }

      const fromMem = codeToEnrollment.get(rawCode);
      if (fromMem) {
        return res.json({
          success: true,
          valid: true,
          code: fromMem.code,
          groupId: fromMem.groupId,
          classLabel: fromMem.classLabel,
          minutesPerDay: fromMem.minutesPerDay,
          member: fromMem,
        });
      }

      try {
        const db = getServerDb();
        const passSnap = await db.doc(`jamb_seminar_passes/${sanitizeGroupDocId(rawCode)}`).get();
        if (passSnap.exists && passSnap.data()?.paid === true) {
          const data = passSnap.data() || {};
          const parsed = parseClassCode(rawCode);
          return res.json({
            success: true,
            valid: true,
            code: rawCode,
            groupId: data.groupId || parsed.groupId || 'CLASS-1HR-8AM',
            classLabel: data.classLabel || parsed.classLabel || 'Class 1HR-8AM',
            minutesPerDay: Number(data.minutesPerDay || parsed.minutesPerDay || 60),
            pass: data,
          });
        }
      } catch {}

      const parsed = parseClassCode(rawCode);
      if (parsed.valid) {
        return res.json({
          success: true,
          valid: false,
          message: 'Class Code not found in paid passes yet.',
        });
      }

      return res.status(404).json({
        success: false,
        valid: false,
        message: 'Class Code not found or not paid yet.',
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, valid: false, message: err?.message || 'Verification error' });
    }
  });

  // 7. REACH Facilitator: Create Schedule for a specific Group & deliver strictly to THAT Group in 4 places
  app.post('/api/class-groups/schedule', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser) {
        return res.status(401).json({ success: false, message: 'Facilitator sign-in is required.' });
      }

      const db = getServerDb();
      let isAuthorizedFacilitator = isReachFacilitator({ email: authUser.email });
      if (!isAuthorizedFacilitator) {
        try {
          const userSnap = await db.doc(`users/${authUser.uid}`).get();
          if (userSnap.exists) {
            const role = userSnap.data()?.role;
            if (role === 'admin' || role === 'teacher') isAuthorizedFacilitator = true;
          }
        } catch {}
      }

      if (!isAuthorizedFacilitator) {
        return res.status(403).json({
          success: false,
          message: 'Only REACH Facilitation teachers or admins can create group schedules.',
        });
      }

      const body = req.body || {};
      const groupId = String(body.groupId || '').trim().toUpperCase();
      const date = String(body.date || '').trim();
      const startTime = String(body.startTime || '').trim();
      const endTime = String(body.endTime || '').trim();
      const topic = String(body.topic || '').trim().slice(0, 200);
      const meetingLink = String(body.meetingLink || '').trim().slice(0, 500);

      if (!groupBuckets.has(groupId)) {
        return res.status(400).json({ success: false, message: `Unknown Class Group "${groupId}".` });
      }
      if (!date || !startTime || !endTime || !topic) {
        return res.status(400).json({
          success: false,
          message: 'Group, Date, Start Time, End Time, and Topic are required.',
        });
      }
      if (meetingLink && !isSafeHttpUrl(meetingLink)) {
        return res.status(400).json({
          success: false,
          message: 'Meeting Link must start with https:// or http://',
        });
      }

      const bucket = await hydrateBucketFromFirestore(groupId);
      const now = new Date();
      const scheduleId = `SCH_${groupId.replace(/[^a-zA-Z0-9]/g, '_')}_${now.getTime()}`;

      const scheduleRecord: ClassGroupScheduleRecord = {
        id: scheduleId,
        groupId,
        classLabel: bucket.meta.classLabel,
        date,
        startTime,
        endTime,
        topic,
        meetingLink,
        facilitatorName: String(body.facilitatorName || authUser.name || 'REACH Facilitation'),
        facilitatorEmail: authUser.email,
        createdAt: now.toISOString(),
        createdAtMs: now.getTime(),
      };

      // Strictly collect ONLY students in this exact Group ID
      const groupMembers = Array.from(bucket.members.values()).filter((m) => m.groupId === groupId);
      const targetUserIds = new Set(groupMembers.map((m) => m.userId).filter(Boolean));

      // Place (3): In-App Group Chat (ONLY this groupId)
      const chatText = [
        `📅 NEW CLASS SCHEDULE (${bucket.meta.classLabel})`,
        `Topic: ${topic}`,
        `Date: ${date}`,
        `Time: ${startTime} – ${endTime}`,
        meetingLink ? `Join Link: ${meetingLink}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const groupChatMsg: ClassGroupChatMessage = {
        id: `msg_${scheduleId}`,
        groupId,
        senderId: authUser.uid,
        senderName: 'REACH Facilitation',
        role: 'teacher',
        type: 'schedule',
        text: chatText,
        scheduleId,
        schedule: { date, startTime, endTime, topic, meetingLink },
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: now.toISOString(),
        createdAtMs: now.getTime(),
      };
      bucket.messages.push(groupChatMsg);

      let phoneNotificationsCount = 0;
      let emailsCount = 0;
      let profileSchedulesCount = 0;

      // Deliver Places (1), (2), (4) strictly to members of THAT groupId ONLY
      for (const member of groupMembers) {
        if (!member.userId) continue;

        // Place (1): Phone / In-App Notification
        const notifId = `notif_${scheduleId}_${sanitizeGroupDocId(member.userId)}`;
        const notifRecord: ClassGroupNotificationRecord = {
          id: notifId,
          userId: member.userId,
          groupId,
          scheduleId,
          title: `${bucket.meta.classLabel}: ${topic}`,
          message: `Class on ${date} (${startTime} - ${endTime}). Tap to view link.`,
          date,
          startTime,
          endTime,
          topic,
          meetingLink,
          read: false,
          createdAt: now.toISOString(),
          createdAtMs: now.getTime(),
        };
        const existingNotifs = userNotificationsMap.get(member.userId) || [];
        userNotificationsMap.set(member.userId, [notifRecord, ...existingNotifs].slice(0, 50));
        phoneNotificationsCount += 1;

        try {
          await Promise.all([
            db.doc(`efado_notifications/${notifId}`).set(
              {
                ...notifRecord,
                type: 'class_schedule',
                isRead: false,
              },
              { merge: true }
            ),
            createWalletAlert(
              member.userId,
              'reward',
              `${bucket.meta.classLabel} Schedule: ${topic}`,
              `${date} · ${startTime} - ${endTime}${meetingLink ? ` · ${meetingLink}` : ''}`,
              { groupId, scheduleId, meetingLink }
            ),
          ]);
        } catch {}

        // Place (2): Email (External Provider if configured + EFADO Mail Inbox)
        const provider = await dispatchScheduleEmail({
          toEmail: member.email,
          studentName: member.studentName,
          groupId,
          classLabel: bucket.meta.classLabel,
          schedule: scheduleRecord,
        });
        const emailLog: ClassGroupEmailLogRecord = {
          id: `eml_${scheduleId}_${sanitizeGroupDocId(member.userId)}`,
          userId: member.userId,
          toEmail: member.email || `${member.userId}@efado.com`,
          groupId,
          scheduleId,
          subject: `[${groupId}] New Class Schedule: ${topic}`,
          body: `Topic: ${topic}\nDate: ${date}\nTime: ${startTime} - ${endTime}\nMeeting Link: ${meetingLink}`,
          provider,
          sentAt: now.toISOString(),
        };
        const existingEmails = userEmailLogsMap.get(member.userId) || [];
        userEmailLogsMap.set(member.userId, [emailLog, ...existingEmails].slice(0, 50));
        emailsCount += 1;

        try {
          // Deliver into any EFADO Mail account owned by this student
          const emailAccSnap = await db
            .collection('email_accounts')
            .where('userId', '==', member.userId)
            .limit(5)
            .get();
          for (const accDoc of emailAccSnap.docs) {
            await db.collection('email_messages').add({
              accountId: accDoc.id,
              sender: 'facilitation@e-fado.com',
              recipients: [accDoc.data()?.emailAddress || member.email],
              subject: emailLog.subject,
              content: emailLog.body,
              folder: 'inbox',
              isRead: false,
              hasAttachments: false,
              groupId,
              scheduleId,
              timestamp: getServerTimestamp(),
            });
          }
        } catch {}

        // Place (4): Student Profile > My Schedule
        profileSchedulesCount += 1;
        try {
          await db.doc(`student_schedules/${sanitizeGroupDocId(member.userId)}/items/${scheduleId}`).set(
            {
              ...scheduleRecord,
              userId: member.userId,
              classCode: member.code,
            },
            { merge: true }
          );
        } catch {}
      }

      scheduleRecord.deliverySummary = {
        memberCount: groupMembers.length,
        phoneNotifications: phoneNotificationsCount,
        emailsQueuedOrSent: emailsCount,
        groupChatPosted: true,
        profileSchedulesUpdated: profileSchedulesCount,
      };
      bucket.schedules.unshift(scheduleRecord);

      try {
        await Promise.all([
          db.doc(`class_groups/${groupId}/schedules/${scheduleId}`).set(scheduleRecord, { merge: true }),
          db.doc(`class_groups/${groupId}/messages/${groupChatMsg.id}`).set(groupChatMsg, { merge: true }),
          db.doc(`class_groups/${groupId}`).set(
            {
              groupId,
              classLabel: bucket.meta.classLabel,
              latestScheduleId: scheduleId,
              scheduleCount: bucket.schedules.length,
              updatedAt: now.toISOString(),
            },
            { merge: true }
          ),
        ]);
      } catch (err: any) {
        console.warn('[ClassGrouping] Schedule Firestore save note:', err?.message || err);
      }

      broadcastSseEvent(
        'schedule_created',
        {
          groupId,
          schedule: scheduleRecord,
          chatMessage: groupChatMsg,
          targetUserIds: Array.from(targetUserIds),
        },
        { groupId, userIds: targetUserIds }
      );

      return res.json({
        success: true,
        schedule: scheduleRecord,
        chatMessage: groupChatMsg,
        deliverySummary: scheduleRecord.deliverySummary,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to save schedule.' });
    }
  });

  // 8. In-App Group Chat message posting (strictly group-scoped)
  app.post('/api/class-groups/chat', async (req, res) => {
    try {
      const authUser = await verifyBearerUser(req);
      if (!authUser) {
        return res.status(401).json({ success: false, message: 'Sign in required to send messages.' });
      }

      const body = req.body || {};
      const groupId = String(body.groupId || '').trim().toUpperCase();
      const text = String(body.text || '').trim().slice(0, 1000);
      if (!groupBuckets.has(groupId)) {
        return res.status(400).json({ success: false, message: 'Invalid Class Group ID.' });
      }
      if (!text) {
        return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
      }

      const bucket = await hydrateBucketFromFirestore(groupId);
      const db = getServerDb();
      let isFacilitator = isReachFacilitator({ email: authUser.email });
      if (!isFacilitator) {
        try {
          const userSnap = await db.doc(`users/${authUser.uid}`).get();
          if (userSnap.exists && (userSnap.data()?.role === 'admin' || userSnap.data()?.role === 'teacher')) {
            isFacilitator = true;
          }
        } catch {}
      }

      const isMember = Array.from(bucket.members.values()).some(
        (m) => m.userId === authUser.uid || (m.email && m.email.toLowerCase() === authUser.email.toLowerCase())
      );
      if (!isFacilitator && !isMember) {
        return res.status(403).json({
          success: false,
          message: `You can only chat inside your assigned class group (${groupId} is not your group).`,
        });
      }

      const now = new Date();
      const msg: ClassGroupChatMessage = {
        id: `msg_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
        groupId,
        senderId: authUser.uid,
        senderName: String(body.senderName || authUser.name || (isFacilitator ? 'REACH Facilitation' : 'Student')).slice(0, 120),
        role: isFacilitator ? 'teacher' : 'student',
        type: 'text',
        text,
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: now.toISOString(),
        createdAtMs: now.getTime(),
      };
      bucket.messages.push(msg);
      if (bucket.messages.length > 200) bucket.messages = bucket.messages.slice(-200);

      try {
        await db.doc(`class_groups/${groupId}/messages/${msg.id}`).set(msg, { merge: true });
      } catch {}

      broadcastSseEvent('group_chat_message', { groupId, message: msg }, { groupId });
      return res.json({ success: true, message: msg, messages: bucket.messages });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to send chat message.' });
    }
  });
}
