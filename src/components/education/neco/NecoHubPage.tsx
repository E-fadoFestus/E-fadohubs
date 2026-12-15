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
import { NECO_SUBJECTS } from '../../../data/necoExamData';
import { isNecoPinAdmin } from '../../../constants/necoPinConfig';
import {
  NecoOfflineVaultStatus,
  readNecoOfflineSyncMeta,
  syncAllNecoQuestionsToDevice,
} from '../../../utils/necoOfflineQuestionBank';
import {
  NECO_DEMO_FREE_QUESTION_LIMIT,
  clearLocalNecoPinActivation,
  evaluateNecoPinLicense,
  getNecoDemoRemainingCount,
} from '../../../utils/necoPinActivation';
import {
  EfadoNecoOfflineStatusBar,
  EfadoNecoTopAdvertBanner,
  EfadoNecoCornerMenus,
} from './EfadoNecoCbtShell';
import {
  NecoEnterPinModal,
  NecoBuyNewPinModal,
  NecoCentreOwnerDashboardModal,
} from './NecoPinModals';
import { NecoExamSimulator } from './NecoExamSimulator';

export interface NecoHubPageProps {
  user: UserProfile;
  onClose: () => void;
  onOpenBuyPinPage?: () => void;
  onOpenMyPinsPage?: () => void;
  onOpenNecoAdmin?: () => void;
  onOpenNecoScratchCard?: () => void;
}

export const NecoHubPage: React.FC<NecoHubPageProps> = ({
  user,
  onClose,
  onOpenBuyPinPage,
  onOpenMyPinsPage,
  onOpenNecoAdmin,
  onOpenNecoScratchCard,
}) => {
  const isOnline = useOnlineStatus();
  const [notice, setNotice] = useState<string | null>(null);
  const [vaultStatus, setVaultStatus] = useState<NecoOfflineVaultStatus>(() =>
    readNecoOfflineSyncMeta()
  );
  const [isSyncingVault, setIsSyncingVault] = useState(false);

  const [pinEval, setPinEval] = useState(() => evaluateNecoPinLicense());
  const [demoRemaining, setDemoRemaining] = useState(() => getNecoDemoRemainingCount());
  const [showEnterPinModal, setShowEnterPinModal] = useState(false);
  const [showBuyPinModal, setShowBuyPinModal] = useState(false);
  const [showCentreDashboardModal, setShowCentreDashboardModal] = useState(false);
  const [showSyllabusPreview, setShowSyllabusPreview] = useState(false);

  const [activeSimulator, setActiveSimulator] = useState<{
    view: 'mode' | 'results';
  } | null>(null);

  const isNecoAdmin = isNecoPinAdmin(user);

  const refreshPinState = useCallback(() => {
    setPinEval(evaluateNecoPinLicense());
    setDemoRemaining(getNecoDemoRemainingCount());
  }, []);

  const handleOpenBuyPin = useCallback(() => {
    if (onOpenBuyPinPage) {
      onOpenBuyPinPage();
    } else {
      window.history.pushState({}, '', '/neco/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenBuyPinPage]);

  const handleOpenMyPins = useCallback(() => {
    if (onOpenMyPinsPage) {
      onOpenMyPinsPage();
    } else {
      window.history.pushState({}, '', '/neco/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenMyPinsPage]);

  const handleOpenAdmin = useCallback(() => {
    if (onOpenNecoAdmin) {
      onOpenNecoAdmin();
    } else {
      window.history.pushState({}, '', '/neco-admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenNecoAdmin]);

  useEffect(() => {
    if (!isOnline || !pinEval.hasActivation || !pinEval.activation) return;
    let active = true;
    (async () => {
      try {
        const resp = await fetch(getBackendUrl('/api/neco-pins/check-status'), {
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
          clearLocalNecoPinActivation();
          refreshPinState();
          setNotice(data?.message || 'This NECO PIN is already used on another device.');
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
      const updated = await syncAllNecoQuestionsToDevice(NECO_SUBJECTS);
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
    NECO_SUBJECTS.reduce((sum, s) => sum + s.questions.length, 0)
  ).toLocaleString();

  return (
    <div className="fixed inset-0 z-[58] overflow-y-auto bg-[#F5F3FF] text-[#2E1065] flex flex-col justify-between pb-24">
      {!activeSimulator && (
      <>
      <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-violet-200 text-[#4C1D95] hover:bg-violet-50 text-xs font-bold shadow-sm transition-colors cursor-pointer"
              aria-label="Go Back to Education Hub"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {isNecoAdmin && (
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#2E1065] text-[#FDE047] text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>NECO Admin</span>
              </button>
            )}
          </div>

          <CurrencySelector allowedCodes={['NGN', 'USD', 'GBP', 'EUR', 'GHS', 'ZAR', 'KES', 'CAD', 'AUD']} />
        </div>

        <EfadoNecoCornerMenus isOnline={isOnline} onNotice={(msg) => setNotice(msg)} />
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-2 pb-6 flex flex-col items-center gap-4">
        <EfadoNecoOfflineStatusBar
          isOnline={isOnline}
          vaultStatus={vaultStatus}
          onSyncNow={handleSyncVaultNow}
          isSyncing={isSyncingVault}
        />

        <EfadoNecoTopAdvertBanner
          onStartPracticing={() => {
            setNotice(null);
            setActiveSimulator({ view: 'mode' });
          }}
        />

        {/* NECO PIN Activation, Expiry Warning, Free Demo & Quick Controls */}
        <section className="w-full space-y-2.5">
          {pinEval.isActive ? (
            <div className="w-full rounded-2xl bg-violet-50 border-2 border-violet-400 px-4 py-3.5 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-[#2E1065]">
                    Welcome {pinEval.activation?.name}. Your NECO PIN is active until{' '}
                    {pinEval.formattedExpiry}. NECO SSCE Made Easy!
                  </p>
                  <p className="text-[11px] font-bold text-[#5B21B6] mt-0.5">
                    {pinEval.activation?.type === 'CENTRE' ? 'CENTRE PIN' : 'SINGLE PIN'} • Offline
                    NECO Practice Unlocked ({pinEval.timeRemainingLabel} left)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenBuyPin}
                    className="px-3.5 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#2E1065] text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>BUY NECO PIN</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnterPinModal(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#2E1065] text-white text-xs font-black cursor-pointer shrink-0"
                  >
                    Change / Renew PIN
                  </button>
                </div>
              </div>
              {pinEval.isExpiringSoon && (
                <div className="rounded-xl bg-amber-100 border border-amber-400 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-950 text-xs font-black">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Your NECO PIN expires in {pinEval.timeRemainingLabel}. Renew to continue practicing.</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenBuyPin}
                    className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-black cursor-pointer"
                  >
                    BUY NECO PIN
                  </button>
                </div>
              )}
            </div>
          ) : pinEval.isExpired ? (
            <div className="w-full rounded-2xl bg-rose-50 border-2 border-rose-300 px-4 py-3.5 shadow-sm space-y-2.5">
              <div>
                <p className="text-xs sm:text-sm font-black text-rose-900">
                  This NECO PIN has expired. Buy new PIN.
                </p>
                <p className="text-[11px] font-bold text-rose-700 mt-0.5">
                  Demo Available: {demoRemaining} / {NECO_DEMO_FREE_QUESTION_LIMIT} questions free •
                  Enter a new NECO PIN to unlock all {totalQuestionsLabel} questions.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleOpenBuyPin}
                  className="flex-1 min-w-[180px] py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#2E1065] text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>BUY NECO PIN NOW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="flex-1 min-w-[180px] py-3.5 px-4 rounded-xl bg-[#4C1D95] hover:bg-[#2E1065] text-white text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-[#FDE047]" />
                  <span>ENTER NECO PIN</span>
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
            <div className="w-full rounded-2xl bg-white border-2 border-[#4C1D95]/30 px-4 py-3.5 shadow-sm space-y-2.5">
              <div>
                <p className="text-xs sm:text-sm font-black text-[#2E1065]">
                  To unlock all {totalQuestionsLabel} NECO Questions, Enter PIN.
                </p>
                <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                  Free Demo: {demoRemaining} / {NECO_DEMO_FREE_QUESTION_LIMIT} questions free •
                  Single PIN from ₦500 • Centre PIN from ₦5,000
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleOpenBuyPin}
                  className="flex-1 min-w-[190px] py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#2E1065] text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>BUY NECO PIN NOW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="flex-1 min-w-[200px] py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] hover:from-[#2E1065] hover:to-[#4C1D95] text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <KeyRound className="w-5 h-5 text-[#FDE047]" />
                  <span>ENTER NECO PIN</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBuyPinModal(true)}
                  className="py-3.5 px-4 rounded-xl bg-violet-50 hover:bg-violet-100 border border-[#4C1D95]/30 text-[#4C1D95] text-sm font-black shadow-sm cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 border border-violet-300 text-[#4C1D95] hover:bg-violet-100 text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>MY NECO PINS</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCentreDashboardModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>NECO Centre Dashboard</span>
              </button>
            </div>
          </div>
        </section>

        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#2E1065]">
            EFADO NECO CBT - Pass SSCE
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-600">
            18 NECO SSCE (Internal & External) Subjects • Real CBT Engine • A1–F9 Grading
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

        {/* Primary NECO Action Cards */}
        <div className="w-full grid grid-cols-2 gap-3.5 sm:gap-5">
          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="rounded-[1.75rem] border border-violet-300 bg-[#DDD6FE] hover:bg-[#C4B5FD] text-[#2E1065] p-5 min-h-[168px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <Target className="w-11 h-11 text-[#4C1D95]" />
            <span className="text-base sm:text-lg font-black leading-tight">
              Practice NECO CBT
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#4C1D95] text-[11px] font-extrabold">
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
              Likely Repeated NECO
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#78350F] text-[11px] font-extrabold">
              High Chance
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="rounded-[1.75rem] border border-purple-300 bg-[#C4B5FD] hover:bg-[#A78BFA] text-[#2E1065] p-5 min-h-[168px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <BookOpen className="w-11 h-11 text-[#4C1D95]" />
            <span className="text-base sm:text-lg font-black leading-tight">
              NECO CBT Mock Exam
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#4C1D95] text-[11px] font-extrabold">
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
              My NECO Results
            </span>
            <span className="px-3 py-1 rounded-full bg-white/85 text-[#0369A1] text-[11px] font-extrabold">
              A1–F9 History
            </span>
          </button>
        </div>

        {onOpenNecoScratchCard && (
          <button
            type="button"
            onClick={onOpenNecoScratchCard}
            className="w-full rounded-2xl bg-white hover:bg-violet-50 border border-violet-200 px-4 py-3.5 flex items-center justify-between gap-3 shadow-sm cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-violet-100 text-[#5B21B6] flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-[#2E1065]">
                  NECO Result Checker Token
                </p>
                <p className="text-xs font-medium text-slate-600">
                  Official NECO result checking information
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-violet-100 text-[#4C1D95] text-xs font-black shrink-0">
              Open
            </span>
          </button>
        )}

        {/* 18-Subject NECO SSCE Syllabus Overview */}
        <div className="w-full rounded-2xl bg-white border border-violet-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSyllabusPreview((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-violet-50/60 transition-colors cursor-pointer"
          >
            <span className="text-sm font-black text-[#2E1065]">
              View All {NECO_SUBJECTS.length} NECO SSCE Subjects ({totalQuestionsLabel} Questions)
            </span>
            {showSyllabusPreview ? (
              <ChevronUp className="w-4 h-4 text-[#5B21B6]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#5B21B6]" />
            )}
          </button>
          {showSyllabusPreview && (
            <div className="px-4 pb-4 pt-1 grid grid-cols-2 sm:grid-cols-3 gap-2 border-t border-violet-100">
              {NECO_SUBJECTS.map((subj) => (
                <div
                  key={subj.id}
                  className="rounded-xl bg-violet-50/70 border border-violet-100 px-3 py-2"
                >
                  <p className="text-xs font-black text-[#2E1065] truncate">{subj.name}</p>
                  <p className="text-[10px] font-bold text-[#6D28D9]">
                    {subj.category} • {subj.questions.length} Qs
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-violet-200 px-3 py-2.5 shadow-lg">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setActiveSimulator({ view: 'mode' })}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#DDD6FE] hover:bg-[#C4B5FD] text-[#4C1D95] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Practice NECO</span>
          </button>

          <button
            type="button"
            onClick={handleOpenBuyPin}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#FDE047] hover:bg-[#FACC15] text-[#2E1065] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>Buy NECO PIN</span>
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
            className="fixed inset-0 z-[70] bg-[#F5F3FF]"
          >
            <NecoExamSimulator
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

      <NecoEnterPinModal
        isOpen={showEnterPinModal}
        onClose={() => setShowEnterPinModal(false)}
        onActivated={() => refreshPinState()}
        onOpenBuyPin={() => setShowBuyPinModal(true)}
        defaultName={user?.displayName && user.displayName !== 'NECO Student' ? user.displayName : ''}
      />

      <NecoBuyNewPinModal
        isOpen={showBuyPinModal}
        onClose={() => setShowBuyPinModal(false)}
        onOpenEnterPin={() => setShowEnterPinModal(true)}
        onOpenPaystackBuyPin={handleOpenBuyPin}
      />

      <NecoCentreOwnerDashboardModal
        isOpen={showCentreDashboardModal}
        onClose={() => setShowCentreDashboardModal(false)}
      />
    </div>
  );
};
