import React, { useState } from 'react';
import {
  WifiOff,
  Download,
  ExternalLink,
  Gamepad2,
  Globe,
  Smartphone,
  X,
  Database,
  RefreshCw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { IosInstallGuideModal } from '../../IosInstallGuideModal';
import { usePWAInstall } from '../../../hooks/usePWAInstall';
import type { NecoOfflineVaultStatus } from '../../../utils/necoOfflineQuestionBank';

export const EFADO_NECO_EXACT_FULL_CAPTION =
  'NECO Made Easy. EFADO NECO CBT - The Best CBT For NECO SSCE (Internal & External) Candidates. Full Mock Exam + Yearly Repeated Questions + Answers. Distinction In One Sitting.';

export const EFADO_NECO_EXACT_RESULT_SUBTEXT =
  'You did well in NECO CBT! Now explore EFADO - Buy, Sell, Play Games, Learn, Connect. One App, Everything.';

export const EfadoNecoOfflineStatusBar: React.FC<{
  isOnline: boolean;
  vaultStatus: NecoOfflineVaultStatus;
  onSyncNow?: () => void;
  isSyncing?: boolean;
}> = ({ isOnline, vaultStatus, onSyncNow, isSyncing }) => {
  return (
    <div
      className={`w-full rounded-2xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 shadow-sm ${
        isOnline
          ? 'bg-[#F5F3FF] border-[#DDD6FE] text-[#4C1D95]'
          : 'bg-[#FEF3C7] border-[#F59E0B] text-[#78350F]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isOnline ? (
          <Database className="w-4 h-4 text-[#6D28D9] shrink-0" />
        ) : (
          <WifiOff className="w-4 h-4 text-[#B45309] shrink-0" />
        )}
        <div className="text-xs font-black tracking-tight truncate">
          {isOnline
            ? `NECO Offline Ready: ${vaultStatus.totalQuestionsStored.toLocaleString()} Questions Saved in Device (${vaultStatus.storageEngine})`
            : 'You are OFFLINE - NECO Practice Mode'}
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
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Offline Synced'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export const EfadoNecoTopAdvertBanner: React.FC<{
  onStartPracticing: () => void;
}> = ({ onStartPracticing }) => {
  return (
    <section
      aria-label="EFADO NECO CBT Featured Banner"
      className="w-full rounded-[1.75rem] overflow-hidden border-2 border-[#F59E0B] bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#6D28D9] text-white p-5 sm:p-6 shadow-lg relative"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #FDE047 0%, transparent 70%)' }}
      />

      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/efado_jamb_cbt_192.png"
            alt="EFADO NECO CBT"
            className="w-11 h-11 rounded-xl border border-[#F59E0B]/70 object-cover shrink-0 bg-[#2E1065]"
          />
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FDE047] leading-none">
            NECO SSCE Made Easy.
          </h2>
        </div>

        <p className="text-sm sm:text-base font-bold text-white leading-snug">
          {EFADO_NECO_EXACT_FULL_CAPTION}
        </p>

        <div className="pt-1">
          <button
            type="button"
            onClick={onStartPracticing}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#2E1065] text-sm sm:text-base font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>START NECO PRACTICE NOW</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export const EfadoNecoResultAdvertBanner: React.FC<{
  isOnline: boolean;
  onOpenEfadoHubs?: () => void;
}> = ({ isOnline, onOpenEfadoHubs }) => {
  const [offlineMsg, setOfflineMsg] = useState<string | null>(null);

  return (
    <section
      aria-label="Explore EFADO Hubs Banner"
      className="w-full rounded-[1.75rem] border-2 border-[#F59E0B] bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#6D28D9] text-white p-5 shadow-lg space-y-3"
    >
      <p className="text-sm font-black text-[#FDE047] leading-snug">
        {EFADO_NECO_EXACT_FULL_CAPTION}
      </p>

      <p className="text-xs sm:text-sm font-semibold text-violet-100 leading-snug">
        {EFADO_NECO_EXACT_RESULT_SUBTEXT}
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
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#2E1065] text-sm font-black tracking-wide shadow-md transition-all cursor-pointer"
          >
            <span>OPEN EFADO HUBS</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setOfflineMsg('Connect to internet to open EFADO Hubs Connect.')}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#2E1065] text-sm font-black tracking-wide shadow-md transition-all cursor-pointer"
          >
            <span>OPEN EFADO HUBS</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
};

export const EfadoNecoCornerMenus: React.FC<{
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

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
        {!isInstalled && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5B21B6] hover:bg-[#4C1D95] text-[#FDE047] border border-[#F59E0B]/60 text-[11px] font-black shadow-sm transition-colors cursor-pointer"
            title="Download / Install EFADO NECO CBT App"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{compact ? 'Install App' : 'Download App'}</span>
          </button>
        )}

        {isOnline ? (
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
              onNotice('Games need internet. Practice NECO offline, play games when online.')
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/60 text-[11px] font-black shadow-sm transition-colors cursor-pointer"
          >
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
            <span>PLAY GAMES - RELAX</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (!isOnline) {
              onNotice('Connect to internet to open EFADO Hubs Connect.');
              return;
            }
            setShowEfadoConnectCard(true);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#5B21B6] to-[#6D28D9] hover:from-[#4C1D95] hover:to-[#5B21B6] text-white border border-[#F59E0B] text-[11px] font-black shadow-sm transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />
          <span>EFADO HUBS CONNECT</span>
        </button>
      </div>

      {showEfadoConnectCard && (
        <div className="fixed inset-0 z-[130] bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="max-w-md w-full rounded-3xl bg-white border-2 border-[#5B21B6] shadow-2xl p-6 space-y-4 text-[#4C1D95]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/efado_logo_192.jpg"
                  alt="EFADO Hubs Connect"
                  className="w-11 h-11 rounded-xl object-cover border border-violet-200"
                />
                <div>
                  <h3 className="text-base font-black text-[#2E1065]">EFADO HUBS CONNECT</h3>
                  <p className="text-xs font-bold text-[#6D28D9]">https://e-fado.com</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEfadoConnectCard(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close EFADO Hubs Connect dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm font-bold text-slate-700 leading-relaxed">
              Go to EFADO Main App - Market, Games, Education, Jobs, Social, Everything in One Place.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://e-fado.com"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowEfadoConnectCard(false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-black transition-colors"
              >
                <span>Open e-fado.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://e-fado.com/?hub=GAMES"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowEfadoConnectCard(false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#2E1065] text-xs font-black transition-colors"
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Play Games</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {showInstallModal && (
        <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="max-w-md w-full rounded-3xl bg-white border-2 border-[#5B21B6] shadow-2xl p-6 space-y-4 text-[#2E1065]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/efado_jamb_cbt_192.png"
                  alt="EFADO NECO CBT"
                  className="w-12 h-12 rounded-xl border border-[#F59E0B]"
                />
                <div>
                  <h3 className="text-lg font-black text-[#2E1065]">Install EFADO NECO CBT</h3>
                  <p className="text-xs font-bold text-[#6D28D9]">18 NECO SSCE Subjects • Offline Ready</p>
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
              <div className="p-3.5 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] space-y-1.5">
                <div className="font-black text-[#4C1D95] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#6D28D9]" />
                  <span>Install App on Phone or Laptop (PWA)</span>
                </div>
                <p className="font-medium text-slate-700">
                  Tap your browser menu (⋮ or Share icon) and choose{' '}
                  <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                  <strong>&ldquo;Add to Home screen&rdquo;</strong>. All NECO questions stay cached for offline practice without data!
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 text-[11px] font-bold text-slate-700 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#5B21B6] shrink-0" />
                <span>Offline for practice. Online required when activating NECO PIN, Buying PIN, or Logging in.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              className="w-full py-3 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-black cursor-pointer"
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
