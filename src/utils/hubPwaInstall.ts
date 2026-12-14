import { Capacitor } from '@capacitor/core';

export type InstallableHubId =
  | 'super-app'
  | 'efado-cbt'
  | 'nexus-hub'
  | 'job-cbt'
  | 'game-arena';

export interface HubPwaConfig {
  id: InstallableHubId;
  name: string;
  shortName: string;
  buttonLabel: string;
  description: string;
  manifestPath: string;
  startUrl: string;
  iconUrl: string;
  accentGradient: string;
}

export const HUB_PWA_CONFIGS: Record<InstallableHubId, HubPwaConfig> = {
  'super-app': {
    id: 'super-app',
    name: 'EFADO Super App',
    shortName: 'EFADO',
    buttonLabel: 'Install EFADO Super App',
    description: 'Full ecosystem: Marketplace, Education CBT, Nexus Hub, Game Arena & Services.',
    manifestPath: '/manifest.json',
    startUrl: '/',
    iconUrl: '/efado_super_app_192.png',
    accentGradient: 'from-emerald-600 to-teal-700',
  },
  'efado-cbt': {
    id: 'efado-cbt',
    name: 'EFADO CBT - JAMB, Post-UTME',
    shortName: 'EFADO CBT',
    buttonLabel: 'Install EFADO CBT - JAMB, Post-UTME',
    description: 'Standalone icon that opens straight into JAMB, Post-UTME, WAEC & NECO CBT.',
    manifestPath: '/manifests/cbt.json',
    startUrl: '/?hub=EDUCATION&app=efado-cbt',
    iconUrl: '/efado_jamb_cbt_192.png',
    accentGradient: 'from-[#065F46] to-[#047857]',
  },
  'nexus-hub': {
    id: 'nexus-hub',
    name: 'Nexus Hub - EFADO Super App',
    shortName: 'Nexus Hub',
    buttonLabel: 'Install Nexus Hub',
    description: 'Standalone icon that opens straight into Live Classes, Study Rooms & Chat.',
    manifestPath: '/manifests/nexus-hub.json',
    startUrl: '/hub/nexus-hub',
    iconUrl: '/efado_super_app_192.png',
    accentGradient: 'from-indigo-600 to-violet-700',
  },
  'job-cbt': {
    id: 'job-cbt',
    name: 'Job CBT - EFADO Super App',
    shortName: 'Job CBT',
    buttonLabel: 'Install Job CBT',
    description: 'Standalone icon that opens straight into Job Interview & Aptitude CBT.',
    manifestPath: '/manifests/job-cbt.json',
    startUrl: '/?hub=EDUCATION&section=JOB_CBT',
    iconUrl: '/efado_jamb_cbt_192.png',
    accentGradient: 'from-[#4F46E5] to-[#674CF3]',
  },
  'game-arena': {
    id: 'game-arena',
    name: 'Game Arena - EFADO Super App',
    shortName: 'Game Arena',
    buttonLabel: 'Install Game Arena',
    description: 'Standalone icon that opens straight into EFADO Game Arena.',
    manifestPath: '/manifests/game-arena.json',
    startUrl: '/hub/arena',
    iconUrl: '/efado_super_app_192.png',
    accentGradient: 'from-orange-600 to-rose-600',
  },
};

export const INSTALLABLE_MINI_HUBS: HubPwaConfig[] = [
  HUB_PWA_CONFIGS['efado-cbt'],
  HUB_PWA_CONFIGS['nexus-hub'],
  HUB_PWA_CONFIGS['job-cbt'],
  HUB_PWA_CONFIGS['game-arena'],
];

export interface BeforeInstallPromptEventLike extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const GLOBAL_PROMPT_KEY = '__efadoDeferredInstallPrompt';
const PROMPT_UPDATED_EVENT = 'efado:pwa-prompt-updated';
const INSTALLED_HUBS_STORAGE_KEY = 'efado_installed_pwa_hubs_v1';
const INSTALLED_UPDATED_EVENT = 'efado:pwa-installed-updated';

export function getInstalledHubIds(): InstallableHubId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(INSTALLED_HUBS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isHubMarkedInstalled(hubId: InstallableHubId): boolean {
  return getInstalledHubIds().includes(hubId);
}

export function markHubInstalled(hubId: InstallableHubId): void {
  if (typeof window === 'undefined') return;
  try {
    const current = new Set(getInstalledHubIds());
    current.add(hubId);
    window.localStorage.setItem(INSTALLED_HUBS_STORAGE_KEY, JSON.stringify(Array.from(current)));
    window.dispatchEvent(new CustomEvent(INSTALLED_UPDATED_EVENT));
  } catch {}
}

export function clearHubInstalled(hubId: InstallableHubId): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getInstalledHubIds();
    if (!current.includes(hubId)) return;
    const next = current.filter((id) => id !== hubId);
    window.localStorage.setItem(INSTALLED_HUBS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(INSTALLED_UPDATED_EVENT));
  } catch {}
}

export function subscribeInstalledHubs(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(INSTALLED_UPDATED_EVENT, cb);
  return () => window.removeEventListener(INSTALLED_UPDATED_EVENT, cb);
}

export async function checkRelatedInstalledApps(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  try {
    const fn = (navigator as any).getInstalledRelatedApps;
    if (typeof fn !== 'function') return false;
    const related = await fn.call(navigator);
    return Array.isArray(related) && related.length > 0;
  } catch {
    return false;
  }
}

export function getStoredInstallPrompt(): BeforeInstallPromptEventLike | null {
  if (typeof window === 'undefined') return null;
  return (window as any)[GLOBAL_PROMPT_KEY] || null;
}

export function setStoredInstallPrompt(promptEvent: BeforeInstallPromptEventLike | null): void {
  if (typeof window === 'undefined') return;
  (window as any)[GLOBAL_PROMPT_KEY] = promptEvent;
  window.dispatchEvent(new CustomEvent(PROMPT_UPDATED_EVENT));
}

export function subscribeInstallPrompt(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(PROMPT_UPDATED_EVENT, cb);
  return () => window.removeEventListener(PROMPT_UPDATED_EVENT, cb);
}

export function isRunningStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    Capacitor.isNativePlatform()
  );
}

export function isAppleIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
}

export function detectActiveHubPwaId(): InstallableHubId {
  if (typeof window === 'undefined') return 'super-app';
  try {
    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const sp = new URLSearchParams(window.location.search);
    const installHub = sp.get('installHub')?.toLowerCase();
    const appParam = sp.get('app')?.toLowerCase();
    const hubParam = sp.get('hub')?.toUpperCase();
    const sectionParam = sp.get('section')?.toUpperCase();

    if (installHub === 'efado-cbt' || appParam === 'efado-cbt' || appParam === 'jamb-cbt') {
      return 'efado-cbt';
    }
    if (installHub === 'job-cbt' || appParam === 'job-cbt' || sectionParam === 'JOB_CBT') {
      return 'job-cbt';
    }
    if (installHub === 'nexus-hub' || appParam === 'nexus-hub' || pathname === '/hub/nexus-hub') {
      return 'nexus-hub';
    }
    if (installHub === 'game-arena' || appParam === 'game-arena' || pathname === '/hub/arena') {
      return 'game-arena';
    }
    if (hubParam === 'EDUCATION') {
      return 'efado-cbt';
    }
  } catch {}
  return 'super-app';
}

export function applyHubManifestMeta(hubId: InstallableHubId): HubPwaConfig {
  const cfg = HUB_PWA_CONFIGS[hubId] || HUB_PWA_CONFIGS['super-app'];
  if (typeof document === 'undefined') return cfg;

  try {
    const manifestLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifestLink && manifestLink.getAttribute('href') !== cfg.manifestPath) {
      manifestLink.setAttribute('href', cfg.manifestPath);
    }

    const appleTitle = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
    if (appleTitle) {
      appleTitle.setAttribute('content', cfg.shortName);
    }

    const appleIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (appleIcon) {
      appleIcon.setAttribute('href', cfg.iconUrl);
    }

    document.title = cfg.id === 'super-app' ? 'EFADO Super App | All-in-One Ecosystem' : cfg.name;
  } catch {}

  return cfg;
}
