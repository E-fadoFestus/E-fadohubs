import {
  buildClassGroupMeta,
  getHoursOption,
  getTimeOption,
  parseClassCode,
  type ClassGroupMeta,
  type ClassTimeValue,
} from './classGrouping.js';

export const SEMINAR_ACCESS_CODE_REGEX = /^EFADO-(30M|1HR|1\.5HR|2HR|2\.5HR|3HR|4HR)-(8AM|2PM|6PM)-\d{4}$/;
export const SEMINAR_DEFAULT_TIMEZONE = 'Africa/Lagos';
export const SEMINAR_TIMEZONE_OFFSET = '+01:00'; // West Africa Time (Nigeria, no DST)

/**
 * Exact 6 Hours options shown in the Seminar Payment screenshot,
 * keeping existing classGrouping tokens intact (and still compatible with 4HR if legacy records exist).
 */
export const SEMINAR_SCREENSHOT_HOURS_MINUTES = [30, 60, 90, 120, 150, 180] as const;

export const CLASS_TIME_START_HOUR_24: Record<ClassTimeValue, number> = {
  '8AM': 8,
  '2PM': 14,
  '6PM': 18,
};

export type SeminarCodeStatus = 'WAIT_FOR_SCHEDULE' | 'SCHEDULED' | 'ENDED';

export type SeminarTimeLockState = 'NOT_SCHEDULED' | 'BEFORE' | 'WAITING_ROOM' | 'ACTIVE' | 'ENDED';

export type SeminarRoomMode = 'BLOCKED' | 'WAITING_ROOM' | 'LIVE' | 'ENDED';

export const WAITING_ROOM_LEAD_MS = 10 * 60 * 1000; // 10 minutes before class start
export const REPLAY_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days after class end
export const DEVICE_LOCK_TTL_MS = 2 * 60 * 1000; // 2 minutes heartbeat timeout

export interface SeminarAccessCodeRecord {
  code: string; // unified format: EFADO-[Hours]-[Time]-[Number] e.g. EFADO-30M-8AM-8854
  paymentReference: string;
  groupId: string; // existing Automatic Class Group e.g. CLASS-30M-8AM
  classLabel: string; // e.g. Class 30M-8AM
  hoursToken: string; // e.g. 30M
  hoursLabel: string; // e.g. 30 Mins
  minutesPerDay: number; // e.g. 30
  days: number; // e.g. 1
  classTime: ClassTimeValue; // '8AM' | '2PM' | '6PM'
  timeLabel: string; // 'Morning 8am' | 'Afternoon 2pm' | 'Evening 6pm'
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  userId: string;
  amount: number;
  amountNgn: number;
  currency: string;
  paymentMethod: string;
  mode: 'seminar' | 'master';
  paid?: boolean;
  source?: 'online' | 'voucher';
  voucherStatus?: 'Unused' | 'Used';
  vendorName?: string;
  batchId?: string;
  seminarTopic?: string;
  usedAt?: string | null;
  status: SeminarCodeStatus;
  scheduleId: string | null;
  smsMessage: string;
  smsStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED';
  whatsappStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED';
  whatsappUrl: string;
  smsUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface SeminarScheduleRecord {
  id: string;
  groupId: string; // existing Automatic Class Group
  classLabel: string;
  hoursToken: string;
  hoursLabel: string;
  minutesPerDay: number;
  timeToken: ClassTimeValue;
  timeLabel: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24h, e.g. 08:00)
  endTime: string; // HH:mm (24h, e.g. 09:30)
  displayTimeRange: string; // e.g. 8:00am - 9:30am
  startAtIso: string; // ISO UTC timestamp computed from date + startTime +01:00
  endAtIso: string; // ISO UTC timestamp computed from date + endTime +01:00
  topic: string;
  meetingLink: string;
  timezone: string;
  scheduledByEmail: string;
  createdAt: string;
  updatedAt: string;
}

export type SeminarDispatchChannel =
  | 'SMS'
  | 'WHATSAPP'
  | 'SCHEDULE_NOTICE'
  | 'NEXUS_CHAT'
  | 'NEXUS_REMINDER_24H'
  | 'NEXUS_REMINDER_1H'
  | 'NEXUS_REMINDER_10M'
  | 'NEXUS_POST_CLASS'
  | 'ATTENDANCE_JOIN'
  | 'ATTENDANCE_LEAVE'
  | 'DEVICE_BLOCKED'
  | 'MATERIAL_UPLOAD'
  | 'REPLAY_PUBLISHED'
  | 'FEEDBACK'
  | 'CERTIFICATE';

export interface SeminarDispatchLogRecord {
  id: string;
  code: string;
  groupId: string;
  channel: SeminarDispatchChannel;
  recipientPhone: string;
  message: string;
  deliveryStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED';
  provider: string;
  createdAt: string;
}

export interface SeminarAttendanceRecord {
  id: string;
  code: string;
  groupId: string;
  scheduleId: string | null;
  studentName: string;
  studentPhone: string;
  date: string; // YYYY-MM-DD
  joinTime: string; // ISO
  leaveTime: string | null; // ISO
  lastHeartbeatAt: string; // ISO
  totalMinutes: number;
  deviceSessionId: string;
  active: boolean;
}

export interface SeminarMaterialRecord {
  id: string;
  groupId: string;
  title: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  sizeLabel: string;
  uploadedByEmail: string;
  createdAt: string;
}

export interface SeminarReplayRecord {
  id: string;
  groupId: string;
  scheduleId: string | null;
  topic: string;
  videoUrl: string;
  endedAtIso: string;
  expiresAtIso: string;
  uploadedByEmail: string;
  createdAt: string;
}

export interface SeminarFeedbackRecord {
  id: string;
  code: string;
  groupId: string;
  scheduleId: string | null;
  studentName: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export interface SeminarCertificateInfo {
  eligible: boolean;
  attendedDays: number;
  requiredDays: number;
  totalMinutes: number;
  certificateId: string;
  studentName: string;
  course: string;
  hoursLabel: string;
  days: number;
  completedDate: string;
  code: string;
  groupId: string;
  verifyUrl: string;
}

export interface SeminarTimeLockResult {
  state: SeminarTimeLockState;
  roomMode: SeminarRoomMode;
  allowed: boolean;
  waitingRoom?: boolean;
  message: string;
  schedule: SeminarScheduleRecord | null;
  formattedDate?: string;
  formattedTimeRange?: string;
  startsInMs?: number;
  endsInMs?: number;
  waitingRoomOpenAtIso?: string;
  replayAvailable?: boolean;
  replayAvailableUntilIso?: string;
}

export function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

export function formatTime24(totalMinutesFromMidnight: number): string {
  const clamped = ((totalMinutesFromMidnight % 1440) + 1440) % 1440;
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${pad2(hh)}:${pad2(mm)}`;
}

export function formatTime12h(hhmm: string): string {
  const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return hhmm;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  const suffix = hh >= 12 ? 'pm' : 'am';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${pad2(mm)}${suffix}`;
}

export function formatReadableDate(dateStr: string): string {
  const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dateStr;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const d = new Date(Date.UTC(year, month, day, 12, 0, 0));
  return d.toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Computes the EXACT matching Start Time, End Time, and ISO bounds
 * strictly from the student's existing (A) Hours Per Day and (C) Class Time.
 * Examples:
 *  - 1.5 Hours (90 mins) + Morning 8am -> 08:00 - 09:30 (8:00am - 9:30am)
 *  - 2.5 Hours (150 mins) + Evening 6pm -> 18:00 - 20:30 (6:00pm - 8:30pm)
 */
export function computeMatchedScheduleWindow(
  minutesPerDay: number,
  timeToken: ClassTimeValue | string,
  dateStr?: string
): {
  meta: ClassGroupMeta;
  startTime: string;
  endTime: string;
  displayTimeRange: string;
  startAtIso: string | null;
  endAtIso: string | null;
} | null {
  const meta = buildClassGroupMeta(minutesPerDay, timeToken);
  if (!meta) return null;

  const startHour24 = CLASS_TIME_START_HOUR_24[meta.timeToken];
  const startTotalMins = startHour24 * 60;
  const endTotalMins = startTotalMins + meta.minutesPerDay;

  const startTime = formatTime24(startTotalMins);
  const endTime = formatTime24(endTotalMins);
  const displayTimeRange = `${formatTime12h(startTime)} - ${formatTime12h(endTime)}`;

  let startAtIso: string | null = null;
  let endAtIso: string | null = null;

  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    const cleanDate = dateStr.trim();
    const startMs = Date.parse(`${cleanDate}T${startTime}:00${SEMINAR_TIMEZONE_OFFSET}`);
    const endMs = startMs + meta.minutesPerDay * 60 * 1000;
    if (Number.isFinite(startMs) && Number.isFinite(endMs)) {
      startAtIso = new Date(startMs).toISOString();
      endAtIso = new Date(endMs).toISOString();
    }
  }

  return {
    meta,
    startTime,
    endTime,
    displayTimeRange,
    startAtIso,
    endAtIso,
  };
}

/**
 * Formats the exact SMS/WhatsApp message required after payment verification.
 */
export function buildSeminarAccessMessage(params: {
  code: string;
  studentName?: string;
  groupId: string;
  hoursLabel: string;
  days: number;
  timeLabel: string;
  scheduleDate?: string | null;
  displayTimeRange?: string | null;
}): string {
  const greeting = params.studentName ? `Hi ${params.studentName}, ` : '';
  const daysText = `${params.days} ${params.days === 1 ? 'Day' : 'Days'}`;
  const scheduleLine =
    params.scheduleDate && params.displayTimeRange
      ? `Scheduled: ${formatReadableDate(params.scheduleDate)}, ${params.displayTimeRange}`
      : 'Wait for Schedule Date';

  return `${greeting}Your EFADO Seminar Access Code is ${params.code}. Group: ${params.groupId}. Hours: ${params.hoursLabel} | Days: ${daysText} | Class Time: ${params.timeLabel}. ${scheduleLine}.`;
}

export function normalizePhoneForWhatsApp(rawPhone: string): string {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('234')) return digits;
  if (digits.startsWith('0') && digits.length >= 10) return `234${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppShareUrl(rawPhone: string, message: string): string {
  const waPhone = normalizePhoneForWhatsApp(rawPhone);
  const encoded = encodeURIComponent(message);
  return waPhone ? `https://wa.me/${waPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildSmsShareUrl(rawPhone: string, message: string): string {
  const cleanPhone = String(rawPhone || '').replace(/[^\d+]/g, '');
  const encoded = encodeURIComponent(message);
  return cleanPhone ? `sms:${cleanPhone}?body=${encoded}` : `sms:?body=${encoded}`;
}

export function buildNexusScheduleMessage(params: {
  studentName: string;
  topic: string;
  date: string;
  displayTimeRange: string;
  groupId: string;
  code: string;
}): string {
  const cleanName = params.studentName?.trim() || 'Student';
  const readableDate = formatReadableDate(params.date);
  return `Hello ${cleanName}, Your EFADO Seminar Class ${params.topic} is scheduled for ${readableDate}, ${params.displayTimeRange}, ${params.groupId}. Your Code: ${params.code}. Click to See Your Schedule / Join Class. See you there!`;
}

export function buildNexusReminderMessage(params: {
  studentName: string;
  topic: string;
  date: string;
  displayTimeRange: string;
  groupId: string;
  code: string;
  reminderKind: '24H' | '1H' | '10M';
}): string {
  const cleanName = params.studentName?.trim() || 'Student';
  const readableDate = formatReadableDate(params.date);
  const label =
    params.reminderKind === '24H'
      ? 'in 1 day'
      : params.reminderKind === '1H'
        ? 'in 1 hour'
        : 'in 10 minutes (Waiting Room is NOW OPEN!)';
  return `Reminder: Hello ${cleanName}, your EFADO Seminar Class "${params.topic}" (${params.groupId}) starts ${label} — ${readableDate}, ${params.displayTimeRange}. Your Code: ${params.code}. Open EFADO Learn to join!`;
}

export function buildNexusPostClassMessage(params: {
  studentName: string;
  topic: string;
  code: string;
}): string {
  const cleanName = params.studentName?.trim() || 'Student';
  return `Hello ${cleanName}, your "${params.topic}" class (Code: ${params.code}) has ended. Class ended. Replay available for 7 days. Download Notes. Give Feedback.`;
}

const BAD_WORDS_LIST = [
  'fuck',
  'fucking',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'scam',
  'scammer',
  'idiot',
  'stupid',
  'fool',
  'madman',
  'oloriburuku',
  'olodo',
  'mumu',
  'ashawo',
  'werey',
  'kolo',
];

export function sanitizeClassroomChatText(input: string): { text: string; filtered: boolean } {
  let text = String(input || '').trim().slice(0, 1000);
  let filtered = false;
  for (const word of BAD_WORDS_LIST) {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    if (regex.test(text)) {
      filtered = true;
      text = text.replace(regex, (m) => '*'.repeat(Math.max(3, m.length)));
    }
  }
  return { text, filtered };
}

/**
 * Strict Time Lock evaluator for a unified EFADO-[Hours]-[Time]-[Number] code and its group's schedule.
 * - No schedule -> BLOCKED ("Wait for Schedule Date. Your group has not been scheduled yet.")
 * - > 10m before start -> BLOCKED ("Your time is not yet. Your class is [Date, Time]. Come back at your time.")
 * - 10m before start until start -> WAITING_ROOM (Waiting Room only, NOT main class)
 * - During window -> LIVE (allowed: true)
 * - After end -> ENDED ("Your class has ended.", Replay available for 7 days)
 */
export function evaluateSeminarTimeLock(
  schedule: SeminarScheduleRecord | null,
  accessRecord?: {
    groupId: string;
    hoursLabel?: string;
    timeLabel?: string;
    minutesPerDay?: number;
    classTime?: string;
  } | null,
  nowMs: number = Date.now()
): SeminarTimeLockResult {
  if (!schedule || !schedule.startAtIso || !schedule.endAtIso) {
    const groupText = accessRecord?.groupId ? ` (${accessRecord.groupId})` : '';
    return {
      state: 'NOT_SCHEDULED',
      roomMode: 'BLOCKED',
      allowed: false,
      waitingRoom: false,
      schedule: null,
      message: `Wait for Schedule Date. Your group has not been scheduled yet.${groupText ? ` ${groupText}` : ''}`,
    };
  }

  const startMs = Date.parse(schedule.startAtIso);
  const endMs = Date.parse(schedule.endAtIso);
  const formattedDate = formatReadableDate(schedule.date);
  const formattedTimeRange =
    schedule.displayTimeRange || `${formatTime12h(schedule.startTime)} - ${formatTime12h(schedule.endTime)}`;

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    return {
      state: 'NOT_SCHEDULED',
      roomMode: 'BLOCKED',
      allowed: false,
      waitingRoom: false,
      schedule,
      formattedDate,
      formattedTimeRange,
      message: 'Wait for Schedule Date. Your group has not been scheduled yet.',
    };
  }

  const waitingOpenMs = startMs - WAITING_ROOM_LEAD_MS;
  const waitingRoomOpenAtIso = new Date(waitingOpenMs).toISOString();

  if (nowMs < waitingOpenMs) {
    return {
      state: 'BEFORE',
      roomMode: 'BLOCKED',
      allowed: false,
      waitingRoom: false,
      schedule,
      formattedDate,
      formattedTimeRange,
      startsInMs: startMs - nowMs,
      waitingRoomOpenAtIso,
      message: `Your time is not yet. Your class is ${formattedDate}, ${formattedTimeRange}. Come back at your time.`,
    };
  }

  if (nowMs >= waitingOpenMs && nowMs < startMs) {
    return {
      state: 'WAITING_ROOM',
      roomMode: 'WAITING_ROOM',
      allowed: false,
      waitingRoom: true,
      schedule,
      formattedDate,
      formattedTimeRange,
      startsInMs: startMs - nowMs,
      waitingRoomOpenAtIso,
      message: `Waiting Room is open. Your class is ${formattedDate}, ${formattedTimeRange}. Main class starts when the countdown hits zero.`,
    };
  }

  if (nowMs > endMs) {
    const replayUntilMs = endMs + REPLAY_WINDOW_MS;
    return {
      state: 'ENDED',
      roomMode: 'ENDED',
      allowed: false,
      waitingRoom: false,
      schedule,
      formattedDate,
      formattedTimeRange,
      replayAvailable: nowMs <= replayUntilMs,
      replayAvailableUntilIso: new Date(replayUntilMs).toISOString(),
      message: 'Your class has ended.',
    };
  }

  return {
    state: 'ACTIVE',
    roomMode: 'LIVE',
    allowed: true,
    waitingRoom: false,
    schedule,
    formattedDate,
    formattedTimeRange,
    endsInMs: endMs - nowMs,
    waitingRoomOpenAtIso,
    message: `Your class is live now (${formattedDate}, ${formattedTimeRange}). Welcome in!`,
  };
}

export function isValidSeminarAccessCode(raw: string): boolean {
  return SEMINAR_ACCESS_CODE_REGEX.test(String(raw || '').trim().toUpperCase());
}

function coerceIsoString(value: unknown, fallbackIso?: string): string {
  if (typeof value === 'string' && value.trim()) {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) return new Date(ms).toISOString();
  }
  if (value && typeof value === 'object') {
    const maybeTs = value as { toDate?: () => Date; seconds?: number; _seconds?: number };
    if (typeof maybeTs.toDate === 'function') {
      const d = maybeTs.toDate();
      if (d instanceof Date && Number.isFinite(d.getTime())) return d.toISOString();
    }
    const sec = typeof maybeTs.seconds === 'number' ? maybeTs.seconds : maybeTs._seconds;
    if (typeof sec === 'number' && Number.isFinite(sec)) {
      return new Date(sec * 1000).toISOString();
    }
  }
  return fallbackIso || new Date().toISOString();
}

/**
 * Normalizes any record from `jamb_seminar_passes` (or `class_groups/{groupId}/members`)
 * into the unified SeminarAccessCodeRecord shape without changing existing field values.
 */
export function normalizeJambSeminarPassRecord(
  raw: Record<string, any> | null | undefined,
  docId?: string,
  schedule?: SeminarScheduleRecord | null
): SeminarAccessCodeRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const code = String(raw.code || docId || '').trim().toUpperCase();
  if (!code) return null;

  const parsed = parseClassCode(code);
  const rawMinutes = Number(raw.minutesPerDay || parsed.minutesPerDay || 0);
  const rawTime = String(raw.classTime || raw.timeToken || parsed.timeToken || '').trim().toUpperCase();
  const meta =
    buildClassGroupMeta(rawMinutes, rawTime) ||
    (parsed.groupId && parsed.minutesPerDay && parsed.timeToken
      ? buildClassGroupMeta(parsed.minutesPerDay, parsed.timeToken)
      : null);

  const minutesPerDay = meta?.minutesPerDay || rawMinutes || 60;
  const timeToken: ClassTimeValue =
    meta?.timeToken ||
    (rawTime === '2PM' || rawTime === '6PM' ? rawTime : '8AM');
  const hoursToken = meta?.hoursToken || String(raw.hoursToken || parsed.hoursToken || '1HR').toUpperCase();
  const hoursLabel =
    meta?.hoursLabel ||
    String(raw.hoursLabel || getHoursOption(minutesPerDay)?.label || '1 Hour');
  const timeLabel =
    meta?.timeLabel ||
    String(raw.timeLabel || getTimeOption(timeToken)?.label || 'Morning 8am');
  const groupId = String(raw.groupId || meta?.groupId || parsed.groupId || `CLASS-${hoursToken}-${timeToken}`).toUpperCase();
  const classLabel = String(raw.classLabel || meta?.classLabel || parsed.classLabel || `Class ${hoursToken}-${timeToken}`);
  const days = Math.max(1, Math.floor(Number(raw.days || 1)));
  const studentName = String(raw.studentName || raw.name || 'JAMB Student').trim() || 'JAMB Student';
  const studentPhone = String(raw.studentPhone || raw.phone || '').trim();
  const studentEmail = String(raw.studentEmail || raw.email || '').trim().toLowerCase();
  const userId = String(raw.userId || 'guest').trim();
  const paymentReference = String(raw.paymentReference || raw.reference || code).trim();
  const createdAt = coerceIsoString(raw.createdAt || raw.joinedAt);
  const updatedAt = coerceIsoString(raw.updatedAt, createdAt);
  const amount = Number(raw.amount || raw.amountNgn || 0);
  const amountNgn = Number(raw.amountNgn || raw.amount || 0);
  const currency = String(raw.currency || 'NGN').trim().toUpperCase();
  const paymentMethod = String(raw.paymentMethod || raw.gateway || 'paystack').trim();
  const mode: 'seminar' | 'master' = raw.mode === 'master' ? 'master' : 'seminar';
  const source: 'online' | 'voucher' =
    raw.source === 'voucher' || raw.paymentMethod === 'voucher' ? 'voucher' : 'online';
  const isUnusedVoucher = source === 'voucher' && (raw.voucherStatus === 'Unused' || raw.paid === false);
  const voucherStatus: 'Unused' | 'Used' = isUnusedVoucher ? 'Unused' : 'Used';
  const vendorName = String(raw.vendorName || raw.vendor || '').trim();
  const batchId = String(raw.batchId || '').trim();
  const seminarTopic = String(raw.seminarTopic || raw.topic || '').trim();
  const usedAt = isUnusedVoucher
    ? null
    : raw.usedAt
    ? coerceIsoString(raw.usedAt)
    : source === 'online'
    ? createdAt
    : updatedAt;
  const displayName =
    raw.studentName || raw.name
      ? String(raw.studentName || raw.name).trim()
      : isUnusedVoucher
      ? '— (Not Activated)'
      : 'JAMB Student';

  let status: SeminarCodeStatus = 'WAIT_FOR_SCHEDULE';
  if (schedule) {
    const endMs = Date.parse(schedule.endAtIso || '');
    status = Number.isFinite(endMs) && Date.now() > endMs ? 'ENDED' : 'SCHEDULED';
  } else if (raw.status === 'SCHEDULED' || raw.status === 'ENDED' || raw.status === 'WAIT_FOR_SCHEDULE') {
    status = raw.status;
  }

  const smsMessage = buildSeminarAccessMessage({
    code,
    studentName,
    groupId,
    hoursLabel,
    days,
    timeLabel,
    scheduleDate: schedule?.date || null,
    displayTimeRange: schedule?.displayTimeRange || null,
  });

  const finalMessage =
    schedule && raw.scheduleId === schedule.id && typeof raw.smsMessage === 'string' && raw.smsMessage.trim()
      ? raw.smsMessage
      : !schedule && typeof raw.smsMessage === 'string' && raw.smsMessage.trim() && raw.smsMessage.includes(code)
      ? raw.smsMessage
      : smsMessage;

  return {
    code,
    paymentReference,
    groupId,
    classLabel,
    hoursToken,
    hoursLabel,
    minutesPerDay,
    days,
    classTime: timeToken,
    timeLabel,
    studentName: isUnusedVoucher ? displayName : studentName,
    studentPhone,
    studentEmail,
    userId,
    amount,
    amountNgn,
    currency,
    paymentMethod,
    mode,
    paid: !isUnusedVoucher && raw.paid !== false,
    source,
    voucherStatus,
    vendorName,
    batchId,
    seminarTopic,
    usedAt,
    status,
    scheduleId: schedule?.id || raw.scheduleId || null,
    smsMessage: finalMessage,
    smsStatus:
      raw.smsStatus === 'SENT' || raw.smsStatus === 'FAILED' || raw.smsStatus === 'QUEUED_LINK'
        ? raw.smsStatus
        : 'QUEUED_LINK',
    whatsappStatus:
      raw.whatsappStatus === 'SENT' || raw.whatsappStatus === 'FAILED' || raw.whatsappStatus === 'QUEUED_LINK'
        ? raw.whatsappStatus
        : 'QUEUED_LINK',
    whatsappUrl: buildWhatsAppShareUrl(studentPhone, finalMessage),
    smsUrl: buildSmsShareUrl(studentPhone, finalMessage),
    createdAt,
    updatedAt,
  };
}

