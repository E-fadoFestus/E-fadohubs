import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Calendar,
  Flag,
  Heart,
  Image as ImageIcon,
  Languages,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Plus,
  Radio,
  Search,
  Send,
  Share2,
  ShoppingBag,
  Smile,
  Tag,
  Tv,
  UserCheck,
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

interface EfadoGistWorldPageProps {
  user: UserProfile;
  onBack: () => void;
  initialTab?: string;
}

type WorldTab =
  | 'FEED'
  | 'GROUPS'
  | 'PAGES'
  | 'EVENTS'
  | 'MARKETPLACE'
  | 'LIVE'
  | 'SAVED'
  | 'NOTIFICATIONS'
  | 'STORIES'
  | 'WATCH'
  | 'FRIENDS';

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

export const EfadoGistWorldPage: React.FC<EfadoGistWorldPageProps> = ({
  user,
  onBack,
  initialTab,
}) => {
  const [activeTab, setActiveTab] = useState<WorldTab>(
    initialTab === 'GROUPS' ? 'GROUPS' : 'FEED'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [extraPosts, setExtraPosts] = useState<any[]>([]);
  const [pageCursor, setPageCursor] = useState<any>(null);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);

  const [groups, setGroups] = useState<any[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [liveRooms, setLiveRooms] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [myProfileDoc, setMyProfileDoc] = useState<any>(null);

  // Post Composer State
  const [postText, setPostText] = useState('');
  const [postCategory, setPostCategory] = useState('GENERAL');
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

  // Comments & Replies & Translations & Share
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [replyingToMap, setReplyingToMap] = useState<Record<string, { id: string; authorName: string } | null>>({});
  const [translatedPosts, setTranslatedPosts] = useState<Record<string, { lang: string; text: string }>>({});
  const [translatingPostId, setTranslatingPostId] = useState<string | null>(null);
  const [shareModalPost, setShareModalPost] = useState<any | null>(null);
  const [shareCaption, setShareCaption] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Marketplace seller inline chat modal
  const [chatSellerTarget, setChatSellerTarget] = useState<{ sellerId: string; sellerName: string; itemTitle: string } | null>(null);
  const [sellerMsgText, setSellerMsgText] = useState('');

  // Create Group & Page modals/panels
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupCat, setNewGroupCat] = useState('Community');
  const [newGroupPrivacy, setNewGroupPrivacy] = useState<'PUBLIC' | 'PRIVATE'>('PUBLIC');
  const [newGroupRules, setNewGroupRules] = useState('Be kind, verify deals carefully, and no spam.');
  const [newGroupAdminsOnly, setNewGroupAdminsOnly] = useState(false);
  const [inviteGroupTarget, setInviteGroupTarget] = useState<any | null>(null);

  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageCat, setNewPageCat] = useState('Business');
  const [newPageBio, setNewPageBio] = useState('');
  const [newStoryCaption, setNewStoryCaption] = useState('');
  const [newStoryPhoto, setNewStoryPhoto] = useState('');

  // Real WebRTC Live Room State
  const [activeLiveId, setActiveLiveId] = useState<string | null>(null);
  const [activeLiveRole, setActiveLiveRole] = useState<'host' | 'viewer'>('host');
  const [liveTitleInput, setLiveTitleInput] = useState('');
  const [liveConnStatus, setLiveConnStatus] = useState<string>('idle');
  const [liveMuted, setLiveMuted] = useState(false);
  const [liveCamOff, setLiveCamOff] = useState(false);
  const [liveComments, setLiveComments] = useState<any[]>([]);
  const [liveCommentDraft, setLiveCommentDraft] = useState('');
  const [liveReplayBlob, setLiveReplayBlob] = useState<Blob | null>(null);
  const [endedLiveMeta, setEndedLiveMeta] = useState<{ liveId: string; title: string } | null>(null);
  const [savingReplay, setSavingReplay] = useState(false);
  const rtcRef = useRef<Awaited<ReturnType<typeof startEfadoWebRtcSession>> | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const unsubs: Array<() => void> = [];

    unsubs.push(
      onSnapshot(query(collection(db, 'social_posts'), limit(40)), (snap) => {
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
      onSnapshot(query(collection(db, 'lives'), limit(30)), (snap) => {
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

  useEffect(() => {
    if (!activeLiveId) {
      setLiveComments([]);
      return;
    }
    const unsub = onSnapshot(
      query(collection(db, 'live_comments'), where('liveId', '==', activeLiveId), limit(60)),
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
    };
  }, []);

  const combinedPosts = useMemo(() => {
    const map = new Map<string, any>();
    [...posts, ...extraPosts].forEach((p) => map.set(p.id, p));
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
      if (activeTab === 'SAVED') {
        if (!Array.isArray(p.savedBy) || !p.savedBy.includes(user.uid)) return false;
      }
      if (activeTab === 'EVENTS') {
        if (!p.event) return false;
      }
      if (activeTab === 'WATCH') {
        const hasVideo = Array.isArray(p.media) && p.media.some((m: any) => m.type === 'video');
        if (!hasVideo && !String(p.content || '').toLowerCase().includes('video')) return false;
      }
      if (!q) return true;
      return (
        String(p.content || '').toLowerCase().includes(q) ||
        String(p.authorName || p.ownerName || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.location || '').toLowerCase().includes(q)
      );
    });
  }, [combinedPosts, searchQuery, activeTab, user.uid, blockedSet]);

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

      await efadoNexusApi.feed.createPost(user, {
        content: postText,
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
      setComposerStatus('Your post is live on EFADO Gist World.');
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

  const handleTranslatePost = async (post: any, lang: 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa' | 'french') => {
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

  const handleStartWebRtcLive = async () => {
    try {
      const title = liveTitleInput.trim() || `${user.displayName || 'Member'} Live Stream`;
      const liveId = await efadoNexusApi.live.startLive(user, {
        hub: 'gist-world',
        mode: 'VIDEO',
        title,
      });
      setActiveLiveId(liveId);
      setActiveLiveRole('host');
      setEndedLiveMeta(null);
      setLiveReplayBlob(null);
      const session = await startEfadoWebRtcSession(
        {
          collectionName: 'lives',
          sessionId: liveId,
          role: 'host',
          video: true,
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
      setActionMsg('You are LIVE now on EFADO Gist World!');
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not start camera/mic for Live stream.');
    }
  };

  const handleJoinWebRtcLive = async (room: any) => {
    try {
      setActiveLiveId(room.id || room.liveId);
      setActiveLiveRole(room.hostId === user.uid ? 'host' : 'viewer');
      const session = await startEfadoWebRtcSession(
        {
          collectionName: 'lives',
          sessionId: room.id || room.liveId,
          role: room.hostId === user.uid ? 'host' : 'viewer',
          video: true,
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
      setActionMsg(err?.message || 'Could not join Live stream.');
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
        setEndedLiveMeta({ liveId: activeLiveId, title: roomObj?.title || 'Gist World Live' });
        setLiveReplayBlob(blob || null);
      }
      setActiveLiveId(null);
      setLiveConnStatus('ended');
      setActionMsg(activeLiveRole === 'host' ? 'Live broadcast ended.' : 'Left live stream.');
    } catch (err: any) {
      setActionMsg(err?.message || 'Only host can end live.');
    }
  };

  const handleSaveReplay = async () => {
    if (!endedLiveMeta) return;
    setSavingReplay(true);
    try {
      let videoUrl = '';
      if (liveReplayBlob) {
        const file = new File([liveReplayBlob], `${endedLiveMeta.liveId}.webm`, { type: 'video/webm' });
        videoUrl = await efadoNexusApi.upload.uploadMedia(user, file, 'vibes');
      }
      await efadoNexusApi.live.saveReplay(user, {
        liveId: endedLiveMeta.liveId,
        hub: 'gist-world',
        title: endedLiveMeta.title,
        videoUrl,
      });
      setEndedLiveMeta(null);
      setLiveReplayBlob(null);
      setActionMsg('Live Replay saved to Gist World feed!');
    } catch (err: any) {
      setActionMsg(err?.message || 'Could not save replay.');
    } finally {
      setSavingReplay(false);
    }
  };

  const navTabs: Array<{ id: WorldTab; label: string; icon: any }> = [
    { id: 'FEED', label: 'Feed', icon: MessageCircle },
    { id: 'STORIES', label: 'Stories', icon: ImageIcon },
    { id: 'GROUPS', label: 'Groups', icon: Users },
    { id: 'PAGES', label: 'Pages', icon: Flag },
    { id: 'EVENTS', label: 'Events', icon: Calendar },
    { id: 'MARKETPLACE', label: 'Marketplace Gist', icon: ShoppingBag },
    { id: 'LIVE', label: 'Live Feed', icon: Radio },
    { id: 'WATCH', label: 'Watch', icon: Tv },
    { id: 'FRIENDS', label: 'Friends', icon: Users },
    { id: 'SAVED', label: 'Saved Posts', icon: Bookmark },
    { id: 'NOTIFICATIONS', label: 'Notifications', icon: Bell },
  ];

  const myFriends: string[] = Array.isArray(myProfileDoc?.friends) ? myProfileDoc.friends : [];
  const myFollowing: string[] = Array.isArray(myProfileDoc?.following) ? myProfileDoc.following : [];
  const reqsIn: string[] = Array.isArray(myProfileDoc?.friendRequestsIn) ? myProfileDoc.friendRequestsIn : [];
  const reqsOut: string[] = Array.isArray(myProfileDoc?.friendRequestsOut) ? myProfileDoc.friendRequestsOut : [];

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-sky-100 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm flex items-center gap-2 transition-colors ${NEXUS_BTN_PRIMARY}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Hub</span>
            </button>
            <div>
              <h1 className={`text-lg sm:text-xl ${NEXUS_HEADING_CLASS}`}>EFADO Gist World</h1>
              <p className="text-xs text-slate-600">Community feed, groups, pages, events & stories</p>
            </div>
          </div>

          <div className="relative flex-1 min-w-[210px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gist, people, groups..."
              className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-400"
            />
          </div>
        </div>

        {/* Sub-feature Tabs */}
        <div className="max-w-5xl mx-auto mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm whitespace-nowrap flex items-center gap-1.5 border transition-colors ${
                  active
                    ? `${NEXUS_BTN_PRIMARY} border-[#0F4C8C]`
                    : 'bg-sky-50 text-[#0F4C8C] border-sky-200 font-bold hover:bg-sky-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {actionMsg && (
          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-sm font-semibold flex items-center justify-between">
            <span>{actionMsg}</span>
            <button onClick={() => setActionMsg(null)} className="p-1 text-sky-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Stories Strip on Feed & Stories tabs */}
        {(activeTab === 'FEED' || activeTab === 'STORIES') && (
          <section className="p-4 sm:p-5 rounded-3xl bg-purple-50 border border-purple-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Community Stories</h2>
              <span className="text-xs font-bold text-[#6D28D9]">{stories.length} active</span>
            </div>

            {activeTab === 'STORIES' && (
              <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-3">
                <input
                  type="text"
                  value={newStoryCaption}
                  onChange={(e) => setNewStoryCaption(e.target.value)}
                  placeholder="Share a quick story update with everyone..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm flex items-center gap-2 cursor-pointer ${NEXUS_BTN_DARK}`}>
                    <ImageIcon className="w-4 h-4" />
                    <span>{newStoryPhoto ? 'Photo Ready' : 'Add Story Photo'}</span>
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
                        await efadoNexusApi.stories.createStory(user, {
                          caption: newStoryCaption,
                          mediaUrl: newStoryPhoto,
                        });
                        setNewStoryCaption('');
                        setNewStoryPhoto('');
                        setActionMsg('Your story is now live!');
                      } catch (err: any) {
                        setActionMsg(err?.message || 'Not sent, please try again.');
                      }
                    }}
                    className={`min-h-[44px] px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm ${NEXUS_BTN_SHADOW}`}
                  >
                    Share Story
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-3 overflow-x-auto pb-1">
              {stories.length === 0 ? (
                <div className="text-sm text-slate-600 py-2">
                  No stories yet today. Be the first to share a story in the Stories tab!
                </div>
              ) : (
                stories.map((st) => (
                  <div
                    key={st.id}
                    className="w-36 shrink-0 rounded-2xl bg-white border border-purple-200 p-3 flex flex-col justify-between gap-2 shadow-sm"
                  >
                    {st.mediaUrl ? (
                      <img src={st.mediaUrl} alt={st.caption} className="w-full h-24 rounded-xl object-cover" />
                    ) : (
                      <div className="w-full h-24 rounded-xl bg-purple-100 flex items-center justify-center p-2 text-center text-xs font-medium text-purple-900">
                        {st.caption?.slice(0, 60)}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-900 truncate">{st.ownerName || st.authorName}</p>
                      <p className="text-[11px] text-slate-500">{formatRelativeTime(st.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Composer on FEED & EVENTS */}
        {(activeTab === 'FEED' || activeTab === 'EVENTS') && (
          <form
            onSubmit={handlePublishPost}
            className="p-4 sm:p-6 rounded-3xl bg-sky-50 border border-sky-200 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Write Gist or Announcement</h2>
              <select
                value={postCategory}
                onChange={(e) => setPostCategory(e.target.value)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-sm font-bold text-slate-800"
              >
                <option value="GENERAL">General Gist</option>
                <option value="BUSINESS">Business & Trade</option>
                <option value="TECH">Tech & Ideas</option>
                <option value="FAMILY">Family & Faith</option>
                <option value="LOCAL">Local News</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder={`Share something helpful with the community, ${user.displayName || 'friend'}...`}
              className="w-full p-3.5 rounded-2xl bg-white border border-sky-200 text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
            />

            {postImage && (
              <div className="relative inline-block">
                <img src={postImage} alt="Preview" className="h-36 rounded-2xl object-cover border border-sky-200" />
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
              <div className="p-3.5 rounded-2xl bg-white border border-sky-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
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
                  placeholder="Location Check-in (e.g. Lagos)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={tagFriendsInput}
                  onChange={(e) => setTagFriendsInput(e.target.value)}
                  placeholder="Tag friends (comma separated)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            )}

            {showPollFields && (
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
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={pollOpt2}
                    onChange={(e) => setPollOpt2(e.target.value)}
                    placeholder="Option 2"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>
            )}

            {showEventFields && (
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
                  placeholder="Date & time (e.g. Sat 4pm)"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Location or Online link"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            )}

            {showMarketFields && (
              <div className="p-3.5 rounded-2xl bg-white border border-orange-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={marketTitle}
                  onChange={(e) => setMarketTitle(e.target.value)}
                  placeholder="Item name to sell"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  value={marketPrice}
                  onChange={(e) => setMarketPrice(e.target.value)}
                  placeholder="Price in ₦"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <select
                  value={marketCondition}
                  onChange={(e) => setMarketCondition(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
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
                <label className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#0F4C8C] text-[#0F4C8C] text-sm font-extrabold flex items-center gap-1.5 cursor-pointer hover:bg-sky-100">
                  <ImageIcon className="w-4 h-4" />
                  <span>Photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoPick} />
                </label>
                <button
                  type="button"
                  onClick={() => setShowPollFields((v) => !v)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#6D28D9] text-[#6D28D9] text-sm font-extrabold flex items-center gap-1.5 hover:bg-purple-50"
                >
                  <Vote className="w-4 h-4" />
                  <span>Poll</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEventFields((v) => !v)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#B45309] text-[#B45309] text-sm font-extrabold flex items-center gap-1.5 hover:bg-amber-50"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Event</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExtraMeta((v) => !v)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#1E7A46] text-[#1E7A46] text-sm font-extrabold flex items-center gap-1.5 hover:bg-emerald-50"
                >
                  <Smile className="w-4 h-4" />
                  <span>Feeling / Check-in</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMarketFields((v) => !v)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#BE123C] text-[#BE123C] text-sm font-extrabold flex items-center gap-1.5 hover:bg-rose-50"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Sell Item</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isPublishing}
                className={`min-h-[44px] px-6 py-2.5 rounded-xl disabled:opacity-50 text-sm flex items-center gap-2 ${NEXUS_BTN_PRIMARY}`}
              >
                <Send className="w-4 h-4" />
                <span>{isPublishing ? 'Publishing...' : 'Publish'}</span>
              </button>
            </div>
          </form>
        )}

        {/* GROUPS TAB */}
        {activeTab === 'GROUPS' && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-3">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create a Gist Group</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Group name"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                />
                <input
                  type="text"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="Short description"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                />
                <select
                  value={newGroupPrivacy}
                  onChange={(e) => setNewGroupPrivacy(e.target.value as 'PUBLIC' | 'PRIVATE')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm font-semibold"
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
                  className="sm:col-span-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 px-3 py-2 rounded-xl bg-white border border-emerald-200 min-h-[44px]">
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
                    await efadoNexusApi.feed.createGroup(user, newGroupName, newGroupDesc, newGroupCat, {
                      privacy: newGroupPrivacy,
                      rules: newGroupRules,
                      onlyAdminsCanPost: newGroupAdminsOnly,
                    });
                    setNewGroupName('');
                    setNewGroupDesc('');
                    setActionMsg('Group created successfully.');
                  } catch (err: any) {
                    setActionMsg(err?.message || 'Not sent, please try again.');
                  }
                }}
                className={`min-h-[44px] px-5 py-2 rounded-xl text-sm flex items-center justify-center gap-1.5 ${NEXUS_BTN_GREEN}`}
              >
                <Plus className="w-4 h-4" />
                <span>Create Group</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((grp) => {
                const isMember = Array.isArray(grp.members) && grp.members.includes(user.uid);
                return (
                  <div
                    key={grp.id}
                    className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{grp.name}</h3>
                        <span className="text-xs font-bold text-[#1E7A46] bg-emerald-50 px-2.5 py-1 rounded-lg">
                          {grp.memberCount || (grp.members?.length || 1)} members · {grp.privacy || 'PUBLIC'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{grp.description}</p>
                      {grp.rules && <p className="text-xs text-slate-500 mt-1">Rules: {grp.rules}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => efadoNexusApi.feed.joinGroup(user, grp.id, isMember).catch((e) => setActionMsg(e.message))}
                        className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm ${
                          isMember ? NEXUS_BTN_DARK : NEXUS_BTN_GREEN
                        }`}
                      >
                        {isMember ? 'Joined Group' : 'Join Group'}
                      </button>
                      <button
                        onClick={() => setInviteGroupTarget(grp)}
                        className={`min-h-[44px] px-4 py-2 rounded-xl text-sm flex items-center gap-1.5 ${NEXUS_BTN_PRIMARY}`}
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Invite</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PAGES TAB */}
        {activeTab === 'PAGES' && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 space-y-3">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create a Public Page</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="Page name (brand, ministry, club)"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                />
                <input
                  type="text"
                  value={newPageBio}
                  onChange={(e) => setNewPageBio(e.target.value)}
                  placeholder="What is your page about?"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
                />
                <button
                  onClick={async () => {
                    try {
                      await efadoNexusApi.feed.createPage(user, newPageTitle, newPageCat, newPageBio);
                      setNewPageTitle('');
                      setNewPageBio('');
                      setActionMsg('Your Page is now live.');
                    } catch (err: any) {
                      setActionMsg(err?.message || 'Not sent, please try again.');
                    }
                  }}
                  className={`min-h-[44px] px-5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm ${NEXUS_BTN_SHADOW}`}
                >
                  Launch Page
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pages.map((pg) => {
                const isFollowing = Array.isArray(pg.followers) && pg.followers.includes(user.uid);
                return (
                  <div key={pg.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{pg.title}</h3>
                      <span className="text-xs font-bold text-[#B45309] bg-amber-50 px-2.5 py-1 rounded-lg">
                        {(pg.followers?.length || 1)} followers
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{pg.bio}</p>
                    <button
                      onClick={() => efadoNexusApi.feed.toggleFollowPage(user, pg.id, isFollowing).catch((e) => setActionMsg(e.message))}
                      className={`min-h-[44px] w-full rounded-xl text-sm ${
                        isFollowing ? NEXUS_BTN_DARK : `bg-[#B45309] hover:bg-[#92400E] text-white ${NEXUS_BTN_SHADOW}`
                      }`}
                    >
                      {isFollowing ? 'Following Page' : 'Follow Page'}
                    </button>
                  </div>
                );
              })}
              {pages.length === 0 && (
                <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                  No pages created yet. Start the first EFADO Page above!
                </div>
              )}
            </div>
          </section>
        )}

        {/* MARKETPLACE GIST TAB */}
        {activeTab === 'MARKETPLACE' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((item) => (
              <div key={item.id} className="p-4 rounded-3xl bg-orange-50/70 border border-orange-200 space-y-3 flex flex-col justify-between">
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
                    className={`flex-1 min-h-[44px] rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm flex items-center justify-center ${NEXUS_BTN_SHADOW}`}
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
                    className={`min-h-[44px] px-3.5 rounded-xl text-sm flex items-center gap-1 ${NEXUS_BTN_GREEN}`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat Seller</span>
                  </button>
                </div>
              </div>
            ))}
            {listings.length === 0 && (
              <div className="col-span-full p-6 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                No active marketplace listings right now. Use &quot;Sell Item&quot; in the Feed composer to list one!
              </div>
            )}
          </section>
        )}

        {/* LIVE FEED TAB (REAL WEBRTC LIVE) */}
        {activeTab === 'LIVE' && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-rose-50 border border-rose-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Live Video Broadcasts (WebRTC Real-Time)</h2>
                  <p className="text-sm text-slate-600">Go live with real camera, microphone, live chat, hearts & saved replay.</p>
                </div>
              </div>

              {!activeLiveId ? (
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={liveTitleInput}
                    onChange={(e) => setLiveTitleInput(e.target.value)}
                    placeholder="Live broadcast title (e.g. Lagos Tech Gist Q&A)"
                    className="flex-1 min-w-[220px] min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-sm"
                  />
                  <button
                    onClick={handleStartWebRtcLive}
                    className={`min-h-[44px] px-5 py-2.5 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] text-white text-sm flex items-center gap-2 ${NEXUS_BTN_SHADOW}`}
                  >
                    <Radio className="w-4 h-4" />
                    <span>Start Live Now</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-white border border-rose-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase text-white bg-[#BE123C] px-3 py-1 rounded-lg">
                      ● LIVE ({liveConnStatus})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {activeLiveRole === 'host' && (
                        <>
                          <button
                            onClick={() => {
                              const next = !liveMuted;
                              setLiveMuted(next);
                              rtcRef.current?.setMuted(next);
                            }}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                          >
                            {liveMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            <span>{liveMuted ? 'Unmute' : 'Mute'}</span>
                          </button>
                          <button
                            onClick={() => {
                              const next = !liveCamOff;
                              setLiveCamOff(next);
                              rtcRef.current?.setCameraEnabled(!next);
                            }}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                          >
                            {liveCamOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                            <span>{liveCamOff ? 'Cam On' : 'Cam Off'}</span>
                          </button>
                          <button
                            onClick={() => rtcRef.current?.flipCamera().catch(() => {})}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                          >
                            Flip Cam
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => efadoNexusApi.live.likeLive(user, activeLiveId).catch(() => {})}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs bg-[#BE123C] text-white ${NEXUS_BTN_SHADOW}`}
                      >
                        ❤️ Heart
                      </button>
                      <button
                        onClick={handleEndWebRtcLive}
                        className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs bg-[#BE123C] text-white ${NEXUS_BTN_SHADOW}`}
                      >
                        {activeLiveRole === 'host' ? 'End Live (Host)' : 'Leave Live'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-2xl overflow-hidden bg-slate-900 aspect-video relative">
                      <video
                        ref={activeLiveRole === 'host' ? localVideoRef : remoteVideoRef}
                        autoPlay
                        playsInline
                        muted={activeLiveRole === 'host'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-56">
                      <div className="space-y-1.5 overflow-y-auto flex-1">
                        {liveComments.map((c) => (
                          <div key={c.id} className="text-xs bg-white p-2 rounded-xl border border-slate-100">
                            <span className="font-bold text-[#0F4C8C]">{c.userName}: </span>
                            <span>{c.text}</span>
                          </div>
                        ))}
                        {liveComments.length === 0 && (
                          <p className="text-xs text-slate-500">Live chat open. Say hello!</p>
                        )}
                      </div>
                      <div className="flex gap-2 pt-2">
                        <input
                          type="text"
                          value={liveCommentDraft}
                          onChange={(e) => setLiveCommentDraft(e.target.value)}
                          placeholder="Send live comment..."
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

              {endedLiveMeta && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>Broadcast Ended: {endedLiveMeta.title}</p>
                    <p className="text-xs text-slate-600">Would you like to save the replay video to the feed or delete it?</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveReplay}
                      disabled={savingReplay}
                      className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                    >
                      {savingReplay ? 'Saving Replay...' : 'Save Replay to Feed'}
                    </button>
                    <button
                      onClick={async () => {
                        await efadoNexusApi.live.deleteReplay(endedLiveMeta.liveId);
                        setEndedLiveMeta(null);
                        setLiveReplayBlob(null);
                      }}
                      className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
                    >
                      Delete Replay
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {liveRooms.map((room) => (
                <div key={room.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#BE123C] bg-rose-50 px-2.5 py-1 rounded-lg">
                      {room.status === 'LIVE' || room.status === 'live' ? '● Live Now' : 'Ended'}
                    </span>
                    <span className="text-xs text-slate-500">{formatRelativeTime(room.createdAt)}</span>
                  </div>
                  <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{room.title || room.hostName}</h3>
                  <p className="text-sm text-slate-600">
                    Host: {room.hostName || room.ownerName} · ❤️ {room.likesCount || 0}
                  </p>
                  {(room.status === 'LIVE' || room.status === 'live') && activeLiveId !== room.id && (
                    <button
                      onClick={() => handleJoinWebRtcLive(room)}
                      className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                    >
                      Watch / Join Live
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FRIENDS TAB */}
        {activeTab === 'FRIENDS' && (
          <section className="space-y-5">
            {reqsIn.length > 0 && (
              <div className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
                <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Incoming Friend Requests ({reqsIn.length})</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {reqsIn.map((reqUid) => {
                    const person = discoveredPeople.find((p) => p.uid === reqUid) || { uid: reqUid, name: 'EFADO Member' };
                    return (
                      <div key={reqUid} className="p-3.5 rounded-2xl bg-white border border-sky-200 flex items-center justify-between gap-2">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {discoveredPeople.map((person) => {
                const isFriend = myFriends.includes(person.uid);
                const isFollowing = myFollowing.includes(person.uid);
                const isSent = reqsOut.includes(person.uid);
                return (
                  <div key={person.uid} className="p-5 rounded-3xl bg-indigo-50/60 border border-indigo-200 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#3730A3] text-white font-bold flex items-center justify-center text-lg shrink-0">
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
                        className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs ${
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
                        className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs ${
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
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs bg-rose-100 text-[#BE123C] font-bold"
                      >
                        Block
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'NOTIFICATIONS' && (
          <section className="space-y-3">
            {notifications.length === 0 ? (
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                You are all caught up! New reactions, replies, friend requests, and group invites appear here.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${
                    n.isRead ? 'bg-white border-slate-200' : 'bg-sky-50 border-sky-200'
                  }`}
                >
                  <div onClick={() => efadoNexusApi.notifications.markAsRead(n.id)} className="cursor-pointer flex-1">
                    <p className="text-sm font-semibold text-slate-900">{n.body || n.message || n.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{formatRelativeTime(n.createdAt)}</p>
                  </div>
                  {n.type === 'GROUP_INVITE' && n.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, true)}
                        className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => efadoNexusApi.contacts.respondGroupInvite(user, n.id, n.groupId, false)}
                        className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {/* POSTS FEED */}
        {(activeTab === 'FEED' ||
          activeTab === 'STORIES' ||
          activeTab === 'EVENTS' ||
          activeTab === 'WATCH' ||
          activeTab === 'SAVED') && (
          <section className="space-y-4">
            {filteredPosts.map((post) => {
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
                  className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-sky-100 text-[#0F4C8C] font-bold flex items-center justify-center shrink-0">
                        {String(post.authorName || post.ownerName || 'E').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className={`text-sm sm:text-base ${NEXUS_HEADING_CLASS}`}>
                          {post.authorName || post.ownerName || 'EFADO Member'}
                          {post.feeling && <span className="ml-2 text-xs font-semibold text-[#0F4C8C]">is feeling {post.feeling}</span>}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {formatRelativeTime(post.createdAt)} · {post.category || 'GENERAL'}
                          {post.location ? ` · 📍 ${post.location}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Translate post"
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) handleTranslatePost(post, e.target.value as any);
                        }}
                        className="min-h-[38px] px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-[#0F4C8C]"
                      >
                        <option value="">{translatingPostId === post.id ? 'Translating...' : '🌐 Translate'}</option>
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
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 border ${
                          isSaved ? NEXUS_BTN_PRIMARY : 'bg-slate-100 border-slate-300 text-[#222222] font-bold'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {post.content}
                  </p>

                  {translated && (
                    <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-800">
                      <span className="font-extrabold uppercase text-[#0F4C8C]">EFADO Translate ({translated.lang}): </span>
                      <span>{translated.text}</span>
                    </div>
                  )}

                  {Array.isArray(post.taggedFriends) && post.taggedFriends.length > 0 && (
                    <p className="text-xs font-semibold text-[#0F4C8C] flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      <span>With: {post.taggedFriends.join(', ')}</span>
                    </p>
                  )}

                  {post.marketplaceItem && (
                    <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 flex flex-wrap items-center justify-between gap-2">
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
                        className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                      >
                        Chat Seller
                      </button>
                    </div>
                  )}

                  {post.event && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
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
                              onClick={() => efadoNexusApi.feed.rsvpEvent(user, post.id, post.event, choice).catch((e) => setActionMsg(e.message))}
                              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs ${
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
                        <video key={idx} src={m.url} controls className="w-full max-h-80 rounded-2xl bg-slate-100" />
                      ) : (
                        <img key={idx} src={m.url} alt="Post attachment" className="w-full max-h-96 rounded-2xl object-cover border border-slate-100" />
                      )
                    )}

                  {post.poll && Array.isArray(post.poll.options) && (
                    <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
                      <p className="text-sm font-bold text-slate-900">{post.poll.question}</p>
                      {post.poll.options.map((opt: any, idx: number) => {
                        const votes = Array.isArray(opt.votes) ? opt.votes : [];
                        const voted = votes.includes(user.uid);
                        return (
                          <button
                            key={idx}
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
                            <span className="text-xs font-bold">{votes.length} votes</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Reactions Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                    {REACTION_LIST.map((r) => {
                      const count = (reactionsMap[r.key] || []).length + (r.key === 'Like' && Array.isArray(post.likes) ? post.likes.length : 0);
                      const isSelected = myReaction?.key === r.key;
                      return (
                        <button
                          key={r.key}
                          onClick={() => handleReact(post, r.key)}
                          className={`min-h-[38px] px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 border transition-colors ${
                            isSelected
                              ? `${NEXUS_BTN_PRIMARY} border-[#0F4C8C]`
                              : 'bg-slate-100 border-slate-300 text-[#222222] hover:bg-slate-200'
                          }`}
                        >
                          <span>{r.emoji}</span>
                          <span>{r.key}</span>
                          {count > 0 && <span className="font-extrabold">({count})</span>}
                        </button>
                      );
                    })}

                    <button
                      onClick={() =>
                        setOpenCommentsPostId((cur) => (cur === post.id ? null : post.id))
                      }
                      className={`min-h-[38px] px-3 py-1 rounded-xl text-xs flex items-center gap-1 ml-auto ${NEXUS_BTN_DARK}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Comment ({commentsList.length})</span>
                    </button>

                    <button
                      onClick={() => {
                        setShareModalPost(post);
                        setShareCaption('');
                      }}
                      className={`min-h-[38px] px-3 py-1 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_GREEN}`}
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share ({Number(post.shares || 0)})</span>
                    </button>
                  </div>

                  {/* Threaded Comments Drawer */}
                  {openCommentsPostId === post.id && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {topComments.length === 0 ? (
                          <p className="text-xs text-slate-500">No comments yet. Say hello!</p>
                        ) : (
                          topComments.map((c: any, ci: number) => {
                            const children = replyTargets.filter((rc: any) => rc.parentCommentId === c.id);
                            return (
                              <div key={c.id || ci} className="space-y-1.5">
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
                                      className="text-[11px] font-bold text-[#0F4C8C] hover:underline"
                                    >
                                      Reply
                                    </button>
                                  </div>
                                  <p className="text-sm text-slate-700">{c.text}</p>
                                </div>
                                {children.map((ch: any, idx: number) => (
                                  <div key={ch.id || idx} className="ml-6 p-2 rounded-xl bg-sky-50 border border-sky-100">
                                    <p className="text-xs font-bold text-[#0F4C8C]">{ch.authorName || ch.user}</p>
                                    <p className="text-xs text-slate-800">{ch.text}</p>
                                  </div>
                                ))}
                              </div>
                            );
                          })
                        )}
                      </div>

                      {replyingToMap[post.id] && (
                        <div className="flex items-center justify-between px-3 py-1 rounded-xl bg-sky-100 text-xs font-bold text-[#0F4C8C]">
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
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          placeholder={replyingToMap[post.id] ? 'Write a threaded reply...' : 'Write a comment...'}
                          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
                        />
                        <button
                          onClick={() => handleSendComment(post.id)}
                          className={`min-h-[42px] px-4 py-2 rounded-xl text-sm ${NEXUS_BTN_PRIMARY}`}
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {hasMorePosts && activeTab === 'FEED' && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleLoadMorePosts}
                  disabled={loadingMorePosts}
                  className={`min-h-[44px] px-6 py-2 rounded-xl text-sm ${NEXUS_BTN_PRIMARY}`}
                >
                  {loadingMorePosts ? 'Loading more posts...' : 'Load More Posts'}
                </button>
              </div>
            )}

            {filteredPosts.length === 0 && (
              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
                No matching posts here yet. Share the first update above!
              </div>
            )}
          </section>
        )}
      </main>

      {/* Share Post Modal with Custom Caption */}
      {shareModalPost && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Share Post</h3>
              <button onClick={() => setShareModalPost(null)}><X className="w-4 h-4" /></button>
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
                    await efadoNexusApi.feed.sharePost(shareModalPost.id);
                    await efadoNexusApi.feed.createPost(user, {
                      content: `${shareCaption ? `${shareCaption}\n\n` : ''}Shared from ${shareModalPost.authorName || 'Member'}: "${String(shareModalPost.content || '').slice(0, 220)}"`,
                      category: shareModalPost.category || 'GENERAL',
                      media: Array.isArray(shareModalPost.media) ? shareModalPost.media.slice(0, 1) : [],
                    });
                    setShareModalPost(null);
                    setActionMsg('Shared to EFADO Gist World feed!');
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
                  await efadoNexusApi.feed.sharePost(shareModalPost.id);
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

      {/* Group Invite Modal */}
      {inviteGroupTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Invite Friends to {inviteGroupTarget.name}</h3>
              <button onClick={() => setInviteGroupTarget(null)}><X className="w-4 h-4" /></button>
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

      {/* Chat Seller Modal */}
      {chatSellerTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>Message {chatSellerTarget.sellerName}</h3>
              <button onClick={() => setChatSellerTarget(null)}><X className="w-4 h-4" /></button>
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
    </div>
  );
};
