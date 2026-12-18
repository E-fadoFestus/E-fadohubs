import React, { useState } from 'react';
import {
  CreditCard,
  Landmark,
  Ticket,
  Copy,
  Check,
  Send,
  Mail,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../../../firebase';
import { getBackendUrl } from '../../../config/backend';
import { triggerEduChatConnectPopup } from '../../../utils/eduNexusConnectBus';
import {
  BANK_TRANSFER_DETAILS,
  EXAM_PAYMENT_LABELS,
  EXAM_VOUCHER_SHORT_CODE,
  type ExamPaymentType,
  type PaymentMethodOption,
  type PendingPaymentRecord,
} from '../../../constants/paymentVoucherConfig';

export interface SelectedPackageSummary {
  id: string;
  type: 'SINGLE' | 'CENTRE';
  label: string;
  priceNgn: number;
  durationDays: number;
  maxStudents: number;
}

interface ExamPaymentMethodsModuleProps {
  exam: ExamPaymentType;
  accentTheme?: 'emerald' | 'violet';
  selectedPackage: SelectedPackageSummary;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  onBuyerNameChange: (val: string) => void;
  onBuyerPhoneChange: (val: string) => void;
  onBuyerEmailChange: (val: string) => void;
  getDeviceId: () => string;
  saveLocalActivation: (activation: any) => void;
  onVoucherUnlocked: (activation: any) => void;
  onOpenNexusConnect?: () => void;
  renderPaystackCheckout: () => React.ReactNode;
  schoolId?: string;
  schoolName?: string;
  subSector?: string;
}

export const ExamPaymentMethodsModule: React.FC<ExamPaymentMethodsModuleProps> = ({
  exam,
  accentTheme = 'emerald',
  selectedPackage,
  buyerName,
  buyerPhone,
  buyerEmail,
  onBuyerNameChange,
  onBuyerPhoneChange,
  onBuyerEmailChange,
  getDeviceId,
  saveLocalActivation,
  onVoucherUnlocked,
  onOpenNexusConnect,
  renderPaystackCheckout,
  schoolId,
  schoolName,
  subSector,
}) => {
  const [method, setMethod] = useState<PaymentMethodOption>('PAYSTACK');

  // Bank Transfer state
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [proofNote, setProofNote] = useState('');
  const [submittingTransfer, setSubmittingTransfer] = useState(false);
  const [transferError, setTransferError] = useState<string | null>(null);
  const [submittedTransfer, setSubmittedTransfer] = useState<PendingPaymentRecord | null>(null);

  // Voucher state
  const [voucherInput, setVoucherInput] = useState('');
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [voucherSuccessMsg, setVoucherSuccessMsg] = useState<string | null>(null);

  const isViolet = accentTheme === 'violet';
  const primaryBg = isViolet ? 'bg-[#4C1D95]' : 'bg-[#0A4D2E]';
  const primaryHover = isViolet ? 'hover:bg-[#3B0764]' : 'hover:bg-[#083D24]';
  const primaryText = isViolet ? 'text-[#4C1D95]' : 'text-[#0A4D2E]';
  const activeTabBorder = isViolet
    ? 'border-[#4C1D95] bg-violet-50 ring-2 ring-[#4C1D95]/20'
    : 'border-[#0A4D2E] bg-emerald-50 ring-2 ring-[#0A4D2E]/20';
  const examLabel = EXAM_PAYMENT_LABELS[exam];
  const sampleVoucherCode = `E-FADO-${EXAM_VOUCHER_SHORT_CODE[exam]}-XXXX-XXXX`;

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText(BANK_TRANSFER_DETAILS.accountNumber).catch(() => {});
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCopyTransferRef = (refId: string) => {
    navigator.clipboard?.writeText(refId).catch(() => {});
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleSubmitBankTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError(null);

    const cleanName = buyerName.trim();
    const cleanPhone = buyerPhone.trim();
    const cleanEmail = buyerEmail.trim();

    if (cleanName.length < 2) {
      setTransferError('Please enter your Full Name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setTransferError('Please enter a valid Phone Number.');
      return;
    }

    setSubmittingTransfer(true);
    try {
      let idToken = '';
      if (auth.currentUser) {
        idToken = await auth.currentUser.getIdToken().catch(() => '');
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }

      const resp = await fetch(getBackendUrl('/api/exam-payments/bank-transfer/submit'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          exam,
          packageId: selectedPackage.id,
          studentName: cleanName,
          studentPhone: cleanPhone,
          studentEmail: cleanEmail,
          proofNote:
            proofNote.trim() ||
            `Bank Transfer ₦${selectedPackage.priceNgn.toLocaleString()} to ${BANK_TRANSFER_DETAILS.bankName} (${BANK_TRANSFER_DETAILS.accountNumber})`,
          ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
          ...(subSector ? { subSector } : {}),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok || !data?.payment) {
        setTransferError(data?.message || 'Could not record bank transfer. Please try again.');
        return;
      }

      setSubmittedTransfer(data.payment as PendingPaymentRecord);
      triggerEduChatConnectPopup({
        phone: cleanPhone,
        email: cleanEmail,
        name: cleanName,
        sector: exam,
        source: 'BANK_TRANSFER',
      });
    } catch {
      setTransferError('Network error submitting transfer. Check connection and try again.');
    } finally {
      setSubmittingTransfer(false);
    }
  };

  const handleRedeemVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError(null);
    setVoucherSuccessMsg(null);

    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setVoucherError('This PIN is invalid or already used');
      return;
    }

    setRedeemingVoucher(true);
    try {
      const deviceId = getDeviceId();
      const resp = await fetch(getBackendUrl('/api/exam-payments/vouchers/redeem'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam,
          voucherCode: code,
          deviceId,
          studentName: buyerName.trim() || 'Student',
          studentPhone: buyerPhone.trim() || '08000000000',
          studentEmail: buyerEmail.trim(),
          ...(schoolId ? { schoolId, schoolName: schoolName || schoolId.toUpperCase() } : {}),
          ...(subSector ? { subSector } : {}),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok || !data?.activation) {
        setVoucherError(data?.message || 'This PIN is invalid or already used');
        return;
      }

      saveLocalActivation(data.activation);
      setVoucherSuccessMsg(`Voucher verified! Opening ${examLabel}...`);
      setTimeout(() => {
        onVoucherUnlocked(data.activation);
        triggerEduChatConnectPopup({
          phone: buyerPhone.trim(),
          email: buyerEmail.trim(),
          name: buyerName.trim(),
          pin: String(data.activation?.pin || data.pin || ''),
          sector: exam,
          source: 'BUY_VOUCHER',
        });
      }, 250);
    } catch {
      setVoucherError('Network error verifying voucher. Please check your connection and try again.');
    } finally {
      setRedeemingVoucher(false);
    }
  };

  const handleOpenNexusProof = () => {
    if (onOpenNexusConnect) {
      onOpenNexusConnect();
      return;
    }
    try {
      window.history.pushState({}, '', '/nexus');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch {
      window.location.href = '/nexus';
    }
  };

  const buildMailtoProofUrl = (rec: PendingPaymentRecord) => {
    const subject = encodeURIComponent(
      `EFADO Payment Proof - ${EXAM_PAYMENT_LABELS[rec.exam]} - ${rec.id}`
    );
    const body = encodeURIComponent(
      `Hello EFADO Admin,\n\nI have transferred ₦${Number(rec.amountNgn).toLocaleString()} for ${EXAM_PAYMENT_LABELS[rec.exam]} (${rec.packageLabel}).\n\nTransfer Reference: ${rec.id}\nName: ${rec.studentName}\nPhone: ${rec.studentPhone}\nEmail for PIN: ${rec.studentEmail || 'Not provided'}\nProof Details: ${rec.proofNote}\n\nPlease approve and send my PIN.`
    );
    return `mailto:${BANK_TRANSFER_DETAILS.proofEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-5">
      {/* PART 1: 3 PAYMENT METHODS SELECTOR */}
      <div className="space-y-2.5">
        <p className="text-xs font-black uppercase tracking-wider text-slate-600">
          Choose Payment Method ({examLabel})
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => {
              setMethod('PAYSTACK');
              setVoucherError(null);
              setTransferError(null);
            }}
            className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
              method === 'PAYSTACK'
                ? activeTabBorder
                : 'border-slate-200 bg-slate-50 hover:bg-white'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl ${primaryBg} text-[#FDE047] flex items-center justify-center shrink-0`}>
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-[#0A1D4E]">Pay With Card / Paystack</p>
              <p className="text-[11px] font-semibold text-slate-600">Instant Card, Bank or USSD PIN</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMethod('BANK_TRANSFER');
              setVoucherError(null);
              setTransferError(null);
            }}
            className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
              method === 'BANK_TRANSFER'
                ? activeTabBorder
                : 'border-slate-200 bg-slate-50 hover:bg-white'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-[#0A1D4E]">Pay With Bank Transfer</p>
              <p className="text-[11px] font-semibold text-slate-600">Access Bank • Manual PIN</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMethod('VOUCHER');
              setVoucherError(null);
              setTransferError(null);
            }}
            className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
              method === 'VOUCHER'
                ? activeTabBorder
                : 'border-slate-200 bg-slate-50 hover:bg-white'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-[#0A1D4E]">Buy Voucher / Scratch Card</p>
              <p className="text-[11px] font-semibold text-slate-600">Enter store card PIN to unlock</p>
            </div>
          </button>
        </div>
      </div>

      {/* METHOD 1: EXISTING PAYSTACK CHECKOUT (UNTOUCHED) */}
      {method === 'PAYSTACK' && <div>{renderPaystackCheckout()}</div>}

      {/* METHOD 2: BANK TRANSFER (ACCESS BANK - MANUAL PIN) */}
      {method === 'BANK_TRANSFER' && (
        <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/40 p-4 sm:p-5 space-y-5">
          {/* Account Details Card */}
          <div className="rounded-2xl bg-white border border-sky-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-sky-700" />
                <h3 className="text-sm sm:text-base font-black text-[#0A1D4E]">
                  Direct Bank Transfer Details
                </h3>
              </div>
              <span className={`px-3 py-1 rounded-lg ${primaryBg} text-[#FDE047] text-xs font-black`}>
                ₦{selectedPackage.priceNgn.toLocaleString()} • {examLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500 uppercase">Bank</p>
                <p className="font-black text-[#0A1D4E] mt-0.5">{BANK_TRANSFER_DETAILS.bankName}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-[11px] font-bold text-slate-500 uppercase">Account Name</p>
                <p className="font-black text-[#0A1D4E] mt-0.5">{BANK_TRANSFER_DETAILS.accountName}</p>
              </div>
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold text-sky-700 uppercase">Account Number</p>
                  <p className="font-mono text-lg font-black text-[#0A1D4E] tracking-wider">
                    {BANK_TRANSFER_DETAILS.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-black cursor-pointer"
                >
                  {copiedAccount ? <Check className="w-3.5 h-3.5 text-[#FDE047]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAccount ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                <p className="text-[11px] font-bold text-emerald-700 uppercase">Price to Transfer</p>
                <p className="text-lg font-black text-emerald-900 mt-0.5">
                  ₦{selectedPackage.priceNgn.toLocaleString()}
                </p>
                <p className="text-[11px] font-semibold text-emerald-800">{selectedPackage.label}</p>
              </div>
            </div>

            {/* 3 Clear Steps */}
            <div className="rounded-xl bg-slate-900 text-white p-3.5 space-y-1.5 text-xs">
              <p className="font-black text-[#FDE047] uppercase tracking-wide text-[11px]">
                3 Simple Steps to Receive Your PIN:
              </p>
              <p className="font-semibold">
                <span className="font-black text-[#FDE047]">1. Transfer</span> ₦{selectedPackage.priceNgn.toLocaleString()} to Access Bank ({BANK_TRANSFER_DETAILS.accountNumber}).
              </p>
              <p className="font-semibold">
                <span className="font-black text-[#FDE047]">2. Click "I Have Paid"</span> below with your details.
              </p>
              <p className="font-semibold">
                <span className="font-black text-[#FDE047]">3. Send proof inside EFADO Nexus Connect or to dedicated email:</span>{' '}
                <a
                  href={`mailto:${BANK_TRANSFER_DETAILS.proofEmail}`}
                  className="underline font-black text-[#FDE047]"
                >
                  {BANK_TRANSFER_DETAILS.proofEmail}
                </a>
              </p>
            </div>
          </div>

          {submittedTransfer ? (
            <div className="rounded-2xl bg-white border-2 border-emerald-400 p-5 space-y-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-black text-emerald-950">
                    Transfer Submitted for Boss Admin Approval!
                  </h4>
                  <p className="text-xs font-semibold text-slate-600">
                    Once Boss Admin clicks Approve, your official {examLabel} PIN is delivered inside{' '}
                    <span className="font-black text-[#0A1D4E]">EFADO Nexus Connect</span> and via{' '}
                    <span className="font-black text-[#0A1D4E]">Email</span>.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-slate-500 font-bold">Payment Reference:</span>{' '}
                  <span className="font-mono font-black text-[#0A1D4E] text-sm">{submittedTransfer.id}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyTransferRef(submittedTransfer.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold cursor-pointer"
                >
                  {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRef ? 'Copied' : 'Copy Ref'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleOpenNexusProof}
                  className={`w-full py-3 px-4 rounded-xl ${primaryBg} ${primaryHover} text-white text-xs sm:text-sm font-black cursor-pointer flex items-center justify-center gap-2`}
                >
                  <MessageSquare className="w-4 h-4 text-[#FDE047]" />
                  <span>Send Proof in EFADO Nexus Connect</span>
                </button>
                <a
                  href={buildMailtoProofUrl(submittedTransfer)}
                  className="w-full py-3 px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4 text-[#FDE047]" />
                  <span>Email Proof to {BANK_TRANSFER_DETAILS.proofEmail}</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubmittedTransfer(null);
                  setProofNote('');
                }}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 underline cursor-pointer"
              >
                Submit another transfer notice
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitBankTransfer} className="space-y-4">
              {transferError && (
                <div className="rounded-xl bg-rose-50 border border-rose-300 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-rose-900">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{transferError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => onBuyerNameChange(e.target.value)}
                    placeholder="Sender / Student Name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => onBuyerPhoneChange(e.target.value)}
                    placeholder="e.g. 08031234567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Email (to receive PIN)
                  </label>
                  <input
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => onBuyerEmailChange(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Transfer Proof / Sender Bank & Narration (optional)
                </label>
                <input
                  type="text"
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="e.g. Sent from GTBank - Chinedu Okafor, Ref #928173"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingTransfer}
                className={`w-full py-4 px-6 rounded-2xl ${primaryBg} ${primaryHover} disabled:opacity-60 text-white font-black text-base shadow-lg cursor-pointer flex items-center justify-center gap-2`}
              >
                {submittingTransfer ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-[#FDE047]" />
                    <span>Recording Payment Notice...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 text-[#FDE047]" />
                    <span>I Have Paid — ₦{selectedPackage.priceNgn.toLocaleString()}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}

      {/* METHOD 3: STORE VOUCHER / SCRATCH CARD REDEMPTION */}
      {method === 'VOUCHER' && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/40 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-700" />
              <h3 className="text-sm sm:text-base font-black text-[#0A1D4E]">
                Redeem Store Scratch Card / Voucher ({examLabel})
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-black">
              1-Time Use Only • Instant Unlock
            </span>
          </div>

          <p className="text-xs font-semibold text-slate-600">
            Bought a physical e-fado scratch card from a bookshop, CBT centre, or store? Scratch the card and enter your voucher PIN below ({sampleVoucherCode}) to open {examLabel} immediately.
          </p>

          {voucherError && (
            <div className="rounded-xl bg-rose-50 border-2 border-rose-300 px-3.5 py-3 flex items-center gap-2 text-xs sm:text-sm font-black text-rose-900">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span>{voucherError}</span>
            </div>
          )}

          {voucherSuccessMsg && (
            <div className="rounded-xl bg-emerald-50 border-2 border-emerald-400 px-3.5 py-3 flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-900">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{voucherSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleRedeemVoucher} className="space-y-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
                Enter Voucher PIN *
              </label>
              <div className="relative">
                <KeyRound className={`w-4 h-4 ${primaryText} absolute left-3.5 top-1/2 -translate-y-1/2`} />
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => {
                    setVoucherInput(e.target.value.toUpperCase());
                    if (voucherError) setVoucherError(null);
                  }}
                  placeholder={sampleVoucherCode}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-amber-300 bg-white font-mono text-base sm:text-lg font-black tracking-wider text-[#0A1D4E] uppercase focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Student Name</label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => onBuyerNameChange(e.target.value)}
                  placeholder="Your Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={buyerPhone}
                  onChange={(e) => onBuyerPhoneChange(e.target.value)}
                  placeholder="e.g. 08031234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Email (for EFADO Chat PIN link — optional)
              </label>
              <input
                type="email"
                value={buyerEmail}
                onChange={(e) => onBuyerEmailChange(e.target.value)}
                placeholder="e.g. student@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
              />
            </div>

            <button
              type="submit"
              disabled={redeemingVoucher}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 disabled:opacity-60 text-white font-black text-base shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              {redeemingVoucher ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#FDE047]" />
                  <span>Checking Voucher PIN...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-[#FDE047]" />
                  <span>REDEEM VOUCHER &amp; OPEN EXAM</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
