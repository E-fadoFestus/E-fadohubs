import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2, ArrowRight, Wallet, RefreshCw, Check, Copy } from 'lucide-react';
import { auth, db, doc, setDoc } from '../firebase';
import { formatCurrencyAmount } from '../constants/walletCurrencies';
import { extractErrorMessage, readResponseSafely } from '../utils/errorFormat';
import { ManualVerifyPaymentBar } from './payments/ManualVerifyPaymentBar';
import { clearTrackedPaymentReference } from '../hooks/useAutoRetryPendingPayments';

interface PaymentCallbackProps {
  onGoToWallet?: () => void;
}

interface JambCallbackResult {
  mode: 'seminar' | 'master';
  code: string;
  classTime?: string;
  classLabel?: string;
  minutesPerDay: number;
  days: number;
}

export const PaymentCallback: React.FC<PaymentCallbackProps> = ({ onGoToWallet }) => {
  const [reference, setReference] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [currency, setCurrency] = useState<string>('NGN');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jambResult, setJambResult] = useState<JambCallbackResult | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('reference') || params.get('trxref') || '';
    setReference(ref);

    if (!ref) {
      setLoading(false);
      setErrorMessage('Missing payment transaction reference in URL.');
      return;
    }

    let isMounted = true;

    async function verify() {
      try {
        let token = '';
        if (auth.currentUser) {
          token = await auth.currentUser.getIdToken();
        } else if (auth.authStateReady) {
          await auth.authStateReady();
          if (auth.currentUser) {
            token = await auth.currentUser.getIdToken();
          }
        }

        const res = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(ref)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });

        const { data, rawText } = await readResponseSafely(res);

        if (!isMounted) return;

        if (res.ok && data?.success && data?.credited !== false) {
          clearTrackedPaymentReference(ref);
          setSuccess(true);
          setAmount(data.amount || null);
          setCurrency(data.currency || 'NGN');

          try {
            const pendingRaw = localStorage.getItem('efado_pending_jamb_payment');
            if (pendingRaw) {
              const pending = JSON.parse(pendingRaw);
              const uid = auth.currentUser?.uid || 'guest';
              const mode: 'seminar' | 'master' = pending?.mode === 'master' ? 'master' : 'seminar';
              const daysCount = Number(pending?.days) || 5;
              const minsCount = Number(pending?.minutesPerDay) || 60;
              const classTime = pending?.classTime || data?.classTime || '8AM';
              let code = data?.classCode || `EFADO-1HR-8AM-${Math.floor(1000 + Math.random() * 9000)}`;
              let groupId = data?.groupId || pending?.groupId || 'CLASS-1HR-8AM';
              let classLabel = data?.classLabel || `Class ${groupId.replace('CLASS-', '')}`;

              if (token && pending?.classTime && !data?.classCode) {
                try {
                  const enrollRes = await fetch('/api/class-groups/enroll', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                      minutesPerDay: minsCount,
                      daysCount,
                      classTime,
                      currency: String(pending?.currency || data.currency || 'NGN'),
                      mode,
                      gateway: 'paystack',
                      reference: ref,
                      studentName: pending?.name || auth.currentUser?.displayName || 'JAMB Student',
                      studentPhone: pending?.phone || ''
                    })
                  });
                  const enrollJson = await enrollRes.json().catch(() => null);
                  if (enrollRes.ok && enrollJson?.success && enrollJson?.code) {
                    code = enrollJson.code;
                    groupId = enrollJson.groupId || groupId;
                    classLabel = enrollJson.classLabel || classLabel;
                  }
                } catch {}
              }

              const passesKey = 'efado_jamb_seminar_passes';
              const existingRaw = localStorage.getItem(passesKey);
              const existingList = existingRaw ? JSON.parse(existingRaw) : [];
              const arr = Array.isArray(existingList) ? existingList : [];
              const passRecord = {
                code,
                groupId,
                classLabel,
                classTime,
                name: pending?.name || auth.currentUser?.displayName || 'JAMB Student',
                phone: pending?.phone || '',
                email: auth.currentUser?.email || '',
                userId: uid,
                paid: true,
                mode,
                seminarTopic: pending?.seminarTopic || `${classLabel} (Maths Speed Tactics)`,
                minutesPerDay: minsCount,
                days: daysCount,
                amount: Number(pending?.amount || data.amount || 0),
                currency: String(pending?.currency || data.currency || 'NGN'),
                paymentMethod: 'paystack',
                reference: ref,
                createdAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + daysCount * 24 * 60 * 60 * 1000).toISOString(),
              };

              if (mode === 'master') {
                localStorage.setItem(`efado_jamb_master_paid_${uid}`, 'true');
              } else {
                const updated = [passRecord, ...arr.filter((x: any) => x?.code !== code)];
                localStorage.setItem(passesKey, JSON.stringify(updated));
              }

              if (auth.currentUser) {
                await setDoc(doc(db, 'jamb_seminar_passes', code), passRecord, { merge: true }).catch(() => {});
              }

              localStorage.removeItem('efado_pending_jamb_payment');
              if (isMounted) {
                setJambResult({ mode, code, classTime, classLabel, minutesPerDay: minsCount, days: daysCount });
              }
            }
          } catch {}
        } else {
          // Universal Plan B central engine fallback (works for Paystack/Flutterwave/Squad & all products)
          try {
            const engRes = await fetch('/api/payments/verify-and-fulfill', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({ reference: ref }),
            });
            const engJson = await engRes.json().catch(() => null);
            if (!isMounted) return;
            if (engRes.ok && engJson?.ok) {
              clearTrackedPaymentReference(ref);
              setSuccess(true);
              setAmount(engJson.amount || null);
              setCurrency(engJson.currency || 'NGN');
              if (engJson.classCode || engJson.classTime) {
                setJambResult({
                  mode: 'seminar',
                  code: engJson.classCode || '',
                  classTime: engJson.classTime,
                  classLabel: engJson.classLabel,
                  minutesPerDay: 60,
                  days: 5,
                });
              }
              return;
            }
            setSuccess(false);
            setErrorMessage(
              engJson?.message || extractErrorMessage(data ?? rawText, 'Payment verification could not be confirmed.')
            );
          } catch {
            console.error('Paystack verify error:', res.status, data ?? rawText);
            setSuccess(false);
            setErrorMessage(
              extractErrorMessage(data ?? rawText, 'Payment verification could not be confirmed.')
            );
          }
        }
      } catch (err: any) {
        if (!isMounted) return;
        console.error('Paystack verify error:', err);
        setSuccess(false);
        setErrorMessage(extractErrorMessage(err, 'Network error verifying payment.'));
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    verify();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleWalletNav = () => {
    if (onGoToWallet) {
      onGoToWallet();
    } else {
      window.location.href = '/#wallet';
    }
  };

  if (!loading && success && jambResult) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-white rounded-[2rem] border border-sky-100 p-6 sm:p-8 shadow-lg text-center space-y-5">
          <div className="w-20 h-20 rounded-full border-4 border-[#10B981] bg-emerald-50 flex items-center justify-center mx-auto">
            <Check className="w-10 h-10 text-[#10B981] stroke-[3]" />
          </div>

          <div>
            <h1 className="text-3xl font-black text-[#0F9D58] leading-tight">
              Payment
              <br />
              Successful!
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-2">
              Your payment is complete
            </p>
          </div>

          {jambResult.mode === 'seminar' ? (
            <>
              <div className="rounded-2xl border-2 border-dashed border-[#D6B15E] bg-[#FFF8E6] px-4 py-5 space-y-1.5">
                <p className="text-xs font-extrabold tracking-wider text-[#6B5B35] uppercase">
                  YOUR SEMINAR CODE:
                </p>
                <p className="text-2xl sm:text-3xl font-black text-[#0A1D4E] tracking-wide">
                  {jambResult.code}
                </p>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                Save this code to enter class ({jambResult.minutesPerDay} Mins · {jambResult.days} {jambResult.days === 1 ? 'Day' : 'Days'}
                {jambResult.classTime ? ` · Class Time: ${jambResult.classTime}` : ''})
              </p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(jambResult.code);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2500);
                }}
                className="w-full min-h-[50px] py-3 px-5 rounded-2xl border-2 border-[#0066F5] bg-white hover:bg-sky-50 text-[#0066F5] text-base font-black flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {copiedCode ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </>
          ) : (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <p className="text-sm font-bold text-emerald-900">
                Master Exam is now unlocked for you!
              </p>
            </div>
          )}

          <div className="text-left">
            <ManualVerifyPaymentBar variant="checkout" defaultReference={reference} compact />
          </div>

          <button
            type="button"
            onClick={() => {
              window.location.href = '/';
            }}
            className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-base font-black shadow-md transition-all cursor-pointer"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        
        {loading && (
          <div className="space-y-4 py-8">
            <Loader2 className="w-16 h-16 text-emerald-500 animate-spin mx-auto" />
            <h2 className="text-xl font-black uppercase tracking-wider text-slate-100">
              Confirming Payment...
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Ref: {reference}
            </p>
          </div>
        )}

        {!loading && success && (
          <div className="space-y-6 animate-in fade-in zoom-in-95">
            <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/30">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white">
                Payment Confirmed!
              </h2>
              <p className="text-3xl font-black text-emerald-400 font-mono">
                {amount !== null ? formatCurrencyAmount(amount, currency) : 'Funds'}
              </p>
              <p className="text-xs text-slate-300 font-medium">
                added to your EFADO {currency} Deposit Pocket.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <div className="text-left">
                <ManualVerifyPaymentBar variant="checkout" defaultReference={reference} compact />
              </div>

              <button
                type="button"
                onClick={handleWalletNav}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-lg shadow-emerald-900/50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                <span>Go to Wallet</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {!loading && !success && (
          <div className="space-y-6 animate-in fade-in zoom-in-95">
            <div className="w-20 h-20 bg-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto border-2 border-rose-500/30">
              <XCircle className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase tracking-tight text-rose-400">
                Payment Failed
              </h2>
              <p className="text-xs text-rose-200">
                {errorMessage || 'The payment could not be completed.'}
              </p>
            </div>

            <div className="text-left">
              <ManualVerifyPaymentBar
                variant="checkout"
                defaultReference={reference}
                compact
                onVerified={(res) => {
                  if (res?.ok) {
                    setSuccess(true);
                    setAmount(res.amount ?? null);
                    setCurrency(res.currency || 'NGN');
                  }
                }}
              />
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-black uppercase tracking-widest text-xs rounded-2xl transition-all border border-slate-700 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </button>

              <button
                type="button"
                onClick={handleWalletNav}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                <span>Go to Wallet</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
