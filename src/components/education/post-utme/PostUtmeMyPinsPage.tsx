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
import { type PostUtmeMyPinListItem } from '../../../constants/postUtmePinConfig';
import { getBackendUrl } from '../../../config/backend';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { ManualVerifyPaymentBar } from '../../payments/ManualVerifyPaymentBar';

const POST_UTME_BUYER_PHONE_STORAGE_KEY = 'efado_post_utme_buyer_phone';
const POST_UTME_BOUGHT_REFS_STORAGE_KEY = 'efado_post_utme_bought_refs';

interface PostUtmeMyPinsPageProps {
  onBack: () => void;
  onOpenBuyPin: () => void;
  onActivatePinNow: (pin: string, name?: string, phone?: string) => void;
  initialPhone?: string;
}

export const PostUtmeMyPinsPage: React.FC<PostUtmeMyPinsPageProps> = ({
  onBack,
  onOpenBuyPin,
  onActivatePinNow,
  initialPhone,
}) => {
  const isOnline = useOnlineStatus();
  const [phone, setPhone] = useState<string>(() => {
    if (initialPhone) return initialPhone;
    try {
      return localStorage.getItem(POST_UTME_BUYER_PHONE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pins, setPins] = useState<PostUtmeMyPinListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasReadyBanner, setHasReadyBanner] = useState<boolean>(false);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const loadMyPins = useCallback(async (queryValue: string) => {
    let localRefs: string[] = [];
    try {
      const raw = localStorage.getItem(POST_UTME_BOUGHT_REFS_STORAGE_KEY);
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
      setErrorMsg('Connect to internet to fetch your purchased Post-UTME PINs.');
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
          localStorage.setItem(POST_UTME_BUYER_PHONE_STORAGE_KEY, phonePayload);
        } catch {}
      }

      const resp = await fetch(getBackendUrl('/api/post-utme-pins/my-pins'), {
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
        setErrorMsg(data?.message || 'Unable to load your Post-UTME PINs right now.');
        return;
      }
      setPins(Array.isArray(data.pins) ? data.pins : []);
      setHasReadyBanner(Boolean(data.hasReadyWebhookPin));
    } catch {
      setErrorMsg('Network error loading your Post-UTME PINs. Check your internet connection.');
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
    <div className="min-h-screen bg-[#F3F6FA] text-[#0A1D4E] pb-16">
      <header className="bg-gradient-to-r from-[#0A4D2E] via-[#0F693F] to-[#0A4D2E] text-white px-4 sm:px-6 py-4 shadow-md">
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
                <span>MY POST-UTME PINS (/post-utme/my-pins)</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-emerald-100 font-semibold">
                View, Copy, and Activate your purchased EFADO Post-UTME CBT PINs
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBuyPin}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] text-xs font-black shadow-sm cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>
              {(() => {
                try {
                  return sessionStorage.getItem('efado_post_utme_buy_sub_sector') === 'POSTUTME_POLY'
                    ? 'BUY POST UTME POLYTECHNIC PIN'
                    : 'BUY POST UTME UNIVERSITY PIN';
                } catch {
                  return 'BUY POST UTME PIN NOW';
                }
              })()}
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {!isOnline && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 flex items-center gap-2.5 text-amber-950 text-xs sm:text-sm font-black">
            <WifiOff className="w-5 h-5 shrink-0 text-amber-700" />
            <span>You are offline. Connect to internet to view or activate purchased Post-UTME PINs.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <label className="block text-xs font-black uppercase tracking-wider text-slate-600">
            Find PINs by Phone, Email, or Payment Reference
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (0803...), Email, or Payment Reference"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Searching...' : 'Load My PINs'}</span>
            </button>
          </div>
        </form>

        <ManualVerifyPaymentBar
          variant="pins"
          productType="EXAM_PIN"
          sector={(() => {
            try {
              return sessionStorage.getItem('efado_post_utme_buy_sub_sector') === 'POSTUTME_POLY'
                ? 'POSTUTME_POLY'
                : 'POSTUTME_UNI';
            } catch {
              return 'POST_UTME';
            }
          })()}
          phone={phone.includes('@') ? undefined : phone.trim() || undefined}
          email={phone.includes('@') ? phone.trim() : undefined}
          onVerified={(res) => {
            if (res?.pin) setHasReadyBanner(true);
            void loadMyPins(res?.reference || phone);
          }}
        />

        {hasReadyBanner && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-4 py-3 flex items-center gap-2.5 text-emerald-950 text-xs sm:text-sm font-black">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Your Post-UTME PIN is ready! Tap Activate PIN Now to unlock all 36 schools.</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-black text-rose-800">
            {errorMsg}
          </div>
        )}

        <div className="space-y-3">
          {pins.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3">
              <KeyRound className="w-10 h-10 text-slate-300 mx-auto" />
              <h2 className="text-base font-black text-[#0A1D4E]">
                {hasSearched ? 'No Post-UTME PINs found for this phone number yet' : 'Enter your phone number to view purchased PINs'}
              </h2>
              <p className="text-xs font-medium text-slate-600 max-w-md mx-auto">
                Paid via Paystack? Enter the exact phone number used during checkout, or buy a new Single, Bundle, or Centre Post-UTME PIN.
              </p>
              <button
                type="button"
                onClick={onOpenBuyPin}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs font-black cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>
                  {(() => {
                    try {
                      return sessionStorage.getItem('efado_post_utme_buy_sub_sector') === 'POSTUTME_POLY'
                        ? 'BUY POST UTME POLYTECHNIC PIN'
                        : 'BUY POST UTME UNIVERSITY PIN';
                    } catch {
                      return 'BUY POST-UTME PIN NOW';
                    }
                  })()}
                </span>
              </button>
            </div>
          ) : (
            pins.map((item) => (
              <div
                key={`${item.pin}-${item.createdAt}`}
                className="bg-white rounded-3xl border-2 border-emerald-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base sm:text-lg font-black text-[#0A4D2E] tracking-wider">
                      {item.pin}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-black uppercase ${
                        item.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'SOLD'
                            ? 'bg-indigo-100 text-indigo-900'
                            : item.status === 'UNUSED'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.status === 'SOLD' ? 'SOLD — READY TO ACTIVATE' : item.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-700">
                    {item.durationLabel} · ₦{Number(item.priceNgn || 0).toLocaleString()} · {item.type}
                    {item.type === 'CENTRE' ? ` (${item.usedCount}/${item.maxStudents} seats)` : ''}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    Issued {item.paidAt ? new Date(item.paidAt).toLocaleString('en-NG') : new Date(item.createdAt).toLocaleString('en-NG')}
                    {item.paystackReference ? ` · Ref: ${item.paystackReference}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.pin)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black cursor-pointer"
                  >
                    {copiedPin === item.pin ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy PIN</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onActivatePinNow(item.pin, item.buyerName || '', phone)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs font-black cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FDE047]" />
                    <span>Activate PIN</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};
