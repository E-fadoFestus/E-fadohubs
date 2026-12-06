import {
  buildCrossSectorPinErrorMessage,
  detectCbtSectorFromPinFormat,
  normalizeCbtSectorCode,
  type CbtSectorCode,
} from '../constants/cbtSectorPinConfig.js';
import type { ExamPaymentType } from '../constants/paymentVoucherConfig.js';

export const SECTOR_PIN_COLLECTIONS: Record<CbtSectorCode, string> = {
  JAMB: 'jamb_cbt_pins',
  WAEC: 'waec_cbt_pins',
  NECO: 'neco_cbt_pins',
  POSTUTME: 'post_utme_cbt_pins',
  JOB: 'job_cbt_pins',
};

export function normalizeGenericPinInput(raw: unknown): string {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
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
  if (detected && detected !== targetSector) {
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
  pinData: { sector?: unknown; pin?: unknown; pinCode?: unknown } | null | undefined,
  targetSector: CbtSectorCode
): { ok: boolean; statusCode?: number; message?: string } {
  if (!pinData) return { ok: true };
  if (pinData.sector !== undefined && pinData.sector !== null && String(pinData.sector).trim() !== '') {
    const recSector = normalizeCbtSectorCode(pinData.sector);
    if (recSector && recSector !== targetSector) {
      return {
        ok: false,
        statusCode: 403,
        message: buildCrossSectorPinErrorMessage(recSector, targetSector),
      };
    }
  }
  const codeCandidate = String(pinData.pinCode || pinData.pin || '').trim();
  if (codeCandidate) {
    const detected = detectCbtSectorFromPinFormat(codeCandidate);
    if (detected && detected !== targetSector) {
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
  const otherEntries = (Object.entries(SECTOR_PIN_COLLECTIONS) as Array<[CbtSectorCode, string]>).filter(
    ([sec]) => sec !== targetSector
  );
  const results = await Promise.all(
    otherEntries.map(async ([sec, coll]) => {
      try {
        const snap = await db.collection(coll).doc(cleaned).get();
        const exists = typeof snap?.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap?.exists);
        if (exists) {
          const data = snap.data() || {};
          const docSector = normalizeCbtSectorCode(data.sector) || sec;
          return docSector;
        }
      } catch {
        // Ignore read failure on foreign collection
      }
      return null;
    })
  );
  const matched = results.find((s): s is CbtSectorCode => Boolean(s && s !== targetSector));
  if (matched) {
    return {
      found: true,
      sector: matched,
      message: buildCrossSectorPinErrorMessage(matched, targetSector),
    };
  }
  return { found: false };
}
