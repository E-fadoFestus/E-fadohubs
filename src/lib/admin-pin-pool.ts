import crypto from 'crypto';

export type CanonicalPoolSector =
  | 'JAMB'
  | 'WAEC'
  | 'NECO'
  | 'POSTUTME'
  | 'POSTUTME_UNI'
  | 'POSTUTME_POLY'
  | 'JOB';

export interface AdminPoolSearchParams {
  pinsCollection: string;
  pinType: 'SINGLE' | 'CENTRE';
  priceNgn: number;
  durationDays: number;
  maxStudents: number;
  subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY' | null;
  schoolId?: string | null;
}

export interface PinAllocationSpec extends AdminPoolSearchParams {
  pinPrefix: string;
  alphabet: string;
  durationLabel: string;
  sectorCanonical: CanonicalPoolSector;
  examField?: 'JAMB' | 'WAEC' | 'NECO' | 'POST_UTME' | 'JOB';
  schoolName?: string | null;
  soldSource: 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD' | 'BANK_TRANSFER' | 'VOUCHER';
  paymentMethod: string;
  orderReference: string | null;
  paystackReference: string | null;
  flutterwaveReference: string | null;
  userId: string | null;
  buyerName: string;
  buyerPhoneMasked: string;
  buyerPhoneNormalized: string | null;
  buyerEmail: string;
  nowIso?: string;
}

function docExists(snap: any): boolean {
  if (!snap) return false;
  return typeof snap.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap.exists);
}

export function generateSectorPinCodeFromPool(prefix: string, alphabet: string): string {
  const bytes = crypto.randomBytes(8);
  let s1 = '';
  let s2 = '';
  for (let i = 0; i < 4; i++) {
    s1 += alphabet[bytes[i] % alphabet.length];
    s2 += alphabet[bytes[i + 4] % alphabet.length];
  }
  return `${prefix}-${s1}-${s2}`;
}

export function matchesPinSubSectorPool(
  docData: any,
  pinId: string,
  subSector?: 'POSTUTME_UNI' | 'POSTUTME_POLY' | null
): boolean {
  if (!subSector) return true;
  const upperPin = String(docData?.pin || docData?.pinCode || pinId || '').toUpperCase();
  const docSub = String(docData?.subSector || '').toUpperCase();
  const docSec = String(docData?.sector || '').toUpperCase();

  if (subSector === 'POSTUTME_POLY') {
    if (docSub === 'POSTUTME_POLY' || docSec === 'POSTUTME_POLY') return true;
    if (upperPin.startsWith('EFADO-PUTME-POLY-')) return true;
    return false;
  }

  // POSTUTME_UNI
  if (docSub === 'POSTUTME_POLY' || docSec === 'POSTUTME_POLY' || upperPin.startsWith('EFADO-PUTME-POLY-')) {
    return false;
  }
  if (docSub === 'POSTUTME_UNI' || docSec === 'POSTUTME_UNI' || upperPin.startsWith('EFADO-PUTME-UNI-')) {
    return true;
  }
  // Legacy unscoped Post-UTME Admin PINs only match UNI if explicitly tagged POSTUTME
  return docSec === 'POSTUTME' && upperPin.startsWith('EFADO-POSTUTME-');
}

export function isClaimableAdminPoolPin(
  data: any,
  pinId: string,
  params: AdminPoolSearchParams
): boolean {
  if (!data || typeof data !== 'object') return false;

  const status = String(data.status || '').toUpperCase();
  if (status === 'SOLD' || status === 'BLOCKED' || status === 'EXPIRED') return false;
  if (status !== 'ACTIVE' && status !== 'UNUSED') return false;
  if (data.isUsed === true || data.isSold === true) return false;
  if (Number(data.usedCount || 0) > 0) return false;
  if (data.deviceId) return false;

  // Must be unsold Admin stock (not assigned to a cash vendor or already sold to another buyer)
  const isAdminOrigin =
    data.source === 'ADMIN' ||
    data.paymentStatus === 'ADMIN_BATCH' ||
    status === 'UNUSED';
  if (!isAdminOrigin) return false;
  if (data.paymentStatus === 'PAID') return false;
  if (data.vendorId || data.vendorName) return false;
  if (data.orderReference || data.paystackReference || data.flutterwaveReference) return false;
  if (data.buyerPhoneNormalized || data.studentName || data.buyerName) return false;

  // Match exact PIN package configuration (type, price, duration, slots, school, subSector)
  if (String(data.type || 'SINGLE').toUpperCase() !== params.pinType) return false;
  if (Math.round(Number(data.priceNgn || 0)) !== Math.round(Number(params.priceNgn || 0))) {
    return false;
  }
  if (Number(data.durationDays || 0) !== Number(params.durationDays || 0)) return false;
  if (Number(data.maxStudents || 1) !== Number(params.maxStudents || 1)) return false;

  const targetSchoolId = String(params.schoolId || '').trim().toLowerCase();
  const docSchoolId = String(data.schoolId || '').trim().toLowerCase();
  if (targetSchoolId) {
    if (docSchoolId && docSchoolId !== targetSchoolId) return false;
  } else if (docSchoolId) {
    return false;
  }

  if (!matchesPinSubSectorPool(data, pinId, params.subSector)) return false;

  return true;
}

/**
 * Fetches candidate unclaimed Admin-generated PIN document IDs before starting
 * a Firestore transaction so reads inside runTransaction stay fast and index-safe.
 */
export async function findAdminPoolCandidateIds(
  db: any,
  params: AdminPoolSearchParams
): Promise<string[]> {
  try {
    const snap = await db
      .collection(params.pinsCollection)
      .where('isUsed', '==', false)
      .limit(80)
      .get();

    const candidates: Array<{ id: string; createdAt: string }> = [];
    for (const docItem of snap?.docs || []) {
      const data = typeof docItem.data === 'function' ? docItem.data() : docItem.data;
      const pinId = String(docItem.id || data?.pin || '');
      if (!pinId) continue;
      if (isClaimableAdminPoolPin(data, pinId, params)) {
        candidates.push({
          id: pinId,
          createdAt: String(data?.createdAt || ''),
        });
      }
    }

    // Oldest generated Admin batch PIN first (FIFO)
    candidates.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return candidates.slice(0, 6).map((c) => c.id);
  } catch (err) {
    console.warn('[Admin PIN Pool Lookup Notice]', err);
    return [];
  }
}

export interface PinAllocationResult {
  pin: string;
  claimedFromAdminPool: boolean;
  pinDoc: Record<string, any>;
}

/**
 * Performs strictly READ-ONLY transactional lookup against candidate Admin pool PINs
 * or generates a brand-new collision-free PIN code, returning the exact PinAllocationResult
 * to be written after all tx.get() reads in the caller's transaction have completed.
 */
export async function allocateSectorPinInTx(
  tx: any,
  db: any,
  candidateIds: string[],
  spec: PinAllocationSpec
): Promise<PinAllocationResult> {
  const nowIso = spec.nowIso || new Date().toISOString();
  const storedSector =
    spec.sectorCanonical === 'POSTUTME_UNI' || spec.sectorCanonical === 'POSTUTME_POLY'
      ? 'POSTUTME'
      : spec.sectorCanonical;
  const resolvedSubSector =
    spec.subSector ||
    (spec.sectorCanonical === 'POSTUTME_POLY'
      ? 'POSTUTME_POLY'
      : spec.sectorCanonical === 'POSTUTME_UNI'
        ? 'POSTUTME_UNI'
        : undefined);

  for (const candId of candidateIds) {
    const candRef = db.collection(spec.pinsCollection).doc(candId);
    const candSnap = await tx.get(candRef);
    if (!docExists(candSnap)) continue;
    const candData = candSnap.data();
    if (!isClaimableAdminPoolPin(candData, candId, spec)) continue;

    const updatedDoc: Record<string, any> = {
      ...candData,
      pin: candId,
      pinCode: candId,
      sector: storedSector,
      ...(spec.examField ? { exam: spec.examField } : {}),
      ...(resolvedSubSector ? { subSector: resolvedSubSector } : {}),
      isUsed: false,
      usedCount: 0,
      status: 'SOLD',
      isSold: true,
      soldAt: nowIso,
      soldSource: spec.soldSource,
      originSource: candData.source || 'ADMIN',
      source: spec.soldSource,
      paymentStatus: 'PAID',
      paymentMethod: spec.paymentMethod,
      orderReference: spec.orderReference,
      paystackReference: spec.paystackReference,
      flutterwaveReference: spec.flutterwaveReference,
      userId: spec.userId,
      buyerName: spec.buyerName,
      buyerPhoneMasked: spec.buyerPhoneMasked,
      buyerPhoneNormalized: spec.buyerPhoneNormalized,
      buyerEmail: spec.buyerEmail,
      updatedAt: nowIso,
      ...(spec.schoolId
        ? {
            schoolId: spec.schoolId,
            schoolName: spec.schoolName || spec.schoolId.toUpperCase(),
          }
        : {}),
    };

    return {
      pin: candId,
      claimedFromAdminPool: true,
      pinDoc: updatedDoc,
    };
  }

  // No matching Admin batch PIN left in pool — mint a new sector-locked PIN marked SOLD
  let generatedPin = '';
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = generateSectorPinCodeFromPool(spec.pinPrefix, spec.alphabet);
    const snap = await tx.get(db.collection(spec.pinsCollection).doc(candidate));
    if (!docExists(snap)) {
      generatedPin = candidate;
      break;
    }
  }
  if (!generatedPin) {
    throw new Error(`Could not allocate unique PIN code for ${spec.sectorCanonical}.`);
  }

  const mintedDoc: Record<string, any> = {
    pin: generatedPin,
    pinCode: generatedPin,
    sector: storedSector,
    ...(spec.examField ? { exam: spec.examField } : {}),
    ...(resolvedSubSector ? { subSector: resolvedSubSector } : {}),
    isUsed: false,
    type: spec.pinType,
    priceNgn: spec.priceNgn,
    durationDays: spec.durationDays,
    durationLabel: spec.durationLabel,
    maxStudents: spec.maxStudents,
    usedCount: 0,
    status: 'SOLD',
    isSold: true,
    soldAt: nowIso,
    soldSource: spec.soldSource,
    deviceId: null,
    activatedByName: null,
    activatedByPhoneMasked: null,
    activatedAt: null,
    expiresAt: null,
    createdAt: nowIso,
    createdByEmail: spec.buyerEmail || `${spec.soldSource.toLowerCase()}@e-fado.com`,
    source: spec.soldSource,
    paymentStatus: 'PAID',
    paymentMethod: spec.paymentMethod,
    orderReference: spec.orderReference,
    paystackReference: spec.paystackReference,
    flutterwaveReference: spec.flutterwaveReference,
    userId: spec.userId,
    buyerName: spec.buyerName,
    buyerPhoneMasked: spec.buyerPhoneMasked,
    buyerPhoneNormalized: spec.buyerPhoneNormalized,
    buyerEmail: spec.buyerEmail,
    ...(spec.schoolId
      ? {
          schoolId: spec.schoolId,
          schoolName: spec.schoolName || spec.schoolId.toUpperCase(),
        }
      : {}),
  };

  return {
    pin: generatedPin,
    claimedFromAdminPool: false,
    pinDoc: mintedDoc,
  };
}
