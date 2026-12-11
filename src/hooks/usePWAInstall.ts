import { useEffect, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  getStoredInstallPrompt,
  setStoredInstallPrompt,
  subscribeInstallPrompt,
  isRunningStandalonePwa,
  isAppleIosDevice,
  type BeforeInstallPromptEventLike,
} from '../utils/hubPwaInstall';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEventLike | null>(() =>
    getStoredInstallPrompt()
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isRunningStandalonePwa());

  const isIOS = isAppleIosDevice();
  const isNativeAndroid = typeof window !== 'undefined' && Capacitor.isNativePlatform();

  useEffect(() => {
    const syncFromStore = () => {
      setDeferredPrompt(getStoredInstallPrompt());
    };
    const unsubscribeStore = subscribeInstallPrompt(syncFromStore);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEv = e as BeforeInstallPromptEventLike;
      setStoredInstallPrompt(promptEv);
      setDeferredPrompt(promptEv);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setStoredInstallPrompt(null);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      unsubscribeStore();
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptToUse = deferredPrompt || getStoredInstallPrompt();
    if (!promptToUse) return 'unavailable';
    await promptToUse.prompt();
    const { outcome } = await promptToUse.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setStoredInstallPrompt(null);
      setDeferredPrompt(null);
    }
    return outcome;
  }, [deferredPrompt]);

  return {
    canInstallNativePrompt: Boolean(deferredPrompt || getStoredInstallPrompt()),
    isInstalled,
    isIOS,
    isNativeAndroid,
    triggerInstall,
  };
}
