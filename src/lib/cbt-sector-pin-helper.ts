import {
  buildCrossSectorPinErrorMessage,
  detectCbtSectorFromPinFormat,
  isSectorCompatible,
  normalizeCbtSectorCode,
  normalizePinWithSectorPreserved,
  type CbtSectorCode,
} from '../constants/cbtSectorPinConfig.js';
import { normalizeNigerianPhoneDigits } from '../constants/jambPinConfig.js';
import type { ExamPaymentType } from '../constants/paymentVoucherConfig.js';

export const SECTOR_PIN_COLLECTIONS: Record<CbtSectorCode, string> = {
  JAMB: 'jamb_cbt_pins',
  WAEC: 'waec_cbt_pins',
  NECO: 'neco_cbt_pins',
  POSTUTME: 'post_utme_cbt_pins',
  POSTUTME_UNI: 'post_utme_cbt_pins',
  POSTUTME_POLY: 'post_utme_cbt_pins',
  JOB: 'job_cbt_pins',
};

export function normalizeGenericPinInput(raw: unknown): string {
  return normalizePinWithSectorPreserved(String(raw || ''));
}

export function normalizePersonName(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function doesBackendNameMatchRecord(
  enteredName: string,
  record: Record<string, any> | null | undefined
): boolean {
  if (!record) return true;
  const expectedRaw = String(record.studentName || record.buyerName || record.activatedByName || '').trim();
  const normalizedExpected = normalizePersonName(expectedRaw);
  if (
    !normalizedExpected ||
    normalizedExpected === 'admin batch' ||
    normalizedExpected === 'paystack buyer' ||
    normalizedExpected === 'voucher buyer' ||
    normalizedExpected === 'bank transfer buyer' ||
    normalizedExpected === 'tutorial centre'
  ) {
    return true;
  }
  return normalizePersonName(enteredName) === normalizedExpected;
}

export function doesBackendPhoneMatchRecord(
  enteredPhone: string,
  record: Record<string, any> | null | undefined
): boolean {
  if (!record) return true;
  const enteredDigits = normalizeNigerianPhoneDigits(enteredPhone);
  const enteredRawDigits = String(enteredPhone || '').replace(/\D/g, '');

  const expectedNormRaw = String(record.buyerPhoneNormalized || '').trim();
  if (expectedNormRaw) {
    const expectedNorm = normalizeNigerianPhoneDigits(expectedNormRaw);
    if (expectedNorm && enteredDigits) {
      return expectedNorm === enteredDigits;
    }
  }

  const expectedMasked = String(record.buyerPhoneMasked || record.activatedByPhoneMasked || '').trim();
  if (!expectedMasked || expectedMasked === 'hidden' || expectedMasked === 'Admin Batch') {
    return true;
  }

  const expectedAllDigits = expectedMasked.replace(/\D/g, '');
  if (!expectedAllDigits) return true;
  if (!expectedMasked.includes('*') && expectedAllDigits.length >= 10) {
    return normalizeNigerianPhoneDigits(expectedAllDigits) === enteredDigits;
  }
  if (expectedAllDigits.length >= 4 && enteredRawDigits.length >= 4) {
    const tail4 = expectedAllDigits.slice(-4);
    if (enteredRawDigits.slice(-4) !== tail4) {
      return false;
    }
    if (expectedAllDigits.length >= 7 && enteredRawDigits.length >= 10) {
      const headDigits = expectedAllDigits.slice(0, expectedAllDigits.length - 4);
      const local11 = enteredDigits.startsWith('234') ? `0${enteredDigits.slice(3)}` : enteredRawDigits;
      if (!local11.startsWith(headDigits) && !enteredRawDigits.startsWith(headDigits)) {
        return false;
      }
    }
  }
  return true;
}

export function toCanonicalCbtSector(raw: ExamPaymentType | string): CbtSectorCode {
  const normalized = normalizeCbtSectorCode(raw);
  if (normalized) return normalized;
  return 'JAMB';
}

export function checkCrossSectorPinFormat(
  rawPin: unknown,
  targetSector: CbtSectorCode
): { mismatch: boolean; detectedSector?: CbtSectorCode; statusCode?: number; message?: string } {
  const cleaned = normalizeGenericPinInput(rawPin);
  const detected = detectCbtSectorFromPinFormat(cleaned);
  if (detected && !isSectorCompatible(detected, targetSector)) {
    return {
      mismatch: true,
      detectedSector: detected,
      statusCode: 403,
      message: buildCrossSectorPinErrorMessage(detected, targetSector),
    };
  }
  return { mismatch: false };
}

export function verifyPinRecordSector(
  pinData: { sector?: unknown; subSector?: unknown; pin?: unknown; pinCode?: unknown } | null | undefined,
  targetSector: CbtSectorCode
): { ok: boolean; statusCode?: number; message?: string } {
  if (!pinData) return { ok: true };
  if (pinData.sector !== undefined && pinData.sector !== null && String(pinData.sector).trim() !== '') {
    const recSector = normalizeCbtSectorCode(pinData.sector);
    if (recSector && !isSectorCompatible(recSector, targetSector)) {
      return {
        ok: false,
        statusCode: 403,
        message: buildCrossSectorPinErrorMessage(recSector, targetSector),
      };
    }
  }
  if (pinData.subSector !== undefined && pinData.subSector !== null && String(pinData.subSector).trim() !== '') {
    const recSubSector = normalizeCbtSectorCode(pinData.subSector);
    if (
      recSubSector &&
      (targetSector === 'POSTUTME_UNI' || targetSector === 'POSTUTME_POLY') &&
      !isSectorCompatible(recSubSector, targetSector)
    ) {
      return {
        ok: false,
        statusCode: 403,
        message: buildCrossSectorPinErrorMessage(recSubSector, targetSector),
      };
    }
  }
  const codeCandidate = String(pinData.pinCode || pinData.pin || '').trim();
  if (codeCandidate) {
    const detected = detectCbtSectorFromPinFormat(codeCandidate);
    if (detected && !isSectorCompatible(detected, targetSector)) {
      return {
        ok: false,
        statusCode: 403,
        message: buildCrossSectorPinErrorMessage(detected, targetSector),
      };
    }
  }
  return { ok: true };
}

export async function findForeignSectorPinInCollections(
  db: any,
  pin: string,
  targetSector: CbtSectorCode
): Promise<{ found: boolean; sector?: CbtSectorCode; message?: string }> {
  const cleaned = normalizeGenericPinInput(pin);
  if (!cleaned) return { found: false };
  const targetCollection = SECTOR_PIN_COLLECTIONS[targetSector];
  const seenCollections = new Set<string>();
  const otherEntries: Array<[CbtSectorCode, string]> = [];
  for (const [sec, coll] of Object.entries(SECTOR_PIN_COLLECTIONS) as Array<[CbtSectorCode, string]>) {
    if (coll === targetCollection || seenCollections.has(coll)) continue;
    seenCollections.add(coll);
    otherEntries.push([sec, coll]);
  }
  const results = await Promise.all(
    otherEntries.map(async ([sec, coll]) => {
      try {
        const snap = await db.collection(coll).doc(cleaned).get();
        const exists = typeof snap?.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap?.exists);
        if (exists) {
          const data = snap.data() || {};
          const docSector = normalizeCbtSectorCode(data.subSector || data.sector) || sec;
          return docSector;
        }
      } catch {
        // Ignore read failure on foreign collection
      }
      return null;
    })
  );
  const matched = results.find((s): s is CbtSectorCode => Boolean(s && !isSectorCompatible(s, targetSector)));
  if (matched) {
    return {
      found: true,
      sector: matched,
      message: buildCrossSectorPinErrorMessage(matched, targetSector),
    };
  }
  return { found: false };
}
