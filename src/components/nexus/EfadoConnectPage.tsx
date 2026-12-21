import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  BellOff,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Edit3,
  FileText,
  Forward,
  Info,
  KeyRound,
  Languages,
  Lock,
  MapPin,
  Megaphone,
  Mic,
  MicOff,
  Paperclip,
  Phone,
  PhoneOff,
  Pin,
  Plus,
  RefreshCw,
  Reply,
  Search,
  Send,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Users,
  Video,
  VideoOff,
  Volume2,
  Vote,
  Wallet,
  Wifi,
  WifiOff,
  X,
  Moon,
  Sun,
  Monitor,
  Loader2,
  Square,
  GraduationCap,
  Accessibility,
  BadgeCheck,
  Bot,
  CalendarClock,
  CheckCircle2,
  Coins,
  PanelRight,
  Radio,
  Shield,
  Wand2,
} from 'lucide-react';
import { NexusVoiceRecorder, type RecordedVoiceNote } from './NexusVoiceRecorder';
import { NexusVoicePlayer } from './NexusVoicePlayer';
import {
  EFADO_AFRICAN_GEO_BG,
  NETWORK_BADGE_COLORS,
  NEXUS_CHAT_THEMES,
  NEXUS_PREMIUM_WALLPAPERS,
  SMART_FOLDERS,
  STATUS_BG_PRESETS,
  type SmartFolderId,
  detectCelebration,
  getAvatarGradient,
  getDailyEfadoMoment,
  getInitials,
} from './nexusChatTheme';
import { NexusCelebrationLayer } from './NexusCelebrationLayer';
import { NexusChatDetailsPanel } from './NexusChatDetailsPanel';
import {
  BusinessAutoReplyModal,
  CircleVideoRecorderModal,
  MemberProfileQrModal,
  QuizAssignmentModal,
  ScheduledMessagesModal,
  StatusViewerModal,
  VoiceCloneNoteModal,
  VoiceRoomModal,
  type BusinessAutoReplySettings,
  type ScheduledMessageItem,
} from './NexusChatModals';
import {
  loadBeautySettings,
  saveBeautySettings,
  startRealtimeBeautyStream,
  type BeautyLevel,
  type BeautySettings,
} from './efadoBeautyEngine';
import { BeautySettingsModal, MediaPolishModal } from './EfadoBeautyStudioModal';
import {
  OFFLINE_CONNECT_PLANS,
  type OfflineActivationLicense,
  type OfflinePlanId,
} from '../../constants/offlineConnectConfig';
import {
  getOfflineLicenseStatus,
  getOrCreateOfflineDeviceId,
  loadOfflineLicense,
  saveOfflineLicense,
} from '../../services/offlineConnectEngine';
import { OfflinePinGateModal } from '../connect/OfflinePinGateModal';
import { OfflineConnectWorkspace } from '../connect/OfflineConnectWorkspace';
import { auth, db, collection, doc, limit, onSnapshot, query, setDoc, where } from '../../firebase';
import { getBackendUrl } from '../../config/backend';
import { UserProfile } from '../../types';
import { efadoNexusApi, startEfadoWebRtcSession, type NexusLanguageCode } from '../../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  fileToSafeDataUrl,
  formatRelativeTime,
} from './nexusTypes';
import {
  clearNexusDiscussPrefill,
  clearPrivateNexusReturnContext,
  markPrivateNexusPendingRestore,
  normalizeMainNexusRoomId,
  peekNexusDiscussPrefill,
  PrivateNexusReturnContext,
  readPrivateNexusReturnContext,
} from '../../utils/nexusReturnFlow';
import {
  EDU_NEXUS_CONNECT_EVENT,
  readStoredEduNexusSession,
  savePendingTapActivatePin,
  type EduNexusConnectedSession,
} from '../../utils/eduNexusConnectBus';

interface EfadoConnectPageProps {
  user: UserProfile;
  onBack: () => void;
  bargainContext?: any;
  initialRoomId?: string;
  initialRoomName?: string;
  initialMessage?: string;
}

const DEFAULT_ROOMS = [
  { id: 'connect-general', name: 'EFADO Family Lounge', kind: 'Private & Team Chat', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'tactical-hq', name: 'Community HQ Group', kind: 'Group Chat', badge: 'bg-sky-100 text-[#0F4C8C]' },
  { id: 'close-friends', name: 'Close Friends Circle', kind: 'Close Friends Channel', badge: 'bg-purple-100 text-[#6D28D9]' },
  { id: 'broadcast-list', name: 'Business Broadcast List', kind: 'Broadcast List', badge: 'bg-amber-100 text-[#B45309]' },
  { id: 'sarah', name: 'EFADO Concierge Desk', kind: 'Direct Chat', badge: 'bg-rose-100 text-[#BE123C]' },
];

const COMMUNITY_STUDY_ROOMS = [
  { id: 'JOB-CBT', name: 'Job Interview & CBT Prep Room', kind: 'Career & Aptitude Room', badge: 'bg-indigo-100 text-[#3730A3]' },
  { id: 'JAMB', name: 'JAMB Aspirants Main Room', kind: 'Exam Community', badge: 'bg-sky-100 text-[#0F4C8C]' },
  { id: 'WAEC', name: 'WAEC Candidates Room', kind: 'Exam Community', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'NECO', name: 'NECO Candidates Room', kind: 'Exam Community', badge: 'bg-purple-100 text-[#6D28D9]' },
  { id: 'POST-UTME', name: 'General Post-UTME Hub', kind: 'Post-UTME Aspirants Group', badge: 'bg-amber-100 text-[#B45309]' },
  { id: 'putme-2026-unilag', name: 'UNILAG 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-ui', name: 'UI 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-uniben', name: 'UNIBEN 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-oau', name: 'OAU 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-uniport', name: 'UNIPORT 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-fupre', name: 'FUPRE 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-unn', name: 'UNN 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-unical', name: 'UNICAL 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-abu', name: 'ABU 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-unilorin', name: 'UNILORIN 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-futa', name: 'FUTA 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-futo', name: 'FUTO 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-delsu', name: 'DELSU 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-lasu', name: 'LASU 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-rsu', name: 'RSU 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
  { id: 'putme-2026-buk', name: 'BUK 2026 Post-UTME', kind: 'Post-UTME Aspirants Group', badge: 'bg-emerald-100 text-[#1E7A46]' },
];

const CHAT_STICKERS = ['🙌 Welcome!', '🔥 Big Gist!', '✅ Confirmed', '🎉 Congrats!', '💼 Business Deal', '🙏 Thank you'];

const TRANSLATE_LANGUAGES: Array<{ code: NexusLanguageCode; label: string }> = [
  { code: 'english', label: 'EN' },
  { code: 'pidgin', label: 'Pidgin' },
  { code: 'yoruba', label: 'Yorùbá' },
  { code: 'igbo', label: 'Igbo' },
  { code: 'hausa', label: 'Hausa' },
  { code: 'french', label: 'French' },
  { code: 'spanish', label: 'Spanish' },
  { code: 'arabic', label: 'Arabic' },
  { code: 'portuguese', label: 'Portuguese' },
];

const TRANSLATE_LABEL_MAP: Record<NexusLanguageCode, string> = {
  english: 'English',
  pidgin: 'Pidgin',
  yoruba: 'Yorùbá',
  igbo: 'Igbo',
  hausa: 'Hausa',
  french: 'French',
  spanish: 'Spanish',
  arabic: 'Arabic',
  portuguese: 'Portuguese',
};

const AUTO_TRANSLATE_STORAGE_KEY = 'efado_connect_auto_translate_lang';
const DARK_MODE_STORAGE_KEY = 'efado_connect_dark_mode';
const OFFLINE_QUEUE_STORAGE_KEY = 'efado_connect_offline_queue';
const CUSTOM_WALLPAPER_KEY = 'efado_connect_custom_wallpaper';
const ROOM_WALLPAPER_KEY = 'efado_connect_room_wallpapers';
const ROOM_THEME_KEY = 'efado_connect_room_themes';
const SECRET_CHAT_KEY = 'efado_connect_secret_chats';
const SCHEDULED_MSGS_KEY = 'efado_connect_scheduled_msgs';
const AUTO_REPLY_KEY = 'efado_connect_auto_reply';
const ACCESSIBILITY_KEY = 'efado_connect_accessibility';
const QUIZ_ANSWERS_KEY = 'efado_connect_quiz_answers';
const ASSIGNMENT_SUBS_KEY = 'efado_connect_assignment_subs';
const MSG_REACTIONS = ['❤️', '😂', '😮', '😢', '🙏'];
const WALLPAPERS = NEXUS_PREMIUM_WALLPAPERS.map((w) => ({
  id: w.id,
  label: w.label,
  bg: w.isDark ? 'bg-[#071427]' : 'bg-slate-50/40',
}));

export const EfadoConnectPage: React.FC<EfadoConnectPageProps> = ({
  user,
  onBack,
  bargainContext,
  initialRoomId,
  initialRoomName,
  initialMessage,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const urlRoom = useMemo(() => {
    try {
      const sp = new URLSearchParams(location.search || window.location.search);
      const rawId = initialRoomId || sp.get('room') || '';
      const rawQuestion = sp.get('question') || '';
      const rawFrom = sp.get('from') || '';
      const normalizedId = rawId ? normalizeMainNexusRoomId(rawId) : '';
      return {
        id: normalizedId,
        name: (initialRoomName || sp.get('roomName') || '').trim(),
        discuss: (initialMessage || sp.get('discuss') || '').trim(),
        question: rawQuestion.trim(),
        from: rawFrom.trim(),
        hasAnyParams: Boolean(rawId || rawQuestion || rawFrom || sp.get('roomName') || sp.get('discuss')),
      };
    } catch {
      const rawId = (initialRoomId || '').trim();
      return {
        id: rawId ? normalizeMainNexusRoomId(rawId) : '',
        name: (initialRoomName || '').trim(),
        discuss: (initialMessage || '').trim(),
        question: '',
        from: '',
        hasAnyParams: Boolean(rawId),
      };
    }
  }, [location.search, initialRoomId, initialRoomName, initialMessage]);

  const [privateReturnCtx, setPrivateReturnCtx] = useState<PrivateNexusReturnContext | null>(() => {
    const sp = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const hasArrivalParams = Boolean(
      initialRoomId ||
        bargainContext ||
        sp.get('room') ||
        sp.get('question') ||
        sp.get('from') ||
        sp.get('discuss')
    );
    if (!hasArrivalParams) {
      clearPrivateNexusReturnContext();
      return null;
    }
    return readPrivateNexusReturnContext();
  });

  const [rooms, setRooms] = useState([...DEFAULT_ROOMS, ...COMMUNITY_STUDY_ROOMS]);
  const [activeRoomId, setActiveRoomId] = useState(
    bargainContext
      ? `seller-${bargainContext.id || 'deal'}`
      : urlRoom.id || 'connect-general'
  );

  useEffect(() => {
    if (!urlRoom.hasAnyParams && !initialRoomId && !bargainContext) {
      clearPrivateNexusReturnContext();
      setPrivateReturnCtx(null);
      setActiveRoomId('connect-general');
      return;
    }
    const existing = readPrivateNexusReturnContext();
    if (existing) {
      setPrivateReturnCtx(existing);
    } else if (urlRoom.from) {
      setPrivateReturnCtx({
        fromRoute: '/hub/education',
        examType: 'EDU_HUB',
        questionId: urlRoom.question || undefined,
        createdAt: Date.now(),
      });
    }
  }, [urlRoom.hasAnyParams, urlRoom.from, urlRoom.question, initialRoomId, bargainContext]);

  const handlePrivateBack = () => {
    const marked = markPrivateNexusPendingRestore();
    const targetRoute = marked?.fromRoute || privateReturnCtx?.fromRoute || '/hub/education';
    setPrivateReturnCtx(null);
    navigate(targetRoute);
  };

  const [connectedEduChat, setConnectedEduChat] = useState<EduNexusConnectedSession | null>(() =>
    readStoredEduNexusSession()
  );
  const [eduPinMessages, setEduPinMessages] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [olderMessages, setOlderMessages] = useState<any[]>([]);
  const [msgLastDoc, setMsgLastDoc] = useState<any>(null);
  const [msgHasMore, setMsgHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const [messageText, setMessageText] = useState(
    bargainContext
      ? `Hello! I am interested in "${bargainContext.title}". Can we agree on a price?`
      : urlRoom.discuss || ''
  );

  useEffect(() => {
    const sessionDiscuss = peekNexusDiscussPrefill();
    const candidate = (urlRoom.discuss || sessionDiscuss || '').trim();
    if (candidate) {
      setMessageText(candidate);
      if (sessionDiscuss) clearNexusDiscussPrefill();
    }
  }, [urlRoom.discuss, urlRoom.id, urlRoom.question]);

  const [searchQuery, setSearchQuery] = useState('');
  const [disappearingHours, setDisappearingHours] = useState<number>(0);
  const [viewOnceNext, setViewOnceNext] = useState(false);
  const [replyTo, setReplyTo] = useState<{ id: string; senderName: string; snippet: string } | null>(null);
  const [editingMsg, setEditingMsg] = useState<{ id: string; content: string; createdAtMs?: number } | null>(null);
  const [activeTab, setActiveTab] = useState<'CHATS' | 'COMMUNITIES' | 'STATUS' | 'CALLS'>('CHATS');

  // EFADO CONNECT MODE A (NORMAL) vs MODE B (OFFLINE CONNECT MODE - LIMITLESS)
  const [connectMode, setConnectMode] = useState<'NORMAL' | 'OFFLINE'>(() => {
    try {
      const m = new URLSearchParams(window.location.search).get('mode');
      return m === 'offline' ? 'OFFLINE' : 'NORMAL';
    } catch {
      return 'NORMAL';
    }
  });
  const [isOnlineNet, setIsOnlineNet] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineLicense, setOfflineLicense] = useState<OfflineActivationLicense | null>(null);
  const [showOfflinePinModal, setShowOfflinePinModal] = useState(false);
  const [offlineModalTab, setOfflineModalTab] = useState<'BUY' | 'ACTIVATE'>('BUY');
  const [preselectedOfflinePlan, setPreselectedOfflinePlan] = useState<OfflinePlanId>('popular_14d');
  const [showOneDayPopup, setShowOneDayPopup] = useState(false);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(location.search || window.location.search);
      const m = sp.get('mode');
      if (m === 'offline') setConnectMode('OFFLINE');
      else if (m === 'normal') setConnectMode('NORMAL');
    } catch {
      // ignore
    }
  }, [location.search]);

  useEffect(() => {
    const onOnline = () => setIsOnlineNet(true);
    const onOffline = () => setIsOnlineNet(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadOfflineLicense();
      if (!active || !saved) return;
      setOfflineLicense(saved);
      const st = getOfflineLicenseStatus(saved);
      if (st.showOneDayWarning && !st.expired) {
        setShowOneDayPopup(true);
      }
      // Verify live server status if online (handles Admin deactivation cleanly)
      if (navigator.onLine) {
        try {
          const resp = await fetch('/api/offline-connect/pins/check-expiry', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin: saved.pin, deviceId: getOrCreateOfflineDeviceId() }),
          });
          if (resp.ok) {
            const j = await resp.json();
            if (!active) return;
            if (j?.expiresAt && j.expiresAt !== saved.expiresAt) {
              const updated = { ...saved, expiresAt: j.expiresAt };
              setOfflineLicense(updated);
              await saveOfflineLicense(updated);
            }
            if (j?.blocked) {
              setFeedback('Your Offline Connect PIN was deactivated by Admin.');
              setOfflineLicense({ ...saved, expiresAt: new Date(Date.now() - 1000).toISOString() });
            } else if (j?.showOneDayWarning && !j?.expired) {
              setShowOneDayPopup(true);
            }
          }
        } catch {
          // Offline stays trusted locally via signed license
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const offlineStatus = useMemo(() => getOfflineLicenseStatus(offlineLicense), [offlineLicense]);

  // Chat List Filter & Preferences
  const [chatFilter, setChatFilter] = useState<'ALL' | 'ARCHIVED' | 'STARRED'>('ALL');
  const [chatPrefs, setChatPrefs] = useState<Record<string, any>>({});
  const [unlockedRooms, setUnlockedRooms] = useState<Record<string, boolean>>({});
  const [pinEntry, setPinEntry] = useState('');
  const [roomMetaDoc, setRoomMetaDoc] = useState<any>(null);

  // Extras: Stickers, Polls, Money Transfer, Market Cards, Group Info, AI Smart Replies, Translate
  const [showStickerBar, setShowStickerBar] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQ, setPollQ] = useState('');
  const [pollA, setPollA] = useState('');
  const [pollB, setPollB] = useState('');
  const [showMoneyModal, setShowMoneyModal] = useState(false);
  const [moneyKind, setMoneyKind] = useState<'CASH' | 'COIN' | 'AIRTIME'>('CASH');
  const [moneyAmount, setMoneyAmount] = useState('1000');
  const [moneyPhone, setMoneyPhone] = useState('');
  const [moneyNetwork, setMoneyNetwork] = useState('MTN');
  const [moneyNote, setMoneyNote] = useState('');
  const [sendingMoney, setSendingMoney] = useState(false);
  const [showMarketModal, setShowMarketModal] = useState(false);
  const [marketListings, setMarketListings] = useState<any[]>([]);
  const [showGroupInfoModal, setShowGroupInfoModal] = useState(false);
  const [groupInfoTab, setGroupInfoTab] = useState<'INFO' | 'MEDIA'>('INFO');
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [loadingSmartReplies, setLoadingSmartReplies] = useState(false);
  const [msgTranslations, setMsgTranslations] = useState<Record<string, { text: string; lang: NexusLanguageCode; label: string }>>({});
  const [translatingIds, setTranslatingIds] = useState<Record<string, boolean>>({});
  const [msgTranslateErrors, setMsgTranslateErrors] = useState<Record<string, string>>({});
  const [autoTranslateLang, setAutoTranslateLang] = useState<'off' | NexusLanguageCode>(() => {
    try {
      const saved = localStorage.getItem(AUTO_TRANSLATE_STORAGE_KEY);
      if (saved && (saved === 'off' || saved in TRANSLATE_LABEL_MAP)) {
        return saved as 'off' | NexusLanguageCode;
      }
    } catch {}
    return 'off';
  });
  const autoTranslatedKeysRef = useRef<Set<string>>(new Set());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [chatSummary, setChatSummary] = useState<string | null>(null);
  const [summarizingChat, setSummarizingChat] = useState(false);
  const [playingTtsId, setPlayingTtsId] = useState<string | null>(null);
  const [loadingTtsId, setLoadingTtsId] = useState<string | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const [lowDataCall, setLowDataCall] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const [offlineQueue, setOfflineQueue] = useState<Array<{ id: string; roomId: string; content: string; msgType: 'text' | 'broadcast'; disappearingHours?: number; replyTo?: any; createdAtMs: number }>>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Communities & Broadcast Channels
  const [communities, setCommunities] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [newCommName, setNewCommName] = useState('');
  const [newChanName, setNewChanName] = useState('');

  // Status 24h State
  const [statuses, setStatuses] = useState<any[]>([]);
  const [statusKind, setStatusKind] = useState<'TEXT' | 'PHOTO' | 'VIDEO' | 'VOICE'>('TEXT');
  const [statusNote, setStatusNote] = useState('');
  const [statusMediaUrl, setStatusMediaUrl] = useState('');
  const [statusPrivacy, setStatusPrivacy] = useState<'CONTACTS' | 'EXCEPT' | 'ONLY_SHARE_WITH'>('CONTACTS');
  const [statusBgCss, setStatusBgCss] = useState(STATUS_BG_PRESETS[0].css);
  const [statusMusicTag, setStatusMusicTag] = useState('');
  const [statusPollQ, setStatusPollQ] = useState('');
  const [statusPollA, setStatusPollA] = useState('');
  const [statusPollB, setStatusPollB] = useState('');
  const [viewingStatus, setViewingStatus] = useState<any | null>(null);

  // Add-On Step 4 Mindblowing Chat Experience State
  const [smartFolder, setSmartFolder] = useState<SmartFolderId>('ALL');
  const [globalSearch, setGlobalSearch] = useState('');
  const [showDetailsPanel, setShowDetailsPanel] = useState<boolean>(false);
  const [hasSelectedChat, setHasSelectedChat] = useState<boolean>(true);
  const [showAccessibilityMenu, setShowAccessibilityMenu] = useState(false);
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem(ACCESSIBILITY_KEY) || '{}').largeText);
    } catch {
      return false;
    }
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem(ACCESSIBILITY_KEY) || '{}').highContrast);
    } catch {
      return false;
    }
  });
  const [roomWallpapers, setRoomWallpapers] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(ROOM_WALLPAPER_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [roomThemes, setRoomThemes] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(ROOM_THEME_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(CUSTOM_WALLPAPER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [secretChats, setSecretChats] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(SECRET_CHAT_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [scheduledMsgs, setScheduledMsgs] = useState<ScheduledMessageItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SCHEDULED_MSGS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [autoReplySettings, setAutoReplySettings] = useState<BusinessAutoReplySettings>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem(AUTO_REPLY_KEY) || 'null') || {
          enabled: false,
          welcomeMessage: 'Welcome to EFADO! Thanks for reaching out — we will respond right away.',
          awayMessage: 'We are currently away and will reply as soon as we return.',
          fiveMinReply: 'Still checking on your request! Expect an update shortly.',
        }
      );
    } catch {
      return {
        enabled: false,
        welcomeMessage: 'Welcome to EFADO! Thanks for reaching out — we will respond right away.',
        awayMessage: 'We are currently away and will reply as soon as we return.',
        fiveMinReply: 'Still checking on your request! Expect an update shortly.',
      };
    }
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem(QUIZ_ANSWERS_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [assignmentSubs, setAssignmentSubs] = useState<Record<string, { fileName: string; fileUrl?: string; submittedAt: string; status: string }>>(() => {
    try {
      return JSON.parse(localStorage.getItem(ASSIGNMENT_SUBS_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [rewritingMode, setRewritingMode] = useState<string | null>(null);
  const [celebrationKind, setCelebrationKind] = useState<'confetti' | 'coins' | null>(null);
  const [celebrationTriggerId, setCelebrationTriggerId] = useState(0);
  const [showVoiceRoomModal, setShowVoiceRoomModal] = useState(false);
  const [showCircleVideoModal, setShowCircleVideoModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showVoiceCloneModal, setShowVoiceCloneModal] = useState(false);
  const [showAutoReplyModal, setShowAutoReplyModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showProfileQrModal, setShowProfileQrModal] = useState(false);
  const [receiptModalMsg, setReceiptModalMsg] = useState<any | null>(null);
  const [showPayNextSeminarModal, setShowPayNextSeminarModal] = useState(false);
  const dailyMoment = useMemo(() => getDailyEfadoMoment(), []);

  // EFADO AI Beauty Video & Photo Polish (100% on-device privacy)
  const [beautySettings, setBeautySettings] = useState<BeautySettings>(() => loadBeautySettings());
  const beautySettingsRef = useRef<BeautySettings>(beautySettings);
  const beautySessionRef = useRef<{ stop: () => void; getStats: () => { avgMs: number; throttled: boolean; fps: number } } | null>(null);
  const [showBeautySettingsModal, setShowBeautySettingsModal] = useState(false);
  const [liveBeautyActive, setLiveBeautyActive] = useState(false);
  const [beautyStats, setBeautyStats] = useState<{ avgMs: number; throttled: boolean; fps: number }>({ avgMs: 0, throttled: false, fps: 0 });
  const [polishTarget, setPolishTarget] = useState<{
    open: boolean;
    source: 'chat' | 'circle' | 'status';
    mediaKind: 'photo' | 'video';
    rawBlob: Blob | null;
    rawPreviewUrl: string;
    fileName: string;
    durationSec?: number;
  }>({ open: false, source: 'chat', mediaKind: 'photo', rawBlob: null, rawPreviewUrl: '', fileName: '' });

  useEffect(() => {
    beautySettingsRef.current = beautySettings;
    saveBeautySettings(beautySettings);
  }, [beautySettings]);

  useEffect(() => {
    if (!liveBeautyActive) return;
    const id = window.setInterval(() => {
      if (beautySessionRef.current) {
        setBeautyStats(beautySessionRef.current.getStats());
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [liveBeautyActive]);

  useEffect(() => {
    return () => {
      beautySessionRef.current?.stop();
      beautySessionRef.current = null;
    };
  }, []);

  // Voice Note Sending State
  const [sendingVoice, setSendingVoice] = useState(false);

  // Real WebRTC Voice/Video Call State
  const [activeCall, setActiveCall] = useState<{
    id: string;
    type: 'VOICE' | 'VIDEO' | 'GROUP_VOICE' | 'GROUP_VIDEO';
    title: string;
    muted: boolean;
    videoOn: boolean;
    speakerOn: boolean;
    recordingConsent: boolean;
    joinLink: string;
    status: string;
  } | null>(null);
  const rtcControllerRef = useRef<any>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const [callHistory, setCallHistory] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (urlRoom.id) {
      setActiveRoomId(urlRoom.id);
      setActiveTab('CHATS');
      setRooms((prev) => {
        if (prev.some((r) => r.id === urlRoom.id)) return prev;
        return [
          {
            id: urlRoom.id,
            name: urlRoom.name || urlRoom.id,
            kind: 'Study & Community Group',
            badge: 'bg-emerald-100 text-[#1E7A46]',
          },
          ...prev,
        ];
      });
    }
  }, [urlRoom.id, urlRoom.name]);

  useEffect(() => {
    if (bargainContext) {
      setRooms((prev) => {
        const sid = `seller-${bargainContext.id || 'deal'}`;
        if (prev.some((r) => r.id === sid)) return prev;
        return [
          {
            id: sid,
            name: `${bargainContext.seller || bargainContext.ownerName || 'Seller'} · Bargain`,
            kind: 'Direct Marketplace Chat',
            badge: 'bg-orange-100 text-[#B45309]',
          },
          ...prev,
        ];
      });
    }
  }, [bargainContext]);

  useEffect(() => {
    const baseRooms = [...DEFAULT_ROOMS, ...COMMUNITY_STUDY_ROOMS];
    const unsubGroups = onSnapshot(query(collection(db, 'gist_groups'), limit(60)), (snap) => {
      const custom = snap.docs.map((d) => ({
        id: d.id,
        name: d.data().name || d.id,
        kind: d.data().category === 'Post-UTME Admissions' ? 'Post-UTME Aspirants Group' : 'Group Chat',
        badge: d.data().category === 'Post-UTME Admissions' ? 'bg-emerald-100 text-[#1E7A46]' : 'bg-sky-100 text-[#0F4C8C]',
        rules: d.data().rules || 'Respect everyone in this EFADO group.',
        members: d.data().members || [],
      }));
      const personalPinRoom = connectedEduChat?.personalRoomId
        ? [{
            id: connectedEduChat.personalRoomId,
            name: 'My EFADO PIN Chat',
            kind: 'Personal PIN & Support Chat',
            badge: 'bg-purple-100 text-[#6D28D9]',
          }]
        : [];
      const injected = urlRoom.id && !baseRooms.some((d) => d.id === urlRoom.id) && !custom.some((c) => c.id === urlRoom.id)
        ? [{
            id: urlRoom.id,
            name: urlRoom.name || urlRoom.id,
            kind: 'Study & Community Group',
            badge: 'bg-emerald-100 text-[#1E7A46]',
          }]
        : [];
      const seminarRooms = ((connectedEduChat as any)?.joinedGroups || [])
        .filter((gid: string) => /^CLASS-/i.test(String(gid)))
        .map((gid: string) => ({
          id: String(gid),
          name: `Seminar Group · ${gid}`,
          kind: 'Automatic Seminar Group Chat',
          badge: 'bg-emerald-700 text-[#FDE047]',
        }));
      const seen = new Set<string>();
      const merged: any[] = [];
      for (const r of [...personalPinRoom, ...seminarRooms, ...injected, ...DEFAULT_ROOMS, ...custom, ...COMMUNITY_STUDY_ROOMS]) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          merged.push(r);
        }
      }
      setRooms(merged);
    }, () => {});

    const unsubCalls = onSnapshot(query(collection(db, 'calls'), limit(30)), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setCallHistory(list);
    });

    const unsubStatuses = onSnapshot(query(collection(db, 'statuses'), limit(50)), (snap) => {
      const now = Date.now();
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((s: any) => !s.expiresAtMs || s.expiresAtMs > now);
      list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setStatuses(list);
    });

    const unsubComms = onSnapshot(query(collection(db, 'communities'), limit(30)), (snap) => {
      setCommunities(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubChans = onSnapshot(query(collection(db, 'channels'), limit(30)), (snap) => {
      setChannels(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubMarket = onSnapshot(
      query(collection(db, 'ad_listings'), where('status', '==', 'active'), limit(20)),
      (snap) => setMarketListings(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    let unsubUser: (() => void) | undefined;
    if (user?.uid && user.uid !== 'guest-preview') {
      unsubUser = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        if (!snap.exists()) return;
        const d = snap.data() as any;
        if (d?.chatPrefs) setChatPrefs(d.chatPrefs);
        if (Array.isArray(d?.nexusScheduledMessages)) setScheduledMsgs(d.nexusScheduledMessages);
        if (d?.nexusAutoReplySettings) setAutoReplySettings(d.nexusAutoReplySettings);
        if (d?.nexusQuizAnswers && typeof d.nexusQuizAnswers === 'object') setQuizAnswers(d.nexusQuizAnswers);
        if (d?.nexusAssignmentSubs && typeof d.nexusAssignmentSubs === 'object') setAssignmentSubs(d.nexusAssignmentSubs);
      });
    }

    return () => {
      unsubGroups();
      unsubCalls();
      unsubStatuses();
      unsubComms();
      unsubChans();
      unsubMarket();
      unsubUser?.();
    };
  }, [urlRoom.id, urlRoom.name, user?.uid]);

  // Listen to messages (limit 50) + room metadata (typing indicator)
  useEffect(() => {
    setOlderMessages([]);
    setMsgLastDoc(null);
    const q = query(
      collection(db, 'gist_chat_messages'),
      where('roomId', '==', activeRoomId),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const now = Date.now();
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((m: any) => !m.expiresAtMs || m.expiresAtMs > now);
        list.sort((a: any, b: any) => {
          const ta = a.timestamp?.seconds || (a.createdAtIso ? Date.parse(a.createdAtIso) / 1000 : 0);
          const tb = b.timestamp?.seconds || (b.createdAtIso ? Date.parse(b.createdAtIso) / 1000 : 0);
          return ta - tb;
        });
        setMessages(list);
        setMsgLastDoc(snap.docs[snap.docs.length - 1] || null);
        setMsgHasMore(snap.docs.length >= 50);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      },
      () => {}
    );

    const unsubChatDoc = onSnapshot(
      doc(db, 'chats', activeRoomId),
      (snap) => {
        setRoomMetaDoc(snap.exists() ? snap.data() : null);
      },
      () => {}
    );

    return () => {
      unsub();
      unsubChatDoc();
    };
  }, [activeRoomId]);

  useEffect(() => {
    const syncStored = () => {
      setConnectedEduChat(readStoredEduNexusSession());
    };
    window.addEventListener(EDU_NEXUS_CONNECT_EVENT, syncStored);
    window.addEventListener('focus', syncStored);
    return () => {
      window.removeEventListener(EDU_NEXUS_CONNECT_EVENT, syncStored);
      window.removeEventListener('focus', syncStored);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadEduPinMessages = async () => {
      const stored = readStoredEduNexusSession();
      const token = stored?.sessionToken || '';
      if (!token && !auth.currentUser) {
        if (!cancelled) setEduPinMessages([]);
        return;
      }
      try {
        const headers: Record<string, string> = {};
        if (token) headers['x-nexus-connect-token'] = token;
        if (auth.currentUser) {
          const idToken = await auth.currentUser.getIdToken().catch(() => '');
          if (idToken) headers.Authorization = `Bearer ${idToken}`;
        }
        const qs = new URLSearchParams({ roomId: activeRoomId });
        if (token) qs.set('token', token);
        const resp = await fetch(getBackendUrl(`/api/nexus/pin-chat-messages?${qs.toString()}`), {
          headers,
        });
        const data = await resp.json().catch(() => null);
        if (!cancelled && resp.ok && data?.ok && Array.isArray(data.messages)) {
          setEduPinMessages(data.messages);
        }
      } catch {
        // Non-fatal
      }
    };

    void loadEduPinMessages();
    return () => {
      cancelled = true;
    };
  }, [activeRoomId, user?.uid, connectedEduChat?.sessionToken]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_TRANSLATE_STORAGE_KEY, autoTranslateLang);
    } catch {}
  }, [autoTranslateLang]);

  useEffect(() => {
    try {
      localStorage.setItem(DARK_MODE_STORAGE_KEY, String(darkMode));
    } catch {}
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(OFFLINE_QUEUE_STORAGE_KEY, JSON.stringify(offlineQueue));
    } catch {}
  }, [offlineQueue]);

  // Flush queued offline messages automatically when internet returns
  useEffect(() => {
    if (!isOnlineNet || offlineQueue.length === 0) return;
    let cancelled = false;
    (async () => {
      const pending = [...offlineQueue];
      const sentIds: string[] = [];
      for (const qItem of pending) {
        if (cancelled) break;
        try {
          await efadoNexusApi.connect.sendMessage(user, {
            roomId: qItem.roomId,
            content: qItem.content,
            msgType: qItem.msgType,
            disappearingHours: qItem.disappearingHours,
            replyTo: qItem.replyTo,
          });
          sentIds.push(qItem.id);
        } catch {
          break;
        }
      }
      if (sentIds.length > 0 && !cancelled) {
        setOfflineQueue((prev) => prev.filter((item) => !sentIds.includes(item.id)));
        setFeedback(`Network restored! Sent ${sentIds.length} queued message(s).`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOnlineNet, offlineQueue, user]);

  useEffect(() => {
    return () => {
      ttsAudioRef.current?.pause();
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(ROOM_WALLPAPER_KEY, JSON.stringify(roomWallpapers)); } catch {}
  }, [roomWallpapers]);
  useEffect(() => {
    try { localStorage.setItem(ROOM_THEME_KEY, JSON.stringify(roomThemes)); } catch {}
  }, [roomThemes]);
  useEffect(() => {
    try { localStorage.setItem(CUSTOM_WALLPAPER_KEY, customWallpaperUrl); } catch {}
  }, [customWallpaperUrl]);
  useEffect(() => {
    try { localStorage.setItem(SECRET_CHAT_KEY, JSON.stringify(secretChats)); } catch {}
  }, [secretChats]);
  useEffect(() => {
    try { localStorage.setItem(SCHEDULED_MSGS_KEY, JSON.stringify(scheduledMsgs)); } catch {}
  }, [scheduledMsgs]);
  useEffect(() => {
    try { localStorage.setItem(AUTO_REPLY_KEY, JSON.stringify(autoReplySettings)); } catch {}
  }, [autoReplySettings]);
  useEffect(() => {
    try { localStorage.setItem(ACCESSIBILITY_KEY, JSON.stringify({ largeText, highContrast })); } catch {}
  }, [largeText, highContrast]);
  useEffect(() => {
    try { localStorage.setItem(QUIZ_ANSWERS_KEY, JSON.stringify(quizAnswers)); } catch {}
  }, [quizAnswers]);
  useEffect(() => {
    try { localStorage.setItem(ASSIGNMENT_SUBS_KEY, JSON.stringify(assignmentSubs)); } catch {}
  }, [assignmentSubs]);

  const persistUserNexusField = async (field: string, value: any) => {
    if (!user?.uid || user.uid === 'guest-preview' || !auth.currentUser) return;
    try {
      await setDoc(doc(db, 'users', user.uid), { [field]: value }, { merge: true });
    } catch (err: any) {
      console.error(`[EFADO Connect sync][${field}]`, err);
    }
  };

  // Auto-send scheduled messages when due
  useEffect(() => {
    if (scheduledMsgs.length === 0) return;
    const timer = window.setInterval(async () => {
      const now = Date.now();
      const due = scheduledMsgs.filter((s) => s.sendAtMs <= now);
      if (due.length === 0) return;
      const sentIds: string[] = [];
      for (const item of due) {
        try {
          await efadoNexusApi.connect.sendMessage(user, {
            roomId: item.roomId,
            content: item.content,
            msgType: 'text',
          });
          sentIds.push(item.id);
        } catch {
          // retry next tick
        }
      }
      if (sentIds.length > 0) {
        setScheduledMsgs((prev) => {
          const next = prev.filter((x) => !sentIds.includes(x.id));
          void persistUserNexusField('nexusScheduledMessages', next);
          return next;
        });
        setFeedback(`Sent ${sentIds.length} scheduled message(s)!`);
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [scheduledMsgs, user]);

  const currentRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) || rooms[0],
    [rooms, activeRoomId]
  );

  const currentPref = chatPrefs[activeRoomId] || {};
  const isRoomLocked = Boolean(currentPref.lockedPin) && !unlockedRooms[activeRoomId];
  const activeWallpaperId = roomWallpapers[activeRoomId] || currentPref.wallpaper || 'efado-green';
  const activeWallpaper = NEXUS_PREMIUM_WALLPAPERS.find((w) => w.id === activeWallpaperId) || NEXUS_PREMIUM_WALLPAPERS[0];
  const activeThemeId = roomThemes[activeRoomId] || 'emerald';
  const activeChatTheme = NEXUS_CHAT_THEMES.find((t) => t.id === activeThemeId) || NEXUS_CHAT_THEMES[0];
  const isSeminarRoom = useMemo(
    () => /^(CLASS-|JAMB|WAEC|NECO|POST-UTME|putme-|JOB-CBT)/i.test(currentRoom.id) || /seminar|exam|post-utme/i.test(currentRoom.kind),
    [currentRoom]
  );
  const isVerifiedRoom = useMemo(
    () => /^(connect-general|sarah|tactical-hq|CLASS-|JAMB|WAEC|NECO|POST-UTME)/i.test(currentRoom.id),
    [currentRoom]
  );
  const triggerCelebration = (kind: 'confetti' | 'coins') => {
    setCelebrationKind(kind);
    setCelebrationTriggerId((n) => n + 1);
  };

  const sortedRooms = useMemo(() => {
    let list = [...rooms];
    const gq = globalSearch.trim().toLowerCase();
    if (smartFolder === 'ARCHIVED' || chatFilter === 'ARCHIVED') {
      list = list.filter((r) => chatPrefs[r.id]?.archived);
    } else if (smartFolder === 'LOCKED') {
      list = list.filter((r) => Boolean(chatPrefs[r.id]?.lockedPin));
    } else {
      list = list.filter((r) => !chatPrefs[r.id]?.archived);
    }

    if (smartFolder === 'GROUPS') {
      list = list.filter((r) => /group/i.test(r.kind) || r.id === 'tactical-hq');
    } else if (smartFolder === 'CHANNELS') {
      list = list.filter((r) => /channel|broadcast/i.test(r.kind));
    } else if (smartFolder === 'SEMINARS') {
      list = list.filter((r) => /^(CLASS-|JAMB|WAEC|NECO|POST-UTME|putme-|JOB-CBT)/i.test(r.id) || /seminar|exam/i.test(r.kind));
    } else if (smartFolder === 'MARKET') {
      list = list.filter((r) => /^seller-/i.test(r.id) || /market|business/i.test(r.kind));
    } else if (smartFolder === 'MONEY') {
      list = list.filter((r) => /concierge|business|pin|money/i.test(r.name + ' ' + r.kind));
    } else if (smartFolder === 'UNREAD') {
      list = list.filter((r) => Boolean(chatPrefs[r.id]?.unread));
    } else if (smartFolder === 'STARRED' || chatFilter === 'STARRED') {
      list = list.filter((r) => Boolean(chatPrefs[r.id]?.pinned));
    }

    if (gq) {
      list = list.filter((r) => `${r.name} ${r.kind} ${r.id}`.toLowerCase().includes(gq));
    }

    list.sort((a, b) => Number(Boolean(chatPrefs[b.id]?.pinned)) - Number(Boolean(chatPrefs[a.id]?.pinned)));
    return list;
  }, [rooms, chatPrefs, chatFilter, smartFolder, globalSearch]);

  const combinedMessages = useMemo(() => {
    const seen = new Set<string>();
    const out: any[] = [];
    const pinItems = eduPinMessages.filter(
      (m: any) => m.roomId === activeRoomId || activeRoomId === connectedEduChat?.personalRoomId
    );
    for (const m of [...olderMessages, ...messages, ...pinItems]) {
      if (Array.isArray(m.deletedFor) && m.deletedFor.includes(user.uid)) continue;
      if (!seen.has(m.id)) {
        seen.add(m.id);
        out.push(m);
      }
    }
    out.sort((a: any, b: any) => {
      const ta = a.timestamp?.seconds
        ? a.timestamp.seconds * 1000
        : Number(a.createdAtMs || (a.createdAtIso ? Date.parse(a.createdAtIso) : 0));
      const tb = b.timestamp?.seconds
        ? b.timestamp.seconds * 1000
        : Number(b.createdAtMs || (b.createdAtIso ? Date.parse(b.createdAtIso) : 0));
      return ta - tb;
    });
    return out;
  }, [olderMessages, messages, eduPinMessages, activeRoomId, connectedEduChat?.personalRoomId, user.uid]);

  const visibleMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = combinedMessages;
    if (chatFilter === 'STARRED') {
      list = list.filter((m) => Array.isArray(m.starredBy) && m.starredBy.includes(user.uid));
    }
    if (!q) return list;
    return list.filter(
      (m) =>
        String(m.content || '').toLowerCase().includes(q) ||
        String(m.senderName || '').toLowerCase().includes(q)
    );
  }, [combinedMessages, searchQuery, chatFilter, user.uid]);

  const roomMedia = useMemo(
    () => combinedMessages.filter((m) => m.mediaUrl || m.msgType === 'file' || m.msgType === 'image' || m.msgType === 'video'),
    [combinedMessages]
  );

  const translateMessageNow = async (msgId: string, text: string, lang: NexusLanguageCode) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    setTranslatingIds((p) => ({ ...p, [msgId]: true }));
    setMsgTranslateErrors((p) => {
      const next = { ...p };
      delete next[msgId];
      return next;
    });
    try {
      const translated = await efadoNexusApi.extra.translateText(clean, lang);
      setMsgTranslations((p) => ({
        ...p,
        [msgId]: { text: translated, lang, label: TRANSLATE_LABEL_MAP[lang] },
      }));
    } catch (err: any) {
      const errMsg = err?.message || 'Translation failed. Please try again.';
      setMsgTranslateErrors((p) => ({ ...p, [msgId]: errMsg }));
      setFeedback(errMsg);
    } finally {
      setTranslatingIds((p) => ({ ...p, [msgId]: false }));
    }
  };

  // Auto-Translate incoming messages sequentially (stops on 429/timeout to avoid burst limits)
  useEffect(() => {
    if (autoTranslateLang === 'off') return;
    const incoming = visibleMessages
      .filter((m) => {
        if (!m || m.deletedForEveryone) return false;
        const text = String(m.content || '').trim();
        if (!text || m.msgType === 'sticker' || m.msgType === 'voice') return false;
        const isMine = m.senderId === user.uid || m.userId === user.uid;
        if (isMine) return false;
        const key = `${m.id}::${autoTranslateLang}`;
        return !autoTranslatedKeysRef.current.has(key) && msgTranslations[m.id]?.lang !== autoTranslateLang;
      })
      .slice(-5);

    if (incoming.length === 0) return;
    let cancelled = false;
    (async () => {
      for (const m of incoming) {
        if (cancelled) break;
        const key = `${m.id}::${autoTranslateLang}`;
        autoTranslatedKeysRef.current.add(key);
        const clean = String(m.content || '').trim();
        setTranslatingIds((p) => ({ ...p, [m.id]: true }));
        setMsgTranslateErrors((p) => {
          const next = { ...p };
          delete next[m.id];
          return next;
        });
        try {
          const translated = await efadoNexusApi.extra.translateText(clean, autoTranslateLang);
          if (!cancelled) {
            setMsgTranslations((p) => ({
              ...p,
              [m.id]: { text: translated, lang: autoTranslateLang, label: TRANSLATE_LABEL_MAP[autoTranslateLang] },
            }));
          }
        } catch (err: any) {
          const errMsg = err?.message || 'Please try again in a minute.';
          if (!cancelled) {
            setMsgTranslateErrors((p) => ({ ...p, [m.id]: errMsg }));
            setFeedback(errMsg);
          }
          if (/try again in a minute|not configured/i.test(errMsg)) break;
        } finally {
          if (!cancelled) {
            setTranslatingIds((p) => ({ ...p, [m.id]: false }));
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [autoTranslateLang, visibleMessages, user.uid]);

  const handleToggleTtsListen = async (msgId: string, text: string, lang?: NexusLanguageCode) => {
    if (playingTtsId === msgId) {
      ttsAudioRef.current?.pause();
      setPlayingTtsId(null);
      return;
    }
    const clean = String(text || '').trim();
    if (!clean) return;
    setLoadingTtsId(msgId);
    setFeedback(null);
    try {
      const chosenLang: NexusLanguageCode = lang || (autoTranslateLang !== 'off' ? autoTranslateLang : 'english');
      const dataUrl = await efadoNexusApi.extra.synthesizeSpeech(clean, chosenLang);
      ttsAudioRef.current?.pause();
      const audio = new Audio(dataUrl);
      ttsAudioRef.current = audio;
      audio.onended = () => setPlayingTtsId(null);
      audio.onerror = () => {
        setPlayingTtsId(null);
        setFeedback('Could not play generated speech on this device.');
      };
      setPlayingTtsId(msgId);
      await audio.play();
    } catch (err: any) {
      setPlayingTtsId(null);
      setFeedback(err?.message || 'Could not read message aloud right now.');
    } finally {
      setLoadingTtsId(null);
    }
  };

  const handleSummarizeChat = async () => {
    if (combinedMessages.length === 0) {
      setFeedback('No messages to summarize yet.');
      return;
    }
    setSummarizingChat(true);
    setFeedback(null);
    try {
      const lang: NexusLanguageCode = autoTranslateLang !== 'off' ? autoTranslateLang : 'english';
      const summary = await efadoNexusApi.extra.summarizeChat(
        combinedMessages.map((m) => ({
          senderName: m.senderName || m.ownerName || 'Member',
          content: String(m.content || ''),
          transcript: m.transcript || undefined,
        })),
        currentRoom.name,
        lang
      );
      setChatSummary(summary);
    } catch (err: any) {
      setFeedback(err?.message || 'Could not summarize this chat right now.');
    } finally {
      setSummarizingChat(false);
    }
  };

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMsg) {
      try {
        await efadoNexusApi.connect.editMessage(user, editingMsg.id, messageText, editingMsg.createdAtMs);
        setEditingMsg(null);
        setMessageText('');
      } catch (err: any) {
        setFeedback(err?.message || 'Could not edit message.');
      }
      return;
    }
    if (!messageText.trim() || isSending) return;
    const msgContent = messageText;
    const msgType = activeRoomId === 'broadcast-list' ? 'broadcast' : 'text';

    // Offline outbox: store locally and auto-send as soon as network returns
    if (!navigator.onLine) {
      setOfflineQueue((prev) => [
        ...prev,
        {
          id: `oq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          roomId: activeRoomId,
          content: msgContent,
          msgType,
          disappearingHours: disappearingHours || undefined,
          replyTo: replyTo || undefined,
          createdAtMs: Date.now(),
        },
      ]);
      setMessageText('');
      setReplyTo(null);
      setSmartReplies([]);
      setFeedback('Offline: message saved and will send automatically when network returns.');
      return;
    }

    setIsSending(true);
    setFeedback(null);
    try {
      await efadoNexusApi.connect.sendMessage(user, {
        roomId: activeRoomId,
        content: msgContent,
        msgType,
        disappearingHours: disappearingHours || undefined,
        replyTo: replyTo || undefined,
      });
      const celeb = detectCelebration(msgContent);
      if (celeb) triggerCelebration(celeb);
      setMessageText('');
      setReplyTo(null);
      setSmartReplies([]);
      efadoNexusApi.connect.setTypingState(user, activeRoomId, false).catch(() => {});
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleAiRewrite = async (mode: 'grammar' | 'formal' | 'friendly' | 'pidgin') => {
    if (!messageText.trim()) {
      setFeedback('Type a draft message first, then tap an AI writing tool.');
      return;
    }
    setRewritingMode(mode);
    setFeedback(null);
    try {
      const updated = await efadoNexusApi.extra.rewriteText(messageText.trim(), mode);
      setMessageText(updated);
    } catch (err: any) {
      setFeedback(err?.message || 'Please try again in a minute.');
    } finally {
      setRewritingMode(null);
    }
  };

  const handleBrowserVoiceRead = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setFeedback('Voice reading is not supported on this browser.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utt);
    } catch {
      setFeedback('Could not start voice reader.');
    }
  };

  const handleSendCircleVideo = async (blob: Blob, durationSec: number) => {
    const file = new File([blob], `circle-${Date.now()}.webm`, { type: blob.type || 'video/webm' });
    const mediaUrl = await efadoNexusApi.upload.uploadMedia(user, file, 'chat');
    await efadoNexusApi.connect.sendMessage(user, {
      roomId: activeRoomId,
      content: `Circle video message (${durationSec}s)`,
      msgType: 'circle_video',
      mediaUrl,
      fileName: file.name,
      voiceDuration: durationSec,
      disappearingHours: disappearingHours || undefined,
    });
  };

  const handleSendVoiceClone = async (dataUrl: string, text: string) => {
    const resp = await fetch(dataUrl);
    const blob = await resp.blob();
    const audioFile = new File([blob], `ai-voice-${Date.now()}.wav`, { type: blob.type || 'audio/wav' });
    const mediaUrl = await efadoNexusApi.upload.uploadMedia(user, audioFile, 'chat');
    await efadoNexusApi.connect.sendMessage(user, {
      roomId: activeRoomId,
      content: `AI Voice Note: ${text}`,
      msgType: 'voice',
      mediaUrl,
      fileName: audioFile.name,
      transcript: text,
      disappearingHours: disappearingHours || undefined,
    });
  };

  const openPolishStudio = (
    source: 'chat' | 'circle' | 'status',
    mediaKind: 'photo' | 'video',
    blob: Blob,
    fileName: string,
    durationSec?: number
  ) => {
    setPolishTarget((prev) => {
      if (prev.rawPreviewUrl) URL.revokeObjectURL(prev.rawPreviewUrl);
      return {
        open: true,
        source,
        mediaKind,
        rawBlob: blob,
        rawPreviewUrl: URL.createObjectURL(blob),
        fileName,
        durationSec,
      };
    });
  };

  const handleFileShare = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setFeedback(null);
    if (file.type.startsWith('image/')) {
      openPolishStudio('chat', 'photo', file, file.name);
      return;
    }
    if (file.type.startsWith('video/')) {
      openPolishStudio('chat', 'video', file, file.name);
      return;
    }
    try {
      const url = await efadoNexusApi.upload.uploadMedia(user, file, 'chat');
      await efadoNexusApi.connect.sendMessage(user, {
        roomId: activeRoomId,
        content: `Shared file: ${file.name}`,
        msgType: 'file',
        mediaUrl: url,
        fileName: file.name,
        disappearingHours: disappearingHours || undefined,
      });
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    }
  };

  const handleSendPolishedMedia = async (finalBlob: Blob, polished: boolean, level: BeautyLevel) => {
    const ext = polishTarget.mediaKind === 'photo' ? 'jpg' : 'webm';
    const mime = polishTarget.mediaKind === 'photo' ? 'image/jpeg' : (finalBlob.type || 'video/webm');
    const finalName = polished
      ? `efado-polished-${level}-${Date.now()}.${ext}`
      : polishTarget.fileName || `media-${Date.now()}.${ext}`;
    const file = new File([finalBlob], finalName, { type: mime });

    if (polishTarget.source === 'status') {
      const url = await efadoNexusApi.upload.uploadMedia(user, file, 'status');
      setStatusMediaUrl(url);
      setFeedback(polished ? `Status media polished (${level}) and ready to post!` : 'Original status media ready.');
      return;
    }

    const mediaUrl = await efadoNexusApi.upload.uploadMedia(user, file, 'chat');
    if (polishTarget.source === 'circle') {
      const dur = polishTarget.durationSec || 5;
      await efadoNexusApi.connect.sendMessage(user, {
        roomId: activeRoomId,
        content: polished ? `Circle video message (${dur}s) · EFADO AI Beauty ${level}` : `Circle video message (${dur}s)`,
        msgType: 'circle_video',
        mediaUrl,
        fileName: finalName,
        voiceDuration: dur,
        disappearingHours: disappearingHours || undefined,
      });
      return;
    }

    const mType = polishTarget.mediaKind === 'photo' ? 'image' : 'video';
    await efadoNexusApi.connect.sendMessage(user, {
      roomId: activeRoomId,
      content: mType === 'image'
        ? (polished ? `Shared a photo · EFADO AI Polish (${level})` : 'Shared a photo')
        : (polished ? `Shared a video · EFADO AI Beauty (${level})` : 'Shared a video'),
      msgType: mType,
      mediaUrl,
      fileName: finalName,
      disappearingHours: disappearingHours || undefined,
      viewOnce: mType === 'image' && viewOnceNext,
    });
    setViewOnceNext(false);
    if (polished) setFeedback(`Sent with EFADO AI ${level} Polish!`);
  };

  const handleSendVoiceNote = async (note: RecordedVoiceNote) => {
    setSendingVoice(true);
    setFeedback(null);
    try {
      const audioFile = new File([note.blob], note.fileName, { type: note.mimeType || 'audio/webm' });
      const mediaUrl = await efadoNexusApi.upload.uploadMedia(user, audioFile, 'chat');
      const msgId = await efadoNexusApi.connect.sendMessage(user, {
        roomId: activeRoomId,
        content: `Voice note (${note.durationSec}s)`,
        msgType: 'voice',
        mediaUrl,
        fileName: note.fileName,
        voiceDuration: note.durationSec,
        disappearingHours: disappearingHours || undefined,
      });

      // Transcribe in background so sending voice note is instant and never blocked
      if (msgId) {
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const b64 = String(reader.result || '');
            const lang: NexusLanguageCode = autoTranslateLang !== 'off' ? autoTranslateLang : 'english';
            const transcript = await efadoNexusApi.extra.transcribeVoice({
              audioBase64: b64,
              mimeType: note.mimeType,
              targetLanguage: lang,
              forceTranslate: lang !== 'english',
            });
            await efadoNexusApi.connect.saveMessageTranscript(msgId, transcript, lang);
          } catch {
            // User can still tap "Convert to Text" on the voice note bubble anytime
          }
        };
        reader.readAsDataURL(note.blob);
      }
    } catch (err: any) {
      setFeedback(err?.message || 'Could not send voice note. Please try again.');
    } finally {
      setSendingVoice(false);
    }
  };

  const handleStartCall = async (type: 'VOICE' | 'VIDEO' | 'GROUP_VOICE' | 'GROUP_VIDEO') => {
    setFeedback(null);
    const isVideo = type === 'VIDEO' || type === 'GROUP_VIDEO';
    try {
      const callId = await efadoNexusApi.connect.startCallRecord(user, {
        roomId: activeRoomId,
        calleeId: activeRoomId,
        calleeName: currentRoom.name,
        callType: type,
      });
      const joinLink = `${window.location.origin}/?call=${callId}`;
      setActiveCall({
        id: callId,
        type,
        title: currentRoom.name,
        muted: false,
        videoOn: isVideo,
        speakerOn: true,
        recordingConsent: false,
        joinLink,
        status: 'connecting',
      });
      const ctrl = await startEfadoWebRtcSession(
        {
          collectionName: 'calls',
          sessionId: callId,
          role: 'host',
          video: isVideo,
          quality: lowDataCall ? 'low' : 'medium',
        },
        {
          onLocalStream: (stream) => {
            if (localVideoRef.current) localVideoRef.current.srcObject = stream;
          },
          onRemoteStream: (stream) => {
            if (remoteVideoRef.current) remoteVideoRef.current.srcObject = stream;
          },
          onStatus: (st) => {
            setActiveCall((prev) => (prev ? { ...prev, status: st } : null));
          },
        }
      );
      rtcControllerRef.current = ctrl;
      if (isVideo && beautySettingsRef.current.enabled) {
        const raw = ctrl.getLocalStream?.();
        if (raw && raw.getVideoTracks().length > 0) {
          try {
            const bSess = await startRealtimeBeautyStream(raw, () => beautySettingsRef.current, {
              lowData: lowDataCall,
              mirror: false,
            });
            beautySessionRef.current = bSess;
            const beautyTrack = bSess.stream.getVideoTracks()[0] || null;
            const audioTrack = bSess.stream.getAudioTracks()[0] || null;
            await ctrl.replaceVideoTrack?.(beautyTrack, bSess.stream);
            if (beautySettingsRef.current.voiceClarity && audioTrack) {
              await ctrl.replaceAudioTrack?.(audioTrack);
            }
            setLiveBeautyActive(true);
            setBeautyStats(bSess.getStats());
          } catch {
            setLiveBeautyActive(false);
          }
        }
      }
    } catch (err: any) {
      setFeedback(err?.message || 'Please allow mic/camera access to start call.');
    }
  };

  const handleToggleLiveBeauty = async () => {
    const ctrl = rtcControllerRef.current;
    if (!ctrl || !activeCall?.type.includes('VIDEO')) {
      setBeautySettings((prev) => ({ ...prev, enabled: !prev.enabled }));
      return;
    }
    if (liveBeautyActive) {
      beautySessionRef.current?.stop();
      beautySessionRef.current = null;
      await ctrl.replaceVideoTrack?.(null, null);
      await ctrl.replaceAudioTrack?.(null);
      setLiveBeautyActive(false);
      setBeautySettings((prev) => ({ ...prev, enabled: false }));
      setFeedback('EFADO AI Beauty turned OFF for this call.');
      return;
    }
    const raw = ctrl.getLocalStream?.();
    if (!raw || raw.getVideoTracks().length === 0) {
      setFeedback('Camera stream not ready yet.');
      return;
    }
    try {
      const nextSettings = { ...beautySettingsRef.current, enabled: true };
      setBeautySettings(nextSettings);
      beautySettingsRef.current = nextSettings;
      const bSess = await startRealtimeBeautyStream(raw, () => beautySettingsRef.current, {
        lowData: lowDataCall,
        mirror: false,
      });
      beautySessionRef.current = bSess;
      const beautyTrack = bSess.stream.getVideoTracks()[0] || null;
      const audioTrack = bSess.stream.getAudioTracks()[0] || null;
      await ctrl.replaceVideoTrack?.(beautyTrack, bSess.stream);
      if (nextSettings.voiceClarity && audioTrack) {
        await ctrl.replaceAudioTrack?.(audioTrack);
      }
      setLiveBeautyActive(true);
      setBeautyStats(bSess.getStats());
      setFeedback('EFADO AI Beauty ON live — the other person sees your polished video.');
    } catch {
      setFeedback('Could not activate Beauty filter on this device.');
    }
  };

  const handleToggleScreenShare = async () => {
    if (!rtcControllerRef.current) return;
    try {
      if (screenSharing) {
        await rtcControllerRef.current.stopScreenShare?.(screenStreamRef.current);
        screenStreamRef.current = null;
        setScreenSharing(false);
      } else {
        const sStream = await rtcControllerRef.current.startScreenShare?.();
        screenStreamRef.current = sStream || null;
        setScreenSharing(true);
      }
    } catch (err: any) {
      setFeedback(err?.message || 'Screen share is not available on this browser.');
    }
  };

  const handleEndCall = async () => {
    if (!activeCall) return;
    beautySessionRef.current?.stop();
    beautySessionRef.current = null;
    setLiveBeautyActive(false);
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    setScreenSharing(false);
    await rtcControllerRef.current?.stop();
    rtcControllerRef.current = null;
    await efadoNexusApi.connect.endCallRecord(activeCall.id, 'DONE');
    setActiveCall(null);
  };

  return (
    <div
      className={`min-h-screen pb-20 flex flex-col relative overflow-x-hidden transition-colors ${
        highContrast
          ? 'bg-black text-yellow-200'
          : darkMode
            ? 'bg-gradient-to-br from-[#061326] via-[#0A1D4E] to-[#06281F] text-slate-100'
            : 'bg-gradient-to-br from-[#ecfdf5] via-[#f4faf6] to-[#fef9e7] text-slate-900'
      } ${largeText ? 'text-[17px]' : ''}`}
    >
      {/* Subtle EFADO African geometric pattern + floating ambient light particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{ backgroundImage: EFADO_AFRICAN_GEO_BG, backgroundSize: '96px 96px' }}
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {[
          { left: '8%', top: '20%', size: 90, color: 'rgba(16,185,129,0.14)', delay: '0s' },
          { left: '78%', top: '14%', size: 110, color: 'rgba(217,119,6,0.12)', delay: '2s' },
          { left: '42%', top: '68%', size: 120, color: 'rgba(15,76,140,0.12)', delay: '4s' },
          { left: '85%', top: '72%', size: 80, color: 'rgba(16,185,129,0.12)', delay: '1.5s' },
        ].map((p, idx) => (
          <span
            key={idx}
            className="efado-particle"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: p.color,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Confetti & Gold Coins Celebration Layer */}
      <NexusCelebrationLayer
        kind={celebrationKind}
        triggerId={celebrationTriggerId}
        onDone={() => setCelebrationKind(null)}
      />

      {/* Header */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-md border-b px-4 sm:px-6 py-3 ${
          highContrast
            ? 'bg-black border-yellow-400'
            : darkMode
              ? 'bg-[#071427]/85 border-emerald-500/20'
              : 'bg-white/80 border-emerald-900/10'
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {privateReturnCtx && (
              <button
                type="button"
                onClick={handlePrivateBack}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_DARK} text-xs flex items-center gap-1 cursor-pointer`}
                aria-label="Back"
              >
                <span>← Back</span>
              </button>
            )}
            <button
              onClick={onBack}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl ${NEXUS_BTN_GREEN} text-sm flex items-center gap-2 cursor-pointer`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Hub</span>
            </button>
            <div>
              <h1 className={`text-lg sm:text-xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-[#0A1D4E]'}`}>
                EFADO Connect
              </h1>
              <p className={`text-xs font-semibold ${darkMode ? 'text-emerald-200/80' : 'text-slate-600'}`}>
                Chats, voice rooms, seminars, encrypted calls, money &amp; stories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['CHATS', 'COMMUNITIES', 'STATUS', 'CALLS'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm border whitespace-nowrap cursor-pointer ${
                  activeTab === tab
                    ? `${NEXUS_BTN_GREEN} border-[#1E7A46]`
                    : darkMode
                      ? 'bg-white/10 text-white border-white/15 font-bold hover:bg-white/15'
                      : 'bg-emerald-50 text-[#0A4D2E] border-emerald-200 font-bold hover:bg-emerald-100'
                }`}
              >
                {tab === 'CHATS' ? 'Chats' : tab === 'COMMUNITIES' ? 'Communities' : tab === 'STATUS' ? 'Stories' : 'Calls'}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowAccessibilityMenu((v) => !v)}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap inline-flex items-center gap-1 cursor-pointer ${
                largeText || highContrast
                  ? 'bg-amber-400 text-[#0A1D4E] border-amber-500'
                  : darkMode
                    ? 'bg-white/10 text-white border-white/15'
                    : 'bg-slate-100 text-slate-800 border-slate-200'
              }`}
              title="Accessibility & display options"
            >
              <Accessibility className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-black border whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 text-[#FDE047] border-slate-700'
                  : 'bg-slate-100 text-slate-800 border-slate-200'
              }`}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {showAccessibilityMenu && (
          <div className="max-w-[1440px] mx-auto mt-2 p-3 rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-lg flex flex-wrap items-center gap-3 text-xs">
            <span className="font-bold text-[#0A1D4E]">Accessibility:</span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
              <input type="checkbox" checked={largeText} onChange={(e) => setLargeText(e.target.checked)} />
              Large Text
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
              <input type="checkbox" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} />
              High Contrast
            </label>
            <button
              type="button"
              onClick={() => setShowAutoReplyModal(true)}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#0A4D2E] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" /> Business Auto-Reply
            </button>
            <button
              type="button"
              onClick={() => setShowAccessibilityMenu(false)}
              className="ml-auto text-slate-500 font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </header>

      <main className="relative z-10 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-4 flex-1 flex flex-col gap-4">
        {/* MODE A (NORMAL) <-> MODE B (OFFLINE CONNECT MODE) SWITCHER BAR */}
        <section className="rounded-3xl bg-[#FFFDF7] border-2 border-[#0A1D4E]/25 p-4 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                connectMode === 'OFFLINE'
                  ? 'bg-[#0A4D2E] text-[#FDE047]'
                  : 'bg-[#0A1D4E] text-white'
              }`}
            >
              {connectMode === 'OFFLINE' ? <WifiOff className="w-6 h-6" /> : <Wifi className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm sm:text-base font-black text-[#0A1D4E]">
                  {connectMode === 'OFFLINE'
                    ? 'MODE B: OFFLINE CONNECT MODE — No Data, No Wahala'
                    : 'MODE A: NORMAL MODE (Low-Data Mode ON)'}
                </span>
                {offlineStatus.active ? (
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#0A4D2E] text-[#FDE047] text-xs font-black tabular-nums">
                    OFFLINE MODE ON - Expires in {offlineStatus.daysLeft} Day{offlineStatus.daysLeft === 1 ? '' : 's'}
                  </span>
                ) : offlineStatus.expired ? (
                  <span className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white text-xs font-black">
                    Offline Mode Expired - Buy New PIN
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-[#0A1D4E] border border-amber-300 text-xs font-black">
                    Offline PIN Required for Mode B (From ₦100)
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-600">
                {connectMode === 'OFFLINE'
                  ? 'Limitless Nearby (Bluetooth + Wi-Fi Direct + Mesh) & Far Away (Lagos -> Abuja -> Abroad) in one PIN.'
                  : 'Chat globally with data — or tap SWITCH MODE anytime for zero-data Nearby + Far Away Offline Connect.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!offlineStatus.active && (
              <button
                type="button"
                onClick={() => {
                  setOfflineModalTab('BUY');
                  setShowOfflinePinModal(true);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-xs sm:text-sm font-black whitespace-nowrap shadow"
              >
                {offlineStatus.expired ? 'BUY AGAIN' : 'Buy / Activate Offline PIN'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setConnectMode((prev) => (prev === 'NORMAL' ? 'OFFLINE' : 'NORMAL'))}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#07163B] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 whitespace-nowrap shadow"
            >
              <RefreshCw className="w-4 h-4 text-[#FDE047]" />
              <span>SWITCH MODE ({connectMode === 'NORMAL' ? 'Go Offline Mode' : 'Go Normal Mode'})</span>
            </button>
          </div>
        </section>

        {feedback && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {connectMode === 'OFFLINE' ? (
          offlineStatus.active && offlineLicense ? (
            <OfflineConnectWorkspace
              user={user}
              license={offlineLicense}
              daysLeft={offlineStatus.daysLeft}
              isOnline={isOnlineNet}
              onOpenPinModal={(tab = 'BUY') => {
                setOfflineModalTab(tab);
                setShowOfflinePinModal(true);
              }}
              onSwitchToNormalMode={() => setConnectMode('NORMAL')}
            />
          ) : (
            <section className="rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E] p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                {offlineStatus.expired ? (
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-rose-100 text-rose-900 border border-rose-300 text-sm font-black">
                    Offline Mode Expired - Buy New PIN
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-emerald-100 text-[#0A4D2E] border border-emerald-300 text-xs font-black uppercase tracking-wider">
                    MODE B · NO DATA, NO WAHALA · LIMITLESS
                  </div>
                )}
                <h2 className="text-2xl sm:text-3xl font-black text-[#0A1D4E]">
                  {offlineStatus.expired
                    ? 'Your Offline Connect Plan Expired'
                    : 'Unlock Limitless Offline Connect Mode for EFADO HUB'}
                </h2>
                <p className="text-sm text-slate-700 font-medium">
                  One PIN gives you access to BOTH Mode A (Normal) &amp; Mode B (Offline). Connect nearby in school/church/compound via Bluetooth &amp; Wi-Fi Direct, OR connect Lagos to Abuja &amp; Abroad via Low-Data API, Mesh Relay, SMS Fallback, GPS &amp; Satellite-Ready channels.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {OFFLINE_CONNECT_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    className="rounded-2xl bg-[#FAF7F0] border-2 border-[#0A4D2E]/25 p-4 flex flex-col justify-between gap-3 hover:border-[#0A4D2E] transition-all"
                  >
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#0A1D4E] text-[#FDE047] text-[10px] font-black uppercase">
                        {plan.badge}
                      </span>
                      <p className="text-2xl font-black text-[#0A4D2E] mt-2 tabular-nums">
                        ₦{plan.priceNgn.toLocaleString()}
                      </p>
                      <p className="text-sm font-black text-[#0A1D4E]">{plan.durationLabel}</p>
                      <p className="text-xs text-slate-600 mt-1">{plan.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPreselectedOfflinePlan(plan.id);
                        setOfflineModalTab('BUY');
                        setShowOfflinePinModal(true);
                      }}
                      className="w-full min-h-[40px] rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs font-black"
                    >
                      {offlineStatus.expired ? 'BUY AGAIN' : `Select ₦${plan.priceNgn.toLocaleString()}`}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {offlineStatus.expired ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOfflineModalTab('BUY');
                      setShowOfflinePinModal(true);
                    }}
                    className="min-h-[48px] px-8 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-lg"
                  >
                    BUY AGAIN (Get Instant PIN)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOfflineModalTab('BUY');
                      setShowOfflinePinModal(true);
                    }}
                    className="min-h-[48px] px-7 rounded-2xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-sm font-black shadow-lg"
                  >
                    Buy Offline PIN Now (Paystack / Flutterwave / Voucher)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOfflineModalTab('ACTIVATE');
                    setShowOfflinePinModal(true);
                  }}
                  className="min-h-[48px] px-6 rounded-2xl bg-[#0A1D4E] hover:bg-[#071538] text-white text-sm font-black shadow"
                >
                  I Have a PIN — Verify &amp; Activate
                </button>
              </div>
            </section>
          )
        ) : (
          <>

        {/* Active WebRTC Call Panel */}
        {activeCall && (
          <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-300 space-y-3 shadow-[0_4px_10px_rgba(0,0,0,0.1)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#1E7A46] text-white flex items-center justify-center">
                  {activeCall.type.includes('VIDEO') ? <Video className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
                </div>
                <div>
                  <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>
                    {activeCall.type.replace('_', ' ')} Call · {activeCall.title}
                  </p>
                  <p className="text-xs text-[#1E7A46] font-extrabold">
                    🔒 End-to-End Encrypted · Noise Suppression ON · Status: {activeCall.status.toUpperCase()}
                    {activeCall.recordingConsent ? ' · 🔴 Recording with Consent' : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    const nextMuted = !activeCall.muted;
                    rtcControllerRef.current?.setMuted(nextMuted);
                    setActiveCall({ ...activeCall, muted: nextMuted });
                  }}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_DARK} text-xs flex items-center gap-1`}
                >
                  {activeCall.muted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4 text-emerald-400" />}
                  <span>{activeCall.muted ? 'Muted' : 'Mic On'}</span>
                </button>
                <button
                  onClick={() => setActiveCall({ ...activeCall, speakerOn: !activeCall.speakerOn })}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs flex items-center gap-1`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{activeCall.speakerOn ? 'Speaker On' : 'Earpiece'}</span>
                </button>
                {activeCall.type.includes('VIDEO') && (
                  <>
                    <button
                      onClick={() => {
                        const nextCam = !activeCall.videoOn;
                        rtcControllerRef.current?.setCameraEnabled(nextCam);
                        setActiveCall({ ...activeCall, videoOn: nextCam });
                      }}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs flex items-center gap-1`}
                    >
                      {activeCall.videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                      <span>{activeCall.videoOn ? 'Cam On' : 'Cam Off'}</span>
                    </button>
                    <button
                      onClick={() => rtcControllerRef.current?.flipCamera()}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_DARK} text-xs flex items-center gap-1`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Flip Cam</span>
                    </button>
                  </>
                )}
                <button
                  onClick={async () => {
                    await navigator.clipboard?.writeText(activeCall.joinLink).catch(() => {});
                    setFeedback('Call join link copied!');
                  }}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_GREEN} text-xs flex items-center gap-1`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Call Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLowDataCall((v) => !v)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black ${
                    lowDataCall ? 'bg-[#0A4D2E] text-[#FDE047]' : NEXUS_BTN_DARK
                  }`}
                >
                  {lowDataCall ? 'Low Data ON' : 'HD Mode'}
                </button>
                {activeCall.type.includes('VIDEO') && (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleToggleLiveBeauty()}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${
                        liveBeautyActive ? 'bg-gradient-to-r from-[#0A4D2E] to-[#1E7A46] text-amber-300 shadow' : NEXUS_BTN_DARK
                      }`}
                      title="Toggle real-time EFADO AI Beauty Filter"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{liveBeautyActive ? 'Beauty ON' : 'Beauty OFF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBeautySettingsModal(true)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl ${NEXUS_BTN_DARK} text-xs flex items-center gap-1 cursor-pointer`}
                      title="Adjust Beauty Sliders & Background"
                    >
                      <span>Beauty Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleScreenShare()}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${
                        screenSharing ? 'bg-amber-600 text-white' : NEXUS_BTN_PRIMARY
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>{screenSharing ? 'Stop Share' : 'Share Screen'}</span>
                    </button>
                  </>
                )}
                <button
                  onClick={() => setActiveCall({ ...activeCall, recordingConsent: !activeCall.recordingConsent })}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs ${
                    activeCall.recordingConsent ? `bg-[#BE123C] text-white ${NEXUS_BTN_SHADOW}` : NEXUS_BTN_DARK
                  }`}
                >
                  {activeCall.recordingConsent ? 'Consent Record ON' : 'Record (Consent)'}
                </button>
                <button
                  onClick={handleEndCall}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] text-white ${NEXUS_BTN_SHADOW} text-xs flex items-center gap-1`}
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>End Call</span>
                </button>
              </div>
            </div>
            {activeCall.type.includes('VIDEO') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative rounded-2xl overflow-hidden bg-slate-900">
                  <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-44 object-cover" />
                  {liveBeautyActive && (
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/70 text-amber-300 text-[10px] font-black inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>
                        EFADO AI Beauty ON · {beautyStats.avgMs}ms{beautyStats.throttled ? ' · Auto-Smooth' : ''}
                      </span>
                    </span>
                  )}
                </div>
                <div className="relative rounded-2xl overflow-hidden bg-slate-900">
                  <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-44 object-cover" />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-semibold">
                    {liveBeautyActive ? 'They see your polished video live' : 'Original video'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* COMMUNITIES & BROADCAST CHANNELS TAB */}
        {activeTab === 'COMMUNITIES' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Communities (Linked Groups + Announcements)</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCommName}
                  onChange={(e) => setNewCommName(e.target.value)}
                  placeholder="Community name..."
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                />
                <button
                  onClick={async () => {
                    if (!newCommName.trim()) return;
                    await efadoNexusApi.connect.createCommunity(user, newCommName, 'EFADO Community', [activeRoomId]);
                    setNewCommName('');
                    setFeedback('Community created!');
                  }}
                  className={`min-h-[42px] px-4 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs`}
                >
                  Create
                </button>
              </div>
              {communities.map((c) => (
                <div key={c.id} className="p-3.5 rounded-2xl bg-white border border-sky-200 flex items-center justify-between gap-2">
                  <div>
                    <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>{c.name}</p>
                    <p className="text-xs text-slate-600">{c.description}</p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveRoomId(c.announcementRoomId || c.id);
                      setActiveTab('CHATS');
                    }}
                    className={`px-3 py-1.5 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs`}
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-3">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Connect Broadcast Channels</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newChanName}
                  onChange={(e) => setNewChanName(e.target.value)}
                  placeholder="Channel name..."
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                />
                <button
                  onClick={async () => {
                    if (!newChanName.trim()) return;
                    await efadoNexusApi.connect.createBroadcastChannel(user, newChanName, 'Official Connect Channel');
                    setNewChanName('');
                    setFeedback('Channel created!');
                  }}
                  className={`min-h-[42px] px-4 rounded-xl ${NEXUS_BTN_GREEN} text-xs`}
                >
                  Create
                </button>
              </div>
              {channels.map((ch) => {
                const following = Array.isArray(ch.followers) && ch.followers.includes(user.uid);
                return (
                  <div key={ch.id} className="p-3.5 rounded-2xl bg-white border border-emerald-200 flex items-center justify-between gap-2">
                    <div>
                      <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>{ch.name}</p>
                      <p className="text-xs text-slate-600">{ch.followerCount || 1} followers</p>
                    </div>
                    <button
                      onClick={() => efadoNexusApi.connect.toggleFollowChannel(user, ch.id, following)}
                      className={`px-3 py-1.5 rounded-xl text-xs ${following ? NEXUS_BTN_DARK : NEXUS_BTN_GREEN}`}
                    >
                      {following ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 24H STATUS TAB */}
        {activeTab === 'STATUS' && (
          <section className="space-y-4">
            <div className="p-6 rounded-3xl bg-purple-50 border border-purple-200 space-y-4">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Share a 24-Hour Status Update</h2>
              <div className="flex flex-wrap gap-2">
                {(['TEXT', 'PHOTO', 'VIDEO', 'VOICE'] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() => setStatusKind(k)}
                    className={`px-3 py-1.5 rounded-xl text-xs ${
                      statusKind === k ? `bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW}` : NEXUS_BTN_DARK
                    }`}
                  >
                    {k}
                  </button>
                ))}
                <select
                  value={statusPrivacy}
                  onChange={(e) => setStatusPrivacy(e.target.value as any)}
                  className="ml-auto px-3 py-1.5 rounded-xl bg-white border border-purple-300 text-xs font-extrabold text-[#111111]"
                >
                  <option value="CONTACTS">My Contacts</option>
                  <option value="EXCEPT">Contacts Except...</option>
                  <option value="ONLY_SHARE_WITH">Only Share With...</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Write your status caption or text..."
                  className="flex-1 min-w-[220px] min-h-[44px] px-4 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                />
                <input
                  type="text"
                  value={statusMusicTag}
                  onChange={(e) => setStatusMusicTag(e.target.value)}
                  placeholder="Optional music tag (e.g. Victory Anthem)"
                  className="min-w-[180px] min-h-[44px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-purple-900">Card Color:</span>
                {STATUS_BG_PRESETS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setStatusBgCss(bg.css)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${statusBgCss === bg.css ? 'border-[#0A1D4E] scale-110' : 'border-white'}`}
                    style={{ background: bg.css }}
                    title={bg.label}
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={statusPollQ}
                  onChange={(e) => setStatusPollQ(e.target.value)}
                  placeholder="Optional poll question..."
                  className="px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs"
                />
                <input
                  value={statusPollA}
                  onChange={(e) => setStatusPollA(e.target.value)}
                  placeholder="Poll Option A"
                  className="px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs"
                />
                <input
                  value={statusPollB}
                  onChange={(e) => setStatusPollB(e.target.value)}
                  placeholder="Poll Option B"
                  className="px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(statusKind === 'PHOTO' || statusKind === 'VIDEO' || statusKind === 'VOICE') && (
                  <label className={`min-h-[44px] px-4 py-2 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs flex items-center cursor-pointer`}>
                    <span>{statusMediaUrl ? 'Media Ready' : `Pick ${statusKind}`}</span>
                    <input
                      type="file"
                      accept={statusKind === 'PHOTO' ? 'image/*' : statusKind === 'VIDEO' ? 'video/*' : 'audio/*'}
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        e.target.value = '';
                        if (statusKind === 'PHOTO' && f.type.startsWith('image/')) {
                          openPolishStudio('status', 'photo', f, f.name);
                          return;
                        }
                        if (statusKind === 'VIDEO' && f.type.startsWith('video/')) {
                          openPolishStudio('status', 'video', f, f.name);
                          return;
                        }
                        try {
                          const url = await efadoNexusApi.upload.uploadMedia(user, f, 'status');
                          setStatusMediaUrl(url);
                        } catch (err: any) {
                          setFeedback(err?.message || 'Upload failed.');
                        }
                      }}
                    />
                  </label>
                )}
                {(statusKind === 'PHOTO' || statusKind === 'VIDEO') && (
                  <button
                    type="button"
                    onClick={() => setShowBeautySettingsModal(true)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-50 text-[#0A4D2E] border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Beauty Settings</span>
                  </button>
                )}
                <button
                  onClick={async () => {
                    try {
                      await efadoNexusApi.connect.createConnectStatus(user, {
                        kind: statusKind,
                        text: statusNote || 'Shared status update',
                        mediaUrl: statusMediaUrl,
                        privacy: statusPrivacy,
                        bgCss: statusBgCss,
                        musicTag: statusMusicTag.trim() || undefined,
                        pollQuestion: statusPollQ.trim() || undefined,
                        pollOptions: statusPollQ.trim() ? [statusPollA.trim(), statusPollB.trim()].filter(Boolean) : undefined,
                      });
                      setStatusNote('');
                      setStatusMediaUrl('');
                      setStatusMusicTag('');
                      setStatusPollQ('');
                      setStatusPollA('');
                      setStatusPollB('');
                      setFeedback('Your status has been posted for 24 hours.');
                    } catch (err: any) {
                      setFeedback(err?.message || 'Not sent, please try again.');
                    }
                  }}
                  className={`min-h-[44px] px-5 py-2 rounded-xl bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW} text-sm cursor-pointer`}
                >
                  Post Status
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {statuses.map((st) => (
                <div
                  key={st.id}
                  onClick={() => {
                    efadoNexusApi.connect.markStatusViewed(user, st.statusId || st.id);
                    setViewingStatus(st);
                  }}
                  className="p-4 rounded-3xl bg-white border border-purple-200 shadow-sm space-y-2 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#111111]">{st.ownerName}</span>
                    <span className="text-slate-500">{st.kind} · {st.privacy}</span>
                  </div>
                  {st.kind === 'PHOTO' && st.mediaUrl && <img src={st.mediaUrl} alt="Status" className="w-full h-40 rounded-2xl object-cover" />}
                  {st.kind === 'VIDEO' && st.mediaUrl && <video src={st.mediaUrl} controls className="w-full h-40 rounded-2xl bg-slate-900" />}
                  {st.kind === 'VOICE' && st.mediaUrl && <audio src={st.mediaUrl} controls className="w-full" />}
                  {st.kind === 'TEXT' && (
                    <div
                      className="rounded-2xl p-4 text-white text-sm font-semibold min-h-[84px] flex items-center justify-center text-center"
                      style={{ background: st.bgCss || STATUS_BG_PRESETS[0].css }}
                    >
                      {st.text}
                    </div>
                  )}
                  {st.kind !== 'TEXT' && <p className="text-sm text-slate-800 font-medium">{st.text}</p>}
                  {st.musicTag && <p className="text-[11px] font-bold text-amber-700">Music: {st.musicTag}</p>}
                  <p className="text-[11px] font-bold text-[#6D28D9]">
                    👁 {Array.isArray(st.viewers) ? st.viewers.length : 1} viewers · Tap to view &amp; react
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CALLS TAB */}
        {activeTab === 'CALLS' && (
          <section className="space-y-4">
            <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 flex flex-wrap gap-2 items-center justify-between">
              <p className="text-xs font-extrabold text-[#111111]">
                🔒 End-to-End Encrypted Calls · Up to 32 participants in Group Calls
              </p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => handleStartCall('GROUP_VOICE')} className={`px-3.5 py-2 rounded-xl ${NEXUS_BTN_GREEN} text-xs`}>
                  Group Voice (Up to 32)
                </button>
                <button onClick={() => handleStartCall('GROUP_VIDEO')} className={`px-3.5 py-2 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs`}>
                  Group Video (Up to 32)
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {callHistory.map((call) => (
                <div key={call.id} className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#0F4C8C] bg-white px-2.5 py-1 rounded-lg">
                      {call.callType || 'VOICE'} · {call.status || 'DONE'}
                    </span>
                    <span className="text-xs text-slate-600">{formatRelativeTime(call.createdAt)}</span>
                  </div>
                  <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{call.calleeName || call.title}</h3>
                  <p className="text-xs text-slate-700">Caller: {call.callerName}</p>
                </div>
              ))}
              {callHistory.length === 0 && (
                <div className="col-span-full p-6 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                  No call logs yet. Open any chat and tap Call or Video!
                </div>
              )}
            </div>
          </section>
        )}

        {/* CHATS WORKSPACE — 3-COLUMN PREMIUM LAYOUT */}
        {activeTab === 'CHATS' && (
          <div className="flex flex-col xl:flex-row gap-4 flex-1 items-stretch">
            {/* LEFT COLUMN: EFADO MOMENT + STORIES STRIP + GLOBAL SEARCH + SMART FOLDERS + RICH CHAT LIST */}
            <aside
              className={`w-full xl:w-[330px] shrink-0 p-3.5 rounded-3xl border backdrop-blur-md shadow-xl flex flex-col gap-3 max-h-[760px] ${
                darkMode
                  ? 'bg-[#0B1628]/90 border-white/10 text-white'
                  : 'bg-white/90 border-emerald-900/10 text-slate-900'
              }`}
            >
              {/* EFADO Moment daily quote */}
              <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#0A4D2E] via-[#136038] to-[#8C640F] text-white text-[11px] shadow-sm">
                <p className="font-bold uppercase tracking-wider text-amber-200 text-[10px]">EFADO Moment</p>
                <p className="leading-snug mt-0.5">{dailyMoment}</p>
              </div>

              {/* Instagram-style Stories / Status Circular Strip */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('STATUS')}
                  className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#0A4D2E] via-[#1E7A46] to-[#D4A017]">
                    <div className={`w-full h-full rounded-full flex items-center justify-center ${darkMode ? 'bg-[#0B1628]' : 'bg-white'}`}>
                      <Plus className="w-5 h-5 text-[#1E7A46]" />
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold w-12 truncate text-center">Add</span>
                </button>
                {statuses.slice(0, 10).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      efadoNexusApi.connect.markStatusViewed(user, st.statusId || st.id);
                      setViewingStatus(st);
                    }}
                    className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-emerald-500 to-sky-500">
                      <div className={`w-full h-full rounded-full bg-gradient-to-br ${getAvatarGradient(st.ownerName || st.id)} text-white flex items-center justify-center text-xs font-bold border-2 ${darkMode ? 'border-[#0B1628]' : 'border-white'}`}>
                        {getInitials(st.ownerName || 'EF')}
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold w-12 truncate text-center">{String(st.ownerName || 'Member').split(' ')[0]}</span>
                  </button>
                ))}
              </div>

              {/* Header + Cloud Synced status */}
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-sm font-black">Chats &amp; Groups</h2>
                <span className="text-[11px] font-bold text-emerald-600">
                  {connectedEduChat ? `Synced ${connectedEduChat.phoneMasked}` : 'Cloud Synced'}
                </span>
              </div>

              {/* Global Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Global search chats, groups, seminars..."
                  className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs ${
                    darkMode
                      ? 'bg-white/10 border-white/15 text-white placeholder:text-slate-400'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* Smart Folders */}
              <div className="flex gap-1 overflow-x-auto pb-1">
                {SMART_FOLDERS.map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => {
                      setSmartFolder(sf.id);
                      if (sf.id === 'ARCHIVED') setChatFilter('ARCHIVED');
                      else if (sf.id === 'STARRED') setChatFilter('STARRED');
                      else setChatFilter('ALL');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                      smartFolder === sf.id
                        ? 'bg-[#0A4D2E] text-white'
                        : darkMode
                          ? 'bg-white/10 text-slate-200 hover:bg-white/15'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>

              {/* Rich Chat List */}
              <div className="space-y-1.5 flex-1 overflow-y-auto pr-0.5">
                {sortedRooms.map((room) => {
                  const selected = room.id === activeRoomId && hasSelectedChat;
                  const pref = chatPrefs[room.id] || {};
                  const isTypingHere =
                    room.id === activeRoomId &&
                    roomMetaDoc?.typingUser &&
                    Date.now() - Number(roomMetaDoc?.typingAtMs || 0) < 6000;
                  const unreadCount = Number(pref.unreadCount || 0);
                  const roomLastTime = room.id === activeRoomId && combinedMessages.length > 0
                    ? formatRelativeTime(combinedMessages[combinedMessages.length - 1]?.timestamp || combinedMessages[combinedMessages.length - 1]?.createdAt)
                    : 'Now';
                  const lastPreview = room.id === activeRoomId && combinedMessages.length > 0
                    ? combinedMessages[combinedMessages.length - 1]
                    : null;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setActiveRoomId(room.id);
                        setHasSelectedChat(true);
                      }}
                      className={`w-full text-left p-2.5 rounded-2xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                        selected
                          ? darkMode
                            ? 'bg-emerald-900/50 border-emerald-400 shadow-sm'
                            : 'bg-emerald-50 border-[#1E7A46] shadow-sm'
                          : darkMode
                            ? 'bg-white/5 border-white/10 hover:bg-white/10'
                            : 'bg-white border-slate-100 hover:bg-emerald-50/40'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarGradient(room.id)} text-white flex items-center justify-center text-xs font-bold ring-2 ring-emerald-500`}>
                          {getInitials(room.name)}
                        </div>
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold truncate">
                            {pref.pinned ? '📌 ' : ''}{pref.lockedPin ? '🔒 ' : ''}{room.name}
                          </p>
                          <span className={`text-[10px] shrink-0 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {roomLastTime}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1.5 mt-0.5">
                          {isTypingHere ? (
                            <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center gap-1">
                              <span>{roomMetaDoc.typingUser}</span>
                              <span className="inline-flex gap-0.5">
                                <span className="efado-typing-dot w-1 h-1 rounded-full bg-emerald-500" />
                                <span className="efado-typing-dot w-1 h-1 rounded-full bg-emerald-500" />
                                <span className="efado-typing-dot w-1 h-1 rounded-full bg-emerald-500" />
                              </span>
                            </span>
                          ) : (
                            <p className={`text-[11px] truncate inline-flex items-center gap-1 ${darkMode ? 'text-slate-300' : 'text-slate-500'}`}>
                              {lastPreview?.msgType === 'voice' && <Mic className="w-3 h-3 text-emerald-600 shrink-0" />}
                              {lastPreview?.msgType === 'image' && <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />}
                              <span className="truncate">{lastPreview ? String(lastPreview.content || room.kind) : room.kind}</span>
                            </p>
                          )}
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#D4A017] text-[#0A1D4E] text-[10px] font-black shrink-0">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {sortedRooms.length === 0 && (
                  <p className="text-xs text-center py-6 opacity-70">No chats match this folder or search.</p>
                )}
              </div>
            </aside>

            {/* MIDDLE COLUMN: ACTIVE CHAT OR EMPTY STATE */}
            <section
              className={`flex-1 min-w-0 rounded-3xl border shadow-2xl flex flex-col min-h-[640px] max-h-[760px] overflow-hidden ${
                darkMode
                  ? 'bg-[#071427]/90 border-white/10 text-white'
                  : 'bg-white/95 border-emerald-900/10 text-slate-900'
              }`}
            >
              {!hasSelectedChat ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-5">
                  <svg width="160" height="120" viewBox="0 0 160 120" className="mx-auto">
                    <rect x="14" y="20" width="84" height="52" rx="18" fill="#0A4D2E" fillOpacity="0.9" />
                    <rect x="28" y="36" width="54" height="6" rx="3" fill="#FDE047" />
                    <rect x="28" y="48" width="38" height="6" rx="3" fill="#ffffff" fillOpacity="0.85" />
                    <rect x="62" y="52" width="84" height="52" rx="18" fill="#0F4C8C" fillOpacity="0.92" />
                    <rect x="76" y="68" width="54" height="6" rx="3" fill="#ffffff" />
                    <rect x="76" y="80" width="36" height="6" rx="3" fill="#A7F3D0" />
                  </svg>
                  <div>
                    <h3 className="text-xl font-black">Select a chat to start</h3>
                    <p className={`text-sm mt-1 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      Encrypted chats, AI writing &amp; translation, voice rooms, seminars, and wallet transfers in one place.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={() => setHasSelectedChat(true)} className={`px-4 py-2 rounded-xl text-xs font-bold ${NEXUS_BTN_GREEN} cursor-pointer`}>
                      Open Active Chat
                    </button>
                    <button type="button" onClick={() => setActiveTab('COMMUNITIES')} className={`px-4 py-2 rounded-xl text-xs font-bold ${NEXUS_BTN_PRIMARY} cursor-pointer`}>
                      New Group / Channel
                    </button>
                    <button type="button" onClick={() => navigate('/hub/education')} className="px-4 py-2 rounded-xl text-xs font-bold bg-[#D4A017] text-[#0A1D4E] cursor-pointer">
                      Join Seminar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Sticky Blurred Glass Room Top Bar */}
                  <div
                    className={`sticky top-0 z-10 px-4 py-3 border-b backdrop-blur-md flex flex-wrap items-center justify-between gap-2 ${
                      darkMode ? 'bg-[#0B1628]/85 border-white/10' : 'bg-white/85 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => setHasSelectedChat(false)}
                        className="xl:hidden p-1.5 rounded-lg hover:bg-black/10 cursor-pointer"
                        aria-label="Back to chat list"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowProfileQrModal(true)}
                        className="relative shrink-0 cursor-pointer"
                        title="View Profile & QR Code"
                      >
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarGradient(currentRoom.id)} text-white flex items-center justify-center text-xs font-bold ring-2 ring-emerald-500`}>
                          {getInitials(currentRoom.name)}
                        </div>
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
                      </button>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-black truncate inline-flex items-center gap-1">
                          <span className="truncate">{currentRoom.name}</span>
                          {isVerifiedRoom && <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />}
                        </h3>
                        <p className="text-[11px] font-semibold text-emerald-600 truncate">
                          {roomMetaDoc?.recordingUser && Date.now() - Number(roomMetaDoc?.recordingAtMs || 0) < 15000
                            ? `${roomMetaDoc.recordingUser} is recording a voice note...`
                            : roomMetaDoc?.typingUser && Date.now() - Number(roomMetaDoc?.typingAtMs || 0) < 6000
                              ? `${roomMetaDoc.typingUser} is typing...`
                              : `Online · Encrypted${secretChats[activeRoomId] ? ' · Secret Shield ON' : ''}${offlineQueue.length > 0 ? ` · ${offlineQueue.length} queued` : ''}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search..."
                          className={`min-h-[34px] w-24 sm:w-32 pl-8 pr-2 py-1 rounded-xl border text-xs ${
                            darkMode ? 'bg-white/10 border-white/15 text-white placeholder:text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>
                      <select
                        value={autoTranslateLang}
                        onChange={(e) => setAutoTranslateLang(e.target.value as 'off' | NexusLanguageCode)}
                        className="min-h-[34px] px-2 py-1 rounded-xl bg-sky-50 border border-sky-300 text-[#0F4C8C] text-[11px] font-extrabold"
                        title="Auto-Translate all incoming messages"
                        aria-label="Auto-Translate incoming messages"
                      >
                        <option value="off">Auto: Off</option>
                        {TRANSLATE_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            Auto: {l.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={summarizingChat}
                        onClick={() => void handleSummarizeChat()}
                        className="min-h-[34px] px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        title="Summarize chat with AI"
                      >
                        {summarizingChat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">Summary</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowVoiceRoomModal(true)}
                        className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#0A1D4E] text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        title="Open Live Audio Voice Room"
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">Room</span>
                      </button>
                      <button
                        onClick={() => handleStartCall('VOICE')}
                        className={`min-h-[34px] px-2.5 py-1 rounded-xl ${NEXUS_BTN_GREEN} text-[11px] flex items-center gap-1 cursor-pointer`}
                        title="Voice Call"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleStartCall('VIDEO')}
                        className={`min-h-[34px] px-2.5 py-1 rounded-xl ${NEXUS_BTN_PRIMARY} text-[11px] flex items-center gap-1 cursor-pointer`}
                        title="Video Call"
                      >
                        <Video className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowBeautySettingsModal(true)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                          beautySettings.enabled
                            ? 'bg-gradient-to-r from-[#0A4D2E] to-[#1E7A46] text-amber-300'
                            : 'bg-slate-200 text-slate-900'
                        }`}
                        title="EFADO AI Beauty Settings before Video Call"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDetailsPanel((v) => !v)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer ${
                          showDetailsPanel ? 'bg-[#0A4D2E] text-white' : 'bg-slate-200 text-slate-900'
                        }`}
                        title="Toggle Chat Details Panel (Wallpapers, Media, Files, Links, Lock)"
                      >
                        <PanelRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Pinned Seminar Class Card at top of Seminar / Exam chats */}
                  {isSeminarRoom && (
                    <div className="mx-3 mt-2.5 p-3 rounded-2xl bg-gradient-to-r from-[#0A4D2E] via-[#12623a] to-[#0A1D4E] text-white shadow-md flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-black text-amber-300 inline-flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4" />
                          <span>Pinned Class · {currentRoom.name}</span>
                        </p>
                        <p className="text-[11px] text-emerald-100 mt-0.5">
                          Check Time Lock schedule, class materials, attendance, or pay for the next class.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate('/hub/education')}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#0A1D4E] font-black cursor-pointer"
                        >
                          Join Class
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowQuizModal(true)}
                          className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold cursor-pointer"
                        >
                          Quiz / Assign
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPayNextSeminarModal(true)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          Pay ₦5,000
                        </button>
                      </div>
                    </div>
                  )}

                  {chatSummary && (
                    <div className="mx-3 mt-2.5 p-3 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black inline-flex items-center gap-1.5 text-indigo-800">
                          <Sparkles className="w-3.5 h-3.5" />
                          AI Chat Summary
                        </span>
                        <button type="button" onClick={() => setChatSummary(null)} className="p-0.5 hover:bg-indigo-100 rounded cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed font-medium">{chatSummary}</p>
                    </div>
                  )}

                  {/* Chat Lock Screen or Messages */}
                  {isRoomLocked ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-3 bg-slate-50 text-slate-900">
                      <Lock className="w-8 h-8 text-[#0F4C8C]" />
                      <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>This chat is locked</p>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={pinEntry}
                          onChange={(e) => setPinEntry(e.target.value)}
                          placeholder="Enter chat PIN"
                          className="min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm"
                        />
                        <button
                          onClick={() => {
                            if (pinEntry === currentPref.lockedPin) {
                              setUnlockedRooms((p) => ({ ...p, [activeRoomId]: true }));
                              setPinEntry('');
                            } else {
                              setFeedback('Incorrect chat PIN.');
                            }
                          }}
                          className={`px-4 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs cursor-pointer`}
                        >
                          Unlock
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="flex-1 p-4 space-y-3 overflow-y-auto relative"
                      style={
                        customWallpaperUrl
                          ? { backgroundImage: `url("${customWallpaperUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
                          : activeWallpaper.style
                      }
                    >
                      {/* Subtle low-opacity EFADO watermark */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none select-none sticky top-1/2 -translate-y-1/2 text-center opacity-[0.045] text-5xl sm:text-6xl font-black tracking-[0.25em] text-[#0A4D2E] -mb-14"
                      >
                        EFADO
                      </div>

                      {secretChats[activeRoomId] && (
                        <div className="sticky top-0 z-10 flex items-center justify-center">
                          <span className="px-3 py-1 rounded-full bg-slate-900/75 text-amber-300 text-[10px] font-bold inline-flex items-center gap-1 backdrop-blur">
                            <Shield className="w-3 h-3" />
                            Secret Chat Active · {user.displayName || 'Member'}
                          </span>
                        </div>
                      )}

                      {msgHasMore && (
                        <div className="text-center">
                          <button
                            disabled={loadingOlder}
                            onClick={async () => {
                              setLoadingOlder(true);
                              try {
                                const page = await efadoNexusApi.connect.fetchMessagesPage(activeRoomId, msgLastDoc, 50);
                                setOlderMessages((prev) => [...page.items, ...prev]);
                                setMsgLastDoc(page.lastDoc);
                                setMsgHasMore(page.hasMore);
                              } catch {}
                              setLoadingOlder(false);
                            }}
                            className={`px-3 py-1 rounded-xl ${NEXUS_BTN_DARK} text-xs cursor-pointer`}
                          >
                            {loadingOlder ? 'Loading...' : 'Load older messages'}
                          </button>
                        </div>
                      )}

                      {visibleMessages.length === 0 ? (
                        <div className="text-center py-12 text-sm font-semibold px-4">
                          <span className="px-4 py-2 rounded-full bg-black/15 backdrop-blur text-current">
                            No messages here yet. Say hello to start the conversation!
                          </span>
                        </div>
                      ) : (
                        visibleMessages.map((m) => {
                          const isMine = m.senderId === user.uid || m.userId === user.uid;
                          const isStarred = Array.isArray(m.starredBy) && m.starredBy.includes(user.uid);
                          const viewOnceUsed = m.viewOnce && Array.isArray(m.viewOnceOpenedBy) && m.viewOnceOpenedBy.includes(user.uid);
                          const canEdit = isMine && !m.deletedForEveryone && (!m.createdAtMs || Date.now() - m.createdAtMs <= 15 * 60 * 1000);
                          const isAirtime = m.msgType === 'money' && m.moneyReceipt?.kind === 'AIRTIME';
                          const selectedQuizOpt = quizAnswers[m.id];
                          const asgnSub = assignmentSubs[m.id];
                          return (
                            <div key={m.id} className={`flex flex-col efado-msg-pop ${isMine ? 'items-end' : 'items-start'}`}>
                              <div
                                className={`max-w-[85%] sm:max-w-[76%] px-3.5 py-2.5 shadow-md space-y-1.5 relative ${
                                  isMine
                                    ? `${activeChatTheme.mineBubbleClass} rounded-[18px] rounded-br-[4px]`
                                    : activeWallpaper.isDark || darkMode
                                      ? 'bg-[#102038]/95 text-white border border-white/10 rounded-[18px] rounded-bl-[4px]'
                                      : 'bg-white text-slate-900 border border-slate-100 rounded-[18px] rounded-bl-[4px]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <span className={`text-[11px] font-bold ${isMine ? 'text-white/85' : activeWallpaper.isDark || darkMode ? 'text-emerald-300' : 'text-[#0F4C8C]'}`}>
                                    {m.senderName || m.ownerName || 'Member'}
                                    {m.forwardedFrom ? ' · Forwarded' : ''}
                                  </span>
                                  <span className="text-[10px] opacity-80 flex items-center gap-1">
                                    {isStarred && '⭐'}
                                    {m.disappearing && '⏱'}
                                    {m.edited && 'Edited'}
                                  </span>
                                </div>

                                {m.replyTo && (
                                  <div className={`p-2 rounded-xl text-xs border-l-4 ${isMine ? 'bg-black/20 border-amber-300 text-white' : 'bg-slate-100 border-[#0F4C8C] text-slate-700'}`}>
                                    <p className="font-bold">{m.replyTo.senderName}</p>
                                    <p className="truncate">{m.replyTo.snippet}</p>
                                  </div>
                                )}

                                <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>

                                {translatingIds[m.id] && (
                                  <p className={`text-[11px] flex items-center gap-1 opacity-85 ${isMine ? 'text-emerald-100' : 'text-sky-600'}`}>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    <span>Translating...</span>
                                  </p>
                                )}

                                {msgTranslateErrors[m.id] && (
                                  <p className={`text-[11px] font-bold ${isMine ? 'text-amber-200' : 'text-rose-600'}`}>
                                    {msgTranslateErrors[m.id]}
                                  </p>
                                )}

                                {msgTranslations[m.id] && (
                                  <div className={`text-xs p-2.5 rounded-xl border ${isMine ? 'bg-black/25 border-white/25 text-white' : 'bg-sky-50 border-sky-200 text-[#0F4C8C]'}`}>
                                    <div className="flex items-center justify-between gap-2 mb-0.5">
                                      <span className="text-[10px] font-black uppercase tracking-wider opacity-85">
                                        {msgTranslations[m.id].label} Translation
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setMsgTranslations((p) => {
                                            const next = { ...p };
                                            delete next[m.id];
                                            return next;
                                          })
                                        }
                                        className="text-[10px] underline opacity-75 cursor-pointer"
                                      >
                                        Hide
                                      </button>
                                    </div>
                                    <p className="whitespace-pre-wrap font-semibold">{msgTranslations[m.id].text}</p>
                                  </div>
                                )}

                                {m.msgType === 'seminar_notice' && (
                                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-300 text-[#0A1D4E] space-y-2 mt-1">
                                    <div className="flex items-center justify-between gap-2 text-[11px] font-black text-[#0A4D2E]">
                                      <span className="inline-flex items-center gap-1">
                                        <GraduationCap className="w-3.5 h-3.5" />
                                        {m.topic || 'EFADO Live Seminar'}
                                      </span>
                                      {(m.seminarCode || m.pinCode) && (
                                        <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                                          {m.seminarCode || m.pinCode}
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => navigate('/hub/education')}
                                      className="w-full py-2 px-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                      <Video className="w-3.5 h-3.5" />
                                      <span>Join Seminar Class / View Schedule</span>
                                    </button>
                                  </div>
                                )}

                                {/* GOLD MONEY BUBBLE & AIRTIME BUBBLE */}
                                {m.msgType === 'money' && m.moneyReceipt && (
                                  <button
                                    type="button"
                                    onClick={() => setReceiptModalMsg(m)}
                                    className="w-full text-left p-3 rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] text-[#0A1D4E] shadow-md space-y-1 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase">
                                        <Coins className="w-4 h-4" />
                                        {isAirtime ? 'Airtime Sent' : isMine ? 'Money Sent' : 'Money Received'}
                                      </span>
                                      {isAirtime && m.moneyReceipt.network && (
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${NETWORK_BADGE_COLORS[String(m.moneyReceipt.network).toUpperCase()] || 'bg-black text-white'}`}>
                                          {String(m.moneyReceipt.network).toUpperCase()}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xl font-black tabular-nums">
                                      ₦{Number(m.moneyReceipt.amount || 0).toLocaleString()}
                                    </p>
                                    <p className="text-[11px] font-bold opacity-85">
                                      Ref: {m.moneyReceipt.ref} · Tap to view receipt
                                    </p>
                                  </button>
                                )}

                                {/* ENHANCED MARKET CARD */}
                                {m.msgType === 'market' && m.marketProduct && (
                                  <div className="p-2.5 rounded-2xl bg-white text-slate-900 border border-amber-300 shadow-sm space-y-2">
                                    {m.marketProduct.imageUrl && (
                                      <img src={m.marketProduct.imageUrl} alt={m.marketProduct.title} className="w-full h-32 rounded-xl object-cover" />
                                    )}
                                    <div>
                                      <p className="text-xs font-black">{m.marketProduct.title}</p>
                                      <p className="text-sm font-black text-[#B45309] tabular-nums">
                                        ₦{Number(m.marketProduct.price || 0).toLocaleString()}
                                      </p>
                                      <p className="text-[10px] text-slate-600 font-semibold">
                                        Stock left: {m.marketProduct.stock || 'Available'} · Verified Seller
                                      </p>
                                    </div>
                                    <a
                                      href={`/advert/${m.marketProduct.slug || m.marketProduct.id}`}
                                      className={`block text-center px-3 py-1.5 rounded-lg ${NEXUS_BTN_GREEN} text-xs font-bold`}
                                    >
                                      Buy Now
                                    </a>
                                  </div>
                                )}

                                {/* INLINE QUIZ BUBBLE */}
                                {m.msgType === 'quiz' && m.quizData && Array.isArray(m.quizData.options) && (
                                  <div className="p-3 rounded-2xl bg-white text-slate-900 border border-emerald-300 space-y-2">
                                    <p className="text-[10px] font-black uppercase text-[#0A4D2E]">{m.quizData.topic || 'Live Quiz'}</p>
                                    <p className="text-xs font-bold">{m.quizData.question}</p>
                                    <div className="space-y-1">
                                      {m.quizData.options.map((opt: string, oi: number) => {
                                        const isPicked = selectedQuizOpt === oi;
                                        const isCorrect = Number(m.quizData.correctIndex) === oi;
                                        return (
                                          <button
                                            key={oi}
                                            type="button"
                                            onClick={() => {
                                              setQuizAnswers((p) => {
                                                const next = { ...p, [m.id]: oi };
                                                void persistUserNexusField('nexusQuizAnswers', next);
                                                return next;
                                              });
                                              if (isCorrect) triggerCelebration('confetti');
                                            }}
                                            className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold text-left flex items-center justify-between cursor-pointer ${
                                              selectedQuizOpt === undefined
                                                ? 'bg-slate-100 hover:bg-emerald-50'
                                                : isCorrect
                                                  ? 'bg-emerald-600 text-white'
                                                  : isPicked
                                                    ? 'bg-rose-600 text-white'
                                                    : 'bg-slate-100 opacity-70'
                                            }`}
                                          >
                                            <span>{String.fromCharCode(65 + oi)}. {opt}</span>
                                            {selectedQuizOpt !== undefined && isCorrect && <CheckCircle2 className="w-3.5 h-3.5" />}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    {selectedQuizOpt !== undefined && (
                                      <p className="text-[11px] font-black text-[#0A4D2E]">
                                        {selectedQuizOpt === Number(m.quizData.correctIndex) ? 'Score: 1/1 · Correct!' : 'Score: 0/1 · Review the highlighted answer.'}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {/* INLINE ASSIGNMENT BUBBLE */}
                                {m.msgType === 'assignment' && m.assignmentData && (
                                  <div className="p-3 rounded-2xl bg-sky-50 text-[#0A1D4E] border border-sky-300 space-y-2">
                                    <p className="text-[10px] font-black uppercase text-[#0F4C8C]">Assignment</p>
                                    <p className="text-xs font-bold">{m.assignmentData.title}</p>
                                    {m.assignmentData.instructions && <p className="text-[11px] text-slate-700">{m.assignmentData.instructions}</p>}
                                    {m.assignmentData.dueDate && <p className="text-[10px] font-bold text-amber-700">Due: {m.assignmentData.dueDate}</p>}
                                      {asgnSub ? (
                                        <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2">
                                          <span className="truncate">Submitted: {asgnSub.fileName} · {asgnSub.status}</span>
                                          {asgnSub.fileUrl && (
                                            <a
                                              href={asgnSub.fileUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="underline text-[#0F4C8C] shrink-0"
                                            >
                                              Open
                                            </a>
                                          )}
                                        </div>
                                      ) : (
                                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F4C8C] text-white text-xs font-bold cursor-pointer">
                                          <Paperclip className="w-3.5 h-3.5" />
                                          <span>Submit File / Photo</span>
                                          <input
                                            type="file"
                                            className="hidden"
                                            onChange={async (e) => {
                                              const f = e.target.files?.[0];
                                              if (!f) return;
                                              setFeedback(`Uploading assignment "${f.name}"...`);
                                              try {
                                                const fileUrl = await efadoNexusApi.upload.uploadMedia(user, f, 'chat');
                                                const entry = {
                                                  fileName: f.name,
                                                  fileUrl,
                                                  submittedAt: new Date().toISOString(),
                                                  status: 'Pending Tutor Mark',
                                                };
                                                setAssignmentSubs((p) => {
                                                  const next = { ...p, [m.id]: entry };
                                                  void persistUserNexusField('nexusAssignmentSubs', next);
                                                  return next;
                                                });
                                                setFeedback(`Assignment "${f.name}" uploaded & saved!`);
                                              } catch (err: any) {
                                                setFeedback(err?.message || 'Could not upload assignment file. Please sign in and retry.');
                                              }
                                            }}
                                          />
                                        </label>
                                      )}
                                  </div>
                                )}

                                {m.poll && Array.isArray(m.poll.options) && (
                                  <div className="space-y-1 pt-1">
                                    {m.poll.options.map((o: any, oi: number) => (
                                      <button
                                        key={oi}
                                        onClick={() => efadoNexusApi.connect.voteChatPoll(user, m.id, m.poll, oi)}
                                        className="w-full px-2.5 py-1.5 rounded-lg bg-white text-[#111111] text-xs font-extrabold flex justify-between cursor-pointer"
                                      >
                                        <span>{o.label}</span>
                                        <span>{(o.votes || []).length} votes</span>
                                      </button>
                                    ))}
                                  </div>
                                )}

                                {m.msgType === 'voice' && m.mediaUrl && (
                                  <NexusVoicePlayer
                                    messageId={m.id}
                                    audioUrl={m.mediaUrl}
                                    durationHint={Number(m.voiceDuration || 0)}
                                    initialTranscript={m.transcript || null}
                                    isMine={isMine}
                                    defaultLang={autoTranslateLang !== 'off' ? autoTranslateLang : 'english'}
                                    onSaveTranscript={(id, txt, lang) => {
                                      void efadoNexusApi.connect.saveMessageTranscript(id, txt, lang);
                                    }}
                                    onError={(msg) => setFeedback(msg)}
                                  />
                                )}

                                {m.msgType === 'circle_video' && m.mediaUrl && (
                                  <div className="w-48 h-48 rounded-full overflow-hidden ring-4 ring-amber-400 shadow-lg bg-black mx-auto">
                                    <video src={m.mediaUrl} controls className="w-full h-full object-cover rounded-full" />
                                  </div>
                                )}

                                {m.msgType === 'image' && m.mediaUrl && (
                                  m.viewOnce ? (
                                    viewOnceUsed ? (
                                      <p className="text-xs italic opacity-80">View Once photo already opened</p>
                                    ) : (
                                      <button
                                        onClick={() => efadoNexusApi.connect.openViewOnce(user, m.id)}
                                        className="px-3 py-1.5 rounded-xl bg-white text-[#111111] text-xs font-extrabold cursor-pointer"
                                      >
                                        Tap to View Once Photo
                                      </button>
                                    )
                                  ) : (
                                    <img src={m.mediaUrl} alt="Shared" className="max-h-56 rounded-xl object-cover" />
                                  )
                                )}

                                {m.msgType === 'video' && m.mediaUrl && (
                                  <video src={m.mediaUrl} controls className="max-h-56 rounded-xl" />
                                )}

                                {m.msgType === 'file' && m.mediaUrl && (
                                  <a
                                    href={m.mediaUrl}
                                    download={m.fileName || 'efado-file'}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                                      isMine ? 'bg-black/25 text-white' : 'bg-slate-100 text-[#111111]'
                                    }`}
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>Download {m.fileName || 'File'}</span>
                                  </a>
                                )}

                                {(m.msgType === 'cbt_pin' || String(m.content || '').includes('Your EFADO CBT PIN is:')) && (
                                  <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-50 to-emerald-50 border-2 border-[#6D28D9]/30 text-[#0A1D4E] space-y-2 mt-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#6D28D9] uppercase tracking-wider">
                                        <KeyRound className="w-3.5 h-3.5" />
                                        {m.sectorLabel || m.sector || 'CBT'} Access PIN
                                      </span>
                                      {m.pinCode && (
                                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded-lg bg-white border border-purple-200">
                                          {m.pinCode}
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const matchedPin =
                                          String(m.pinCode || '').trim() ||
                                          String(m.content || '').match(/is:\s*([A-Z0-9-]{6,})/i)?.[1] ||
                                          '';
                                        if (matchedPin) {
                                          navigator.clipboard?.writeText(matchedPin).catch(() => {});
                                          savePendingTapActivatePin({
                                            pin: matchedPin,
                                            sector: m.sector || 'JAMB',
                                          });
                                        }
                                        setFeedback(
                                          matchedPin
                                            ? `PIN ${matchedPin} copied! Opening Education Hub to activate...`
                                            : 'Opening Education Hub to activate...'
                                        );
                                        navigate('/hub/education');
                                      }}
                                      className="w-full py-2.5 px-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-black shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                      <KeyRound className="w-3.5 h-3.5 text-[#FDE047]" />
                                      <span>Tap to Activate</span>
                                    </button>
                                  </div>
                                )}

                                {/* Quick Message Actions */}
                                {!m.deletedForEveryone && (
                                  <div className="flex flex-wrap items-center gap-1 pt-1 text-[10px]">
                                    {activeChatTheme.emojiPreset.slice(0, 5).map((emo) => (
                                      <button
                                        key={emo}
                                        type="button"
                                        onClick={() => efadoNexusApi.connect.reactMessage(user, m.id, emo, m.reactions || {})}
                                        className="hover:scale-125 transition-transform cursor-pointer"
                                      >
                                        {emo}
                                      </button>
                                    ))}
                                    <button
                                      type="button"
                                      onClick={() => setReplyTo({ id: m.id, senderName: m.senderName || 'Member', snippet: String(m.content || '').slice(0, 60) })}
                                      className="px-1.5 py-0.5 rounded bg-black/15 font-bold cursor-pointer"
                                      title="Reply"
                                    >
                                      <Reply className="w-3 h-3 inline" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => efadoNexusApi.connect.toggleStarMessage(user, m.id, isStarred)}
                                      className="px-1.5 py-0.5 rounded bg-black/15 font-bold cursor-pointer"
                                      title="Star"
                                    >
                                      <Star className="w-3 h-3 inline" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        efadoNexusApi.connect.sendMessage(user, {
                                          roomId: activeRoomId,
                                          content: m.content,
                                          forwardedFrom: m.senderName || 'Member',
                                        })
                                      }
                                      className="px-1.5 py-0.5 rounded bg-black/15 font-bold cursor-pointer"
                                      title="Forward"
                                    >
                                      <Forward className="w-3 h-3 inline" />
                                    </button>
                                    <select
                                      value=""
                                      onChange={(e) => {
                                        const lang = e.target.value as NexusLanguageCode;
                                        if (!lang) return;
                                        void translateMessageNow(m.id, String(m.content || ''), lang);
                                      }}
                                      className="px-1.5 py-0.5 rounded bg-white text-[#111111] font-bold text-[10px]"
                                      aria-label="Translate message"
                                    >
                                      <option value="">Translate</option>
                                      {TRANSLATE_LANGUAGES.map((l) => (
                                        <option key={l.code} value={l.code}>
                                          {l.label}
                                        </option>
                                      ))}
                                    </select>
                                    {m.msgType !== 'voice' && String(m.content || '').trim().length > 0 && (
                                      <button
                                        type="button"
                                        disabled={loadingTtsId === m.id}
                                        onClick={() =>
                                          void handleToggleTtsListen(
                                            m.id,
                                            msgTranslations[m.id]?.text || String(m.content || ''),
                                            msgTranslations[m.id]?.lang
                                          )
                                        }
                                        className={`px-1.5 py-0.5 rounded font-bold inline-flex items-center gap-0.5 cursor-pointer ${
                                          playingTtsId === m.id
                                            ? 'bg-amber-400 text-[#0A1D4E]'
                                            : 'bg-black/15'
                                        }`}
                                        title="Listen (AI Voice)"
                                      >
                                        {loadingTtsId === m.id ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : playingTtsId === m.id ? (
                                          <Square className="w-3 h-3" />
                                        ) : (
                                          <Volume2 className="w-3 h-3" />
                                        )}
                                        <span>{playingTtsId === m.id ? 'Stop' : 'Listen'}</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleBrowserVoiceRead(msgTranslations[m.id]?.text || String(m.content || ''))}
                                      className="px-1.5 py-0.5 rounded bg-black/15 font-bold cursor-pointer"
                                      title="Accessibility Voice Read"
                                    >
                                      Read
                                    </button>
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingMsg({ id: m.id, content: m.content, createdAtMs: m.createdAtMs });
                                          setMessageText(m.content);
                                        }}
                                        className="px-1.5 py-0.5 rounded bg-black/15 font-bold cursor-pointer"
                                        title="Edit (within 15m)"
                                      >
                                        <Edit3 className="w-3 h-3 inline" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => efadoNexusApi.connect.deleteMessage(user, m.id, isMine ? 'FOR_EVERYONE' : 'FOR_ME')}
                                      className="px-1.5 py-0.5 rounded bg-rose-600/80 text-white font-bold cursor-pointer"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-3 h-3 inline" />
                                    </button>
                                  </div>
                                )}

                                {/* Time + Double Blue Ticks INSIDE Bubble */}
                                <div className={`flex items-center justify-end gap-1 text-[10px] pt-0.5 ${isMine ? 'text-white/80' : 'text-slate-400'}`}>
                                  <span>{formatRelativeTime(m.timestamp || m.createdAt)}</span>
                                  {isMine && <CheckCheck className="w-3.5 h-3.5 text-sky-300" />}
                                </div>
                              </div>

                              {/* Floating Reactions Under Bubble */}
                              {m.reactions && Object.keys(m.reactions).length > 0 && (
                                <div className={`flex flex-wrap gap-1 -mt-1.5 px-2 z-10 ${isMine ? 'justify-end' : 'justify-start'}`}>
                                  {Object.entries(m.reactions).map(([emo, list]: any) =>
                                    Array.isArray(list) && list.length > 0 ? (
                                      <span key={emo} className="px-1.5 py-0.5 rounded-full bg-white text-[#111111] shadow border border-slate-200 text-[10px] font-bold">
                                        {emo} {list.length}
                                      </span>
                                    ) : null
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                      <div ref={bottomRef} />
                    </div>
                  )}

                  {/* Smart AI Reply Chips + Reply Banner + Poll/Sticker Drawers */}
                  {smartReplies.length > 0 && (
                    <div className="px-3.5 py-2 bg-indigo-50 border-t border-indigo-200 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[11px] font-extrabold text-[#3730A3]">EFADO AI Reply:</span>
                      {smartReplies.map((sr, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setMessageText(sr);
                            setSmartReplies([]);
                          }}
                          className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_PRIMARY} text-xs cursor-pointer`}
                        >
                          {sr}
                        </button>
                      ))}
                    </div>
                  )}

                  {replyTo && (
                    <div className="px-3.5 py-2 bg-sky-50 border-t border-sky-200 text-slate-900 flex items-center justify-between text-xs">
                      <span>Replying to <strong>{replyTo.senderName}</strong>: &quot;{replyTo.snippet}&quot;</span>
                      <button onClick={() => setReplyTo(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
                    </div>
                  )}

                  {showStickerBar && (
                    <div className="px-3.5 py-2 bg-amber-50 border-t border-amber-200 flex flex-wrap gap-1.5">
                      {CHAT_STICKERS.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            efadoNexusApi.connect.sendMessage(user, { roomId: activeRoomId, content: st, msgType: 'sticker' });
                            setShowStickerBar(false);
                          }}
                          className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_DARK} text-xs cursor-pointer`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}

                  {showPollCreator && (
                    <div className="p-3 bg-purple-50 border-t border-purple-200 space-y-2 text-slate-900">
                      <input value={pollQ} onChange={(e) => setPollQ(e.target.value)} placeholder="Chat poll question..." className="w-full px-3 py-1.5 rounded-lg bg-white border text-xs" />
                      <div className="grid grid-cols-2 gap-2">
                        <input value={pollA} onChange={(e) => setPollA(e.target.value)} placeholder="Option A" className="px-3 py-1.5 rounded-lg bg-white border text-xs" />
                        <input value={pollB} onChange={(e) => setPollB(e.target.value)} placeholder="Option B" className="px-3 py-1.5 rounded-lg bg-white border text-xs" />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!pollQ.trim() || !pollA.trim() || !pollB.trim()) return;
                          await efadoNexusApi.connect.sendMessage(user, {
                            roomId: activeRoomId,
                            content: pollQ.trim(),
                            msgType: 'poll',
                            poll: { question: pollQ.trim(), options: [{ label: pollA.trim(), votes: [] }, { label: pollB.trim(), votes: [] }] },
                          });
                          setPollQ(''); setPollA(''); setPollB(''); setShowPollCreator(false);
                        }}
                        className={`px-3 py-1.5 rounded-lg bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW} text-xs cursor-pointer`}
                      >
                        Send Poll
                      </button>
                    </div>
                  )}

                  {/* Rich Action & AI Writing Toolbar */}
                  <div className={`px-3 pt-2 pb-1 border-t flex flex-wrap items-center gap-1.5 ${darkMode ? 'bg-[#0B1628] border-white/10' : 'bg-white border-slate-100'}`}>
                    <button type="button" onClick={() => setShowStickerBar((s) => !s)} className={`px-2 py-1 rounded-lg ${NEXUS_BTN_DARK} text-[11px] flex items-center gap-1 cursor-pointer`}>
                      <Smile className="w-3.5 h-3.5" /> Stickers
                    </button>
                    <button type="button" onClick={() => setShowPollCreator((s) => !s)} className={`px-2 py-1 rounded-lg bg-[#6D28D9] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer`}>
                      <Vote className="w-3.5 h-3.5" /> Poll
                    </button>
                    <button type="button" onClick={() => setShowQuizModal(true)} className="px-2 py-1 rounded-lg bg-[#0A4D2E] text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                      <GraduationCap className="w-3.5 h-3.5" /> Quiz
                    </button>
                    <button type="button" onClick={() => setShowMoneyModal(true)} className="px-2 py-1 rounded-lg bg-[#D4A017] text-[#0A1D4E] text-[11px] font-black flex items-center gap-1 cursor-pointer">
                      <Wallet className="w-3.5 h-3.5" /> ₦ Money
                    </button>
                    <button type="button" onClick={() => setShowMarketModal(true)} className="px-2 py-1 rounded-lg bg-[#B45309] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                      <ShoppingBag className="w-3.5 h-3.5" /> Market
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCircleVideoModal(true)}
                      className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Record 60-sec HD Circle Video with AI Beauty"
                    >
                      <Video className="w-3.5 h-3.5" /> Circle
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBeautySettingsModal(true)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                        beautySettings.enabled
                          ? 'bg-gradient-to-r from-[#0A4D2E] to-[#1E7A46] text-amber-300'
                          : 'bg-slate-200 text-slate-900'
                      }`}
                      title="Open EFADO AI Beauty Settings (calls, videos, photos)"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Beauty{beautySettings.enabled ? ` (${beautySettings.level[0].toUpperCase()})` : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowScheduleModal(true)}
                      className="px-2 py-1 rounded-lg bg-slate-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Schedule message"
                    >
                      <CalendarClock className="w-3.5 h-3.5" /> {scheduledMsgs.length > 0 ? `Schedule (${scheduledMsgs.length})` : 'Schedule'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVoiceCloneModal(true)}
                      className="px-2 py-1 rounded-lg bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Type text to send as AI Voice Note"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Voice AI
                    </button>
                    <button
                      type="button"
                      disabled={loadingSmartReplies}
                      onClick={async () => {
                        setLoadingSmartReplies(true);
                        const lastIncoming = [...combinedMessages].reverse().find((x) => x.senderId !== user.uid)?.content || currentRoom.name;
                        const lang: NexusLanguageCode = autoTranslateLang !== 'off' ? autoTranslateLang : 'english';
                        const chips = await efadoNexusApi.mindPro.getSmartReplies(String(lastIncoming), user.displayName || 'Member', lang);
                        setSmartReplies(chips);
                        setLoadingSmartReplies(false);
                      }}
                      className="px-2 py-1 rounded-lg bg-[#3730A3] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> {loadingSmartReplies ? '...' : 'AI Reply'}
                    </button>
                    {/* AI Grammar & Tone Changers */}
                    {(['grammar', 'formal', 'friendly', 'pidgin'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        disabled={rewritingMode !== null}
                        onClick={() => void handleAiRewrite(mode)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                          darkMode ? 'bg-white/10 text-emerald-200 hover:bg-white/20' : 'bg-emerald-50 text-[#0A4D2E] hover:bg-emerald-100'
                        }`}
                      >
                        <Wand2 className="w-3 h-3" />
                        <span>{rewritingMode === mode ? '...' : mode === 'grammar' ? 'Fix' : mode[0].toUpperCase() + mode.slice(1)}</span>
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={handleSendText}
                    className={`p-3 flex flex-wrap items-center gap-2 ${darkMode ? 'bg-[#0B1628]' : 'bg-white'}`}
                  >
                    <label className={`min-h-[42px] px-3 py-2 rounded-xl ${NEXUS_BTN_DARK} flex items-center gap-1.5 text-xs cursor-pointer`}>
                      <Paperclip className="w-4 h-4" />
                      <input type="file" className="hidden" onChange={handleFileShare} />
                    </label>

                    <NexusVoiceRecorder
                      disabled={sendingVoice}
                      onSendVoiceNote={handleSendVoiceNote}
                      onRecordingStateChange={(rec) => {
                        efadoNexusApi.connect.setRecordingState(user, activeRoomId, rec).catch(() => {});
                      }}
                      onError={(msg) => setFeedback(msg)}
                    />
                    {sendingVoice && (
                      <span className="text-[11px] font-bold text-emerald-600 inline-flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                      </span>
                    )}

                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        efadoNexusApi.connect.setTypingState(user, activeRoomId, e.target.value.length > 0).catch(() => {});
                      }}
                      placeholder={editingMsg ? 'Edit your message...' : 'Write a message... (try AI Fix / Formal / Pidgin above)'}
                      className={`flex-1 min-w-[160px] min-h-[42px] px-4 py-2 rounded-2xl border text-sm ${
                        darkMode
                          ? 'bg-white/10 border-white/15 text-white placeholder:text-slate-400'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />

                    <button
                      type="submit"
                      disabled={isSending}
                      className={`min-h-[42px] px-5 py-2 rounded-2xl ${NEXUS_BTN_GREEN} disabled:opacity-50 text-sm flex items-center gap-1.5 cursor-pointer`}
                    >
                      {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>{editingMsg ? 'Save' : 'Send'}</span>
                    </button>
                  </form>
                </>
              )}
            </section>

            {/* RIGHT COLUMN: COLLAPSIBLE CHAT DETAILS PANEL */}
            <NexusChatDetailsPanel
              open={showDetailsPanel && hasSelectedChat}
              onClose={() => setShowDetailsPanel(false)}
              room={currentRoom}
              messages={combinedMessages}
              mediaItems={roomMedia}
              pref={currentPref}
              activeThemeId={activeThemeId}
              activeWallpaperId={activeWallpaperId}
              customWallpaperUrl={customWallpaperUrl}
              secretChatEnabled={Boolean(secretChats[activeRoomId])}
              disappearingHours={disappearingHours}
              darkMode={darkMode}
              isVerifiedRoom={isVerifiedRoom}
              onUpdatePref={(patch) => efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, ...patch })}
              onChangeTheme={(themeId) => setRoomThemes((p) => ({ ...p, [activeRoomId]: themeId }))}
              onChangeWallpaper={(wallpaperId) => {
                setCustomWallpaperUrl('');
                setRoomWallpapers((p) => ({ ...p, [activeRoomId]: wallpaperId }));
                void efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, wallpaper: wallpaperId });
              }}
              onUploadCustomWallpaper={(dataUrl) => {
                setCustomWallpaperUrl(dataUrl);
                setFeedback('Custom wallpaper applied!');
              }}
              onToggleSecretChat={(enabled) => setSecretChats((p) => ({ ...p, [activeRoomId]: enabled }))}
              onChangeDisappearing={setDisappearingHours}
              onOpenProfileModal={() => setShowProfileQrModal(true)}
              onFeedback={setFeedback}
            />
          </div>
        )}
          </>
        )}
      </main>

      {/* Group Info + Wallpaper + Chat Lock Modal */}
      {showGroupInfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-emerald-200 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className={`text-lg ${NEXUS_HEADING_CLASS}`}>Room & Group Info</h3>
              <button onClick={() => setShowGroupInfoModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setGroupInfoTab('INFO')} className={`px-3 py-1.5 rounded-xl text-xs ${groupInfoTab === 'INFO' ? NEXUS_BTN_GREEN : NEXUS_BTN_DARK}`}>Settings & Invite</button>
              <button onClick={() => setGroupInfoTab('MEDIA')} className={`px-3 py-1.5 rounded-xl text-xs ${groupInfoTab === 'MEDIA' ? NEXUS_BTN_PRIMARY : NEXUS_BTN_DARK}`}>Media & Docs ({roomMedia.length})</button>
            </div>
            {groupInfoTab === 'INFO' ? (
              <div className="space-y-3 text-xs">
                <p className="font-extrabold text-[#111111]">{currentRoom.name}</p>
                <p className="text-slate-600">Rules: {(currentRoom as any).rules || 'Be respectful. No spam or scams.'}</p>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                  <p className="font-extrabold text-[#0F4C8C]">Invite Link</p>
                  <button
                    onClick={() => {
                      const link = `${window.location.origin}/hub/nexus-hub/connect?room=${activeRoomId}`;
                      navigator.clipboard?.writeText(link);
                      setFeedback('Group invite link copied!');
                    }}
                    className={`px-3 py-1.5 rounded-lg ${NEXUS_BTN_PRIMARY} text-xs`}
                  >
                    Copy Room Link
                  </button>
                </div>
                <div>
                  <p className="font-extrabold text-[#111111] mb-1">Chat Wallpaper</p>
                  <div className="flex flex-wrap gap-1.5">
                    {WALLPAPERS.map((w) => (
                      <button
                        key={w.id}
                        onClick={() => efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, wallpaper: w.id })}
                        className={`px-2.5 py-1 rounded-lg text-xs ${currentPref.wallpaper === w.id ? NEXUS_BTN_GREEN : NEXUS_BTN_DARK}`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-extrabold text-[#111111] mb-1">Chat Lock PIN</p>
                  <div className="flex gap-2">
                    <input value={pinEntry} onChange={(e) => setPinEntry(e.target.value)} placeholder="Set 4-digit PIN (or empty to clear)" className="flex-1 px-3 py-1.5 rounded-lg border text-xs" />
                    <button
                      onClick={async () => {
                        await efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, lockedPin: pinEntry.trim() });
                        setPinEntry('');
                        setFeedback('Chat Lock updated!');
                      }}
                      className={`px-3 py-1.5 rounded-lg ${NEXUS_BTN_PRIMARY} text-xs`}
                    >
                      Save PIN
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {roomMedia.map((rm) => (
                  <div key={rm.id} className="p-2.5 rounded-xl bg-slate-50 border text-xs flex items-center justify-between">
                    <span className="truncate">{rm.fileName || rm.content}</span>
                    {rm.mediaUrl && <a href={rm.mediaUrl} target="_blank" rel="noreferrer" className="text-[#0F4C8C] font-extrabold">Open</a>}
                  </div>
                ))}
                {roomMedia.length === 0 && <p className="text-xs text-slate-500">No shared media or files yet.</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Money / Airtime in Chat Modal */}
      {showMoneyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-emerald-200 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className={`text-lg ${NEXUS_HEADING_CLASS}`}>Send ₦ Money / Coins / Airtime</h3>
              <button onClick={() => setShowMoneyModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex gap-2">
              {(['CASH', 'COIN', 'AIRTIME'] as const).map((k) => (
                <button key={k} onClick={() => setMoneyKind(k)} className={`flex-1 py-2 rounded-xl text-xs ${moneyKind === k ? NEXUS_BTN_GREEN : NEXUS_BTN_DARK}`}>
                  {k}
                </button>
              ))}
            </div>
            <input type="number" value={moneyAmount} onChange={(e) => setMoneyAmount(e.target.value)} placeholder="Amount (₦)" className="w-full min-h-[42px] px-3 rounded-xl border text-sm" />
            {moneyKind === 'AIRTIME' && (
              <div className="grid grid-cols-2 gap-2">
                <input value={moneyPhone} onChange={(e) => setMoneyPhone(e.target.value)} placeholder="Recipient phone" className="min-h-[42px] px-3 rounded-xl border text-sm" />
                <select value={moneyNetwork} onChange={(e) => setMoneyNetwork(e.target.value)} className="min-h-[42px] px-3 rounded-xl border text-sm">
                  <option value="MTN">MTN</option>
                  <option value="AIRTEL">AIRTEL</option>
                  <option value="GLO">GLO</option>
                  <option value="9MOBILE">9MOBILE</option>
                </select>
              </div>
            )}
            <input value={moneyNote} onChange={(e) => setMoneyNote(e.target.value)} placeholder="Optional note..." className="w-full min-h-[42px] px-3 rounded-xl border text-sm" />
            <button
              disabled={sendingMoney}
              onClick={async () => {
                setSendingMoney(true);
                try {
                  const receipt = await efadoNexusApi.extra.sendMoneyInChat({
                    receiverId: activeRoomId,
                    receiverName: currentRoom.name,
                    amount: Number(moneyAmount),
                    kind: moneyKind,
                    phone: moneyPhone,
                    network: moneyNetwork,
                    note: moneyNote,
                    roomId: activeRoomId,
                  });
                  await efadoNexusApi.connect.sendMessage(user, {
                    roomId: activeRoomId,
                    content: `Sent ${moneyKind} ₦${Number(moneyAmount).toLocaleString()} (${receipt.ref})`,
                    msgType: 'money',
                    moneyReceipt: receipt,
                  });
                  triggerCelebration('coins');
                  setShowMoneyModal(false);
                  setFeedback(`Sent ${moneyKind} successfully! Receipt posted in chat.`);
                } catch (err: any) {
                  setFeedback(err?.message || 'Transfer failed.');
                } finally {
                  setSendingMoney(false);
                }
              }}
              className={`w-full min-h-[44px] rounded-xl ${NEXUS_BTN_GREEN} text-sm`}
            >
              {sendingMoney ? 'Processing...' : `Confirm & Send ₦${Number(moneyAmount || 0).toLocaleString()}`}
            </button>
          </div>
        </div>
      )}

      {/* EFADO Market in Chat Modal */}
      {showMarketModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-amber-200 shadow-xl space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className={`text-lg ${NEXUS_HEADING_CLASS}`}>Share EFADO Market Product</h3>
              <button onClick={() => setShowMarketModal(false)}><X className="w-5 h-5" /></button>
            </div>
            {marketListings.map((item) => (
              <div key={item.id} className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-[#111111]">{item.title}</p>
                  <p className="text-xs font-extrabold text-[#B45309]">₦{Number(item.price || 0).toLocaleString()}</p>
                </div>
                <button
                  onClick={async () => {
                    await efadoNexusApi.connect.sendMessage(user, {
                      roomId: activeRoomId,
                      content: `Shared Product: ${item.title} — ₦${Number(item.price || 0).toLocaleString()}`,
                      msgType: 'market',
                      marketProduct: { id: item.id, slug: item.slug, title: item.title, price: item.price, imageUrl: item.imageUrl || item.images?.[0] || '', stock: item.stock || item.quantity || 'In Stock' },
                    });
                    setShowMarketModal(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl bg-[#B45309] text-white ${NEXUS_BTN_SHADOW} text-xs`}
                >
                  Share Card
                </button>
              </div>
            ))}
            {marketListings.length === 0 && <p className="text-xs text-slate-500">No active marketplace listings yet.</p>}
          </div>
        </div>
      )}

      {/* 1-Day Left Renewal Warning Popup */}
      {showOneDayPopup && offlineStatus.active && offlineStatus.showOneDayWarning && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E] p-6 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-[#0A1D4E] flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-[#0A1D4E]">
              Your Offline Mode expires in 1 day. Renew Now?
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Keep your limitless chats, voice/video calls, saved offline media, and worldwide EFADO HUB connection running without interruption.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                type="button"
                onClick={() => {
                  setShowOneDayPopup(false);
                  setOfflineModalTab('BUY');
                  setShowOfflinePinModal(true);
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#0A4D2E] text-[#FDE047] text-xs font-black"
              >
                Renew Now
              </button>
              <button
                type="button"
                onClick={() => setShowOneDayPopup(false)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-200 text-[#0A1D4E] text-xs font-black"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline PIN Purchase + Single-Device Verification Modal */}
      <OfflinePinGateModal
        open={showOfflinePinModal}
        onClose={() => setShowOfflinePinModal(false)}
        user={user}
        initialTab={offlineModalTab}
        preselectedPlanId={preselectedOfflinePlan}
        onActivated={(lic) => {
          setOfflineLicense(lic);
          setConnectMode('OFFLINE');
          setShowOneDayPopup(false);
        }}
      />

      {/* Add-On Step 4 Innovation Modals */}
      <VoiceRoomModal
        open={showVoiceRoomModal}
        roomId={activeRoomId}
        roomName={currentRoom.name}
        userName={user.displayName || 'You'}
        user={user}
        onClose={() => setShowVoiceRoomModal(false)}
        onFeedback={setFeedback}
      />

      <CircleVideoRecorderModal
        open={showCircleVideoModal}
        beautySettings={beautySettings}
        onOpenBeautySettings={() => setShowBeautySettingsModal(true)}
        onPolishRecorded={(blob, durationSec) => {
          openPolishStudio('circle', 'video', blob, `circle-${Date.now()}.webm`, durationSec);
        }}
        onClose={() => setShowCircleVideoModal(false)}
        onSendVideo={handleSendCircleVideo}
        onFeedback={setFeedback}
      />

      <BeautySettingsModal
        open={showBeautySettingsModal}
        settings={beautySettings}
        onChange={setBeautySettings}
        onClose={() => setShowBeautySettingsModal(false)}
      />

      <MediaPolishModal
        open={polishTarget.open}
        mediaKind={polishTarget.mediaKind}
        rawBlob={polishTarget.rawBlob}
        rawPreviewUrl={polishTarget.rawPreviewUrl}
        settings={beautySettings}
        onChangeSettings={setBeautySettings}
        onClose={() =>
          setPolishTarget((prev) => {
            if (prev.rawPreviewUrl) URL.revokeObjectURL(prev.rawPreviewUrl);
            return { ...prev, open: false, rawBlob: null, rawPreviewUrl: '' };
          })
        }
        onSend={handleSendPolishedMedia}
        onFeedback={setFeedback}
      />

      <ScheduledMessagesModal
        open={showScheduleModal}
        roomId={activeRoomId}
        roomName={currentRoom.name}
        draftText={messageText}
        items={scheduledMsgs}
        onClose={() => setShowScheduleModal(false)}
        onAdd={(item) => {
          setScheduledMsgs((prev) => {
            const next = [...prev, item];
            void persistUserNexusField('nexusScheduledMessages', next);
            return next;
          });
          setMessageText('');
          setFeedback(`Message scheduled & saved for ${new Date(item.sendAtMs).toLocaleString()}.`);
        }}
        onDelete={(id) =>
          setScheduledMsgs((prev) => {
            const next = prev.filter((x) => x.id !== id);
            void persistUserNexusField('nexusScheduledMessages', next);
            return next;
          })
        }
      />

      <VoiceCloneNoteModal
        open={showVoiceCloneModal}
        defaultText={messageText}
        defaultLang={autoTranslateLang !== 'off' ? autoTranslateLang : 'english'}
        onClose={() => setShowVoiceCloneModal(false)}
        onSendAudioDataUrl={handleSendVoiceClone}
        onFeedback={setFeedback}
      />

      <BusinessAutoReplyModal
        open={showAutoReplyModal}
        settings={autoReplySettings}
        onClose={() => setShowAutoReplyModal(false)}
        onSave={(next) => {
          setAutoReplySettings(next);
          void persistUserNexusField('nexusAutoReplySettings', next);
          setFeedback(next.enabled ? 'Business auto-reply saved & enabled.' : 'Business auto-reply paused.');
        }}
      />

      <QuizAssignmentModal
        open={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        onSendQuiz={async (quiz) => {
          await efadoNexusApi.connect.sendMessage(user, {
            roomId: activeRoomId,
            content: `Quiz: ${quiz.question}`,
            msgType: 'quiz',
            quizData: quiz,
          });
          setFeedback('Quiz posted to chat!');
        }}
        onSendAssignment={async (asgn) => {
          await efadoNexusApi.connect.sendMessage(user, {
            roomId: activeRoomId,
            content: `Assignment: ${asgn.title}`,
            msgType: 'assignment',
            assignmentData: asgn,
          });
          setFeedback('Assignment posted to chat!');
        }}
      />

      <MemberProfileQrModal
        open={showProfileQrModal}
        name={currentRoom.name}
        subtitle={currentRoom.kind}
        roomId={currentRoom.id}
        verified={isVerifiedRoom}
        onClose={() => setShowProfileQrModal(false)}
        onFeedback={setFeedback}
      />

      <StatusViewerModal
        status={viewingStatus}
        onClose={() => setViewingStatus(null)}
        onReact={(emoji) => {
          setFeedback(`Reacted ${emoji} to ${viewingStatus?.ownerName || 'status'}.`);
        }}
        onReplyInChat={async (replyText) => {
          await efadoNexusApi.connect.sendMessage(user, {
            roomId: activeRoomId,
            content: `Replied to ${viewingStatus?.ownerName || 'story'}'s status: ${replyText}`,
            msgType: 'text',
          });
          setActiveTab('CHATS');
          setFeedback('Status reply sent to chat.');
        }}
      />

      {/* Gold Money Receipt Modal */}
      {receiptModalMsg && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-[#0A1D4E]">EFADO Wallet Receipt</h3>
            <p className="text-3xl font-black text-[#0A4D2E] tabular-nums">
              ₦{Number(receiptModalMsg.moneyReceipt?.amount || 0).toLocaleString()}
            </p>
            <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl text-left">
              <p><strong>Type:</strong> {receiptModalMsg.moneyReceipt?.kind}</p>
              {receiptModalMsg.moneyReceipt?.network && <p><strong>Network:</strong> {receiptModalMsg.moneyReceipt.network}</p>}
              <p><strong>Reference:</strong> {receiptModalMsg.moneyReceipt?.ref}</p>
              <p><strong>Sender:</strong> {receiptModalMsg.senderName || 'Member'}</p>
            </div>
            <button
              type="button"
              onClick={() => setReceiptModalMsg(null)}
              className="w-full py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold cursor-pointer"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}

      {/* Pay ₦5,000 for Next Seminar Class Modal */}
      {showPayNextSeminarModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-[#0A4D2E] flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-[#0A1D4E]">Pay ₦5,000 for Next Class</h3>
            <p className="text-xs text-slate-600">
              Continue directly to the official Seminar Payment flow to receive your verified EFADO Class Code and automatic Time Lock schedule.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPayNextSeminarModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPayNextSeminarModal(false);
                  navigate('/hub/education');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#0A4D2E] text-[#FDE047] text-xs font-black cursor-pointer"
              >
                Proceed to Pay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

