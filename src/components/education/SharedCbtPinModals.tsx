import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import {
  CBT_SECTOR_PIN_CONFIGS,
  type CbtCentrePackageItem,
  type CbtSectorCode,
  type CbtSectorPackageItem,
} from '../../constants/cbtSectorPinConfig';
import { SINGLE_PIN_PACKAGES, CENTRE_PIN_PACKAGES, normalizeJambPin } from '../../constants/jambPinConfig';
import { WAEC_SINGLE_PIN_PACKAGES, WAEC_CENTRE_PIN_PACKAGES, normalizeWaecPin } from '../../constants/waecPinConfig';
import { NECO_SINGLE_PIN_PACKAGES, NECO_CENTRE_PIN_PACKAGES, normalizeNecoPin } from '../../constants/necoPinConfig';
import {
  POST_UTME_SINGLE_PIN_PACKAGES,
  POST_UTME_CENTRE_PIN_PACKAGES,
  normalizePostUtmePin,
} from '../../constants/postUtmePinConfig';
import { JOB_SINGLE_PIN_PACKAGES, JOB_CENTRE_PIN_PACKAGES, normalizeJobPin } from '../../constants/jobPinConfig';
import { getBackendUrl } from '../../config/backend';
import { SUPPORT_EMAILS } from '../../constants/businessProfile';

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

function getSectorPackages(sectorCode: CbtSectorCode): {
  single: CbtSectorPackageItem[];
  centre: CbtCentrePackageItem[];
} {
  switch (sectorCode) {
    case 'WAEC':
      return { single: WAEC_SINGLE_PIN_PACKAGES, centre: WAEC_CENTRE_PIN_PACKAGES };
    case 'NECO':
      return { single: NECO_SINGLE_PIN_PACKAGES, centre: NECO_CENTRE_PIN_PACKAGES };
    case 'POSTUTME':
      return { single: POST_UTME_SINGLE_PIN_PACKAGES, centre: POST_UTME_CENTRE_PIN_PACKAGES };
    case 'JOB':
      return { single: JOB_SINGLE_PIN_PACKAGES, centre: JOB_CENTRE_PIN_PACKAGES };
    case 'JAMB':
    default:
      return { single: SINGLE_PIN_PACKAGES, centre: CENTRE_PIN_PACKAGES };
  }
}

function normalizeAnySectorPinForSubmission(raw: string, sectorCode: CbtSectorCode): string {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  if (!cleaned) return '';

  const compact = cleaned.replace(/-/g, '');
  if (compact.startsWith('EFADOJAMB') && compact.length === 17) return normalizeJambPin(cleaned);
  if (compact.startsWith('EFADOWAEC') && compact.length === 17) return normalizeWaecPin(cleaned);
  if (compact.startsWith('EFADONECO') && compact.length === 17) return normalizeNecoPin(cleaned);
  if (
    (compact.startsWith('EFADOPOSTUTME') && compact.length === 21) ||
    (compact.startsWith('EFADOPUTM') && compact.length === 17)
  ) {
    return normalizePostUtmePin(cleaned);
  }
  if (compact.startsWith('EFADOJOB') && compact.length === 16) return normalizeJobPin(cleaned);

  switch (sectorCode) {
    case 'WAEC':
      return normalizeWaecPin(cleaned);
    case 'NECO':
      return normalizeNecoPin(cleaned);
    case 'POSTUTME':
      return normalizePostUtmePin(cleaned);
    case 'JOB':
      return normalizeJobPin(cleaned);
    case 'JAMB':
    default:
      return normalizeJambPin(cleaned);
  }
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
  const [pinInput, setPinInput] = useState(initialPin);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setWelcomeMessage(null);
    if (initialPin) setPinInput(initialPin.toUpperCase());
    if (initialName || defaultName) setName(initialName || defaultName);
    if (initialPhone) setPhone(initialPhone);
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
    setErrorMsg(null);
    setWelcomeMessage(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg('Connect to internet to Activate PIN');
      return;
    }

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const formattedPin = normalizeAnySectorPinForSubmission(pinInput, sectorCode);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your Name.');
      return;
    }
    if (cleanPhone.length < 7) {
      setErrorMsg('Please enter a valid Phone Number.');
      return;
    }
    if (!formattedPin) {
      setErrorMsg('Invalid PIN. Check and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const deviceId = getDeviceId();
      const resp = await fetch(getBackendUrl(`${cfg.apiBasePath}/activate`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          pin: formattedPin,
          deviceId,
          sector: sectorCode,
          ...(schoolScope ? { schoolId: schoolScope.id, schoolName: schoolScope.shortName } : {}),
        }),
      });
      const data = await resp.json().catch(() => ({}));

      if (!resp.ok || !data?.ok || !data?.activation) {
        setErrorMsg(data?.message || 'Invalid PIN. Check and try again.');
        return;
      }

      saveLocalActivation(data.activation, schoolScope);
      setWelcomeMessage(data.message || cfg.activateSuccessText);
      setTimeout(() => {
        onActivated(data.activation);
        onClose();
      }, 900);
    } catch {
      setErrorMsg('Connect to internet to Activate PIN');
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
            <h2 className="text-xl font-black text-[#0A1D4E]">ACTIVATE {cfg.displaySectorName} PIN</h2>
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
                {cfg.studentNoun} Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`Enter your full name`}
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
                placeholder="e.g. 08031234567"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                {cfg.displaySectorName} PIN (Format: {cfg.pinFormatLabel}) *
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
              {submitting ? `Verifying ${sectorName} PIN...` : `ACTIVATE ${cfg.displaySectorName} PIN`}
            </button>

            <div className="pt-1 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-500">Don&apos;t have a {sectorName} PIN?</span>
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
  if (!isOpen) return null;

  const cfg = CBT_SECTOR_PIN_CONFIGS[sectorCode];
  const { single, centre } = getSectorPackages(sectorCode);
  const standardSingle = single.filter((p) => !p.isBundle);
  const bundleSingle = single.filter((p) => p.isBundle);

  const isViolet = cfg.accentTheme === 'violet';
  const badgeClass = isViolet
    ? 'bg-violet-100 text-[#4C1D95]'
    : 'bg-emerald-100 text-[#0A4D2E]';
  const primaryGrad = isViolet
    ? 'bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] hover:from-[#3B0764] hover:to-[#5B21B6]'
    : 'bg-gradient-to-r from-[#0A4D2E] to-[#116941] hover:from-[#083D24] hover:to-[#0C5232]';
  const iconColor = isViolet ? 'text-[#4C1D95]' : 'text-[#0A4D2E]';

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
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${badgeClass} text-[11px] font-black`}>
            <Sparkles className="w-3.5 h-3.5" />
            {cfg.pinPlansBadge}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0A1D4E] mt-2">{cfg.modalTitle}</h2>
          <p className="text-xs font-medium text-slate-600 mt-1">{cfg.supportAskText}</p>
        </div>

        {/* Single PIN Prices */}
        <div className="space-y-2">
          <h3 className={`text-xs font-black uppercase tracking-wider ${iconColor}`}>
            A. SINGLE PIN (1 {cfg.studentNoun}, 1 Phone)
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {standardSingle.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5"
              >
                <p className="text-sm font-black text-[#0A4D2E]">₦{pkg.priceNgn.toLocaleString()}</p>
                <p className="text-xs font-bold text-slate-700">
                  {pkg.id === 'single_season' ? cfg.twelveMonthLabel : pkg.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bundle PIN Prices (Post-UTME Only) */}
        {bundleSingle.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
              B. UTME + POST-UTME BUNDLE (CHEAPER TOGETHER)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {bundleSingle.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-black text-[#064E3B]">₦{pkg.priceNgn.toLocaleString()}</p>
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
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Centre PIN Prices */}
        <div className="space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
            {bundleSingle.length > 0 ? 'C.' : 'B.'} CENTRE PIN (Tutorial Centre / School / Cyber Cafe)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {centre.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5"
              >
                <p className="text-sm font-black text-amber-900">₦{pkg.priceNgn.toLocaleString()}</p>
                <p className="text-xs font-bold text-slate-700">{pkg.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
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

        <div className="flex flex-col sm:flex-row gap-2.5">
          {onOpenPaystackBuyPin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPaystackBuyPin();
              }}
              className={`flex-1 py-3.5 px-4 rounded-xl ${primaryGrad} text-white text-sm font-black shadow-md cursor-pointer`}
            >
              BUY PIN NOW (PAYSTACK LIVE)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenEnterPin();
            }}
            className="flex-1 py-3.5 px-4 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] text-sm font-black cursor-pointer"
          >
            ENTER PIN TO ACTIVATE
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3.5 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
          >
            Close
          </button>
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
