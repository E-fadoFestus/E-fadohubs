import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Download, Smartphone, Laptop, ExternalLink, Share2, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { IosInstallGuideModal } from './IosInstallGuideModal';
import {
  HUB_PWA_CONFIGS,
  applyHubManifestMeta,
  detectActiveHubPwaId,
  type InstallableHubId,
} from '../utils/hubPwaInstall';

interface HubPwaInstallButtonProps {
  hubId: InstallableHubId;
  compact?: boolean;
  className?: string;
  labelOverride?: string;
}

export const HubPwaInstallButton: React.FC<HubPwaInstallButtonProps> = ({
  hubId,
  compact = false,
  className = '',
  labelOverride,
}) => {
  const { canInstallNativePrompt, isInstalled, isIOS, isNativeAndroid, triggerInstall } = usePWAInstall();
  const [showFallbackSheet, setShowFallbackSheet] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Never display web PWA mini-hub installers inside the Play Store native app
  if (isNativeAndroid || Capacitor.isNativePlatform()) {
    return null;
  }

  // If already running standalone inside this specific hub, no need to repeat
  const activeHubId = detectActiveHubPwaId();
  if (isInstalled && activeHubId === hubId) {
    return null;
  }

  const config = HUB_PWA_CONFIGS[hubId];
  const buttonText =
    labelOverride || (compact ? `Install ${config.shortName}` : config.buttonLabel);

  const handleInstallClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    // Update manifest & Apple web app meta right away
    applyHubManifestMeta(hubId);

    // If user is already on this hub's route and Chromium has a deferred prompt ready, prompt directly
    if (activeHubId === hubId && canInstallNativePrompt) {
      const outcome = await triggerInstall();
      if (outcome === 'accepted') return;
    }

    if (isIOS) {
      // On iOS Safari, Adding to Home Screen saves the active URL; switch URL if installing from another page
      if (activeHubId !== hubId && typeof window !== 'undefined') {
        try {
          window.history.pushState({}, '', config.startUrl);
          window.dispatchEvent(new PopStateEvent('popstate'));
        } catch {}
      }
      setShowIosGuide(true);
      return;
    }

    setShowFallbackSheet(true);
  };

  const handleOpenDedicatedRouteToInstall = () => {
    setShowFallbackSheet(false);
    applyHubManifestMeta(hubId);
    if (typeof window !== 'undefined') {
      const sep = config.startUrl.includes('?') ? '&' : '?';
      window.location.assign(`${config.startUrl}${sep}installHub=${hubId}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-black transition-all shadow-sm cursor-pointer whitespace-nowrap ${
          compact
            ? `px-2.5 py-1.5 min-h-[34px] text-[11px] bg-gradient-to-r ${config.accentGradient} text-white border border-white/25 hover:brightness-110`
            : `px-3.5 py-2 min-h-[40px] text-xs bg-gradient-to-r ${config.accentGradient} text-white border border-white/25 hover:brightness-110`
        } ${className}`}
        title={config.buttonLabel}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{buttonText}</span>
      </button>

      {showFallbackSheet && (
        <div
          className="fixed inset-0 z-[165] bg-slate-950/80 backdrop-blur-md p-4 flex items-center justify-center"
          onClick={() => setShowFallbackSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white text-slate-900 border-2 border-emerald-700/30 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={config.iconUrl}
                  alt={config.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                    {config.buttonLabel}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                    Creates a dedicated Home Screen icon
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFallbackSheet(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer shrink-0"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {config.description}
            </p>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div className="font-black text-emerald-950 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Android Chrome</span>
                </div>
                <p>
                  Tap the browser menu (<strong>&#8942;</strong>) at the top-right and select{' '}
                  <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                  <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
                <div className="font-black text-sky-950 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-sky-700 shrink-0" />
                  <span>Laptop Chrome / Microsoft Edge</span>
                </div>
                <p>
                  Click the <strong>Install</strong> icon inside the right side of the address bar, or open menu{' '}
                  <strong>&#8942; &rarr; Cast, save, and share &rarr; Install {config.shortName}</strong>.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 space-y-1">
                <div className="font-black text-slate-900 flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>iPhone / iPad Safari</span>
                </div>
                <p>
                  Tap <strong>Share</strong> then <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              {activeHubId !== hubId && (
                <button
                  type="button"
                  onClick={handleOpenDedicatedRouteToInstall}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open {config.shortName} &amp; Install</span>
                </button>
              )}
              {activeHubId === hubId && canInstallNativePrompt && (
                <button
                  type="button"
                  onClick={async () => {
                    const out = await triggerInstall();
                    if (out === 'accepted') setShowFallbackSheet(false);
                  }}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Install Now</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFallbackSheet(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <IosInstallGuideModal
        isOpen={showIosGuide}
        onClose={() => setShowIosGuide(false)}
        appName={config.name}
        iconUrl={config.iconUrl}
        launchNote={`Opens directly into ${config.shortName} (${config.startUrl}) using your EFADO account.`}
      />
    </>
  );
};
