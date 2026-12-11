import React, { useEffect, useState } from 'react';
import {
  WifiOff,
  Download,
  ExternalLink,
  Gamepad2,
  Globe,
  Smartphone,
  CheckCircle2,
  X,
  Database,
  RefreshCw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { IosInstallGuideModal } from '../IosInstallGuideModal';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { HubPwaInstallButton } from '../HubPwaInstallButton';
import type { OfflineVaultStatus } from '../../utils/offlineQuestionBank';

export const EFADO_EXACT_FULL_CAPTION =
  'Jamb Made Easy. EFADO JAMB CBT - The Best CBT For JAMBites. Full Mock Exam + Yearly Repeated Questions + Answers. Pass In One Sitting. Be the top scorer.';

export const EFADO_EXACT_RESULT_SUBTEXT =
  'You did well in JAMB CBT! Now explore EFADO - Buy, Sell, Play Games, Learn, Connect. One App, Everything.';

export const EfadoJambSplashScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      SplashScreen.hide().catch(() => {});
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(onDone, prefersReducedMotion ? 450 : 1400);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[150] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#065F46] text-white"
      role="dialog"
      aria-label="EFADO CBT - JAMB, Post-UTME Splash Screen"
    >
      <div className="max-w-sm w-full flex flex-col items-center gap-5">
        <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-2xl border-2 border-[#F59E0B]/70 bg-[#022C22]">
          <img
            src="/efado_jamb_cbt_512.png"
            alt="EFADO CBT - JAMB, Post-UTME Icon"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            EFADO CBT - JAMB, Post-UTME
          </h1>
          <p className="text-sm sm:text-base font-extrabold tracking-wide text-[#FDE68A]">
            JAMB, Post-UTME, Job CBT &amp; Interview Practice
          </p>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="mt-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#022C22] text-xs font-black tracking-wide transition-colors cursor-pointer"
        >
          Enter CBT App
        </button>
      </div>
    </div>
  );
};

export const EfadoOfflineStatusBar: React.FC<{
  isOnline: boolean;
  vaultStatus: OfflineVaultStatus;
  onSyncNow?: () => void;
  isSyncing?: boolean;
}> = ({ isOnline, vaultStatus, onSyncNow, isSyncing }) => {
  return (
    <div
      className={`w-full rounded-2xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 shadow-sm ${
        isOnline
          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#064E3B]'
          : 'bg-[#FEF3C7] border-[#F59E0B] text-[#78350F]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isOnline ? (
          <Database className="w-4 h-4 text-[#059669] shrink-0" />
        ) : (
          <WifiOff className="w-4 h-4 text-[#B45309] shrink-0" />
        )}
        <div className="text-xs font-black tracking-tight truncate">
          {isOnline
            ? `Offline Ready: ${vaultStatus.totalQuestionsStored.toLocaleString()} Questions Saved in Device (${vaultStatus.storageEngine})`
            : 'You are OFFLINE - Practice Mode'}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!isOnline && (
          <span className="text-[11px] font-bold text-[#92400E]">
            {vaultStatus.totalQuestionsStored > 0
              ? `${vaultStatus.totalQuestionsStored.toLocaleString()} Qs Cached`
              : 'Local Bank Active'}
          </span>
        )}
        {onSyncNow && isOnline && (
          <button
            type="button"
            onClick={onSyncNow}
            disabled={isSyncing}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Offline Synced'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export const EfadoJambTopAdvertBanner: React.FC<{
  onStartPracticing: () => void;
}> = ({ onStartPracticing }) => {
  return (
    <section
      aria-label="EFADO JAMB CBT Featured Banner"
      className="w-full rounded-[1.75rem] overflow-hidden border-2 border-[#F59E0B] bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] text-white p-5 sm:p-6 shadow-lg relative"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #FDE68A 0%, transparent 70%)' }}
      />

      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/efado_jamb_cbt_192.png"
            alt="EFADO JAMB CBT"
            className="w-11 h-11 rounded-xl border border-[#F59E0B]/70 object-cover shrink-0 bg-[#022C22]"
          />
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FDE68A] leading-none">
            Jamb Made Easy.
          </h2>
        </div>

        <p className="text-sm sm:text-base font-bold text-white leading-snug">
          EFADO JAMB CBT - The Best CBT For JAMBites. Full Mock Exam + Yearly Repeated Questions + Answers. Pass In One Sitting. Be the top scorer.
        </p>

        <div className="pt-1">
          <button
            type="button"
            onClick={onStartPracticing}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#022C22] text-sm sm:text-base font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>START PRACTICING NOW</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export const EfadoJambResultAdvertBanner: React.FC<{
  isOnline: boolean;
  onOpenEfadoHubs?: () => void;
}> = ({ isOnline, onOpenEfadoHubs }) => {
  const [offlineMsg, setOfflineMsg] = useState<string | null>(null);

  return (
    <section
      aria-label="Explore EFADO Hubs Banner"
      className="w-full rounded-[1.75rem] border-2 border-[#F59E0B] bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] text-white p-5 shadow-lg space-y-3"
    >
      <p className="text-sm font-black text-[#FDE68A] leading-snug">
        {EFADO_EXACT_FULL_CAPTION}
      </p>

      <p className="text-xs sm:text-sm font-semibold text-emerald-50 leading-snug">
        {EFADO_EXACT_RESULT_SUBTEXT}
      </p>

      {offlineMsg && (
        <div className="px-3 py-2 rounded-xl bg-[#78350F] border border-[#F59E0B] text-[#FEF3C7] text-xs font-bold">
          {offlineMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {isOnline ? (
          <a
            href="https://e-fado.com"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (onOpenEfadoHubs) onOpenEfadoHubs();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#022C22] text-sm font-black tracking-wide shadow-md transition-all cursor-pointer"
          >
            <span>OPEN EFADO SUPER APP</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setOfflineMsg('Connect to internet to open EFADO Super App.')}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#022C22] text-sm font-black tracking-wide shadow-md transition-all cursor-pointer"
          >
            <span>OPEN EFADO SUPER APP</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
};

export const EfadoJambCornerMenus: React.FC<{
  isOnline: boolean;
  onNotice: (msg: string) => void;
  compact?: boolean;
}> = ({ isOnline, onNotice, compact = false }) => {
  const { canInstallNativePrompt, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const [showEfadoConnectCard, setShowEfadoConnectCard] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const handleInstallClick = async () => {
    if (canInstallNativePrompt) {
      await triggerInstall();
      return;
    }
    if (isIOS) {
      setShowIosGuide(true);
      return;
    }
    setShowInstallModal(true);
  };

  const isNativePlayStoreApp = Capacitor.isNativePlatform();

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
        {/* Small visible Install EFADO CBT button (Web PWA only — hidden inside Play Store app) */}
        {!isNativePlayStoreApp && (
          <HubPwaInstallButton
            hubId="efado-cbt"
            compact
            labelOverride={compact ? 'Install CBT' : 'Install EFADO CBT'}
          />
        )}

        {/* Small visible PLAY GAMES - RELAX link (Web PWA only — kept out of Play Store binary) */}
        {!isNativePlayStoreApp && (isOnline ? (
          <a
            href="https://e-fado.com/?hub=GAMES"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/60 text-[11px] font-black shadow-sm transition-colors cursor-pointer"
          >
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
            <span>PLAY GAMES - RELAX</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() =>
              onNotice('Games need internet. Practice CBT offline, play games when online.')
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/60 text-[11px] font-black shadow-sm transition-colors cursor-pointer"
          >
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
            <span>PLAY GAMES - RELAX</span>
          </button>
        ))}

        {/* Top-right corner visible EFADO SUPER APP menu */}
        <button
          type="button"
          onClick={() => {
            if (!isOnline) {
              onNotice('Connect to internet to open EFADO Super App.');
              return;
            }
            setShowEfadoConnectCard(true);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#065F46] to-[#047857] hover:from-[#064E3B] hover:to-[#065F46] text-white border border-[#F59E0B] text-[11px] font-black shadow-sm transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
          <span>EFADO SUPER APP</span>
        </button>
      </div>

      {/* EFADO Super App Panel when Online */}
      {showEfadoConnectCard && (
        <div className="fixed inset-0 z-[130] bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="max-w-md w-full rounded-3xl bg-white border-2 border-[#065F46] shadow-2xl p-6 space-y-4 text-[#064E3B]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/efado_super_app_192.png"
                  alt="EFADO Super App"
                  className="w-11 h-11 rounded-xl object-cover border border-emerald-200"
                />
                <div>
                  <h3 className="text-base font-black text-[#022C22]">EFADO Super App</h3>
                  <p className="text-xs font-bold text-[#059669]">https://e-fado.com</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEfadoConnectCard(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close EFADO Super App dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm font-bold text-slate-700 leading-relaxed">
              Open Full EFADO Super App — use the same EFADO account for Market, Nexus Hub Live Classes, Education, Job CBT, Game Arena &amp; Services.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://e-fado.com"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowEfadoConnectCard(false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-black transition-colors"
              >
                <span>Open e-fado.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://e-fado.com/hub/nexus-hub"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowEfadoConnectCard(false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#022C22] text-xs font-black transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Open Nexus Hub</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Install / Download App (PWA + Android Play Store) Sheet */}
      {showInstallModal && (
        <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="max-w-md w-full rounded-3xl bg-white border-2 border-[#065F46] shadow-2xl p-6 space-y-4 text-[#022C22]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/efado_jamb_cbt_192.png"
                  alt="EFADO CBT - JAMB, Post-UTME"
                  className="w-12 h-12 rounded-xl border border-[#F59E0B]"
                />
                <div>
                  <h3 className="text-lg font-black text-[#022C22]">Install EFADO CBT - JAMB, Post-UTME</h3>
                  <p className="text-xs font-bold text-[#059669]">com.efado.jambcbt • Offline Ready</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close install dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700">
              <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-1.5">
                <div className="font-black text-[#064E3B] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#059669]" />
                  <span>Option 1: Install App on Phone or Laptop (PWA)</span>
                </div>
                <p className="font-medium text-slate-700">
                  Tap your browser menu (⋮ or Share icon) and choose{' '}
                  <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                  <strong>&ldquo;Add to Home screen&rdquo;</strong>. All 4,800 JAMB questions stay cached for offline practice without data!
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] space-y-1.5">
                <div className="font-black text-[#78350F] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
                  <span>Option 2: Android APK / Play Store Build</span>
                </div>
                <p className="font-medium text-slate-700">
                  Configured via Capacitor (<code className="font-mono font-bold">com.efado.jambcbt</code>) sharing the exact same codebase and 4,800 offline question vault.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 text-[11px] font-bold text-slate-700 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#065F46] shrink-0" />
                <span>Offline for practice. Online required when activating PIN, Registering, or Logging in.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              className="w-full py-3 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-sm font-black cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      <IosInstallGuideModal isOpen={showIosGuide} onClose={() => setShowIosGuide(false)} />
    </>
  );
};
