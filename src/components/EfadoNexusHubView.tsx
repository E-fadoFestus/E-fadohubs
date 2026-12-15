import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Brain,
  Calendar,
  CheckCircle2,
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
import { HubGuideNote } from './HubGuideNote';
import { efadoNexusApi } from '../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  NEXUS_INTEGRATIONS,
  NexusSubPageId,
  compressNexusImage,
  fileToSafeDataUrl,
  formatRelativeTime,
} from './nexus/nexusTypes';
import { EfadoGistWorldPage } from './nexus/EfadoGistWorldPage';
import { EfadoConnectPage } from './nexus/EfadoConnectPage';
import { EfadoVibesPage } from './nexus/EfadoVibesPage';
import { EfadoMomentsPage } from './nexus/EfadoMomentsPage';
import { EfadoAssemblyPage } from './nexus/EfadoAssemblyPage';
import { EfadoMindProPage } from './nexus/EfadoMindProPage';
import { HubPwaInstallButton } from './HubPwaInstallButton';
import { applyHubManifestMeta, detectActiveHubPwaId } from '../utils/hubPwaInstall';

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

const INTEGRATION_ICONS: Record<NexusSubPageId, any> = {
  'gist-world': MessageSquare,
  connect: MessageCircle,
  vibes: Film,
  moments: Sparkles,
  assembly: Megaphone,
  'mind-pro': Brain,
};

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
  const [activeSubpage, setActiveSubpage] = useState<NexusSubPageId | null>(detectedSubpage);

  // Top Bar interactive state (Door & Super Hub)
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);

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
    setStage('HUB');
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
      return <EfadoGistWorldPage user={user} onBack={backToSuperHub} />;
    }
    if (activeSubpage === 'connect') {
      return (
        <EfadoConnectPage
          user={user}
          onBack={backToSuperHub}
          bargainContext={bargainContext}
          initialRoomId={initialRoomId}
          initialRoomName={initialRoomName}
          initialMessage={initialMessage}
        />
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
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        {/* Left: EFADO Logo + Back to Home */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onClose}
            className={`min-h-[44px] px-3 py-2 rounded-xl ${NEXUS_BTN_DARK} text-sm flex items-center gap-1.5 transition-colors`}
            title="Back to EFADO Home"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </button>

          <button
            onClick={() => {
              setStage('DOOR');
              setActiveSubpage(null);
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#0F4C8C] text-white font-extrabold text-base flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.15)]">
              E
            </div>
            <div>
              <span className={`text-base sm:text-lg block leading-tight ${NEXUS_HEADING_CLASS}`}>
                EFADO
              </span>
              <span className="text-xs text-slate-600 font-semibold block leading-tight">Nexus Hub</span>
            </div>
          </button>
        </div>

        {/* Right: Install Nexus Hub, Search, Notifications, Profile */}
        <div className="flex items-center gap-2">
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
            className={`relative min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white ${NEXUS_BTN_SHADOW} text-sm flex items-center justify-center gap-1.5`}
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Notifications</span>
            {unreadNotifs > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold">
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

      {/* Smart Notifications Dropdown */}
      {showNotificationsDrawer && (
        <div className="max-w-6xl mx-auto mt-3 p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className={`text-sm ${NEXUS_HEADING_CLASS}`}>Recent Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadNotifs > 0 && (
                <button
                  onClick={() => efadoNexusApi.notifications.markAllAsRead(notifications.filter((n) => !n.isRead).map((n) => n.id))}
                  className={`px-2.5 py-1 rounded-lg text-xs ${NEXUS_BTN_PRIMARY}`}
                >
                  Mark all read
                </button>
              )}
              <button onClick={() => setShowNotificationsDrawer(false)} className="p-1 text-slate-700 font-bold">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-700">No new alerts right now. You are up to date.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {notifications.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  onClick={() => efadoNexusApi.notifications.markAsRead(n.id)}
                  className={`p-3 rounded-xl border text-sm cursor-pointer flex flex-wrap items-center justify-between gap-2 ${
                    n.isRead ? 'bg-white border-purple-100 text-slate-700' : 'bg-sky-50 border-sky-200 text-[#111111] font-semibold'
                  }`}
                >
                  <div>
                    {n.title && <p className="font-extrabold text-xs text-[#0F4C8C]">{n.title}</p>}
                    <p>{n.body || n.message}</p>
                  </div>
                  {n.type === 'GROUP_INVITE' && n.status === 'PENDING' && (
                    <div className="flex gap-1.5">
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, true);
                          setFeedActionMsg(`Joined ${n.groupName}!`);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs ${NEXUS_BTN_GREEN}`}
                      >
                        Accept
                      </button>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, false);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs ${NEXUS_BTN_DARK}`}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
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
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-2 py-2">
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
              onClick={() => handleBottomNav(item.key)}
              className={`min-h-[48px] py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors ${
                item.active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );

  // ============================================================================
  // FIRST PAGE — DOOR PAGE (clean white background, title, big blue Open My Hub button, 3 pastel cards)
  // ============================================================================
  if (stage === 'DOOR') {
    return (
      <div className="min-h-screen bg-white text-slate-900 pb-24 flex flex-col">
        {renderTopBar()}

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center space-y-8">
          {/* Middle Hero Box */}
          <section className="p-6 sm:p-10 rounded-3xl bg-sky-50/70 border border-sky-200 text-center space-y-5 shadow-sm">
            <h1 className={`text-2xl sm:text-4xl tracking-tight leading-snug ${NEXUS_HEADING_CLASS}`}>
              EFADO Nexus Hub - Chat, Gist and Connect
            </h1>
            <p className="text-base sm:text-lg text-slate-700 max-w-xl mx-auto font-medium">
              One place for all your EFADO life.
            </p>

            <div className="pt-2">
              <button
                onClick={handleOpenMyHub}
                className={`min-h-[54px] px-8 sm:px-10 py-3.5 rounded-2xl ${NEXUS_BTN_PRIMARY} active:scale-[0.99] text-base sm:text-lg inline-flex items-center justify-center gap-2.5 transition-all`}
              >
                <span>Open My Hub</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </section>

          {/* ONLY 3 small pastel cards below button */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => openDedicatedSubpage('connect')}
              className="p-5 rounded-3xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-left flex items-center gap-4 transition-colors min-h-[92px] shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0F4C8C] text-white flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>My Chats</h2>
                <p className="text-sm text-slate-700 font-medium">Private messages, voice notes & calls</p>
              </div>
            </button>

            <button
              onClick={() => openDedicatedSubpage('assembly')}
              className="p-5 rounded-3xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-left flex items-center gap-4 transition-colors min-h-[92px] shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Group Gist</h2>
                <p className="text-sm text-slate-700 font-medium">Channels, community groups & polls</p>
              </div>
            </button>

            <button
              onClick={() => openDedicatedSubpage('vibes')}
              className="p-5 rounded-3xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-left flex items-center gap-4 transition-colors min-h-[92px] shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#BE123C] text-white flex items-center justify-center shrink-0">
                <Film className="w-6 h-6" />
              </div>
              <div>
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Reels</h2>
                <p className="text-sm text-slate-700 font-medium">Short videos, music & creator rewards</p>
              </div>
            </button>
          </section>
        </main>

        {renderBottomNav()}
      </div>
    );
  }

  // ============================================================================
  // SECOND PAGE — SUPER HUB PAGE (after clicking "Open My Hub")
  // ============================================================================
  return (
    <div className="min-h-screen bg-white text-slate-900 pb-24">
      {renderTopBar()}

      {/* Top Connected Status Strip */}
      <div className="bg-emerald-50 border-b border-emerald-200 px-4 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#111111]">
            <CheckCircle2 className="w-5 h-5 text-[#1E7A46] shrink-0" />
            <span>All Connected - 6 integrations active</span>
          </div>
          <button
            onClick={() => setStage('DOOR')}
            className={`px-3 py-1 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
          >
            Back to Door Page
          </button>
        </div>
      </div>

      {/* Auto-Connect Your Groups Banner + One-time Phone Sync */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 space-y-3">
        <div className="p-4 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-sm sm:text-base ${NEXUS_HEADING_CLASS}`}>
                Auto-Connect Your Groups
              </h2>
              <p className="text-xs text-slate-700 font-medium">
                Bring your friends and WhatsApp or Facebook groups onto EFADO safely with your permission.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowConnectModal('CONTACTS')}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
              >
                Sync My Contacts
              </button>
              <button
                onClick={() => setShowConnectModal('WHATSAPP')}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
              >
                Connect WhatsApp Groups
              </button>
              <button
                onClick={() => setShowConnectModal('FACEBOOK')}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
              >
                Connect Facebook Groups
              </button>
            </div>
          </div>

          {user?.uid && user.uid !== 'guest-preview' && !userHasPhone && (
            <div className="p-3 rounded-2xl bg-white border border-sky-200 flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-[#111111]">
                Add your WhatsApp / Phone Number so friends find your EFADO profile:
              </span>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="e.g. 08031234567"
                className="min-h-[38px] px-3 py-1 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-[#111111]"
              />
              <button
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
                className={`min-h-[38px] px-4 py-1 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
              >
                {savingPhone ? 'Saving...' : 'Save Number'}
              </button>
            </div>
          )}

          {pendingGroupInvites.length > 0 && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="text-xs font-extrabold text-[#111111]">
                Pending Group Invites ({pendingGroupInvites.length}) — Choose Accept or Decline:
              </p>
              {pendingGroupInvites.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-emerald-200">
                  <span className="text-xs font-semibold text-[#111111]">
                    {inv.fromName || 'A friend'} invited you to join <strong>{inv.groupName}</strong>
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        await efadoNexusApi.contacts.respondGroupInvite(user, inv.id, inv.groupId, true);
                        setFeedActionMsg(`Joined ${inv.groupName}!`);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs ${NEXUS_BTN_GREEN}`}
                    >
                      Accept
                    </button>
                    <button
                      onClick={async () => {
                        await efadoNexusApi.contacts.respondGroupInvite(user, inv.id, inv.groupId, false);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs ${NEXUS_BTN_DARK}`}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* EFADO Traffic Bar */}
        <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-extrabold text-[#0F4C8C] uppercase">EFADO Traffic:</span>
          {trafficTags.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                setSearchQuery(tag);
                setShowSearchBar(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-extrabold text-[#111111] hover:bg-sky-50"
            >
              {tag}
            </button>
          ))}
          <span className="ml-auto font-bold text-[#1E7A46]">
            {groups.length} Groups · {liveRooms.filter((l) => l.status === 'live' || l.status === 'LIVE').length} Live Now
          </span>
        </div>

        <HubGuideNote guideId="nexus" variant="light" />
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT SIDEBAR: Hub Integrations - Manage your EFADO apps */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
            <div>
              <h2 className={`text-base sm:text-lg ${NEXUS_HEADING_CLASS}`}>
                Hub Integrations - Manage your EFADO apps
              </h2>
              <p className="text-sm text-slate-700 mt-0.5 font-medium">
                Tap any EFADO app below to open its full workspace.
              </p>
            </div>

            <div className="space-y-3">
              {NEXUS_INTEGRATIONS.map((app) => {
                const Icon = INTEGRATION_ICONS[app.id];
                return (
                  <button
                    key={app.id}
                    onClick={() => openDedicatedSubpage(app.id)}
                    className={`w-full text-left p-4 rounded-2xl border ${app.cardBg} ${app.cardBorder} shadow-[0_4px_10px_rgba(0,0,0,0.08)] transition-all flex items-start gap-3.5`}
                  >
                    <div className={`w-11 h-11 rounded-xl ${app.iconBg} flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-sm sm:text-base ${NEXUS_HEADING_CLASS}`}>
                          {app.name}
                        </h3>
                        <ArrowRight className={`w-4 h-4 shrink-0 ${app.accentText}`} />
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-snug">
                        {app.shortDesc}
                      </p>
                      <p className={`text-xs pt-0.5 ${app.accentText}`}>
                        Opens a complete new page
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* MAIN AREA: Top Tabs, Stories row, Publish Gist box, Live Feed */}
        <section className="lg:col-span-8 space-y-5">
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
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0">
                        {String(post.authorName || post.ownerName || 'E').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-slate-900">
                          {post.authorName || post.ownerName || 'EFADO Member'}
                        </h4>
                        <p className="text-xs text-slate-500">{formatRelativeTime(post.createdAt)}</p>
                      </div>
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
                        onClick={async () => {
                          await efadoNexusApi.feed.sharePost(post.id);
                          const url = `${window.location.origin}/hub/nexus-hub/gist-world`;
                          try {
                            if (navigator.share) {
                              await navigator.share({ title: 'EFADO Gist', text: String(post.content || '').slice(0, 120), url });
                            } else {
                              await navigator.clipboard?.writeText(url);
                              setFeedActionMsg('Post link copied to share!');
                            }
                          } catch {}
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-300 text-[#111111] text-xs font-extrabold tracking-[0.3px] shadow-[0_4px_10px_rgba(0,0,0,0.08)] flex items-center gap-1.5 hover:bg-slate-200"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share ({Number(post.shares || 0)})</span>
                      </button>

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
                          <p className="text-xs font-extrabold text-[#111111]">{m.matchedName}</p>
                          <p className="text-[11px] text-slate-600">{m.normalizedPhone}</p>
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
                          <p className="text-xs font-extrabold text-[#111111]">{u.name}</p>
                          <p className="text-[11px] text-slate-600">{u.normalizedPhone}</p>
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

      {renderBottomNav()}
    </div>
  );
};
