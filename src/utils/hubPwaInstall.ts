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
    name: 'EFADO Nexus Hub',
    shortName: 'Nexus Hub',
    buttonLabel: 'Install Nexus Hub',
    description: 'Standalone icon that opens straight into Chat, Live Classes, Voice, Reels & AI Beauty Video.',
    manifestPath: '/manifests/nexus-hub.json',
    startUrl: '/hub/nexus-hub',
    iconUrl: '/efado_nexus_hub_192.png',
    accentGradient: 'from-[#0A4D2E] to-[#1E7A46]',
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
    name: 'EFADO Game Hub',
    shortName: 'Game Hub',
    buttonLabel: 'Install Game Hub',
    description: 'Standalone icon that opens straight into EFADO Game Hub.',
    manifestPath: '/manifests/game-arena.json',
    startUrl: '/hub/arena',
    iconUrl: '/efado_game_hub_192.png',
    accentGradient: 'from-[#0F172A] to-[#0E7490]',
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
const GLOBAL_PROMPT_HUB_KEY = '__efadoDeferredPromptHubId';
const GLOBAL_INITIAL_MANIFEST_HUB_KEY = '__efadoInitialManifestHubId';
const PROMPT_UPDATED_EVENT = 'efado:pwa-prompt-updated';
const INSTALLED_HUBS_STORAGE_KEY = 'efado_installed_pwa_hubs_v2';
const INSTALLED_UPDATED_EVENT = 'efado:pwa-installed-updated';
const MODAL_UPDATED_EVENT = 'efado:pwa-modal-updated';

let openInstallModalHubId: InstallableHubId | null = null;

export function getOpenInstallModalHubId(): InstallableHubId | null {
  return openInstallModalHubId;
}

export function openHubInstallModal(hubId: InstallableHubId): void {
  if (typeof window === 'undefined') return;
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has('openInstall')) {
      sp.delete('openInstall');
      const qs = sp.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
    }
  } catch {}
  openInstallModalHubId = hubId;
  window.dispatchEvent(new CustomEvent(MODAL_UPDATED_EVENT));
}

export function closeHubInstallModal(): void {
  if (typeof window === 'undefined') return;
  openInstallModalHubId = null;
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has('openInstall') || sp.has('installHub')) {
      sp.delete('openInstall');
      sp.delete('installHub');
      const qs = sp.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
    }
  } catch {}
  window.dispatchEvent(new CustomEvent(MODAL_UPDATED_EVENT));
}

export function subscribeInstallModal(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(MODAL_UPDATED_EVENT, cb);
  return () => window.removeEventListener(MODAL_UPDATED_EVENT, cb);
}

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

export function resolveManifestHubIdFromHref(href?: string | null): InstallableHubId {
  const clean = String(href || '').toLowerCase();
  if (clean.includes('job-cbt.json')) return 'job-cbt';
  if (clean.includes('cbt.json')) return 'efado-cbt';
  if (clean.includes('nexus-hub.json')) return 'nexus-hub';
  if (clean.includes('game-arena.json')) return 'game-arena';
  return 'super-app';
}

export function getActiveManifestHubId(): InstallableHubId {
  if (typeof document === 'undefined') return 'super-app';
  const manifestLink = document.getElementById('efado-manifest-link') as HTMLLinkElement | null
    || document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  return resolveManifestHubIdFromHref(manifestLink?.getAttribute('href'));
}

export function getInitialManifestHubId(): InstallableHubId {
  if (typeof window === 'undefined') return 'super-app';
  const initial = (window as any)[GLOBAL_INITIAL_MANIFEST_HUB_KEY] as InstallableHubId | undefined;
  if (initial && HUB_PWA_CONFIGS[initial]) return initial;
  return getActiveManifestHubId();
}

export function getStoredInstallPrompt(): BeforeInstallPromptEventLike | null {
  if (typeof window === 'undefined') return null;
  return (window as any)[GLOBAL_PROMPT_KEY] || null;
}

export function getStoredInstallPromptHubId(): InstallableHubId | null {
  if (typeof window === 'undefined') return null;
  return (window as any)[GLOBAL_PROMPT_HUB_KEY] || null;
}

export function setStoredInstallPrompt(
  promptEvent: BeforeInstallPromptEventLike | null,
  hubId?: InstallableHubId | null
): void {
  if (typeof window === 'undefined') return;
  (window as any)[GLOBAL_PROMPT_KEY] = promptEvent;
  (window as any)[GLOBAL_PROMPT_HUB_KEY] = promptEvent
    ? hubId || getInitialManifestHubId()
    : null;
  window.dispatchEvent(new CustomEvent(PROMPT_UPDATED_EVENT));
}

export function subscribeInstallPrompt(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(PROMPT_UPDATED_EVENT, cb);
  return () => window.removeEventListener(PROMPT_UPDATED_EVENT, cb);
}

export async function waitForPromptForHub(
  targetHubId: InstallableHubId,
  timeoutMs = 4000
): Promise<BeforeInstallPromptEventLike | null> {
  const current = getStoredInstallPrompt();
  const currentHub = getStoredInstallPromptHubId();
  if (current && (!currentHub || currentHub === targetHubId)) {
    return current;
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (ev: BeforeInstallPromptEventLike | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      unsub();
      resolve(ev);
    };

    const unsub = subscribeInstallPrompt(() => {
      const next = getStoredInstallPrompt();
      const nextHub = getStoredInstallPromptHubId();
      if (next && (!nextHub || nextHub === targetHubId)) {
        finish(next);
      }
    });

    const timer = window.setTimeout(() => {
      const fallbackPrompt = getStoredInstallPrompt();
      const fallbackHub = getStoredInstallPromptHubId();
      if (fallbackPrompt && (!fallbackHub || fallbackHub === targetHubId)) {
        finish(fallbackPrompt);
      } else {
        finish(null);
      }
    }, timeoutMs);
  });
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

    if (installHub === 'job-cbt' || appParam === 'job-cbt' || sectionParam === 'JOB_CBT' || pathname.startsWith('/job-cbt')) {
      return 'job-cbt';
    }
    if (
      installHub === 'efado-cbt' ||
      appParam === 'efado-cbt' ||
      appParam === 'jamb-cbt' ||
      pathname === '/hub/education' ||
      pathname === '/education'
    ) {
      return 'efado-cbt';
    }
    if (installHub === 'nexus-hub' || appParam === 'nexus-hub' || pathname.startsWith('/hub/nexus-hub')) {
      return 'nexus-hub';
    }
    if (installHub === 'game-arena' || appParam === 'game-arena' || pathname.startsWith('/hub/arena')) {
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
    const manifestLink =
      (document.getElementById('efado-manifest-link') as HTMLLinkElement | null) ||
      document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifestLink && manifestLink.getAttribute('href') !== cfg.manifestPath) {
      manifestLink.setAttribute('href', cfg.manifestPath);
    }

    const appleTitle = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
    if (appleTitle) {
      appleTitle.setAttribute('content', cfg.shortName);
    }

    const appleIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (appleIcon) {
      appleIcon.setAttribute(
        'href',
        cfg.id === 'nexus-hub'
          ? '/efado_nexus_hub_180.png'
          : cfg.id === 'game-arena'
            ? '/efado_game_hub_180.png'
            : cfg.iconUrl
      );
    }

    if (cfg.id === 'nexus-hub' || cfg.id === 'game-arena') {
      const favIcon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (favIcon) favIcon.setAttribute('href', cfg.iconUrl);
      const scIcon = document.querySelector<HTMLLinkElement>('link[rel="shortcut icon"]');
      if (scIcon) scIcon.setAttribute('href', cfg.iconUrl);
    }

    document.title = cfg.id === 'super-app' ? 'EFADO Super App | All-in-One Ecosystem' : cfg.name;
  } catch {}

  return cfg;
}
