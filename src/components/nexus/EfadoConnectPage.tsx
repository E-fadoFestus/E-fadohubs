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
} from 'lucide-react';
import { NexusVoiceRecorder, type RecordedVoiceNote } from './NexusVoiceRecorder';
import { NexusVoicePlayer } from './NexusVoicePlayer';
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
import { auth, db, collection, doc, limit, onSnapshot, query, where } from '../../firebase';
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
const MSG_REACTIONS = ['❤️', '😂', '😮', '😢', '🙏'];
const WALLPAPERS = [
  { id: 'default', label: 'Clean White', bg: 'bg-slate-50/40' },
  { id: 'sky', label: 'Sky Pastel', bg: 'bg-sky-50/70' },
  { id: 'emerald', label: 'Mint Soft', bg: 'bg-emerald-50/70' },
  { id: 'amber', label: 'Warm Cream', bg: 'bg-amber-50/60' },
];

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
        if (snap.exists() && snap.data()?.chatPrefs) {
          setChatPrefs(snap.data()!.chatPrefs);
        }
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

  const currentRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) || rooms[0],
    [rooms, activeRoomId]
  );

  const currentPref = chatPrefs[activeRoomId] || {};
  const isRoomLocked = Boolean(currentPref.lockedPin) && !unlockedRooms[activeRoomId];
  const activeWallpaper = WALLPAPERS.find((w) => w.id === currentPref.wallpaper) || WALLPAPERS[0];

  const sortedRooms = useMemo(() => {
    let list = [...rooms];
    if (chatFilter === 'ARCHIVED') {
      list = list.filter((r) => chatPrefs[r.id]?.archived);
    } else {
      list = list.filter((r) => !chatPrefs[r.id]?.archived);
    }
    list.sort((a, b) => Number(Boolean(chatPrefs[b.id]?.pinned)) - Number(Boolean(chatPrefs[a.id]?.pinned)));
    return list;
  }, [rooms, chatPrefs, chatFilter]);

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

  const handleFileShare = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const url = await efadoNexusApi.upload.uploadMedia(user, file, 'chat');
      const mType = file.type.startsWith('image/')
        ? 'image'
        : file.type.startsWith('video/')
          ? 'video'
          : 'file';
      await efadoNexusApi.connect.sendMessage(user, {
        roomId: activeRoomId,
        content: mType === 'image' ? 'Shared a photo' : mType === 'video' ? 'Shared a video' : `Shared file: ${file.name}`,
        msgType: mType,
        mediaUrl: url,
        fileName: file.name,
        disappearingHours: disappearingHours || undefined,
        viewOnce: mType === 'image' && viewOnceNext,
      });
      setViewOnceNext(false);
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    }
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
    } catch (err: any) {
      setFeedback(err?.message || 'Please allow mic/camera access to start call.');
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
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    setScreenSharing(false);
    await rtcControllerRef.current?.stop();
    rtcControllerRef.current = null;
    await efadoNexusApi.connect.endCallRecord(activeCall.id, 'DONE');
    setActiveCall(null);
  };

  return (
    <div className={`min-h-screen pb-20 flex flex-col transition-colors ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-30 backdrop-blur border-b px-4 sm:px-6 py-3 ${darkMode ? 'bg-slate-900/95 border-emerald-900' : 'bg-white/95 border-emerald-100'}`}>
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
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
              className={`min-h-[44px] px-3.5 py-2 rounded-xl ${NEXUS_BTN_GREEN} text-sm flex items-center gap-2`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Hub</span>
            </button>
            <div>
              <h1 className={`text-lg sm:text-xl ${NEXUS_HEADING_CLASS}`}>EFADO Connect</h1>
              <p className="text-xs text-slate-700 font-semibold">
                Private chats, communities, encrypted calls, money & 24h status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['CHATS', 'COMMUNITIES', 'STATUS', 'CALLS'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-sm border whitespace-nowrap ${
                  activeTab === tab
                    ? `${NEXUS_BTN_GREEN} border-[#1E7A46]`
                    : `bg-emerald-100 text-[#111111] border-emerald-300 font-extrabold tracking-[0.3px] shadow-[0_4px_10px_rgba(0,0,0,0.08)]`
                }`}
              >
                {tab === 'CHATS' ? 'Chats' : tab === 'COMMUNITIES' ? 'Communities & Channels' : tab === 'STATUS' ? '24h Status' : 'Calls'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-black border whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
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
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 flex-1 flex flex-col gap-4">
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
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-44 rounded-2xl bg-slate-900 object-cover" />
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-44 rounded-2xl bg-slate-900 object-cover" />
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
                <button
                  onClick={async () => {
                    try {
                      await efadoNexusApi.connect.createConnectStatus(user, {
                        kind: statusKind,
                        text: statusNote || 'Shared status update',
                        mediaUrl: statusMediaUrl,
                        privacy: statusPrivacy,
                      });
                      setStatusNote('');
                      setStatusMediaUrl('');
                      setFeedback('Your status has been posted for 24 hours.');
                    } catch (err: any) {
                      setFeedback(err?.message || 'Not sent, please try again.');
                    }
                  }}
                  className={`min-h-[44px] px-5 py-2 rounded-xl bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW} text-sm`}
                >
                  Post Status
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {statuses.map((st) => (
                <div
                  key={st.id}
                  onClick={() => efadoNexusApi.connect.markStatusViewed(user, st.statusId || st.id)}
                  className="p-4 rounded-3xl bg-white border border-purple-200 shadow-sm space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#111111]">{st.ownerName}</span>
                    <span className="text-slate-500">{st.kind} · {st.privacy}</span>
                  </div>
                  {st.kind === 'PHOTO' && st.mediaUrl && <img src={st.mediaUrl} alt="Status" className="w-full h-40 rounded-2xl object-cover" />}
                  {st.kind === 'VIDEO' && st.mediaUrl && <video src={st.mediaUrl} controls className="w-full h-40 rounded-2xl bg-slate-900" />}
                  {st.kind === 'VOICE' && st.mediaUrl && <audio src={st.mediaUrl} controls className="w-full" />}
                  <p className="text-sm text-slate-800 font-medium">{st.text}</p>
                  <p className="text-[11px] font-bold text-[#6D28D9]">
                    👁 {Array.isArray(st.viewers) ? st.viewers.length : 1} viewers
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

        {/* CHATS WORKSPACE */}
        {activeTab === 'CHATS' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
            {/* Rooms List */}
            <aside className="lg:col-span-4 space-y-2 p-4 rounded-3xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between gap-2 px-1 mb-1">
                <h2 className={`text-sm ${NEXUS_HEADING_CLASS}`}>Chats & Groups</h2>
                <span className="text-[11px] font-bold text-[#1E7A46]">
                  {connectedEduChat ? `✅ ${connectedEduChat.phoneMasked}` : '☁️ Cloud Synced'}
                </span>
              </div>
              <div className="flex gap-1.5 pb-1">
                {(['ALL', 'ARCHIVED', 'STARRED'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setChatFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] ${chatFilter === f ? NEXUS_BTN_GREEN : NEXUS_BTN_DARK}`}
                  >
                    {f === 'ALL' ? 'All' : f === 'ARCHIVED' ? 'Archived' : 'Starred'}
                  </button>
                ))}
              </div>
              <div className="space-y-2 max-h-[520px] overflow-y-auto">
                {sortedRooms.map((room) => {
                  const selected = room.id === activeRoomId;
                  const pref = chatPrefs[room.id] || {};
                  return (
                    <button
                      key={room.id}
                      onClick={() => setActiveRoomId(room.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                        selected
                          ? 'bg-emerald-50 border-[#1E7A46] shadow-sm'
                          : 'bg-white border-slate-200 hover:bg-emerald-50/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm truncate ${NEXUS_HEADING_CLASS}`}>
                          {pref.pinned ? '📌 ' : ''}{pref.lockedPin ? '🔒 ' : ''}{pref.muted ? '🔕 ' : ''}{room.name}
                        </p>
                        <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-lg ${room.badge}`}>
                          {room.kind.split(' ')[0]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{room.kind}</p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Chat Thread */}
            <section className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col min-h-[560px]">
              {/* Room Header */}
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{currentRoom.name}</h3>
                  <p className="text-xs font-semibold text-[#1E7A46]">
                    {roomMetaDoc?.recordingUser && Date.now() - Number(roomMetaDoc?.recordingAtMs || 0) < 15000
                      ? `🎙 ${roomMetaDoc.recordingUser} is recording a voice note...`
                      : roomMetaDoc?.typingUser && Date.now() - Number(roomMetaDoc?.typingAtMs || 0) < 6000
                        ? `${roomMetaDoc.typingUser} is typing...`
                        : `Online · 🔒 Encrypted${offlineQueue.length > 0 ? ` · ${offlineQueue.length} queued offline` : ''}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="min-h-[36px] w-28 sm:w-36 pl-8 pr-2 py-1 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <select
                    value={autoTranslateLang}
                    onChange={(e) => setAutoTranslateLang(e.target.value as 'off' | NexusLanguageCode)}
                    className="min-h-[36px] px-2 py-1 rounded-xl bg-sky-50 border border-sky-300 text-[#0F4C8C] text-xs font-extrabold"
                    title="Auto-Translate all incoming messages"
                    aria-label="Auto-Translate incoming messages"
                  >
                    <option value="off">🌐 Auto: Off</option>
                    {TRANSLATE_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        🌐 Auto: {l.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={summarizingChat}
                    onClick={() => void handleSummarizeChat()}
                    className="min-h-[36px] px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    title="Summarize this chat with AI"
                  >
                    {summarizingChat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">Summarize</span>
                  </button>
                  <select
                    value={disappearingHours}
                    onChange={(e) => setDisappearingHours(Number(e.target.value))}
                    className="min-h-[36px] px-2 py-1 rounded-xl bg-purple-50 border border-purple-300 text-[#6D28D9] text-xs font-extrabold"
                    title="Disappearing messages timer"
                  >
                    <option value={0}>Disappear: Off</option>
                    <option value={24}>24h</option>
                    <option value={168}>7d</option>
                    <option value={2160}>90d</option>
                  </select>
                  <button
                    onClick={() => efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, pinned: !currentPref.pinned })}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs ${currentPref.pinned ? NEXUS_BTN_GREEN : NEXUS_BTN_DARK}`}
                    title="Pin chat"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, muted: !currentPref.muted })}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs ${currentPref.muted ? NEXUS_BTN_PRIMARY : NEXUS_BTN_DARK}`}
                    title="Mute notifications"
                  >
                    <BellOff className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => efadoNexusApi.connect.updateChatPreference(user, activeRoomId, { ...currentPref, archived: !currentPref.archived })}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs ${currentPref.archived ? NEXUS_BTN_PRIMARY : NEXUS_BTN_DARK}`}
                    title="Archive chat"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowGroupInfoModal(true)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs flex items-center gap-1`}
                    title="Group / Chat Info"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleStartCall('VOICE')}
                    className={`min-h-[36px] px-3 py-1 rounded-xl ${NEXUS_BTN_GREEN} text-xs flex items-center gap-1`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </button>
                  <button
                    onClick={() => handleStartCall('VIDEO')}
                    className={`min-h-[36px] px-3 py-1 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs flex items-center gap-1`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Video</span>
                  </button>
                </div>
              </div>

              {chatSummary && (
                <div className="mx-4 mt-3 p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs space-y-1.5">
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
                <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-3 bg-slate-50">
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
                      className={`px-4 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs`}
                    >
                      Unlock
                    </button>
                  </div>
                </div>
              ) : (
                <div className={`flex-1 p-4 space-y-3 overflow-y-auto max-h-[420px] ${activeWallpaper.bg}`}>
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
                        className={`px-3 py-1 rounded-xl ${NEXUS_BTN_DARK} text-xs`}
                      >
                        {loadingOlder ? 'Loading...' : 'Load older messages'}
                      </button>
                    </div>
                  )}

                  {visibleMessages.length === 0 ? (
                    <div className="text-center py-12 text-sm text-slate-600 font-medium">
                      No messages here yet. Send a friendly hello below!
                    </div>
                  ) : (
                    visibleMessages.map((m) => {
                      const isMine = m.senderId === user.uid || m.userId === user.uid;
                      const isStarred = Array.isArray(m.starredBy) && m.starredBy.includes(user.uid);
                      const viewOnceUsed = m.viewOnce && Array.isArray(m.viewOnceOpenedBy) && m.viewOnceOpenedBy.includes(user.uid);
                      const canEdit = isMine && !m.deletedForEveryone && (!m.createdAtMs || Date.now() - m.createdAtMs <= 15 * 60 * 1000);
                      return (
                        <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                          <div
                            className={`max-w-[85%] p-3.5 rounded-2xl border space-y-1.5 ${
                              isMine
                                ? 'bg-[#1E7A46] text-white border-[#1E7A46]'
                                : 'bg-white text-slate-900 border-slate-200 shadow-sm'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className={`text-xs font-extrabold ${isMine ? 'text-emerald-100' : 'text-[#0F4C8C]'}`}>
                                {m.senderName || m.ownerName || 'Member'}
                                {m.forwardedFrom ? ` · Forwarded` : ''}
                              </span>
                              <span className="text-[10px] opacity-85 flex items-center gap-1">
                                {isStarred && '⭐'}
                                {m.disappearing && '⏱'}
                                {m.edited && 'Edited'}
                              </span>
                            </div>

                            {m.replyTo && (
                              <div className={`p-2 rounded-xl text-xs border-l-4 ${isMine ? 'bg-emerald-800/60 border-white text-emerald-50' : 'bg-slate-100 border-[#0F4C8C] text-slate-700'}`}>
                                <p className="font-bold">{m.replyTo.senderName}</p>
                                <p className="truncate">{m.replyTo.snippet}</p>
                              </div>
                            )}

                            <p className="text-sm whitespace-pre-wrap">{m.content}</p>

                            {translatingIds[m.id] && (
                              <p className={`text-[11px] flex items-center gap-1 opacity-85 ${isMine ? 'text-emerald-100' : 'text-[#0F4C8C]'}`}>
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
                              <div className={`text-xs p-2.5 rounded-xl border ${isMine ? 'bg-emerald-900/70 border-emerald-400/40 text-white' : 'bg-sky-50 border-sky-200 text-[#0F4C8C]'}`}>
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <span className="text-[10px] font-black uppercase tracking-wider opacity-80">
                                    🌐 {msgTranslations[m.id].label} Translation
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

                            {m.msgType === 'money' && m.moneyReceipt && (
                              <div className="p-2.5 rounded-xl bg-white text-[#111111] border border-emerald-300 text-xs space-y-0.5">
                                <p className="font-extrabold text-[#1E7A46]">✅ EFADO Wallet Receipt ({m.moneyReceipt.kind})</p>
                                <p>Amount: ₦{Number(m.moneyReceipt.amount || 0).toLocaleString()}</p>
                                <p>Ref: {m.moneyReceipt.ref}</p>
                              </div>
                            )}

                            {m.msgType === 'market' && m.marketProduct && (
                              <div className="p-2.5 rounded-xl bg-white text-[#111111] border border-amber-300 text-xs space-y-1.5">
                                <p className="font-extrabold">{m.marketProduct.title}</p>
                                <p className="font-extrabold text-[#B45309]">₦{Number(m.marketProduct.price || 0).toLocaleString()}</p>
                                <a
                                  href={`/advert/${m.marketProduct.slug || m.marketProduct.id}`}
                                  className={`inline-block px-3 py-1 rounded-lg ${NEXUS_BTN_GREEN} text-xs`}
                                >
                                  Buy Now
                                </a>
                              </div>
                            )}

                            {m.poll && Array.isArray(m.poll.options) && (
                              <div className="space-y-1 pt-1">
                                {m.poll.options.map((o: any, oi: number) => (
                                  <button
                                    key={oi}
                                    onClick={() => efadoNexusApi.connect.voteChatPoll(user, m.id, m.poll, oi)}
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-white text-[#111111] text-xs font-extrabold flex justify-between"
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

                            {m.msgType === 'image' && m.mediaUrl && (
                              m.viewOnce ? (
                                viewOnceUsed ? (
                                  <p className="text-xs italic opacity-80">👁 View Once photo already opened</p>
                                ) : (
                                  <button
                                    onClick={() => efadoNexusApi.connect.openViewOnce(user, m.id)}
                                    className="px-3 py-1.5 rounded-xl bg-white text-[#111111] text-xs font-extrabold"
                                  >
                                    👁 Tap to View Once Photo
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
                                  isMine ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-[#111111]'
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

                            {/* Reactions Summary */}
                            {m.reactions && Object.keys(m.reactions).length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {Object.entries(m.reactions).map(([emo, list]: any) =>
                                  Array.isArray(list) && list.length > 0 ? (
                                    <span key={emo} className="px-1.5 py-0.5 rounded-full bg-white text-[#111111] text-[10px] font-bold">
                                      {emo} {list.length}
                                    </span>
                                  ) : null
                                )}
                              </div>
                            )}

                            {/* Quick Message Actions */}
                            {!m.deletedForEveryone && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                                {MSG_REACTIONS.map((emo) => (
                                  <button
                                    key={emo}
                                    type="button"
                                    onClick={() => efadoNexusApi.connect.reactMessage(user, m.id, emo, m.reactions || {})}
                                    className="hover:scale-125 transition-transform"
                                  >
                                    {emo}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => setReplyTo({ id: m.id, senderName: m.senderName || 'Member', snippet: String(m.content || '').slice(0, 60) })}
                                  className="px-1.5 py-0.5 rounded bg-black/15 font-bold"
                                  title="Reply"
                                >
                                  <Reply className="w-3 h-3 inline" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => efadoNexusApi.connect.toggleStarMessage(user, m.id, isStarred)}
                                  className="px-1.5 py-0.5 rounded bg-black/15 font-bold"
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
                                  className="px-1.5 py-0.5 rounded bg-black/15 font-bold"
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
                                  <option value="">🌐 Translate</option>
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
                                    title="Listen (Text-to-Voice)"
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
                                {canEdit && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingMsg({ id: m.id, content: m.content, createdAtMs: m.createdAtMs });
                                      setMessageText(m.content);
                                    }}
                                    className="px-1.5 py-0.5 rounded bg-black/15 font-bold"
                                    title="Edit (within 15m)"
                                  >
                                    <Edit3 className="w-3 h-3 inline" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => efadoNexusApi.connect.deleteMessage(user, m.id, isMine ? 'FOR_EVERYONE' : 'FOR_ME')}
                                  className="px-1.5 py-0.5 rounded bg-rose-600/80 text-white font-bold"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3 h-3 inline" />
                                </button>
                              </div>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 mt-1 px-1 flex items-center gap-1">
                            {formatRelativeTime(m.timestamp || m.createdAt)}
                            {isMine && <CheckCheck className="w-3.5 h-3.5 text-[#0F4C8C]" />}
                          </span>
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
                      className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_PRIMARY} text-xs`}
                    >
                      {sr}
                    </button>
                  ))}
                </div>
              )}

              {replyTo && (
                <div className="px-3.5 py-2 bg-sky-50 border-t border-sky-200 flex items-center justify-between text-xs">
                  <span>Replying to <strong>{replyTo.senderName}</strong>: "{replyTo.snippet}"</span>
                  <button onClick={() => setReplyTo(null)}><X className="w-4 h-4" /></button>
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
                      className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_DARK} text-xs`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}

              {showPollCreator && (
                <div className="p-3 bg-purple-50 border-t border-purple-200 space-y-2">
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
                    className={`px-3 py-1.5 rounded-lg bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW} text-xs`}
                  >
                    Send Poll
                  </button>
                </div>
              )}

              {/* Rich Action Strip + Composer */}
              <div className="px-3.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 bg-white">
                <button type="button" onClick={() => setShowStickerBar((s) => !s)} className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_DARK} text-[11px] flex items-center gap-1`}>
                  <Smile className="w-3.5 h-3.5" /> Stickers
                </button>
                <button type="button" onClick={() => setShowPollCreator((s) => !s)} className={`px-2.5 py-1 rounded-lg bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW} text-[11px] flex items-center gap-1`}>
                  <Vote className="w-3.5 h-3.5" /> Poll
                </button>
                <button
                  type="button"
                  onClick={() =>
                    efadoNexusApi.connect.sendMessage(user, {
                      roomId: activeRoomId,
                      content: '📍 Shared Location: Lagos / Abuja, Nigeria (Verified EFADO Pin)',
                      msgType: 'location',
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_PRIMARY} text-[11px] flex items-center gap-1`}
                >
                  <MapPin className="w-3.5 h-3.5" /> Location
                </button>
                <button type="button" onClick={() => setShowMoneyModal(true)} className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_GREEN} text-[11px] flex items-center gap-1`}>
                  <Wallet className="w-3.5 h-3.5" /> ₦ Money / Airtime
                </button>
                <button type="button" onClick={() => setShowMarketModal(true)} className={`px-2.5 py-1 rounded-lg bg-[#B45309] text-white ${NEXUS_BTN_SHADOW} text-[11px] flex items-center gap-1`}>
                  <ShoppingBag className="w-3.5 h-3.5" /> Market Item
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
                  className={`px-2.5 py-1 rounded-lg bg-[#3730A3] text-white ${NEXUS_BTN_SHADOW} text-[11px] flex items-center gap-1`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> {loadingSmartReplies ? '...' : 'AI Reply'}
                </button>
                <label className="text-[11px] font-extrabold text-[#6D28D9] flex items-center gap-1 ml-auto cursor-pointer">
                  <input type="checkbox" checked={viewOnceNext} onChange={(e) => setViewOnceNext(e.target.checked)} />
                  <span>View Once Photo</span>
                </label>
              </div>

              <form
                onSubmit={handleSendText}
                className="p-3.5 flex flex-wrap items-center gap-2 bg-white rounded-b-3xl"
              >
                <label className={`min-h-[44px] px-3 py-2 rounded-xl ${NEXUS_BTN_DARK} flex items-center gap-1.5 text-xs cursor-pointer`}>
                  <Paperclip className="w-4 h-4" />
                  <span className="hidden sm:inline">File</span>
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
                  <span className="text-[11px] font-bold text-[#1E7A46] inline-flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Sending...
                  </span>
                )}

                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => {
                    setMessageText(e.target.value);
                    efadoNexusApi.connect.setTypingState(user, activeRoomId, e.target.value.length > 0).catch(() => {});
                  }}
                  placeholder={editingMsg ? 'Edit your message...' : 'Write a message...'}
                  className="flex-1 min-w-[160px] min-h-[44px] px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900"
                />

                <button
                  type="submit"
                  disabled={isSending}
                  className={`min-h-[44px] px-5 py-2 rounded-xl ${NEXUS_BTN_GREEN} disabled:opacity-50 text-sm flex items-center gap-1.5`}
                >
                  <Send className="w-4 h-4" />
                  <span>{editingMsg ? 'Save Edit' : 'Send'}</span>
                </button>
              </form>
            </section>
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
                      marketProduct: { id: item.id, slug: item.slug, title: item.title, price: item.price },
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
    </div>
  );
};

