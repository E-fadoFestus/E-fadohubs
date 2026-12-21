import { useEffect, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  getStoredInstallPrompt,
  getStoredInstallPromptHubId,
  setStoredInstallPrompt,
  subscribeInstallPrompt,
  waitForPromptForHub,
  isRunningStandalonePwa,
  isAppleIosDevice,
  detectActiveHubPwaId,
  getInitialManifestHubId,
  getInstalledHubIds,
  markHubInstalled,
  clearHubInstalled,
  subscribeInstalledHubs,
  type BeforeInstallPromptEventLike,
  type InstallableHubId,
} from '../utils/hubPwaInstall';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEventLike | null>(() =>
    getStoredInstallPrompt()
  );
  const [promptHubId, setPromptHubId] = useState<InstallableHubId | null>(() =>
    getStoredInstallPromptHubId()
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
      setPromptHubId(getStoredInstallPromptHubId());
    };
    const syncInstalledHubs = () => {
      setInstalledHubIds(getInstalledHubIds());
    };

    const unsubscribeStore = subscribeInstallPrompt(syncFromStore);
    const unsubscribeInstalled = subscribeInstalledHubs(syncInstalledHubs);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEv = e as BeforeInstallPromptEventLike;
      const manifestHub = getInitialManifestHubId();
      clearHubInstalled(manifestHub);
      setStoredInstallPrompt(promptEv, manifestHub);
      setDeferredPrompt(promptEv);
      setPromptHubId(manifestHub);
    };

    const handleAppInstalled = () => {
      const currentHub =
        getStoredInstallPromptHubId() || getInitialManifestHubId() || detectActiveHubPwaId();
      markHubInstalled(currentHub);
      setIsInstalled(true);
      setStoredInstallPrompt(null, null);
      setDeferredPrompt(null);
      setPromptHubId(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      unsubscribeStore();
      unsubscribeInstalled();
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(
    async (hubId?: InstallableHubId): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
      const targetHub = hubId || detectActiveHubPwaId();
      const pageManifestHub = getInitialManifestHubId();

      let promptToUse: BeforeInstallPromptEventLike | null = null;
      const storedPrompt = deferredPrompt || getStoredInstallPrompt();
      const storedHub = getStoredInstallPromptHubId();

      if (storedPrompt && storedHub === targetHub) {
        promptToUse = storedPrompt;
      } else if (pageManifestHub === targetHub) {
        promptToUse = await waitForPromptForHub(targetHub, 4000);
      }

      if (!promptToUse) {
        return 'unavailable';
      }

      try {
        await promptToUse.prompt();
        const { outcome } = await promptToUse.userChoice;
        if (outcome === 'accepted') {
          markHubInstalled(targetHub);
          setIsInstalled(true);
          setStoredInstallPrompt(null, null);
          setDeferredPrompt(null);
          setPromptHubId(null);
        }
        return outcome;
      } catch {
        return 'unavailable';
      }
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
    promptHubId,
    isInstalled,
    isStandalone: isRunningStandalonePwa(),
    isIOS,
    isNativeAndroid,
    triggerInstall,
    isHubInstalled,
    markInstalled,
  };
}
