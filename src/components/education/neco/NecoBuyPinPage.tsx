import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  KeyRound,
  User,
  Building2,
  ShieldCheck,
  WifiOff,
  AlertCircle,
  Loader2,
  MessageCircle,
  Smartphone,
  RefreshCw,
  CreditCard,
  ListChecks,
} from 'lucide-react';
import { doc, onSnapshot, db } from '../../../firebase';
import {
  DEFAULT_NECO_PIN_PRICING,
  getNecoCentrePackagesWithPricing,
  getNecoSinglePackagesWithPricing,
  mergeNecoPinPricing,
  type NecoPinPricingSettings,
  type NecoPinType,
} from '../../../constants/necoPinConfig';
import { getBackendUrl } from '../../../config/backend';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { ExamPaymentMethodsModule } from '../payments/ExamPaymentMethodsModule';
import { getOrCreateNecoDeviceId, saveLocalNecoPinActivation } from '../../../utils/necoPinActivation';
import { ManualVerifyPaymentBar } from '../../payments/ManualVerifyPaymentBar';
import { trackPendingPaymentReference, clearTrackedPaymentReference } from '../../../hooks/useAutoRetryPendingPayments';
import { triggerEduChatConnectPopup } from '../../../utils/eduNexusConnectBus';

// LIVE PAYSTACK - DO NOT SWITCH TO TEST MODE (Uses same Paystack Live bank as JAMB & WAEC)

const NECO_PENDING_REF_STORAGE_KEY = 'efado_neco_pending_paystack_ref';
const NECO_BUYER_PHONE_STORAGE_KEY = 'efado_neco_buyer_phone';
const NECO_BOUGHT_REFS_STORAGE_KEY = 'efado_neco_bought_refs';

interface NecoBuyPinPageProps {
  onBack: () => void;
  onOpenMyPins: (prefillPhone?: string) => void;
  onActivatePinNow: (pin: string, name?: string, phone?: string) => void;
  onOpenNexusConnect?: () => void;
  defaultName?: string;
  initialPackageId?: string;
}

type CheckoutViewState = 'form' | 'processing' | 'checking_network' | 'success' | 'cancelled' | 'failed';

interface PendingCheckoutRecord {
  reference: string;
  name: string;
  phone: string;
  packageId: string;
  amountNgn: number;
}

function saveLocalBuyerTracking(phone: string, reference: string, pending?: PendingCheckoutRecord | null) {
  try {
    if (phone) localStorage.setItem(NECO_BUYER_PHONE_STORAGE_KEY, phone);
    if (reference) {
      const existingRaw = localStorage.getItem(NECO_BOUGHT_REFS_STORAGE_KEY);
      const existing: string[] = existingRaw ? JSON.parse(existingRaw) : [];
      if (!existing.includes(reference)) {
        localStorage.setItem(NECO_BOUGHT_REFS_STORAGE_KEY, JSON.stringify([reference, ...existing].slice(0, 30)));
      }
    }
    if (pending) {
      localStorage.setItem(NECO_PENDING_REF_STORAGE_KEY, JSON.stringify(pending));
    } else if (pending === null) {
      localStorage.removeItem(NECO_PENDING_REF_STORAGE_KEY);
    }
  } catch {
    // Non-fatal storage error
  }
}

function loadPaystackInlineScript(): Promise<boolean> {
  // LIVE PAYSTACK - DO NOT SWITCH TO TEST MODE
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as any).PaystackPop && typeof (window as any).PaystackPop.setup === 'function') {
      return resolve(true);
    }

    const existing = document.querySelector('script[src*="js.paystack.co/v1/inline.js"]') as HTMLScriptElement | null;
    if (existing) {
      let ticks = 0;
      const timer = setInterval(() => {
        ticks += 1;
        if ((window as any).PaystackPop && typeof (window as any).PaystackPop.setup === 'function') {
          clearInterval(timer);
          resolve(true);
        } else if (ticks >= 40) {
          clearInterval(timer);
          resolve(false);
        }
      }, 150);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => {
      resolve(Boolean((window as any).PaystackPop && typeof (window as any).PaystackPop.setup === 'function'));
    };
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export const NecoBuyPinPage: React.FC<NecoBuyPinPageProps> = ({
  onBack,
  onOpenMyPins,
  onActivatePinNow,
  onOpenNexusConnect,
  defaultName = '',
  initialPackageId,
}) => {
  const isOnline = useOnlineStatus();

  const resolvedInitialPkgId = React.useMemo(() => {
    if (initialPackageId) return initialPackageId;
    try {
      return sessionStorage.getItem('efado_selected_buy_package_id') || '';
    } catch {
      return '';
    }
  }, [initialPackageId]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        sessionStorage.removeItem('efado_selected_buy_package_id');
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, []);

  const [pricing, setPricing] = useState<NecoPinPricingSettings>(() =>
    mergeNecoPinPricing(DEFAULT_NECO_PIN_PRICING)
  );
  const [serverPublicKey, setServerPublicKey] = useState<string>('');
  const [secretConfigured, setSecretConfigured] = useState<boolean>(true);
  const [loadingConfig, setLoadingConfig] = useState<boolean>(true);

  const [activeTab, setActiveTab] = useState<NecoPinType>(
    resolvedInitialPkgId.startsWith('centre_') ? 'CENTRE' : 'SINGLE'
  );
  const [selectedSinglePkgId, setSelectedSinglePkgId] = useState<string>(
    resolvedInitialPkgId && !resolvedInitialPkgId.startsWith('centre_') ? resolvedInitialPkgId : 'single_30d'
  );
  const [selectedCentrePkgId, setSelectedCentrePkgId] = useState<string>(
    resolvedInitialPkgId.startsWith('centre_') ? resolvedInitialPkgId : 'centre_10'
  );

  const [buyerName, setBuyerName] = useState<string>(defaultName);
  const [buyerPhone, setBuyerPhone] = useState<string>(() => {
    try {
      return localStorage.getItem(NECO_BUYER_PHONE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [buyerEmail, setBuyerEmail] = useState<string>('');

  const [viewState, setViewState] = useState<CheckoutViewState>('form');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeReference, setActiveReference] = useState<string>('');
  const [issuedPin, setIssuedPin] = useState<string>('');
  const [copiedPin, setCopiedPin] = useState<boolean>(false);
  const [pendingRecovery, setPendingRecovery] = useState<PendingCheckoutRecord | null>(() => {
    try {
      const raw = localStorage.getItem(NECO_PENDING_REF_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PendingCheckoutRecord) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const resp = await fetch(getBackendUrl('/api/neco-pins/buy-config'));
        const data = await resp.json().catch(() => ({}));
        if (!active) return;
        if (resp.ok && data?.ok) {
          if (data.pricing) setPricing(mergeNecoPinPricing(data.pricing));
          if (data.publicKey) setServerPublicKey(String(data.publicKey));
          setSecretConfigured(Boolean(data.secretConfigured));
        }
      } catch {
        // Offline / fallback uses cached defaults
      } finally {
        if (active) setLoadingConfig(false);
      }
    })();

    const unsubPricing = onSnapshot(
      doc(db, 'neco_cbt_settings', 'pin_pricing'),
      (snap) => {
        if (snap.exists()) {
          setPricing(mergeNecoPinPricing(snap.data() as Partial<NecoPinPricingSettings>));
        }
      },
      () => {}
    );

    const unsubNecoPub = onSnapshot(
      doc(db, 'neco_cbt_settings', 'paystack_config'),
      (snap) => {
        if (snap.exists()) {
          const pub = String(snap.data()?.publicKey || '').trim();
          if (pub && !pub.startsWith('pk_test_')) {
            setServerPublicKey(pub);
          }
        }
      },
      () => {}
    );

    // Fallback to shared Paystack live public key from WAEC / JAMB settings if NECO override isn't set
    const unsubWaecPub = onSnapshot(
      doc(db, 'waec_cbt_settings', 'paystack_config'),
      (snap) => {
        if (snap.exists()) {
          const pub = String(snap.data()?.publicKey || '').trim();
          if (pub && !pub.startsWith('pk_test_')) {
            setServerPublicKey((prev) => prev || pub);
          }
        }
      },
      () => {}
    );

    const unsubJambPub = onSnapshot(
      doc(db, 'jamb_cbt_settings', 'paystack_config'),
      (snap) => {
        if (snap.exists()) {
          const pub = String(snap.data()?.publicKey || '').trim();
          if (pub && !pub.startsWith('pk_test_')) {
            setServerPublicKey((prev) => prev || pub);
          }
        }
      },
      () => {}
    );

    return () => {
      active = false;
      unsubPricing();
      unsubNecoPub();
      unsubWaecPub();
      unsubJambPub();
    };
  }, []);

  const singlePackages = useMemo(() => getNecoSinglePackagesWithPricing(pricing), [pricing]);
  const centrePackages = useMemo(() => getNecoCentrePackagesWithPricing(pricing), [pricing]);

  const selectedPackage = useMemo(() => {
    if (activeTab === 'SINGLE') {
      return singlePackages.find((p) => p.id === selectedSinglePkgId) || singlePackages[1];
    }
    return centrePackages.find((p) => p.id === selectedCentrePkgId) || centrePackages[0];
  }, [activeTab, singlePackages, centrePackages, selectedSinglePkgId, selectedCentrePkgId]);

  const resolvedLivePublicKey = useMemo(() => {
    // LIVE PAYSTACK - DO NOT SWITCH TO TEST MODE
    const candidate = (
      serverPublicKey ||
      import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ||
      (typeof window !== 'undefined' ? (window as any).__PAYSTACK_PUBLIC_KEY__ : '') ||
      ''
    ).trim();
    if (!candidate || candidate.startsWith('pk_test_')) return '';
    return candidate;
  }, [serverPublicKey]);

  const verifyReferenceOnServer = useCallback(
    async (reference: string, fallbackName?: string, fallbackPhone?: string) => {
      setViewState('checking_network');
      setErrorMsg(null);
      setActiveReference(reference);

      try {
        const resp = await fetch(getBackendUrl('/api/neco-pins/paystack/verify'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference }),
        });
        const data = await resp.json().catch(() => ({}));

        if (resp.ok && data?.ok && data?.pin) {
          setIssuedPin(String(data.pin));
          setViewState('success');
          setPendingRecovery(null);
          clearTrackedPaymentReference(reference);
          saveLocalBuyerTracking(fallbackPhone || buyerPhone, reference, null);
          triggerEduChatConnectPopup({
            phone: fallbackPhone || buyerPhone,
            email: buyerEmail,
            name: fallbackName || buyerName,
            pin: String(data.pin),
            sector: 'NECO',
            source: 'PAYSTACK_BUY_PIN',
          });
          return;
        }

        if (data?.networkError || resp.status >= 500) {
          setViewState('checking_network');
          setErrorMsg('Checking payment... Please wait. Do not pay again.');
          return;
        }

        setViewState('failed');
        setErrorMsg(
          data?.message || 'Payment not confirmed. If money was deducted, contact support with reference.'
        );
      } catch {
        setViewState('checking_network');
        setErrorMsg('Checking payment... Please wait. Do not pay again.');
      }
      void fallbackName;
    },
    [buyerPhone, buyerEmail, buyerName]
  );

  const handlePayWithPaystack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setErrorMsg('Connect to internet to buy a NECO PIN with Paystack.');
      return;
    }

    const cleanName = buyerName.trim();
    const cleanPhone = buyerPhone.trim();
    const cleanEmail = buyerEmail.trim();

    if (cleanName.length < 2) {
      setErrorMsg(
        activeTab === 'CENTRE' ? 'Please enter your Centre / School Name.' : 'Please enter your Name.'
      );
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid Phone Number.');
      return;
    }
    if (activeTab === 'CENTRE' && (!cleanEmail || !cleanEmail.includes('@'))) {
      setErrorMsg('Please enter a valid Email for your Centre PIN receipt.');
      return;
    }

    setViewState('processing');
    try {
      const prepResp = await fetch(getBackendUrl('/api/neco-pins/paystack/prepare'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: selectedPackage.id,
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
        }),
      });
      const prepData = await prepResp.json().catch(() => ({}));

      if (!prepResp.ok || !prepData?.ok || !prepData?.reference) {
        setViewState('form');
        setErrorMsg(prepData?.message || 'Unable to start Paystack payment. Please try again.');
        return;
      }

      const checkoutKey = String(prepData.publicKey || resolvedLivePublicKey || '').trim();
      if (!checkoutKey || checkoutKey.startsWith('pk_test_')) {
        setViewState('form');
        setErrorMsg('Live Paystack Public Key is not configured. Contact Admin.');
        return;
      }

      const ref = String(prepData.reference);
      setActiveReference(ref);
      const pending: PendingCheckoutRecord = {
        reference: ref,
        name: cleanName,
        phone: cleanPhone,
        packageId: selectedPackage.id,
        amountNgn: Number(prepData.amountNgn || selectedPackage.priceNgn),
      };
      setPendingRecovery(pending);
      saveLocalBuyerTracking(cleanPhone, ref, pending);
      trackPendingPaymentReference(ref, {
        gateway: 'paystack',
        productType: 'EXAM_PIN',
        sector: 'NECO',
        buyerPhone: cleanPhone,
        buyerEmail: cleanEmail,
      });

      const scriptLoaded = await loadPaystackInlineScript();
      if (!scriptLoaded || !(window as any).PaystackPop?.setup) {
        setViewState('form');
        setErrorMsg('Paystack checkout failed to load. Check internet and tap PAY WITH PAYSTACK again.');
        return;
      }

      let callbackTriggered = false;

      // LIVE PAYSTACK - DO NOT SWITCH TO TEST MODE
      const handler = (window as any).PaystackPop.setup({
        key: checkoutKey,
        email: prepData.email,
        amount: Number(prepData.amountKobo),
        currency: 'NGN',
        ref,
        channels: ['card', 'bank', 'ussd', 'bank_transfer'],
        metadata: prepData.metadata,
        callback: (response: any) => {
          callbackTriggered = true;
          const confirmedRef = String(response?.reference || response?.trxref || ref).trim();
          void verifyReferenceOnServer(confirmedRef, cleanName, cleanPhone);
        },
        onClose: () => {
          if (!callbackTriggered) {
            setViewState('cancelled');
            setErrorMsg('Payment cancelled. Your PIN was not created. Try again.');
          }
        },
      });

      handler.openIframe();
    } catch {
      setViewState('form');
      setErrorMsg('Could not reach payment server. Check your internet connection.');
    }
  };

  const handleCopyPin = () => {
    if (!issuedPin) return;
    navigator.clipboard?.writeText(issuedPin).catch(() => {});
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2500);
  };

  const shareMessage = `My EFADO NECO CBT PIN is ${issuedPin}. NECO Made Easy.`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  const smsShareUrl = `sms:?body=${encodeURIComponent(shareMessage)}`;

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-[#2E1065] pb-16">
      <header className="bg-gradient-to-r from-[#4C1D95] via-[#5B21B6] to-[#4C1D95] text-white px-4 sm:px-6 py-4 shadow-md">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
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
                <span>BUY NECO PIN NOW</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-violet-100 font-semibold">
                EFADO NECO SSCE (Internal &amp; External) CBT • Instant Live Paystack PIN Delivery
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenMyPins(buyerPhone.trim() || undefined)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#2E1065] text-xs font-black shadow-sm cursor-pointer"
          >
            <ListChecks className="w-4 h-4" />
            <span>MY NECO PINS</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {!isOnline && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 flex items-center gap-2.5 text-amber-950 text-xs sm:text-sm font-black">
            <WifiOff className="w-5 h-5 shrink-0 text-amber-700" />
            <span>You are offline. Connect to internet to buy a NECO PIN with Paystack.</span>
          </div>
        )}

        {pendingRecovery && viewState === 'form' && (
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-300 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div>
              <p className="text-xs sm:text-sm font-black text-sky-950">
                Checking payment... Please wait. Do not pay again.
              </p>
              <p className="text-[11px] font-bold text-sky-800 mt-0.5">
                Pending Ref: <span className="font-mono">{pendingRecovery.reference}</span> (₦{pendingRecovery.amountNgn.toLocaleString()})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void verifyReferenceOnServer(
                    pendingRecovery.reference,
                    pendingRecovery.name,
                    pendingRecovery.phone
                  )
                }
                className="px-4 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] text-white text-xs font-black cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>CHECK PAYMENT STATUS</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingRecovery(null);
                  saveLocalBuyerTracking('', '', null);
                }}
                className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-sky-800 text-xs font-bold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {viewState === 'success' && issuedPin ? (
          <section className="bg-white border-2 border-violet-400 rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-violet-100 text-[#5B21B6] flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-[#2E1065]">
                Payment Successful! Your NECO PIN is:
              </h2>
              <p className="text-xs font-bold text-slate-600">
                Reference: <span className="font-mono">{activeReference}</span> • {selectedPackage.label} (₦{selectedPackage.priceNgn.toLocaleString()})
              </p>
            </div>

            <div className="rounded-2xl bg-violet-50 border-2 border-[#4C1D95] px-4 py-5 space-y-3">
              <p className="font-mono text-2xl sm:text-3xl font-black tracking-widest text-[#4C1D95] select-all break-all">
                {issuedPin}
              </p>
              <button
                type="button"
                onClick={handleCopyPin}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] text-white text-xs sm:text-sm font-black cursor-pointer shadow"
              >
                {copiedPin ? <Check className="w-4 h-4 text-[#FDE047]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPin ? 'COPIED' : 'COPY'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onActivatePinNow(issuedPin, buyerName.trim(), buyerPhone.trim())}
                className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] hover:from-[#3B0764] hover:to-[#5B21B6] text-white font-black text-sm sm:text-base shadow-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <KeyRound className="w-5 h-5 text-[#FDE047]" />
                <span>ACTIVATE NOW</span>
              </button>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-5 rounded-2xl bg-[#25D366] hover:bg-[#1EB958] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>SEND PIN TO MY WHATSAPP / SMS</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs">
              <a
                href={smsShareUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
              >
                <Smartphone className="w-4 h-4 text-[#4C1D95]" />
                <span>Send via SMS</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenMyPins(buyerPhone.trim())}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black cursor-pointer"
              >
                <ListChecks className="w-4 h-4" />
                <span>View in MY NECO PINS</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIssuedPin('');
                  setViewState('form');
                  setErrorMsg(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Buy Another PIN
              </button>
            </div>
          </section>
        ) : viewState === 'checking_network' ? (
          <section className="bg-white border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-lg text-center space-y-4">
            <Loader2 className="w-12 h-12 text-[#4C1D95] animate-spin mx-auto" />
            <h2 className="text-lg sm:text-xl font-black text-[#2E1065]">
              Checking payment... Please wait. Do not pay again.
            </h2>
            {activeReference && (
              <p className="text-xs font-bold text-slate-600">
                Reference: <span className="font-mono font-black text-[#2E1065]">{activeReference}</span>
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void verifyReferenceOnServer(activeReference, buyerName, buyerPhone)}
                className="px-6 py-3.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] text-white text-sm font-black cursor-pointer flex items-center gap-2 shadow"
              >
                <RefreshCw className="w-4 h-4" />
                <span>CHECK PAYMENT STATUS</span>
              </button>
              <button
                type="button"
                onClick={() => setViewState('form')}
                className="px-5 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
              >
                Back to Plans
              </button>
            </div>
            <div className="pt-3 text-left">
              <ManualVerifyPaymentBar
                variant="checkout"
                productType="EXAM_PIN"
                sector="NECO"
                defaultReference={activeReference || pendingRecovery?.reference || ''}
                phone={buyerPhone.trim() || undefined}
                email={buyerEmail.trim() || undefined}
                compact
                onVerified={(res) => {
                  if (res?.pin) {
                    const verifiedRef = String(res.reference || activeReference || '');
                    setIssuedPin(String(res.pin));
                    if (verifiedRef) setActiveReference(verifiedRef);
                    setPendingRecovery(null);
                    saveLocalBuyerTracking(buyerPhone, verifiedRef, null);
                    setViewState('success');
                    triggerEduChatConnectPopup({
                      phone: buyerPhone,
                      email: buyerEmail,
                      name: buyerName,
                      pin: String(res.pin),
                      sector: 'NECO',
                      source: 'MANUAL_VERIFY_BUY_PIN',
                    });
                  }
                }}
              />
            </div>
          </section>
        ) : (
          <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6">
            {(viewState === 'cancelled' || viewState === 'failed' || errorMsg) && (
              <div
                className={`rounded-2xl px-4 py-3.5 border-2 flex flex-wrap items-center justify-between gap-3 ${
                  viewState === 'cancelled'
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                }`}
              >
                <div className="flex items-start gap-2.5 text-xs sm:text-sm font-black">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p>
                      {errorMsg ||
                        (viewState === 'cancelled'
                          ? 'Payment cancelled. Your PIN was not created. Try again.'
                          : 'Payment not confirmed. If money was deducted, contact support with reference.')}
                    </p>
                    {activeReference && (
                      <p className="text-[11px] font-bold mt-1">
                        Reference: <span className="font-mono">{activeReference}</span>
                      </p>
                    )}
                  </div>
                </div>
                {activeReference && viewState === 'failed' && (
                  <button
                    type="button"
                    onClick={() => void verifyReferenceOnServer(activeReference, buyerName, buyerPhone)}
                    className="px-3.5 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-black cursor-pointer"
                  >
                    Re-Check Reference
                  </button>
                )}
              </div>
            )}

            {(viewState === 'cancelled' || viewState === 'failed' || errorMsg || pendingRecovery) && (
              <ManualVerifyPaymentBar
                variant="checkout"
                productType="EXAM_PIN"
                sector="NECO"
                defaultReference={activeReference || pendingRecovery?.reference || ''}
                phone={buyerPhone.trim() || undefined}
                email={buyerEmail.trim() || undefined}
                compact
                onVerified={(res) => {
                  if (res?.pin) {
                    const verifiedRef = String(res.reference || activeReference || pendingRecovery?.reference || '');
                    setIssuedPin(String(res.pin));
                    if (verifiedRef) setActiveReference(verifiedRef);
                    setPendingRecovery(null);
                    saveLocalBuyerTracking(buyerPhone, verifiedRef, null);
                    setViewState('success');
                    triggerEduChatConnectPopup({
                      phone: buyerPhone,
                      email: buyerEmail,
                      name: buyerName,
                      pin: String(res.pin),
                      sector: 'NECO',
                      source: 'MANUAL_VERIFY_BUY_PIN',
                    });
                  }
                }}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('SINGLE');
                  setErrorMsg(null);
                  setViewState('form');
                }}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                  activeTab === 'SINGLE'
                    ? 'border-[#4C1D95] bg-violet-50 shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:bg-white'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#4C1D95] text-[#FDE047] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-[#2E1065]">TAB A — SINGLE NECO PIN</p>
                  <p className="text-xs font-semibold text-slate-600">For One Student (1 Phone)</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('CENTRE');
                  setErrorMsg(null);
                  setViewState('form');
                }}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                  activeTab === 'CENTRE'
                    ? 'border-amber-600 bg-amber-50 shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:bg-white'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-[#2E1065]">TAB B — NECO CENTRE PIN</p>
                  <p className="text-xs font-semibold text-slate-600">For School / Tutorial / Cyber Cafe</p>
                </div>
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-600">
                    {activeTab === 'SINGLE'
                      ? 'Choose Single NECO PIN Plan'
                      : 'Choose NECO Centre PIN Plan (Bulk Students)'}
                  </label>
                  {loadingConfig && (
                    <span className="text-[11px] font-bold text-slate-400">Syncing live prices...</span>
                  )}
                </div>

                {activeTab === 'SINGLE' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {singlePackages.map((pkg) => {
                      const isSelected = selectedSinglePkgId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedSinglePkgId(pkg.id)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#4C1D95] bg-violet-50 ring-2 ring-[#4C1D95]/20'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-black text-[#2E1065]">
                              {pkg.id === 'single_season' ? 'Full Season Until NECO' : pkg.durationDays === 1 ? '1 Day' : `${pkg.durationDays} Days`}
                            </span>
                            <span className="text-base font-black text-[#4C1D95]">
                              ₦{pkg.priceNgn.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-600 mt-1">{pkg.label}</p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {centrePackages.map((pkg) => {
                      const isSelected = selectedCentrePkgId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedCentrePkgId(pkg.id)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-amber-600 bg-amber-50 ring-2 ring-amber-500/20'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-base font-black text-amber-900">
                            ₦{pkg.priceNgn.toLocaleString()}
                          </p>
                          <p className="text-sm font-black text-[#2E1065] mt-0.5">
                            {pkg.maxStudents} Students
                          </p>
                          <p className="text-[11px] font-semibold text-slate-600 mt-0.5">{pkg.label}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <ExamPaymentMethodsModule
                exam="NECO"
                accentTheme="violet"
                selectedPackage={{
                  id: selectedPackage.id,
                  type: activeTab,
                  label: selectedPackage.label,
                  priceNgn: selectedPackage.priceNgn,
                  durationDays: selectedPackage.durationDays,
                  maxStudents: Number((selectedPackage as { maxStudents?: number }).maxStudents || 1),
                }}
                buyerName={buyerName}
                buyerPhone={buyerPhone}
                buyerEmail={buyerEmail}
                onBuyerNameChange={setBuyerName}
                onBuyerPhoneChange={setBuyerPhone}
                onBuyerEmailChange={setBuyerEmail}
                getDeviceId={getOrCreateNecoDeviceId}
                saveLocalActivation={saveLocalNecoPinActivation}
                onVoucherUnlocked={() => onBack()}
                onOpenNexusConnect={onOpenNexusConnect}
                renderPaystackCheckout={() => (
                  <form onSubmit={handlePayWithPaystack} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    {activeTab === 'CENTRE' ? 'School / Centre Name *' : 'Name *'}
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder={activeTab === 'CENTRE' ? 'e.g. Royal Secondary School' : 'e.g. Amina Bello'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="e.g. 08031234567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    {activeTab === 'CENTRE' ? 'Email *' : 'Email (optional)'}
                  </label>
                  <input
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="you@example.com"
                    required={activeTab === 'CENTRE'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#2E1065] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-500">Selected NECO Package</p>
                  <p className="text-sm font-black text-[#2E1065]">
                    {activeTab} PIN — {selectedPackage.label}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-500">Total Amount (NGN)</p>
                  <p className="text-xl font-black text-[#4C1D95]">
                    ₦{selectedPackage.priceNgn.toLocaleString()}
                  </p>
                </div>
              </div>

              {!loadingConfig && (!resolvedLivePublicKey || !secretConfigured) && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs font-bold text-amber-900">
                  Live Paystack keys are not configured yet on server. Admin can add Live keys inside{' '}
                  <span className="font-black">/neco-admin/settings</span>.
                </div>
              )}

              <button
                type="submit"
                disabled={viewState === 'processing' || !isOnline}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] hover:from-[#3B0764] hover:to-[#5B21B6] disabled:opacity-60 text-white font-black text-base shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2.5"
              >
                {viewState === 'processing' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-[#FDE047]" />
                    <span>Opening Paystack Checkout...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 text-[#FDE047]" />
                    <span>PAY WITH PAYSTACK — ₦{selectedPackage.priceNgn.toLocaleString()}</span>
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500 pt-1">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#5B21B6]" />
                  Secured by Live Paystack (Card • Bank Transfer • USSD • Bank Account)
                </span>
                <span>1 Payment = 1 Official NECO PIN (EFADO-NECO-XXXX-XXXX)</span>
                    </div>
                  </form>
                )}
              />
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
