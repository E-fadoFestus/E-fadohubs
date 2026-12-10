import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  KeyRound,
  Search,
  Copy,
  Check,
  RefreshCw,
  ShoppingCart,
  CheckCircle2,
  WifiOff,
  Sparkles,
} from 'lucide-react';
import { type NecoMyPinListItem } from '../../../constants/necoPinConfig';
import { getBackendUrl } from '../../../config/backend';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { ManualVerifyPaymentBar } from '../../payments/ManualVerifyPaymentBar';

const NECO_BUYER_PHONE_STORAGE_KEY = 'efado_neco_buyer_phone';
const NECO_BOUGHT_REFS_STORAGE_KEY = 'efado_neco_bought_refs';

interface NecoMyPinsPageProps {
  onBack: () => void;
  onOpenBuyPin: () => void;
  onActivatePinNow: (pin: string, name?: string, phone?: string) => void;
  initialPhone?: string;
}

export const NecoMyPinsPage: React.FC<NecoMyPinsPageProps> = ({
  onBack,
  onOpenBuyPin,
  onActivatePinNow,
  initialPhone,
}) => {
  const isOnline = useOnlineStatus();
  const [phone, setPhone] = useState<string>(() => {
    if (initialPhone) return initialPhone;
    try {
      return localStorage.getItem(NECO_BUYER_PHONE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pins, setPins] = useState<NecoMyPinListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasReadyBanner, setHasReadyBanner] = useState<boolean>(false);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const loadMyPins = useCallback(async (queryValue: string) => {
    let localRefs: string[] = [];
    try {
      const raw = localStorage.getItem(NECO_BOUGHT_REFS_STORAGE_KEY);
      localRefs = raw ? JSON.parse(raw) : [];
    } catch {
      localRefs = [];
    }

    const cleanQuery = queryValue.trim();
    if (!cleanQuery && localRefs.length === 0) {
      setPins([]);
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg('Connect to internet to fetch your purchased NECO PINs.');
      return;
    }

    const isEmail = cleanQuery.includes('@');
    const isRef =
      !isEmail &&
      (/^(EFADO|EFD|FLW|SQD|PSK|TRX|PAY)/i.test(cleanQuery) ||
        (cleanQuery.includes('-') && /[a-z]/i.test(cleanQuery)));
    const phonePayload = !isEmail && !isRef ? cleanQuery : '';
    const emailPayload = isEmail ? cleanQuery : '';
    const refPayload = isRef ? cleanQuery : '';

    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    try {
      if (phonePayload) {
        try {
          localStorage.setItem(NECO_BUYER_PHONE_STORAGE_KEY, phonePayload);
        } catch {}
      }

      const resp = await fetch(getBackendUrl('/api/neco-pins/my-pins'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phonePayload,
          email: emailPayload,
          reference: refPayload,
          references: localRefs,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.message || 'Unable to load your NECO PINs right now.');
        return;
      }
      setPins(Array.isArray(data.pins) ? data.pins : []);
      setHasReadyBanner(Boolean(data.hasReadyWebhookPin));
    } catch {
      setErrorMsg('Network error loading your NECO PINs. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMyPins(phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  useEffect(() => {
    const onFulfilled = () => {
      void loadMyPins(phone);
    };
    window.addEventListener('efado:payment-fulfilled', onFulfilled);
    return () => window.removeEventListener('efado:payment-fulfilled', onFulfilled);
  }, [loadMyPins, phone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadMyPins(phone);
  };

  const handleCopy = (pinCode: string) => {
    navigator.clipboard?.writeText(pinCode).catch(() => {});
    setCopiedPin(pinCode);
    setTimeout(() => setCopiedPin(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-[#2E1065] pb-16">
      <header className="bg-gradient-to-r from-[#4C1D95] via-[#5B21B6] to-[#4C1D95] text-white px-4 sm:px-6 py-4 shadow-md">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#FDE047]" />
                <span>MY NECO PINS (/neco/my-pins)</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-violet-100 font-semibold">
                View, Copy, and Activate your purchased EFADO NECO CBT PINs
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBuyPin}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#2E1065] text-xs font-black shadow-sm cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>BUY NECO PIN NOW</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {!isOnline && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 flex items-center gap-2.5 text-amber-950 text-xs sm:text-sm font-black">
            <WifiOff className="w-5 h-5 shrink-0 text-amber-700" />
            <span>You are offline. Connect to internet to view or activate purchased NECO PINs.</span>
          </div>
        )}

        {hasReadyBanner && (
          <div className="rounded-2xl bg-violet-50 border-2 border-violet-400 px-4 py-3.5 flex items-center gap-2.5 text-[#2E1065] text-sm font-black shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-[#5B21B6] shrink-0" />
            <span>Your NECO PIN is ready.</span>
          </div>
        )}

        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#2E1065]">
              Find Your Purchased NECO PINs by Phone, Email, or Reference
            </h2>
            <p className="text-xs font-medium text-slate-600">
              Enter your phone number, email address, or payment reference ID used during checkout.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (0803...), Email, or Payment Reference"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-bold text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] disabled:opacity-60 text-white text-sm font-black cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Checking...' : 'Load My PINs'}</span>
            </button>
          </form>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-800 text-xs font-black">
              {errorMsg}
            </div>
          )}
        </section>

        <ManualVerifyPaymentBar
          variant="pins"
          productType="EXAM_PIN"
          sector="NECO"
          phone={phone.includes('@') ? undefined : phone.trim() || undefined}
          email={phone.includes('@') ? phone.trim() : undefined}
          onVerified={(res) => {
            if (res?.pin) setHasReadyBanner(true);
            void loadMyPins(res?.reference || phone);
          }}
        />

        <section className="space-y-3">
          {loading && pins.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-sm font-bold text-slate-500">
              Loading your NECO PINs...
            </div>
          ) : pins.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-amber-500 mx-auto" />
              <p className="text-sm font-black text-[#2E1065]">
                {hasSearched
                  ? 'No purchased NECO PINs found for this phone number yet.'
                  : 'Enter your phone number above to check your NECO PINs.'}
              </p>
              <button
                type="button"
                onClick={onOpenBuyPin}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] text-white text-xs sm:text-sm font-black cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-[#FDE047]" />
                <span>BUY NECO PIN NOW</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {pins.map((item) => {
                const statusLabel =
                  item.status === 'ACTIVE'
                    ? 'Active'
                    : item.status === 'SOLD'
                    ? 'Sold — Ready to Activate'
                    : item.status === 'EXPIRED'
                    ? 'Expired'
                    : 'Unused';
                const statusStyle =
                  item.status === 'ACTIVE'
                    ? 'bg-sky-100 text-sky-900 border-sky-200'
                    : item.status === 'SOLD'
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
                    : item.status === 'EXPIRED'
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : 'bg-violet-100 text-[#4C1D95] border-violet-200';
                const expiryDisplay = item.expiresAt
                  ? new Date(item.expiresAt).toLocaleDateString('en-NG', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : `Starts on activation (${item.durationDays} ${item.durationDays === 1 ? 'day' : 'days'})`;

                return (
                  <div
                    key={item.paystackReference}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base sm:text-lg font-black text-[#4C1D95] select-all">
                          {item.pin}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${statusStyle}`}
                        >
                          {statusLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[11px] font-black">
                          {item.type} PIN
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-600">
                        <span>
                          Price: <strong className="text-[#2E1065]">₦{Number(item.priceNgn).toLocaleString()}</strong>
                        </span>
                        <span>
                          Plan: <strong className="text-[#2E1065]">{item.durationLabel}</strong>
                        </span>
                        <span>
                          Expiry: <strong className="text-[#2E1065]">{expiryDisplay}</strong>
                        </span>
                      </div>

                      <p className="text-[11px] font-mono text-slate-400">
                        Ref: {item.paystackReference} • Buyer: {item.buyerName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.pin)}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedPin === item.pin ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#5B21B6]" />
                            <span>COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>COPY</span>
                          </>
                        )}
                      </button>

                      {item.status !== 'EXPIRED' && (
                        <button
                          type="button"
                          onClick={() => onActivatePinNow(item.pin, item.buyerName, phone.trim())}
                          className="px-4 py-2.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <KeyRound className="w-3.5 h-3.5 text-[#FDE047]" />
                          <span>ACTIVATE</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
