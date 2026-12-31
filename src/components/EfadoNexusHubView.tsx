import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  Bookmark,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  CreditCard,
  Film,
  Heart,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  LayoutList,
  Link2,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Play,
  Plus,
  Radio,
  Rocket,
  Search,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  Trophy,
  User as UserIcon,
  Users,
  Video,
  Vote,
  X,
  Zap,
} from 'lucide-react';
import {
  db,
  auth,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from '../firebase';
import { getBackendUrl } from '../config/backend';
import { UserProfile } from '../types';
import { HUB_GUIDES } from '../data/hubGuides';
import { efadoNexusApi } from '../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  NEXUS_INTEGRATIONS,
  NEXUS_TOKENS,
  NexusSubPageId,
  compressNexusImage,
  fileToSafeDataUrl,
  formatRelativeTime,
} from './nexus/nexusTypes';
import { EfadoGistWorldPage } from './nexus/EfadoGistWorldPage';
import { EfadoConnectPage } from './nexus/EfadoConnectPage';
import { NexusErrorBoundary } from './nexus/NexusErrorBoundary';
import { EfadoVibesPage } from './nexus/EfadoVibesPage';
import { EfadoMomentsPage } from './nexus/EfadoMomentsPage';
import { EfadoAssemblyPage } from './nexus/EfadoAssemblyPage';
import { EfadoMindProPage } from './nexus/EfadoMindProPage';
import { DailyGistHeroCard } from './nexus/DailyGistHeroCard';
import { DailyGistYesterdayCard } from './nexus/DailyGistYesterdayCard';
import {
  getDefaultDailyGist,
  getLagosDateKey,
  subscribeDailyGist,
  type DailyGistDoc,
} from '../services/dailyGistService';
import { EfadoAiFloatingButton } from './nexus/EfadoAiFloatingButton';
import { EfadoAiHelpMeWrite } from './nexus/EfadoAiHelpMeWrite';
import { HubPwaInstallButton } from './HubPwaInstallButton';

const LazyEfadoAiChatSheet = React.lazy(() => import('./nexus/EfadoAiChatSheet'));
const LazyEfadoMomentsRow = React.lazy(() =>
  import('./nexus/EfadoMomentsRow').then((m) => ({ default: m.EfadoMomentsRow }))
);
const LazyEfadoEarnCard = React.lazy(() =>
  import('./nexus/EfadoEarnCard').then((m) => ({ default: m.EfadoEarnCard }))
);
const LazyEfadoCoinsModal = React.lazy(() =>
  import('./nexus/EfadoCoinsModal').then((m) => ({ default: m.EfadoCoinsModal }))
);
const LazyEfadoIntentionModal = React.lazy(() =>
  import('./EfadoIntentionModal').then((m) => ({ default: m.EfadoIntentionModal }))
);
import {
  type EfadoGrowthDashboard,
  boostPost,
  fetchGrowthDashboard,
  registerPendingInvite,
} from '../services/efadoGrowthApi';

class SilentEarnErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {}
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
import { applyHubManifestMeta, detectActiveHubPwaId } from '../utils/hubPwaInstall';
import gistWorldLogoImg from '../assets/images/efado_gist_world_logo_1797411089903.jpg';
import connectLogoImg from '../assets/images/efado_connect_logo_1797411090384.jpg';
import vibesLogoImg from '../assets/images/efado_vibes_logo_1797411091311.jpg';
import momentsLogoImg from '../assets/images/efado_moments_logo_1797411093986.jpg';
import assemblyLogoImg from '../assets/images/efado_assembly_logo_1797411094002.jpg';
import mindProLogoImg from '../assets/images/efado_mind_pro_logo_1797411094428.jpg';

export interface EfadoNexusHubViewProps {
  user: UserProfile;
  onClose: () => void;
  onNavigate?: (hub: any, subview?: any, extraProps?: any) => void;
  initialPage?: string;
  initialRoomId?: string;
  initialRoomName?: string;
  initialMessage?: string;
  bargainContext?: any;
  creatorStats?: any;
  onUpdateCreatorStats?: (stats: any) => void;
  onOpenProfile?: () => void;
}

type HubStage = 'DOOR' | 'HUB' | 'SUBPAGE' | 'PANEL';
type NexusPanelId = 'MILESTONES' | 'NOTIFICATIONS' | 'EARN_CARD' | 'TOP_EARNERS' | 'CONNECT_GROUPS';
type FeedFilterTab = 'FOR_YOU' | 'FOLLOWING' | 'TRENDING' | 'MARKETPLACE' | 'LIVE_NOW';

const SUBPAGE_IDS: NexusSubPageId[] = [
  'gist-world',
  'connect',
  'vibes',
  'moments',
  'assembly',
  'mind-pro',
];

function parseInitialSubpage(raw?: string, bargainContext?: any): NexusSubPageId | null {
  if (bargainContext) return 'connect';
  const clean = String(raw || '').toLowerCase().trim();
  if (SUBPAGE_IDS.includes(clean as NexusSubPageId)) {
    return clean as NexusSubPageId;
  }
  return null;
}

export const EfadoNexusHubView: React.FC<EfadoNexusHubViewProps> = ({
  user,
  onClose,
  onNavigate,
  initialPage,
  initialRoomId,
  initialRoomName,
  initialMessage,
  bargainContext,
  creatorStats,
  onOpenProfile,
}) => {
  const detectedSubpage = parseInitialSubpage(initialPage, bargainContext);
  const [stage, setStage] = useState<HubStage>(detectedSubpage ? 'SUBPAGE' : 'DOOR');
  const [returnStage, setReturnStage] = useState<'DOOR' | 'HUB'>('DOOR');
  const [activeSubpage, setActiveSubpage] = useState<NexusSubPageId | null>(detectedSubpage);
  const [activePanel, setActivePanel] = useState<NexusPanelId | null>(null);
  const [showMoreNexus, setShowMoreNexus] = useState(false);
  const [creatorsPanelData, setCreatorsPanelData] = useState<any>(null);
  const [loadingCreatorsPanel, setLoadingCreatorsPanel] = useState(false);
  const [claimingMilestoneId, setClaimingMilestoneId] = useState<string | null>(null);
  const [panelMsg, setPanelMsg] = useState<string | null>(null);
  const [cameFromGistWorld, setCameFromGistWorld] = useState(false);
  const [dailyGist, setDailyGist] = useState<DailyGistDoc>(() =>
    getDefaultDailyGist(getLagosDateKey())
  );

  // Top Bar interactive state (Door & Super Hub)
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);
  const [showGuidePopup, setShowGuidePopup] = useState(false);

  // Real-time Firestore state
  const [posts, setPosts] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [marketListings, setMarketListings] = useState<any[]>([]);
  const [liveRooms, setLiveRooms] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Second Page Feed & Composer
  const [feedTab, setFeedTab] = useState<FeedFilterTab>('FOR_YOU');
  const [composerText, setComposerText] = useState('');
  const [composerMedia, setComposerMedia] = useState<Array<{ type: 'image' | 'video'; url: string }>>([]);
  const [showPollBox, setShowPollBox] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [showEventBox, setShowEventBox] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [feedActionMsg, setFeedActionMsg] = useState<string | null>(null);
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Quick Story composer on Second Page
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storyPhoto, setStoryPhoto] = useState('');
  const [showEfadoAiSheet, setShowEfadoAiSheet] = useState(false);

  // EFADO Growth Engine state (lazy & non-blocking — never breaks Feed)
  const [growthDashboard, setGrowthDashboard] = useState<EfadoGrowthDashboard | null>(null);
  const [showCoinsModal, setShowCoinsModal] = useState(false);
  const [showIntentionModal, setShowIntentionModal] = useState(false);
  const [boostTargetPost, setBoostTargetPost] = useState<any | null>(null);
  const [boostBusy, setBoostBusy] = useState(false);
  const [momentReplyTarget, setMomentReplyTarget] = useState<{
    roomId: string;
    roomName: string;
    message: string;
  } | null>(null);

  // Single Profile Phone Sync + Auto-Connect Groups + Pagination + Translate + Search All
  const [liveUserDoc, setLiveUserDoc] = useState<any>(null);
  const [phoneInput, setPhoneInput] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState<'CONTACTS' | 'WHATSAPP' | 'FACEBOOK' | null>(null);
  const [contactConsentChecked, setContactConsentChecked] = useState(false);
  const [manualContactsText, setManualContactsText] = useState('');
  const [syncedMatches, setSyncedMatches] = useState<any[]>([]);
  const [syncedUninvited, setSyncedUninvited] = useState<any[]>([]);
  const [syncingContacts, setSyncingContacts] = useState(false);
  const [referralCode, setReferralCode] = useState(`EFD${(user?.uid || 'GUEST').slice(0, 6).toUpperCase()}`);
  const [groups, setGroups] = useState<any[]>([]);
  const [selectedInviteGroupId, setSelectedInviteGroupId] = useState('');
  const [postTranslations, setPostTranslations] = useState<Record<string, { lang: string; text: string }>>({});
  const [translatingPostId, setTranslatingPostId] = useState<string | null>(null);
  const [extraPosts, setExtraPosts] = useState<any[]>([]);
  const [feedLastDoc, setFeedLastDoc] = useState<any>(null);
  const [feedHasMore, setFeedHasMore] = useState(true);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);

  // Switch active PWA manifest to Nexus Hub while inside Nexus Hub
  const refreshGrowthDashboard = React.useCallback(async () => {
    if (!user?.uid || user.uid === 'guest-preview') return;
    try {
      const data = await fetchGrowthDashboard({
        uid: user.uid,
        displayName: user.displayName,
        photoURL: user.photoURL,
      });
      setGrowthDashboard(data);
    } catch {
      // Silently hide Earn Card if unavailable — Nexus Feed keeps working fast
    }
  }, [user?.uid, user?.displayName, user?.photoURL]);

  useEffect(() => {
    if (!user?.uid || user.uid === 'guest-preview') return;
    void registerPendingInvite({
      newUserId: user.uid,
      newUserName: user.displayName,
      hasProfilePhoto: Boolean(user.photoURL),
    });
    const timer = window.setTimeout(() => {
      void refreshGrowthDashboard();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [user?.uid, refreshGrowthDashboard]);

  const handleReplyMomentInConnect = (friendUserId: string, friendName: string, snippet: string) => {
    const pair = [user.uid, friendUserId].sort().join('_');
    setMomentReplyTarget({
      roomId: `dm_${pair}`,
      roomName: friendName,
      message: snippet ? `Replying to your Moment: "${snippet.slice(0, 80)}"` : 'Hey! Saw your Moment',
    });
    openDedicatedSubpage('connect');
  };

  const handleBoostPost = async (payWith: 'coins' | 'naira') => {
    if (!boostTargetPost?.id || !user?.uid) return;
    setBoostBusy(true);
    try {
      await boostPost({ postId: boostTargetPost.id, userId: user.uid, payWith });
      setFeedActionMsg(`🚀 Post boosted for 24 hours (${payWith === 'coins' ? '500 Coins' : '₦500 Naira Wallet'})!`);
      setBoostTargetPost(null);
      void refreshGrowthDashboard();
    } catch (err: any) {
      setFeedActionMsg(err?.message || 'Could not boost post.');
    } finally {
      setBoostBusy(false);
    }
  };

  useEffect(() => {
    applyHubManifestMeta('nexus-hub');
    return () => {
      applyHubManifestMeta(detectActiveHubPwaId());
    };
  }, []);

  // Subscribe to real Daily Gist doc (Africa/Lagos date key)
  useEffect(() => {
    const dateKey = getLagosDateKey();
    const unsub = subscribeDailyGist(dateKey, setDailyGist);
    return () => unsub();
  }, []);

  // Sync URL sub-page cleanly with browser Back/Forward
  useEffect(() => {
    const sub = parseInitialSubpage(initialPage, bargainContext);
    if (sub) {
      setActiveSubpage(sub);
      setStage('SUBPAGE');
    }
  }, [initialPage, bargainContext]);

  useEffect(() => {
    const onPopState = () => {
      const p = window.location.pathname.toLowerCase();
      const matched = SUBPAGE_IDS.find((id) => p.endsWith(`/nexus-hub/${id}`));
      if (matched) {
        setActiveSubpage(matched);
        setStage('SUBPAGE');
      } else if (p.includes('/nexus-hub')) {
        setActiveSubpage(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Firestore Live Listeners + Single Profile Identity + Referral Claim
  useEffect(() => {
    const unsubPosts = onSnapshot(query(collection(db, 'social_posts'), limit(20)), (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a: any, b: any) => {
        const ta = a.createdAt?.seconds || (a.createdAtIso ? Date.parse(a.createdAtIso) / 1000 : 0);
        const tb = b.createdAt?.seconds || (b.createdAtIso ? Date.parse(b.createdAtIso) / 1000 : 0);
        return tb - ta;
      });
      setPosts(items);
      setFeedLastDoc(snap.docs[snap.docs.length - 1] || null);
      setFeedHasMore(snap.docs.length >= 20);
    });

    const unsubStories = onSnapshot(query(collection(db, 'nexus_stories'), limit(40)), (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setStories(items);
    });

    const unsubMarket = onSnapshot(
      query(collection(db, 'ad_listings'), where('status', '==', 'active'), limit(30)),
      (snap) => {
        setMarketListings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubLive = onSnapshot(query(collection(db, 'gist_live_rooms'), limit(20)), (snap) => {
      setLiveRooms(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubGroups = onSnapshot(query(collection(db, 'gist_groups'), limit(40)), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setGroups(list);
      if (list.length > 0) setSelectedInviteGroupId((cur) => cur || list[0].id);
    });

    let unsubNotifs: (() => void) | undefined;
    let unsubUser: (() => void) | undefined;
    if (user?.uid && user.uid !== 'guest-preview') {
      unsubNotifs = onSnapshot(
        query(collection(db, 'efado_notifications'), where('userId', '==', user.uid), limit(30)),
        (snap) => {
          setNotifications(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      );
      unsubUser = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        if (snap.exists()) {
          const d = snap.data() || {};
          setLiveUserDoc(d);
          if (d.referralCode) setReferralCode(String(d.referralCode));
        }
      });
      efadoNexusApi.identity.getReferralCode(user).then(setReferralCode).catch(() => {});

      const pendingRef = typeof window !== 'undefined' ? localStorage.getItem('efado_referral_code') : null;
      if (pendingRef && auth.currentUser) {
        auth.currentUser
          .getIdToken()
          .then((token) =>
            fetch(getBackendUrl('/api/nexus/invite-claim'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ referralCode: pendingRef }),
            })
          )
          .then(() => localStorage.removeItem('efado_referral_code'))
          .catch(() => {});
      }
    }

    return () => {
      unsubPosts();
      unsubStories();
      unsubMarket();
      unsubLive();
      unsubGroups();
      unsubNotifs?.();
      unsubUser?.();
    };
  }, [user?.uid]);

  const unreadNotifs = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const openDedicatedSubpage = (id: NexusSubPageId) => {
    if (stage === 'DOOR' || stage === 'HUB') {
      setReturnStage(stage);
    }
    setActiveSubpage(id);
    setStage('SUBPAGE');
    if (typeof window !== 'undefined') {
      const targetUrl = `/hub/nexus-hub/${id}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToSuperHub = () => {
    setActiveSubpage(null);
    setStage(returnStage);
    if (typeof window !== 'undefined' && window.location.pathname !== '/hub/nexus-hub') {
      window.history.pushState({}, '', '/hub/nexus-hub');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDedicatedPanel = (panel: NexusPanelId) => {
    setActivePanel(panel);
    setStage('PANEL');
    setPanelMsg(null);
    if (panel === 'MILESTONES' || panel === 'TOP_EARNERS') {
      setLoadingCreatorsPanel(true);
      efadoNexusApi.gistWorld
        .fetchCreators()
        .then((data) => setCreatorsPanelData(data))
        .catch(() => {})
        .finally(() => setLoadingCreatorsPanel(false));
    }
    if (panel === 'EARN_CARD' || panel === 'TOP_EARNERS') {
      void refreshGrowthDashboard();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMyHub = () => {
    setCameFromGistWorld(false);
    setActivePanel(null);
    setStage('HUB');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBottomNav = (target: 'HOME' | 'GIST' | 'SELL' | 'MY_ADVERTS' | 'PROFILE') => {
    if (target === 'HOME') {
      onClose();
      return;
    }
    if (target === 'GIST') {
      setActivePanel(null);
      openDedicatedSubpage('gist-world');
      return;
    }
    if (target === 'SELL') {
      if (onNavigate) onNavigate('ADVERTISING', 'SELL');
      return;
    }
    if (target === 'MY_ADVERTS') {
      if (onNavigate) onNavigate('ADVERTISING', 'ADVERT');
      return;
    }
    if (target === 'PROFILE') {
      if (onOpenProfile) onOpenProfile();
      else if (onNavigate) onNavigate('dashboard');
    }
  };

  const allPosts = useMemo(() => {
    const seen = new Set<string>();
    const combined: any[] = [];
    for (const p of [...posts, ...extraPosts]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        combined.push(p);
      }
    }
    return combined;
  }, [posts, extraPosts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...allPosts];
    if (feedTab === 'FOLLOWING' && Array.isArray(user.following) && user.following.length > 0) {
      list = list.filter((p) => user.following?.includes(p.authorId || p.userId));
    } else if (feedTab === 'TRENDING') {
      list.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    }
    if (q) {
      list = list.filter(
        (p) =>
          String(p.content || '').toLowerCase().includes(q) ||
          String(p.authorName || p.ownerName || '').toLowerCase().includes(q) ||
          String(p.category || '').toLowerCase().includes(q)
      );
    }
    const nowMs = Date.now();
    list.sort((a, b) => {
      const aBoosted = Boolean(a.boosted && Number(a.boostExpiresAtMs || 0) > nowMs) ? 1 : 0;
      const bBoosted = Boolean(b.boosted && Number(b.boostExpiresAtMs || 0) > nowMs) ? 1 : 0;
      return bBoosted - aBoosted;
    });
    return list;
  }, [allPosts, feedTab, user.following, searchQuery]);

  const unifiedSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { groups: [], listings: [], lives: [] };
    return {
      groups: groups.filter((g) => String(g.name || '').toLowerCase().includes(q)).slice(0, 4),
      listings: marketListings.filter((m) => String(m.title || '').toLowerCase().includes(q)).slice(0, 4),
      lives: liveRooms.filter((l) => String(l.title || l.hostName || '').toLowerCase().includes(q)).slice(0, 4),
    };
  }, [searchQuery, groups, marketListings, liveRooms]);

  const pendingGroupInvites = useMemo(
    () => notifications.filter((n) => n.type === 'GROUP_INVITE' && n.status === 'PENDING'),
    [notifications]
  );

  const trafficTags = useMemo(() => {
    const counts = new Map<string, number>();
    allPosts.forEach((p) => {
      const words = String(p.content || '').match(/#[a-zA-Z0-9_]+/g) || [];
      words.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
    });
    const list = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag]) => tag);
    return list.length > 0 ? list : ['#EFADOCommunity', '#LiveGist', '#NaijaBusiness', '#CampusConnect'];
  }, [allPosts]);

  const userHasPhone = Boolean(liveUserDoc?.phoneNumber || liveUserDoc?.phone || (user as any)?.phone || (user as any)?.phoneNumber);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setComposerError(null);
    setFeedActionMsg(null);
    setIsPublishing(true);
    try {
      const pollPayload =
        showPollBox && pollQuestion.trim() && pollOpt1.trim() && pollOpt2.trim()
          ? {
              question: pollQuestion.trim(),
              options: [
                { label: pollOpt1.trim(), votes: [] },
                { label: pollOpt2.trim(), votes: [] },
              ],
            }
          : undefined;
      const eventPayload =
        showEventBox && eventTitle.trim()
          ? {
              title: eventTitle.trim(),
              date: eventDate.trim() || 'Upcoming',
              location: eventLocation.trim() || 'EFADO Online',
            }
          : undefined;

      await efadoNexusApi.feed.createPost(user, {
        content: composerText,
        media: composerMedia,
        poll: pollPayload,
        event: eventPayload,
      });

      setComposerText('');
      setComposerMedia([]);
      setShowPollBox(false);
      setPollQuestion('');
      setPollOpt1('');
      setPollOpt2('');
      setShowEventBox(false);
      setEventTitle('');
      setEventDate('');
      setEventLocation('');
      setFeedActionMsg('Published live to EFADO Nexus Hub!');
    } catch (err: any) {
      setComposerError(err?.message || 'Not sent, please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  // ============================================================================
  // RENDER DEDICATED FULL PAGE (ANY OF THE 6 APPS)
  // ============================================================================
  if (stage === 'SUBPAGE' && activeSubpage) {
    if (activeSubpage === 'gist-world') {
      return (
        <EfadoGistWorldPage
          user={user}
          onBack={backToSuperHub}
          onHome={onClose}
          onNavigate={onNavigate}
          onOpenProfile={onOpenProfile}
          onReplyMomentInConnect={handleReplyMomentInConnect}
          onOpenShareGistFeed={() => {
            setActiveSubpage(null);
            setActivePanel(null);
            setCameFromGistWorld(true);
            setStage('HUB');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      );
    }
    if (activeSubpage === 'connect') {
      return (
        <div className="min-h-screen flex flex-col bg-[#F6F4FA]">
          <div className="bg-[#4B0082] text-white px-3 py-2 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={backToSuperHub}
                className="min-h-[40px] px-3 rounded-[10px] bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Nexus Hub</span>
              </button>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-[10px] bg-white/15">
              <span className="px-3 py-1 rounded-[8px] bg-[#FFC107] text-[#1E0E33] text-xs font-extrabold whitespace-nowrap">
                My Chats
              </span>
              <button
                type="button"
                onClick={() => openDedicatedSubpage('assembly')}
                className="px-3 py-1 rounded-[8px] text-white hover:bg-white/15 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Group Gist
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <NexusErrorBoundary>
              <EfadoConnectPage
                user={user}
                onBack={() => {
                  setMomentReplyTarget(null);
                  backToSuperHub();
                }}
                bargainContext={bargainContext}
                initialRoomId={momentReplyTarget?.roomId || initialRoomId}
                initialRoomName={momentReplyTarget?.roomName || initialRoomName}
                initialMessage={momentReplyTarget?.message || initialMessage}
              />
            </NexusErrorBoundary>
          </div>
        </div>
      );
    }
    if (activeSubpage === 'vibes') {
      return <EfadoVibesPage user={user} onBack={backToSuperHub} creatorStats={creatorStats} />;
    }
    if (activeSubpage === 'moments') {
      return (
        <div className="min-h-screen flex flex-col bg-[#F6F4FA]">
          <div className="bg-[#4B0082] text-white px-3 py-2 flex items-center justify-between gap-2 shrink-0">
            <span className="text-xs font-extrabold tracking-wide">Moments &amp; Stories</span>
            <button
              type="button"
              onClick={() => {
                setActivePanel(null);
                setReturnStage('DOOR');
                setShowStoryModal(true);
                setStage('DOOR');
              }}
              className="min-h-[36px] px-3 rounded-[10px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Story</span>
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <EfadoMomentsPage user={user} onBack={backToSuperHub} />
          </div>
        </div>
      );
    }
    if (activeSubpage === 'assembly') {
      return <EfadoAssemblyPage user={user} onBack={backToSuperHub} />;
    }
    if (activeSubpage === 'mind-pro') {
      return <EfadoMindProPage user={user} onBack={backToSuperHub} />;
    }
  }

  // ============================================================================
  // SHARED CLEAN WHITE TOP BAR (EFADO Logo, Search, Notifications, Profile)
  // ============================================================================
  const renderTopBar = () => (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E5E7EB] shadow-sm px-4 sm:px-6 py-3">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Main Logo Lockup + Home */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[48px] px-3.5 py-2 rounded-[12px] ${NEXUS_BTN_DARK} text-[15px] flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer`}
            title="Back to EFADO Home"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStage('DOOR');
              setActiveSubpage(null);
            }}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
          >
            <img
              src="/efado_nexus_hub_192.png"
              alt="EFADO Nexus Hub"
              className="w-11 h-11 rounded-full object-cover shadow-[0_4px_12px_rgba(0,0,0,0.22)] ring-2 ring-[#4F46E5]/60 shrink-0"
            />
            <div className="min-w-0">
              <span className="text-[17px] sm:text-[20px] font-extrabold text-[#111111] block leading-tight truncate">
                EFADO Nexus Hub
              </span>
              <span className="text-[13px] text-[#444444] font-semibold block leading-tight truncate">
                Chat, Gist and Connect
              </span>
            </div>
          </button>
        </div>

        {/* Right: Coins Balance, Install Nexus Hub, Search, Notifications, Profile */}
        <div className="flex items-center gap-2">
          {user?.uid && user.uid !== 'guest-preview' && (
            <button
              type="button"
              onClick={() => setShowCoinsModal(true)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow cursor-pointer whitespace-nowrap"
              title="Open EFADO Coins Wallet"
            >
              <Coins className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                {Number(growthDashboard?.coins?.availableCoins || 0).toLocaleString()}
              </span>
              <span className="hidden md:inline">
                Coins = ₦{Number(growthDashboard?.coins?.availableCoins || 0).toLocaleString()}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowIntentionModal(true)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow cursor-pointer whitespace-nowrap"
            title="Open EFADO Life Companion & Intention Engine"
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">My Goals</span>
          </button>
          <HubPwaInstallButton hubId="nexus-hub" compact />
          <button
            onClick={() => setShowSearchBar((s) => !s)}
            className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl ${NEXUS_BTN_PRIMARY} text-sm flex items-center justify-center gap-1.5`}
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            onClick={() => setShowNotificationsDrawer((s) => !s)}
            className={`relative min-h-[48px] min-w-[48px] px-3 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white ${NEXUS_BTN_SHADOW} text-[15px] font-bold flex items-center justify-center gap-1.5 cursor-pointer`}
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Notifications</span>
            {unreadNotifs > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[13px] font-extrabold">
                {unreadNotifs}
              </span>
            )}
          </button>

          <button
            onClick={() => handleBottomNav('PROFILE')}
            className={`min-h-[44px] px-3 py-2 rounded-xl ${NEXUS_BTN_GREEN} text-sm flex items-center gap-2`}
            aria-label="Profile"
          >
            <UserIcon className="w-4 h-4" />
            <span className="hidden sm:inline max-w-[110px] truncate">
              {user.displayName?.split(' ')[0] || 'Profile'}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Unified Search All Input */}
      {showSearchBar && (
        <div className="max-w-6xl mx-auto mt-3 space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (stage === 'DOOR' && e.target.value.trim().length > 1) {
                    setStage('HUB');
                  }
                }}
                placeholder="Search All: posts, people, chats, groups, marketplace, live rooms..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0F4C8C]"
              />
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setShowSearchBar(false);
              }}
              className={`min-h-[44px] px-4 rounded-xl ${NEXUS_BTN_DARK} text-sm`}
            >
              Close
            </button>
          </div>
          {searchQuery.trim().length > 0 && (
            <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 flex flex-wrap gap-2 items-center text-xs">
              <span className="font-extrabold text-[#111111]">Quick Matches:</span>
              {unifiedSearchResults.groups.map((g) => (
                <button
                  key={g.id}
                  onClick={() => openDedicatedSubpage('gist-world')}
                  className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_GREEN} text-xs`}
                >
                  Group: {g.name}
                </button>
              ))}
              {unifiedSearchResults.listings.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setFeedTab('MARKETPLACE')}
                  className={`px-2.5 py-1 rounded-lg bg-[#B45309] text-white ${NEXUS_BTN_SHADOW} text-xs`}
                >
                  Market: {l.title}
                </button>
              ))}
              {unifiedSearchResults.lives.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setFeedTab('LIVE_NOW')}
                  className={`px-2.5 py-1 rounded-lg bg-[#BE123C] text-white ${NEXUS_BTN_SHADOW} text-xs`}
                >
                  Live: {r.title || r.hostName}
                </button>
              ))}
              <button
                onClick={() => openDedicatedSubpage('connect')}
                className={`px-2.5 py-1 rounded-lg ${NEXUS_BTN_PRIMARY} text-xs`}
              >
                Search "{searchQuery}" in Chats
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 1: High-Contrast Notifications & Alerts Popup */}
      {showNotificationsDrawer && (
        <div className="max-w-4xl mx-auto mt-3 p-4 sm:p-5 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-2xl space-y-3 text-[#222222]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#4F46E5]" />
              <h3 className="text-[18px] font-bold text-[#111111]">Notifications &amp; Alerts</h3>
              {unreadNotifs > 0 && (
                <span className={`px-2.5 py-0.5 rounded-md text-[13px] ${NEXUS_TOKENS.pinBadge}`}>
                  {unreadNotifs} New
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadNotifs > 0 && (
                <button
                  type="button"
                  onClick={() => efadoNexusApi.notifications.markAllAsRead(notifications.filter((n) => !n.isRead).map((n) => n.id))}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-[10px] text-[14px] ${NEXUS_BTN_PRIMARY} cursor-pointer`}
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowNotificationsDrawer(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[10px] bg-[#111111] text-[#FFFFFF] cursor-pointer"
                aria-label="Close notifications"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {notifications.length === 0 ? (
            <div className={`p-4 rounded-[12px] text-[15px] ${NEXUS_TOKENS.alerts.info}`}>
              You are all caught up! New messages, replies, friend requests, and pinned alerts appear here clearly.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {notifications.slice(0, 12).map((n) => {
                const kind = String(n.severity || n.level || n.type || '').toUpperCase();
                const badgeClass = kind.includes('ERROR') || kind.includes('FAIL')
                  ? NEXUS_TOKENS.alerts.error
                  : kind.includes('WARN')
                    ? NEXUS_TOKENS.alerts.warning
                    : kind.includes('SUCCESS') || kind.includes('APPROVED')
                      ? NEXUS_TOKENS.alerts.success
                      : kind.includes('PIN')
                        ? NEXUS_TOKENS.pinBadge
                        : NEXUS_TOKENS.alerts.info;
                const badgeLabel = kind.includes('ERROR') || kind.includes('FAIL')
                  ? 'Alert'
                  : kind.includes('WARN')
                    ? 'Notice'
                    : kind.includes('SUCCESS') || kind.includes('APPROVED')
                      ? 'Success'
                      : kind.includes('PIN')
                        ? 'Pinned'
                        : kind.includes('GROUP_INVITE')
                          ? 'Invite'
                          : 'Info';
                return (
                  <div
                    key={n.id}
                    onClick={() => efadoNexusApi.notifications.markAsRead(n.id)}
                    className={`p-3.5 rounded-[12px] cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      n.isRead ? NEXUS_TOKENS.readCard : NEXUS_TOKENS.unreadCard
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[13px] ${badgeClass}`}>
                          {badgeLabel}
                        </span>
                        {n.title && (
                          <p className="text-[16px] font-bold text-[#111111] leading-snug">{n.title}</p>
                        )}
                      </div>
                      <p className="text-[15px] font-medium text-[#222222] leading-snug">
                        {n.body || n.message || n.title}
                      </p>
                      <p className="text-[13px] font-medium text-[#444444]">
                        {formatRelativeTime(n.createdAt || n.createdAtIso)}
                      </p>
                    </div>
                    {n.type === 'GROUP_INVITE' && n.status === 'PENDING' && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, true);
                            setFeedActionMsg(`Joined ${n.groupName}!`);
                          }}
                          className={`min-h-[44px] px-4 py-2 rounded-[10px] text-[15px] ${NEXUS_BTN_GREEN} cursor-pointer`}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, false);
                          }}
                          className={`min-h-[44px] px-4 py-2 rounded-[10px] text-[15px] ${NEXUS_BTN_DARK} cursor-pointer`}
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </header>
  );

  // ============================================================================
  // SHARED BOTTOM NAV (Home, Gist, Sell, My Adverts, Profile)
  // ============================================================================
  const renderBottomNav = () => (
    <nav
      aria-label="Nexus Hub navigation"
      className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(75,0,130,0.08)] px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-4xl mx-auto grid grid-cols-5 gap-1">
        {[
          { key: 'HOME' as const, label: 'Home', icon: Home, active: false },
          { key: 'GIST' as const, label: 'Gist', icon: MessageSquare, active: true },
          { key: 'SELL' as const, label: 'Sell', icon: ShoppingBag, active: false },
          { key: 'MY_ADVERTS' as const, label: 'My Adverts', icon: LayoutList, active: false },
          { key: 'PROFILE' as const, label: 'Profile', icon: UserIcon, active: false },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleBottomNav(item.key)}
              className={`min-h-[52px] py-1 px-1 rounded-[12px] flex flex-col items-center justify-center gap-0.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#4B0082]/10 text-[#4B0082]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate max-w-full leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );

  // ============================================================================
  // FIRST PAGE — DOOR PAGE (EFADO Purple & White, 3 Full-Width Buttons + 2x3 Hub Integrations)
  // ============================================================================
  if (stage === 'DOOR') {
    const moreItems: Array<{
      id: string;
      label: string;
      subtitle: string;
      icon: React.FC<{ className?: string }>;
      badge?: number;
      onClick: () => void;
    }> = [
      {
        id: 'moments',
        label: 'Moments',
        subtitle: 'Stories and 24-hour highlights',
        icon: ImageIcon,
        onClick: () => openDedicatedSubpage('moments'),
      },
      {
        id: 'assembly',
        label: 'Assembly',
        subtitle: 'Communities, polls and announcements',
        icon: Megaphone,
        onClick: () => openDedicatedSubpage('assembly'),
      },
      {
        id: 'mind-pro',
        label: 'Mind Pro',
        subtitle: 'AI assistant, support and mind tools',
        icon: Brain,
        onClick: () => openDedicatedSubpage('mind-pro'),
      },
      {
        id: 'milestones',
        label: 'Milestones',
        subtitle: 'Claimable rewards and progress',
        icon: Award,
        onClick: () => openDedicatedPanel('MILESTONES'),
      },
      {
        id: 'notifications',
        label: 'Notifications',
        subtitle: 'Alerts, replies and group invites',
        icon: Bell,
        badge: unreadNotifs > 0 ? unreadNotifs : undefined,
        onClick: () => openDedicatedPanel('NOTIFICATIONS'),
      },
      {
        id: 'earn-card',
        label: 'Earn Card',
        subtitle: 'Daily tasks and streaks',
        icon: CreditCard,
        onClick: () => openDedicatedPanel('EARN_CARD'),
      },
      {
        id: 'top-earners',
        label: 'Top Earners',
        subtitle: 'Weekly and global leaderboard',
        icon: Trophy,
        onClick: () => openDedicatedPanel('TOP_EARNERS'),
      },
      {
        id: 'connect-groups',
        label: 'Connect Groups',
        subtitle: 'Sync contacts, WhatsApp and Facebook',
        icon: Link2,
        onClick: () => openDedicatedPanel('CONNECT_GROUPS'),
      },
      {
        id: 'intention',
        label: 'EFADO Intention',
        subtitle: 'Speak your goal in English or Pidgin',
        icon: Compass,
        onClick: () => setShowIntentionModal(true),
      },
      {
        id: 'guide',
        label: 'Nexus Guide',
        subtitle: 'How Nexus Hub works',
        icon: Bookmark,
        onClick: () => setShowGuidePopup(true),
      },
    ];

    const firstName =
      String(user?.displayName || 'Friend')
        .trim()
        .split(/\s+/)[0] || 'Friend';
    const hourNow = new Date().getHours();
    const greetingPrefix =
      hourNow < 12 ? 'Good morning' : hourNow < 17 ? 'Good afternoon' : 'Good evening';
    const realPts = Number(growthDashboard?.coins?.availableCoins || 0);
    const isRealUser = Boolean(user?.uid && user.uid !== 'guest-preview');

    return (
      <div className="nexus-root min-h-screen bg-[#F6F4FA] text-[#1E0E33] pb-24 flex flex-col">
        {/* SCREEN 1: Deep Purple #4B0082 Header + Greeting Band (Matches Image 1) */}
        <header className="bg-gradient-to-b from-[#34005A] via-[#4B0082] to-[#5B1396] text-white px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6 rounded-b-[24px] shadow-[0_8px_24px_rgba(75,0,130,0.28)]">
          <div className="max-w-3xl mx-auto space-y-3.5">
            {/* Top Brand Row */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to EFADO Home"
                className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-[12px] bg-[#FFC107]/15 border border-[#FFC107]/60 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src="/efado_nexus_hub_192.png"
                    alt="EFADO"
                    className="w-8 h-8 rounded-[8px] object-cover"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-base sm:text-lg font-black tracking-tight text-white">
                    EFADO
                  </span>
                  <span className="block text-[10px] font-extrabold tracking-[0.14em] text-[#FFC107] uppercase">
                    Nexus Hub
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openDedicatedPanel('NOTIFICATIONS')}
                  aria-label="Notifications"
                  className="relative w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotifs > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFC107] text-[#1E0E33] text-[10px] font-black flex items-center justify-center tabular-nums">
                      {unreadNotifs}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenProfile) onOpenProfile();
                    else if (onNavigate) onNavigate('dashboard');
                  }}
                  aria-label="Open Profile"
                  className="w-10 h-10 rounded-full ring-2 ring-[#FFC107] overflow-hidden bg-white/20 text-white font-black text-sm flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={firstName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{firstName.charAt(0).toUpperCase()}</span>
                  )}
                </button>
              </div>
            </div>

            {/* Greeting + Real Points Chip */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                  {greetingPrefix}, {firstName}
                </h1>
                <p className="text-xs text-purple-100 font-medium mt-0.5">
                  Welcome back to the Hub
                </p>
              </div>
              {isRealUser && (
                <button
                  type="button"
                  onClick={() => setShowCoinsModal(true)}
                  aria-label="EFADO Points and Coins"
                  className="min-h-[38px] px-3 rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] text-xs font-black inline-flex items-center gap-1 shadow-sm shrink-0 cursor-pointer tabular-nums"
                >
                  <Zap className="w-3.5 h-3.5 fill-[#1E0E33]" />
                  <span>{realPts.toLocaleString()} pts</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Clean Landing Content */}
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 -mt-3 pb-8 space-y-4">
          {/* 1. Top Gold-Bordered Card: Today's Big Question (Real Firestore Data) */}
          <DailyGistHeroCard
            variant="preview"
            question={dailyGist.question}
            optionALabel={dailyGist.optionALabel}
            optionBLabel={dailyGist.optionBLabel}
            imageAUrl={dailyGist.imageAUrl}
            imageBUrl={dailyGist.imageBUrl}
            votesA={dailyGist.votesA}
            votesB={dailyGist.votesB}
            onJoin={() => openDedicatedSubpage('gist-world')}
          />

          {/* 1b. Phase 4A: Yesterday's Answer (approved answer only) */}
          <DailyGistYesterdayCard
            user={user}
            compact
            onOpenGistWorld={() => openDedicatedSubpage('gist-world')}
          />

          {/* 2. Three Door Cards Row (Matches Image 1) */}
          <section aria-label="Core Nexus Doors" className="grid grid-cols-3 gap-2.5">
            {/* EFADO GIST */}
            <button
              type="button"
              onClick={() => openDedicatedSubpage('gist-world')}
              className="rounded-[16px] bg-white border border-purple-100 hover:border-[#FFC107] shadow-[0_6px_18px_rgba(75,0,130,0.08)] p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between gap-2 active:scale-[0.98] transition cursor-pointer"
            >
              <div className="space-y-1.5 flex flex-col items-center">
                <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#4B0082] to-[#7C3AED] text-white flex items-center justify-center shadow-sm">
                  <MessageSquare className="w-6 h-6" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FFC107] text-[#1E0E33] text-[10px] font-black flex items-center justify-center shadow">
                    ?
                  </span>
                </div>
                <h2 className="text-[11px] sm:text-xs font-black text-[#1E0E33] leading-tight">
                  EFADO GIST
                </h2>
                <p className="text-[10px] text-slate-600 font-medium leading-tight">
                  Daily Question, Vote and Win
                </p>
              </div>
              <span className="w-full py-1.5 px-1.5 rounded-full bg-[#FFE082] text-[#2E0052] text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 whitespace-nowrap">
                Vote Now <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </button>

            {/* EFADO CONNECT */}
            <button
              type="button"
              onClick={() => openDedicatedSubpage('connect')}
              className="rounded-[16px] bg-white border border-purple-100 hover:border-emerald-400 shadow-[0_6px_18px_rgba(75,0,130,0.08)] p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between gap-2 active:scale-[0.98] transition cursor-pointer"
            >
              <div className="space-y-1.5 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00B894] to-[#009975] text-white flex items-center justify-center shadow-sm">
                  <Users className="w-6 h-6" />
                </div>
                <h2 className="text-[11px] sm:text-xs font-black text-[#1E0E33] leading-tight">
                  EFADO CONNECT
                </h2>
                <p className="text-[10px] text-slate-600 font-medium leading-tight">
                  Chats, Groups and Calls
                </p>
              </div>
              <span className="w-full py-1.5 px-1.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 whitespace-nowrap">
                Enter <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </button>

            {/* REELS */}
            <button
              type="button"
              onClick={() => openDedicatedSubpage('vibes')}
              className="rounded-[16px] bg-white border border-purple-100 hover:border-rose-400 shadow-[0_6px_18px_rgba(75,0,130,0.08)] p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between gap-2 active:scale-[0.98] transition cursor-pointer"
            >
              <div className="space-y-1.5 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF477E] to-[#E11D48] text-white flex items-center justify-center shadow-sm">
                  <Play className="w-6 h-6 fill-white ml-0.5" />
                </div>
                <h2 className="text-[11px] sm:text-xs font-black text-[#1E0E33] leading-tight">
                  REELS
                </h2>
                <p className="text-[10px] text-slate-600 font-medium leading-tight">
                  Short Videos
                </p>
              </div>
              <span className="w-full py-1.5 px-1.5 rounded-full bg-[#FFE4E6] text-[#9F1239] text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 whitespace-nowrap">
                Watch <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </button>
          </section>

          {/* 3. More in Nexus Hub Dropdown */}
          <section
            aria-label="More in Nexus Hub"
            className="rounded-[16px] bg-white border border-slate-200 shadow-[0_6px_18px_rgba(75,0,130,0.06)] overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={showMoreNexus}
              onClick={() => setShowMoreNexus((v) => !v)}
              className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F4FA] transition cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-[10px] bg-[#4B0082]/10 text-[#4B0082] flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-5 h-5" />
                </span>
                <p className="text-sm sm:text-base font-extrabold text-[#1E0E33] truncate">
                  More in Nexus Hub
                </p>
              </div>
              <span className="w-8 h-8 rounded-full text-[#4B0082] flex items-center justify-center shrink-0">
                {showMoreNexus ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </span>
            </button>

            {showMoreNexus && (
              <div className="border-t border-slate-100 divide-y divide-slate-100">
                {moreItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onClick}
                      className="w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left hover:bg-[#F6F4FA] transition cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-[12px] bg-[#4B0082]/10 text-[#4B0082] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#1E0E33] leading-tight">{item.label}</p>
                        <p className="text-xs text-slate-600 leading-tight mt-0.5">{item.subtitle}</p>
                      </div>
                      {item.badge !== undefined && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FFC107] text-[#1E0E33] text-xs font-extrabold tabular-nums">
                          {item.badge}
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </main>

        {/* Preserved Quick Add Story Modal (used from Moments wrapper) */}
        {showStoryModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md p-6 rounded-[16px] bg-white border border-slate-200 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#1E0E33]">Share a Story</h3>
                <button
                  type="button"
                  onClick={() => setShowStoryModal(false)}
                  className="p-1 text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={storyCaption}
                onChange={(e) => setStoryCaption(e.target.value)}
                placeholder="Write your story update..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-[12px] bg-slate-50 border border-slate-200 text-sm"
              />
              <label className="min-h-[44px] px-4 py-2 rounded-[12px] bg-[#F6F4FA] border border-[#4B0082]/25 text-[#4B0082] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer">
                <ImageIcon className="w-4 h-4" />
                <span>{storyPhoto ? 'Photo Selected' : 'Add Photo (Optional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setStoryPhoto(await compressNexusImage(f));
                  }}
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await efadoNexusApi.stories.createStory(user, {
                      caption: storyCaption,
                      mediaUrl: storyPhoto,
                    });
                    setStoryCaption('');
                    setStoryPhoto('');
                    setShowStoryModal(false);
                    setFeedActionMsg('Story shared!');
                  } catch (err: any) {
                    setFeedActionMsg(err?.message || 'Not sent, please try again.');
                  }
                }}
                className="w-full min-h-[48px] rounded-[12px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-extrabold text-sm cursor-pointer"
              >
                Publish Story
              </button>
            </div>
          </div>
        )}

        {showCoinsModal && (
          <React.Suspense fallback={null}>
            <LazyEfadoCoinsModal
              open={showCoinsModal}
              onClose={() => setShowCoinsModal(false)}
              user={user}
              coins={growthDashboard?.coins || null}
              history={growthDashboard?.history || []}
              inviteStats={
                growthDashboard?.inviteStats || {
                  totalInvites: 0,
                  pendingInvites: 0,
                  completedInvites: 0,
                }
              }
            />
          </React.Suspense>
        )}

        {showIntentionModal && (
          <React.Suspense fallback={null}>
            <LazyEfadoIntentionModal
              userDisplayName={user.displayName}
              onClose={() => setShowIntentionModal(false)}
              onOpenHubStep={(hubTarget, deepLink) => {
                if (hubTarget === 'CONNECT_CHAT') {
                  openDedicatedSubpage('connect');
                } else if (hubTarget === 'MOMENTS') {
                  openDedicatedSubpage('moments');
                } else if (hubTarget === 'SPONSORED_TASKS' || hubTarget === 'EARN_CARD') {
                  openDedicatedPanel('EARN_CARD');
                } else if (hubTarget === 'NEXUS_FEED') {
                  setStage('HUB');
                  setActiveSubpage(null);
                } else {
                  window.dispatchEvent(
                    new CustomEvent('efado:intention-deep-link', { detail: { hubTarget, deepLink } })
                  );
                }
              }}
            />
          </React.Suspense>
        )}

        {showGuidePopup && HUB_GUIDES.nexus && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowGuidePopup(false)}
            role="dialog"
            aria-modal="true"
            aria-label="EFADO Nexus Hub Guide"
          >
            <div
              className="w-full max-w-lg max-h-[85vh] overflow-y-auto p-5 rounded-[16px] bg-white shadow-2xl space-y-4 text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <h3 className="text-lg font-extrabold text-[#4B0082]">{HUB_GUIDES.nexus.title}</h3>
                <button
                  type="button"
                  onClick={() => setShowGuidePopup(false)}
                  className="w-9 h-9 rounded-[10px] bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
                  aria-label="Close guide"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm leading-relaxed">
                <strong className="text-[#1E0E33]">What is this?</strong> {HUB_GUIDES.nexus.whatIsThis}
              </p>
              <ol className="space-y-2">
                {HUB_GUIDES.nexus.steps.map((step, i) => (
                  <li key={i} className="p-3 rounded-[12px] bg-[#F6F4FA] text-sm">
                    <strong className="text-[#4B0082]">Step {i + 1}:</strong> {step}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => setShowGuidePopup(false)}
                className="w-full min-h-[48px] rounded-[12px] bg-[#4B0082] text-white font-bold text-sm cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}

        {renderBottomNav()}
      </div>
    );
  }

  // ============================================================================
  // DEDICATED CLEAN PANEL PAGES (Milestones, Notifications, Earn Card, Top Earners, Connect Groups)
  // ============================================================================
  if (stage === 'PANEL' && activePanel) {
    const panelTitleMap: Record<NexusPanelId, string> = {
      MILESTONES: 'Milestones',
      NOTIFICATIONS: 'Notifications',
      EARN_CARD: 'Earn Card',
      TOP_EARNERS: 'Top Earners',
      CONNECT_GROUPS: 'Connect Groups',
    };
    const isSignedIn = Boolean(user?.uid && user.uid !== 'guest-preview');
    const claimableMilestones: any[] = Array.isArray(creatorsPanelData?.tasks)
      ? creatorsPanelData.tasks
      : [];
    const claimedIds: string[] = Array.isArray(creatorsPanelData?.myStats?.claimedMilestones)
      ? creatorsPanelData.myStats.claimedMilestones
      : [];
    const weeklyLeaderboard: any[] = Array.isArray(growthDashboard?.leaderboard)
      ? growthDashboard.leaderboard
      : [];
    const globalCreators: any[] = Array.isArray(creatorsPanelData?.leaderboard)
      ? creatorsPanelData.leaderboard
      : [];

    return (
      <div className="nexus-root min-h-screen bg-[#F6F4FA] text-[#1E0E33] pb-24 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#4B0082] text-white px-4 py-3 shadow-md pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActivePanel(null);
                setStage('DOOR');
              }}
              aria-label="Back to Nexus Hub"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <h1 className="text-lg font-extrabold tracking-tight truncate">
              {panelTitleMap[activePanel]}
            </h1>
          </div>
        </header>

        <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 space-y-4">
          {panelMsg && (
            <div className="p-3.5 rounded-[12px] bg-[#FFF8E1] border border-[#FFC107] text-[#1E0E33] text-sm font-bold flex items-center justify-between gap-2">
              <span>{panelMsg}</span>
              <button type="button" onClick={() => setPanelMsg(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activePanel === 'NOTIFICATIONS' && (
            <section className="rounded-[16px] bg-white shadow-sm border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#1E0E33]">
                  Alerts &amp; Invites ({unreadNotifs} unread)
                </h2>
                {unreadNotifs > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      efadoNexusApi.notifications.markAllAsRead(
                        notifications.filter((n) => !n.isRead).map((n) => n.id)
                      )
                    }
                    className="min-h-[38px] px-3 rounded-[10px] bg-[#4B0082] text-white text-xs font-bold cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-600 py-4 text-center">
                  You are all caught up. New replies, alerts and group invites appear here.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => efadoNexusApi.notifications.markAsRead(n.id)}
                      className={`p-3.5 rounded-[12px] border cursor-pointer space-y-2 ${
                        n.isRead ? 'bg-slate-50 border-slate-200' : 'bg-[#FFFDF2] border-[#FFC107]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {n.title && <p className="text-sm font-bold text-[#1E0E33]">{n.title}</p>}
                          <p className="text-sm text-slate-700">{n.body || n.message || n.title}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {formatRelativeTime(n.createdAt || n.createdAtIso)}
                          </p>
                        </div>
                      </div>
                      {n.type === 'GROUP_INVITE' && n.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, true);
                              setPanelMsg(`Joined ${n.groupName}!`);
                            }}
                            className="min-h-[40px] px-4 rounded-[10px] bg-[#4B0082] text-white text-xs font-bold cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, false);
                            }}
                            className="min-h-[40px] px-4 rounded-[10px] bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activePanel === 'EARN_CARD' && (
            <section className="space-y-4">
              {!isSignedIn ? (
                <div className="rounded-[16px] bg-white border border-slate-200 shadow-sm p-6 text-center space-y-2">
                  <CreditCard className="w-8 h-8 text-[#4B0082] mx-auto" />
                  <h2 className="text-base font-extrabold text-[#1E0E33]">Sign in to view your Earn Card</h2>
                  <p className="text-sm text-slate-600">
                    Daily tasks, streaks and EFADO Coins save directly to your account.
                  </p>
                </div>
              ) : growthDashboard ? (
                <SilentEarnErrorBoundary>
                  <React.Suspense fallback={<div className="p-6 text-center text-sm text-slate-500">Loading Earn Card...</div>}>
                    <LazyEfadoEarnCard
                      user={user}
                      dashboard={growthDashboard}
                      onRefresh={() => void refreshGrowthDashboard()}
                      onOpenCoinsWallet={() => setShowCoinsModal(true)}
                    />
                  </React.Suspense>
                </SilentEarnErrorBoundary>
              ) : (
                <div className="rounded-[16px] bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
                  Loading your daily Earn Card...
                </div>
              )}
            </section>
          )}

          {activePanel === 'MILESTONES' && (
            <section className="rounded-[16px] bg-white border border-slate-200 shadow-sm p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#1E0E33]">Claimable Milestones</h2>
                <button
                  type="button"
                  onClick={() => openDedicatedSubpage('gist-world')}
                  className="text-xs font-bold text-[#4B0082] hover:underline cursor-pointer"
                >
                  Open Creators &amp; Rewards
                </button>
              </div>
              {loadingCreatorsPanel ? (
                <p className="text-sm text-slate-500 py-4 text-center">Loading milestones...</p>
              ) : claimableMilestones.length === 0 ? (
                <p className="text-sm text-slate-600 py-4 text-center">
                  Complete daily tasks and posts in Gist World to unlock milestone rewards.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {claimableMilestones.map((task: any) => {
                    const isClaimed = claimedIds.includes(task.rewardId);
                    return (
                      <div
                        key={task.rewardId}
                        className="p-3.5 rounded-[12px] bg-[#F6F4FA] border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1E0E33]">{task.label || task.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5">{task.description}</p>
                          <p className="text-xs font-bold text-[#8A6100] mt-1 tabular-nums">
                            +{Number(task.coins || 0).toLocaleString()} Coins
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isClaimed || claimingMilestoneId === task.rewardId}
                          onClick={async () => {
                            setClaimingMilestoneId(task.rewardId);
                            try {
                              const res = await efadoNexusApi.gistWorld.claimReward(user, task.rewardId);
                              setPanelMsg(res?.message || 'Milestone reward credited!');
                              const updated = await efadoNexusApi.gistWorld.fetchCreators();
                              setCreatorsPanelData(updated);
                            } catch (err: any) {
                              setPanelMsg(err?.message || 'Complete the milestone requirement first.');
                            } finally {
                              setClaimingMilestoneId(null);
                            }
                          }}
                          className={`min-h-[40px] px-4 rounded-[10px] text-xs font-extrabold shrink-0 cursor-pointer disabled:opacity-60 ${
                            isClaimed ? 'bg-slate-200 text-slate-600' : 'bg-[#FFC107] text-[#1E0E33]'
                          }`}
                        >
                          {isClaimed ? 'Claimed' : claimingMilestoneId === task.rewardId ? 'Saving...' : 'Claim'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activePanel === 'TOP_EARNERS' && (
            <div className="space-y-4">
              <section className="rounded-[16px] bg-white border border-slate-200 shadow-sm p-4 space-y-3">
                <h2 className="text-base font-extrabold text-[#1E0E33] flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#FFC107]" />
                  <span>Top Earners This Week</span>
                </h2>
                {weeklyLeaderboard.length === 0 ? (
                  <p className="text-sm text-slate-600 py-3 text-center">
                    No weekly earners recorded yet. Complete your Earn Card tasks to appear first.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {weeklyLeaderboard.slice(0, 10).map((entry: any, idx: number) => (
                      <div key={entry.userId || idx} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 tabular-nums ${
                              idx === 0
                                ? 'bg-[#FFC107] text-[#1E0E33]'
                                : idx === 1
                                  ? 'bg-slate-300 text-slate-900'
                                  : idx === 2
                                    ? 'bg-amber-700 text-white'
                                    : 'bg-[#F6F4FA] text-[#4B0082]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-sm font-bold text-[#1E0E33] truncate">
                            {entry.name || entry.displayName || 'EFADO Member'}
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-[#4B0082] tabular-nums shrink-0">
                          {Number(entry.coins || entry.points || 0).toLocaleString()} Coins
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-[16px] bg-white border border-slate-200 shadow-sm p-4 space-y-3">
                <h2 className="text-base font-extrabold text-[#1E0E33]">Global Creators Board</h2>
                {loadingCreatorsPanel ? (
                  <p className="text-sm text-slate-500 py-3 text-center">Loading creators...</p>
                ) : globalCreators.length === 0 ? (
                  <p className="text-sm text-slate-600 py-3 text-center">
                    No creator rankings available yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {globalCreators.slice(0, 10).map((creator: any, idx: number) => (
                      <div key={creator.uid || idx} className="py-2.5 flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#1E0E33] truncate">
                          {idx + 1}. {creator.name || creator.displayName || 'EFADO Creator'}
                        </span>
                        <span className="text-xs font-bold text-[#8A6100] tabular-nums shrink-0">
                          {Number(creator.points || creator.coinsEarned || 0).toLocaleString()} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activePanel === 'CONNECT_GROUPS' && (
            <section className="rounded-[16px] bg-white border border-slate-200 shadow-sm p-5 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#1E0E33]">Auto-Connect Your Groups</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Bring your friends and WhatsApp or Facebook groups onto EFADO safely with your permission.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActivePanel(null);
                    setStage('HUB');
                    setShowConnectModal('CONTACTS');
                  }}
                  className="min-h-[48px] px-4 py-2.5 rounded-[12px] bg-[#4B0082] hover:bg-[#3A0066] text-white text-sm font-bold cursor-pointer"
                >
                  Sync My Contacts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePanel(null);
                    setStage('HUB');
                    setShowConnectModal('WHATSAPP');
                  }}
                  className="min-h-[48px] px-4 py-2.5 rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] text-sm font-extrabold cursor-pointer"
                >
                  WhatsApp Groups
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePanel(null);
                    setStage('HUB');
                    setShowConnectModal('FACEBOOK');
                  }}
                  className="min-h-[48px] px-4 py-2.5 rounded-[12px] bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
                >
                  Facebook Groups
                </button>
              </div>
            </section>
          )}
        </main>

        {renderBottomNav()}
      </div>
    );
  }

  // ============================================================================
  // SECOND PAGE — SUPER HUB PAGE (Stage 3: Clean 1-Column Top-to-Bottom)
  // ============================================================================
  const hubLogoMap: Record<NexusSubPageId, { logo: string; cardBg: string; border: string; accent: string }> = {
    'gist-world': { logo: gistWorldLogoImg, cardBg: 'bg-white', border: 'border-[#C8DAFF]', accent: 'text-[#0F4C8C]' },
    connect: { logo: connectLogoImg, cardBg: 'bg-white', border: 'border-[#A7F3D0]', accent: 'text-[#14532D]' },
    vibes: { logo: vibesLogoImg, cardBg: 'bg-white', border: 'border-[#FBCFE8]', accent: 'text-[#9F1239]' },
    moments: { logo: momentsLogoImg, cardBg: 'bg-white', border: 'border-[#DDD6FE]', accent: 'text-[#4F46E5]' },
    assembly: { logo: assemblyLogoImg, cardBg: 'bg-white', border: 'border-[#FDE68A]', accent: 'text-[#92400E]' },
    'mind-pro': { logo: mindProLogoImg, cardBg: 'bg-white', border: 'border-[#BFDBFE]', accent: 'text-[#1E40AF]' },
  };
  const nexusGuide = HUB_GUIDES.nexus;

  return (
    <div className="nexus-root min-h-screen bg-[#F8F9FB] text-[#222222] pb-28">
      {renderTopBar()}

      {/* Top Share Gist Feed Header Bar (removes duplicate Hub Integrations grid) */}
      <div className="bg-[#4B0082] text-white px-4 py-3 shadow-sm">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (cameFromGistWorld) {
                  setCameFromGistWorld(false);
                  openDedicatedSubpage('gist-world');
                } else {
                  setStage('DOOR');
                }
              }}
              className="min-h-[40px] px-3 rounded-[10px] bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{cameFromGistWorld ? 'Back to Gist World' : 'Back to Nexus Hub'}</span>
            </button>
            <span className="text-sm sm:text-base font-extrabold truncate">Share Gist Feed</span>
          </div>
          <button
            type="button"
            onClick={() => setStage('DOOR')}
            className="min-h-[38px] px-3 rounded-[10px] bg-[#FFC107] text-[#1E0E33] text-xs font-extrabold cursor-pointer whitespace-nowrap"
          >
            Nexus Hub
          </button>
        </div>
      </div>

      {/* Single-Column Hub Body (Top to Bottom — No Cluster) */}
      <main className="max-w-4xl mx-auto px-4 py-5 space-y-5">
        {/* 1. Auto-Connect Full-Width Box (3 buttons in row) */}
        <section className="p-4 sm:p-5 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-md space-y-3">
          <div>
            <h2 className="nexus-card-title text-[19px] sm:text-[20px] font-bold text-[#111111]">
              Auto-Connect Your Groups
            </h2>
            <p className="nexus-body-text text-[15px] text-[#222222] font-medium mt-1">
              Bring your friends and WhatsApp or Facebook groups onto EFADO safely with your permission.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setShowConnectModal('CONTACTS')}
              className={`min-h-[48px] px-4 py-2.5 rounded-[12px] text-[16px] ${NEXUS_BTN_PRIMARY} cursor-pointer`}
            >
              Sync My Contacts
            </button>
            <button
              type="button"
              onClick={() => setShowConnectModal('WHATSAPP')}
              className={`min-h-[48px] px-4 py-2.5 rounded-[12px] text-[16px] ${NEXUS_BTN_GREEN} cursor-pointer`}
            >
              Connect WhatsApp Groups
            </button>
            <button
              type="button"
              onClick={() => setShowConnectModal('FACEBOOK')}
              className={`min-h-[48px] px-4 py-2.5 rounded-[12px] text-[16px] ${NEXUS_BTN_DARK} cursor-pointer`}
            >
              Connect Facebook Groups
            </button>
          </div>

          {user?.uid && user.uid !== 'guest-preview' && !userHasPhone && (
            <div className="p-3.5 rounded-[12px] bg-[#F8F9FB] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center gap-2.5">
              <span className="text-[14px] font-bold text-[#111111]">
                Link your WhatsApp / Phone Number:
              </span>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="e.g. 08031234567"
                className="flex-1 min-h-[48px] px-3.5 py-2 rounded-[10px] bg-white border border-[#D1D5DB] text-[15px] font-semibold text-[#111111]"
              />
              <button
                type="button"
                disabled={savingPhone}
                onClick={async () => {
                  setSavingPhone(true);
                  try {
                    await efadoNexusApi.identity.savePhoneNumber(user, phoneInput);
                    setPhoneInput('');
                    setFeedActionMsg('WhatsApp / Phone Number linked to your EFADO profile!');
                  } catch (err: any) {
                    setFeedActionMsg(err?.message || 'Could not save phone number.');
                  } finally {
                    setSavingPhone(false);
                  }
                }}
                className={`min-h-[48px] px-5 py-2 rounded-[12px] text-[16px] ${NEXUS_BTN_GREEN} cursor-pointer`}
              >
                {savingPhone ? 'Saving...' : 'Save Number'}
              </button>
            </div>
          )}

          {pendingGroupInvites.length > 0 && (
            <div className="p-3.5 rounded-[12px] bg-[#E6F9EC] border border-[#86EFAC] space-y-2">
              <p className="text-[15px] font-bold text-[#14532D]">
                Pending Group Invites ({pendingGroupInvites.length})
              </p>
              {pendingGroupInvites.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-[10px] border border-[#E5E7EB]">
                  <span className="text-[15px] font-semibold text-[#111111]">
                    {inv.fromName || 'A friend'} invited you to join <strong>{inv.groupName}</strong>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await efadoNexusApi.contacts.respondGroupInvite(user, inv.id, inv.groupId, true);
                        setFeedActionMsg(`Joined ${inv.groupName}!`);
                      }}
                      className={`min-h-[44px] px-4 py-1.5 rounded-[10px] text-[15px] ${NEXUS_BTN_GREEN} cursor-pointer`}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await efadoNexusApi.contacts.respondGroupInvite(user, inv.id, inv.groupId, false);
                      }}
                      className={`min-h-[44px] px-4 py-1.5 rounded-[10px] text-[15px] ${NEXUS_BTN_DARK} cursor-pointer`}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Traffic (1 clean line) + Compact [Show Guide] popup button */}
        <section className="p-3.5 sm:p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[14px]">
            {trafficTags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearchQuery(tag);
                  setShowSearchBar(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] text-[#4F46E5] font-bold hover:bg-[#E0E7FF] cursor-pointer"
              >
                {tag}
              </button>
            ))}
            <span className="font-bold text-[#14532D] whitespace-nowrap">
              {groups.length} Groups - {liveRooms.filter((l) => l.status === 'live' || l.status === 'LIVE').length || 0} Live Now
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowGuidePopup(true)}
            className="min-h-[48px] px-4 py-2 rounded-[12px] bg-[#4F46E5] hover:bg-[#4338CA] text-[#FFFFFF] text-[15px] font-bold shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Show Guide
          </button>
        </section>

        {/* Duplicate 2x3 Hub Integrations grid moved to Screen 1 More in Nexus Hub dropdown */}

        {/* 4. Below 6 Cards: Tabs -> Stories -> Share Gist -> Feed Posts (Full Width) */}
        <section className="space-y-5 pt-2">
          {/* Top Tabs: For You, Following, Trending, Marketplace, Live Now */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'FOR_YOU' as const, label: 'For You' },
              { id: 'FOLLOWING' as const, label: 'Following' },
              { id: 'TRENDING' as const, label: 'Trending' },
              { id: 'MARKETPLACE' as const, label: 'Marketplace' },
              { id: 'LIVE_NOW' as const, label: 'Live Now' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFeedTab(t.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-sm whitespace-nowrap border transition-colors ${
                  feedTab === t.id
                    ? `${NEXUS_BTN_PRIMARY} border-[#0F4C8C]`
                    : `bg-sky-100 text-[#111111] border-sky-300 font-extrabold tracking-[0.3px] shadow-[0_4px_10px_rgba(0,0,0,0.08)] hover:bg-sky-200`
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* EFADO Intention — Clearly visible at top of Nexus Feed */}
          <button
            type="button"
            onClick={() => setShowIntentionModal(true)}
            className="w-full text-left rounded-2xl bg-gradient-to-r from-indigo-700 via-violet-700 to-emerald-600 hover:from-indigo-600 hover:via-violet-600 hover:to-emerald-500 text-white px-4 py-3.5 shadow-lg border border-indigo-400/40 transition-all flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-amber-200" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black leading-snug">
                  ✨ EFADO Intention - Speak Your Goal, EFADO Will Do The Rest
                </p>
                <p className="text-[11px] sm:text-xs text-indigo-100 font-medium">
                  Type or speak in English or Pidgin
                </p>
              </div>
            </div>
            <span className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs whitespace-nowrap">
              Open
            </span>
          </button>

          {/* EFADO Moments (24h, viewers, reply to Connect) + Daily Earn Card (lazy & resilient) */}
          <SilentEarnErrorBoundary>
            <React.Suspense fallback={null}>
              <LazyEfadoMomentsRow
                user={user}
                onReplyInConnect={handleReplyMomentInConnect}
                onMomentPosted={() => void refreshGrowthDashboard()}
              />
            </React.Suspense>
          </SilentEarnErrorBoundary>

          {growthDashboard && (
            <SilentEarnErrorBoundary>
              <React.Suspense fallback={null}>
                <LazyEfadoEarnCard
                  user={user}
                  dashboard={growthDashboard}
                  onRefresh={() => void refreshGrowthDashboard()}
                  onOpenCoinsWallet={() => setShowCoinsModal(true)}
                />
              </React.Suspense>
            </SilentEarnErrorBoundary>
          )}

          {/* Stories Row */}
          <div className="p-4 rounded-3xl bg-purple-50 border border-purple-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className={`text-sm ${NEXUS_HEADING_CLASS}`}>Stories</h3>
              <button
                onClick={() => setShowStoryModal(true)}
                className={`min-h-[36px] px-3 py-1 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white ${NEXUS_BTN_SHADOW} text-xs flex items-center gap-1`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Story</span>
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1">
              {stories.map((st) => (
                <div
                  key={st.id}
                  onClick={() => openDedicatedSubpage('moments')}
                  className="w-32 shrink-0 p-2.5 rounded-2xl bg-white border border-purple-200 cursor-pointer space-y-1.5"
                >
                  {st.mediaUrl ? (
                    <img src={st.mediaUrl} alt={st.caption} className="w-full h-20 rounded-xl object-cover" />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-purple-100 p-2 flex items-center justify-center text-center text-xs font-medium text-purple-900">
                      {String(st.caption || '').slice(0, 48)}
                    </div>
                  )}
                  <p className="text-xs font-bold text-slate-900 truncate">{st.ownerName || st.authorName}</p>
                </div>
              ))}
              {stories.length === 0 && (
                <p className="text-sm text-slate-600 py-2">
                  No stories yet today. Tap "Add Story" to share a quick update!
                </p>
              )}
            </div>
          </div>

          {feedActionMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between">
              <span>{feedActionMsg}</span>
              <button onClick={() => setFeedActionMsg(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Publish Gist Box (Photo, Video, Poll, Event, Publish) */}
          <form onSubmit={handlePublish} className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Share Gist</h3>
            <textarea
              rows={3}
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder={`What is happening today, ${user.displayName?.split(' ')[0] || 'friend'}?`}
              className="w-full p-3.5 rounded-2xl bg-white border border-sky-200 text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
            <EfadoAiHelpMeWrite
              userId={user.uid || 'guest-preview'}
              draftText={composerText}
              onUseSuggestion={(polished) => setComposerText(polished)}
            />

            {composerMedia.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {composerMedia.map((m, idx) =>
                  m.type === 'video' ? (
                    <video key={idx} src={m.url} controls className="h-32 rounded-xl" />
                  ) : (
                    <img key={idx} src={m.url} alt="Upload preview" className="h-32 rounded-xl object-cover" />
                  )
                )}
              </div>
            )}

            {showPollBox && (
              <div className="p-3.5 rounded-2xl bg-white border border-sky-200 space-y-2">
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Poll question..."
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pollOpt1}
                    onChange={(e) => setPollOpt1(e.target.value)}
                    placeholder="Option 1"
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={pollOpt2}
                    onChange={(e) => setPollOpt2(e.target.value)}
                    placeholder="Option 2"
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>
            )}

            {showEventBox && (
              <div className="p-3.5 rounded-2xl bg-white border border-sky-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="Event title"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="When (e.g. Friday 5pm)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Where (City or Online)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            )}

            {composerError && <p className="text-sm font-medium text-rose-600">{composerError}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 text-sm font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-sky-100">
                  <ImageIcon className="w-4 h-4 text-sky-600" />
                  <span>Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressNexusImage(f);
                      setComposerMedia((prev) => [...prev, { type: 'image', url }]);
                    }}
                  />
                </label>

                <label className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 text-sm font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-sky-100">
                  <Video className="w-4 h-4 text-rose-600" />
                  <span>Video</span>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const url = await fileToSafeDataUrl(f, 2000 * 1024);
                        setComposerMedia((prev) => [...prev, { type: 'video', url }]);
                      } catch (err: any) {
                        setComposerError(err?.message || 'Could not load video.');
                      }
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowPollBox((v) => !v)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 text-sm font-semibold flex items-center gap-1.5 hover:bg-sky-100"
                >
                  <Vote className="w-4 h-4 text-purple-600" />
                  <span>Poll</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowEventBox((v) => !v)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 text-sm font-semibold flex items-center gap-1.5 hover:bg-sky-100"
                >
                  <Calendar className="w-4 h-4 text-amber-600" />
                  <span>Event</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isPublishing}
                className={`min-h-[44px] px-6 py-2.5 rounded-xl ${NEXUS_BTN_PRIMARY} disabled:opacity-50 text-sm flex items-center gap-2`}
              >
                <Send className="w-4 h-4" />
                <span>{isPublishing ? 'Publishing...' : 'Publish'}</span>
              </button>
            </div>
          </form>

          {/* Feed Body based on selected top tab */}
          {feedTab === 'MARKETPLACE' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {marketListings.map((item) => (
                <div key={item.id} className="p-4 rounded-3xl bg-amber-50/70 border border-amber-200 space-y-2">
                  {item.photos?.[0] && (
                    <img src={item.photos[0]} alt={item.title} className="w-full h-40 rounded-2xl object-cover" />
                  )}
                  <h4 className={`text-base ${NEXUS_HEADING_CLASS}`}>{item.title}</h4>
                  <p className="text-sm font-extrabold text-[#B45309]">₦{Number(item.price || 0).toLocaleString()}</p>
                  <div className="flex gap-2">
                    <a
                      href={`/advert/${item.slug || item.id}`}
                      className={`min-h-[42px] flex-1 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white ${NEXUS_BTN_SHADOW} text-sm flex items-center justify-center`}
                    >
                      Open Listing
                    </a>
                    <button
                      onClick={() => openDedicatedSubpage('connect')}
                      className={`min-h-[42px] px-3 rounded-xl ${NEXUS_BTN_GREEN} text-xs`}
                    >
                      Chat Seller
                    </button>
                  </div>
                </div>
              ))}
              {marketListings.length === 0 && (
                <div className="col-span-full p-6 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                  No active listings right now. Tap Sell below to post yours!
                </div>
              )}
            </div>
          ) : feedTab === 'LIVE_NOW' ? (
            <div className="space-y-3">
              <div className="p-5 rounded-3xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className={`text-base ${NEXUS_HEADING_CLASS}`}>Live Rooms Now</h4>
                  <p className="text-sm text-slate-700">Start a live stream or audio room anytime.</p>
                </div>
                <button
                  onClick={() => openDedicatedSubpage('vibes')}
                  className={`min-h-[44px] px-4 py-2 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] text-white ${NEXUS_BTN_SHADOW} text-sm`}
                >
                  Open Live Vibes
                </button>
              </div>
              {liveRooms.map((room) => (
                <div key={room.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{room.title || 'Live Room'}</p>
                    <p className="text-xs text-slate-500">Host: {room.hostName || room.ownerName}</p>
                  </div>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">
                    {room.status || 'live'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const likesArr = Array.isArray(post.likes) ? post.likes : [];
                const liked = likesArr.includes(user.uid);
                const commentsArr = Array.isArray(post.comments) ? post.comments : [];

                return (
                  <article key={post.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0">
                          {String(post.authorName || post.ownerName || 'E').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm sm:text-base font-bold text-slate-900">
                              {post.authorName || post.ownerName || 'EFADO Member'}
                            </h4>
                            {Boolean(post.boosted && Number(post.boostExpiresAtMs || 0) > Date.now()) && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black uppercase">
                                <Rocket className="w-3 h-3" />
                                Boosted
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">{formatRelativeTime(post.createdAt)}</p>
                        </div>
                      </div>
                      {(post.authorId === user.uid || post.ownerId === user.uid || post.userId === user.uid) &&
                        !Boolean(post.boosted && Number(post.boostExpiresAtMs || 0) > Date.now()) && (
                          <button
                            type="button"
                            onClick={() => setBoostTargetPost(post)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black transition cursor-pointer"
                          >
                            <Rocket className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">🚀 Boost this post - ₦500 / 24 hours</span>
                            <span className="sm:hidden">Boost ₦500</span>
                          </button>
                        )}
                    </div>

                    <p className="text-sm sm:text-base text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {post.content}
                    </p>

                    {post.event && (
                      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                        <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>{post.event.title}</p>
                        <p className="text-xs text-amber-900 font-semibold">{post.event.date} · {post.event.location}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {(['YES', 'MAYBE', 'NO'] as const).map((rsvp) => {
                            const selected = post.event?.rsvps?.[user.uid] === rsvp;
                            const count = Object.values(post.event?.rsvps || {}).filter((v) => v === rsvp).length;
                            return (
                              <button
                                key={rsvp}
                                onClick={() => efadoNexusApi.feed.rsvpEvent(user, post.id, post.event, rsvp).catch((e) => setFeedActionMsg(e.message))}
                                className={`px-2.5 py-1 rounded-lg text-xs ${
                                  selected ? NEXUS_BTN_GREEN : 'bg-white border border-amber-300 text-[#111111] font-extrabold'
                                }`}
                              >
                                {rsvp === 'YES' ? 'Going' : rsvp === 'MAYBE' ? 'Maybe' : 'Can\'t Go'} ({count})
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* EFADO Translate inline result */}
                    {postTranslations[post.id] && (
                      <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-sm text-[#111111]">
                        <span className="text-xs font-extrabold text-[#0F4C8C] uppercase block">
                          Translated ({postTranslations[post.id].lang}):
                        </span>
                        {postTranslations[post.id].text}
                      </div>
                    )}

                    {Array.isArray(post.media) &&
                      post.media.map((m: any, idx: number) =>
                        m.type === 'video' ? (
                          <video key={idx} src={m.url} controls className="w-full max-h-80 rounded-2xl bg-slate-100" />
                        ) : (
                          <img key={idx} src={m.url} alt="Post attachment" className="w-full max-h-96 rounded-2xl object-cover" />
                        )
                      )}

                    {post.poll && Array.isArray(post.poll.options) && (
                      <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
                        <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>{post.poll.question}</p>
                        {post.poll.options.map((opt: any, idx: number) => {
                          const votes = Array.isArray(opt.votes) ? opt.votes : [];
                          const voted = votes.includes(user.uid);
                          return (
                            <button
                              key={idx}
                              onClick={() =>
                                efadoNexusApi.feed
                                  .votePoll(user, post.id, post.poll, idx)
                                  .catch((e) => setFeedActionMsg(e.message))
                              }
                              className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${
                                voted ? `bg-[#6D28D9] text-white border-[#6D28D9] ${NEXUS_BTN_SHADOW}` : 'bg-white text-[#111111] font-extrabold border-purple-200'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span>{votes.length} votes</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Like, Comment, Share, Translate */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() =>
                          efadoNexusApi.feed
                            .toggleLikePost(user, post.id, liked)
                            .catch((e) => setFeedActionMsg(e.message))
                        }
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 border ${
                          liked
                            ? `bg-[#BE123C] text-white border-[#BE123C] ${NEXUS_BTN_SHADOW}`
                            : 'bg-slate-100 text-[#111111] border-slate-300 font-extrabold tracking-[0.3px] shadow-[0_4px_10px_rgba(0,0,0,0.08)]'
                        }`}
                      >
                        <Heart className="w-4 h-4" />
                        <span>Like ({likesArr.length})</span>
                      </button>

                      <button
                        onClick={() =>
                          setOpenCommentsId((cur) => (cur === post.id ? null : post.id))
                        }
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-300 text-[#111111] text-xs font-extrabold tracking-[0.3px] shadow-[0_4px_10px_rgba(0,0,0,0.08)] flex items-center gap-1.5 hover:bg-slate-200"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Comment ({commentsArr.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await efadoNexusApi.feed.sharePost(post.id);
                          const url = `${window.location.origin}/hub/nexus-hub/gist-world`;
                          try {
                            await navigator.clipboard?.writeText(`${String(post.content || '').slice(0, 120)} — ${url}`);
                            setFeedActionMsg('Post link copied to share!');
                          } catch {}
                        }}
                        className="min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[#111111] text-[#FFFFFF] text-[14px] font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Copy ({Number(post.shares || 0)})</span>
                      </button>

                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`${String(post.content || '').slice(0, 160)} — ${window.location.origin}/hub/nexus-hub/gist-world`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[#1E7A46] hover:bg-[#155E35] text-[#FFFFFF] text-[14px] font-bold inline-flex items-center gap-1.5"
                      >
                        <span>WhatsApp</span>
                      </a>

                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}/hub/nexus-hub/gist-world`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[#0F4C8C] hover:bg-[#0B396A] text-[#FFFFFF] text-[14px] font-bold inline-flex items-center gap-1.5"
                      >
                        <span>Facebook</span>
                      </a>

                      <select
                        aria-label="Translate post"
                        disabled={translatingPostId === post.id}
                        value=""
                        onChange={async (e) => {
                          const lang = e.target.value as any;
                          if (!lang) return;
                          setTranslatingPostId(post.id);
                          try {
                            const translated = await efadoNexusApi.extra.translateText(String(post.content || ''), lang);
                            setPostTranslations((prev) => ({ ...prev, [post.id]: { lang, text: translated } }));
                          } catch (err: any) {
                            setFeedActionMsg(err?.message || 'Could not translate post.');
                          } finally {
                            setTranslatingPostId(null);
                          }
                        }}
                        className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-sky-100 border border-sky-300 text-[#0F4C8C] text-xs font-extrabold"
                      >
                        <option value="">{translatingPostId === post.id ? 'Translating...' : 'Translate'}</option>
                        <option value="english">English</option>
                        <option value="pidgin">Pidgin</option>
                        <option value="yoruba">Yoruba</option>
                        <option value="igbo">Igbo</option>
                        <option value="hausa">Hausa</option>
                        <option value="french">French</option>
                      </select>
                    </div>

                    {openCommentsId === post.id && (
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                        {commentsArr.map((c: any, ci: number) => (
                          <div key={c.id || ci} className="p-2.5 rounded-xl bg-white border border-slate-200">
                            <p className="text-xs font-extrabold text-[#111111]">{c.authorName || c.user}</p>
                            <p className="text-sm text-slate-700">{c.text}</p>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((p) => ({ ...p, [post.id]: e.target.value }))
                            }
                            placeholder="Write a comment..."
                            className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm"
                          />
                          <button
                            onClick={async () => {
                              try {
                                await efadoNexusApi.feed.addComment(user, post.id, commentInputs[post.id] || '');
                                setCommentInputs((p) => ({ ...p, [post.id]: '' }));
                              } catch (err: any) {
                                setFeedActionMsg(err?.message || 'Not sent, please try again.');
                              }
                            }}
                            className={`min-h-[40px] px-4 py-1.5 rounded-xl ${NEXUS_BTN_PRIMARY} text-xs`}
                          >
                            Send
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              {filteredPosts.length === 0 && (
                <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
                  No posts yet. Write something friendly above and tap Publish!
                </div>
              )}

              {feedHasMore && filteredPosts.length > 0 && (
                <div className="text-center pt-2">
                  <button
                    disabled={loadingMorePosts}
                    onClick={async () => {
                      setLoadingMorePosts(true);
                      try {
                        const page = await efadoNexusApi.feed.fetchPostsPage(feedLastDoc, 20);
                        setExtraPosts((prev) => [...prev, ...page.items]);
                        setFeedLastDoc(page.lastDoc);
                        setFeedHasMore(page.hasMore);
                      } catch {}
                      setLoadingMorePosts(false);
                    }}
                    className={`min-h-[44px] px-6 py-2 rounded-xl ${NEXUS_BTN_PRIMARY} text-sm`}
                  >
                    {loadingMorePosts ? 'Loading...' : 'Load More Posts'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Quick Add Story Modal (clean white pastel dialog) */}
      {showStoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-purple-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Share a Story</h3>
              <button onClick={() => setShowStoryModal(false)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={storyCaption}
              onChange={(e) => setStoryCaption(e.target.value)}
              placeholder="Write your story update..."
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <label className="min-h-[44px] px-4 py-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
              <ImageIcon className="w-4 h-4" />
              <span>{storyPhoto ? 'Photo Selected' : 'Add Photo (Optional)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setStoryPhoto(await compressNexusImage(f));
                }}
              />
            </label>
            <button
              onClick={async () => {
                try {
                  await efadoNexusApi.stories.createStory(user, {
                    caption: storyCaption,
                    mediaUrl: storyPhoto,
                  });
                  setStoryCaption('');
                  setStoryPhoto('');
                  setShowStoryModal(false);
                  setFeedActionMsg('Story shared!');
                } catch (err: any) {
                  setFeedActionMsg(err?.message || 'Not sent, please try again.');
                }
              }}
              className={`w-full min-h-[46px] rounded-xl bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW} text-sm`}
            >
              Publish Story
            </button>
          </div>
        </div>
      )}

      {/* Auto-Connect Contacts / WhatsApp / Facebook Groups Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-white border border-sky-200 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className={`text-lg ${NEXUS_HEADING_CLASS}`}>
                {showConnectModal === 'CONTACTS'
                  ? 'Sync My Contacts (With Permission)'
                  : showConnectModal === 'WHATSAPP'
                    ? 'Connect WhatsApp Groups'
                    : 'Connect Facebook Groups'}
              </h3>
              <button onClick={() => setShowConnectModal(null)} className="p-1 text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {showConnectModal === 'CONTACTS' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-700 font-medium">
                  Your contacts stay strictly private in your account. We match phone numbers to show who is already on EFADO.
                </p>
                <label className="flex items-start gap-2 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={contactConsentChecked}
                    onChange={(e) => setContactConsentChecked(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>I give permission to sync selected contacts privately to find friends on EFADO.</span>
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={!contactConsentChecked || syncingContacts}
                    onClick={async () => {
                      setSyncingContacts(true);
                      try {
                        const picker = (navigator as any).contacts;
                        if (picker && typeof picker.select === 'function') {
                          const picked = await picker.select(['name', 'tel'], { multiple: true });
                          const formatted = (picked || [])
                            .filter((c: any) => Array.isArray(c.tel) && c.tel[0])
                            .map((c: any) => ({ name: c.name?.[0] || 'Friend', phone: c.tel[0] }));
                          const res = await efadoNexusApi.contacts.syncContacts(user, formatted);
                          setSyncedMatches(res.matched);
                          setSyncedUninvited(res.uninvited);
                          setFeedActionMsg(`Synced ${res.matched.length + res.uninvited.length} contacts!`);
                        } else {
                          setFeedActionMsg('Device Contact Picker is not available in this browser — paste names/numbers below or import a .vcf file.');
                        }
                      } catch (err: any) {
                        setFeedActionMsg(err?.message || 'Contact sync cancelled.');
                      } finally {
                        setSyncingContacts(false);
                      }
                    }}
                    className={`min-h-[42px] px-4 py-2 rounded-xl ${NEXUS_BTN_PRIMARY} disabled:opacity-50 text-xs`}
                  >
                    Allow & Pick from Phone
                  </button>

                  <label className={`min-h-[42px] px-4 py-2 rounded-xl ${NEXUS_BTN_GREEN} text-xs flex items-center cursor-pointer`}>
                    <span>Import .VCF Contacts File</span>
                    <input
                      type="file"
                      accept=".vcf,.csv,.txt"
                      className="hidden"
                      onChange={async (e) => {
                        if (!contactConsentChecked) {
                          setFeedActionMsg('Please tick the permission checkbox first.');
                          return;
                        }
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        const lines = text.split(/\r?\n/);
                        const parsed: Array<{ name: string; phone: string }> = [];
                        let curName = 'Contact';
                        for (const line of lines) {
                          if (line.startsWith('FN:')) curName = line.slice(3).trim();
                          else if (line.startsWith('TEL')) {
                            const tel = line.split(':').slice(1).join(':').trim();
                            if (tel) parsed.push({ name: curName, phone: tel });
                          } else if (line.includes(',') || /\d{10,}/.test(line)) {
                            const parts = line.split(/[,;-]/);
                            if (parts.length >= 2) parsed.push({ name: parts[0].trim(), phone: parts[1].trim() });
                          }
                        }
                        try {
                          const res = await efadoNexusApi.contacts.syncContacts(user, parsed);
                          setSyncedMatches(res.matched);
                          setSyncedUninvited(res.uninvited);
                          setFeedActionMsg(`Synced ${res.matched.length + res.uninvited.length} contacts!`);
                        } catch (err: any) {
                          setFeedActionMsg(err?.message || 'Could not parse contacts.');
                        }
                      }}
                    />
                  </label>
                </div>

                <textarea
                  rows={3}
                  value={manualContactsText}
                  onChange={(e) => setManualContactsText(e.target.value)}
                  placeholder="Or paste contacts (one per line, e.g.: Chinedu, 08031234567)"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                />
                <button
                  disabled={!contactConsentChecked || syncingContacts || !manualContactsText.trim()}
                  onClick={async () => {
                    setSyncingContacts(true);
                    try {
                      const rows = manualContactsText
                        .split(/\r?\n/)
                        .map((l) => l.trim())
                        .filter(Boolean)
                        .map((l) => {
                          const [n, p] = l.split(/[,;\t]+/);
                          return p ? { name: n.trim(), phone: p.trim() } : { name: 'Friend', phone: n.trim() };
                        });
                      const res = await efadoNexusApi.contacts.syncContacts(user, rows);
                      setSyncedMatches(res.matched);
                      setSyncedUninvited(res.uninvited);
                      setManualContactsText('');
                    } catch (err: any) {
                      setFeedActionMsg(err?.message || 'Could not sync pasted contacts.');
                    } finally {
                      setSyncingContacts(false);
                    }
                  }}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl ${NEXUS_BTN_DARK} disabled:opacity-50 text-xs`}
                >
                  Match Pasted Numbers
                </button>

                {syncedMatches.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <p className="text-xs font-extrabold text-[#1E7A46]">Already on EFADO ({syncedMatches.length})</p>
                    {syncedMatches.map((m) => (
                      <div key={m.id} className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[14px] font-extrabold text-[#111111]">{m.matchedName}</p>
                          <p className="text-[13px] font-medium text-[#444444]">{m.normalizedPhone}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => efadoNexusApi.social.toggleFollow(user, m.matchedUid, m.matchedName, false).then(() => setFeedActionMsg(`Followed ${m.matchedName}!`))}
                            className={`px-2.5 py-1 rounded-lg text-xs ${NEXUS_BTN_PRIMARY}`}
                          >
                            Follow
                          </button>
                          <button
                            onClick={() => {
                              setShowConnectModal(null);
                              openDedicatedSubpage('connect');
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs ${NEXUS_BTN_GREEN}`}
                          >
                            Chat
                          </button>
                          {selectedInviteGroupId && (
                            <button
                              onClick={async () => {
                                const grp = groups.find((g) => g.id === selectedInviteGroupId);
                                await efadoNexusApi.contacts.sendGroupInviteNotice(user, {
                                  targetUid: m.matchedUid,
                                  targetName: m.matchedName,
                                  groupId: selectedInviteGroupId,
                                  groupName: grp?.name || 'EFADO Group',
                                });
                                setFeedActionMsg(`Group invite sent to ${m.matchedName}! They can Accept or Decline.`);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs ${NEXUS_BTN_DARK}`}
                            >
                              Invite to Group
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {syncedUninvited.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <p className="text-xs font-extrabold text-[#0F4C8C]">Not Yet on EFADO (Max 20 invites/day)</p>
                    {syncedUninvited.map((u) => (
                      <div key={u.id} className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[14px] font-extrabold text-[#111111]">{u.name}</p>
                          <p className="text-[13px] font-medium text-[#444444]">{u.normalizedPhone}</p>
                        </div>
                        <button
                          onClick={async () => {
                            try {
                              const inv = await efadoNexusApi.contacts.sendInvite(user, {
                                invitedNumber: u.normalizedPhone,
                                invitedName: u.name,
                                channel: 'WHATSAPP',
                                referralCode,
                              });
                              window.location.assign(inv.whatsappUrl);
                            } catch (err: any) {
                              setFeedActionMsg(err?.message || 'Invite limit reached.');
                            }
                          }}
                          className={`px-3 py-1 rounded-lg text-xs ${NEXUS_BTN_GREEN}`}
                        >
                          Invite on WhatsApp
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(showConnectModal === 'WHATSAPP' || showConnectModal === 'FACEBOOK') && (
              <div className="space-y-3">
                <p className="text-xs text-slate-700 font-medium">
                  Your unique EFADO join link: <strong className="text-[#0F4C8C]">https://efado.com/join/{referralCode}</strong>
                </p>
                {groups.length > 0 && (
                  <div>
                    <label className="text-xs font-extrabold text-[#111111] block mb-1">Select EFADO Group to link:</label>
                    <select
                      value={selectedInviteGroupId}
                      onChange={(e) => setSelectedInviteGroupId(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold"
                    >
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={async () => {
                      try {
                        const inv = await efadoNexusApi.contacts.sendInvite(user, {
                          invitedNumber: '',
                          invitedName: showConnectModal === 'WHATSAPP' ? 'WhatsApp Group' : 'Facebook Group',
                          channel: showConnectModal === 'WHATSAPP' ? 'WHATSAPP' : 'FACEBOOK',
                          referralCode,
                        });
                        await navigator.clipboard?.writeText(inv.inviteLink).catch(() => {});
                        window.location.assign(showConnectModal === 'WHATSAPP' ? inv.whatsappUrl : inv.facebookUrl);
                      } catch (err: any) {
                        setFeedActionMsg(err?.message || 'Could not open share link.');
                      }
                    }}
                    className={`min-h-[44px] px-5 py-2 rounded-xl ${
                      showConnectModal === 'WHATSAPP' ? NEXUS_BTN_GREEN : NEXUS_BTN_PRIMARY
                    } text-sm`}
                  >
                    {showConnectModal === 'WHATSAPP' ? 'Share to WhatsApp Group' : 'Share to Facebook Group'}
                  </button>
                  <button
                    onClick={async () => {
                      const url = `${window.location.origin}/?ref=${encodeURIComponent(referralCode)}`;
                      await navigator.clipboard?.writeText(url).catch(() => {});
                      setFeedActionMsg('Group invite link copied!');
                    }}
                    className={`min-h-[44px] px-4 py-2 rounded-xl ${NEXUS_BTN_DARK} text-sm`}
                  >
                    Copy Invite Link
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage 3: Guide Popup Modal (preserves full Guide text without cluttering Hub page) */}
      {showGuidePopup && nexusGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGuidePopup(false)}
          role="dialog"
          aria-modal="true"
          aria-label="EFADO Nexus Hub Guide"
        >
          <div
            className="w-full max-w-lg max-h-[85vh] overflow-y-auto p-5 sm:p-6 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-2xl space-y-4 text-[#222222]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
              <h3 className="text-[20px] font-extrabold text-[#111111]">{nexusGuide.title}</h3>
              <button
                type="button"
                onClick={() => setShowGuidePopup(false)}
                className="min-h-[40px] min-w-[40px] rounded-[10px] bg-[#111111] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
                aria-label="Close guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[15px] font-medium text-[#222222] leading-relaxed">
              <strong className="text-[#111111]">What is this?</strong> {nexusGuide.whatIsThis}
            </p>
            <div className="space-y-2">
              <p className="text-[15px] font-bold text-[#4F46E5]">Steps:</p>
              <ol className="space-y-2">
                {nexusGuide.steps.map((step, i) => (
                  <li key={i} className="p-3 rounded-[10px] bg-[#F8F9FB] border border-[#E5E7EB] text-[15px] font-medium text-[#222222]">
                    <strong className="text-[#111111]">Step {i + 1}:</strong> {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className={`p-3.5 rounded-[10px] text-[15px] ${NEXUS_TOKENS.alerts.success}`}>
              <strong>What happens next?</strong> {nexusGuide.whatHappensNext}
            </div>
            <div className={`p-3.5 rounded-[10px] text-[15px] ${NEXUS_TOKENS.alerts.warning}`}>
              <strong>Example:</strong> {nexusGuide.example}
            </div>
            <button
              type="button"
              onClick={() => setShowGuidePopup(false)}
              className="w-full min-h-[48px] rounded-[12px] bg-[#4F46E5] hover:bg-[#4338CA] text-[#FFFFFF] text-[16px] font-bold cursor-pointer"
            >
              Got It, Close Guide
            </button>
          </div>
        </div>
      )}

      {/* Door A: Floating Ask EFADO AI button (Nexus Hub only — never outside Nexus Hub) */}
      <EfadoAiFloatingButton onClick={() => setShowEfadoAiSheet(true)} />

      {showEfadoAiSheet && (
        <React.Suspense fallback={null}>
          <LazyEfadoAiChatSheet
            open={showEfadoAiSheet}
            userId={user.uid || 'guest-preview'}
            userName={user.displayName}
            onClose={() => setShowEfadoAiSheet(false)}
          />
        </React.Suspense>
      )}

      {showCoinsModal && (
        <React.Suspense fallback={null}>
          <LazyEfadoCoinsModal
            open={showCoinsModal}
            onClose={() => setShowCoinsModal(false)}
            user={user}
            coins={growthDashboard?.coins || null}
            history={growthDashboard?.history || []}
            inviteStats={
              growthDashboard?.inviteStats || {
                totalInvites: 0,
                pendingInvites: 0,
                completedInvites: 0,
              }
            }
          />
        </React.Suspense>
      )}

      {showIntentionModal && (
        <React.Suspense fallback={null}>
          <LazyEfadoIntentionModal
            userDisplayName={user.displayName}
            onClose={() => setShowIntentionModal(false)}
            onOpenHubStep={(hubTarget, deepLink) => {
              if (hubTarget === 'CONNECT_CHAT') {
                setStage('SUBPAGE');
                setActiveSubpage('connect');
              } else if (hubTarget === 'MOMENTS') {
                setStage('SUBPAGE');
                setActiveSubpage('moments');
              } else if (hubTarget === 'SPONSORED_TASKS' || hubTarget === 'EARN_CARD' || hubTarget === 'NEXUS_FEED') {
                setStage('HUB');
                setActiveSubpage(null);
              } else {
                window.dispatchEvent(
                  new CustomEvent('efado:intention-deep-link', { detail: { hubTarget, deepLink } })
                );
              }
            }}
          />
        </React.Suspense>
      )}

      {boostTargetPost && (
        <div
          className="fixed inset-0 z-[170] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !boostBusy && setBoostTargetPost(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Rocket className="w-5 h-5 text-amber-500" />
                <span>Boost this post</span>
              </h3>
              <button
                type="button"
                onClick={() => setBoostTargetPost(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Pin your post near the top of the Nexus Hub Feed with a <b>Boosted</b> label for 24 hours.
              Normal posting stays free forever.
            </p>
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 font-bold">
              Cost: ₦500 OR 500 Available Coins · 24 hours
              <div className="font-normal mt-0.5">
                Your Available Coins: {Number(growthDashboard?.coins?.availableCoins || 0).toLocaleString()}
              </div>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                disabled={boostBusy}
                onClick={() => handleBoostPost('coins')}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition disabled:opacity-60"
              >
                {boostBusy ? 'Boosting...' : 'Pay with 500 Available Coins'}
              </button>
              <button
                type="button"
                disabled={boostBusy}
                onClick={() => handleBoostPost('naira')}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition disabled:opacity-60"
              >
                {boostBusy ? 'Boosting...' : 'Pay ₦500 from Naira Wallet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {renderBottomNav()}
    </div>
  );
};
