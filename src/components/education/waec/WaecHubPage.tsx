import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  BarChart3,
  KeyRound,
  ShoppingCart,
  ListChecks,
  AlertTriangle,
  Target,
  Flame,
  Trophy,
  CreditCard,
  ShieldCheck,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UserProfile } from '../../../types';
import { CurrencySelector } from '../../CurrencySelector';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { getBackendUrl } from '../../../config/backend';
import { WAEC_SUBJECTS } from '../../../data/waecExamData';
import { isWaecPinAdmin } from '../../../constants/waecPinConfig';
import {
  WaecOfflineVaultStatus,
  readWaecOfflineSyncMeta,
  syncAllWaecQuestionsToDevice,
} from '../../../utils/waecOfflineQuestionBank';
import {
  WAEC_DEMO_FREE_QUESTION_LIMIT,
  clearLocalWaecPinActivation,
  evaluateWaecPinLicense,
  getWaecDemoRemainingCount,
} from '../../../utils/waecPinActivation';
import {
  EfadoWaecOfflineStatusBar,
  EfadoWaecTopAdvertBanner,
  EfadoWaecCornerMenus,
} from './EfadoWaecCbtShell';
import {
  WaecEnterPinModal,
  WaecBuyNewPinModal,
  WaecCentreOwnerDashboardModal,
} from './WaecPinModals';
import { WaecExamSimulator } from './WaecExamSimulator';

export interface WaecHubPageProps {
  user: UserProfile;
  onClose: () => void;
  onOpenBuyPinPage?: () => void;
  onOpenMyPinsPage?: () => void;
  onOpenWaecAdmin?: () => void;
  onOpenWaecScratchCard?: () => void;
}

export const WaecHubPage: React.FC<WaecHubPageProps> = ({
  user,
  onClose,
  onOpenBuyPinPage,
  onOpenMyPinsPage,
  onOpenWaecAdmin,
  onOpenWaecScratchCard,
}) => {
  const isOnline = useOnlineStatus();
  const [notice, setNotice] = useState<string | null>(null);
  const [vaultStatus, setVaultStatus] = useState<WaecOfflineVaultStatus>(() =>
    readWaecOfflineSyncMeta()
  );
  const [isSyncingVault, setIsSyncingVault] = useState(false);

  const [pinEval, setPinEval] = useState(() => evaluateWaecPinLicense());
  const [demoRemaining, setDemoRemaining] = useState(() => getWaecDemoRemainingCount());
  const [showEnterPinModal, setShowEnterPinModal] = useState(false);
  const [showBuyPinModal, setShowBuyPinModal] = useState(false);
  const [showCentreDashboardModal, setShowCentreDashboardModal] = useState(false);
  const [showSyllabusPreview, setShowSyllabusPreview] = useState(false);

  const [activeSimulator, setActiveSimulator] = useState<{
    view: 'mode' | 'results';
  } | null>(null);

  const isWaecAdmin = isWaecPinAdmin(user);

  const refreshPinState = useCallback(() => {
    setPinEval(evaluateWaecPinLicense());
    setDemoRemaining(getWaecDemoRemainingCount());
  }, []);

  const handleOpenBuyPin = useCallback(() => {
    if (onOpenBuyPinPage) {
      onOpenBuyPinPage();
    } else {
      window.history.pushState({}, '', '/waec/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenBuyPinPage]);

  const handleOpenMyPins = useCallback(() => {
    if (onOpenMyPinsPage) {
      onOpenMyPinsPage();
    } else {
      window.history.pushState({}, '', '/waec/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenMyPinsPage]);

  const handleOpenAdmin = useCallback(() => {
    if (onOpenWaecAdmin) {
      onOpenWaecAdmin();
    } else {
      window.history.pushState({}, '', '/waec-admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenWaecAdmin]);

  useEffect(() => {
    if (!isOnline || !pinEval.hasActivation || !pinEval.activation) return;
    let active = true;
    (async () => {
      try {
        const resp = await fetch(getBackendUrl('/api/waec-pins/check-status'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pin: pinEval.activation!.pin,
            deviceId: pinEval.activation!.deviceId,
          }),
        });
        if (!active) return;
        const data = await resp.json().catch(() => ({}));
        if (resp.status === 403 && !data?.expired) {
          clearLocalWaecPinActivation();
          refreshPinState();
          setNotice(data?.message || 'This WAEC PIN is already used on another device.');
        } else if (data?.expired) {
          refreshPinState();
        }
      } catch {
        // Offline / network transient keeps offline cached activation cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, [isOnline, pinEval.hasActivation, pinEval.activation, refreshPinState]);

  const handleSyncVaultNow = useCallback(async () => {
    setIsSyncingVault(true);
    try {
      const updated = await syncAllWaecQuestionsToDevice(WAEC_SUBJECTS);
      setVaultStatus(updated);
    } finally {
      setIsSyncingVault(false);
    }
  }, []);

  useEffect(() => {
    void handleSyncVaultNow();
  }, [handleSyncVaultNow]);

  const totalQuestionsLabel = (
    vaultStatus.totalQuestionsStored ||
    WAEC_SUBJECTS.reduce((sum, s) => sum + s.questions.length, 0)
  ).toLocaleString();

  return (
    <div className="fixed inset-0 z-[58] overflow-y-auto bg-[#F1FAF6] text-[#022C22] flex flex-col justify-between pb-24">
      {!activeSimulator && (
      <>
      <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-[#064E3B] hover:bg-emerald-50 text-xs font-bold shadow-sm transition-colors cursor-pointer"
              aria-label="Go Back to Education Hub"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {isWaecAdmin && (
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-[#FDE68A] text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>WAEC Admin</span>
              </button>
            )}
          </div>

          <CurrencySelector allowedCodes={['NGN', 'USD', 'GBP', 'EUR', 'GHS', 'ZAR', 'KES', 'CAD', 'AUD']} />
        </div>

        <EfadoWaecCornerMenus isOnline={isOnline} onNotice={(msg) => setNotice(msg)} />
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-2 pb-6 flex flex-col items-center gap-4">
        <EfadoWaecOfflineStatusBar
          isOnline={isOnline}
          vaultStatus={vaultStatus}
          onSyncNow={handleSyncVaultNow}
          isSyncing={isSyncingVault}
        />

        <EfadoWaecTopAdvertBanner
          onStartPracticing={() => {
            setNotice(null);
            setActiveSimulator({ view: 'mode' });
          }}
        />

        {/* WAEC PIN Activation, Expiry Warning, Free Demo & Quick Controls */}
        <section className="w-full space-y-2.5">
          {pinEval.isActive ? (
            <div className="w-full rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-4 py-3.5 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-emerald-950">
                    Welcome {pinEval.activation?.name}. Your WAEC PIN is active until{' '}
                    {pinEval.formattedExpiry}. WASSCE Made Easy!
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800 mt-0.5">
                    {pinEval.activation?.type === 'CENTRE' ? 'CENTRE PIN' : 'SINGLE PIN'} • Offline
                    WAEC Practice Unlocked ({pinEval.timeRemainingLabel} left)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenBuyPin}
                    className="px-3.5 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>BUY WAEC PIN</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnterPinModal(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-black cursor-pointer shrink-0"
                  >
                    Change / Renew PIN
                  </button>
                </div>
              </div>
              {pinEval.isExpiringSoon && (
                <div className="rounded-xl bg-amber-100 border border-amber-400 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-950 text-xs font-black">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Your WAEC PIN expires in {pinEval.timeRemainingLabel}. Renew to continue practicing.</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenBuyPin}
                    className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-black cursor-pointer"
                  >
                    BUY WAEC PIN
                  </button>
                </div>
              )}
            </div>
          ) : pinEval.isExpired ? (
            <div className="w-full rounded-2xl bg-rose-50 border-2 border-rose-300 px-4 py-3.5 shadow-sm space-y-2.5">
              <div>
                <p className="text-xs sm:text-sm font-black text-rose-900">
                  This WAEC PIN has expired. Buy new PIN.
                </p>
                <p className="text-[11px] font-bold text-rose-700 mt-0.5">
                  Demo Available: {demoRemaining} / {WAEC_DEMO_FREE_QUESTION_LIMIT} questions free •
                  Enter a new WAEC PIN to unlock all {totalQuestionsLabel} questions.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleOpenBuyPin}
                  className="flex-1 min-w-[180px] py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#022C22] text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>BUY WAEC PIN NOW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="flex-1 min-w-[180px] py-3.5 px-4 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-[#FDE047]" />
                  <span>ENTER WAEC PIN</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBuyPinModal(true)}
                  className="py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black cursor-pointer"
                >
                  PIN PLANS
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full rounded-2xl bg-white border-2 border-[#065F46]/30 px-4 py-3.5 shadow-sm space-y-2.5">
              <div>
                <p className="text-xs sm:text-sm font-black text-[#022C22]">
                  To unlock all {totalQuestionsLabel} WAEC Questions, Enter PIN.
                </p>
                <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                  Free Demo: {demoRemaining} / {WAEC_DEMO_FREE_QUESTION_LIMIT} questions free •
                  Single PIN from ₦500 • Centre PIN from ₦5,000
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleOpenBuyPin}
                  className="flex-1 min-w-[190px] py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#022C22] text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>BUY WAEC PIN NOW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="flex-1 min-w-[200px] py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#065F46] to-[#047857] hover:from-[#064E3B] hover:to-[#065F46] text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <KeyRound className="w-5 h-5 text-[#FDE047]" />
                  <span>ENTER WAEC PIN</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBuyPinModal(true)}
                  className="py-3.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-[#065F46]/30 text-[#064E3B] text-sm font-black shadow-sm cursor-pointer"
                >
                  PIN PLANS
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenMyPins}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-[#064E3B] hover:bg-emerald-100 text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>MY WAEC PINS</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCentreDashboardModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>WAEC Centre Dashboard</span>
              </button>
            </div>
          </div>
        </section>

        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#022C22]">
            EFADO WAEC CBT - Pass WASSCE
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-600">
            18 WASSCE Subjects • Real CBT Engine • A1–F9 Grading
          </p>
        </div>

        {notice && (
          <div className="w-full px-4 py-3 rounded-2xl bg-amber-50 border border-amber-300 text-[#78350F] text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shadow-sm">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="p-1 rounded-lg hover:bg-amber-100 text-amber-800 cursor-pointer"
              aria-label="Close message"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary WAEC Action Cards */}
        <div className="w-full grid grid-cols-2 gap-3.5 sm:gap-5">
          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="rounded-[1.75rem] border border-emerald-300 bg-[#A7F3D0] hover:bg-[#86EFAC] text-[#022C22] p-5 min-h-[168px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <Target className="w-11 h-11 text-[#065F46]" />
            <span className="text-base sm:text-lg font-black leading-tight">
              Practice WAEC CBT
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#064E3B] text-[11px] font-extrabold">
              {pinEval.isActive ? 'Unlocked' : '10 Qs Free'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="rounded-[1.75rem] border border-amber-300 bg-[#FDE68A] hover:bg-[#FCD34D] text-[#78350F] p-5 min-h-[168px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <Flame className="w-11 h-11 text-[#B45309]" />
            <span className="text-base sm:text-lg font-black leading-tight">
              Likely Repeated WAEC
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#78350F] text-[11px] font-extrabold">
              High Chance
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="rounded-[1.75rem] border border-purple-300 bg-[#DDD6FE] hover:bg-[#C4B5FD] text-[#3B0764] p-5 min-h-[168px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <BookOpen className="w-11 h-11 text-[#581C87]" />
            <span className="text-base sm:text-lg font-black leading-tight">
              WAEC CBT Mock Exam
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#581C87] text-[11px] font-extrabold">
              2 Hours Timed
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'results' })}
            className="rounded-[1.75rem] border border-sky-300 bg-[#BAE6FD] hover:bg-[#7DD3FC] text-[#0A1D4E] p-5 min-h-[168px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <Trophy className="w-11 h-11 text-[#0369A1]" />
            <span className="text-base sm:text-lg font-black leading-tight">
              My WAEC Results
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#0369A1] text-[11px] font-extrabold">
              A1–F9 History
            </span>
          </button>
        </div>

        {/* Optional Result Checker Scratch Card link */}
        {onOpenWaecScratchCard && (
          <button
            type="button"
            onClick={onOpenWaecScratchCard}
            className="w-full rounded-2xl bg-white hover:bg-emerald-50 border border-emerald-200 px-4 py-3.5 flex items-center justify-between gap-3 shadow-sm cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#065F46] flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-[#022C22]">
                  WAEC Result Checker Scratch Card
                </p>
                <p className="text-xs font-medium text-slate-600">
                  Buy official WAEC result checking token (₦3,500)
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-[#064E3B] text-xs font-black shrink-0">
              Open
            </span>
          </button>
        )}

        {/* 18-Subject WASSCE Syllabus Overview */}
        <div className="w-full rounded-2xl bg-white border border-emerald-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSyllabusPreview((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-emerald-50/60 transition-colors cursor-pointer"
          >
            <span className="text-sm font-black text-[#022C22]">
              View All {WAEC_SUBJECTS.length} WASSCE Subjects ({totalQuestionsLabel} Questions)
            </span>
            {showSyllabusPreview ? (
              <ChevronUp className="w-4 h-4 text-[#065F46]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#065F46]" />
            )}
          </button>
          {showSyllabusPreview && (
            <div className="px-4 pb-4 pt-1 grid grid-cols-2 sm:grid-cols-3 gap-2 border-t border-emerald-100">
              {WAEC_SUBJECTS.map((subj) => (
                <div
                  key={subj.id}
                  className="rounded-xl bg-emerald-50/70 border border-emerald-100 px-3 py-2"
                >
                  <p className="text-xs font-black text-[#022C22] truncate">{subj.name}</p>
                  <p className="text-[10px] font-bold text-[#059669]">
                    {subj.category} • {subj.questions.length} Qs
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-emerald-200 px-3 py-2.5 shadow-lg">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#064E3B] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Practice WAEC</span>
          </button>

          <button
            type="button"
            onClick={handleOpenBuyPin}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>Buy WAEC PIN</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'results' })}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#E5E7EB] hover:bg-[#D1D5DB] text-[#1E293B] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>My Result</span>
          </button>
        </div>
      </nav>
      </>
      )}

      <AnimatePresence>
        {activeSimulator && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed inset-0 z-[70] bg-[#ECFDF5]"
          >
            <WaecExamSimulator
              onClose={() => {
                setActiveSimulator(null);
                refreshPinState();
              }}
              initialView={activeSimulator.view}
              user={user}
              onOpenBuyPin={() => {
                setActiveSimulator(null);
                handleOpenBuyPin();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <WaecEnterPinModal
        isOpen={showEnterPinModal}
        onClose={() => setShowEnterPinModal(false)}
        onActivated={() => refreshPinState()}
        onOpenBuyPin={() => setShowBuyPinModal(true)}
        defaultName={user?.displayName && user.displayName !== 'WAEC Student' ? user.displayName : ''}
      />

      <WaecBuyNewPinModal
        isOpen={showBuyPinModal}
        onClose={() => setShowBuyPinModal(false)}
        onOpenEnterPin={() => setShowEnterPinModal(true)}
        onOpenPaystackBuyPin={handleOpenBuyPin}
      />

      <WaecCentreOwnerDashboardModal
        isOpen={showCentreDashboardModal}
        onClose={() => setShowCentreDashboardModal(false)}
      />
    </div>
  );
};
