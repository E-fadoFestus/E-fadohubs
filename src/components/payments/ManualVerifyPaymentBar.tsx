import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Copy, ExternalLink, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { auth } from '../../firebase';
import { clearTrackedPaymentReference } from '../../hooks/useAutoRetryPendingPayments';

export type ManualVerifyVariant = 'wallet' | 'pins' | 'classes' | 'checkout';

interface ManualVerifyPaymentBarProps {
  variant: ManualVerifyVariant;
  defaultReference?: string;
  productType?: string;
  sector?: string;
  email?: string;
  phone?: string;
  compact?: boolean;
  onVerified?: (result: any) => void;
}

const BUTTON_LABELS: Record<ManualVerifyVariant, string> = {
  wallet: 'I PAID, VERIFY MY PAYMENT',
  pins: 'I PAID, VERIFY MY PIN',
  classes: 'I PAID, VERIFY MY ACCESS',
  checkout: 'I PAID, VERIFY MY PAYMENT',
};

const TITLE_LABELS: Record<ManualVerifyVariant, string> = {
  wallet: 'Already Paid & Wallet Still Pending?',
  pins: 'Paid & Waiting For Your PIN?',
  classes: 'Paid & Waiting For Your Class Access?',
  checkout: 'Paid at Bank & Not Redirected?',
};

export const ManualVerifyPaymentBar: React.FC<ManualVerifyPaymentBarProps> = ({
  variant,
  defaultReference = '',
  productType,
  sector,
  email,
  phone,
  compact = false,
  onVerified,
}) => {
  const [reference, setReference] = useState(defaultReference);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (defaultReference && !reference) {
      setReference(defaultReference);
    }
  }, [defaultReference]);

  useEffect(() => {
    const onFulfilled = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (detail?.reference && reference && detail.reference === reference.trim()) {
        setResult(detail);
        onVerified?.(detail);
      }
    };
    window.addEventListener('efado:payment-fulfilled', onFulfilled);
    return () => window.removeEventListener('efado:payment-fulfilled', onFulfilled);
  }, [reference, onVerified]);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanRef = reference.trim();
    if (!cleanRef) {
      setResult({
        ok: false,
        status: 'ERROR',
        message: 'Please paste your Payment Reference ID first.',
      });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const resp = await fetch('/api/payments/verify-and-fulfill', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          reference: cleanRef,
          productType,
          sector,
          email,
          phone,
        }),
      });
      const data = await resp.json().catch(() => ({
        ok: false,
        status: 'ERROR',
        message: 'Server returned an unexpected response. Please try again.',
      }));

      setResult(data);
      if (data?.ok) {
        clearTrackedPaymentReference(cleanRef);
        try {
          window.dispatchEvent(new CustomEvent('efado:payment-fulfilled', { detail: data }));
        } catch {
          // Non-fatal
        }
        onVerified?.(data);
      }
    } catch {
      setResult({
        ok: false,
        status: 'ERROR',
        message: 'Network timeout while contacting EFADO verification server. Please retry.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (value: string) => {
    try {
      navigator.clipboard?.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const buttonText = BUTTON_LABELS[variant];

  return (
    <div
      className={`rounded-2xl border border-[#0B1F3A]/15 bg-[#FDFBF7] text-[#0B1F3A] shadow-sm ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-2.5 mb-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs sm:text-sm font-black tracking-tight text-[#0B1F3A]">
            {TITLE_LABELS[variant]}
          </h4>
          <p className="text-[11px] text-slate-600 leading-snug">
            Paste your Payment Reference ID below to verify directly with Paystack, Flutterwave, or Squad and activate your access immediately.
          </p>
        </div>
      </div>

      <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="e.g. EFADO-FUND-6yAWBwVK-1796831611467"
          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-mono text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#0B1F3A]"
          aria-label="Payment Reference ID"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-[11px] sm:text-xs font-black uppercase tracking-wide flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              VERIFYING...
            </>
          ) : (
            buttonText
          )}
        </button>
      </form>

      {result && (
        <div
          className={`mt-3 rounded-xl border p-3 text-xs ${
            result.ok
              ? 'bg-[#15803D]/10 border-[#15803D]/30 text-[#14532D]'
              : result.status === 'NOT_PAID' || result.status === 'PENDING'
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <div className="flex items-start gap-2">
            {result.ok ? (
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
            ) : result.status === 'NOT_PAID' || result.status === 'PENDING' ? (
              <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="font-black text-xs sm:text-sm">
                {result.alreadyVerified
                  ? 'Already Verified'
                  : result.message || 'Verification updated'}
              </p>

              {result.pin && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#15803D]/25 rounded-lg px-2.5 py-2">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-500">
                      {result.exam || result.productType || 'Issued PIN'}
                    </span>
                    <span className="font-mono font-black text-sm text-[#0B1F3A] select-all">
                      {result.pin}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(result.pin)}
                    className="px-2.5 py-1 rounded-lg bg-[#0B1F3A] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'COPIED' : 'COPY PIN'}
                  </button>
                </div>
              )}

              {(result.classCode || result.classTime) && (
                <div className="bg-white border border-[#15803D]/25 rounded-lg px-2.5 py-2 space-y-1">
                  {result.classLabel && (
                    <div className="text-[11px] font-bold text-[#0B1F3A]">{result.classLabel}</div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    {result.classTime && (
                      <span className="font-bold text-[#15803D]">
                        Class Time: {result.classTime}
                      </span>
                    )}
                    {result.classCode && (
                      <span className="font-mono font-black text-[#0B1F3A]">
                        Code: {result.classCode}
                      </span>
                    )}
                  </div>
                  {result.joinLink && (
                    <a
                      href={result.joinLink}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1F3A] underline"
                    >
                      Open Live Class <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {result.newBalance !== undefined && result.newBalance !== null && (
                <div className="bg-white border border-[#15803D]/25 rounded-lg px-2.5 py-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-600">Updated Wallet Balance</span>
                  <span className="font-mono font-black text-sm text-[#15803D]">
                    {result.currency || 'NGN'} {Number(result.newBalance).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
