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
  NECO_SINGLE_PIN_PACKAGES,
  NECO_CENTRE_PIN_PACKAGES,
  normalizeNecoPin,
  type NecoPinStudentRecord,
} from '../../../constants/necoPinConfig';
import {
  getOrCreateNecoDeviceId,
  saveLocalNecoPinActivation,
  type LocalNecoPinActivation,
} from '../../../utils/necoPinActivation';
import { getBackendUrl } from '../../../config/backend';
import { SUPPORT_EMAILS } from '../../../constants/businessProfile';

interface NecoEnterPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: LocalNecoPinActivation) => void;
  onOpenBuyPin?: () => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
}

export const NecoEnterPinModal: React.FC<NecoEnterPinModalProps> = ({
  isOpen,
  onClose,
  onActivated,
  onOpenBuyPin,
  defaultName = '',
  initialPin = '',
  initialName = '',
  initialPhone = '',
}) => {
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
    const formattedPin = normalizeNecoPin(pinInput);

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
      const deviceId = getOrCreateNecoDeviceId();
      const resp = await fetch(getBackendUrl('/api/neco-pins/activate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          pin: formattedPin,
          deviceId,
        }),
      });
      const data = await resp.json().catch(() => ({}));

      if (!resp.ok || !data?.ok || !data?.activation) {
        setErrorMsg(data?.message || 'Invalid PIN. Check and try again.');
        return;
      }

      const activation = data.activation as LocalNecoPinActivation;
      saveLocalNecoPinActivation(activation);
      const formattedDate = new Date(activation.expiresAt).toLocaleDateString('en-NG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const msg =
        data.welcomeMessage ||
        `Welcome ${activation.name}. Your NECO PIN is active until ${formattedDate}. NECO Made Easy!`;
      setWelcomeMessage(msg);
      onActivated(activation);
    } catch {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setErrorMsg('Connect to internet to Activate PIN');
      } else {
        setErrorMsg('Could not reach PIN verification server. Check your internet connection.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#0A1D4E] space-y-5">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label="Close NECO PIN modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-[#4C1D95] text-[#FDE047] flex items-center justify-center shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-[#2E1065] leading-tight">ENTER NECO PIN TO ACTIVATE</h2>
            <p className="text-xs font-semibold text-slate-600">
              Unlock all EFADO NECO SSCE (Internal &amp; External) CBT questions offline
            </p>
          </div>
        </div>

        {welcomeMessage ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-violet-50 border-2 border-violet-400 p-5 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-[#5B21B6] mx-auto" />
              <p className="text-base font-black text-[#2E1065] leading-snug">{welcomeMessage}</p>
              <p className="text-xs font-semibold text-[#5B21B6]">
                You can now practice NECO CBT OFFLINE without internet until expiry.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] text-white font-black text-sm cursor-pointer"
            >
              Start NECO Practice Now
            </button>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-3.5">
            {typeof navigator !== 'undefined' && !navigator.onLine && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 flex items-center gap-2 text-amber-900 text-xs font-black">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>Connect to internet to Activate PIN</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amina Bello"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08031234567"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                PIN (Format: EFADO-NECO-XXXX-XXXX)
              </label>
              <input
                type="text"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.toUpperCase())}
                placeholder="EFADO-NECO-7K9P-2M4X"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-black uppercase tracking-wider text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                required
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-start gap-2 text-rose-800 text-xs font-black">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] disabled:opacity-60 text-white font-black text-sm shadow-md transition-all cursor-pointer"
            >
              {submitting ? 'Verifying NECO PIN Online...' : 'ACTIVATE PIN NOW'}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#6D28D9]" />
                1 Single PIN = 1 Phone
              </span>
              {onOpenBuyPin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBuyPin();
                  }}
                  className="font-black text-[#4C1D95] hover:underline cursor-pointer"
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

interface NecoBuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const NecoBuyNewPinModal: React.FC<NecoBuyNewPinModalProps> = ({
  isOpen,
  onClose,
  onOpenEnterPin,
  onOpenPaystackBuyPin,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#2E1065] space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label="Close Buy NECO PIN modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-8">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-100 text-[#4C1D95] text-[11px] font-black">
            <Sparkles className="w-3.5 h-3.5" />
            EFADO NECO CBT PIN PLANS
          </span>
          <h2 className="text-2xl font-black text-[#2E1065] mt-2">BUY NEW NECO PIN</h2>
          <p className="text-xs font-medium text-slate-600 mt-1">
            Get an official EFADO NECO CBT PIN via Paystack Live or from an authorized school / tutorial centre vendor.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#4C1D95]">
            A. SINGLE PIN (1 Student, 1 Phone)
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {NECO_SINGLE_PIN_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2.5"
              >
                <p className="text-sm font-black text-[#4C1D95]">₦{pkg.priceNgn.toLocaleString()}</p>
                <p className="text-xs font-bold text-slate-700">{pkg.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
            B. CENTRE PIN (Secondary School / Tutorial Centre / Cyber Cafe)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NECO_CENTRE_PIN_PACKAGES.map((pkg) => (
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
          <p className="font-black text-[#2E1065]">Official EFADO NECO PIN Vendor Desk:</p>
          <p className="font-semibold text-slate-700 flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#5B21B6]" />
            <span>{SUPPORT_EMAILS[0]}</span>
          </p>
          <p className="font-semibold text-slate-700 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#5B21B6]" />
            <span>Ask your School / Tutorial Centre for an official EFADO-NECO-XXXX-XXXX PIN</span>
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
              className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] hover:from-[#3B0764] hover:to-[#5B21B6] text-white text-sm font-black shadow-md cursor-pointer"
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
            className="flex-1 py-3.5 px-4 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#2E1065] text-sm font-black cursor-pointer"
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

interface NecoCentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NecoCentreOwnerDashboardModal: React.FC<NecoCentreOwnerDashboardModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [centrePin, setCentrePin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [centreInfo, setCentreInfo] = useState<any | null>(null);
  const [students, setStudents] = useState<NecoPinStudentRecord[]>([]);

  if (!isOpen) return null;

  const handleLoadCentre = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg('Connect to internet to view Centre students');
      return;
    }

    const formatted = normalizeNecoPin(centrePin);
    if (!formatted) {
      setErrorMsg('Invalid PIN. Check and try again.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch(getBackendUrl('/api/neco-pins/centre-students'), {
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
    const headers = ['Slot', 'Student Name', 'Phone', 'PIN', 'Date Activated', 'Expires'];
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
    a.download = `neco-centre-students-${centreInfo?.pin || 'efado'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#2E1065] space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label="Close NECO Centre Dashboard"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-[#2E1065]">NECO Centre Owner Dashboard</h2>
            <p className="text-xs font-semibold text-slate-600">
              Enter your NECO Centre PIN to view registered students and remaining seats
            </p>
          </div>
        </div>

        <form onSubmit={handleLoadCentre} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={centrePin}
            onChange={(e) => setCentrePin(e.target.value.toUpperCase())}
            placeholder="EFADO-NECO-XXXX-XXXX"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-black uppercase text-[#2E1065]"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] disabled:opacity-60 text-white text-sm font-black cursor-pointer"
          >
            {loading ? 'Loading...' : 'View Students'}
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
                <p className="text-[11px] font-bold text-amber-800">Students Used</p>
                <p className="text-lg font-black text-amber-950">
                  {centreInfo.usedCount} / {centreInfo.maxStudents}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500">Plan Tier</p>
                <p className="text-sm font-black text-[#2E1065]">{centreInfo.durationLabel}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500">Status</p>
                <p className="text-sm font-black text-violet-700">{centreInfo.status}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500">Expires</p>
                <p className="text-sm font-black text-[#2E1065]">
                  {centreInfo.expiresAt
                    ? new Date(centreInfo.expiresAt).toLocaleDateString('en-NG')
                    : `${centreInfo.durationDays} Days`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#2E1065] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#5B21B6]" />
                Registered Students ({students.length})
              </h3>
              {students.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-black cursor-pointer"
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
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Date Activated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500 font-bold">
                        No students have activated this NECO Centre PIN yet.
                      </td>
                    </tr>
                  ) : (
                    students.map((st) => (
                      <tr key={st.id}>
                        <td className="py-2.5 px-3 font-black text-[#2E1065]">#{st.slotNumber}</td>
                        <td className="py-2.5 px-3 font-bold text-[#2E1065]">{st.studentName}</td>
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
