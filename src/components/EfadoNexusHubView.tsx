import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Brain,
  Calendar,
  CheckCircle2,
  Coins,
  Compass,
  Film,
  Heart,
  Home,
  Image as ImageIcon,
  LayoutList,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Plus,
  Radio,
  Rocket,
  Search,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  Users,
  Video,
  Vote,
  X,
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

type HubStage = 'DOOR' | 'HUB' | 'SUBPAGE';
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

  const handleOpenMyHub = () => {
    setStage('HUB');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBottomNav = (target: 'HOME' | 'GIST' | 'SELL' | 'MY_ADVERTS' | 'PROFILE') => {
    if (target === 'HOME') {
      onClose();
      return;
    }
    if (target === 'GIST') {
      setActiveSubpage(null);
      setStage('HUB');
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
        />
      );
    }
    if (activeSubpage === 'connect') {
      return (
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
      );
    }
    if (activeSubpage === 'vibes') {
      return <EfadoVibesPage user={user} onBack={backToSuperHub} creatorStats={creatorStats} />;
    }
    if (activeSubpage === 'moments') {
      return <EfadoMomentsPage user={user} onBack={backToSuperHub} />;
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
      className="fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF] border-t border-[#E5E7EB] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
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
              className={`min-h-[52px] py-1 px-1 rounded-[10px] flex flex-col items-center justify-center gap-0.5 text-[13px] font-bold transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                  : 'text-[#222222] hover:bg-[#F8F9FB]'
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
    const doorIntegrations: Array<{
      id: NexusSubPageId;
      name: string;
      desc: string;
      logo: string;
      logoScale: string;
      fallbackGradient: string;
      cardClass: string;
      arrowClass: string;
    }> = [
      {
        id: 'gist-world',
        name: 'EFADO Gist World',
        desc: 'Posts, reactions, groups, live feed & more.',
        logo: gistWorldLogoImg,
        logoScale: 'scale-[1.18]',
        fallbackGradient: 'from-[#2E1065] via-[#6D28D9] to-[#F59E0B]',
        cardClass: 'bg-gradient-to-br from-[#F4F7FF] to-[#E8F0FF] border-[#C8DAFF] hover:border-[#7C3AED]/50',
        arrowClass: 'bg-[#DCE8FF] text-[#2563EB]',
      },
      {
        id: 'connect',
        name: 'EFADO Connect',
        desc: 'Direct chat, voice & video calls.',
        logo: connectLogoImg,
        logoScale: 'scale-[1.18]',
        fallbackGradient: 'from-[#042F2E] via-[#0D9488] to-[#10B981]',
        cardClass: 'bg-gradient-to-br from-[#EFFDF6] to-[#DCFCEB] border-[#A7F3D0] hover:border-[#059669]/50',
        arrowClass: 'bg-[#CCFBF1] text-[#059669]',
      },
      {
        id: 'vibes',
        name: 'EFADO Vibes',
        desc: 'Short videos, music, duets & live.',
        logo: vibesLogoImg,
        logoScale: 'scale-[1.18]',
        fallbackGradient: 'from-[#4A044E] via-[#DB2777] to-[#9333EA]',
        cardClass: 'bg-gradient-to-br from-[#FFF1F7] to-[#FFE4F1] border-[#FBCFE8] hover:border-[#DB2777]/50',
        arrowClass: 'bg-[#FCE7F3] text-[#DB2777]',
      },
      {
        id: 'moments',
        name: 'EFADO Moments',
        desc: 'Photos, highlights, close friends.',
        logo: momentsLogoImg,
        logoScale: 'scale-[1.03]',
        fallbackGradient: 'from-[#451A03] via-[#D97706] to-[#F59E0B]',
        cardClass: 'bg-gradient-to-br from-[#FAF5FF] to-[#F3E8FF] border-[#E9D5FF] hover:border-[#7C3AED]/50',
        arrowClass: 'bg-[#EDE9FE] text-[#7C3AED]',
      },
      {
        id: 'assembly',
        name: 'EFADO Assembly',
        desc: 'Communities, polls & announcements.',
        logo: assemblyLogoImg,
        logoScale: 'scale-[1.18]',
        fallbackGradient: 'from-[#0F172A] via-[#1D4ED8] to-[#38BDF8]',
        cardClass: 'bg-gradient-to-br from-[#FFFDF0] to-[#FEF3C7] border-[#FDE68A] hover:border-[#D97706]/50',
        arrowClass: 'bg-[#FDE68A]/80 text-[#D97706]',
      },
      {
        id: 'mind-pro',
        name: 'EFADO Mind Pro',
        desc: 'AI assistant, support & mind tools.',
        logo: mindProLogoImg,
        logoScale: 'scale-[1.03]',
        fallbackGradient: 'from-[#1E1B4B] via-[#4F46E5] to-[#7C3AED]',
        cardClass: 'bg-gradient-to-br from-[#F2F7FF] to-[#E2EEFF] border-[#BFDBFE] hover:border-[#4338CA]/50',
        arrowClass: 'bg-[#DBEAFE] text-[#4338CA]',
      },
    ];

    return (
      <div className="nexus-root min-h-screen bg-[#F8F9FB] text-[#111111] pb-24 flex flex-col">
        {/* Top EFADO Royal Purple Header Banner */}
        <header className="relative overflow-hidden bg-gradient-to-br from-[#190744] via-[#3A1096] to-[#5E21D6] text-white pt-[max(1rem,env(safe-area-inset-top))] pb-5 px-4 sm:px-6 rounded-b-[28px] shadow-[0_10px_30px_rgba(46,16,101,0.28)]">
          {/* Luminous atmospheric radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 right-6 w-56 h-56 rounded-full bg-[#A855F7]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-8 w-52 h-52 rounded-full bg-[#38BDF8]/20 blur-3xl"
          />

          <div className="relative z-10 max-w-4xl mx-auto space-y-3">
            <div className="flex items-center justify-between gap-2.5 sm:gap-4">
              {/* Left: Back Button + EFADO Nexus Hub Brand Lockup */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Back to EFADO Home"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-[#2E1065] shadow-md flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
                </button>

                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Glowing EFADO E Emblem */}
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#0E7490] p-[2px] shadow-[0_0_18px_rgba(167,139,250,0.55)] shrink-0">
                    <div className="w-full h-full rounded-[14px] bg-[#16073B] flex items-center justify-center">
                      <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
                        <defs>
                          <linearGradient id="nexusHeaderEGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#67E8F9" />
                            <stop offset="50%" stopColor="#FFFFFF" />
                            <stop offset="100%" stopColor="#C084FC" />
                          </linearGradient>
                        </defs>
                        <rect
                          x="4"
                          y="4"
                          width="32"
                          height="32"
                          rx="9"
                          fill="none"
                          stroke="url(#nexusHeaderEGlow)"
                          strokeWidth="2.4"
                          strokeOpacity="0.85"
                        />
                        <path
                          d="M14 11.5H27.5M14 20H25M14 28.5H27.5M14 11.5V28.5"
                          stroke="url(#nexusHeaderEGlow)"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-none truncate">
                      EFADO
                    </h1>
                    <p className="text-xs sm:text-sm font-bold text-purple-200 leading-tight mt-0.5 truncate">
                      Nexus Hub
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Clean OPEN HUB Button with inline circular arrow */}
              <button
                type="button"
                onClick={handleOpenMyHub}
                className="min-h-[42px] sm:min-h-[44px] pl-4 pr-1.5 py-1.5 rounded-full bg-gradient-to-r from-white via-[#F5F3FF] to-[#EDE9FE] hover:brightness-105 text-[#2E1065] font-black text-xs sm:text-sm tracking-wide shadow-[0_6px_18px_rgba(15,23,42,0.28)] inline-flex items-center gap-2 shrink-0 whitespace-nowrap active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>OPEN HUB</span>
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#6D28D9] to-[#4C1D95] text-white flex items-center justify-center shadow-sm">
                  <ArrowRight className="w-4 h-4 stroke-[2.6]" />
                </span>
              </button>
            </div>

            {/* Subtitle Divider Line */}
            <div className="flex items-center justify-center gap-3 pt-0.5">
              <span className="h-px w-8 sm:w-14 bg-white/25" />
              <p className="text-xs sm:text-sm font-semibold text-purple-100/95 tracking-wide whitespace-nowrap">
                Chat, Gist and Connect
              </p>
              <span className="h-px w-8 sm:w-14 bg-white/25" />
            </div>
          </div>
        </header>

        {/* Main White Content Canvas */}
        <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 pt-5 sm:pt-7 pb-8 space-y-6 sm:space-y-8">
          {/* TOP: 3 LARGE BOLD FULL-WIDTH BUTTONS (One per row, generous spacing) */}
          <section aria-label="Core EFADO Nexus Actions" className="space-y-3.5 sm:space-y-4">
            {/* Button 1: My Chats (Vibrant Royal Purple) */}
            <button
              type="button"
              onClick={() => openDedicatedSubpage('connect')}
              className="group relative w-full rounded-[22px] p-3.5 sm:p-5 bg-gradient-to-r from-[#5B1FD6] via-[#7C3AED] to-[#6D28D9] text-white text-left flex items-center justify-between gap-2.5 sm:gap-5 overflow-hidden shadow-[0_10px_24px_rgba(109,40,217,0.30)] hover:brightness-[1.04] active:scale-[0.99] transition-all cursor-pointer min-h-[100px] sm:min-h-[116px]"
            >
              {/* Subtle glowing EFADO E shape on right background */}
              <svg
                viewBox="0 0 120 120"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-28 h-28 sm:w-36 sm:h-36 opacity-[0.14]"
              >
                <path
                  d="M28 24H92M28 60H80M28 96H92M28 24V96"
                  stroke="#FFFFFF"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>

              <div className="relative z-10 flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                {/* Large Luminous Glass Orb Icon */}
                <div className="relative w-13 h-13 sm:w-[68px] sm:h-[68px] rounded-full bg-gradient-to-br from-[#C4B5FD]/55 via-[#8B5CF6]/70 to-[#4C1D95]/85 border border-white/45 shadow-[0_8px_18px_rgba(46,16,101,0.35),inset_0_2px_6px_rgba(255,255,255,0.55)] flex items-center justify-center shrink-0">
                  <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white text-[#7C3AED] flex items-center justify-center shadow-sm">
                    <MessageCircle className="w-4.5 h-4.5 sm:w-6 sm:h-6 fill-[#7C3AED]/15 stroke-[2.3]" />
                  </div>
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                    My Chats
                  </h2>
                  <p className="text-[11.5px] sm:text-sm text-purple-100 font-medium leading-snug mt-0.5">
                    Private messages, voice notes and calls
                  </p>
                </div>
              </div>

              {/* Open Hub Pill + Arrow IN FRONT ON SAME BUTTON */}
              <span className="relative z-10 shrink-0 pl-3 pr-1.5 py-1.5 min-h-[38px] sm:min-h-[42px] rounded-full bg-white text-[#5B21B6] font-extrabold text-[11px] sm:text-sm shadow-md inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                <span>Open Hub</span>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#7C3AED] text-white flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              </span>
            </button>

            {/* Button 2: Group Gist (Vibrant Royal Blue) */}
            <button
              type="button"
              onClick={() => openDedicatedSubpage('assembly')}
              className="group relative w-full rounded-[22px] p-3.5 sm:p-5 bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] text-white text-left flex items-center justify-between gap-2.5 sm:gap-5 overflow-hidden shadow-[0_10px_24px_rgba(37,99,235,0.28)] hover:brightness-[1.04] active:scale-[0.99] transition-all cursor-pointer min-h-[100px] sm:min-h-[116px]"
            >
              <svg
                viewBox="0 0 120 120"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-28 h-28 sm:w-36 sm:h-36 opacity-[0.14]"
              >
                <path
                  d="M28 24H92M28 60H80M28 96H92M28 24V96"
                  stroke="#FFFFFF"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>

              <div className="relative z-10 flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="relative w-13 h-13 sm:w-[68px] sm:h-[68px] rounded-full bg-gradient-to-br from-[#93C5FD]/60 via-[#3B82F6]/70 to-[#1E3A8A]/85 border border-white/45 shadow-[0_8px_18px_rgba(30,58,138,0.35),inset_0_2px_6px_rgba(255,255,255,0.55)] flex items-center justify-center shrink-0">
                  <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white text-[#2563EB] flex items-center justify-center shadow-sm">
                    <Users className="w-4.5 h-4.5 sm:w-6 sm:h-6 stroke-[2.3]" />
                  </div>
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                    Group Gist
                  </h2>
                  <p className="text-[11.5px] sm:text-sm text-blue-100 font-medium leading-snug mt-0.5">
                    Channels, community groups and polls
                  </p>
                </div>
              </div>

              <span className="relative z-10 shrink-0 pl-3 pr-1.5 py-1.5 min-h-[38px] sm:min-h-[42px] rounded-full bg-white text-[#1D4ED8] font-extrabold text-[11px] sm:text-sm shadow-md inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                <span>Open Hub</span>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              </span>
            </button>

            {/* Button 3: Reels (Vibrant Rose-Magenta) */}
            <button
              type="button"
              onClick={() => openDedicatedSubpage('vibes')}
              className="group relative w-full rounded-[22px] p-3.5 sm:p-5 bg-gradient-to-r from-[#DB2777] via-[#EC4899] to-[#FB7185] text-white text-left flex items-center justify-between gap-2.5 sm:gap-5 overflow-hidden shadow-[0_10px_24px_rgba(219,39,119,0.28)] hover:brightness-[1.04] active:scale-[0.99] transition-all cursor-pointer min-h-[100px] sm:min-h-[116px]"
            >
              <svg
                viewBox="0 0 120 120"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-28 h-28 sm:w-36 sm:h-36 opacity-[0.14]"
              >
                <path
                  d="M28 24H92M28 60H80M28 96H92M28 24V96"
                  stroke="#FFFFFF"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>

              <div className="relative z-10 flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="relative w-13 h-13 sm:w-[68px] sm:h-[68px] rounded-full bg-gradient-to-br from-[#FBCFE8]/65 via-[#F472B6]/70 to-[#9D174D]/85 border border-white/45 shadow-[0_8px_18px_rgba(157,23,77,0.35),inset_0_2px_6px_rgba(255,255,255,0.55)] flex items-center justify-center shrink-0">
                  <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-white text-[#DB2777] flex items-center justify-center shadow-sm">
                    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 sm:w-6 sm:h-6 fill-current" aria-hidden="true">
                      <path d="M8.5 6.8v10.4c0 .8.9 1.3 1.6.9l8.4-5.2c.6-.4.6-1.4 0-1.8l-8.4-5.2c-.7-.4-1.6.1-1.6.9z" />
                    </svg>
                  </div>
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                    Reels
                  </h2>
                  <p className="text-[11.5px] sm:text-sm text-pink-100 font-medium leading-snug mt-0.5">
                    Short videos, music and creator rewards
                  </p>
                </div>
              </div>

              <span className="relative z-10 shrink-0 pl-3 pr-1.5 py-1.5 min-h-[38px] sm:min-h-[42px] rounded-full bg-white text-[#BE185D] font-extrabold text-[11px] sm:text-sm shadow-md inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                <span>Open Hub</span>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#DB2777] text-white flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              </span>
            </button>
          </section>

          {/* BELOW: Hub Integrations — 2 Large Bold Buttons Per Row */}
          <section aria-label="EFADO Hub Integrations" className="space-y-4">
            <div className="px-0.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E1044] tracking-tight">
                Hub Integrations
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                Tap any EFADO app to open its full workspace.
              </p>
              <div className="w-11 h-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] mt-2" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {doorIntegrations.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openDedicatedSubpage(app.id)}
                  className={`group w-full rounded-[18px] sm:rounded-[20px] p-2.5 sm:p-4 border text-left flex items-center justify-between gap-2 sm:gap-3.5 shadow-[0_6px_16px_rgba(30,16,68,0.06)] hover:shadow-[0_10px_22px_rgba(109,40,217,0.14)] active:scale-[0.98] transition-all cursor-pointer min-h-[92px] sm:min-h-[108px] ${app.cardClass}`}
                >
                  {/* Brand-New Glowing EFADO E Logo */}
                  <div
                    className={`relative w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl overflow-hidden shrink-0 shadow-[0_6px_14px_rgba(15,23,42,0.25)] bg-gradient-to-br ${app.fallbackGradient} flex items-center justify-center`}
                  >
                    <img
                      src={app.logo}
                      alt={`${app.name} glowing EFADO E logo`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${app.logoScale}`}
                    />
                  </div>

                  {/* Title & One-Line Description */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[12px] sm:text-base font-extrabold text-[#1E1044] leading-tight">
                      {app.name}
                    </h3>
                    <p className="text-[10.5px] sm:text-xs text-slate-600 font-medium leading-snug mt-0.5 line-clamp-3">
                      {app.desc}
                    </p>
                  </div>

                  {/* Open Hub Arrow IN FRONT ON SAME BUTTON */}
                  <span
                    aria-hidden="true"
                    className={`w-6 h-6 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform ${app.arrowClass}`}
                  >
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                  </span>
                </button>
              ))}
            </div>
          </section>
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

      {/* Top Connected Green Bar + Back to Door Page */}
      <div className="bg-[#E6F9EC] border-b border-[#86EFAC] px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-[15px] sm:text-[16px] font-bold text-[#14532D]">
            <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0" />
            <span>All Connected - 6 integrations active</span>
          </div>
          <button
            type="button"
            onClick={() => setStage('DOOR')}
            className={`min-h-[48px] px-4 py-2 rounded-[12px] text-[15px] ${NEXUS_BTN_GREEN} cursor-pointer whitespace-nowrap`}
          >
            Back to Door Page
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

        {/* 3. Hub Integrations — Full Width 2-Column GRID (2x3) with Existing 6 E Logos */}
        <section aria-label="Hub Integrations" className="space-y-3">
          <div>
            <h2 className="nexus-card-title text-[20px] sm:text-[22px] font-extrabold text-[#111111]">
              Hub Integrations
            </h2>
            <p className="text-[15px] font-medium text-[#444444]">
              Tap any EFADO app to open a complete new page.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {NEXUS_INTEGRATIONS.map((app) => {
              const meta = hubLogoMap[app.id];
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openDedicatedSubpage(app.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-[12px] border-2 ${meta.cardBg} ${meta.border} shadow-md hover:shadow-lg transition-all flex flex-col justify-between gap-3 cursor-pointer`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={meta.logo}
                      alt={app.name}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shadow-md shrink-0"
                    />
                    <h3 className="text-[16px] sm:text-[18px] font-extrabold text-[#111111] leading-tight">
                      {app.name}
                    </h3>
                  </div>
                  <p className="text-[14px] sm:text-[15px] font-medium text-[#222222] leading-snug">
                    {app.shortDesc}
                  </p>
                  <p className={`text-[14px] font-extrabold ${meta.accent}`}>
                    Opens a complete new page →
                  </p>
                </button>
              );
            })}
          </div>
        </section>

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
