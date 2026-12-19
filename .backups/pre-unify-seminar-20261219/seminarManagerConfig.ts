import {
  buildClassGroupMeta,
  getHoursOption,
  getTimeOption,
  type ClassGroupMeta,
  type ClassTimeValue,
} from './classGrouping';

export const SEMINAR_ACCESS_CODE_REGEX = /^SEM-[A-Z0-9]{5}$/;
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

export type SeminarTimeLockState = 'NOT_SCHEDULED' | 'BEFORE' | 'ACTIVE' | 'ENDED';

export interface SeminarAccessCodeRecord {
  code: string; // e.g. SEM-K7P4Q
  originalClassCode: string; // existing EFADO-... code, never replaced
  paymentReference: string;
  groupId: string; // existing Automatic Class Group e.g. CLASS-1.5HR-8AM
  classLabel: string; // e.g. Class 1.5HR-8AM
  hoursToken: string; // e.g. 1.5HR
  hoursLabel: string; // e.g. 1.5 Hours
  minutesPerDay: number; // e.g. 90
  days: number; // e.g. 5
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

export interface SeminarDispatchLogRecord {
  id: string;
  code: string;
  groupId: string;
  channel: 'SMS' | 'WHATSAPP' | 'SCHEDULE_NOTICE';
  recipientPhone: string;
  message: string;
  deliveryStatus: 'SENT' | 'QUEUED_LINK' | 'FAILED';
  provider: string;
  createdAt: string;
}

export interface SeminarTimeLockResult {
  state: SeminarTimeLockState;
  allowed: boolean;
  message: string;
  schedule: SeminarScheduleRecord | null;
  formattedDate?: string;
  formattedTimeRange?: string;
  startsInMs?: number;
  endsInMs?: number;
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

/**
 * Strict Time Lock evaluator for a SEM-XXXXX code and its group's schedule.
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
    const hLabel =
      accessRecord?.hoursLabel ||
      getHoursOption(accessRecord?.minutesPerDay)?.label ||
      'your selected hours';
    const tLabel =
      accessRecord?.timeLabel ||
      getTimeOption(accessRecord?.classTime)?.label ||
      'your selected class time';
    const groupText = accessRecord?.groupId ? ` (${accessRecord.groupId})` : '';
    return {
      state: 'NOT_SCHEDULED',
      allowed: false,
      schedule: null,
      message: `Wait for Schedule Date. Your group${groupText} — ${hLabel}, ${tLabel} has not been scheduled yet.`,
    };
  }

  const startMs = Date.parse(schedule.startAtIso);
  const endMs = Date.parse(schedule.endAtIso);
  const formattedDate = formatReadableDate(schedule.date);
  const formattedTimeRange = schedule.displayTimeRange || `${formatTime12h(schedule.startTime)} - ${formatTime12h(schedule.endTime)}`;

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    return {
      state: 'NOT_SCHEDULED',
      allowed: false,
      schedule,
      formattedDate,
      formattedTimeRange,
      message: 'Wait for Schedule Date. Your class schedule is being updated.',
    };
  }

  if (nowMs < startMs) {
    return {
      state: 'BEFORE',
      allowed: false,
      schedule,
      formattedDate,
      formattedTimeRange,
      startsInMs: startMs - nowMs,
      message: `Your time is not yet. Your class is ${formattedDate}, ${formattedTimeRange}. Come back at your time.`,
    };
  }

  if (nowMs > endMs) {
    return {
      state: 'ENDED',
      allowed: false,
      schedule,
      formattedDate,
      formattedTimeRange,
      message: 'Your class has ended.',
    };
  }

  return {
    state: 'ACTIVE',
    allowed: true,
    schedule,
    formattedDate,
    formattedTimeRange,
    endsInMs: endMs - nowMs,
    message: `Your class is live now (${formattedDate}, ${formattedTimeRange}). Welcome in!`,
  };
}

export function isValidSeminarAccessCode(raw: string): boolean {
  return SEMINAR_ACCESS_CODE_REGEX.test(String(raw || '').trim().toUpperCase());
}
