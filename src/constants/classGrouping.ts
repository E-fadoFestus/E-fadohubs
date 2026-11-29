export interface ClassHoursOption {
  minutes: number;
  label: string;
  token: string;
}

export type ClassTimeValue = '8AM' | '2PM' | '6PM';

export interface ClassTimeOption {
  value: ClassTimeValue;
  label: string;
  shortLabel: string;
}

export const CLASS_HOURS_OPTIONS: ClassHoursOption[] = [
  { minutes: 30, label: '30 Mins', token: '30M' },
  { minutes: 60, label: '1 Hour', token: '1HR' },
  { minutes: 90, label: '1.5 Hours', token: '1.5HR' },
  { minutes: 120, label: '2 Hours', token: '2HR' },
  { minutes: 150, label: '2.5 Hours', token: '2.5HR' },
  { minutes: 180, label: '3 Hours', token: '3HR' },
  { minutes: 240, label: '4 Hours', token: '4HR' },
];

export const CLASS_DAYS_OPTIONS: number[] = [1, 3, 5, 7, 14, 30];

export const CLASS_TIME_OPTIONS: ClassTimeOption[] = [
  { value: '8AM', label: 'Morning 8am', shortLabel: '8am' },
  { value: '2PM', label: 'Afternoon 2pm', shortLabel: '2pm' },
  { value: '6PM', label: 'Evening 6pm', shortLabel: '6pm' },
];

export const JAMB_SUPPORTED_CURRENCIES: Record<string, { symbol: string; ngnPerUnit: number }> = {
  NGN: { symbol: '₦', ngnPerUnit: 1 },
  USD: { symbol: '$', ngnPerUnit: 1500 },
  GBP: { symbol: '£', ngnPerUnit: 1900 },
  EUR: { symbol: '€', ngnPerUnit: 1650 },
  GHS: { symbol: '₵', ngnPerUnit: 100 },
  ZAR: { symbol: 'R', ngnPerUnit: 85 },
  KES: { symbol: 'KSh', ngnPerUnit: 12 },
  CAD: { symbol: 'C$', ngnPerUnit: 1100 },
  AUD: { symbol: 'A$', ngnPerUnit: 1000 },
};

export interface ClassGroupMeta {
  groupId: string;
  classLabel: string;
  hoursToken: string;
  hoursLabel: string;
  minutesPerDay: number;
  timeToken: ClassTimeValue;
  timeLabel: string;
}

export const ALL_CLASS_GROUPS: ClassGroupMeta[] = CLASS_HOURS_OPTIONS.flatMap((h) =>
  CLASS_TIME_OPTIONS.map((t) => ({
    groupId: `CLASS-${h.token}-${t.value}`,
    classLabel: `Class ${h.token}-${t.value}`,
    hoursToken: h.token,
    hoursLabel: h.label,
    minutesPerDay: h.minutes,
    timeToken: t.value,
    timeLabel: t.label,
  }))
);

export function getHoursOption(minutesPerDay: number | null | undefined): ClassHoursOption | null {
  if (typeof minutesPerDay !== 'number' || !Number.isFinite(minutesPerDay)) return null;
  return CLASS_HOURS_OPTIONS.find((h) => h.minutes === minutesPerDay) || null;
}

export function getHoursOptionByToken(token: string | null | undefined): ClassHoursOption | null {
  const clean = String(token || '').trim().toUpperCase();
  return CLASS_HOURS_OPTIONS.find((h) => h.token === clean) || null;
}

export function getTimeOption(classTime: string | null | undefined): ClassTimeOption | null {
  const clean = String(classTime || '').trim().toUpperCase();
  return CLASS_TIME_OPTIONS.find((t) => t.value === clean) || null;
}

export function buildClassGroupMeta(
  minutesPerDay: number | null | undefined,
  classTime: string | null | undefined
): ClassGroupMeta | null {
  const hours = getHoursOption(minutesPerDay);
  const time = getTimeOption(classTime);
  if (!hours || !time) return null;
  return {
    groupId: `CLASS-${hours.token}-${time.value}`,
    classLabel: `Class ${hours.token}-${time.value}`,
    hoursToken: hours.token,
    hoursLabel: hours.label,
    minutesPerDay: hours.minutes,
    timeToken: time.value,
    timeLabel: time.label,
  };
}

export function buildClassGroupId(minutesPerDay: number, classTime: ClassTimeValue | string): string {
  const meta = buildClassGroupMeta(minutesPerDay, classTime);
  if (!meta) {
    throw new Error('Both valid Hours Per Day and Class Time are required to determine a Class Group.');
  }
  return meta.groupId;
}

export function generateClassCode(hoursToken: string, timeToken: ClassTimeValue | string): string {
  const h = getHoursOptionByToken(hoursToken);
  const t = getTimeOption(timeToken);
  if (!h || !t) {
    throw new Error('Invalid hours or time token for Class Code generation.');
  }
  const fourDigits = Math.floor(1000 + Math.random() * 9000);
  return `EFADO-${h.token}-${t.value}-${fourDigits}`;
}

export function parseClassCode(code: string): {
  valid: boolean;
  code: string;
  groupId?: string;
  classLabel?: string;
  hoursToken?: string;
  minutesPerDay?: number;
  timeToken?: ClassTimeValue;
} {
  const clean = String(code || '').trim().toUpperCase();
  const match = clean.match(/^EFADO-(30M|1HR|1\.5HR|2HR|2\.5HR|3HR|4HR)-(8AM|2PM|6PM)-(\d{4})$/);
  if (!match) {
    return { valid: false, code: clean };
  }
  const hoursToken = match[1];
  const timeToken = match[2] as ClassTimeValue;
  const hours = getHoursOptionByToken(hoursToken);
  if (!hours) return { valid: false, code: clean };
  return {
    valid: true,
    code: clean,
    groupId: `CLASS-${hours.token}-${timeToken}`,
    classLabel: `Class ${hours.token}-${timeToken}`,
    hoursToken: hours.token,
    minutesPerDay: hours.minutes,
    timeToken,
  };
}

/**
 * Preserves the exact proportional pricing formula:
 * ₦500 per 30 mins per day for Seminar; ₦4,000 flat for Master Exam.
 */
export function calculateSeminarNgnAmount(
  minutesPerDay: number,
  daysCount: number,
  mode: 'seminar' | 'master' = 'seminar'
): number {
  if (mode === 'master') return 4000;
  return Math.max(500, Math.round((minutesPerDay / 30) * 500 * daysCount));
}

export function calculateSeminarCurrencyAmount(
  minutesPerDay: number,
  daysCount: number,
  currencyCode: string,
  mode: 'seminar' | 'master' = 'seminar'
): { amount: number; amountNgn: number; currency: string; symbol: string } {
  const cleanCur = JAMB_SUPPORTED_CURRENCIES[String(currencyCode || '').toUpperCase()]
    ? String(currencyCode || '').toUpperCase()
    : 'NGN';
  const meta = JAMB_SUPPORTED_CURRENCIES[cleanCur];
  const amountNgn = calculateSeminarNgnAmount(minutesPerDay, daysCount, mode);
  const amount =
    cleanCur === 'NGN'
      ? amountNgn
      : Math.max(1, Math.round((amountNgn / meta.ngnPerUnit) * 100) / 100);
  return {
    amount,
    amountNgn,
    currency: cleanCur,
    symbol: meta.symbol,
  };
}

export const REACH_FACILITATOR_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

export function isReachFacilitator(user?: { email?: string | null; role?: string | null } | null): boolean {
  if (!user) return false;
  if (user.role === 'admin' || user.role === 'teacher') return true;
  const email = String(user.email || '').trim().toLowerCase();
  return Boolean(email && REACH_FACILITATOR_EMAILS.has(email));
}
