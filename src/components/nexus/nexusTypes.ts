export type NexusSubPageId =
  | 'gist-world'
  | 'connect'
  | 'vibes'
  | 'moments'
  | 'assembly'
  | 'mind-pro';

export interface NexusIntegrationConfig {
  id: NexusSubPageId;
  slug: string;
  name: string;
  tagline: string;
  shortDesc: string;
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  accentText: string;
  buttonBg: string;
}

export const NEXUS_BTN_SHADOW = 'shadow-[0_4px_10px_rgba(0,0,0,0.15)] font-bold tracking-[0.2px]';
export const NEXUS_BTN_PRIMARY = `bg-[#0F4C8C] hover:bg-[#0B396A] text-[#FFFFFF] ${NEXUS_BTN_SHADOW}`;
export const NEXUS_BTN_GREEN = `bg-[#1E7A46] hover:bg-[#155E35] text-[#FFFFFF] ${NEXUS_BTN_SHADOW}`;
export const NEXUS_BTN_DARK = `bg-[#111111] hover:bg-[#000000] text-[#FFFFFF] ${NEXUS_BTN_SHADOW}`;
export const NEXUS_HEADING_CLASS = 'font-extrabold text-[#111111] tracking-[-0.01em]';

// Stage 1: Global High-Contrast Tokens (Title #111111, Body #222222, Subtitle #444444)
export const NEXUS_TOKENS = {
  title: 'text-[#111111] font-bold',
  body: 'text-[#222222] font-medium',
  subtitle: 'text-[#444444] font-medium',
  card: 'bg-[#FFFFFF] border border-[#E5E7EB] rounded-[12px] shadow-md text-[#222222]',
  popup: 'bg-[#FFFFFF] border border-[#E5E7EB] rounded-[12px] shadow-2xl text-[#222222]',
  pageBg: 'bg-[#F8F9FB]',
  pinBadge: 'bg-[#4F46E5] text-[#FFFFFF] font-bold',
  unreadCard: 'bg-[#EEF2FF] border border-[#C7D2FE] border-l-4 border-l-[#4F46E5] text-[#111111]',
  readCard: 'bg-[#FFFFFF] border border-[#E5E7EB] text-[#222222]',
  alerts: {
    success: 'bg-[#E6F9EC] border border-[#86EFAC] text-[#14532D] font-semibold',
    warning: 'bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] font-semibold',
    error: 'bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] font-semibold',
    info: 'bg-[#DBEAFE] border border-[#93C5FD] text-[#1E40AF] font-semibold',
  },
  dark: {
    card: 'bg-[#1F2937] border border-[#374151] text-[#FFFFFF]',
    subtitle: 'text-[#E5E7EB]',
  },
} as const;

export const NEXUS_INTEGRATIONS: NexusIntegrationConfig[] = [
  {
    id: 'gist-world',
    slug: 'gist-world',
    name: 'EFADO Gist World',
    tagline: 'Community Feed, Groups, Events & Stories',
    shortDesc: 'Posts, reactions, comments, shares, groups, pages, live feed, and saved gist.',
    cardBg: 'bg-sky-50',
    cardBorder: 'border-sky-200',
    iconBg: 'bg-sky-100 text-[#0F4C8C]',
    accentText: 'text-[#0F4C8C] font-extrabold',
    buttonBg: `bg-[#0F4C8C] hover:bg-[#0B396A] text-white ${NEXUS_BTN_SHADOW}`
  },
  {
    id: 'connect',
    slug: 'connect',
    name: 'EFADO Connect',
    tagline: 'Private Chats, Voice Notes & Calls',
    shortDesc: 'Direct chat, group chat, voice notes, voice & video calls, status, and file sharing.',
    cardBg: 'bg-emerald-50',
    cardBorder: 'border-emerald-200',
    iconBg: 'bg-emerald-100 text-[#1E7A46]',
    accentText: 'text-[#1E7A46] font-extrabold',
    buttonBg: `bg-[#1E7A46] hover:bg-[#155E35] text-white ${NEXUS_BTN_SHADOW}`
  },
  {
    id: 'vibes',
    slug: 'vibes',
    name: 'EFADO Vibes',
    tagline: 'Short Videos, Music & Creator Fund',
    shortDesc: 'Watch & post short videos, add music, try duets, live vibes, and track earnings.',
    cardBg: 'bg-rose-50',
    cardBorder: 'border-rose-200',
    iconBg: 'bg-rose-100 text-[#BE123C]',
    accentText: 'text-[#BE123C] font-extrabold',
    buttonBg: `bg-[#BE123C] hover:bg-[#9F1239] text-white ${NEXUS_BTN_SHADOW}`
  },
  {
    id: 'moments',
    slug: 'moments',
    name: 'EFADO Moments',
    tagline: 'Stories, Photo Gallery & Close Friends',
    shortDesc: 'Share clear photos, highlights, explore moments, close friends, and saved albums.',
    cardBg: 'bg-purple-50',
    cardBorder: 'border-purple-200',
    iconBg: 'bg-purple-100 text-[#6D28D9]',
    accentText: 'text-[#6D28D9] font-extrabold',
    buttonBg: `bg-[#6D28D9] hover:bg-[#5B21B6] text-white ${NEXUS_BTN_SHADOW}`
  },
  {
    id: 'assembly',
    slug: 'assembly',
    name: 'EFADO Assembly',
    tagline: 'Big Channels, Polls & Broadcasts',
    shortDesc: 'Large communities, announcements, live polls, pinned updates, and channel tools.',
    cardBg: 'bg-amber-50',
    cardBorder: 'border-amber-200',
    iconBg: 'bg-amber-100 text-[#B45309]',
    accentText: 'text-[#B45309] font-extrabold',
    buttonBg: `bg-[#B45309] hover:bg-[#92400E] text-white ${NEXUS_BTN_SHADOW}`
  },
  {
    id: 'mind-pro',
    slug: 'mind-pro',
    name: 'EFADO Mind Pro',
    tagline: 'Home of Reason, Voice Mark & EFADO AI',
    shortDesc: 'Voice Mark tools, EFADO AI assistant, Human support chat, and Mind Pro faculties.',
    cardBg: 'bg-indigo-50',
    cardBorder: 'border-indigo-200',
    iconBg: 'bg-indigo-100 text-[#3730A3]',
    accentText: 'text-[#3730A3] font-extrabold',
    buttonBg: `bg-[#3730A3] hover:bg-[#312E81] text-white ${NEXUS_BTN_SHADOW}`
  }
];

export type ReactionKey = 'Like' | 'Love' | 'Care' | 'Laugh' | 'Wow' | 'Sad';

export const REACTION_LIST: Array<{ key: ReactionKey; emoji: string; color: string }> = [
  { key: 'Like', emoji: '👍', color: 'text-[#0F4C8C]' },
  { key: 'Love', emoji: '❤️', color: 'text-[#BE123C]' },
  { key: 'Care', emoji: '🤗', color: 'text-[#B45309]' },
  { key: 'Laugh', emoji: '😂', color: 'text-orange-700' },
  { key: 'Wow', emoji: '😮', color: 'text-[#6D28D9]' },
  { key: 'Sad', emoji: '😢', color: 'text-slate-700' }
];

export function normalizeEfadoPhone(raw: string): string {
  const digits = String(raw || '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  const clean = digits.replace(/\+/g, '');
  if (clean.startsWith('234') && clean.length >= 13) {
    return `0${clean.slice(3, 13)}`;
  }
  if (clean.startsWith('0') && clean.length === 11) {
    return clean;
  }
  if (clean.length === 10 && /^[789]\d{9}$/.test(clean)) {
    return `0${clean}`;
  }
  return clean;
}

export function toWhatsAppDialDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

export async function compressNexusImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxSide = 1080;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function fileToSafeDataUrl(file: File, maxBytes = 650 * 1024): Promise<string> {
  if (file.size > maxBytes && !file.type.startsWith('image/')) {
    throw new Error('File is larger than 650 KB. Please choose a smaller file.');
  }
  if (file.type.startsWith('image/')) {
    return compressNexusImage(file);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

export function formatRelativeTime(ts: any): string {
  if (!ts) return 'Just now';
  let ms = 0;
  if (typeof ts?.toMillis === 'function') ms = ts.toMillis();
  else if (typeof ts?.seconds === 'number') ms = ts.seconds * 1000;
  else if (ts instanceof Date) ms = ts.getTime();
  else if (typeof ts === 'string' || typeof ts === 'number') ms = new Date(ts).getTime();
  if (!ms || Number.isNaN(ms)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ms).toLocaleDateString();
}
