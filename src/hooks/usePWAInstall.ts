import { useEffect, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  getStoredInstallPrompt,
  setStoredInstallPrompt,
  subscribeInstallPrompt,
  isRunningStandalonePwa,
  isAppleIosDevice,
  detectActiveHubPwaId,
  getInstalledHubIds,
  markHubInstalled,
  clearHubInstalled,
  subscribeInstalledHubs,
  checkRelatedInstalledApps,
  type BeforeInstallPromptEventLike,
  type InstallableHubId,
} from '../utils/hubPwaInstall';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEventLike | null>(() =>
    getStoredInstallPrompt()
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isRunningStandalonePwa());
  const [installedHubIds, setInstalledHubIds] = useState<InstallableHubId[]>(() =>
    getInstalledHubIds()
  );

  const isIOS = isAppleIosDevice();
  const isNativeAndroid = typeof window !== 'undefined' && Capacitor.isNativePlatform();

  useEffect(() => {
    const syncFromStore = () => {
      setDeferredPrompt(getStoredInstallPrompt());
    };
    const syncInstalledHubs = () => {
      setInstalledHubIds(getInstalledHubIds());
    };

    const unsubscribeStore = subscribeInstallPrompt(syncFromStore);
    const unsubscribeInstalled = subscribeInstalledHubs(syncInstalledHubs);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEv = e as BeforeInstallPromptEventLike;
      // Chrome only fires beforeinstallprompt when the active manifest PWA is not currently installed
      clearHubInstalled(detectActiveHubPwaId());
      setStoredInstallPrompt(promptEv);
      setDeferredPrompt(promptEv);
    };

    const handleAppInstalled = () => {
      const currentHub = detectActiveHubPwaId();
      markHubInstalled(currentHub);
      setIsInstalled(true);
      setStoredInstallPrompt(null);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Check browser's getInstalledRelatedApps when available (Chromium Android/Desktop)
    void checkRelatedInstalledApps().then((relatedInstalled) => {
      if (relatedInstalled) {
        markHubInstalled(detectActiveHubPwaId());
      }
    });

    return () => {
      unsubscribeStore();
      unsubscribeInstalled();
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(
    async (hubId?: InstallableHubId): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
      const promptToUse = deferredPrompt || getStoredInstallPrompt();
      if (!promptToUse) return 'unavailable';
      await promptToUse.prompt();
      const { outcome } = await promptToUse.userChoice;
      if (outcome === 'accepted') {
        const targetHub = hubId || detectActiveHubPwaId();
        markHubInstalled(targetHub);
        setIsInstalled(true);
        setStoredInstallPrompt(null);
        setDeferredPrompt(null);
      }
      return outcome;
    },
    [deferredPrompt]
  );

  const isHubInstalled = useCallback(
    (hubId: InstallableHubId): boolean => {
      if (isRunningStandalonePwa() && detectActiveHubPwaId() === hubId) return true;
      return installedHubIds.includes(hubId);
    },
    [installedHubIds]
  );

  const markInstalled = useCallback((hubId: InstallableHubId) => {
    markHubInstalled(hubId);
    setInstalledHubIds(getInstalledHubIds());
  }, []);

  return {
    canInstallNativePrompt: Boolean(deferredPrompt || getStoredInstallPrompt()),
    isInstalled,
    isStandalone: isRunningStandalonePwa(),
    isIOS,
    isNativeAndroid,
    triggerInstall,
    isHubInstalled,
    markInstalled,
  };
}
