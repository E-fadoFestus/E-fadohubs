import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import { auth } from '../../firebase';
import {
  OFFLINE_CONNECT_PLANS,
  normalizeOfflinePin,
  type OfflineActivationLicense,
  type OfflinePlanId,
} from '../../constants/offlineConnectConfig';
import { verifyActivationOnlineOnce } from '../../services/offlineConnectEngine';
import { getBackendUrl } from '../../config/backend';
import type { UserProfile } from '../../types';
import { ManualVerifyPaymentBar } from '../payments/ManualVerifyPaymentBar';
import { trackPendingPaymentReference, clearTrackedPaymentReference } from '../../hooks/useAutoRetryPendingPayments';

async function postOfflineApiJson(endpoint: string, body: Record<string, any>, extraHeaders?: Record<string, string>) {
  const res = await fetch(getBackendUrl(endpoint), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(extraHeaders || {}),
    },
    body: JSON.stringify(body),
  });
  const rawText = await res.text();
  let parsed: any = null;
  try {
    parsed = rawText ? JSON.parse(rawText) : {};
  } catch {
    throw new Error(
      res.status === 404
        ? 'Offline Connect backend endpoint is not deployed on this server yet. Please contact support or retry shortly.'
        : `Server returned non-JSON response (HTTP ${res.status}).`
    );
  }
  if (!res.ok || !parsed?.ok) {
    throw new Error(parsed?.error || parsed?.message || `Request failed (HTTP ${res.status}).`);
  }
  return parsed;
}

interface OfflinePinGateModalProps {
  open: boolean;
  onClose: () => void;
  user?: UserProfile | null;
  initialTab?: 'BUY' | 'ACTIVATE';
  preselectedPlanId?: OfflinePlanId;
  onActivated: (license: OfflineActivationLicense) => void;
}

type PaymentGatewayMethod = 'PAYSTACK' | 'FLUTTERWAVE' | 'VOUCHER' | 'WALLET';

function ensurePaystackScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as any).PaystackPop?.setup) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => resolve(Boolean((window as any).PaystackPop?.setup));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

function ensureFlutterwaveScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (typeof (window as any).FlutterwaveCheckout === 'function') return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.flutterwave.com/v3.js';
    script.async = true;
    script.onload = () => resolve(typeof (window as any).FlutterwaveCheckout === 'function');
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export const OfflinePinGateModal: React.FC<OfflinePinGateModalProps> = ({
  open,
  onClose,
  user,
  initialTab = 'BUY',
  preselectedPlanId = 'popular_14d',
  onActivated,
}) => {
  const [tab, setTab] = useState<'BUY' | 'ACTIVATE'>(initialTab);
  const [selectedPlanId, setSelectedPlanId] = useState<OfflinePlanId>(preselectedPlanId);
  const [payMethod, setPayMethod] = useState<PaymentGatewayMethod>('PAYSTACK');

  const [buyerName, setBuyerName] = useState(user?.displayName || '');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [voucherInput, setVoucherInput] = useState('');
  const [pinInput, setPinInput] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [issuedResult, setIssuedResult] = useState<{
    pin: string;
    startDate: string;
    expiresAt: string | null;
    planLabel: string;
    smsDelivered?: boolean;
    emailDelivered?: boolean;
  } | null>(null);
  const [copiedPin, setCopiedPin] = useState(false);
  const [lastPayRef, setLastPayRef] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (preselectedPlanId) setSelectedPlanId(preselectedPlanId);
  }, [preselectedPlanId]);

  useEffect(() => {
    if (user?.displayName && !buyerName) setBuyerName(user.displayName);
    if (user?.email && !buyerEmail) setBuyerEmail(user.email);
  }, [user?.displayName, user?.email]);

  if (!open) return null;

  const selectedPlan =
    OFFLINE_CONNECT_PLANS.find((p) => p.id === selectedPlanId) || OFFLINE_CONNECT_PLANS[1];

  const handleActivatePin = async (targetPin?: string) => {
    const cleanPin = normalizeOfflinePin(targetPin || pinInput);
    if (!cleanPin) {
      setErrorMsg('Please enter your EFADO-OFFLINE-XXXX-XXXX PIN.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusNote('Verifying PIN online once (10s check)...');
    try {
      const res = await verifyActivationOnlineOnce({
        pin: cleanPin,
        name: buyerName,
        phone: buyerPhone,
        email: buyerEmail,
      });
      if (!res.ok || !res.license) {
        setErrorMsg(res.message);
        setStatusNote(null);
        return;
      }
      setStatusNote(res.message);
      onActivated(res.license);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleBuyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusNote(null);

    if (!buyerName.trim() || buyerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!buyerPhone.trim() || buyerPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setBusy(true);

    try {
      if (payMethod === 'VOUCHER') {
        const data = await postOfflineApiJson('/api/offline-connect/voucher/redeem', {
          voucherCode: voucherInput,
          name: buyerName.trim(),
          phone: buyerPhone.trim(),
          email: buyerEmail.trim(),
        });
        if (!data?.pin) {
          throw new Error(data?.error || data?.message || 'Could not redeem Offline Voucher.');
        }
        setIssuedResult({
          pin: data.pin,
          startDate: data.order?.startDate || new Date().toISOString(),
          expiresAt: data.order?.expiresAt || null,
          planLabel: data.order?.planLabel || selectedPlan.durationLabel,
          smsDelivered: Boolean(data.smsDelivered),
          emailDelivered: Boolean(data.emailDelivered),
        });
        setPinInput(data.pin);
        setStatusNote('PIN generated and saved! Click Verify & Activate Now to bind this device.');
        return;
      }

      if (payMethod === 'WALLET') {
        const idToken = await auth.currentUser?.getIdToken().catch(() => '');
        if (!idToken) {
          throw new Error('Please sign in to your EFADO account first to pay from EFADO Wallet.');
        }
        const data = await postOfflineApiJson(
          '/api/offline-connect/wallet/pay',
          {
            planId: selectedPlan.id,
            name: buyerName.trim(),
            phone: buyerPhone.trim(),
            email: buyerEmail.trim(),
          },
          { Authorization: `Bearer ${idToken}` }
        );
        if (!data?.pin) {
          throw new Error(data?.error || data?.message || 'Wallet checkout failed.');
        }
        setIssuedResult({
          pin: data.pin,
          startDate: data.order?.startDate || new Date().toISOString(),
          expiresAt: data.order?.expiresAt || null,
          planLabel: selectedPlan.durationLabel,
          smsDelivered: Boolean(data.smsDelivered),
          emailDelivered: Boolean(data.emailDelivered),
        });
        setPinInput(data.pin);
        setStatusNote('PIN purchased & delivered! Tap Verify & Activate Now.');
        return;
      }

      if (payMethod === 'PAYSTACK') {
        const prep = await postOfflineApiJson('/api/offline-connect/paystack/prepare', {
          planId: selectedPlan.id,
          name: buyerName.trim(),
          phone: buyerPhone.trim(),
          email: buyerEmail.trim(),
        });
        if (prep?.reference) {
          setLastPayRef(String(prep.reference));
          trackPendingPaymentReference(String(prep.reference), {
            gateway: 'paystack',
            productType: 'OFFLINE_CONNECT',
            buyerPhone: buyerPhone.trim(),
            buyerEmail: buyerEmail.trim(),
          });
        }

        const loaded = await ensurePaystackScript();
        if (!loaded || !(window as any).PaystackPop?.setup) {
          throw new Error('Paystack payment window could not load. Check your connection.');
        }

        await new Promise<void>((resolve, reject) => {
          const handler = (window as any).PaystackPop.setup({
            key: prep.publicKey,
            email: prep.email,
            amount: prep.amountKobo,
            currency: 'NGN',
            ref: prep.reference,
            callback: async () => {
              try {
                setStatusNote('Payment received! Generating your unique Offline PIN...');
                const vData = await postOfflineApiJson('/api/offline-connect/paystack/verify', {
                  reference: prep.reference,
                });
                if (!vData?.pin) {
                  reject(new Error(vData?.error || vData?.message || 'Paystack verification failed.'));
                  return;
                }
                clearTrackedPaymentReference(prep.reference);
                setIssuedResult({
                  pin: vData.pin,
                  startDate: vData.order?.startDate || new Date().toISOString(),
                  expiresAt: vData.order?.expiresAt || null,
                  planLabel: selectedPlan.durationLabel,
                  smsDelivered: Boolean(vData.smsDelivered),
                  emailDelivered: Boolean(vData.emailDelivered),
                });
                setPinInput(vData.pin);
                setStatusNote('Payment confirmed! PIN sent via SMS/Email.');
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            onClose: () => {
              reject(new Error('Paystack payment window closed before completion.'));
            },
          });
          handler.openIframe();
        });
        return;
      }

      if (payMethod === 'FLUTTERWAVE') {
        const prep = await postOfflineApiJson('/api/offline-connect/flutterwave/prepare', {
          planId: selectedPlan.id,
          name: buyerName.trim(),
          phone: buyerPhone.trim(),
          email: buyerEmail.trim(),
        });
        if (prep?.reference) {
          setLastPayRef(String(prep.reference));
          trackPendingPaymentReference(String(prep.reference), {
            gateway: 'flutterwave',
            productType: 'OFFLINE_CONNECT',
            buyerPhone: buyerPhone.trim(),
            buyerEmail: buyerEmail.trim(),
          });
        }

        const loaded = await ensureFlutterwaveScript();
        if (!loaded) {
          throw new Error('Flutterwave checkout script could not load.');
        }

        await new Promise<void>((resolve, reject) => {
          (window as any).FlutterwaveCheckout({
            public_key: prep.publicKey,
            tx_ref: prep.reference,
            amount: prep.amountNgn,
            currency: 'NGN',
            payment_options: 'card,banktransfer,ussd',
            customer: {
              email: buyerEmail.trim(),
              phone_number: buyerPhone.trim(),
              name: buyerName.trim(),
            },
            customizations: {
              title: 'EFADO Offline Connect Mode',
              description: `${selectedPlan.badge} - ${selectedPlan.durationLabel}`,
            },
            callback: async (response: any) => {
              try {
                const txId = response?.transaction_id || response?.id;
                const vData = await postOfflineApiJson('/api/offline-connect/flutterwave/verify', {
                  reference: prep.reference,
                  transaction_id: txId,
                });
                if (!vData?.pin) {
                  reject(new Error(vData?.error || vData?.message || 'Flutterwave verification failed.'));
                  return;
                }
                clearTrackedPaymentReference(prep.reference);
                setIssuedResult({
                  pin: vData.pin,
                  startDate: vData.order?.startDate || new Date().toISOString(),
                  expiresAt: vData.order?.expiresAt || null,
                  planLabel: selectedPlan.durationLabel,
                  smsDelivered: Boolean(vData.smsDelivered),
                  emailDelivered: Boolean(vData.emailDelivered),
                });
                setPinInput(vData.pin);
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            onclose: () => {
              reject(new Error('Flutterwave window closed before completion.'));
            },
          });
        });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Purchase could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A1D4E]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E] shadow-2xl overflow-hidden my-auto">
        {/* Deep Blue + Natural Green Header */}
        <div className="bg-gradient-to-r from-[#0A1D4E] via-[#0F3275] to-[#0A4D2E] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FDE047] text-[#0A1D4E] flex items-center justify-center shrink-0 shadow">
              <WifiOff className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">
                EFADO Offline Connect PIN
              </h2>
              <p className="text-xs text-emerald-100 font-semibold">
                One PIN unlocks BOTH Normal Mode & Offline Connect Mode (Near & Far Away)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-4 flex gap-2 border-b border-amber-200/80 pb-3 bg-[#FAF7F0]">
          <button
            type="button"
            onClick={() => {
              setTab('BUY');
              setErrorMsg(null);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-black whitespace-nowrap transition-all ${
              tab === 'BUY'
                ? 'bg-[#0A4D2E] text-white shadow'
                : 'bg-white text-[#0A1D4E] border border-[#0A1D4E]/20 hover:bg-emerald-50'
            }`}
          >
            Buy Offline PIN (5 Plans)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('ACTIVATE');
              setErrorMsg(null);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-black whitespace-nowrap transition-all ${
              tab === 'ACTIVATE'
                ? 'bg-[#0A1D4E] text-white shadow'
                : 'bg-white text-[#0A1D4E] border border-[#0A1D4E]/20 hover:bg-sky-50'
            }`}
          >
            Already Have PIN? Verify & Activate
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {statusNote && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-[#0A4D2E] text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{statusNote}</span>
            </div>
          )}

          {/* Issued PIN Confirmation Screen */}
          {issuedResult && (
            <div className="p-5 rounded-3xl bg-gradient-to-br from-[#0A4D2E] to-[#0A1D4E] text-white space-y-4 shadow-lg border-2 border-[#FDE047]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FDE047]">
                  <Sparkles className="w-4 h-4" />
                  Your Official EFADO Offline Connect PIN
                </span>
                <span className="text-xs font-bold bg-white/15 px-3 py-1 rounded-lg">
                  {issuedResult.planLabel}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-black/25 p-4 rounded-2xl border border-white/20">
                <span className="font-mono text-xl sm:text-2xl font-black tracking-wider text-[#FDE047] select-all">
                  {issuedResult.pin}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(issuedResult.pin).catch(() => {});
                    setCopiedPin(true);
                    setTimeout(() => setCopiedPin(false), 2000);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white text-[#0A1D4E] font-black text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {copiedPin ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedPin ? 'Copied!' : 'Copy PIN'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-semibold text-emerald-100">
                <div>Start Date: {new Date(issuedResult.startDate).toLocaleDateString()}</div>
                <div>
                  Expiry:{' '}
                  {issuedResult.expiresAt ? new Date(issuedResult.expiresAt).toLocaleDateString() : 'Starts on activation'}
                </div>
                <div>
                  Sent: {issuedResult.smsDelivered ? 'SMS + ' : ''}Email + On-Screen
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleActivatePin(issuedResult.pin)}
                className="w-full min-h-[48px] rounded-2xl bg-[#FDE047] hover:bg-yellow-300 text-[#0A1D4E] font-black text-sm flex items-center justify-center gap-2 shadow"
              >
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                <span>Verify Online Once (10s) & Activate This Device</span>
              </button>
            </div>
          )}

          {tab === 'BUY' ? (
            <form onSubmit={handleBuyPin} className="space-y-5">
              {/* 5 Plans Selection */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#0A1D4E] mb-2.5">
                  1. Choose Offline Connect Plan
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {OFFLINE_CONNECT_PLANS.map((plan) => {
                    const selected = plan.id === selectedPlanId;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`p-3.5 rounded-2xl text-left transition-all border-2 flex flex-col justify-between gap-2 ${
                          selected
                            ? 'bg-[#0A4D2E] text-white border-[#FDE047] shadow-lg'
                            : 'bg-[#FAF7F0] text-[#0A1D4E] border-[#0A1D4E]/15 hover:border-[#0A4D2E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              selected ? 'bg-[#FDE047] text-[#0A1D4E]' : 'bg-[#0A1D4E] text-white'
                            }`}
                          >
                            {plan.badge}
                          </span>
                          <span className="text-lg font-black tabular-nums">
                            ₦{plan.priceNgn.toLocaleString()}
                          </span>
                        </div>
                        <div>
                          <div className="font-black text-sm">{plan.durationLabel}</div>
                          <div className={`text-[11px] font-medium ${selected ? 'text-emerald-100' : 'text-slate-600'}`}>
                            {plan.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Buyer Details */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#0A1D4E] mb-2">
                  2. Your Details (For SMS, Email & Single-Device Recovery)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Full Name"
                      required
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="Phone (e.g. 0803...)"
                      required
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="Email Address"
                      required
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#0A1D4E] mb-2">
                  3. Select Payment Channel
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'PAYSTACK' as const, label: 'Paystack', icon: CreditCard },
                    { id: 'FLUTTERWAVE' as const, label: 'Flutterwave', icon: CreditCard },
                    { id: 'VOUCHER' as const, label: 'Voucher PIN', icon: Ticket },
                    { id: 'WALLET' as const, label: 'EFADO Wallet', icon: Wallet },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = payMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPayMethod(m.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 border whitespace-nowrap ${
                          active
                            ? 'bg-[#0A1D4E] text-white border-[#0A1D4E]'
                            : 'bg-white text-[#0A1D4E] border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {payMethod === 'VOUCHER' && (
                <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-amber-300 space-y-2">
                  <label className="block text-xs font-black text-[#0A1D4E]">
                    Enter Offline Voucher / Scratch Card Code (EFADO-OFFLINE-XXXX-XXXX)
                  </label>
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="EFADO-OFFLINE-ABCD-2345"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-300 font-mono text-sm font-bold text-[#0A1D4E] uppercase"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[52px] rounded-2xl bg-[#0A4D2E] hover:bg-[#083D24] text-white font-black text-base flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-[#FDE047]" />
                )}
                <span>
                  {payMethod === 'VOUCHER'
                    ? 'Redeem Voucher & Generate PIN'
                    : `Pay ₦${selectedPlan.priceNgn.toLocaleString()} (${selectedPlan.badge}) & Get PIN`}
                </span>
              </button>

              <ManualVerifyPaymentBar
                variant="pins"
                productType="OFFLINE_CONNECT"
                defaultReference={lastPayRef}
                email={buyerEmail.trim() || undefined}
                phone={buyerPhone.trim() || undefined}
                compact
                onVerified={(res) => {
                  if (res?.pin) {
                    setIssuedResult({
                      pin: res.pin,
                      startDate: new Date().toISOString(),
                      expiresAt: null,
                      planLabel: selectedPlan.durationLabel,
                    });
                    setPinInput(res.pin);
                    setErrorMsg(null);
                    setStatusNote('Payment Verified! Tap Verify Online Once & Activate This Device.');
                  }
                }}
              />
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-[#0A1D4E] font-semibold">
                Verify your <span className="font-mono font-black">EFADO-OFFLINE-XXXX-XXXX</span> PIN once
                with internet (10s max check). One PIN binds to One Device only and keeps Offline Connect
                Mode running without internet until expiry.
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-[#0A1D4E] mb-1.5">
                  Offline Connect PIN
                </label>
                <div className="relative">
                  <KeyRound className="w-5 h-5 text-[#0A4D2E] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.toUpperCase())}
                    placeholder="EFADO-OFFLINE-XXXX-XXXX"
                    className="w-full min-h-[48px] pl-11 pr-4 py-2 rounded-2xl bg-white border-2 border-[#0A1D4E]/30 focus:border-[#0A4D2E] font-mono text-base font-black text-[#0A1D4E] uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Your Name (optional)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold"
                />
                <input
                  type="tel"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="Your Phone (optional)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleActivatePin()}
                className="w-full min-h-[50px] rounded-2xl bg-[#0A1D4E] hover:bg-[#071538] text-white font-black text-base flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
              >
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5 text-[#FDE047]" />}
                <span>Verify PIN & Activate Offline Connect Mode</span>
              </button>

              <ManualVerifyPaymentBar
                variant="pins"
                productType="OFFLINE_CONNECT"
                defaultReference={lastPayRef}
                email={buyerEmail.trim() || undefined}
                phone={buyerPhone.trim() || undefined}
                compact
                onVerified={(res) => {
                  if (res?.pin) {
                    setIssuedResult({
                      pin: res.pin,
                      startDate: new Date().toISOString(),
                      expiresAt: null,
                      planLabel: selectedPlan.durationLabel,
                    });
                    setPinInput(res.pin);
                    setErrorMsg(null);
                    setStatusNote('Payment Verified! Tap Verify Online Once & Activate This Device.');
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
