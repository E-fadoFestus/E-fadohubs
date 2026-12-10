export type ExamPaymentType = 'WAEC' | 'NECO' | 'JAMB' | 'POST_UTME' | 'JOB';

export type PaymentMethodOption = 'PAYSTACK' | 'BANK_TRANSFER' | 'VOUCHER';

export type VoucherStatus = 'UNUSED' | 'ACTIVE' | 'USED' | 'EXPIRED' | 'BLOCKED';

export type PendingPaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export const BANK_TRANSFER_DETAILS = {
  bankName: 'Access Bank',
  accountName: 'Okhawere Festus Daniel',
  accountNumber: '0001304979',
  proofEmail: 'efado228@gmail.com',
} as const;

export const EXAM_PAYMENT_LABELS: Record<ExamPaymentType, string> = {
  WAEC: 'WAEC (WASSCE)',
  NECO: 'NECO (SSCE)',
  JAMB: 'JAMB UTME',
  POST_UTME: 'POST UTME',
  JOB: 'Job Interview',
};

export const EXAM_VOUCHER_SHORT_CODE: Record<ExamPaymentType, 'WAEC' | 'NECO' | 'JAMB' | 'POSTUTME' | 'JOB'> = {
  WAEC: 'WAEC',
  NECO: 'NECO',
  JAMB: 'JAMB',
  POST_UTME: 'POSTUTME',
  JOB: 'JOB',
};

export const VOUCHER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Accepts both legacy store vouchers (E-FADO-...) and sector-native store vouchers (EFADO-<SECTOR>-...)
export const VOUCHER_CODE_REGEX =
  /^(E-FADO-(WAEC|NECO|JAMB|POSTUTME|PUTM|JOB)|EFADO-(JAMB|WAEC|NECO|PUTME-UNI|PUTME-POLY|POSTUTME|PUTM|JOB INTERVIEW|JOB))-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

export const PENDING_PAYMENT_ID_REGEX = /^EFBT-[0-9]{8}-[A-Z0-9]{6,12}$/;

export const PIN_GENERATION_BATCH_ID_REGEX = /^EFBATCH-[0-9]{8}-[A-Z0-9]{4,12}$/;

export function normalizeVoucherCode(raw: string): string {
  const rawUpper = String(raw || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (VOUCHER_CODE_REGEX.test(rawUpper)) return rawUpper;

  // Handle EFADO-JOB INTERVIEW-XXXX-XXXX with flexible spaces
  const jobMatch = rawUpper.match(/^EFADO[-\s]?JOB\s*INTERVIEW[-\s]?([A-Z0-9]{4})[-\s]?([A-Z0-9]{4})$/);
  if (jobMatch) {
    const candidate = `EFADO-JOB INTERVIEW-${jobMatch[1]}-${jobMatch[2]}`;
    if (VOUCHER_CODE_REGEX.test(candidate)) return candidate;
  }

  const cleaned = rawUpper.replace(/[^A-Z0-9-]/g, '').trim();
  if (VOUCHER_CODE_REGEX.test(cleaned)) return cleaned;

  const compact = cleaned.replace(/-/g, '');
  if (compact.startsWith('EFADOJOBINTERVIEW') && compact.length === 'EFADOJOBINTERVIEW'.length + 8) {
    const candidate = `EFADO-JOB INTERVIEW-${compact.slice(17, 21)}-${compact.slice(21, 25)}`;
    if (VOUCHER_CODE_REGEX.test(candidate)) return candidate;
  }
  if (compact.startsWith('EFADOPUTMEUNI') && compact.length === 'EFADOPUTMEUNI'.length + 8) {
    const candidate = `EFADO-PUTME-UNI-${compact.slice(13, 17)}-${compact.slice(17, 21)}`;
    if (VOUCHER_CODE_REGEX.test(candidate)) return candidate;
  }
  if (compact.startsWith('EFADOPUTMEPOLY') && compact.length === 'EFADOPUTMEPOLY'.length + 8) {
    const candidate = `EFADO-PUTME-POLY-${compact.slice(14, 18)}-${compact.slice(18, 22)}`;
    if (VOUCHER_CODE_REGEX.test(candidate)) return candidate;
  }

  for (const shortExam of ['WAEC', 'NECO', 'JAMB', 'PUTM', 'JOB'] as const) {
    const prefix = `EFADO${shortExam}`;
    if (compact.startsWith(prefix) && compact.length === prefix.length + 8) {
      const p1 = compact.slice(prefix.length, prefix.length + 4);
      const p2 = compact.slice(prefix.length + 4, prefix.length + 8);
      const nativeCandidate = `EFADO-${shortExam}-${p1}-${p2}`;
      if (VOUCHER_CODE_REGEX.test(nativeCandidate)) return nativeCandidate;
      const legacyCandidate = `E-FADO-${shortExam}-${p1}-${p2}`;
      if (VOUCHER_CODE_REGEX.test(legacyCandidate)) return legacyCandidate;
    }
  }
  if (compact.startsWith('EFADOPOSTUTME') && compact.length === 'EFADOPOSTUTME'.length + 8) {
    const p1 = compact.slice(13, 17);
    const p2 = compact.slice(17, 21);
    const nativeCandidate = `EFADO-POSTUTME-${p1}-${p2}`;
    if (VOUCHER_CODE_REGEX.test(nativeCandidate)) return nativeCandidate;
  }
  return rawUpper.includes('JOB INTERVIEW') ? rawUpper : cleaned;
}

export function extractExamFromVoucherCode(code: string): ExamPaymentType | null {
  const normalized = normalizeVoucherCode(code);
  const match = normalized.match(
    /^(?:E-FADO|EFADO)-(WAEC|NECO|JAMB|PUTME-UNI|PUTME-POLY|POSTUTME|PUTM|JOB INTERVIEW|JOB)-/
  );
  if (!match) return null;
  const tag = match[1];
  if (tag === 'WAEC') return 'WAEC';
  if (tag === 'NECO') return 'NECO';
  if (tag === 'JAMB') return 'JAMB';
  if (tag === 'PUTME-UNI' || tag === 'PUTME-POLY' || tag === 'POSTUTME' || tag === 'PUTM') return 'POST_UTME';
  if (tag === 'JOB INTERVIEW' || tag === 'JOB') return 'JOB';
  return null;
}

export function extractSectorFromVoucherCode(
  code: string
): 'JAMB' | 'POSTUTME_UNI' | 'POSTUTME_POLY' | 'WAEC' | 'NECO' | 'JOB' | null {
  const normalized = normalizeVoucherCode(code);
  if (normalized.startsWith('EFADO-JAMB-') || normalized.startsWith('E-FADO-JAMB-')) return 'JAMB';
  if (normalized.startsWith('EFADO-PUTME-UNI-')) return 'POSTUTME_UNI';
  if (normalized.startsWith('EFADO-PUTME-POLY-')) return 'POSTUTME_POLY';
  if (normalized.startsWith('EFADO-POSTUTME-') || normalized.startsWith('EFADO-PUTM-') || normalized.startsWith('E-FADO-POSTUTME-') || normalized.startsWith('E-FADO-PUTM-')) return 'POSTUTME_UNI';
  if (normalized.startsWith('EFADO-WAEC-') || normalized.startsWith('E-FADO-WAEC-')) return 'WAEC';
  if (normalized.startsWith('EFADO-NECO-') || normalized.startsWith('E-FADO-NECO-')) return 'NECO';
  if (normalized.startsWith('EFADO-JOB INTERVIEW-') || normalized.startsWith('EFADO-JOB-') || normalized.startsWith('E-FADO-JOB-')) return 'JOB';
  return null;
}

export function generatePendingPaymentId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  let rand = '';
  for (let i = 0; i < 8; i++) {
    rand += VOUCHER_ALPHABET[Math.floor(Math.random() * VOUCHER_ALPHABET.length)];
  }
  return `EFBT-${y}${m}${d}-${rand}`;
}

export function generateBatchRecordId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += VOUCHER_ALPHABET[Math.floor(Math.random() * VOUCHER_ALPHABET.length)];
  }
  return `EFBATCH-${y}${m}${d}-${rand}`;
}

export interface VoucherRecord {
  code: string;
  exam: ExamPaymentType;
  sector?: 'JAMB' | 'POSTUTME_UNI' | 'POSTUTME_POLY' | 'POSTUTME' | 'WAEC' | 'NECO' | 'JOB' | null;
  subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY' | null;
  voucherType?: 'STORE' | null;
  priceNgn: number;
  durationDays: number;
  durationLabel: string;
  batchId: string;
  batchName: string;
  agentName: string;
  commissionPerPinNgn: number;
  status: VoucherStatus;
  createdAt: string;
  createdByEmail: string;
  usedAt: string | null;
  usedByName: string | null;
  usedByPhone?: string | null;
  usedByPhoneMasked: string | null;
  usedDeviceId: string | null;
  issuedPin: string | null;
  expiresAt?: string | null;
  blockedAt: string | null;
  blockedReason: string | null;
}

export interface PendingPaymentRecord {
  id: string;
  exam: ExamPaymentType;
  subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY' | null;
  packageId: string;
  packageType: 'SINGLE' | 'CENTRE';
  packageLabel: string;
  amountNgn: number;
  durationDays: number;
  maxStudents: number;
  studentName: string;
  studentPhone: string;
  studentPhoneMasked: string;
  studentEmail: string;
  studentUid: string | null;
  proofNote: string;
  transferReference: string;
  status: PendingPaymentStatus;
  issuedPin: string | null;
  reviewedByEmail: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  nexusDelivered: boolean;
  emailDelivered: boolean;
  createdAt: string;
  updatedAt: string;
  schoolId?: string | null;
  schoolName?: string | null;
}

export interface PinGenerationBatchRecord {
  id: string;
  kind: 'VOUCHER_BATCH' | 'BANK_TRANSFER_APPROVAL';
  exam: ExamPaymentType;
  sector?: 'JAMB' | 'POSTUTME_UNI' | 'POSTUTME_POLY' | 'POSTUTME' | 'WAEC' | 'NECO' | 'JOB' | null;
  batchName: string;
  agentName: string;
  quantity: number;
  priceNgn: number;
  commissionPerPinNgn: number;
  durationDays: number;
  durationLabel: string;
  sampleCode?: string | null;
  createdAt: string;
  createdByEmail: string;
}

export interface VoucherSummaryStats {
  totalGenerated: number;
  totalUsed: number;
  totalUnused: number;
  totalBlocked: number;
  byBatch: Array<{
    batchName: string;
    exam: ExamPaymentType;
    agentName: string;
    priceNgn: number;
    total: number;
    used: number;
    unused: number;
    blocked: number;
    createdAt: string;
  }>;
  byAgent: Array<{
    agentName: string;
    batchName: string;
    exam: ExamPaymentType;
    pinsGiven: number;
    pinsUsed: number;
    pinsUnused: number;
    pinsBlocked: number;
    unitPriceNgn: number;
    commissionPerPinNgn: number;
    commissionEarnedNgn: number;
    balanceNgn: number;
  }>;
}

export function buildVoucherAnalytics(vouchers: VoucherRecord[]): VoucherSummaryStats {
  let totalUsed = 0;
  let totalUnused = 0;
  let totalBlocked = 0;

  const batchMap = new Map<
    string,
    {
      batchName: string;
      exam: ExamPaymentType;
      agentName: string;
      priceNgn: number;
      total: number;
      used: number;
      unused: number;
      blocked: number;
      createdAt: string;
    }
  >();

  const agentBatchMap = new Map<
    string,
    {
      agentName: string;
      batchName: string;
      exam: ExamPaymentType;
      pinsGiven: number;
      pinsUsed: number;
      pinsUnused: number;
      pinsBlocked: number;
      unitPriceNgn: number;
      commissionPerPinNgn: number;
      commissionEarnedNgn: number;
      balanceNgn: number;
    }
  >();

  for (const v of vouchers) {
    const isConsumed = v.status === 'USED' || v.status === 'EXPIRED';
    if (isConsumed) totalUsed += 1;
    else if (v.status === 'BLOCKED') totalBlocked += 1;
    else totalUnused += 1;

    const bKey = `${v.exam}::${v.batchName || 'DEFAULT-BATCH'}`;
    const existingBatch = batchMap.get(bKey) || {
      batchName: v.batchName || 'DEFAULT-BATCH',
      exam: v.exam,
      agentName: v.agentName || 'Direct / Unassigned',
      priceNgn: Number(v.priceNgn || 0),
      total: 0,
      used: 0,
      unused: 0,
      blocked: 0,
      createdAt: v.createdAt,
    };
    existingBatch.total += 1;
    if (isConsumed) existingBatch.used += 1;
    else if (v.status === 'BLOCKED') existingBatch.blocked += 1;
    else existingBatch.unused += 1;
    if (v.createdAt < existingBatch.createdAt) existingBatch.createdAt = v.createdAt;
    batchMap.set(bKey, existingBatch);

    const agentLabel = (v.agentName || '').trim() || 'Direct Store / HQ';
    const aKey = `${agentLabel}::${v.batchName || 'DEFAULT-BATCH'}::${v.exam}`;
    const commPerPin = Number(v.commissionPerPinNgn || 0);
    const unitPrice = Number(v.priceNgn || 0);
    const existingAgent = agentBatchMap.get(aKey) || {
      agentName: agentLabel,
      batchName: v.batchName || 'DEFAULT-BATCH',
      exam: v.exam,
      pinsGiven: 0,
      pinsUsed: 0,
      pinsUnused: 0,
      pinsBlocked: 0,
      unitPriceNgn: unitPrice,
      commissionPerPinNgn: commPerPin,
      commissionEarnedNgn: 0,
      balanceNgn: 0,
    };
    existingAgent.pinsGiven += 1;
    if (isConsumed) {
      existingAgent.pinsUsed += 1;
      existingAgent.commissionEarnedNgn += commPerPin;
    } else if (v.status === 'BLOCKED') {
      existingAgent.pinsBlocked += 1;
    } else {
      existingAgent.pinsUnused += 1;
    }
    // Balance = (pinsUsed * (unitPrice - commissionPerPin)) i.e. net remittable or net agent balance
    const netPerUsedPin = Math.max(0, unitPrice - commPerPin);
    existingAgent.balanceNgn = existingAgent.pinsUsed * netPerUsedPin;
    agentBatchMap.set(aKey, existingAgent);
  }

  const byBatch = Array.from(batchMap.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const byAgent = Array.from(agentBatchMap.values()).sort(
    (a, b) => b.pinsUsed - a.pinsUsed || b.pinsGiven - a.pinsGiven
  );

  return {
    totalGenerated: vouchers.length,
    totalUsed,
    totalUnused,
    totalBlocked,
    byBatch,
    byAgent,
  };
}
