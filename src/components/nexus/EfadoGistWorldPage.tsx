import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Bell,
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Flag,
  Globe2,
  Hand,
  Headphones,
  Heart,
  Home,
  Image as ImageIcon,
  Layers,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Mic,
  MicOff,
  MoreHorizontal,
  Play,
  Plus,
  Radio,
  Rocket,
  Search,
  Send,
  Share2,
  ShoppingBag,
  Smile,
  Sparkles,
  SquarePen,
  Tag,
  TrendingUp,
  Tv,
  User as UserIcon,
  UserPlus,
  Users,
  Video,
  VideoOff,
  Vote,
  X,
} from 'lucide-react';
import {
  db,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from '../../firebase';
import { UserProfile } from '../../types';
import { efadoNexusApi, startEfadoWebRtcSession } from '../../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  REACTION_LIST,
  ReactionKey,
  compressNexusImage,
  formatRelativeTime,
} from './nexusTypes';
import { EfadoAiFloatingButton } from './EfadoAiFloatingButton';
import { DailyGistHeroCard } from './DailyGistHeroCard';
import { DailyGistLiveFeed } from './DailyGistLiveFeed';
import { DailyGistYesterdayCard } from './DailyGistYesterdayCard';
import { DailyGistArchive } from './DailyGistArchive';
import { ChooseAndReasonView } from './ChooseAndReasonView';
import { DailyGistAdminModal } from './DailyGistAdminModal';
import {
  getDefaultDailyGist,
  getLagosDateKey,
  isDailyGistAdmin,
  subscribeDailyGist,
  subscribeMyDailyVote,
  type DailyGistChoice,
  type DailyGistDoc,
  type DailyGistVoteDoc,
} from '../../services/dailyGistService';
import { EfadoAiHelpMeWrite } from './EfadoAiHelpMeWrite';

const LazyEfadoAiChatSheet = React.lazy(() => import('./EfadoAiChatSheet'));
const LazyEfadoMomentsRow = React.lazy(() =>
  import('./EfadoMomentsRow').then((m) => ({ default: m.EfadoMomentsRow }))
);
import { boostPost } from '../../services/efadoGrowthApi';

import gistGlobalFeedIcon from '../../assets/images/gist_global_feed_icon_1797420919703.jpg';
import gistGroupsChannelsIcon from '../../assets/images/gist_groups_channels_icon_1797420919892.jpg';
import gistLiveEventsIcon from '../../assets/images/gist_live_events_icon_1797420919584.jpg';
import gistPollsTrendsIcon from '../../assets/images/gist_polls_trends_icon_1797420921047.jpg';
import gistCreatorsRewardsIcon from '../../assets/images/gist_creators_rewards_icon_1797420921257.jpg';
import gistExploreContinentIcon from '../../assets/images/gist_explore_continent_icon_1797420921219.jpg';

export interface EfadoGistWorldPageProps {
  user: UserProfile;
  onBack: () => void;
  onHome?: () => void;
  onNavigate?: (hub: any, subview?: any, extraProps?: any) => void;
  onOpenProfile?: () => void;
  initialTab?: string;
  onReplyMomentInConnect?: (friendUserId: string, friendName: string, snippet: string) => void;
  onOpenShareGistFeed?: () => void;
}

type GistSubPage =
  | 'HOME'
  | 'COMPOSE'
  | 'FEED'
  | 'CONTINENT_STORIES'
  | 'GROUPS'
  | 'LIVE_EVENTS'
  | 'POLLS_TRENDS'
  | 'CREATORS_REWARDS'
  | 'EXPLORE'
  | 'LATEST_POSTS'
  | 'CHOOSE_REASON';

type ContinentName = 'Africa' | 'Asia' | 'Europe' | 'Americas';
type AllContinent = ContinentName | 'Global';

const CONTINENTS: Array<{
  id: ContinentName;
  label: string;
  defaultGists: string;
  ringGradient: string;
  dotColor: string;
  glowHex: string;
}> = [
  {
    id: 'Africa',
    label: 'Africa',
    defaultGists: '2.4M gists',
    ringGradient: 'from-amber-400 via-orange-500 to-purple-600',
    dotColor: 'bg-purple-500',
    glowHex: '#F59E0B',
  },
  {
    id: 'Asia',
    label: 'Asia',
    defaultGists: '1.8M gists',
    ringGradient: 'from-blue-500 via-indigo-500 to-purple-600',
    dotColor: 'bg-indigo-500',
    glowHex: '#A855F7',
  },
  {
    id: 'Europe',
    label: 'Europe',
    defaultGists: '1.2M gists',
    ringGradient: 'from-cyan-400 via-sky-500 to-blue-600',
    dotColor: 'bg-cyan-500',
    glowHex: '#38BDF8',
  },
  {
    id: 'Americas',
    label: 'Americas',
    defaultGists: '1.6M gists',
    ringGradient: 'from-pink-500 via-fuchsia-500 to-purple-600',
    dotColor: 'bg-pink-500',
    glowHex: '#EC4899',
  },
];

const FEELING_OPTIONS = [
  '',
  'Happy 😊',
  'Blessed 🙏',
  'Grateful ❤️',
  'Working 💼',
  'Celebrating 🎉',
  'Market Day 🛍️',
  'Learning 📚',
];

const DEFAULT_FEATURED_POST = {
  id: 'seed_lagos_global_post',
  authorName: 'Adaeze O.',
  authorHandle: '@adaeze',
  continent: 'Africa',
  location: 'Lagos, Nigeria',
  timeLabel: '2m',
  content:
    'Lagos is buzzing today! Young creators are changing the game — proud of our Gist World community. What is happening in your city? 🌍',
  likesCountLabel: '12.4K',
  commentsCountLabel: '1.2K',
  sharesCountLabel: '856',
};

function GlowingEfadoShield({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const boxCls =
    size === 'sm'
      ? 'w-9 h-9 rounded-full'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-xl';
  const textCls = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <div
      className={`${boxCls} bg-gradient-to-br from-[#38BDF8] via-[#6D28D9] to-[#4C1D95] p-[2px] shadow-[0_0_18px_rgba(139,92,246,0.65)] shrink-0 flex items-center justify-center`}
    >
      <div className="w-full h-full rounded-[inherit] bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#1E1B4B] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(56,189,248,0.45),transparent_60%)]" />
        <span className={`${textCls} font-black italic text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.85)] relative z-10`}>
          E
        </span>
      </div>
    </div>
  );
}

function NightEarthGlobeSvg({ continent }: { continent: ContinentName }) {
  const uid = `globe_${continent}`;
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full rounded-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}_ocean`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <radialGradient id={`${uid}_atmos`} cx="50%" cy="50%" r="50%">
          <stop offset="76%" stopColor="transparent" />
          <stop offset="100%" stopColor={continent === 'Europe' ? '#38BDF8' : continent === 'Americas' ? '#EC4899' : '#A855F7'} stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${uid}_ocean)`} />
      {continent === 'Africa' && (
        <g>
          <path d="M24,20 C36,14 58,15 70,26 C77,33 74,47 67,56 C61,66 57,80 48,84 C40,86 35,74 34,63 C33,53 21,49 18,38 C16,29 18,24 24,20 Z" fill="#92400E" opacity="0.92" />
          <path d="M28,25 C38,20 53,22 61,28 C66,34 62,43 56,50 C48,54 38,49 30,40 Z" fill="#D97706" opacity="0.65" />
          <circle cx="34" cy="48" r="2.2" fill="#FDE047" />
          <circle cx="48" cy="36" r="1.8" fill="#FACC15" />
          <circle cx="57" cy="58" r="2" fill="#FDE047" />
          <circle cx="49" cy="76" r="2.1" fill="#FACC15" />
          <circle cx="40" cy="24" r="1.6" fill="#FEF08A" />
        </g>
      )}
      {continent === 'Asia' && (
        <g>
          <path d="M20,26 C35,16 62,15 78,28 C84,36 78,52 68,58 C57,64 47,68 38,61 C28,54 16,42 20,26 Z" fill="#581C87" opacity="0.9" />
          <path d="M55,58 C64,56 72,62 76,72 C70,76 60,72 55,58 Z" fill="#7E22CE" opacity="0.8" />
          <circle cx="40" cy="48" r="2.2" fill="#FDE047" />
          <circle cx="56" cy="40" r="2.1" fill="#C084FC" />
          <circle cx="71" cy="38" r="2.3" fill="#FDE047" />
          <circle cx="62" cy="56" r="1.8" fill="#E879F9" />
          <circle cx="32" cy="42" r="1.6" fill="#FACC15" />
        </g>
      )}
      {continent === 'Europe' && (
        <g>
          <path d="M26,46 C30,31 44,20 62,22 C74,25 78,38 71,51 C63,60 45,62 32,57 C25,54 24,50 26,46 Z" fill="#1E3A8A" opacity="0.92" />
          <path d="M35,28 C44,18 58,18 66,26 C57,33 44,34 35,28 Z" fill="#0284C7" opacity="0.75" />
          <circle cx="38" cy="44" r="2.2" fill="#7DD3FC" />
          <circle cx="49" cy="42" r="2.3" fill="#BAE6FD" />
          <circle cx="59" cy="47" r="2" fill="#38BDF8" />
          <circle cx="44" cy="52" r="1.8" fill="#E0F2FE" />
          <circle cx="56" cy="34" r="1.7" fill="#7DD3FC" />
        </g>
      )}
      {continent === 'Americas' && (
        <g>
          <path d="M24,18 C36,14 52,20 56,31 C57,39 46,45 43,50 C52,54 66,61 63,74 C59,84 48,87 43,79 C39,69 39,58 34,48 C25,41 18,28 24,18 Z" fill="#701A75" opacity="0.9" />
          <circle cx="38" cy="28" r="2.2" fill="#FDE047" />
          <circle cx="46" cy="34" r="2.1" fill="#F472B6" />
          <circle cx="54" cy="64" r="2.3" fill="#FDE047" />
          <circle cx="48" cy="74" r="1.8" fill="#FB7185" />
          <circle cx="33" cy="38" r="1.6" fill="#FDBA74" />
        </g>
      )}
      <circle cx="50" cy="50" r="49" fill={`url(#${uid}_atmos)`} />
      <ellipse cx="34" cy="24" rx="22" ry="10" fill="white" opacity="0.1" transform="rotate(-20 34 24)" />
    </svg>
  );
}

function LagosSkylineIllustration() {
  return (
    <div className="w-full h-36 sm:h-44 rounded-xl overflow-hidden relative bg-gradient-to-b from-[#312E81] via-[#C2410C] to-[#F59E0B]">
      <svg viewBox="0 0 400 150" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="lagosSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="48%" stopColor="#9333EA" stopOpacity="0.65" />
            <stop offset="75%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
          <linearGradient id="lagosWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
        </defs>
        <rect width="400" height="106" fill="url(#lagosSky)" />
        <circle cx="290" cy="76" r="24" fill="#FEF08A" opacity="0.65" />
        {/* Skyline silhouettes with glowing windows */}
        <path
          d="M0,106 L0,82 L18,82 L18,64 L36,64 L36,78 L54,78 L54,50 L78,50 L78,74 L104,74 L104,58 L128,58 L128,44 L152,44 L152,68 L182,68 L182,36 L208,36 L208,64 L232,64 L232,48 L256,48 L256,72 L288,72 L288,54 L314,54 L314,68 L345,68 L345,46 L372,46 L372,70 L400,70 L400,106 Z"
          fill="#0F172A"
        />
        {/* Golden window lights */}
        <g fill="#FDE047" opacity="0.85">
          <rect x="60" y="58" width="4" height="4" />
          <rect x="68" y="66" width="4" height="4" />
          <rect x="134" y="52" width="4" height="5" />
          <rect x="142" y="62" width="4" height="5" />
          <rect x="188" y="44" width="5" height="5" />
          <rect x="197" y="56" width="5" height="5" />
          <rect x="188" y="68" width="5" height="5" />
          <rect x="238" y="56" width="4" height="5" />
          <rect x="352" y="54" width="4" height="5" />
          <rect x="360" y="64" width="4" height="5" />
        </g>
        {/* Lagoon water + city light reflections */}
        <rect y="106" width="400" height="44" fill="url(#lagosWater)" />
        <g fill="#FDBA74" opacity="0.45">
          <rect x="60" y="112" width="12" height="2" rx="1" />
          <rect x="134" y="116" width="18" height="2" rx="1" />
          <rect x="186" y="112" width="22" height="3" rx="1.5" />
          <rect x="275" y="114" width="32" height="3" rx="1.5" />
          <rect x="190" y="124" width="16" height="2" rx="1" />
          <rect x="280" y="128" width="24" height="2" rx="1" />
        </g>
      </svg>
    </div>
  );
}

export const EfadoGistWorldPage: React.FC<EfadoGistWorldPageProps> = ({
  user,
  onBack,
  onHome,
  onNavigate,
  onOpenProfile,
  initialTab,
  onReplyMomentInConnect,
  onOpenShareGistFeed,
}) => {
  const [boostTargetPost, setBoostTargetPost] = useState<any | null>(null);
  const [boostBusy, setBoostBusy] = useState(false);
  const [showMoreGist, setShowMoreGist] = useState(false);
  const [showSponsorModal, setShowSponsorModal] = useState(false);
  const [showHomeSearch, setShowHomeSearch] = useState(false);
  const [dailyGist, setDailyGist] = useState<DailyGistDoc>(() =>
    getDefaultDailyGist(getLagosDateKey())
  );
  const [myDailyVote, setMyDailyVote] = useState<DailyGistVoteDoc | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<DailyGistChoice>('A');
  const [showDailyGistAdmin, setShowDailyGistAdmin] = useState(false);

  const handleBoostPost = async (payWith: 'coins' | 'naira') => {
    if (!boostTargetPost?.id || !user?.uid) return;
    setBoostBusy(true);
    try {
      await boostPost({ postId: boostTargetPost.id, userId: user.uid, payWith });
      setActionMsg(`🚀 Post boosted for 24 hours (${payWith === 'coins' ? '500 Coins' : '₦500 Naira Wallet'})!`);
      setBoostTargetPost(null);
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not boost post.');
    } finally {
      setBoostBusy(false);
    }
  };

  const [subPage, setSubPage] = useState<GistSubPage>(() => {
    if (initialTab === 'GROUPS') return 'GROUPS';
    if (initialTab === 'FEED') return 'FEED';
    if (initialTab === 'LIVE') return 'LIVE_EVENTS';
    if (initialTab === 'STORIES') return 'CONTINENT_STORIES';
    return 'HOME';
  });

  // Shared Navigation / Filter States
  const [selectedContinent, setSelectedContinent] = useState<AllContinent>('Africa');
  const [feedViewFilter, setFeedViewFilter] = useState<'ALL' | 'WATCH' | 'SAVED' | 'MARKETPLACE' | 'NOTIFICATIONS' | 'PAGES' | 'FRIENDS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any | null>(null);
  const [searchingGlobal, setSearchingGlobal] = useState(false);

  // Realtime Firestore Data
  const [posts, setPosts] = useState<any[]>([]);
  const [extraPosts, setExtraPosts] = useState<any[]>([]);
  const [pageCursor, setPageCursor] = useState<any>(null);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);

  const [groups, setGroups] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [liveRooms, setLiveRooms] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [myProfileDoc, setMyProfileDoc] = useState<any>(null);

  // Backend REST overview / creators / trends / explore state
  const [overviewData, setOverviewData] = useState<any>(null);
  const [creatorsData, setCreatorsData] = useState<any>(null);
  const [pollsTrendsData, setPollsTrendsData] = useState<any>(null);
  const [exploreData, setExploreData] = useState<any>(null);
  const [claimingRewardId, setClaimingRewardId] = useState<string | null>(null);

  // Post Composer State
  const [postText, setPostText] = useState('');
  const [postCategory, setPostCategory] = useState('GENERAL');
  const [postContinent, setPostContinent] = useState<AllContinent>('Africa');
  const [postImage, setPostImage] = useState('');
  const [feeling, setFeeling] = useState('');
  const [locationTag, setLocationTag] = useState('');
  const [tagFriendsInput, setTagFriendsInput] = useState('');
  const [showExtraMeta, setShowExtraMeta] = useState(false);

  const [showPollFields, setShowPollFields] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [showEventFields, setShowEventFields] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');

  const [showMarketFields, setShowMarketFields] = useState(false);
  const [marketTitle, setMarketTitle] = useState('');
  const [marketPrice, setMarketPrice] = useState('');
  const [marketCondition, setMarketCondition] = useState('Brand New');

  const [composerError, setComposerError] = useState<string | null>(null);
  const [composerStatus, setComposerStatus] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showEfadoAiSheet, setShowEfadoAiSheet] = useState(false);

  // Quick Poll Creator on POLLS_TRENDS page
  const [quickPollQ, setQuickPollQ] = useState('');
  const [quickPollA, setQuickPollA] = useState('');
  const [quickPollB, setQuickPollB] = useState('');

  // Comments & Replies & Translations & Share
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [replyingToMap, setReplyingToMap] = useState<Record<string, { id: string; authorName: string } | null>>({});
  const [translatedPosts, setTranslatedPosts] = useState<Record<string, { lang: string; text: string }>>({});
  const [translatingPostId, setTranslatingPostId] = useState<string | null>(null);
  const [shareModalPost, setShareModalPost] = useState<any | null>(null);
  const [shareCaption, setShareCaption] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [seedPostLiked, setSeedPostLiked] = useState(false);

  // Marketplace seller inline chat modal
  const [chatSellerTarget, setChatSellerTarget] = useState<{ sellerId: string; sellerName: string; itemTitle: string } | null>(null);
  const [sellerMsgText, setSellerMsgText] = useState('');

  // Groups, Channels, Pages, Stories Creation State
  const [groupsTabKind, setGroupsTabKind] = useState<'GROUPS' | 'CHANNELS' | 'PAGES'>('GROUPS');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupCat, setNewGroupCat] = useState('Community');
  const [newGroupPrivacy, setNewGroupPrivacy] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [newGroupRules, setNewGroupRules] = useState('Be kind, verify deals carefully, and no spam.');
  const [newGroupAdminsOnly, setNewGroupAdminsOnly] = useState(false);
  const [inviteGroupTarget, setInviteGroupTarget] = useState<any | null>(null);

  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');

  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageCat] = useState('Business');
  const [newPageBio, setNewPageBio] = useState('');
  const [newStoryCaption, setNewStoryCaption] = useState('');
  const [newStoryPhoto, setNewStoryPhoto] = useState('');
  const [activeStoryViewer, setActiveStoryViewer] = useState<any | null>(null);

  // Live & Events + Streaming State (Video + Audio + Instant Replay)
  const [activeLiveId, setActiveLiveId] = useState<string | null>(null);
  const [activeLiveMode, setActiveLiveMode] = useState<'VIDEO' | 'AUDIO_PODCAST'>('VIDEO');
  const [activeLiveRole, setActiveLiveRole] = useState<'host' | 'viewer'>('host');
  const [liveTitleInput, setLiveTitleInput] = useState('');
  const [liveContinent, setLiveContinent] = useState<ContinentName>('Africa');
  const [liveConnStatus, setLiveConnStatus] = useState<string>('idle');
  const [liveMuted, setLiveMuted] = useState(false);
  const [liveCamOff, setLiveCamOff] = useState(false);
  const [liveHardwareFallback, setLiveHardwareFallback] = useState(false);
  const [liveComments, setLiveComments] = useState<any[]>([]);
  const [liveCommentDraft, setLiveCommentDraft] = useState('');
  const [liveReplayBlob, setLiveReplayBlob] = useState<Blob | null>(null);
  const [liveReplayPreviewUrl, setLiveReplayPreviewUrl] = useState<string>('');
  const [endedLiveMeta, setEndedLiveMeta] = useState<{ liveId: string; title: string; mode: 'VIDEO' | 'AUDIO_PODCAST' } | null>(null);
  const [savingReplay, setSavingReplay] = useState(false);
  const [playingReplayRoom, setPlayingReplayRoom] = useState<any | null>(null);
  const [liveStartedAtMs, setLiveStartedAtMs] = useState<number>(0);

  const rtcRef = useRef<Awaited<ReturnType<typeof startEfadoWebRtcSession>> | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  // Subscribe to Firestore collections in realtime
  useEffect(() => {
    const unsubs: Array<() => void> = [];

    unsubs.push(
      onSnapshot(query(collection(db, 'social_posts'), limit(50)), (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a: any, b: any) => {
          const ta = a.createdAt?.seconds || (a.createdAtIso ? Date.parse(a.createdAtIso) / 1000 : 0);
          const tb = b.createdAt?.seconds || (b.createdAtIso ? Date.parse(b.createdAtIso) / 1000 : 0);
          return tb - ta;
        });
        setPosts(items);
        if (snap.docs.length > 0 && !pageCursor) {
          setPageCursor(snap.docs[snap.docs.length - 1]);
        }
      })
    );

    unsubs.push(
      onSnapshot(query(collection(db, 'gist_groups'), limit(80)), (snap) => {
        setGroups(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
    );

    unsubs.push(
      onSnapshot(query(collection(db, 'channels'), limit(60)), (snap) => {
        setChannels(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
    );

    unsubs.push(
      onSnapshot(query(collection(db, 'nexus_pages'), limit(80)), (snap) => {
        setPages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
    );

    unsubs.push(
      onSnapshot(query(collection(db, 'nexus_stories'), limit(60)), (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setStories(items);
      })
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'ad_listings'), where('status', '==', 'active'), limit(40)),
        (snap) => {
          setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      )
    );

    unsubs.push(
      onSnapshot(query(collection(db, 'lives'), limit(40)), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setLiveRooms(list);
      })
    );

    unsubs.push(
      onSnapshot(query(collection(db, 'users'), limit(60)), (snap) => {
        setAllUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
      })
    );

    if (user?.uid && user.uid !== 'guest-preview') {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'efado_notifications'), where('userId', '==', user.uid), limit(40)),
          (snap) => {
            setNotifications(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        )
      );
      unsubs.push(
        onSnapshot(doc(db, 'users', user.uid), (snap) => {
          if (snap.exists()) setMyProfileDoc({ uid: snap.id, ...snap.data() });
        })
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user?.uid]);

  // Subscribe to live Daily Gist & the current user's own daily vote
  useEffect(() => {
    const dateKey = getLagosDateKey();
    const unsubGist = subscribeDailyGist(dateKey, setDailyGist);
    const unsubVote = subscribeMyDailyVote(dateKey, user?.uid, setMyDailyVote);
    return () => {
      unsubGist();
      unsubVote();
    };
  }, [user?.uid]);

  // Fetch Overview API on mount and page changes
  useEffect(() => {
    efadoNexusApi.gistWorld
      .getOverview()
      .then((res) => setOverviewData(res))
      .catch(() => {});
  }, [subPage]);

  // Fetch page-specific REST API data when opening a subpage
  useEffect(() => {
    if (subPage === 'CREATORS_REWARDS') {
      efadoNexusApi.gistWorld.fetchCreators().then(setCreatorsData).catch(() => {});
    } else if (subPage === 'POLLS_TRENDS') {
      efadoNexusApi.gistWorld.fetchPollsTrends(selectedContinent === 'Global' ? undefined : selectedContinent).then(setPollsTrendsData).catch(() => {});
    } else if (subPage === 'EXPLORE') {
      const target = selectedContinent === 'Global' ? 'Africa' : selectedContinent;
      efadoNexusApi.gistWorld.exploreContinent(target).then(setExploreData).catch(() => {});
    } else if (subPage === 'LIVE_EVENTS') {
      efadoNexusApi.gistWorld.fetchLiveEvents().catch(() => {});
    } else if (subPage === 'CONTINENT_STORIES') {
      efadoNexusApi.gistWorld.fetchStories(selectedContinent === 'Global' ? undefined : selectedContinent).catch(() => {});
    } else if (subPage === 'GROUPS') {
      efadoNexusApi.gistWorld.fetchGroups().catch(() => {});
    }
  }, [subPage, selectedContinent]);

  // Live comments stream subscription
  useEffect(() => {
    if (!activeLiveId) {
      setLiveComments([]);
      return;
    }
    const unsub = onSnapshot(
      query(collection(db, 'live_comments'), where('liveId', '==', activeLiveId), limit(80)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a: any, b: any) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
        setLiveComments(list);
      }
    );
    return () => unsub();
  }, [activeLiveId]);

  useEffect(() => {
    return () => {
      rtcRef.current?.stop().catch(() => {});
      if (liveReplayPreviewUrl) {
        try {
          URL.revokeObjectURL(liveReplayPreviewUrl);
        } catch {}
      }
    };
  }, []);

  const combinedPosts = useMemo(() => {
    const map = new Map<string, any>();
    [...posts, ...extraPosts].forEach((p) => {
      if (p?.id) map.set(p.id, p);
    });
    const arr = Array.from(map.values());
    arr.sort((a: any, b: any) => {
      const ta = a.createdAt?.seconds || (a.createdAtIso ? Date.parse(a.createdAtIso) / 1000 : 0);
      const tb = b.createdAt?.seconds || (b.createdAtIso ? Date.parse(b.createdAtIso) / 1000 : 0);
      return tb - ta;
    });
    return arr;
  }, [posts, extraPosts]);

  const blockedSet = useMemo(
    () => new Set<string>(Array.isArray(myProfileDoc?.blockedUsers) ? myProfileDoc.blockedUsers : []),
    [myProfileDoc]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedPosts.filter((p) => {
      if (blockedSet.has(p.authorId || p.userId)) return false;
      if (subPage === 'FEED' && selectedContinent !== 'Global') {
        const pCont = p.continent || '';
        const pLoc = String(p.location || '').toLowerCase();
        const matchesCont =
          pCont === selectedContinent ||
          (selectedContinent === 'Africa' && !pCont && /lagos|abuja|nigeria|ghana|kenya|africa/.test(pLoc));
        if (pCont && !matchesCont) return false;
      }
      if (feedViewFilter === 'SAVED') {
        if (!Array.isArray(p.savedBy) || !p.savedBy.includes(user.uid)) return false;
      }
      if (feedViewFilter === 'WATCH') {
        const hasMediaStream =
          Array.isArray(p.media) && p.media.some((m: any) => m.type === 'video' || m.type === 'audio');
        if (!hasMediaStream && p.category !== 'LIVE_REPLAY' && !String(p.content || '').toLowerCase().includes('video')) {
          return false;
        }
      }
      if (feedViewFilter === 'MARKETPLACE') {
        if (!p.marketplaceItem && p.category !== 'MARKETPLACE') return false;
      }
      if (!q) return true;
      return (
        String(p.content || '').toLowerCase().includes(q) ||
        String(p.authorName || p.ownerName || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.location || '').toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const nowMs = Date.now();
      const aBoosted = Boolean(a.boosted && Number(a.boostExpiresAtMs || 0) > nowMs) ? 1 : 0;
      const bBoosted = Boolean(b.boosted && Number(b.boostExpiresAtMs || 0) > nowMs) ? 1 : 0;
      return bBoosted - aBoosted;
    });
  }, [combinedPosts, searchQuery, subPage, selectedContinent, feedViewFilter, user.uid, blockedSet]);

  const discoveredPeople = useMemo(() => {
    const map = new Map<string, { uid: string; name: string; photo?: string; postsCount: number }>();
    allUsers.forEach((u) => {
      if (!u.uid || u.uid === user.uid || blockedSet.has(u.uid)) return;
      map.set(u.uid, {
        uid: u.uid,
        name: u.displayName || u.fullName || 'EFADO Member',
        photo: u.photoURL || '',
        postsCount: 0,
      });
    });
    combinedPosts.forEach((p) => {
      const uid = p.authorId || p.userId;
      if (!uid || uid === user.uid || blockedSet.has(uid)) return;
      const existing = map.get(uid);
      map.set(uid, {
        uid,
        name: existing?.name || p.authorName || p.ownerName || 'EFADO Member',
        photo: existing?.photo || p.authorPhoto || '',
        postsCount: (existing?.postsCount || 0) + 1,
      });
    });
    return Array.from(map.values());
  }, [allUsers, combinedPosts, user.uid, blockedSet]);

  const latestGlobalPost = combinedPosts[0] || null;
  const eventPosts = useMemo(() => combinedPosts.filter((p) => Boolean(p.event)), [combinedPosts]);
  const pollPosts = useMemo(() => combinedPosts.filter((p) => Boolean(p.poll && Array.isArray(p.poll.options))), [combinedPosts]);

  const myFriends: string[] = Array.isArray(myProfileDoc?.friends) ? myProfileDoc.friends : [];
  const myFollowing: string[] = Array.isArray(myProfileDoc?.following) ? myProfileDoc.following : [];
  const reqsIn: string[] = Array.isArray(myProfileDoc?.friendRequestsIn) ? myProfileDoc.friendRequestsIn : [];
  const reqsOut: string[] = Array.isArray(myProfileDoc?.friendRequestsOut) ? myProfileDoc.friendRequestsOut : [];
  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  const continentDisplayStats = useMemo(() => {
    const apiList: any[] = Array.isArray(overviewData?.continentStats) ? overviewData.continentStats : [];
    const map = new Map<string, string>();
    apiList.forEach((c) => {
      if (c?.continent && c?.gistsLabel) map.set(c.continent, c.gistsLabel);
    });
    return map;
  }, [overviewData]);

  // Handlers
  const handleGlobalSearch = async (term: string) => {
    setSearchQuery(term);
    if (!term.trim()) {
      setSearchResults(null);
      return;
    }
    setSearchingGlobal(true);
    try {
      const res = await efadoNexusApi.gistWorld.searchGlobal(term.trim());
      setSearchResults(res);
    } catch {
      setSearchResults(null);
    } finally {
      setSearchingGlobal(false);
    }
  };

  const handleLoadMorePosts = async () => {
    if (loadingMorePosts || !hasMorePosts) return;
    setLoadingMorePosts(true);
    try {
      const res = await efadoNexusApi.feed.fetchPostsPage(pageCursor, 20);
      if (res.items.length > 0) {
        setExtraPosts((prev) => [...prev, ...res.items]);
      }
      setPageCursor(res.lastDoc);
      setHasMorePosts(res.hasMore);
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not load more posts.');
    } finally {
      setLoadingMorePosts(false);
    }
  };

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressNexusImage(file);
      setPostImage(compressed);
    } catch {
      setComposerError('Could not process the selected photo.');
    }
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setComposerError(null);
    setComposerStatus(null);
    setIsPublishing(true);
    try {
      const pollPayload =
        showPollFields && pollQuestion.trim() && pollOpt1.trim() && pollOpt2.trim()
          ? {
              question: pollQuestion.trim(),
              options: [
                { label: pollOpt1.trim(), votes: [] },
                { label: pollOpt2.trim(), votes: [] },
              ],
            }
          : undefined;
      const eventPayload =
        showEventFields && eventTitle.trim()
          ? {
              title: eventTitle.trim(),
              date: eventDate.trim() || 'Upcoming',
              location: eventLocation.trim() || 'EFADO Online',
              rsvps: {},
            }
          : undefined;
      const marketplaceItem =
        showMarketFields && marketTitle.trim() && Number(marketPrice) > 0
          ? {
              title: marketTitle.trim(),
              price: Number(marketPrice),
              condition: marketCondition,
            }
          : undefined;
      const taggedFriends = tagFriendsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await efadoNexusApi.gistWorld.createGlobalPost(user, {
        content: postText,
        continent: postContinent,
        category: marketplaceItem ? 'MARKETPLACE' : postCategory,
        feeling: feeling || undefined,
        location: locationTag.trim() || undefined,
        taggedFriends: taggedFriends.length > 0 ? taggedFriends : undefined,
        media: postImage ? [{ type: 'image', url: postImage }] : [],
        poll: pollPayload,
        event: eventPayload,
        marketplaceItem,
      });

      setPostText('');
      setPostImage('');
      setFeeling('');
      setLocationTag('');
      setTagFriendsInput('');
      setShowExtraMeta(false);
      setShowPollFields(false);
      setPollQuestion('');
      setPollOpt1('');
      setPollOpt2('');
      setShowEventFields(false);
      setEventTitle('');
      setEventDate('');
      setEventLocation('');
      setShowMarketFields(false);
      setMarketTitle('');
      setMarketPrice('');
      setComposerStatus('Your post is live on EFADO Gist World!');
      setActionMsg('Your gist is live on EFADO Gist World!');
      setSelectedContinent(postContinent);
      setFeedViewFilter('ALL');
      setSubPage('FEED');
    } catch (err: any) {
      setComposerError(err?.message || 'Not sent, please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleReact = async (post: any, reaction: ReactionKey) => {
    try {
      await efadoNexusApi.feed.reactToPost(user, post.id, reaction, post.reactions || {});
    } catch (err: any) {
      setActionMsg(err?.message || 'Not sent, please try again.');
    }
  };

  const handleSendComment = async (postId: string) => {
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    const parent = replyingToMap[postId];
    try {
      await efadoNexusApi.feed.addComment(user, postId, text, parent?.id);
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      setReplyingToMap((prev) => ({ ...prev, [postId]: null }));
    } catch (err: any) {
      setActionMsg(err?.message || 'Not sent, please try again.');
    }
  };

  const handleTranslatePost = async (
    post: any,
    lang: 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa' | 'french'
  ) => {
    setTranslatingPostId(post.id);
    try {
      const translated = await efadoNexusApi.extra.translateText(String(post.content || ''), lang);
      setTranslatedPosts((prev) => ({ ...prev, [post.id]: { lang, text: translated } }));
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not translate right now.');
    } finally {
      setTranslatingPostId(null);
    }
  };

  const handleStartWebRtcLive = async (mode: 'VIDEO' | 'AUDIO_PODCAST') => {
    try {
      const title =
        liveTitleInput.trim() ||
        `${user.displayName || 'Creator'} ${mode === 'AUDIO_PODCAST' ? 'Live Audio Room' : 'Live Video'}`;
      const liveId = await efadoNexusApi.live.startLive(user, {
        hub: 'gist-world',
        mode,
        continent: liveContinent,
        title,
      });
      setActiveLiveId(liveId);
      setActiveLiveMode(mode);
      setActiveLiveRole('host');
      setLiveStartedAtMs(Date.now());
      setEndedLiveMeta(null);
      setLiveReplayBlob(null);
      if (liveReplayPreviewUrl) {
        URL.revokeObjectURL(liveReplayPreviewUrl);
        setLiveReplayPreviewUrl('');
      }
      setLiveHardwareFallback(false);

      try {
        const session = await startEfadoWebRtcSession(
          {
            collectionName: 'lives',
            sessionId: liveId,
            role: 'host',
            video: mode === 'VIDEO',
            quality: 'medium',
            recordReplay: true,
          },
          {
            onLocalStream: (stream) => {
              if (localVideoRef.current) localVideoRef.current.srcObject = stream;
            },
            onRemoteStream: (stream) => {
              if (remoteVideoRef.current) remoteVideoRef.current.srcObject = stream;
            },
            onStatus: (st) => setLiveConnStatus(st),
          }
        );
        rtcRef.current = session;
        setActionMsg(`You are LIVE (${mode === 'AUDIO_PODCAST' ? 'Audio Room' : 'Video'}) on EFADO Gist World!`);
      } catch {
        // Fallback: Keep live room + live chat + hearts open even if device has no mic/cam hardware
        setLiveHardwareFallback(true);
        setLiveConnStatus('connected');
        setActionMsg('Live room started with real-time chat & hearts (camera/mic hardware unavailable on this device).');
      }
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not start live room.');
    }
  };

  const handleJoinWebRtcLive = async (room: any) => {
    try {
      const roomMode: 'VIDEO' | 'AUDIO_PODCAST' =
        room.mode === 'AUDIO_PODCAST' ? 'AUDIO_PODCAST' : 'VIDEO';
      setActiveLiveId(room.id || room.liveId);
      setActiveLiveMode(roomMode);
      setActiveLiveRole(room.hostId === user.uid ? 'host' : 'viewer');
      setLiveHardwareFallback(false);
      const session = await startEfadoWebRtcSession(
        {
          collectionName: 'lives',
          sessionId: room.id || room.liveId,
          role: room.hostId === user.uid ? 'host' : 'viewer',
          video: roomMode === 'VIDEO',
        },
        {
          onLocalStream: (stream) => {
            if (localVideoRef.current) localVideoRef.current.srcObject = stream;
          },
          onRemoteStream: (stream) => {
            if (remoteVideoRef.current) remoteVideoRef.current.srcObject = stream;
          },
          onStatus: (st) => setLiveConnStatus(st),
        }
      );
      rtcRef.current = session;
    } catch (err: any) {
      setLiveHardwareFallback(true);
      setLiveConnStatus('connected');
      setActionMsg(err?.message || 'Joined live room in interactive chat mode.');
    }
  };

  const handleEndWebRtcLive = async () => {
    if (!activeLiveId) return;
    try {
      const roomObj = liveRooms.find((r) => r.id === activeLiveId || r.liveId === activeLiveId);
      const blob = await rtcRef.current?.stop();
      rtcRef.current = null;
      if (activeLiveRole === 'host') {
        await efadoNexusApi.live.endLive(user, activeLiveId);
        const mode: 'VIDEO' | 'AUDIO_PODCAST' =
          roomObj?.mode === 'AUDIO_PODCAST' || activeLiveMode === 'AUDIO_PODCAST'
            ? 'AUDIO_PODCAST'
            : 'VIDEO';
        setEndedLiveMeta({ liveId: activeLiveId, title: roomObj?.title || 'Gist World Live', mode });
        setLiveReplayBlob(blob || null);
        if (blob) {
          setLiveReplayPreviewUrl(URL.createObjectURL(blob));
        }
      }
      setActiveLiveId(null);
      setLiveConnStatus('ended');
      setActionMsg(activeLiveRole === 'host' ? 'Live broadcast ended. Preview and save your replay below!' : 'Left live stream.');
    } catch (err: any) {
      setActionMsg(err?.message || 'Only host can end live.');
    }
  };

  const handleSaveReplay = async () => {
    if (!endedLiveMeta) return;
    setSavingReplay(true);
    try {
      const isAudio = endedLiveMeta.mode === 'AUDIO_PODCAST';
      let replayUrl = '';
      if (liveReplayBlob) {
        const mime = liveReplayBlob.type || (isAudio ? 'audio/webm' : 'video/webm');
        const ext = isAudio ? 'webm' : 'webm';
        const file = new File([liveReplayBlob], `${endedLiveMeta.liveId}.${ext}`, { type: mime });
        replayUrl = await efadoNexusApi.upload.uploadMedia(user, file, 'vibes');
      }
      await efadoNexusApi.live.saveReplay(user, {
        liveId: endedLiveMeta.liveId,
        hub: 'gist-world',
        title: endedLiveMeta.title,
        videoUrl: replayUrl,
        mediaType: isAudio ? 'audio' : 'video',
        continent: liveContinent,
      });
      setEndedLiveMeta(null);
      setLiveReplayBlob(null);
      if (liveReplayPreviewUrl) {
        URL.revokeObjectURL(liveReplayPreviewUrl);
        setLiveReplayPreviewUrl('');
      }
      setActionMsg('Live Replay saved to Gist World Feed & Past Broadcasts!');
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not save replay.');
    } finally {
      setSavingReplay(false);
    }
  };

  const handleClaimReward = async (rewardId: string) => {
    setClaimingRewardId(rewardId);
    try {
      const res = await efadoNexusApi.gistWorld.claimReward(user, rewardId);
      setActionMsg(res.message || 'Creator reward credited to your EFADO Coin Wallet!');
      const updated = await efadoNexusApi.gistWorld.fetchCreators();
      setCreatorsData(updated);
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not claim reward.');
    } finally {
      setClaimingRewardId(null);
    }
  };

  const handleBottomNav = (tab: 'HOME' | 'GIST' | 'SELL' | 'ADVERTS' | 'PROFILE') => {
    if (tab === 'HOME') {
      if (onHome) onHome();
      else onBack();
    } else if (tab === 'GIST') {
      setSubPage('HOME');
      setFeedViewFilter('ALL');
    } else if (tab === 'SELL') {
      if (onNavigate) onNavigate('ADVERTISING', 'SELL');
      else {
        setShowMarketFields(true);
        setSubPage('COMPOSE');
      }
    } else if (tab === 'ADVERTS') {
      if (onNavigate) onNavigate('ADVERTISING', 'ADVERT');
      else {
        setFeedViewFilter('MARKETPLACE');
        setSubPage('FEED');
      }
    } else if (tab === 'PROFILE') {
      if (onOpenProfile) onOpenProfile();
      else onBack();
    }
  };

  // Helper to render any post card cleanly inside FEED / POLLS / EXPLORE
  const renderPostCard = (post: any) => {
    const reactionsMap: Record<string, string[]> = post.reactions || {};
    const myReaction = REACTION_LIST.find((r) => reactionsMap[r.key]?.includes(user.uid));
    const isSaved = Array.isArray(post.savedBy) && post.savedBy.includes(user.uid);
    const commentsList = Array.isArray(post.comments) ? post.comments : [];
    const topComments = commentsList.filter((c: any) => !c.parentCommentId);
    const replyTargets = commentsList.filter((c: any) => Boolean(c.parentCommentId));
    const translated = translatedPosts[post.id];

    return (
      <article
        key={post.id}
        className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3.5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <GlowingEfadoShield size="sm" />
            <div>
              <h3 className={`text-sm sm:text-base flex items-center gap-1.5 ${NEXUS_HEADING_CLASS}`}>
                <span>{post.authorName || post.ownerName || 'EFADO Member'}</span>
                <BadgeCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                {Boolean(post.boosted && Number(post.boostExpiresAtMs || 0) > Date.now()) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black uppercase">
                    <Rocket className="w-3 h-3" />
                    Boosted
                  </span>
                )}
                {post.feeling && (
                  <span className="text-xs font-semibold text-[#6D28D9]">is feeling {post.feeling}</span>
                )}
              </h3>
              <p className="text-xs text-slate-500">
                {post.authorHandle || `@${String(post.authorName || 'member').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14)}`}
                {post.continent ? ` · ${post.continent}` : ''}
                {` · ${formatRelativeTime(post.createdAt || post.createdAtIso)}`}
                {post.location ? ` · 📍 ${post.location}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {(post.authorId === user.uid || post.ownerId === user.uid || post.userId === user.uid) &&
              !Boolean(post.boosted && Number(post.boostExpiresAtMs || 0) > Date.now()) && (
                <button
                  type="button"
                  onClick={() => setBoostTargetPost(post)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black transition cursor-pointer"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Boost - ₦500 / 24h</span>
                  <span className="sm:hidden">Boost</span>
                </button>
              )}
            <select
              aria-label="Translate post"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleTranslatePost(post, e.target.value as any);
              }}
              className="min-h-[36px] px-2 py-1 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-[#5B21B6]"
            >
              <option value="">{translatingPostId === post.id ? '...' : '🌐 Translate'}</option>
              <option value="english">English</option>
              <option value="pidgin">Pidgin</option>
              <option value="yoruba">Yoruba</option>
              <option value="igbo">Igbo</option>
              <option value="hausa">Hausa</option>
              <option value="french">French</option>
            </select>

            <button
              onClick={() =>
                efadoNexusApi.feed
                  .toggleSavePost(user, post.id, isSaved)
                  .catch((e) => setActionMsg(e.message))
              }
              className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs flex items-center gap-1 border ${
                isSaved ? NEXUS_BTN_PRIMARY : 'bg-slate-100 border-slate-200 text-slate-800 font-bold'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-800 whitespace-pre-wrap leading-relaxed">
          {post.content}
        </p>

        {translated && (
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-slate-800">
            <span className="font-extrabold uppercase text-[#5B21B6]">EFADO Translate ({translated.lang}): </span>
            <span>{translated.text}</span>
          </div>
        )}

        {Array.isArray(post.taggedFriends) && post.taggedFriends.length > 0 && (
          <p className="text-xs font-semibold text-[#5B21B6] flex items-center gap-1">
            <Tag className="w-3.5 h-3.5" />
            <span>With: {post.taggedFriends.join(', ')}</span>
          </p>
        )}

        {post.marketplaceItem && (
          <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>
                🛍️ {post.marketplaceItem.title} — ₦{Number(post.marketplaceItem.price || 0).toLocaleString()}
              </p>
              <p className="text-xs text-slate-600">{post.marketplaceItem.condition || 'Available on EFADO'}</p>
            </div>
            <button
              onClick={() => {
                setChatSellerTarget({
                  sellerId: post.authorId || post.userId || 'seller',
                  sellerName: post.authorName || 'Seller',
                  itemTitle: post.marketplaceItem.title,
                });
                setSellerMsgText(`Hi ${post.authorName || ''}, I want to buy "${post.marketplaceItem.title}"!`);
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
            >
              Chat Seller
            </button>
          </div>
        )}

        {post.event && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
            <p className="text-sm font-bold text-amber-900">Event: {post.event.title}</p>
            <p className="text-xs text-amber-800">
              {post.event.date} · {post.event.location}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(['YES', 'MAYBE', 'NO'] as const).map((choice) => {
                const rsvps: Record<string, string> = post.event?.rsvps || {};
                const count = Object.values(rsvps).filter((v) => v === choice).length;
                const picked = rsvps[user.uid] === choice;
                const label = choice === 'YES' ? 'Going' : choice === 'MAYBE' ? 'Maybe' : "Can't Go";
                return (
                  <button
                    key={choice}
                    onClick={() =>
                      efadoNexusApi.feed.rsvpEvent(user, post.id, post.event, choice).catch((e) => setActionMsg(e.message))
                    }
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs ${
                      picked ? NEXUS_BTN_PRIMARY : 'bg-white border border-amber-300 text-slate-800 font-bold'
                    }`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {Array.isArray(post.media) &&
          post.media.map((m: any, idx: number) =>
            m.type === 'video' ? (
              <video key={`${post.id}_m_${idx}`} src={m.url} controls className="w-full max-h-80 rounded-2xl bg-slate-900" />
            ) : m.type === 'audio' ? (
              <div key={`${post.id}_m_${idx}`} className="p-3 rounded-2xl bg-purple-50 border border-purple-200">
                <p className="text-xs font-bold text-[#5B21B6] mb-1.5">🎧 Audio Stream Replay</p>
                <audio src={m.url} controls className="w-full" />
              </div>
            ) : (
              <img key={`${post.id}_m_${idx}`} src={m.url} alt="Post attachment" className="w-full max-h-96 rounded-2xl object-cover border border-slate-100" />
            )
          )}

        {post.poll && Array.isArray(post.poll.options) && (
          <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
            <p className="text-sm font-bold text-slate-900">{post.poll.question}</p>
            {(() => {
              const totalVotes = post.poll.options.reduce(
                (acc: number, o: any) => acc + (Array.isArray(o.votes) ? o.votes.length : 0),
                0
              );
              return post.poll.options.map((opt: any, idx: number) => {
                const votes = Array.isArray(opt.votes) ? opt.votes : [];
                const voted = votes.includes(user.uid);
                const pct = totalVotes > 0 ? Math.round((votes.length / totalVotes) * 100) : 0;
                return (
                  <button
                    key={`${post.id}_poll_${idx}`}
                    onClick={() =>
                      efadoNexusApi.feed
                        .votePoll(user, post.id, post.poll, idx)
                        .catch((e) => setActionMsg(e.message))
                    }
                    className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-sm font-semibold flex items-center justify-between ${
                      voted
                        ? `bg-[#6D28D9] text-white border-[#6D28D9] ${NEXUS_BTN_SHADOW}`
                        : 'bg-white text-slate-800 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="text-xs font-bold">
                      {votes.length} ({pct}%)
                    </span>
                  </button>
                );
              });
            })()}
          </div>
        )}

        {/* Reactions Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          {REACTION_LIST.map((r) => {
            const count =
              (reactionsMap[r.key] || []).length +
              (r.key === 'Like' && Array.isArray(post.likes) ? post.likes.length : 0);
            const isSelected = myReaction?.key === r.key;
            return (
              <button
                key={r.key}
                onClick={() => handleReact(post, r.key)}
                className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 border transition-colors ${
                  isSelected
                    ? `${NEXUS_BTN_PRIMARY} border-[#0F4C8C]`
                    : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
                }`}
              >
                <span>{r.emoji}</span>
                <span>{r.key}</span>
                {count > 0 && <span className="font-extrabold">({count})</span>}
              </button>
            );
          })}

          <button
            onClick={() => setOpenCommentsPostId((cur) => (cur === post.id ? null : post.id))}
            className={`min-h-[36px] px-3 py-1 rounded-xl text-xs flex items-center gap-1 ml-auto ${NEXUS_BTN_DARK}`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Comment ({commentsList.length})</span>
          </button>

          <button
            onClick={() => {
              setShareModalPost(post);
              setShareCaption('');
            }}
            className={`min-h-[36px] px-3 py-1 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_GREEN}`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share ({Number(post.shares || 0)})</span>
          </button>
        </div>

        {/* Threaded Comments Drawer */}
        {openCommentsPostId === post.id && (
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {topComments.length === 0 ? (
                <p className="text-xs text-slate-500">No comments yet. Say hello!</p>
              ) : (
                topComments.map((c: any, ci: number) => {
                  const children = replyTargets.filter((rc: any) => rc.parentCommentId === c.id);
                  return (
                    <div key={c.id || `tc_${ci}`} className="space-y-1.5">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-900">{c.authorName || c.user}</p>
                          <button
                            onClick={() =>
                              setReplyingToMap((prev) => ({
                                ...prev,
                                [post.id]: { id: c.id, authorName: c.authorName || c.user || 'Member' },
                              }))
                            }
                            className="text-[11px] font-bold text-[#6D28D9] hover:underline"
                          >
                            Reply
                          </button>
                        </div>
                        <p className="text-sm text-slate-700">{c.text}</p>
                      </div>
                      {children.map((ch: any, idx: number) => (
                        <div key={ch.id || `ch_${idx}`} className="ml-5 p-2 rounded-xl bg-purple-50 border border-purple-100">
                          <p className="text-xs font-bold text-[#5B21B6]">{ch.authorName || ch.user}</p>
                          <p className="text-xs text-slate-800">{ch.text}</p>
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </div>

            {replyingToMap[post.id] && (
              <div className="flex items-center justify-between px-3 py-1 rounded-xl bg-purple-100 text-xs font-bold text-[#5B21B6]">
                <span>Replying to {replyingToMap[post.id]?.authorName}</span>
                <button onClick={() => setReplyingToMap((p) => ({ ...p, [post.id]: null }))}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={commentDrafts[post.id] || ''}
                onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                placeholder={replyingToMap[post.id] ? 'Write a threaded reply...' : 'Write a comment...'}
                className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm"
              />
              <button
                onClick={() => handleSendComment(post.id)}
                className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm ${NEXUS_BTN_PRIMARY}`}
              >
                Send
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  // Subpage Title Metadata
  const subPageMeta: Record<Exclude<GistSubPage, 'HOME'>, { title: string; subtitle: string }> = {
    COMPOSE: { title: 'Write Gist', subtitle: 'Share your voice with the world' },
    FEED: { title: 'Global Feed', subtitle: 'Posts from around the world' },
    CONTINENT_STORIES: { title: `${selectedContinent} Stories`, subtitle: 'Trending voices across continents' },
    GROUPS: { title: 'Groups and Channels', subtitle: 'Communities & pages worldwide' },
    LIVE_EVENTS: { title: 'Live and Events', subtitle: 'Go live, join events & watch replays' },
    POLLS_TRENDS: { title: 'Polls and Trends', subtitle: 'Vote and see what is trending worldwide' },
    CREATORS_REWARDS: { title: 'Creators and Rewards', subtitle: 'Earn EFADO Coins, connect & grow' },
    EXPLORE: { title: 'Explore by Continent', subtitle: 'Africa, Asia, Europe & Americas' },
    LATEST_POSTS: { title: 'Latest Global Posts', subtitle: 'Featured and recent posts worldwide' },
    CHOOSE_REASON: { title: 'Choose and Reason', subtitle: 'Share your voice on today’s question' },
  };

  const canEditDailyGist =
    isDailyGistAdmin(user) || String(myProfileDoc?.role || '').toLowerCase() === 'admin';
  const unreadNotifsCount = notifications.filter((n) => !n.isRead).length;

  const featuredLikeCount = latestGlobalPost
    ? Object.values(latestGlobalPost.reactions || {}).reduce(
        (sum: number, arr: any) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ) + (Array.isArray(latestGlobalPost.likes) ? latestGlobalPost.likes.length : 0)
    : seedPostLiked
      ? 12401
      : 12400;

  const featuredCommentCount = latestGlobalPost
    ? Array.isArray(latestGlobalPost.comments)
      ? latestGlobalPost.comments.length
      : 0
    : DEFAULT_FEATURED_POST.commentsCountLabel;

  const featuredShareCount = latestGlobalPost
    ? Number(latestGlobalPost.shares || 0)
    : DEFAULT_FEATURED_POST.sharesCountLabel;

  return (
    <div className="nexus-root min-h-screen bg-[#F8F9FB] text-[#111111] pb-24 flex flex-col">
      {/* ==================================================================== */}
      {/* 1. ROYAL PURPLE HEADER (EXACT STRUCTURE FROM REFERENCE IMAGE)        */}
      {/* ==================================================================== */}
      {subPage === 'CHOOSE_REASON' ? (
        <ChooseAndReasonView
          user={user}
          gist={dailyGist}
          initialChoice={selectedChoice}
          existingVote={myDailyVote}
          onBack={() => setSubPage('HOME')}
          onSubmitted={({ choice }) => {
            setActionMsg(`Your vote for Option ${choice} and reason were saved for today!`);
          }}
        />
      ) : subPage === 'HOME' ? (
        <header className="sticky top-0 z-30 bg-[#4B0082] text-white px-4 py-3 shadow-[0_6px_20px_rgba(75,0,130,0.24)] pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to EFADO Nexus Hub"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              </button>
              <div className="w-9 h-9 rounded-[10px] bg-[#FFC107]/15 border border-[#FFC107]/60 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/efado_nexus_hub_192.png"
                  alt="EFADO"
                  className="w-7 h-7 rounded-[6px] object-cover"
                />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="block text-sm sm:text-base font-black tracking-tight text-white truncate">
                  EFADO
                </span>
                <span className="block text-[9px] font-extrabold tracking-[0.14em] text-[#FFC107] uppercase truncate">
                  Gist World
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowHomeSearch((s) => !s)}
                aria-label="Search Gist World"
                className="w-9 h-9 rounded-full hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFeedViewFilter('NOTIFICATIONS');
                  setSubPage('FEED');
                }}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FFC107] text-[#1E0E33] text-[9px] font-black flex items-center justify-center tabular-nums">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {showHomeSearch && (
            <div className="max-w-3xl mx-auto mt-2.5 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    setFeedViewFilter('ALL');
                    setSubPage('FEED');
                  }
                }}
                placeholder="Search gist, people, groups..."
                className="flex-1 min-h-[40px] px-3.5 rounded-[12px] bg-white text-[#1E0E33] placeholder-slate-500 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setFeedViewFilter('ALL');
                  setSubPage('FEED');
                }}
                className="min-h-[40px] px-4 rounded-[12px] bg-[#FFC107] text-[#1E0E33] text-xs font-extrabold cursor-pointer"
              >
                Go
              </button>
            </div>
          )}
        </header>
      ) : (
        /* SUBPAGE STICKY HEADER */
        <header className="sticky top-0 z-30 bg-[#4B0082] text-white px-4 py-3 shadow-md">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSubPage('HOME')}
                aria-label="Back to Gist World"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              </button>
              <GlowingEfadoShield size="sm" />
              <div>
                <h1 className="text-base sm:text-lg font-extrabold leading-tight">
                  {subPageMeta[subPage].title}
                </h1>
                <p className="text-[11px] text-purple-100">{subPageMeta[subPage].subtitle}</p>
              </div>
            </div>

            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-purple-200 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleGlobalSearch(e.target.value)}
                placeholder="Search gist, people, groups..."
                className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs sm:text-sm text-white placeholder-purple-200 focus:outline-none focus:bg-white/25"
              />
            </div>
          </div>
        </header>
      )}

      {/* Toast / Feedback Banner */}
      {actionMsg && (
        <div className="max-w-3xl w-full mx-auto px-3.5 pt-3">
          <div className="p-3 rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] text-[#3730A3] text-xs sm:text-sm font-bold flex items-center justify-between shadow-sm">
            <span>{actionMsg}</span>
            <button onClick={() => setActionMsg(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MAIN OVERVIEW SCREEN (MATCHES REFERENCE SCREENSHOT PERFECTLY)        */}
      {/* ==================================================================== */}
      {subPage === 'HOME' && (
        <main className="max-w-3xl w-full mx-auto px-4 pt-3.5 pb-8 space-y-3.5">
          {/* 1. White Rounded Container with 5 Continent Circles (Matches Image 1) */}
          <section
            aria-label="Continents"
            className="rounded-[18px] bg-white border border-purple-100 shadow-[0_6px_18px_rgba(75,0,130,0.06)] px-2.5 py-3 grid grid-cols-5 gap-1.5 sm:gap-3"
          >
            {CONTINENTS.map((cont) => (
              <button
                key={cont.id}
                type="button"
                onClick={() => {
                  setSelectedContinent(cont.id);
                  setSubPage('CONTINENT_STORIES');
                }}
                className="flex flex-col items-center text-center group active:scale-95 transition cursor-pointer min-w-0"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-[#4B0082] to-[#FFC107] shadow-xs">
                  <div className="w-full h-full rounded-full bg-[#120424] overflow-hidden">
                    <NightEarthGlobeSvg continent={cont.id} />
                  </div>
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-[#1E0E33] mt-1 truncate max-w-full">
                  {cont.label}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setSelectedContinent('Global');
                setFeedViewFilter('ALL');
                setSubPage('FEED');
              }}
              className="flex flex-col items-center text-center group active:scale-95 transition cursor-pointer min-w-0"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-[#FFC107] to-[#4B0082] shadow-xs">
                <div className="w-full h-full rounded-full bg-[#4B0082] text-[#FFC107] flex items-center justify-center">
                  <Globe2 className="w-6 h-6" />
                </div>
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-[#1E0E33] mt-1 truncate max-w-full">
                Global
              </span>
            </button>
          </section>

          {/* 2. Hero Card: Today's Big Question (Real Firestore Data + Live Vote % + Admin Edit) */}
          <DailyGistHeroCard
            variant="hero"
            question={dailyGist.question}
            optionALabel={dailyGist.optionALabel}
            optionBLabel={dailyGist.optionBLabel}
            imageAUrl={dailyGist.imageAUrl}
            imageBUrl={dailyGist.imageBUrl}
            votesA={dailyGist.votesA}
            votesB={dailyGist.votesB}
            userVoteChoice={myDailyVote?.choice ?? null}
            isAdmin={canEditDailyGist}
            onEditAdmin={() => setShowDailyGistAdmin(true)}
            onChooseA={() => {
              setSelectedChoice('A');
              setSubPage('CHOOSE_REASON');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onChooseB={() => {
              setSelectedChoice('B');
              setSubPage('CHOOSE_REASON');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* 2b. Phase 3A/3B: Live Gist Feed (Today's Vote Reasons, Likes & Replies) */}
          <DailyGistLiveFeed
            dateKey={dailyGist.dateKey}
            user={user}
            isAdmin={canEditDailyGist}
          />

          {/* 2c. Phase 4A: Yesterday's Answer + Admin Draft/Approve Panel */}
          <DailyGistYesterdayCard
            user={user}
            isAdmin={canEditDailyGist}
            showAdminPanel
          />

          {/* 2d. Phase 4A: Past Days Archive (newest first, limit 30) */}
          <DailyGistArchive todayDateKey={dailyGist.dateKey} user={user} />

          {/* 3. Sponsor Line (Matches Image 1 & 2) */}
          <section className="rounded-[16px] bg-white border border-purple-100 shadow-[0_6px_18px_rgba(75,0,130,0.06)] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">
                Sponsored by{' '}
                <span className="font-extrabold text-[#1E0E33]">
                  {dailyGist.sponsorName || 'Available for Sponsor'}
                </span>
              </p>
              <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                {dailyGist.sponsorTagline || 'Community • Culture • Conversation'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSponsorModal(true)}
              className="min-h-[38px] px-3.5 rounded-full bg-white hover:bg-[#F3E8FF] border border-[#4B0082]/40 text-[#4B0082] text-xs font-extrabold whitespace-nowrap cursor-pointer shrink-0 inline-flex items-center gap-1"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Sponsor / Donate</span>
            </button>
          </section>

          {/* 4. Write Gist Row Button (Purple-bordered matching Image 1 right phone) */}
          <button
            type="button"
            onClick={() => setSubPage('COMPOSE')}
            className="w-full min-h-[54px] px-4 py-3 rounded-[16px] bg-white hover:bg-[#F8F5FC] border-2 border-[#4B0082] text-[#1E0E33] font-extrabold text-sm sm:text-base shadow-[0_6px_16px_rgba(75,0,130,0.08)] flex items-center justify-between gap-2 active:scale-[0.99] transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <SquarePen className="w-5 h-5 text-[#4B0082]" />
              <span>Write Gist</span>
            </span>
            <ChevronRight className="w-5 h-5 text-[#4B0082]" />
          </button>

          {/* 5. More in Gist World Dropdown */}
          <section
            aria-label="More in Gist World"
            className="rounded-[16px] bg-white border border-slate-200 shadow-[0_6px_18px_rgba(75,0,130,0.06)] overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={showMoreGist}
              onClick={() => setShowMoreGist((v) => !v)}
              className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F4FA] transition cursor-pointer"
            >
              <div>
                <p className="text-sm sm:text-base font-extrabold text-[#4B0082]">
                  More in Gist World
                </p>
                <p className="text-xs text-slate-600 font-medium">
                  Global Feed, Groups, Live, Creators, Latest Posts, Share Gist feed
                </p>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#4B0082]/10 text-[#4B0082] flex items-center justify-center shrink-0">
                {showMoreGist ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </span>
            </button>

            {showMoreGist && (
              <div className="border-t border-slate-100 divide-y divide-slate-100">
                {[
                  {
                    id: 'global-feed',
                    label: 'Global Feed',
                    subtitle: 'Posts from around the world',
                    icon: Globe2,
                    onClick: () => {
                      setSelectedContinent('Global');
                      setFeedViewFilter('ALL');
                      setSubPage('FEED');
                    },
                  },
                  {
                    id: 'groups',
                    label: 'Groups and Channels',
                    subtitle: 'Communities and pages worldwide',
                    icon: Users,
                    onClick: () => setSubPage('GROUPS'),
                  },
                  {
                    id: 'live-events',
                    label: 'Live and Events',
                    subtitle: 'Go live, join events and replays',
                    icon: Radio,
                    onClick: () => setSubPage('LIVE_EVENTS'),
                  },
                  {
                    id: 'creators-rewards',
                    label: 'Creators and Rewards',
                    subtitle: 'Earn EFADO Coins and grow',
                    icon: Award,
                    onClick: () => setSubPage('CREATORS_REWARDS'),
                  },
                  {
                    id: 'latest-posts',
                    label: 'Latest Global Posts',
                    subtitle: 'Featured global post and recent updates',
                    icon: Megaphone,
                    onClick: () => setSubPage('LATEST_POSTS'),
                  },
                  {
                    id: 'share-gist-feed',
                    label: 'Share Gist feed',
                    subtitle: 'Write, browse For You, Trending, Marketplace and Live',
                    icon: MessageSquare,
                    onClick: () => {
                      if (onOpenShareGistFeed) onOpenShareGistFeed();
                      else setSubPage('FEED');
                    },
                  },
                  {
                    id: 'polls-trends',
                    label: 'Polls and Trends',
                    subtitle: 'Vote and see what is trending',
                    icon: TrendingUp,
                    onClick: () => setSubPage('POLLS_TRENDS'),
                  },
                  {
                    id: 'explore',
                    label: 'Explore by Continent',
                    subtitle: 'Africa, Asia, Europe and Americas',
                    icon: Compass,
                    onClick: () => {
                      setSelectedContinent('Africa');
                      setSubPage('EXPLORE');
                    },
                  },
                ].map((item) => {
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
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: LATEST GLOBAL POSTS (Moved off Screen 2 landing)            */}
      {/* ==================================================================== */}
      {subPage === 'LATEST_POSTS' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-4">
          <section className="rounded-[16px] bg-white border border-slate-200 shadow-md overflow-hidden">
            <div className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#4B0082]">
                  Featured Global Post
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {(latestGlobalPost?.location || DEFAULT_FEATURED_POST.location)} ·{' '}
                  {latestGlobalPost
                    ? formatRelativeTime(latestGlobalPost.createdAt || latestGlobalPost.createdAtIso)
                    : DEFAULT_FEATURED_POST.timeLabel}
                </span>
              </div>

              <div
                onClick={() => setSubPage('FEED')}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <GlowingEfadoShield size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-extrabold text-[#1E0E33] truncate">
                      {latestGlobalPost?.authorName || latestGlobalPost?.ownerName || DEFAULT_FEATURED_POST.authorName}
                    </span>
                    <BadgeCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {latestGlobalPost?.authorHandle || DEFAULT_FEATURED_POST.authorHandle} ·{' '}
                    {latestGlobalPost?.continent || DEFAULT_FEATURED_POST.continent}
                  </p>
                </div>
              </div>

              <p
                onClick={() => setSubPage('FEED')}
                className="text-sm text-slate-800 leading-relaxed cursor-pointer"
              >
                {latestGlobalPost?.content || DEFAULT_FEATURED_POST.content}
              </p>

              <div
                onClick={() => setSubPage('FEED')}
                className="relative rounded-[12px] overflow-hidden cursor-pointer"
              >
                {latestGlobalPost?.media?.[0]?.url ? (
                  latestGlobalPost.media[0].type === 'video' ? (
                    <video src={latestGlobalPost.media[0].url} controls className="w-full max-h-56 bg-slate-900" />
                  ) : (
                    <img
                      src={latestGlobalPost.media[0].url}
                      alt={latestGlobalPost.location || 'Global Post'}
                      referrerPolicy="no-referrer"
                      className="w-full h-44 object-cover"
                    />
                  )
                ) : (
                  <LagosSkylineIllustration />
                )}
                <div className="absolute bottom-2 left-2 bg-slate-900/70 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#FFC107]" />
                  <span>{latestGlobalPost?.location || DEFAULT_FEATURED_POST.location}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-100 divide-x divide-slate-100 bg-white">
              <button
                type="button"
                onClick={() => {
                  if (latestGlobalPost) handleReact(latestGlobalPost, 'Like');
                  else setSeedPostLiked((v) => !v);
                }}
                className="py-3 flex flex-col items-center justify-center hover:bg-slate-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E0E33] tabular-nums">
                  <Heart
                    className={`w-4 h-4 ${
                      seedPostLiked || latestGlobalPost?.reactions?.Like?.includes(user.uid)
                        ? 'text-rose-500 fill-rose-500'
                        : 'text-rose-500'
                    }`}
                  />
                  <span>
                    {latestGlobalPost ? featuredLikeCount : seedPostLiked ? '12.4K+' : DEFAULT_FEATURED_POST.likesCountLabel}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">Like</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (latestGlobalPost) setOpenCommentsPostId(latestGlobalPost.id);
                  setSubPage('FEED');
                }}
                className="py-3 flex flex-col items-center justify-center hover:bg-slate-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E0E33] tabular-nums">
                  <MessageCircle className="w-4 h-4 text-[#4B0082]" />
                  <span>{featuredCommentCount}</span>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">Comment</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShareModalPost(latestGlobalPost || DEFAULT_FEATURED_POST);
                  setShareCaption('');
                }}
                className="py-3 flex flex-col items-center justify-center hover:bg-slate-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E0E33] tabular-nums">
                  <Share2 className="w-4 h-4 text-emerald-700" />
                  <span>{featuredShareCount}</span>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">Share</span>
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={() => {
              setSelectedContinent('Global');
              setFeedViewFilter('ALL');
              setSubPage('FEED');
            }}
            className="w-full min-h-[48px] rounded-[12px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-bold text-sm cursor-pointer"
          >
            Open Full Global Feed
          </button>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: COMPOSE (WRITE GIST)                                        */}
      {/* ==================================================================== */}
      {subPage === 'COMPOSE' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          <form
            onSubmit={handlePublishPost}
            className="p-4 sm:p-6 rounded-3xl bg-white border border-purple-200 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create Global Post</h2>
              <div className="flex flex-wrap gap-2">
                <select
                  value={postContinent}
                  onChange={(e) => setPostContinent(e.target.value as AllContinent)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-xs sm:text-sm font-bold text-[#4C1D95]"
                >
                  <option value="Africa">🌍 Africa</option>
                  <option value="Asia">🌏 Asia</option>
                  <option value="Europe">🌍 Europe</option>
                  <option value="Americas">🌎 Americas</option>
                  <option value="Global">🌐 Global</option>
                </select>
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm font-bold text-slate-800"
                >
                  <option value="GENERAL">General Gist</option>
                  <option value="BUSINESS">Business & Trade</option>
                  <option value="TECH">Tech & Ideas</option>
                  <option value="FAMILY">Family & Faith</option>
                  <option value="LOCAL">Local News</option>
                </select>
              </div>
            </div>

            <textarea
              rows={4}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder={`Share your voice with the world, ${user.displayName || 'friend'}...`}
              className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#6D28D9]"
            />
            <EfadoAiHelpMeWrite
              userId={user.uid || 'guest-preview'}
              draftText={postText}
              onUseSuggestion={(polished) => setPostText(polished)}
            />

            {postImage && (
              <div className="relative inline-block">
                <img src={postImage} alt="Preview" className="h-40 rounded-2xl object-cover border border-purple-200" />
                <button
                  type="button"
                  onClick={() => setPostImage('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-white text-slate-800 shadow"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {showExtraMeta && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
                >
                  <option value="">Feeling / Activity (Optional)</option>
                  {FEELING_OPTIONS.filter(Boolean).map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={locationTag}
                  onChange={(e) => setLocationTag(e.target.value)}
                  placeholder="Location Check-in (e.g. Lagos, Nigeria)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={tagFriendsInput}
                  onChange={(e) => setTagFriendsInput(e.target.value)}
                  placeholder="Tag friends (comma separated)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
                />
              </div>
            )}

            {showPollFields && (
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Poll question..."
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pollOpt1}
                    onChange={(e) => setPollOpt1(e.target.value)}
                    placeholder="Option 1"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                  />
                  <input
                    type="text"
                    value={pollOpt2}
                    onChange={(e) => setPollOpt2(e.target.value)}
                    placeholder="Option 2"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                  />
                </div>
              </div>
            )}

            {showEventFields && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="Event title"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                />
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="Date & time (e.g. Sat 4pm)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                />
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Location or Online link"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                />
              </div>
            )}

            {showMarketFields && (
              <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={marketTitle}
                  onChange={(e) => setMarketTitle(e.target.value)}
                  placeholder="Item name to sell"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-orange-200 text-sm"
                />
                <input
                  type="number"
                  value={marketPrice}
                  onChange={(e) => setMarketPrice(e.target.value)}
                  placeholder="Price in ₦"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-orange-200 text-sm"
                />
                <select
                  value={marketCondition}
                  onChange={(e) => setMarketCondition(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-orange-200 text-sm"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Fairly Used">Fairly Used</option>
                  <option value="Service / Offer">Service / Offer</option>
                </select>
              </div>
            )}

            {composerError && <p className="text-sm font-semibold text-rose-700">{composerError}</p>}
            {composerStatus && <p className="text-sm font-semibold text-emerald-700">{composerStatus}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#0F4C8C] text-[#0F4C8C] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer hover:bg-sky-50">
                  <ImageIcon className="w-4 h-4" />
                  <span>Photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoPick} />
                </label>
                <button
                  type="button"
                  onClick={() => setShowPollFields((v) => !v)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#6D28D9] text-[#6D28D9] text-xs font-extrabold flex items-center gap-1.5 hover:bg-purple-50"
                >
                  <Vote className="w-4 h-4" />
                  <span>Poll</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEventFields((v) => !v)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#B45309] text-[#B45309] text-xs font-extrabold flex items-center gap-1.5 hover:bg-amber-50"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Event</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExtraMeta((v) => !v)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#1E7A46] text-[#1E7A46] text-xs font-extrabold flex items-center gap-1.5 hover:bg-emerald-50"
                >
                  <Smile className="w-4 h-4" />
                  <span>Feeling / Check-in</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMarketFields((v) => !v)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BE123C] text-[#BE123C] text-xs font-extrabold flex items-center gap-1.5 hover:bg-rose-50"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Sell Item</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isPublishing}
                className={`min-h-[44px] px-6 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white disabled:opacity-50 text-sm flex items-center gap-2 ${NEXUS_BTN_SHADOW}`}
              >
                <Send className="w-4 h-4" />
                <span>{isPublishing ? 'Publishing...' : 'Publish Gist'}</span>
              </button>
            </div>
          </form>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: GLOBAL FEED (+ WATCH / SAVED / MARKET / FRIENDS / NOTIFS)   */}
      {/* ==================================================================== */}
      {subPage === 'FEED' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-4">
          <React.Suspense fallback={null}>
            <LazyEfadoMomentsRow
              user={user}
              onReplyInConnect={(friendUserId, friendName, snippet) => {
                if (onReplyMomentInConnect) {
                  onReplyMomentInConnect(friendUserId, friendName, snippet);
                } else {
                  setChatSellerTarget({
                    sellerId: friendUserId,
                    sellerName: friendName,
                    itemTitle: `Moment: ${snippet.slice(0, 60) || 'Photo Moment'}`,
                  });
                  setSellerMsgText(snippet ? `Replying to your Moment: "${snippet.slice(0, 80)}"` : 'Hey! Saw your Moment');
                }
              }}
            />
          </React.Suspense>

          {/* Quick Filter Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'ALL', label: 'All Feed', icon: Globe2 },
                { id: 'WATCH', label: 'Watch & Replays', icon: Tv },
                { id: 'MARKETPLACE', label: 'Marketplace Gist', icon: ShoppingBag },
                { id: 'SAVED', label: 'Saved Posts', icon: Bookmark },
                { id: 'NOTIFICATIONS', label: `Alerts${unreadNotifCount ? ` (${unreadNotifCount})` : ''}`, icon: Bell },
                { id: 'FRIENDS', label: 'People & Friends', icon: Users },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = feedViewFilter === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setFeedViewFilter(t.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap flex items-center gap-1.5 border font-bold ${
                    active
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9] shadow'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-purple-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => setSubPage('COMPOSE')}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap flex items-center gap-1 bg-emerald-600 text-white font-extrabold shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Write Gist</span>
            </button>
          </div>

          {/* Continent Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['Global', 'Africa', 'Asia', 'Europe', 'Americas'] as AllContinent[]).map((c) => (
              <button
                key={c}
                onClick={() => setSelectedContinent(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${
                  selectedContinent === c
                    ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {c === 'Global' ? '🌐 All Continents' : c}
              </button>
            ))}
          </div>

          {/* Global Search Results Preview when typing */}
          {searchQuery.trim() && searchResults && (
            <section className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#4C1D95]">
                  {searchingGlobal ? 'Searching Gist World...' : `Global Search Results for "${searchQuery}"`}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults(null);
                  }}
                  className="text-xs font-bold text-[#6D28D9]"
                >
                  Clear
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Found {searchResults.posts?.length || 0} posts · {searchResults.groups?.length || 0} groups ·{' '}
                {searchResults.people?.length || 0} creators
              </p>
            </section>
          )}

          {feedViewFilter === 'MARKETPLACE' ? (
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listings.map((item) => (
                <div key={item.id} className="p-4 rounded-3xl bg-white border border-orange-200 space-y-3 flex flex-col justify-between shadow-sm">
                  <div>
                    {item.photos?.[0] && (
                      <img src={item.photos[0]} alt={item.title} className="w-full h-40 rounded-2xl object-cover mb-3" />
                    )}
                    <h3 className={`text-base line-clamp-1 ${NEXUS_HEADING_CLASS}`}>{item.title}</h3>
                    <p className="text-sm font-bold text-orange-800 mt-0.5">₦{Number(item.price || 0).toLocaleString()}</p>
                    <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{item.city || item.state || 'Nigeria'}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`/advert/${item.slug || item.id}`}
                      className={`flex-1 min-h-[40px] rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs flex items-center justify-center ${NEXUS_BTN_SHADOW}`}
                    >
                      View Details
                    </a>
                    <button
                      onClick={() => {
                        setChatSellerTarget({
                          sellerId: item.sellerId || item.userId || 'seller',
                          sellerName: item.sellerName || 'EFADO Seller',
                          itemTitle: item.title,
                        });
                        setSellerMsgText(`Hi, I saw "${item.title}" (₦${Number(item.price || 0).toLocaleString()}) on Gist World Marketplace. Is it still available?`);
                      }}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_GREEN}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Chat Seller</span>
                    </button>
                  </div>
                </div>
              ))}
              {filteredPosts.map((p) => renderPostCard(p))}
              {listings.length === 0 && filteredPosts.length === 0 && (
                <div className="col-span-full p-6 rounded-3xl bg-white border border-slate-200 text-sm text-slate-600">
                  No active marketplace listings yet. Use &quot;Write Gist → Sell Item&quot; to list one!
                </div>
              )}
            </section>
          ) : feedViewFilter === 'NOTIFICATIONS' ? (
            <section className="space-y-3">
              {notifications.length === 0 ? (
                <div className="p-6 rounded-3xl bg-white border border-slate-200 text-sm text-slate-600">
                  You are all caught up! Reactions, replies, friend requests, and group invites appear here.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-[12px] flex flex-wrap items-center justify-between gap-2.5 shadow-sm ${
                      n.isRead
                        ? 'bg-[#FFFFFF] border border-[#E5E7EB] text-[#222222]'
                        : 'bg-[#EEF2FF] border border-[#C7D2FE] border-l-4 border-l-[#4F46E5] text-[#111111]'
                    }`}
                  >
                    <div onClick={() => efadoNexusApi.notifications.markAsRead(n.id)} className="cursor-pointer flex-1 min-w-0 space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#4F46E5] text-[#FFFFFF] text-[13px] font-bold">
                        {n.type === 'GROUP_INVITE' ? 'Invite' : n.isRead ? 'Read' : 'New Alert'}
                      </span>
                      <p className="text-[16px] font-bold text-[#111111] leading-snug">{n.title || n.body || n.message}</p>
                      {n.title && <p className="text-[15px] font-medium text-[#222222] leading-snug">{n.body || n.message}</p>}
                      <p className="text-[13px] font-medium text-[#444444]">{formatRelativeTime(n.createdAt || n.createdAtIso)}</p>
                    </div>
                    {n.type === 'GROUP_INVITE' && n.status === 'PENDING' && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, true)}
                          className={`min-h-[44px] px-4 py-2 rounded-[10px] text-[15px] ${NEXUS_BTN_GREEN}`}
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, false)}
                          className={`min-h-[44px] px-4 py-2 rounded-[10px] text-[15px] ${NEXUS_BTN_DARK}`}
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </section>
          ) : feedViewFilter === 'FRIENDS' ? (
            <section className="space-y-4">
              {reqsIn.length > 0 && (
                <div className="p-4 rounded-3xl bg-purple-50 border border-purple-200 space-y-3">
                  <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Incoming Friend Requests ({reqsIn.length})</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {reqsIn.map((reqUid) => {
                      const person = discoveredPeople.find((p) => p.uid === reqUid) || { uid: reqUid, name: 'EFADO Member' };
                      return (
                        <div key={reqUid} className="p-3 rounded-2xl bg-white border border-purple-200 flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">{person.name}</span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => efadoNexusApi.social.friendAction(user, reqUid, person.name, 'ACCEPT').then(() => setActionMsg(`You and ${person.name} are now friends!`))}
                              className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => efadoNexusApi.social.friendAction(user, reqUid, person.name, 'DECLINE')}
                              className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {discoveredPeople.map((person) => {
                  const isFriend = myFriends.includes(person.uid);
                  const isFollowing = myFollowing.includes(person.uid);
                  const isSent = reqsOut.includes(person.uid);
                  return (
                    <div key={person.uid} className="p-4 rounded-3xl bg-white border border-slate-200 space-y-3 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#4C1D95] text-white font-bold flex items-center justify-center text-base shrink-0">
                          {person.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-sm truncate ${NEXUS_HEADING_CLASS}`}>{person.name}</p>
                          <p className="text-xs text-slate-600">{person.postsCount} community updates</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => efadoNexusApi.social.toggleFollow(user, person.uid, person.name, isFollowing)}
                          className={`flex-1 min-h-[36px] px-3 py-1.5 rounded-xl text-xs ${
                            isFollowing ? NEXUS_BTN_DARK : NEXUS_BTN_PRIMARY
                          }`}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <button
                          onClick={() =>
                            efadoNexusApi.social
                              .friendAction(user, person.uid, person.name, isFriend ? 'UNFRIEND' : 'SEND_REQUEST')
                              .then(() => setActionMsg(isFriend ? 'Unfriended.' : `Friend request sent to ${person.name}!`))
                          }
                          className={`flex-1 min-h-[36px] px-3 py-1.5 rounded-xl text-xs ${
                            isFriend ? NEXUS_BTN_DARK : isSent ? 'bg-slate-200 text-slate-800 font-bold' : NEXUS_BTN_GREEN
                          }`}
                        >
                          {isFriend ? 'Friends ✓' : isSent ? 'Requested' : 'Add Friend'}
                        </button>
                        <button
                          onClick={() =>
                            efadoNexusApi.social
                              .friendAction(user, person.uid, person.name, 'BLOCK')
                              .then(() => setActionMsg(`Blocked ${person.name}.`))
                          }
                          className="min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs bg-rose-100 text-[#BE123C] font-bold"
                        >
                          Block
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="space-y-4">
              {filteredPosts.map((post) => renderPostCard(post))}
              {hasMorePosts && feedViewFilter === 'ALL' && (
                <div className="flex justify-center pt-2">
                  <button
                    onClick={handleLoadMorePosts}
                    disabled={loadingMorePosts}
                    className={`min-h-[44px] px-6 py-2 rounded-xl text-sm bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW}`}
                  >
                    {loadingMorePosts ? 'Loading more posts...' : 'Load More Posts'}
                  </button>
                </div>
              )}
              {filteredPosts.length === 0 && (
                <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
                  <p className="text-sm text-slate-600">No posts found for this filter yet.</p>
                  <button
                    onClick={() => setSubPage('COMPOSE')}
                    className="px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-sm font-bold"
                  >
                    Write First Gist
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: CONTINENT STORIES                                           */}
      {/* ==================================================================== */}
      {subPage === 'CONTINENT_STORIES' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          {/* Continent Switcher */}
          <div className="grid grid-cols-4 gap-2">
            {CONTINENTS.map((c) => {
              const active = selectedContinent === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedContinent(c.id)}
                  className={`p-2 rounded-2xl border flex flex-col items-center gap-1 transition ${
                    active ? 'bg-purple-50 border-[#6D28D9] shadow-sm' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr ${c.ringGradient}`}>
                    <NightEarthGlobeSvg continent={c.id} />
                  </div>
                  <span className="text-xs font-extrabold text-[#1E1B4B]">{c.label}</span>
                </button>
              );
            })}
          </div>

          {/* Share a Continent Story */}
          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-purple-200 shadow-sm space-y-3">
            <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Add Story to {selectedContinent}</h2>
            <input
              type="text"
              value={newStoryCaption}
              onChange={(e) => setNewStoryCaption(e.target.value)}
              placeholder={`Share what is trending in ${selectedContinent}...`}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer ${NEXUS_BTN_DARK}`}>
                <ImageIcon className="w-4 h-4" />
                <span>{newStoryPhoto ? 'Photo Ready ✓' : 'Add Story Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setNewStoryPhoto(await compressNexusImage(f));
                  }}
                />
              </label>
              <button
                onClick={async () => {
                  try {
                    await efadoNexusApi.gistWorld.createGlobalStory(user, {
                      caption: newStoryCaption,
                      mediaUrl: newStoryPhoto,
                      continent: selectedContinent,
                    });
                    setNewStoryCaption('');
                    setNewStoryPhoto('');
                    setActionMsg(`Your ${selectedContinent} story is now live!`);
                  } catch (err: any) {
                    setActionMsg(err?.message || 'Not sent, please try again.');
                  }
                }}
                className={`min-h-[42px] px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs ${NEXUS_BTN_SHADOW}`}
              >
                Share Global Story
              </button>
            </div>
          </div>

          {/* Stories Grid */}
          <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {stories
              .filter((st) => !st.continent || selectedContinent === 'Global' || st.continent === selectedContinent)
              .map((st) => (
                <button
                  key={st.id}
                  onClick={() => {
                    setActiveStoryViewer(st);
                    efadoNexusApi.gistWorld.markStoryViewed(st.id).catch(() => {});
                  }}
                  className="text-left rounded-2xl bg-white border border-purple-200 p-3 flex flex-col justify-between gap-2 shadow-sm hover:shadow transition"
                >
                  {st.mediaUrl ? (
                    <img src={st.mediaUrl} alt={st.caption} className="w-full h-32 rounded-xl object-cover" />
                  ) : (
                    <div className="w-full h-32 rounded-xl bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] text-white flex items-center justify-center p-3 text-center text-xs font-bold">
                      {st.caption?.slice(0, 90)}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 truncate">{st.ownerName || st.authorName}</p>
                    <p className="text-[11px] text-slate-500">
                      {st.continent || selectedContinent} · {Number(st.views || 1)} views · {formatRelativeTime(st.createdAt || st.createdAtIso)}
                    </p>
                  </div>
                </button>
              ))}
          </section>

          {stories.filter((st) => !st.continent || st.continent === selectedContinent).length === 0 && (
            <div className="p-6 rounded-3xl bg-white border border-slate-200 text-sm text-slate-600 text-center">
              No stories uploaded for {selectedContinent} yet today — share the first story above!
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: GROUPS, CHANNELS & PAGES                                    */}
      {/* ==================================================================== */}
      {subPage === 'GROUPS' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          <div className="flex gap-2">
            {(
              [
                { id: 'GROUPS', label: `Groups (${groups.length})`, icon: Users },
                { id: 'CHANNELS', label: `Channels (${channels.length})`, icon: Layers },
                { id: 'PAGES', label: `Public Pages (${pages.length})`, icon: Flag },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setGroupsTabKind(tab.id)}
                  className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border ${
                    groupsTabKind === tab.id
                      ? 'bg-[#2563EB] text-white border-[#2563EB] shadow'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {groupsTabKind === 'GROUPS' && (
            <section className="space-y-4">
              <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-3">
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create a Global Gist Group</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Group name"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                  />
                  <input
                    type="text"
                    value={newGroupDesc}
                    onChange={(e) => setNewGroupDesc(e.target.value)}
                    placeholder="Short description"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                  />
                  <select
                    value={newGroupPrivacy}
                    onChange={(e) => setNewGroupPrivacy(e.target.value as 'PUBLIC' | 'PRIVATE')}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm font-semibold"
                  >
                    <option value="PUBLIC">Public Group (Anyone can view)</option>
                    <option value="PRIVATE">Private Group (Invite / Members)</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <input
                    type="text"
                    value={newGroupRules}
                    onChange={(e) => setNewGroupRules(e.target.value)}
                    placeholder="Group rules"
                    className="sm:col-span-2 min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                  />
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-800 px-3 py-2 rounded-xl bg-white border border-emerald-200 min-h-[42px]">
                    <input
                      type="checkbox"
                      checked={newGroupAdminsOnly}
                      onChange={(e) => setNewGroupAdminsOnly(e.target.checked)}
                    />
                    <span>Only Admins Can Post</span>
                  </label>
                </div>
                <button
                  onClick={async () => {
                    try {
                      await efadoNexusApi.gistWorld.createGroupOrChannel(user, {
                        kind: 'GROUP',
                        name: newGroupName,
                        description: newGroupDesc,
                        category: newGroupCat,
                        continent: selectedContinent,
                        privacy: newGroupPrivacy,
                        rules: newGroupRules,
                        onlyAdminsCanPost: newGroupAdminsOnly,
                      });
                      setNewGroupName('');
                      setNewGroupDesc('');
                      setActionMsg('Group created successfully!');
                    } catch (err: any) {
                      setActionMsg(err?.message || 'Not sent, please try again.');
                    }
                  }}
                  className={`min-h-[42px] px-5 py-2 rounded-xl text-sm flex items-center justify-center gap-1.5 ${NEXUS_BTN_GREEN}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Group</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {groups.map((grp) => {
                  const isMember = Array.isArray(grp.members) && grp.members.includes(user.uid);
                  return (
                    <div
                      key={grp.id}
                      className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{grp.name}</h3>
                          <span className="text-[11px] font-bold text-[#1E7A46] bg-emerald-50 px-2.5 py-1 rounded-lg">
                            {grp.memberCount || grp.members?.length || 1} members · {grp.privacy || 'PUBLIC'}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1">{grp.description}</p>
                        {grp.rules && <p className="text-[11px] text-slate-500 mt-1">Rules: {grp.rules}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            efadoNexusApi.feed.joinGroup(user, grp.id, isMember).catch((e) => setActionMsg(e.message))
                          }
                          className={`flex-1 min-h-[40px] px-4 py-2 rounded-xl text-xs ${
                            isMember ? NEXUS_BTN_DARK : NEXUS_BTN_GREEN
                          }`}
                        >
                          {isMember ? 'Joined Group ✓' : 'Join Group'}
                        </button>
                        <button
                          onClick={() => setInviteGroupTarget(grp)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_PRIMARY}`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Invite</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {groupsTabKind === 'CHANNELS' && (
            <section className="space-y-4">
              <div className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Launch Broadcast Channel</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                    placeholder="Channel name (e.g. Lagos Tech Alerts)"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                  />
                  <input
                    type="text"
                    value={newChannelDesc}
                    onChange={(e) => setNewChannelDesc(e.target.value)}
                    placeholder="Channel description"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                  />
                  <button
                    onClick={async () => {
                      try {
                        await efadoNexusApi.gistWorld.createGroupOrChannel(user, {
                          kind: 'CHANNEL',
                          name: newChannelName,
                          description: newChannelDesc,
                          continent: selectedContinent,
                        });
                        setNewChannelName('');
                        setNewChannelDesc('');
                        setActionMsg('Broadcast channel created!');
                      } catch (err: any) {
                        setActionMsg(err?.message || 'Could not create channel.');
                      }
                    }}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                  >
                    Create Channel
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {channels.map((ch) => {
                  const isFollowing = Array.isArray(ch.followers) && ch.followers.includes(user.uid);
                  return (
                    <div key={ch.id} className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{ch.name}</h3>
                        <span className="text-xs font-bold text-[#2563EB] bg-sky-50 px-2.5 py-1 rounded-lg">
                          {ch.followerCount || ch.followers?.length || 1} followers
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">{ch.description}</p>
                      <button
                        onClick={() =>
                          efadoNexusApi.connect.toggleFollowChannel(user, ch.id, isFollowing).catch((e) => setActionMsg(e.message))
                        }
                        className={`min-h-[40px] w-full rounded-xl text-xs ${
                          isFollowing ? NEXUS_BTN_DARK : NEXUS_BTN_PRIMARY
                        }`}
                      >
                        {isFollowing ? 'Following Channel ✓' : 'Follow Channel'}
                      </button>
                    </div>
                  );
                })}
                {channels.length === 0 && (
                  <div className="col-span-full p-6 rounded-3xl bg-white border border-slate-200 text-sm text-slate-600">
                    No channels created yet. Launch the first EFADO Broadcast Channel above!
                  </div>
                )}
              </div>
            </section>
          )}

          {groupsTabKind === 'PAGES' && (
            <section className="space-y-4">
              <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 space-y-3">
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create a Public Page</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newPageTitle}
                    onChange={(e) => setNewPageTitle(e.target.value)}
                    placeholder="Page name (brand, ministry, club)"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                  />
                  <input
                    type="text"
                    value={newPageBio}
                    onChange={(e) => setNewPageBio(e.target.value)}
                    placeholder="What is your page about?"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                  />
                  <button
                    onClick={async () => {
                      try {
                        await efadoNexusApi.feed.createPage(user, newPageTitle, newPageCat, newPageBio);
                        setNewPageTitle('');
                        setNewPageBio('');
                        setActionMsg('Your Public Page is now live.');
                      } catch (err: any) {
                        setActionMsg(err?.message || 'Not sent, please try again.');
                      }
                    }}
                    className={`min-h-[42px] px-5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs ${NEXUS_BTN_SHADOW}`}
                  >
                    Launch Page
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pages.map((pg) => {
                  const isFollowing = Array.isArray(pg.followers) && pg.followers.includes(user.uid);
                  return (
                    <div key={pg.id} className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{pg.title}</h3>
                        <span className="text-xs font-bold text-[#B45309] bg-amber-50 px-2.5 py-1 rounded-lg">
                          {pg.followers?.length || 1} followers
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">{pg.bio}</p>
                      <button
                        onClick={() =>
                          efadoNexusApi.feed.toggleFollowPage(user, pg.id, isFollowing).catch((e) => setActionMsg(e.message))
                        }
                        className={`min-h-[40px] w-full rounded-xl text-xs ${
                          isFollowing ? NEXUS_BTN_DARK : `bg-[#B45309] hover:bg-[#92400E] text-white ${NEXUS_BTN_SHADOW}`
                        }`}
                      >
                        {isFollowing ? 'Following Page ✓' : 'Follow Page'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: LIVE & EVENTS STREAMING (VIDEO, AUDIO, REPLAYS, EVENTS)     */}
      {/* ==================================================================== */}
      {subPage === 'LIVE_EVENTS' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          {/* Go Live Broadcast Panel */}
          <section className="p-5 rounded-3xl bg-rose-50 border border-rose-200 space-y-3">
            <div>
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Go Live & Stream Globally (Video, Audio & Playback)</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Broadcast live video or audio podcasts across continents with live chat, hearts, hand raise & instant replay playback.
              </p>
            </div>

            {!activeLiveId ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={liveTitleInput}
                    onChange={(e) => setLiveTitleInput(e.target.value)}
                    placeholder="Stream title (e.g. Global Creators Townhall)"
                    className="sm:col-span-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-sm"
                  />
                  <select
                    value={liveContinent}
                    onChange={(e) => setLiveContinent(e.target.value as ContinentName)}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-rose-200 text-sm font-bold text-slate-800"
                  >
                    <option value="Africa">🌍 Africa</option>
                    <option value="Asia">🌏 Asia</option>
                    <option value="Europe">🌍 Europe</option>
                    <option value="Americas">🌎 Americas</option>
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleStartWebRtcLive('VIDEO')}
                    className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] text-white text-xs sm:text-sm flex items-center justify-center gap-2 ${NEXUS_BTN_SHADOW}`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Go Live Video + Audio</span>
                  </button>
                  <button
                    onClick={() => handleStartWebRtcLive('AUDIO_PODCAST')}
                    className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm flex items-center justify-center gap-2 ${NEXUS_BTN_SHADOW}`}
                  >
                    <Headphones className="w-4 h-4" />
                    <span>Go Live Audio Podcast</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white border border-rose-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase text-white bg-[#BE123C] px-3 py-1 rounded-lg animate-pulse">
                      ● LIVE {activeLiveMode === 'AUDIO_PODCAST' ? 'AUDIO' : 'VIDEO'} ({liveConnStatus})
                    </span>
                    <span className="text-xs font-bold text-slate-600">{liveContinent}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLiveRole === 'host' && (
                      <>
                        <button
                          onClick={() => {
                            const next = !liveMuted;
                            setLiveMuted(next);
                            rtcRef.current?.setMuted(next);
                          }}
                          className={`min-h-[36px] px-3 py-1 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                        >
                          {liveMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                          <span>{liveMuted ? 'Unmute' : 'Mute'}</span>
                        </button>
                        {activeLiveMode === 'VIDEO' && (
                          <>
                            <button
                              onClick={() => {
                                const next = !liveCamOff;
                                setLiveCamOff(next);
                                rtcRef.current?.setCameraEnabled(!next);
                              }}
                              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                            >
                              {liveCamOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                              <span>{liveCamOff ? 'Cam On' : 'Cam Off'}</span>
                            </button>
                            <button
                              onClick={() => rtcRef.current?.flipCamera().catch(() => {})}
                              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                            >
                              Flip Cam
                            </button>
                          </>
                        )}
                      </>
                    )}
                    <button
                      onClick={() => efadoNexusApi.live.likeLive(user, activeLiveId).catch(() => {})}
                      className={`min-h-[36px] px-3 py-1 rounded-xl text-xs bg-[#BE123C] text-white ${NEXUS_BTN_SHADOW}`}
                    >
                      ❤️ Heart
                    </button>
                    {activeLiveRole === 'viewer' && (
                      <button
                        onClick={() => efadoNexusApi.live.raiseHand(user, activeLiveId, true).then(() => setActionMsg('Hand raised to speak!')).catch(() => {})}
                        className="min-h-[36px] px-3 py-1 rounded-xl text-xs bg-amber-500 text-white font-bold flex items-center gap-1"
                      >
                        <Hand className="w-3.5 h-3.5" />
                        <span>Hand</span>
                      </button>
                    )}
                    <button
                      onClick={handleEndWebRtcLive}
                      className={`min-h-[36px] px-3.5 py-1 rounded-xl text-xs bg-slate-900 text-white ${NEXUS_BTN_SHADOW}`}
                    >
                      {activeLiveRole === 'host' ? 'End Live' : 'Leave'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#2B0A6E] to-[#111827] aspect-video relative flex items-center justify-center">
                    {activeLiveMode === 'AUDIO_PODCAST' || liveHardwareFallback ? (
                      <div className="text-center text-white p-4 space-y-2">
                        <div className="w-16 h-16 rounded-full bg-white/15 border border-white/30 mx-auto flex items-center justify-center animate-pulse">
                          <Headphones className="w-8 h-8 text-purple-200" />
                        </div>
                        <p className="text-sm font-extrabold">
                          {activeLiveMode === 'AUDIO_PODCAST' ? 'Live Global Audio Studio' : 'Interactive Live Stage'}
                        </p>
                        <p className="text-xs text-purple-200">
                          {liveHardwareFallback ? 'Chat & hearts active in real time' : 'Microphone broadcasting & recording replay'}
                        </p>
                      </div>
                    ) : (
                      <video
                        ref={activeLiveRole === 'host' ? localVideoRef : remoteVideoRef}
                        autoPlay
                        playsInline
                        muted={activeLiveRole === 'host'}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Live Comments during stream */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-56">
                    <div className="space-y-1.5 overflow-y-auto flex-1">
                      {liveComments.map((c) => (
                        <div key={c.id} className="text-xs bg-white p-2 rounded-xl border border-slate-100">
                          <span className="font-bold text-[#6D28D9]">{c.userName}: </span>
                          <span>{c.text}</span>
                        </div>
                      ))}
                      {liveComments.length === 0 && (
                        <p className="text-xs text-slate-500">Live chat is open. Send a message below!</p>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={liveCommentDraft}
                        onChange={(e) => setLiveCommentDraft(e.target.value)}
                        placeholder="Comment during live..."
                        className="flex-1 min-h-[38px] px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs"
                      />
                      <button
                        onClick={async () => {
                          if (!liveCommentDraft.trim()) return;
                          await efadoNexusApi.live.sendComment(user, activeLiveId, liveCommentDraft);
                          setLiveCommentDraft('');
                        }}
                        className={`min-h-[38px] px-3 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Instant Post-Live Replay Preview + Save Playback */}
            {endedLiveMeta && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>Broadcast Ended: {endedLiveMeta.title}</p>
                    <p className="text-xs text-slate-600">
                      Duration: {liveStartedAtMs ? Math.max(1, Math.round((Date.now() - liveStartedAtMs) / 1000)) : 5}s · Watch playback & save to Gist World
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveReplay}
                      disabled={savingReplay}
                      className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                    >
                      {savingReplay ? 'Uploading Replay...' : 'Save Replay to Feed'}
                    </button>
                    <button
                      onClick={async () => {
                        await efadoNexusApi.live.deleteReplay(endedLiveMeta.liveId);
                        setEndedLiveMeta(null);
                        setLiveReplayBlob(null);
                      }}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
                    >
                      Discard
                    </button>
                  </div>
                </div>
                {liveReplayPreviewUrl &&
                  (endedLiveMeta.mode === 'AUDIO_PODCAST' ? (
                    <audio src={liveReplayPreviewUrl} controls className="w-full" />
                  ) : (
                    <video src={liveReplayPreviewUrl} controls className="w-full max-h-64 rounded-xl bg-slate-900" />
                  ))}
              </div>
            )}
          </section>

          {/* Inline Replay Player for Past Broadcasts */}
          {playingReplayRoom && (
            <section className="p-4 rounded-3xl bg-slate-900 text-white space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-300">REPLAY PLAYBACK</span>
                  <h3 className="text-sm font-extrabold">{playingReplayRoom.title}</h3>
                </div>
                <button
                  onClick={() => setPlayingReplayRoom(null)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {playingReplayRoom.replayUrl ? (
                playingReplayRoom.replayType === 'audio' || playingReplayRoom.mode === 'AUDIO_PODCAST' ? (
                  <audio src={playingReplayRoom.replayUrl} controls autoPlay className="w-full" />
                ) : (
                  <video src={playingReplayRoom.replayUrl} controls autoPlay className="w-full max-h-72 rounded-2xl bg-black" />
                )
              ) : (
                <p className="text-xs text-slate-300">
                  This stream ended without an uploaded media file. Hosts with recorded video/audio see instant playback here.
                </p>
              )}
            </section>
          )}

          {/* Active Live Streams & Past Broadcasts */}
          <section className="space-y-3">
            <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Live Now & Saved Replays ({liveRooms.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {liveRooms.map((room) => {
                const isLiveNow = String(room.status || '').toUpperCase() === 'LIVE';
                return (
                  <div key={room.id} className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-lg ${
                          isLiveNow ? 'text-white bg-[#BE123C]' : 'text-[#5B21B6] bg-purple-50'
                        }`}
                      >
                        {isLiveNow ? '● Live Now' : 'Replay / Ended'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {room.continent || 'Global'} · {formatRelativeTime(room.createdAt || room.createdAtIso)}
                      </span>
                    </div>
                    <h4 className={`text-sm sm:text-base ${NEXUS_HEADING_CLASS}`}>{room.title || room.hostName}</h4>
                    <p className="text-xs text-slate-600">
                      Host: {room.hostName || room.ownerName} · {room.mode === 'AUDIO_PODCAST' ? '🎧 Audio' : '📹 Video'} · ❤️ {room.likesCount || 0}
                    </p>
                    {isLiveNow && activeLiveId !== room.id ? (
                      <button
                        onClick={() => handleJoinWebRtcLive(room)}
                        className={`min-h-[38px] w-full px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                      >
                        Watch / Join Live
                      </button>
                    ) : room.replayUrl ? (
                      <button
                        onClick={() => setPlayingReplayRoom(room)}
                        className="min-h-[38px] w-full px-4 py-1.5 rounded-xl text-xs bg-[#6D28D9] text-white font-bold flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Play Recorded Replay</span>
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Global Events */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Global Events ({eventPosts.length})</h3>
              <button
                onClick={() => {
                  setShowEventFields(true);
                  setSubPage('COMPOSE');
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Event</span>
              </button>
            </div>
            {eventPosts.length === 0 ? (
              <div className="p-5 rounded-3xl bg-white border border-slate-200 text-sm text-slate-600">
                No upcoming global events posted yet. Tap &quot;Create Event&quot; to schedule one!
              </div>
            ) : (
              eventPosts.map((p) => renderPostCard(p))
            )}
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: POLLS & TRENDS                                              */}
      {/* ==================================================================== */}
      {subPage === 'POLLS_TRENDS' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          {/* Trending Topics Worldwide */}
          <section className="p-4 sm:p-5 rounded-3xl bg-white border border-emerald-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Trending Worldwide</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(pollsTrendsData?.trendingTopics || [
                { tag: '#LagosCreators', count: 1420, continent: 'Africa' },
                { tag: '#EFADOGistWorld', count: 1180, continent: 'Global' },
                { tag: '#AfroTech2026', count: 960, continent: 'Africa' },
                { tag: '#AsianStartups', count: 840, continent: 'Asia' },
              ]).map((t: any) => (
                <button
                  key={t.tag}
                  onClick={() => {
                    handleGlobalSearch(t.tag.replace(/^#/, ''));
                    setSubPage('FEED');
                  }}
                  className="px-3 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-left hover:bg-emerald-100 transition"
                >
                  <p className="text-xs font-extrabold text-emerald-900">{t.tag}</p>
                  <p className="text-[10px] text-emerald-700">
                    {t.continent} · {t.count} discussions
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Create Quick Global Poll */}
          <section className="p-4 sm:p-5 rounded-3xl bg-purple-50 border border-purple-200 space-y-3">
            <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Launch a Global Poll</h2>
            <input
              type="text"
              value={quickPollQ}
              onChange={(e) => setQuickPollQ(e.target.value)}
              placeholder="Ask the world a question..."
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={quickPollA}
                onChange={(e) => setQuickPollA(e.target.value)}
                placeholder="Option 1"
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm"
              />
              <input
                type="text"
                value={quickPollB}
                onChange={(e) => setQuickPollB(e.target.value)}
                placeholder="Option 2"
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm"
              />
            </div>
            <button
              onClick={async () => {
                try {
                  if (!quickPollQ.trim() || !quickPollA.trim() || !quickPollB.trim()) {
                    setActionMsg('Please enter your question and 2 options.');
                    return;
                  }
                  await efadoNexusApi.gistWorld.createPoll(user, {
                    question: quickPollQ.trim(),
                    options: [quickPollA.trim(), quickPollB.trim()],
                    continent: selectedContinent,
                  });
                  setQuickPollQ('');
                  setQuickPollA('');
                  setQuickPollB('');
                  setActionMsg('Global poll published! Vote below.');
                } catch (err: any) {
                  setActionMsg(err?.message || 'Could not publish poll.');
                }
              }}
              className={`min-h-[42px] px-5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs ${NEXUS_BTN_SHADOW}`}
            >
              Publish Global Poll
            </button>
          </section>

          {/* Active Polls */}
          <section className="space-y-4">
            <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Community Polls ({pollPosts.length})</h3>
            {pollPosts.length === 0 ? (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 text-sm text-slate-600 text-center">
                No polls published yet. Create the first global poll above!
              </div>
            ) : (
              pollPosts.map((p) => renderPostCard(p))
            )}
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: CREATORS & REWARDS                                          */}
      {/* ==================================================================== */}
      {subPage === 'CREATORS_REWARDS' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          {/* Creator Stats Banner */}
          <section className="p-5 rounded-3xl bg-gradient-to-br from-[#B45309] via-[#D97706] to-[#F59E0B] text-white shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award className="w-7 h-7" />
                <div>
                  <h2 className="text-lg font-black">Creator Rewards Studio</h2>
                  <p className="text-xs text-amber-100">Post gist, go live & claim real EFADO Coins to your wallet</p>
                </div>
              </div>
              <Sparkles className="w-6 h-6 text-amber-100" />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="p-3 rounded-2xl bg-white/15 backdrop-blur-sm">
                <p className="text-[11px] text-amber-100">Creator Points</p>
                <p className="text-lg font-black">{Number(creatorsData?.myStats?.points || 0)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/15 backdrop-blur-sm">
                <p className="text-[11px] text-amber-100">EFADO Coins Earned</p>
                <p className="text-lg font-black">{Number(creatorsData?.myStats?.coinsEarned || 0)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/15 backdrop-blur-sm">
                <p className="text-[11px] text-amber-100">Global Posts</p>
                <p className="text-lg font-black">{Number(creatorsData?.myStats?.postsCount || 0)}</p>
              </div>
            </div>
          </section>

          {/* Claimable Milestones */}
          <section className="space-y-3">
            <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Claim EFADO Coin Rewards</h3>
            {(creatorsData?.rewardTasks || []).map((task: any) => {
              const claimed =
                Array.isArray(creatorsData?.myStats?.claimedMilestones) &&
                creatorsData.myStats.claimedMilestones.includes(task.rewardId);
              return (
                <div
                  key={task.rewardId}
                  className="p-4 rounded-2xl bg-white border border-amber-200 flex flex-wrap items-center justify-between gap-3 shadow-sm"
                >
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">{task.title}</h4>
                    <p className="text-xs text-slate-600">{task.description}</p>
                    <p className="text-xs font-bold text-amber-700 mt-1">
                      +{task.coins} EFADO Coins · +{task.points} pts
                    </p>
                  </div>
                  <button
                    disabled={claimed || claimingRewardId === task.rewardId}
                    onClick={() => handleClaimReward(task.rewardId)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-extrabold ${
                      claimed
                        ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                        : 'bg-[#F59E0B] hover:bg-[#D97706] text-white shadow'
                    }`}
                  >
                    {claimed
                      ? 'Claimed ✓'
                      : claimingRewardId === task.rewardId
                        ? 'Crediting...'
                        : 'Claim Reward'}
                  </button>
                </div>
              );
            })}
          </section>

          {/* Global Creator Leaderboard & Connect */}
          <section className="space-y-3">
            <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Top Global Creators</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(creatorsData?.leaderboard || discoveredPeople.map((d) => ({ uid: d.uid, name: d.name, points: d.postsCount * 20, continent: 'Global' }))).map(
                (creator: any, idx: number) => {
                  const isFollowing = myFollowing.includes(creator.uid);
                  return (
                    <div
                      key={creator.uid || `cr_${idx}`}
                      className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-purple-100 text-[#5B21B6] font-black flex items-center justify-center text-sm shrink-0">
                          #{idx + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-900 truncate">{creator.name}</p>
                          <p className="text-xs text-slate-500">
                            {creator.continent || 'Global'} · {Number(creator.points || 0)} pts
                          </p>
                        </div>
                      </div>
                      {creator.uid && creator.uid !== user.uid && (
                        <button
                          onClick={() => efadoNexusApi.social.toggleFollow(user, creator.uid, creator.name, isFollowing)}
                          className={`px-3 py-1.5 rounded-xl text-xs ${
                            isFollowing ? NEXUS_BTN_DARK : NEXUS_BTN_PRIMARY
                          }`}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* SUBPAGE: EXPLORE BY CONTINENT                                        */}
      {/* ==================================================================== */}
      {subPage === 'EXPLORE' && (
        <main className="max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
          {/* 4 Continent Selector Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CONTINENTS.map((c) => {
              const active = selectedContinent === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedContinent(c.id)}
                  className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left transition ${
                    active ? 'bg-[#4C1D95] text-white border-[#4C1D95] shadow-md' : 'bg-white text-slate-900 border-slate-200'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                    <NightEarthGlobeSvg continent={c.id} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold">{c.label}</p>
                    <p className={`text-[10px] ${active ? 'text-purple-200' : 'text-slate-500'}`}>
                      {continentDisplayStats.get(c.id) || c.defaultGists}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <section className="p-4 rounded-3xl bg-white border border-purple-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>
                {selectedContinent} Highlights & Trending
              </h2>
              <button
                onClick={() => {
                  setPostContinent(selectedContinent);
                  setSubPage('COMPOSE');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#6D28D9] text-white text-xs font-bold"
              >
                + Post in {selectedContinent}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-2xl bg-purple-50">
                <p className="text-lg font-black text-[#5B21B6]">{exploreData?.posts?.length ?? 0}</p>
                <p className="text-[11px] font-bold text-slate-600">Posts</p>
              </div>
              <div className="p-3 rounded-2xl bg-sky-50">
                <p className="text-lg font-black text-[#2563EB]">{exploreData?.groups?.length ?? 0}</p>
                <p className="text-[11px] font-bold text-slate-600">Communities</p>
              </div>
              <div className="p-3 rounded-2xl bg-rose-50">
                <p className="text-lg font-black text-[#BE123C]">{exploreData?.lives?.length ?? 0}</p>
                <p className="text-[11px] font-bold text-slate-600">Live & Replays</p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{selectedContinent} Feed</h3>
            {(exploreData?.posts && exploreData.posts.length > 0 ? exploreData.posts : combinedPosts.slice(0, 6)).map(
              (post: any) => renderPostCard(post)
            )}
          </section>
        </main>
      )}

      {/* Door A: Floating Ask EFADO AI button (Feed, Groups, Profile — hidden in Compose so Publish stays unobstructed) */}
      {subPage !== 'COMPOSE' && (
        <EfadoAiFloatingButton onClick={() => setShowEfadoAiSheet(true)} />
      )}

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

      {/* ==================================================================== */}
      {/* FIXED BOTTOM NAVIGATION BAR (Matches Screenshot)                     */}
      {/* ==================================================================== */}
      <nav
        aria-label="Gist World navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 shadow-[0_-4px_16px_rgba(75,0,130,0.08)]"
      >
        <button
          type="button"
          onClick={() => handleBottomNav('HOME')}
          className="min-h-[52px] rounded-[12px] flex flex-col items-center justify-center py-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <Home className="w-5 h-5" />
          <span className="text-[11px] font-bold mt-0.5 truncate max-w-full">Home</span>
        </button>

        <button
          type="button"
          onClick={() => handleBottomNav('GIST')}
          className="min-h-[52px] rounded-[12px] flex flex-col items-center justify-center py-1 bg-[#4B0082]/10 text-[#4B0082] cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-[11px] font-extrabold mt-0.5 truncate max-w-full">Gist</span>
        </button>

        <button
          type="button"
          onClick={() => handleBottomNav('SELL')}
          className="min-h-[52px] rounded-[12px] flex flex-col items-center justify-center py-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[11px] font-bold mt-0.5 truncate max-w-full">Sell</span>
        </button>

        <button
          type="button"
          onClick={() => handleBottomNav('ADVERTS')}
          className="min-h-[52px] rounded-[12px] flex flex-col items-center justify-center py-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <Layers className="w-5 h-5" />
          <span className="text-[11px] font-bold mt-0.5 truncate max-w-full">My Adverts</span>
        </button>

        <button
          type="button"
          onClick={() => handleBottomNav('PROFILE')}
          className="min-h-[52px] rounded-[12px] flex flex-col items-center justify-center py-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <UserIcon className="w-5 h-5" />
          <span className="text-[11px] font-bold mt-0.5 truncate max-w-full">Profile</span>
        </button>
      </nav>

      {/* Admin-Only Daily Gist Editor Modal */}
      {showDailyGistAdmin && canEditDailyGist && (
        <DailyGistAdminModal
          user={user}
          gist={dailyGist}
          onClose={() => setShowDailyGistAdmin(false)}
          onSaved={(msg) => setActionMsg(msg)}
        />
      )}

      {/* Sponsor / Donate Phase 1 Info Modal */}
      {showSponsorModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSponsorModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Sponsor Today's Gist"
        >
          <div
            className="w-full max-w-sm rounded-[16px] bg-white border border-slate-200 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#4B0082]">Sponsor / Donate</h3>
              <button
                type="button"
                onClick={() => setShowSponsorModal(false)}
                className="p-1 text-slate-500 cursor-pointer"
                aria-label="Close sponsor dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Feature your brand, business, or community as the Sponsor of the Day on EFADO Gist World. Live sponsor booking and prize pool donations open in Phase 3.
            </p>
            <button
              type="button"
              onClick={() => setShowSponsorModal(false)}
              className="w-full min-h-[46px] rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] font-extrabold text-sm cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* PRESERVED MODALS (Story Viewer, Share Post, Group Invite, Chat Seller) */}
      {/* ==================================================================== */}
      {activeStoryViewer && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#4C1D95] text-white flex items-center justify-between">
              <div>
                <p className="text-sm font-extrabold">{activeStoryViewer.ownerName || activeStoryViewer.authorName}</p>
                <p className="text-[11px] text-purple-200">{activeStoryViewer.continent || 'Global'} Story</p>
              </div>
              <button onClick={() => setActiveStoryViewer(null)} className="p-1.5 rounded-full bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>
            {activeStoryViewer.mediaUrl ? (
              <img src={activeStoryViewer.mediaUrl} alt={activeStoryViewer.caption} className="w-full max-h-96 object-cover" />
            ) : (
              <div className="p-10 bg-gradient-to-br from-[#5B21B6] to-[#7C3AED] text-white text-center text-base font-bold">
                {activeStoryViewer.caption}
              </div>
            )}
            {activeStoryViewer.caption && activeStoryViewer.mediaUrl && (
              <p className="p-4 text-sm text-slate-800">{activeStoryViewer.caption}</p>
            )}
          </div>
        </div>
      )}

      {shareModalPost && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Share Post</h3>
              <button onClick={() => setShareModalPost(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              {shareModalPost.content}
            </p>
            <textarea
              rows={2}
              value={shareCaption}
              onChange={(e) => setShareCaption(e.target.value)}
              placeholder="Add your own caption (optional)..."
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={async () => {
                  try {
                    if (shareModalPost.id && shareModalPost.id !== DEFAULT_FEATURED_POST.id) {
                      await efadoNexusApi.feed.sharePost(shareModalPost.id);
                    }
                    await efadoNexusApi.gistWorld.createGlobalPost(user, {
                      content: `${shareCaption ? `${shareCaption}\n\n` : ''}Shared from ${shareModalPost.authorName || 'Member'}: "${String(shareModalPost.content || '').slice(0, 220)}"`,
                      continent: shareModalPost.continent || 'Africa',
                      category: shareModalPost.category || 'GENERAL',
                      media: Array.isArray(shareModalPost.media) ? shareModalPost.media.slice(0, 1) : [],
                    });
                    setShareModalPost(null);
                    setActionMsg('Shared to EFADO Gist World Global Feed!');
                  } catch (err: any) {
                    setActionMsg(err?.message || 'Could not share right now.');
                  }
                }}
                className={`flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
              >
                Share Now to Feed
              </button>
              <button
                onClick={async () => {
                  const shareUrl = `${window.location.origin}/hub/nexus-hub/gist-world`;
                  if (shareModalPost.id && shareModalPost.id !== DEFAULT_FEATURED_POST.id) {
                    await efadoNexusApi.feed.sharePost(shareModalPost.id);
                  }
                  if (navigator.share) {
                    await navigator.share({ title: 'EFADO Gist World', text: shareModalPost.content, url: shareUrl }).catch(() => {});
                  } else {
                    await navigator.clipboard?.writeText(shareUrl).catch(() => {});
                  }
                  setShareModalPost(null);
                  setActionMsg('Link ready to share anywhere!');
                }}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
              >
                Copy / External
              </button>
            </div>
          </div>
        </div>
      )}

      {inviteGroupTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Invite Friends to {inviteGroupTarget.name}</h3>
              <button onClick={() => setInviteGroupTarget(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Friends receive an Accept / Decline notification—never forced into any group.</p>
            <div className="space-y-2">
              {discoveredPeople.slice(0, 15).map((person) => (
                <div key={person.uid} className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{person.name}</span>
                  <button
                    onClick={async () => {
                      await efadoNexusApi.contacts.sendGroupInviteNotice(user, {
                        targetUid: person.uid,
                        targetName: person.name,
                        groupId: inviteGroupTarget.id,
                        groupName: inviteGroupTarget.name,
                      });
                      setActionMsg(`Invite sent to ${person.name}!`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                  >
                    Send Invite
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {chatSellerTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Message {chatSellerTarget.sellerName}</h3>
              <button onClick={() => setChatSellerTarget(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Item: {chatSellerTarget.itemTitle}</p>
            <textarea
              rows={3}
              value={sellerMsgText}
              onChange={(e) => setSellerMsgText(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <button
              onClick={async () => {
                try {
                  const pair = [user.uid, chatSellerTarget.sellerId].sort().join('_');
                  await efadoNexusApi.connect.sendMessage(user, {
                    roomId: `dm_${pair}`,
                    content: sellerMsgText,
                    msgType: 'text',
                  });
                  setChatSellerTarget(null);
                  setActionMsg(`Message sent to ${chatSellerTarget.sellerName}! Open EFADO Connect to continue chatting.`);
                } catch (err: any) {
                  setActionMsg(err?.message || 'Could not send message.');
                }
              }}
              className={`w-full min-h-[44px] rounded-xl text-sm ${NEXUS_BTN_GREEN}`}
            >
              Send Message to Seller
            </button>
          </div>
        </div>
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
    </div>
  );
};
