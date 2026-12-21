export interface NexusWallpaper {
  id: string;
  label: string;
  style: Record<string, string>;
  isDark: boolean;
  swatch: string;
}

const KENTE_PATTERN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">` +
    `<rect width="80" height="80" fill="#0d3b2e" fill-opacity="0.06"/>` +
    `<path d="M0 20h80M0 60h80M20 0v80M60 0v80" stroke="#c99a2e" stroke-opacity="0.16" stroke-width="2"/>` +
    `<rect x="24" y="24" width="32" height="32" fill="none" stroke="#1e7a46" stroke-opacity="0.18" stroke-width="2"/>` +
    `<path d="M0 0l20 20M80 0L60 20M0 80l20-20M80 80L60 60" stroke="#c99a2e" stroke-opacity="0.13" stroke-width="1.5"/>` +
    `</svg>`
);

const ANKARA_PATTERN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
    `<circle cx="24" cy="24" r="16" fill="none" stroke="#0f4c8c" stroke-opacity="0.12" stroke-width="2"/>` +
    `<circle cx="24" cy="24" r="6" fill="#d97706" fill-opacity="0.12"/>` +
    `<circle cx="72" cy="72" r="16" fill="none" stroke="#1e7a46" stroke-opacity="0.14" stroke-width="2"/>` +
    `<circle cx="72" cy="72" r="6" fill="#d97706" fill-opacity="0.12"/>` +
    `<path d="M72 8L88 24L72 40L56 24Z" fill="none" stroke="#b45309" stroke-opacity="0.13" stroke-width="2"/>` +
    `<path d="M24 56L40 72L24 88L8 72Z" fill="none" stroke="#0a4d2e" stroke-opacity="0.13" stroke-width="2"/>` +
    `</svg>`
);

export const EFADO_AFRICAN_GEO_BG = `url("data:image/svg+xml,${ANKARA_PATTERN_SVG}")`;

export const NEXUS_PREMIUM_WALLPAPERS: NexusWallpaper[] = [
  {
    id: 'efado-green',
    label: 'EFADO Premium Green',
    isDark: false,
    swatch: 'linear-gradient(135deg,#0A4D2E,#1E7A46,#D4A017)',
    style: {
      backgroundImage: `url("data:image/svg+xml,${ANKARA_PATTERN_SVG}"), linear-gradient(145deg, #ecfdf5 0%, #f0f9f4 45%, #fefce8 100%)`,
      backgroundSize: '96px 96px, cover',
    },
  },
  {
    id: 'lagos-night',
    label: 'Lagos Night',
    isDark: true,
    swatch: 'linear-gradient(135deg,#061326,#0A2540,#0F4C8C)',
    style: {
      backgroundImage:
        'radial-gradient(circle at 20% 20%, rgba(250,204,21,0.16), transparent 40%), radial-gradient(circle at 80% 75%, rgba(16,185,129,0.2), transparent 45%), linear-gradient(160deg, #071427 0%, #0A1D4E 55%, #06281F 100%)',
    },
  },
  {
    id: 'abuja-city',
    label: 'Abuja City',
    isDark: false,
    swatch: 'linear-gradient(135deg,#e0f2fe,#fef3c7,#dcfce7)',
    style: {
      backgroundImage:
        'radial-gradient(circle at 85% 15%, rgba(217,119,6,0.16), transparent 45%), linear-gradient(160deg, #f0f9ff 0%, #f8fafc 48%, #fefce8 100%)',
    },
  },
  {
    id: 'sunset',
    label: 'Sunset',
    isDark: false,
    swatch: 'linear-gradient(135deg,#ffedd5,#fecdd3,#fef3c7)',
    style: {
      backgroundImage: 'linear-gradient(155deg, #fff7ed 0%, #ffedd5 45%, #ffe4e6 100%)',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean',
    isDark: false,
    swatch: 'linear-gradient(135deg,#e0f2fe,#cffafe,#dbeafe)',
    style: {
      backgroundImage: 'linear-gradient(155deg, #ecfeff 0%, #e0f2fe 50%, #dbeafe 100%)',
    },
  },
  {
    id: 'abstract',
    label: 'Abstract',
    isDark: false,
    swatch: 'linear-gradient(135deg,#ede9fe,#dbeafe,#dcfce7)',
    style: {
      backgroundImage:
        'radial-gradient(circle at 15% 25%, rgba(16,185,129,0.18), transparent 40%), radial-gradient(circle at 85% 30%, rgba(99,102,241,0.16), transparent 42%), radial-gradient(circle at 50% 85%, rgba(245,158,11,0.16), transparent 45%), linear-gradient(180deg,#f8fafc,#f1f5f9)',
    },
  },
  {
    id: 'kente',
    label: 'Kente Pattern',
    isDark: false,
    swatch: 'linear-gradient(135deg,#0A4D2E,#C99A2E,#991B1B)',
    style: {
      backgroundImage: `url("data:image/svg+xml,${KENTE_PATTERN_SVG}"), linear-gradient(150deg, #fefce8 0%, #ecfdf5 55%, #fef2f2 100%)`,
      backgroundSize: '80px 80px, cover',
    },
  },
  {
    id: 'ankara',
    label: 'Ankara Pattern',
    isDark: false,
    swatch: 'linear-gradient(135deg,#0F4C8C,#D97706,#1E7A46)',
    style: {
      backgroundImage: `url("data:image/svg+xml,${ANKARA_PATTERN_SVG}"), linear-gradient(145deg, #eff6ff 0%, #fefce8 52%, #ecfdf5 100%)`,
      backgroundSize: '96px 96px, cover',
    },
  },
  {
    id: 'dark-luxury',
    label: 'Dark Luxury',
    isDark: true,
    swatch: 'linear-gradient(135deg,#090D16,#14281D,#3F2E05)',
    style: {
      backgroundImage:
        'radial-gradient(circle at 20% 80%, rgba(212,160,23,0.14), transparent 45%), linear-gradient(160deg, #090d16 0%, #0d1b18 55%, #12151f 100%)',
    },
  },
  {
    id: 'minimal-white',
    label: 'Minimal White',
    isDark: false,
    swatch: 'linear-gradient(135deg,#ffffff,#f1f5f9)',
    style: {
      backgroundColor: '#f8fafc',
    },
  },
  {
    id: 'emerald-gold',
    label: 'Emerald Gold',
    isDark: true,
    swatch: 'linear-gradient(135deg,#042f2e,#0a4d2e,#78350f)',
    style: {
      backgroundImage: `url("data:image/svg+xml,${KENTE_PATTERN_SVG}"), linear-gradient(145deg, #052e22 0%, #0a4d2e 55%, #3d2c09 100%)`,
      backgroundSize: '80px 80px, cover',
    },
  },
  {
    id: 'royal-navy',
    label: 'Royal Navy',
    isDark: true,
    swatch: 'linear-gradient(135deg,#0f172a,#0A1D4E,#1e3a8a)',
    style: {
      backgroundImage: `url("data:image/svg+xml,${ANKARA_PATTERN_SVG}"), linear-gradient(160deg, #0a1633 0%, #0A1D4E 55%, #0f2e4f 100%)`,
      backgroundSize: '96px 96px, cover',
    },
  },
];

export interface NexusChatTheme {
  id: string;
  label: string;
  mineBubbleClass: string;
  accentHex: string;
  emojiPreset: string[];
}

export const NEXUS_CHAT_THEMES: NexusChatTheme[] = [
  {
    id: 'emerald',
    label: 'EFADO Emerald',
    mineBubbleClass: 'bg-gradient-to-br from-[#0A4D2E] to-[#1E7A46] text-white',
    accentHex: '#1E7A46',
    emojiPreset: ['👍', '❤️', '😂', '👏', '🔥', '🙏'],
  },
  {
    id: 'royal',
    label: 'Royal Navy',
    mineBubbleClass: 'bg-gradient-to-br from-[#0A1D4E] to-[#0F4C8C] text-white',
    accentHex: '#0F4C8C',
    emojiPreset: ['👍', '💙', '🎯', '🚀', '✨', '🤝'],
  },
  {
    id: 'gold',
    label: 'Gold Crown',
    mineBubbleClass: 'bg-gradient-to-br from-[#92400E] to-[#D97706] text-white',
    accentHex: '#D97706',
    emojiPreset: ['👑', '💰', '🙌', '⭐', '🔥', '🎉'],
  },
  {
    id: 'indigo',
    label: 'Scholar Indigo',
    mineBubbleClass: 'bg-gradient-to-br from-[#312E81] to-[#4F46E5] text-white',
    accentHex: '#4F46E5',
    emojiPreset: ['📚', '💡', '✅', '🧠', '👏', '🔥'],
  },
  {
    id: 'ruby',
    label: 'Ruby Pulse',
    mineBubbleClass: 'bg-gradient-to-br from-[#881337] to-[#BE123C] text-white',
    accentHex: '#BE123C',
    emojiPreset: ['❤️', '😍', '🎉', '✨', '🤗', '👍'],
  },
  {
    id: 'teal',
    label: 'Lagoon Teal',
    mineBubbleClass: 'bg-gradient-to-br from-[#115E59] to-[#0D9488] text-white',
    accentHex: '#0D9488',
    emojiPreset: ['👍', '🌊', '💚', '😄', '✅', '🙏'],
  },
];

export type SmartFolderId =
  | 'ALL'
  | 'UNREAD'
  | 'GROUPS'
  | 'CHANNELS'
  | 'SEMINARS'
  | 'MARKET'
  | 'MONEY'
  | 'STARRED'
  | 'ARCHIVED'
  | 'LOCKED';

export const SMART_FOLDERS: Array<{ id: SmartFolderId; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'UNREAD', label: 'Unread' },
  { id: 'GROUPS', label: 'Groups' },
  { id: 'CHANNELS', label: 'Channels' },
  { id: 'SEMINARS', label: 'Seminars' },
  { id: 'MARKET', label: 'Market' },
  { id: 'MONEY', label: 'Money' },
  { id: 'STARRED', label: 'Starred' },
  { id: 'ARCHIVED', label: 'Archived' },
  { id: 'LOCKED', label: 'Hidden' },
];

export const DAILY_EFADO_MOMENTS: string[] = [
  'Small consistent steps today build extraordinary success tomorrow.',
  'Excellence is not luck — it is preparation meeting opportunity.',
  'Your education, your network, and your discipline are your greatest assets.',
  'Stay focused, stay humble, and keep showing up for your goals.',
  'One clear decision today can reshape your entire year.',
  'Learn deeply, build honestly, and lift someone else as you rise.',
  'Every master was once a beginner who refused to quit.',
  'Wisdom opens doors that hurry can never unlock.',
  'Believe in the work you are putting in — results are compounding.',
  'Protect your peace, invest in knowledge, and celebrate progress.',
];

export function getDailyEfadoMoment(): string {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_EFADO_MOMENTS[day % DAILY_EFADO_MOMENTS.length];
}

export function detectCelebration(text: string): 'confetti' | 'coins' | null {
  const lower = String(text || '').toLowerCase();
  if (/(congratulations|congrats|happy birthday|hbd|well done|celebration|we made it)/i.test(lower)) {
    return 'confetti';
  }
  return null;
}

export function getAvatarGradient(seed: string): string {
  const palettes = [
    'from-[#0A4D2E] to-[#1E7A46]',
    'from-[#0A1D4E] to-[#0F4C8C]',
    'from-[#92400E] to-[#D97706]',
    'from-[#312E81] to-[#6366F1]',
    'from-[#881337] to-[#BE123C]',
    'from-[#115E59] to-[#0D9488]',
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return palettes[Math.abs(hash) % palettes.length];
}

export function getInitials(name: string): string {
  const parts = String(name || 'EF').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const NETWORK_BADGE_COLORS: Record<string, string> = {
  MTN: 'bg-[#FFCB05] text-[#111111]',
  GLO: 'bg-[#00A859] text-white',
  AIRTEL: 'bg-[#E60000] text-white',
  '9MOBILE': 'bg-[#006B3F] text-[#D7DF23]',
};

export const STATUS_BG_PRESETS = [
  { id: 'emerald', label: 'Emerald', css: 'linear-gradient(135deg,#0A4D2E,#1E7A46)' },
  { id: 'navy', label: 'Royal Navy', css: 'linear-gradient(135deg,#0A1D4E,#0F4C8C)' },
  { id: 'gold', label: 'Gold', css: 'linear-gradient(135deg,#92400E,#D97706)' },
  { id: 'ruby', label: 'Ruby', css: 'linear-gradient(135deg,#881337,#E11D48)' },
  { id: 'indigo', label: 'Indigo', css: 'linear-gradient(135deg,#312E81,#6366F1)' },
  { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg,#C2410C,#DB2777)' },
];
