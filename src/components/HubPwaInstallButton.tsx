import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Download,
  Smartphone,
  Laptop,
  Share2,
  X,
  CheckCircle2,
  Info,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  HUB_PWA_CONFIGS,
  applyHubManifestMeta,
  detectActiveHubPwaId,
  checkRelatedInstalledApps,
  type InstallableHubId,
} from '../utils/hubPwaInstall';

interface HubPwaInstallButtonProps {
  hubId: InstallableHubId;
  compact?: boolean;
  className?: string;
  labelOverride?: string;
}

type InstallPhase = 'idle' | 'installing' | 'installed';

export const HubPwaInstallButton: React.FC<HubPwaInstallButtonProps> = ({
  hubId,
  compact = false,
  className = '',
  labelOverride,
}) => {
  const {
    canInstallNativePrompt,
    isStandalone,
    isIOS,
    isNativeAndroid,
    triggerInstall,
    isHubInstalled,
    markInstalled,
  } = usePWAInstall();

  const [showPopup, setShowPopup] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [installPhase, setInstallPhase] = useState<InstallPhase>(() =>
    isHubInstalled(hubId) ? 'installed' : 'idle'
  );

  const activeHubId = detectActiveHubPwaId();
  const alreadyInstalled = isHubInstalled(hubId) || installPhase === 'installed';

  // Keep local installPhase synchronized with shared installed state
  useEffect(() => {
    if (isHubInstalled(hubId)) {
      setInstallPhase('installed');
      setStatusMessage((prev) => prev || 'Installed ✓ Tap OPEN');
    } else if (installPhase === 'installed' && canInstallNativePrompt) {
      setInstallPhase('idle');
      setStatusMessage(null);
    }
  }, [hubId, isHubInstalled, canInstallNativePrompt, installPhase]);

  // Auto-open custom popup once when routed with ?installHub=<hubId>&openInstall=1
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isNativeAndroid || Capacitor.isNativePlatform()) return;
    try {
      const sp = new URLSearchParams(window.location.search);
      const openInstall = sp.get('openInstall') === '1';
      if (openInstall && activeHubId === hubId && !isStandalone) {
        applyHubManifestMeta(hubId);
        setShowPopup(true);
        sp.delete('openInstall');
        const nextQuery = sp.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {
      // ignore URL error
    }
  }, [activeHubId, hubId, isStandalone, isNativeAndroid]);

  // Never display web PWA mini-hub installers inside the Play Store native app
  if (isNativeAndroid || Capacitor.isNativePlatform()) {
    return null;
  }

  // If already running standalone inside this specific hub, no need to show install/open button
  if (isStandalone && activeHubId === hubId) {
    return null;
  }

  const config = HUB_PWA_CONFIGS[hubId];
  const inlineButtonText = alreadyInstalled
    ? compact || labelOverride
      ? 'OPEN APP'
      : `OPEN APP • ${config.shortName}`
    : labelOverride || (compact ? `Install ${config.shortName}` : config.buttonLabel);

  const handleOpenApp = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setShowPopup(false);
    setStatusMessage(null);
    if (typeof window === 'undefined') return;
    if (activeHubId === hubId && window.location.pathname + window.location.search === config.startUrl) {
      return;
    }
    window.location.assign(config.startUrl);
  };

  const handleOpenPopup = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (alreadyInstalled) {
      handleOpenApp();
      return;
    }
    setStatusMessage(null);
    applyHubManifestMeta(hubId);
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    if (installPhase !== 'installed') {
      setStatusMessage(null);
      setInstallPhase('idle');
    }
    // Keep the Install / Open button visible on the page so user can click again anytime
    applyHubManifestMeta(detectActiveHubPwaId());
  };

  const handleInstallNow = async () => {
    if (alreadyInstalled) {
      handleOpenApp();
      return;
    }

    applyHubManifestMeta(hubId);
    setInstallPhase('installing');
    setStatusMessage('Installing... Please wait');

    // If installing a specific mini-hub while browsing another page, open its dedicated startUrl first
    // so Chrome/Edge/Safari installs that hub's own manifest, icon, and start URL.
    if (activeHubId !== hubId && typeof window !== 'undefined') {
      const sep = config.startUrl.includes('?') ? '&' : '?';
      window.location.assign(`${config.startUrl}${sep}installHub=${hubId}&openInstall=1`);
      return;
    }

    if (isIOS) {
      setInstallPhase('idle');
      setStatusMessage(
        `On iPhone / iPad Safari: tap the Share button below, then tap "Add to Home Screen" and confirm "${config.shortName}".`
      );
      return;
    }

    if (canInstallNativePrompt) {
      const outcome = await triggerInstall(hubId);
      if (outcome === 'accepted') {
        markInstalled(hubId);
        setInstallPhase('installed');
        setStatusMessage('Installed ✓ Tap OPEN');
      } else if (outcome === 'dismissed') {
        setInstallPhase('idle');
        setStatusMessage('Install paused. You can tap INSTALL NOW anytime or use CLOSE.');
      } else {
        const relatedInstalled = await checkRelatedInstalledApps();
        if (relatedInstalled) {
          markInstalled(hubId);
          setInstallPhase('installed');
          setStatusMessage('Installed ✓ Tap OPEN');
        } else {
          setInstallPhase('idle');
          setStatusMessage(
            `Tap your browser menu (⋮) and choose "Install app" or "Add to Home screen" to install ${config.shortName}.`
          );
        }
      }
      return;
    }

    const relatedInstalled = await checkRelatedInstalledApps();
    if (relatedInstalled) {
      markInstalled(hubId);
      setInstallPhase('installed');
      setStatusMessage('Installed ✓ Tap OPEN');
      return;
    }

    setInstallPhase('idle');
    setStatusMessage(
      `Ready in your browser menu: tap Chrome/Edge menu (⋮ or install icon in address bar) and choose "Install ${config.shortName}" or "Add to Home screen".`
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenPopup}
        data-install-hub={hubId}
        data-install-state={alreadyInstalled ? 'installed' : installPhase}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-black transition-all shadow-sm cursor-pointer ${
          compact
            ? `px-2.5 py-1.5 min-h-[36px] text-[11px] bg-gradient-to-r ${config.accentGradient} text-white border border-white/25 hover:brightness-110`
            : `px-3.5 py-2 min-h-[42px] text-xs bg-gradient-to-r ${config.accentGradient} text-white border border-white/25 hover:brightness-110`
        } ${className}`}
        title={alreadyInstalled ? `Open ${config.name}` : config.buttonLabel}
      >
        {alreadyInstalled ? (
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{inlineButtonText}</span>
      </button>

      {showPopup && (
        <div
          className="fixed inset-0 z-[170] bg-slate-950/85 backdrop-blur-md p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] flex items-center justify-center overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`Install ${config.name}`}
          onClick={handleClosePopup}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl bg-white text-slate-900 border-2 border-[#065F46] shadow-2xl p-5 sm:p-6 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={config.iconUrl}
                  alt={config.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-emerald-200 shrink-0 shadow-sm"
                />
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-black text-[#022C22] leading-tight">
                    {alreadyInstalled ? config.name : config.buttonLabel}
                  </h3>
                  <p className="text-xs font-bold text-[#059669] mt-0.5">
                    {alreadyInstalled
                      ? 'Installed on your device'
                      : 'Adds dedicated Home Screen icon'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClosePopup}
                className="p-2 min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close popup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              {config.description}
            </p>

            {/* Clear step-by-step instructions by platform */}
            {!alreadyInstalled && (
              <div className="space-y-2.5 text-xs text-slate-700">
                {isIOS ? (
                  <div className="p-3.5 rounded-2xl bg-indigo-50 border-2 border-indigo-300 space-y-2">
                    <div className="font-black text-indigo-950 flex items-center gap-1.5 text-sm">
                      <Share2 className="w-4 h-4 text-indigo-700 shrink-0" />
                      <span>iPhone / iPad — Add to Home Screen Steps</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1 font-semibold text-slate-800">
                      <li>Open this page in <strong>Safari</strong> browser.</li>
                      <li>
                        Tap the <strong>Share</strong> icon (square with upward arrow).
                      </li>
                      <li>
                        Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>, then tap{' '}
                        <strong>Add</strong>.
                      </li>
                    </ol>
                  </div>
                ) : (
                  <>
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                      <div className="font-black text-emerald-950 flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>Android Chrome</span>
                      </div>
                      <p className="font-medium">
                        Tap <strong>INSTALL NOW</strong> below, or open Chrome menu (<strong>&#8942;</strong>) &rarr;{' '}
                        <strong>&ldquo;Install app&rdquo;</strong> / <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
                      <div className="font-black text-sky-950 flex items-center gap-1.5">
                        <Laptop className="w-4 h-4 text-sky-700 shrink-0" />
                        <span>Laptop Chrome / Microsoft Edge</span>
                      </div>
                      <p className="font-medium">
                        Click <strong>INSTALL NOW</strong> below, or click the install icon in your address bar.
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 space-y-1">
                      <div className="font-black text-slate-900 flex items-center gap-1.5">
                        <Share2 className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>iPhone / iPad Safari</span>
                      </div>
                      <p className="font-medium">
                        Tap <strong>Share</strong> &rarr; <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {statusMessage && (
              <div
                className={`p-3 rounded-2xl text-xs font-bold flex items-start gap-2 border ${
                  installPhase === 'installed' || alreadyInstalled
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : installPhase === 'installing'
                      ? 'bg-sky-50 border-sky-300 text-sky-950'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                {installPhase === 'installed' || alreadyInstalled ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : installPhase === 'installing' ? (
                  <Loader2 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5 animate-spin" />
                ) : (
                  <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                )}
                <span>{statusMessage}</span>
              </div>
            )}

            {/* Big clear [ INSTALL NOW ] / [ OPEN APP ] and [ CLOSE ] buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              {alreadyInstalled ? (
                <button
                  type="button"
                  onClick={() => handleOpenApp()}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#065F46] to-[#047857] hover:from-[#064E3B] hover:to-[#065F46] text-white text-sm font-black uppercase tracking-wide shadow-lg active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 text-[#FDE68A] shrink-0" />
                  <span>OPEN APP</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleInstallNow}
                  disabled={installPhase === 'installing'}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#065F46] to-[#047857] hover:from-[#064E3B] hover:to-[#065F46] text-white text-sm font-black uppercase tracking-wide shadow-lg active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80"
                >
                  {installPhase === 'installing' ? (
                    <>
                      <Loader2 className="w-4 h-4 text-[#FDE68A] shrink-0 animate-spin" />
                      <span>Installing... Please wait</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#FDE68A] shrink-0" />
                      <span>INSTALL NOW</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleClosePopup}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-black uppercase tracking-wide active:scale-[0.98] transition-all cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
