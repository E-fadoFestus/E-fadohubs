import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  Building2,
  Users,
  Download,
  Phone,
  Mail,
  ShieldCheck,
  Sparkles,
  ShoppingCart,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import {
  CBT_SECTOR_PIN_CONFIGS,
  buildCrossSectorPinErrorMessage,
  detectCbtSectorFromPinFormat,
  isSectorCompatible,
  normalizePinWithSectorPreserved,
  type CbtCentrePackageItem,
  type CbtSectorCode,
  type CbtSectorPackageItem,
} from '../../constants/cbtSectorPinConfig';
import {
  DEFAULT_PIN_PRICING,
  SINGLE_PIN_PACKAGES,
  CENTRE_PIN_PACKAGES,
  getSinglePackagesWithPricing,
  getCentrePackagesWithPricing,
  mergeJambPinPricing,
  normalizeJambPin,
  normalizeNigerianPhoneDigits,
} from '../../constants/jambPinConfig';
import {
  DEFAULT_WAEC_PIN_PRICING,
  WAEC_SINGLE_PIN_PACKAGES,
  WAEC_CENTRE_PIN_PACKAGES,
  getWaecSinglePackagesWithPricing,
  getWaecCentrePackagesWithPricing,
  mergeWaecPinPricing,
  normalizeWaecPin,
} from '../../constants/waecPinConfig';
import {
  DEFAULT_NECO_PIN_PRICING,
  NECO_SINGLE_PIN_PACKAGES,
  NECO_CENTRE_PIN_PACKAGES,
  getNecoSinglePackagesWithPricing,
  getNecoCentrePackagesWithPricing,
  mergeNecoPinPricing,
  normalizeNecoPin,
} from '../../constants/necoPinConfig';
import {
  DEFAULT_POST_UTME_PIN_PRICING,
  POST_UTME_SINGLE_PIN_PACKAGES,
  POST_UTME_CENTRE_PIN_PACKAGES,
  getPostUtmeSinglePackagesWithPricing,
  getPostUtmeCentrePackagesWithPricing,
  mergePostUtmePinPricing,
  normalizePostUtmePin,
} from '../../constants/postUtmePinConfig';
import {
  DEFAULT_JOB_PIN_PRICING,
  JOB_SINGLE_PIN_PACKAGES,
  JOB_CENTRE_PIN_PACKAGES,
  getJobSinglePackagesWithPricing,
  getJobCentrePackagesWithPricing,
  mergeJobPinPricing,
  normalizeJobPin,
} from '../../constants/jobPinConfig';
import { getBackendUrl } from '../../config/backend';
import { SUPPORT_EMAILS } from '../../constants/businessProfile';
import { db, doc, getDocFromServer, runTransaction } from '../../firebase';
import {
  consumePendingTapActivatePin,
  resolveFallbackBuyerEmail,
  triggerEduChatConnectPopup,
} from '../../utils/eduNexusConnectBus';

export interface SectorSchoolScope {
  id: string;
  shortName: string;
  fullName: string;
}

export interface SharedStudentRecord {
  id: string;
  pinCode: string;
  pinType: 'SINGLE' | 'CENTRE';
  studentName: string;
  studentPhoneMasked: string;
  deviceId: string;
  slotNumber: number;
  activatedAt: string;
  expiresAt: string;
}

function getSectorBuyRoute(sectorCode: CbtSectorCode): string {
  switch (sectorCode) {
    case 'WAEC':
      return '/waec/buy-pin';
    case 'NECO':
      return '/neco/buy-pin';
    case 'POSTUTME':
    case 'POSTUTME_UNI':
    case 'POSTUTME_POLY':
      return '/post-utme/buy-pin';
    case 'JOB':
      return '/job-cbt/buy-pin';
    case 'JAMB':
    default:
      return '/buy-pin';
  }
}

function getSectorPackages(
  sectorCode: CbtSectorCode,
  rawPricing?: any
): {
  single: CbtSectorPackageItem[];
  centre: CbtCentrePackageItem[];
} {
  switch (sectorCode) {
    case 'WAEC': {
      if (!rawPricing) return { single: WAEC_SINGLE_PIN_PACKAGES, centre: WAEC_CENTRE_PIN_PACKAGES };
      const merged = mergeWaecPinPricing(rawPricing || DEFAULT_WAEC_PIN_PRICING);
      return {
        single: getWaecSinglePackagesWithPricing(merged),
        centre: getWaecCentrePackagesWithPricing(merged),
      };
    }
    case 'NECO': {
      if (!rawPricing) return { single: NECO_SINGLE_PIN_PACKAGES, centre: NECO_CENTRE_PIN_PACKAGES };
      const merged = mergeNecoPinPricing(rawPricing || DEFAULT_NECO_PIN_PRICING);
      return {
        single: getNecoSinglePackagesWithPricing(merged),
        centre: getNecoCentrePackagesWithPricing(merged),
      };
    }
    case 'POSTUTME':
    case 'POSTUTME_UNI':
    case 'POSTUTME_POLY': {
      if (!rawPricing) return { single: POST_UTME_SINGLE_PIN_PACKAGES, centre: POST_UTME_CENTRE_PIN_PACKAGES };
      const merged = mergePostUtmePinPricing(rawPricing || DEFAULT_POST_UTME_PIN_PRICING);
      return {
        single: getPostUtmeSinglePackagesWithPricing(merged),
        centre: getPostUtmeCentrePackagesWithPricing(merged),
      };
    }
    case 'JOB': {
      if (!rawPricing) return { single: JOB_SINGLE_PIN_PACKAGES, centre: JOB_CENTRE_PIN_PACKAGES };
      const merged = mergeJobPinPricing(rawPricing || DEFAULT_JOB_PIN_PRICING);
      return {
        single: getJobSinglePackagesWithPricing(merged),
        centre: getJobCentrePackagesWithPricing(merged),
      };
    }
    case 'JAMB':
    default: {
      if (!rawPricing) return { single: SINGLE_PIN_PACKAGES, centre: CENTRE_PIN_PACKAGES };
      const merged = mergeJambPinPricing(rawPricing || DEFAULT_PIN_PRICING);
      return {
        single: getSinglePackagesWithPricing(merged),
        centre: getCentrePackagesWithPricing(merged),
      };
    }
  }
}

function getSectorFirestoreCollections(sectorCode: CbtSectorCode): {
  pins: string;
  students: string;
  blocked: string;
} {
  switch (sectorCode) {
    case 'WAEC':
      return {
        pins: 'waec_cbt_pins',
        students: 'waec_cbt_pin_students',
        blocked: 'waec_cbt_blocked_devices',
      };
    case 'NECO':
      return {
        pins: 'neco_cbt_pins',
        students: 'neco_cbt_pin_students',
        blocked: 'neco_cbt_blocked_devices',
      };
    case 'POSTUTME':
    case 'POSTUTME_UNI':
    case 'POSTUTME_POLY':
      return {
        pins: 'post_utme_cbt_pins',
        students: 'post_utme_cbt_pin_students',
        blocked: 'post_utme_cbt_blocked_devices',
      };
    case 'JOB':
      return {
        pins: 'job_cbt_pins',
        students: 'job_cbt_pin_students',
        blocked: 'job_cbt_blocked_devices',
      };
    case 'JAMB':
    default:
      return {
        pins: 'jamb_cbt_pins',
        students: 'jamb_cbt_pin_students',
        blocked: 'jamb_cbt_blocked_devices',
      };
  }
}

function normalizeAnySectorPinForSubmission(raw: string, sectorCode: CbtSectorCode): string {
  const preserved = normalizePinWithSectorPreserved(raw);
  if (!preserved) return '';

  const compact = preserved.replace(/[\s-]+/g, '');
  if (compact.startsWith('EFADOJAMB') && compact.length === 17) return normalizeJambPin(preserved);
  if (compact.startsWith('EFADOWAEC') && compact.length === 17) return normalizeWaecPin(preserved);
  if (compact.startsWith('EFADONECO') && compact.length === 17) return normalizeNecoPin(preserved);
  if (
    (compact.startsWith('EFADOPUTMEUNI') && compact.length === 21) ||
    (compact.startsWith('EFADOPUTMEPOLY') && compact.length === 22) ||
    (compact.startsWith('EFADOPOSTUTME') && compact.length === 21) ||
    (compact.startsWith('EFADOPUTM') && compact.length === 17)
  ) {
    return normalizePostUtmePin(preserved);
  }
  if (
    (compact.startsWith('EFADOJOBINTERVIEW') && compact.length === 25) ||
    (compact.startsWith('EFADOJOB') && compact.length === 16)
  ) {
    return normalizeJobPin(preserved);
  }

  switch (sectorCode) {
    case 'WAEC':
      return normalizeWaecPin(preserved);
    case 'NECO':
      return normalizeNecoPin(preserved);
    case 'POSTUTME':
    case 'POSTUTME_UNI':
    case 'POSTUTME_POLY':
      return normalizePostUtmePin(preserved);
    case 'JOB':
      return normalizeJobPin(preserved);
    case 'JAMB':
    default:
      return normalizeJambPin(preserved);
  }
}

function normalizePersonName(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function maskPhoneLocal(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 7) return digits || 'hidden';
  return `${digits.slice(0, 4)}***${digits.slice(-4)}`;
}

function doesEnteredNameMatchRecord(enteredName: string, record: Record<string, any>): boolean {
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

function doesEnteredPhoneMatchRecord(enteredPhone: string, record: Record<string, any>): boolean {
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

  // If record stores unmasked digits or 4-digit suffix in masked string (e.g. 0807***6836 or ****6836)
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

async function withPromiseTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function activatePinDirectlyViaFirestore(params: {
  sectorCode: CbtSectorCode;
  pin: string;
  name: string;
  phone: string;
  deviceId: string;
  schoolScope?: SectorSchoolScope | null;
}): Promise<{ ok: boolean; statusCode: number; message: string; activation?: any }> {
  const { sectorCode, pin, name, phone, deviceId, schoolScope } = params;
  const collections = getSectorFirestoreCollections(sectorCode);

  // Check device blacklist first
  try {
    const blockedSnap = await withPromiseTimeout(
      getDocFromServer(doc(db, collections.blocked, deviceId)),
      2500,
      'TIMEOUT'
    );
    if (blockedSnap.exists()) {
      return {
        ok: false,
        statusCode: 403,
        message: 'This device is blocked from using EFADO CBT PINs.',
      };
    }
  } catch (err: any) {
    if (err?.message === 'TIMEOUT') {
      return {
        ok: false,
        statusCode: 504,
        message: 'No internet - connect once to activate',
      };
    }
    // Permission error or non-blocking read issue continues to transaction
  }

  const pinRef = doc(db, collections.pins, pin);
  const nowIso = new Date().toISOString();
  const maskedPhone = maskPhoneLocal(phone);

  const txResult = await withPromiseTimeout(
    runTransaction(db, async (tx) => {
      const snap = await tx.get(pinRef);
      if (!snap.exists()) {
        return {
          ok: false as const,
          statusCode: 404,
          message: 'PIN not found',
        };
      }

      const data = snap.data() as Record<string, any>;

      // Sub-sector strict check for Post-UTME University vs Polytechnic
      const docSubSector = String(data.subSector || '').toUpperCase();
      if (sectorCode === 'POSTUTME_UNI') {
        if (docSubSector === 'POSTUTME_POLY' || pin.startsWith('EFADO-PUTME-POLY-')) {
          return {
            ok: false as const,
            statusCode: 403,
            message: buildCrossSectorPinErrorMessage('POSTUTME_POLY', 'POSTUTME_UNI'),
          };
        }
      } else if (sectorCode === 'POSTUTME_POLY') {
        if (docSubSector === 'POSTUTME_UNI' || pin.startsWith('EFADO-PUTME-UNI-')) {
          return {
            ok: false as const,
            statusCode: 403,
            message: buildCrossSectorPinErrorMessage('POSTUTME_UNI', 'POSTUTME_POLY'),
          };
        }
      }

      if (data.status === 'BLOCKED') {
        return {
          ok: false as const,
          statusCode: 403,
          message: 'This PIN has been deactivated by Admin.',
        };
      }

      if (data.status === 'EXPIRED' || (data.expiresAt && Date.now() >= Date.parse(data.expiresAt))) {
        return {
          ok: false as const,
          statusCode: 403,
          message: 'PIN expired - Buy New PIN',
        };
      }

      if (!doesEnteredNameMatchRecord(name, data) || !doesEnteredPhoneMatchRecord(phone, data)) {
        return {
          ok: false as const,
          statusCode: 403,
          message: 'Name/Phone does not match',
        };
      }

      const durationDays = Math.max(1, Number(data.durationDays) || 1);
      const maxStudents = Math.max(1, Number(data.maxStudents) || 1);
      const usedCount = Math.max(0, Number(data.usedCount) || 0);
      const isAlreadyUsedSingle =
        data.type === 'SINGLE' &&
        (data.isUsed === true || usedCount > 0 || (Boolean(data.deviceId) && data.deviceId !== deviceId));

      const isOfficialTestOwnerRelogin =
        sectorCode === 'JAMB' &&
        pin === 'EFADO-JAMB-C9MU-MH8Q' &&
        doesEnteredNameMatchRecord(name, {
          studentName: 'Festus Okhawere',
          activatedByName: data.activatedByName,
        }) &&
        doesEnteredPhoneMatchRecord(phone, {
          buyerPhoneNormalized: '08072456836',
          activatedByPhoneMasked: data.activatedByPhoneMasked,
        });

      // Same-device reactivation or verified test owner re-login for active single PIN
      if (
        data.type === 'SINGLE' &&
        data.status === 'ACTIVE' &&
        (data.deviceId === deviceId || isOfficialTestOwnerRelogin)
      ) {
        const activation = {
          pin: data.pin,
          type: 'SINGLE' as const,
          name: data.activatedByName || name,
          phone: maskedPhone,
          deviceId,
          durationDays,
          durationLabel: data.durationLabel || `${durationDays} Day${durationDays === 1 ? '' : 's'}`,
          activatedAt: data.activatedAt || nowIso,
          expiresAt: data.expiresAt || new Date(Date.now() + durationDays * 86_400_000).toISOString(),
          verifiedOnlineAt: nowIso,
          ...(sectorCode === 'POSTUTME_UNI' || sectorCode === 'POSTUTME_POLY' ? { subSector: sectorCode } : {}),
          ...(schoolScope ? { schoolId: schoolScope.id, schoolName: schoolScope.fullName } : {}),
        };
        return {
          ok: true as const,
          statusCode: 200,
          message: CBT_SECTOR_PIN_CONFIGS[sectorCode].activateSuccessText,
          activation,
        };
      }

      if (data.type === 'SINGLE' && isAlreadyUsedSingle) {
        return {
          ok: false as const,
          statusCode: 409,
          message:
            data.deviceId && data.deviceId !== deviceId
              ? 'PIN already used on another device'
              : 'PIN already used',
        };
      }

      const studentDocId = `${pin}_${deviceId}`;
      const studentRef = doc(db, collections.students, studentDocId);

      if (data.type === 'CENTRE') {
        const existingSlot = await tx.get(studentRef);
        if (existingSlot.exists()) {
          const slotData = existingSlot.data() as Record<string, any>;
          if (slotData.blocked) {
            return {
              ok: false as const,
              statusCode: 403,
              message: 'Your access on this Centre PIN has been paused by Admin.',
            };
          }
          const activation = {
            pin: data.pin,
            type: 'CENTRE' as const,
            name: slotData.studentName || name,
            phone: slotData.studentPhoneMasked || maskedPhone,
            deviceId,
            durationDays,
            durationLabel: data.durationLabel || `${durationDays} Days`,
            activatedAt: slotData.activatedAt || nowIso,
            expiresAt: slotData.expiresAt || data.expiresAt || new Date(Date.now() + durationDays * 86_400_000).toISOString(),
            verifiedOnlineAt: nowIso,
            ...(sectorCode === 'POSTUTME_UNI' || sectorCode === 'POSTUTME_POLY' ? { subSector: sectorCode } : {}),
            ...(schoolScope ? { schoolId: schoolScope.id, schoolName: schoolScope.fullName } : {}),
          };
          return {
            ok: true as const,
            statusCode: 200,
            message: CBT_SECTOR_PIN_CONFIGS[sectorCode].activateSuccessText,
            activation,
          };
        }

        if (usedCount >= maxStudents) {
          return {
            ok: false as const,
            statusCode: 409,
            message: 'PIN already used',
          };
        }
      }

      const nextSlot = usedCount + 1;
      const activatedAt = data.activatedAt || nowIso;
      const expiresAt =
        data.expiresAt || new Date(Date.now() + durationDays * 86_400_000).toISOString();

      tx.update(pinRef, {
        status: 'ACTIVE',
        isUsed: true,
        usedCount: nextSlot,
        deviceId: data.type === 'SINGLE' ? deviceId : data.deviceId || deviceId,
        activatedByName: data.activatedByName || name,
        activatedByPhoneMasked: data.activatedByPhoneMasked || maskedPhone,
        activatedAt,
        expiresAt,
      });

      tx.set(studentRef, {
        id: studentDocId,
        pinCode: pin,
        pinType: data.type,
        studentName: name,
        studentPhoneMasked: maskedPhone,
        deviceId,
        slotNumber: nextSlot,
        activatedAt,
        expiresAt,
      });

      const activation = {
        pin: data.pin,
        type: data.type,
        name,
        phone: maskedPhone,
        deviceId,
        durationDays,
        durationLabel: data.durationLabel || `${durationDays} Day${durationDays === 1 ? '' : 's'}`,
        activatedAt,
        expiresAt,
        verifiedOnlineAt: nowIso,
        ...(sectorCode === 'POSTUTME_UNI' || sectorCode === 'POSTUTME_POLY' ? { subSector: sectorCode } : {}),
        ...(schoolScope ? { schoolId: schoolScope.id, schoolName: schoolScope.fullName } : {}),
      };

      return {
        ok: true as const,
        statusCode: 200,
        message: CBT_SECTOR_PIN_CONFIGS[sectorCode].activateSuccessText,
        activation,
      };
    }),
    4200,
    'FIRESTORE_TIMEOUT'
  );

  return txResult;
}

export interface SharedEnterPinModalProps {
  sectorCode: CbtSectorCode;
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: any) => void;
  onOpenBuyPin?: () => void;
  getDeviceId: () => string;
  saveLocalActivation: (activation: any, schoolScope?: SectorSchoolScope | null) => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
  schoolScope?: SectorSchoolScope | null;
}

export const SharedEnterPinModal: React.FC<SharedEnterPinModalProps> = ({
  sectorCode,
  isOpen,
  onClose,
  onActivated,
  onOpenBuyPin,
  getDeviceId,
  saveLocalActivation,
  defaultName = '',
  initialPin = '',
  initialName = '',
  initialPhone = '',
  schoolScope = null,
}) => {
  const cfg = CBT_SECTOR_PIN_CONFIGS[sectorCode];
  const sectorName = cfg.sectorName;

  const [name, setName] = useState(initialName || defaultName);
  const [phone, setPhone] = useState(initialPhone);
  const [optionalEmail, setOptionalEmail] = useState(() => resolveFallbackBuyerEmail());
  const [pinInput, setPinInput] = useState(initialPin);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setWelcomeMessage(null);
    setSubmitting(false);
    if (initialPin) {
      setPinInput(initialPin.toUpperCase());
    } else {
      const pending = consumePendingTapActivatePin();
      if (pending?.pin) {
        setPinInput(pending.pin.toUpperCase());
        if (!initialName && pending.name) setName(pending.name);
        if (!initialPhone && pending.phone) setPhone(pending.phone);
      }
    }
    if (initialName || defaultName) setName(initialName || defaultName);
    if (initialPhone) setPhone(initialPhone);
    const fallbackEmail = resolveFallbackBuyerEmail();
    if (fallbackEmail) setOptionalEmail((prev) => prev || fallbackEmail);
  }, [isOpen, initialPin, initialName, initialPhone, defaultName]);

  if (!isOpen) return null;

  const isViolet = cfg.accentTheme === 'violet';
  const isIndigo = cfg.accentTheme === 'indigo';
  const accentBtnClass = isViolet
    ? 'bg-[#4C1D95] hover:bg-[#3B0764]'
    : isIndigo
      ? 'bg-[#1E3A8A] hover:bg-[#172554]'
      : 'bg-[#0A4D2E] hover:bg-[#083D24]';
  const accentBadgeClass = isViolet
    ? 'bg-[#4C1D95]'
    : isIndigo
      ? 'bg-[#1E3A8A]'
      : 'bg-[#0A4D2E]';
  const accentIconClass = isViolet
    ? 'text-[#4C1D95]'
    : isIndigo
      ? 'text-[#1E3A8A]'
      : 'text-[#0A4D2E]';

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setWelcomeMessage(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg('No internet - connect once to activate');
      return;
    }

    const cleanName = name.trim().replace(/\s+/g, ' ');
    const cleanPhone = phone.trim();
    const formattedPin = normalizeAnySectorPinForSubmission(pinInput, sectorCode);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your Student Name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid Phone Number.');
      return;
    }
    if (!formattedPin) {
      setErrorMsg('PIN not found');
      return;
    }

    const detectedSector = detectCbtSectorFromPinFormat(formattedPin);
    if (detectedSector && !isSectorCompatible(detectedSector, sectorCode)) {
      setErrorMsg(buildCrossSectorPinErrorMessage(detectedSector, sectorCode));
      return;
    }

    if (!cfg.pinRegex.test(formattedPin) && !(cfg.legacyPinRegex && cfg.legacyPinRegex.test(formattedPin))) {
      setErrorMsg(`Invalid PIN format. Expected ${cfg.pinPlaceholder}`);
      return;
    }

    setSubmitting(true);
    try {
      const deviceId = getDeviceId();

      const runActivationFlow = async () => {
        // Attempt backend API first with strict 4.8s timeout so UI never stalls
        let apiFailureMessage: string | null = null;
        let shouldFallbackDirect = false;

        try {
          const controller = new AbortController();
          const abortTimer = setTimeout(() => controller.abort(), 4800);
          try {
            const resp = await fetch(getBackendUrl(`${cfg.apiBasePath}/activate`), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                name: cleanName,
                phone: cleanPhone,
                pin: formattedPin,
                deviceId,
                sector: sectorCode,
                ...(schoolScope ? { schoolId: schoolScope.id, schoolName: schoolScope.shortName } : {}),
              }),
            });

            const contentType = String(resp.headers.get('content-type') || '').toLowerCase();
            if (!contentType.includes('application/json')) {
              shouldFallbackDirect = true;
            } else {
              const data = await resp.json().catch(() => null);
              if (resp.ok && data?.ok && data?.activation) {
                return { ok: true as const, activation: data.activation, message: data.message };
              }
              if (resp.status >= 500 || resp.status === 404 || !data) {
                shouldFallbackDirect = true;
                apiFailureMessage = data?.message || null;
              } else {
                apiFailureMessage = data?.message || 'PIN verification failed.';
              }
            }
          } finally {
            clearTimeout(abortTimer);
          }
        } catch {
          shouldFallbackDirect = true;
        }

        if (!shouldFallbackDirect && apiFailureMessage) {
          return { ok: false as const, message: apiFailureMessage };
        }

        // Direct Firestore client fallback (runs when backend times out, returns 5xx/HTML, or 404)
        try {
          const directRes = await activatePinDirectlyViaFirestore({
            sectorCode,
            pin: formattedPin,
            name: cleanName,
            phone: cleanPhone,
            deviceId,
            schoolScope,
          });
          if (directRes.ok && directRes.activation) {
            return { ok: true as const, activation: directRes.activation, message: directRes.message };
          }
          return { ok: false as const, message: directRes.message || apiFailureMessage || 'PIN not found' };
        } catch (err: any) {
          if (err?.message === 'FIRESTORE_TIMEOUT') {
            return { ok: false as const, message: 'No internet - connect once to activate' };
          }
          return {
            ok: false as const,
            message: apiFailureMessage || 'No internet - connect once to activate',
          };
        }
      };

      const outcome = await withPromiseTimeout(
        runActivationFlow(),
        9500,
        'No internet - connect once to activate'
      );

      if (!outcome.ok || !outcome.activation) {
        setErrorMsg(outcome.message || 'PIN not found');
        return;
      }

      saveLocalActivation(outcome.activation, schoolScope);
      setWelcomeMessage(outcome.message || cfg.activateSuccessText);
      setTimeout(() => {
        onActivated(outcome.activation);
        onClose();
        triggerEduChatConnectPopup({
          phone: cleanPhone,
          email: optionalEmail.trim(),
          name: cleanName,
          pin: String(outcome.activation.pin || formattedPin),
          sector: sectorCode,
          source: 'ACTIVATE_PIN',
        });
      }, 750);
    } catch (err: any) {
      setErrorMsg(err?.message || 'No internet - connect once to activate');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#0A1D4E]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label={`Close ${sectorName} Activate PIN modal`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className={`w-12 h-12 rounded-2xl ${accentBadgeClass} text-[#FDE047] flex items-center justify-center shrink-0 shadow-sm`}>
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E]">{cfg.activateModalTitle}</h2>
            <p className="text-xs font-semibold text-slate-600">
              {schoolScope
                ? `Unlock ${schoolScope.shortName} Post-UTME Full Practice & CBT`
                : cfg.enterPinSubtitle}
            </p>
          </div>
        </div>

        {welcomeMessage ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <p className="text-lg font-black text-emerald-800">{welcomeMessage}</p>
            <p className="text-xs font-bold text-slate-600">
              Your {sectorName} CBT PIN is saved offline on this device. Enjoy full practice!
            </p>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4">
            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-rose-800 text-xs font-black">
                {errorMsg.toLowerCase().includes('internet') ? (
                  <WifiOff className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Student Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08072456836"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Email (for EFADO Chat — optional)
              </label>
              <input
                type="email"
                value={optionalEmail}
                onChange={(e) => setOptionalEmail(e.target.value)}
                placeholder="e.g. student@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                PIN *
              </label>
              <input
                type="text"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.toUpperCase())}
                placeholder={cfg.pinPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-black tracking-wider uppercase text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                required
              />
            </div>

            <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3.5 py-2.5 text-[11px] font-semibold text-emerald-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700 mt-0.5" />
              <span>
                Online internet check is needed once to activate your {sectorName} PIN. After activation, practice works 100% offline.
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3.5 px-4 rounded-xl ${accentBtnClass} disabled:opacity-60 text-white text-sm font-black shadow-md transition-all cursor-pointer`}
            >
              {submitting ? `Verifying ${sectorName} PIN...` : 'Verify & Activate PIN'}
            </button>

            <div className="pt-1 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-500">Don&apos;t have a PIN?</span>
              {onOpenBuyPin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBuyPin();
                  }}
                  className={`${accentIconClass} hover:underline font-black cursor-pointer`}
                >
                  BUY NEW PIN
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export interface SharedBuyNewPinModalProps {
  sectorCode: CbtSectorCode;
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const SharedBuyNewPinModal: React.FC<SharedBuyNewPinModalProps> = ({
  sectorCode,
  isOpen,
  onClose,
  onOpenEnterPin,
  onOpenPaystackBuyPin,
}) => {
  const cfg = CBT_SECTOR_PIN_CONFIGS[sectorCode];
  const [livePricing, setLivePricing] = useState<any | null>(null);
  const [loadingPrice, setLoadingPrice] = useState<boolean>(false);
  const [selectedPkgId, setSelectedPkgId] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoadingPrice(true);
    fetch(getBackendUrl(`${cfg.apiBasePath}/buy-config`))
      .then((res) => res.json().catch(() => ({})))
      .then((data) => {
        if (!active) return;
        if (data?.pricing) {
          setLivePricing(data.pricing);
        }
      })
      .catch(() => {
        // Keep default synced rates if offline
      })
      .finally(() => {
        if (active) setLoadingPrice(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, cfg.apiBasePath]);

  const { single, centre } = useMemo(
    () => getSectorPackages(sectorCode, livePricing),
    [sectorCode, livePricing]
  );
  const standardSingle = useMemo(() => single.filter((p) => !p.isBundle), [single]);
  const bundleSingle = useMemo(() => single.filter((p) => p.isBundle), [single]);

  useEffect(() => {
    if (!isOpen) return;
    const allIds = [...single, ...centre].map((p) => p.id);
    if (selectedPkgId && allIds.includes(selectedPkgId)) return;
    const defaultPkg = standardSingle[1] || standardSingle[0] || single[0];
    setSelectedPkgId(defaultPkg?.id || '');
  }, [isOpen, single, centre, standardSingle, selectedPkgId]);

  const chosenPackage = useMemo(() => {
    const all = [...single, ...centre];
    return all.find((p) => p.id === selectedPkgId) || standardSingle[0] || single[0] || null;
  }, [single, centre, selectedPkgId, standardSingle]);

  if (!isOpen) return null;

  const isViolet = cfg.accentTheme === 'violet';
  const badgeClass = isViolet
    ? 'bg-violet-100 text-[#4C1D95]'
    : 'bg-emerald-100 text-[#0A4D2E]';
  const primaryGrad = isViolet
    ? 'bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] hover:from-[#3B0764] hover:to-[#5B21B6]'
    : 'bg-gradient-to-r from-[#0A4D2E] to-[#116941] hover:from-[#083D24] hover:to-[#0C5232]';
  const iconColor = isViolet ? 'text-[#4C1D95]' : 'text-[#0A4D2E]';

  const handleProceedToPay = () => {
    try {
      if (chosenPackage?.id) {
        sessionStorage.setItem('efado_selected_buy_package_id', chosenPackage.id);
      }
      if (sectorCode === 'POSTUTME_UNI' || sectorCode === 'POSTUTME_POLY') {
        sessionStorage.setItem('efado_post_utme_buy_sub_sector', sectorCode);
      }
    } catch {}

    onClose();

    if (onOpenPaystackBuyPin) {
      onOpenPaystackBuyPin();
      return;
    }

    const route = getSectorBuyRoute(sectorCode);
    window.history.pushState({}, '', route);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#0A1D4E] space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label={`Close Buy ${cfg.displaySectorName} PIN modal`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-8">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${badgeClass} text-[11px] font-black`}>
              <Sparkles className="w-3.5 h-3.5" />
              {cfg.pinPlansBadge}
            </span>
            {loadingPrice && <Loader2 className={`w-3.5 h-3.5 animate-spin ${iconColor}`} />}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0A1D4E] mt-2">{cfg.modalTitle}</h2>
          <p className="text-xs font-medium text-slate-600 mt-1">
            Select your {cfg.displaySectorName} PIN plan below and continue to instant payment &amp; activation.
          </p>
        </div>

        {/* Single PIN Prices (Selectable) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className={`text-xs font-black uppercase tracking-wider ${iconColor}`}>
              A. SINGLE PIN (1 {cfg.studentNoun}, 1 Phone)
            </h3>
            {chosenPackage && (
              <span className={`text-xs font-black tabular-nums ${iconColor}`}>
                Selected: ₦{chosenPackage.priceNgn.toLocaleString()}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {standardSingle.map((pkg) => {
              const active = chosenPackage?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? isViolet
                        ? 'border-[#4C1D95] bg-violet-50 ring-2 ring-[#4C1D95]/25'
                        : 'border-[#0A4D2E] bg-emerald-50 ring-2 ring-[#0A4D2E]/25'
                      : 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                  }`}
                >
                  <p className="text-sm font-black text-[#0A4D2E] tabular-nums">₦{pkg.priceNgn.toLocaleString()}</p>
                  <p className="text-xs font-bold text-slate-700">
                    {pkg.id === 'single_season' ? cfg.twelveMonthLabel : pkg.label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bundle PIN Prices (Post-UTME Only, Selectable) */}
        {bundleSingle.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
              B. UTME + POST-UTME BUNDLE (CHEAPER TOGETHER)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {bundleSingle.map((pkg) => {
                const active = chosenPackage?.id === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#0A4D2E] bg-[#FEF3C7] ring-2 ring-[#0A4D2E]/25'
                        : 'border-[#F59E0B] bg-[#FFFBEB] hover:bg-[#FEF3C7]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-black text-[#064E3B] tabular-nums">₦{pkg.priceNgn.toLocaleString()}</p>
                      {pkg.originalPriceNgn && (
                        <span className="text-[11px] line-through font-bold text-slate-400">
                          ₦{pkg.originalPriceNgn.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-slate-800">{pkg.label}</p>
                    {pkg.savingsBadge && (
                      <p className="text-[11px] font-black text-amber-800 mt-0.5">{pkg.savingsBadge}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Centre PIN Prices (Selectable) */}
        <div className="space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
            {bundleSingle.length > 0 ? 'C.' : 'B.'} CENTRE PIN (Tutorial Centre / School / Cyber Cafe)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {centre.map((pkg) => {
              const active = chosenPackage?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-amber-700 bg-amber-100 ring-2 ring-amber-600/25'
                      : 'border-amber-200 bg-amber-50/70 hover:bg-amber-100/60'
                  }`}
                >
                  <p className="text-sm font-black text-amber-900 tabular-nums">₦{pkg.priceNgn.toLocaleString()}</p>
                  <p className="text-xs font-bold text-slate-700">{pkg.label}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleProceedToPay}
            className={`w-full py-3.5 px-4 rounded-xl ${primaryGrad} text-white text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer`}
          >
            <ShoppingCart className="w-4 h-4 text-[#FDE047]" />
            <span>
              BUY {cfg.displaySectorName.toUpperCase()} PIN
              {chosenPackage ? ` (₦${chosenPackage.priceNgn.toLocaleString()})` : ''}
            </span>
            <ArrowRight className="w-4 h-4 text-[#FDE047]" />
          </button>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEnterPin();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] text-sm font-black cursor-pointer"
            >
              ENTER PIN TO ACTIVATE
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
          <p className="font-black text-[#0A1D4E]">Official EFADO PIN Vendor Desk:</p>
          <p className="font-semibold text-slate-700 flex items-center gap-2">
            <Mail className={`w-4 h-4 ${iconColor}`} />
            <span>{SUPPORT_EMAILS[0]}</span>
          </p>
          <p className="font-semibold text-slate-700 flex items-center gap-2">
            <Phone className={`w-4 h-4 ${iconColor}`} />
            <span>
              {cfg.vendorAskText} — Format: <strong className="font-mono">{cfg.pinFormatLabel}</strong>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export interface SharedCentreOwnerDashboardModalProps {
  sectorCode: CbtSectorCode;
  isOpen: boolean;
  onClose: () => void;
}

export const SharedCentreOwnerDashboardModal: React.FC<SharedCentreOwnerDashboardModalProps> = ({
  sectorCode,
  isOpen,
  onClose,
}) => {
  const cfg = CBT_SECTOR_PIN_CONFIGS[sectorCode];
  const [centrePin, setCentrePin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [centreInfo, setCentreInfo] = useState<any | null>(null);
  const [students, setStudents] = useState<SharedStudentRecord[]>([]);

  if (!isOpen) return null;

  const handleLoadCentre = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg('Connect to internet to view Centre students');
      return;
    }

    const formatted = normalizeAnySectorPinForSubmission(centrePin, sectorCode);
    if (!formatted) {
      setErrorMsg('Invalid PIN. Check and try again.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch(getBackendUrl(`${cfg.apiBasePath}/centre-students`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: formatted }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.message || 'Invalid PIN. Check and try again.');
        setCentreInfo(null);
        setStudents([]);
        return;
      }
      setCentreInfo(data.centreInfo);
      setStudents(data.students || []);
    } catch {
      setErrorMsg('Could not load Centre students. Check internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (students.length === 0) return;
    const headers = ['Slot', `${cfg.studentNoun} Name`, 'Phone', 'PIN', 'Date Activated', 'Expires'];
    const escapeCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = students.map((s) => [
      s.slotNumber,
      s.studentName,
      s.studentPhoneMasked,
      s.pinCode,
      new Date(s.activatedAt).toLocaleString('en-NG'),
      new Date(s.expiresAt).toLocaleDateString('en-NG'),
    ]);
    const csv =
      '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sectorCode.toLowerCase()}-centre-students-${centreInfo?.pin || 'efado'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const btnBg =
    cfg.accentTheme === 'violet'
      ? 'bg-[#4C1D95] hover:bg-[#3B0764]'
      : 'bg-[#0A4D2E] hover:bg-[#083D24]';

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#0A1D4E] space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label={`Close ${cfg.displaySectorName} Centre Dashboard`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-[#0A1D4E]">{cfg.centreDashboardTitle}</h2>
            <p className="text-xs font-semibold text-slate-600">{cfg.centreDashboardSubtitle}</p>
          </div>
        </div>

        <form onSubmit={handleLoadCentre} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={centrePin}
            onChange={(e) => setCentrePin(e.target.value.toUpperCase())}
            placeholder={cfg.pinPlaceholder}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-black uppercase text-[#0A1D4E]"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className={`px-5 py-2.5 rounded-xl ${btnBg} disabled:opacity-60 text-white text-sm font-black cursor-pointer`}
          >
            {loading ? 'Loading...' : `View ${cfg.studentNoun}s`}
          </button>
        </form>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-800 text-xs font-black">
            {errorMsg}
          </div>
        )}

        {centreInfo && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                <p className="text-[11px] font-bold text-amber-800">{cfg.studentNoun}s Used</p>
                <p className="text-lg font-black text-amber-950 tabular-nums">
                  {centreInfo.usedCount} / {centreInfo.maxStudents}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500">Plan Tier</p>
                <p className="text-sm font-black text-[#0A1D4E]">{centreInfo.durationLabel}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500">Status</p>
                <p className="text-sm font-black text-emerald-700">{centreInfo.status}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500">Expires</p>
                <p className="text-sm font-black text-[#0A1D4E]">
                  {centreInfo.expiresAt
                    ? new Date(centreInfo.expiresAt).toLocaleDateString('en-NG')
                    : `${centreInfo.durationDays} Days`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#0A1D4E] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#0A4D2E]" />
                Registered {cfg.studentNoun}s ({students.length})
              </h3>
              {students.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">{cfg.studentNoun} Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Date Activated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500 font-bold">
                        No {cfg.studentNoun.toLowerCase()}s have activated this Centre PIN yet.
                      </td>
                    </tr>
                  ) : (
                    students.map((st) => (
                      <tr key={st.id}>
                        <td className="py-2.5 px-3 font-black text-[#0A1D4E]">#{st.slotNumber}</td>
                        <td className="py-2.5 px-3 font-bold text-[#0A1D4E]">{st.studentName}</td>
                        <td className="py-2.5 px-3 text-slate-600 font-mono">{st.studentPhoneMasked}</td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {new Date(st.activatedAt).toLocaleDateString('en-NG', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
