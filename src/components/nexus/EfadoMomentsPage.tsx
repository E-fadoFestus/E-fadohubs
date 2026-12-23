import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Bookmark,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Music,
  Send,
  Sparkles,
  Tag,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { db, collection, doc, limit, onSnapshot, query, where } from '../../firebase';
import { UserProfile } from '../../types';
import { efadoNexusApi } from '../../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  compressNexusImage,
  formatRelativeTime,
} from './nexusTypes';

interface EfadoMomentsPageProps {
  user: UserProfile;
  onBack: () => void;
}

type MomentsTab = 'PHOTOS' | 'STORIES' | 'EXPLORE' | 'CLOSE_FRIENDS' | 'ARCHIVES' | 'DIRECT' | 'SAVED';

export const EfadoMomentsPage: React.FC<EfadoMomentsPageProps> = ({ user, onBack }) => {
  const [activeTab, setActiveTab] = useState<MomentsTab>('PHOTOS');
  const [moments, setMoments] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [closeFriends, setCloseFriends] = useState<string[]>([]);
  const [followingList, setFollowingList] = useState<string[]>([]);
  const [blockedList, setBlockedList] = useState<string[]>([]);
  const [suggestedPeople, setSuggestedPeople] = useState<any[]>([]);
  const [newFriendInput, setNewFriendInput] = useState('');

  // Upload Carousel Moment form (up to 10 photos)
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [carouselIdxMap, setCarouselIdxMap] = useState<Record<string, number>>({});
  const [caption, setCaption] = useState('');
  const [highlightTitle, setHighlightTitle] = useState('');
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [taggedInput, setTaggedInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [audience, setAudience] = useState<'public' | 'close_friends' | 'archive'>('public');
  const [publishing, setPublishing] = useState(false);

  // Story sticker creation
  const [storyCaption, setStoryCaption] = useState('');
  const [storyPhoto, setStoryPhoto] = useState('');
  const [storyPollQ, setStoryPollQ] = useState('');
  const [storyMusic, setStoryMusic] = useState('Afrobeats Soft Mood');
  const [storyCloseOnly, setStoryCloseOnly] = useState(false);

  // Comments & Direct Moments chat (Vanish Mode + Photo + Reactions)
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [directMsgs, setDirectMsgs] = useState<any[]>([]);
  const [directText, setDirectText] = useState('');
  const [directPhoto, setDirectPhoto] = useState('');
  const [vanishMode, setVanishMode] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const unsubMoments = onSnapshot(query(collection(db, 'nexus_moments'), limit(100)), (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setMoments(items);
    });

    const unsubStories = onSnapshot(query(collection(db, 'nexus_stories'), limit(50)), (snap) => {
      setStories(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubDirect = onSnapshot(
      query(collection(db, 'gist_chat_messages'), where('roomId', '==', 'moments-direct'), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a: any, b: any) => (a.createdAtMs || a.timestamp?.seconds * 1000 || 0) - (b.createdAtMs || b.timestamp?.seconds * 1000 || 0));
        setDirectMsgs(list);
      }
    );

    const unsubPeople = onSnapshot(query(collection(db, 'users'), limit(40)), (snap) => {
      setSuggestedPeople(
        snap.docs
          .map((d) => ({ uid: d.id, ...d.data() }))
          .filter((u) => u.uid !== user.uid)
      );
    });

    let unsubUser: (() => void) | undefined;
    if (user?.uid && user.uid !== 'guest-preview') {
      unsubUser = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data?.closeFriends)) setCloseFriends(data.closeFriends);
          if (Array.isArray(data?.following)) setFollowingList(data.following);
          if (Array.isArray(data?.blockedUsers)) setBlockedList(data.blockedUsers);
        }
      });
    }

    return () => {
      unsubMoments();
      unsubStories();
      unsubDirect();
      unsubPeople();
      unsubUser?.();
    };
  }, [user?.uid]);

  const displayedMoments = useMemo(() => {
    const blockedSet = new Set(blockedList);
    return moments.filter((m) => {
      if (blockedSet.has(m.userId)) return false;
      if (activeTab === 'ARCHIVES') return m.status === 'archived' && m.userId === user.uid;
      if (activeTab === 'SAVED') return Array.isArray(m.savedBy) && m.savedBy.includes(user.uid);
      if (activeTab === 'CLOSE_FRIENDS') return m.audience === 'close_friends';
      if (activeTab === 'EXPLORE') return m.status !== 'archived' && m.audience === 'public';
      return m.status !== 'archived';
    });
  }, [moments, activeTab, user.uid, blockedList]);

  const visibleDirectMsgs = useMemo(() => {
    const now = Date.now();
    return directMsgs.filter((m) => !m.expiresAtMs || m.expiresAtMs > now);
  }, [directMsgs]);

  const handleMultiPhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 10 - photoUrls.length);
    if (files.length === 0) return;
    const uploaded: string[] = [];
    for (const f of files) {
      try {
        const url = await efadoNexusApi.upload.uploadMedia(user, f, 'moments');
        uploaded.push(url);
      } catch {
        const compressed = await compressNexusImage(f).catch(() => '');
        if (compressed) uploaded.push(compressed);
      }
    }
    setPhotoUrls((prev) => [...prev, ...uploaded].slice(0, 10));
  };

  const handleUploadMoment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setFeedback(null);
    try {
      const hashtags = hashtagsInput
        .split(/[\s,]+/)
        .map((t) => t.replace(/^#/, '').trim())
        .filter(Boolean);
      const taggedPeople = taggedInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await efadoNexusApi.moments.createMoment(user, {
        photoUrl: photoUrls[0] || '',
        photos: photoUrls,
        hashtags,
        taggedPeople,
        location: locationInput.trim(),
        caption,
        audience,
        highlightTitle,
      });
      setPhotoUrls([]);
      setCaption('');
      setHighlightTitle('');
      setHashtagsInput('');
      setTaggedInput('');
      setLocationInput('');
      setFeedback('Your Moment has been saved!');
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    } finally {
      setPublishing(false);
    }
  };

  const PURPLE_BTN = `bg-[#6D28D9] hover:bg-[#5B21B6] text-white ${NEXUS_BTN_SHADOW}`;

  return (
    <div className="nexus-root min-h-screen bg-[#F8F9FB] text-[#111111] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-purple-100 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm flex items-center gap-2 ${PURPLE_BTN}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Hub</span>
            </button>
            <div>
              <h1 className={`text-lg sm:text-xl ${NEXUS_HEADING_CLASS}`}>EFADO Moments</h1>
              <p className="text-xs text-slate-600">Carousels, stories with stickers, close friends & direct replies</p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'PHOTOS', label: 'Photos', icon: ImageIcon },
              { id: 'STORIES', label: 'Stories & Highlights', icon: Sparkles },
              { id: 'EXPLORE', label: 'Explore', icon: Compass },
              { id: 'CLOSE_FRIENDS', label: 'Close Friends', icon: Users },
              { id: 'ARCHIVES', label: 'Archives', icon: Archive },
              { id: 'DIRECT', label: 'Moments Chat', icon: MessageCircle },
              { id: 'SAVED', label: 'Saved', icon: Bookmark },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as MomentsTab)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm whitespace-nowrap flex items-center gap-1.5 border ${
                    activeTab === t.id
                      ? `${PURPLE_BTN} border-[#6D28D9]`
                      : 'bg-purple-50 text-[#6D28D9] border-purple-200 font-bold'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {feedback && (
          <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 text-sm font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button onClick={() => setFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Share a Multi-Photo Carousel Moment */}
        {activeTab === 'PHOTOS' && (
          <form onSubmit={handleUploadMoment} className="p-5 rounded-3xl bg-purple-50 border border-purple-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Share Photo Moment (Up to 10 Carousel Photos)</h2>
              <span className="text-xs font-bold text-[#6D28D9]">{photoUrls.length}/10 selected</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className={`min-h-[48px] px-4 py-3 rounded-2xl text-sm flex items-center justify-center gap-2 cursor-pointer ${PURPLE_BTN}`}>
                <Camera className="w-5 h-5" />
                <span>{photoUrls.length > 0 ? 'Add More Photos (Max 10)' : 'Pick Photos from Phone / PC'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleMultiPhotoPick}
                />
              </label>

              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as any)}
                className="min-h-[48px] px-4 py-2 rounded-2xl bg-white border border-purple-200 text-sm font-semibold"
              >
                <option value="public">Visible to Everyone</option>
                <option value="close_friends">Close Friends Only</option>
                <option value="archive">Save Private in Archive</option>
              </select>
            </div>

            {photoUrls.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {photoUrls.map((url, idx) => (
                  <div key={idx} className="relative shrink-0">
                    <img src={url} alt={`Slide ${idx + 1}`} className="h-28 w-28 rounded-2xl object-cover border border-purple-200" />
                    <button
                      type="button"
                      onClick={() => setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 p-1 rounded-full bg-white text-slate-800 shadow"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a story or caption..."
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-purple-200 text-sm"
              />
              <input
                type="text"
                value={highlightTitle}
                onChange={(e) => setHighlightTitle(e.target.value)}
                placeholder="Highlight album name (optional)"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-purple-200 text-sm"
              />
              <input
                type="text"
                value={hashtagsInput}
                onChange={(e) => setHashtagsInput(e.target.value)}
                placeholder="#hashtags (e.g. #Lagos #EFADO)"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-purple-200 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={taggedInput}
                  onChange={(e) => setTaggedInput(e.target.value)}
                  placeholder="@Tag people"
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                />
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Location"
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={publishing}
              className={`min-h-[44px] px-6 py-2.5 rounded-xl text-sm ${PURPLE_BTN}`}
            >
              {publishing ? 'Saving...' : 'Share Moment'}
            </button>
          </form>
        )}

        {/* Stories with Poll / Music / Close Friends Stickers + Viewers */}
        {activeTab === 'STORIES' && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-purple-50 border border-purple-200 space-y-3">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create Story (24h · Stickers & Music)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={storyCaption}
                  onChange={(e) => setStoryCaption(e.target.value)}
                  placeholder="Story caption..."
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                />
                <input
                  type="text"
                  value={storyPollQ}
                  onChange={(e) => setStoryPollQ(e.target.value)}
                  placeholder="Optional Poll Sticker question (Yes / No)"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm"
                />
                <div className="flex items-center gap-2 bg-white border border-purple-200 rounded-xl px-3 min-h-[44px]">
                  <Music className="w-4 h-4 text-[#6D28D9]" />
                  <input
                    type="text"
                    value={storyMusic}
                    onChange={(e) => setStoryMusic(e.target.value)}
                    placeholder="Music sticker track"
                    className="flex-1 text-sm bg-transparent focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 bg-white border border-purple-200 rounded-xl px-3 min-h-[44px] text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={storyCloseOnly}
                    onChange={(e) => setStoryCloseOnly(e.target.checked)}
                  />
                  <span>Close Friends Only Story</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className={`min-h-[44px] px-4 py-2 rounded-xl text-sm flex items-center gap-2 cursor-pointer ${NEXUS_BTN_DARK}`}>
                  <Camera className="w-4 h-4" />
                  <span>{storyPhoto ? 'Story Photo Ready' : 'Pick Story Photo'}</span>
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
                        musicTrack: storyMusic,
                        closeFriendsOnly: storyCloseOnly,
                        stickerPoll: storyPollQ.trim()
                          ? { question: storyPollQ.trim(), optionA: 'Yes 🔥', optionB: 'No ✨' }
                          : undefined,
                      });
                      setStoryCaption('');
                      setStoryPhoto('');
                      setStoryPollQ('');
                      setFeedback('24h Story published with stickers!');
                    } catch (err: any) {
                      setFeedback(err?.message || 'Could not post story.');
                    }
                  }}
                  className={`min-h-[44px] px-5 py-2 rounded-xl text-sm ${PURPLE_BTN}`}
                >
                  Publish 24h Story
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stories.map((st) => (
                <div key={st.id} className="p-3 rounded-2xl bg-pink-50 border border-pink-200 space-y-2">
                  {st.mediaUrl && <img src={st.mediaUrl} alt={st.caption} className="w-full h-32 rounded-xl object-cover" />}
                  <p className="text-xs font-bold text-slate-900 truncate">{st.ownerName || st.authorName}</p>
                  <p className="text-xs text-slate-700 line-clamp-2">{st.caption}</p>
                  {st.musicTrack && <p className="text-[11px] font-semibold text-[#6D28D9]">🎵 {st.musicTrack}</p>}
                  {st.stickerPoll && (
                    <div className="p-2 rounded-xl bg-white border border-pink-200 text-[11px] font-semibold flex items-center gap-1">
                      <Vote className="w-3.5 h-3.5 text-[#BE123C]" />
                      <span>{st.stickerPoll.question}</span>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {Array.isArray(st.viewers) ? st.viewers.length : Number(st.views || 1)} viewers
                    {st.closeFriendsOnly ? ' · 💚 Close Friends' : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Explore: Suggested People + Follow / Block */}
        {activeTab === 'EXPLORE' && (
          <section className="p-5 rounded-3xl bg-purple-50 border border-purple-200 space-y-3">
            <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Discover & Follow Creators ({suggestedPeople.length})</h2>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {suggestedPeople.slice(0, 15).map((p) => {
                const isFollowing = followingList.includes(p.uid);
                const isBlocked = blockedList.includes(p.uid);
                if (isBlocked) return null;
                return (
                  <div key={p.uid} className="w-48 shrink-0 p-3.5 rounded-2xl bg-white border border-purple-200 space-y-2">
                    <p className="text-sm font-bold text-slate-900 truncate">{p.displayName || p.fullName || 'Creator'}</p>
                    <p className="text-[11px] text-slate-500">
                      {(p.followers?.length || 0)} followers
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => efadoNexusApi.social.toggleFollow(user, p.uid, p.displayName || 'Creator', isFollowing)}
                        className={`flex-1 min-h-[34px] px-2.5 py-1 rounded-xl text-xs ${
                          isFollowing ? NEXUS_BTN_DARK : PURPLE_BTN
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                      <button
                        onClick={() => efadoNexusApi.social.friendAction(user, p.uid, p.displayName || 'User', 'BLOCK')}
                        className="min-h-[34px] px-2 py-1 rounded-xl text-xs bg-rose-100 text-[#BE123C] font-bold"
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

        {activeTab === 'CLOSE_FRIENDS' && (
          <section className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-4">
            <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Your Close Friends List</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newFriendInput}
                onChange={(e) => setNewFriendInput(e.target.value)}
                placeholder="Add a close friend name or phone..."
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
              />
              <button
                onClick={async () => {
                  if (!newFriendInput.trim()) return;
                  try {
                    await efadoNexusApi.moments.toggleCloseFriend(user, newFriendInput.trim(), false);
                    setNewFriendInput('');
                    setFeedback('Added to Close Friends!');
                  } catch (err: any) {
                    setFeedback(err?.message || 'Not sent, please try again.');
                  }
                }}
                className={`min-h-[44px] px-5 py-2 rounded-xl text-sm ${NEXUS_BTN_GREEN}`}
              >
                Add Friend
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {closeFriends.map((f) => (
                <button
                  key={f}
                  onClick={() => efadoNexusApi.moments.toggleCloseFriend(user, f, true)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-sm font-semibold flex items-center gap-2"
                >
                  <span>{f}</span>
                  <X className="w-3.5 h-3.5 text-[#BE123C]" />
                </button>
              ))}
              {closeFriends.length === 0 && <p className="text-sm text-slate-600">No close friends added yet.</p>}
            </div>
          </section>
        )}

        {/* Moments Direct Chat with Vanish Mode, Photos & Reactions */}
        {activeTab === 'DIRECT' && (
          <section className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Direct Moments Chat</h2>
              <button
                onClick={() => setVanishMode((v) => !v)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs ${
                  vanishMode ? PURPLE_BTN : NEXUS_BTN_DARK
                }`}
              >
                {vanishMode ? '👻 Vanish Mode: ON (Auto-Expires)' : '👻 Vanish Mode: OFF'}
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {visibleDirectMsgs.map((m) => (
                <div key={m.id} className="p-3 rounded-2xl bg-white border border-sky-100 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#0F4C8C]">
                      {m.senderName || m.ownerName} {m.disappearing ? '· 👻 Vanish' : ''}
                    </p>
                    <div className="flex gap-1">
                      {['❤️', '😂', '😮'].map((em) => (
                        <button
                          key={em}
                          onClick={() => efadoNexusApi.connect.reactMessage(user, m.id, em, m.reactions || {})}
                          className="text-xs px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200"
                        >
                          {em} {Array.isArray(m.reactions?.[em]) && m.reactions[em].length > 0 ? m.reactions[em].length : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                  {m.mediaUrl && <img src={m.mediaUrl} alt="Shared moment" className="max-h-48 rounded-xl object-cover" />}
                  <p className="text-sm text-slate-800">{m.content}</p>
                </div>
              ))}
            </div>

            {directPhoto && (
              <div className="relative inline-block">
                <img src={directPhoto} alt="Ready" className="h-20 rounded-xl border border-sky-200" />
                <button onClick={() => setDirectPhoto('')} className="absolute -top-1 -right-1 p-1 rounded-full bg-white shadow">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <label className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm flex items-center gap-1 cursor-pointer ${NEXUS_BTN_DARK}`}>
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setDirectPhoto(await compressNexusImage(f));
                  }}
                />
              </label>
              <input
                type="text"
                value={directText}
                onChange={(e) => setDirectText(e.target.value)}
                placeholder={vanishMode ? 'Send a vanishing message...' : 'Send a message about a moment...'}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-sky-200 text-sm"
              />
              <button
                onClick={async () => {
                  try {
                    await efadoNexusApi.connect.sendMessage(user, {
                      roomId: 'moments-direct',
                      content: directText,
                      mediaUrl: directPhoto || undefined,
                      msgType: directPhoto ? 'image' : 'text',
                      disappearing: vanishMode,
                      disappearingHours: vanishMode ? 1 : undefined,
                    });
                    setDirectText('');
                    setDirectPhoto('');
                  } catch (err: any) {
                    setFeedback(err?.message || 'Not sent, please try again.');
                  }
                }}
                className={`min-h-[44px] px-5 py-2 rounded-xl text-sm flex items-center gap-1.5 ${NEXUS_BTN_PRIMARY}`}
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </div>
          </section>
        )}

        {/* Photo Moments Grid with Multi-Photo Carousel */}
        {activeTab !== 'DIRECT' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedMoments.map((m) => {
              const liked = Array.isArray(m.likes) && m.likes.includes(user.uid);
              const saved = Array.isArray(m.savedBy) && m.savedBy.includes(user.uid);
              const gallery: string[] = Array.isArray(m.photos) && m.photos.length > 0 ? m.photos : [m.photoUrl].filter(Boolean);
              const curIdx = (carouselIdxMap[m.id] || 0) % Math.max(1, gallery.length);
              return (
                <article key={m.id} className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="relative">
                      <img src={gallery[curIdx]} alt={m.caption} className="w-full h-56 object-cover bg-purple-50" />
                      {gallery.length > 1 && (
                        <>
                          <button
                            onClick={() =>
                              setCarouselIdxMap((p) => ({
                                ...p,
                                [m.id]: (curIdx - 1 + gallery.length) % gallery.length,
                              }))
                            }
                            className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/90 text-slate-900 shadow"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setCarouselIdxMap((p) => ({
                                ...p,
                                [m.id]: (curIdx + 1) % gallery.length,
                              }))
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/90 text-slate-900 shadow"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-slate-900/75 text-white text-[11px] font-bold">
                            {curIdx + 1}/{gallery.length}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>{m.ownerName || m.authorName}</p>
                        <span className="text-xs text-slate-500">{formatRelativeTime(m.createdAt)}</span>
                      </div>
                      {m.highlightTitle && (
                        <span className="inline-block text-xs font-bold text-[#6D28D9] bg-purple-50 px-2.5 py-0.5 rounded-lg">
                          Highlight: {m.highlightTitle}
                        </span>
                      )}
                      <p className="text-sm text-slate-700">{m.caption}</p>
                      {(m.location || (Array.isArray(m.hashtags) && m.hashtags.length > 0) || (Array.isArray(m.taggedPeople) && m.taggedPeople.length > 0)) && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-[#6D28D9] font-semibold">
                          {m.location && <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{m.location}</span>}
                          {Array.isArray(m.hashtags) && m.hashtags.map((h: string) => <span key={h}>#{h}</span>)}
                          {Array.isArray(m.taggedPeople) && m.taggedPeople.length > 0 && (
                            <span className="flex items-center gap-0.5"><Tag className="w-3 h-3" />{m.taggedPeople.join(', ')}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-4 pb-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => efadoNexusApi.moments.toggleLikeMoment(user, m.id, liked).catch((e) => setFeedback(e.message))}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 border ${
                          liked ? `bg-[#BE123C] text-white border-[#BE123C] ${NEXUS_BTN_SHADOW}` : 'bg-slate-100 text-[#222222] border-slate-300 font-bold'
                        }`}
                      >
                        <Heart className="w-4 h-4" />
                        <span>{(m.likes || []).length}</span>
                      </button>
                      <button
                        onClick={() => efadoNexusApi.moments.toggleSaveMoment(user, m.id, saved).catch((e) => setFeedback(e.message))}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 border ${
                          saved ? PURPLE_BTN : 'bg-slate-100 text-[#222222] border-slate-300 font-bold'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={commentDrafts[m.id] || ''}
                        onChange={(e) => setCommentDrafts((p) => ({ ...p, [m.id]: e.target.value }))}
                        placeholder="Add comment..."
                        className="flex-1 min-h-[38px] px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      />
                      <button
                        onClick={async () => {
                          try {
                            await efadoNexusApi.moments.addMomentComment(user, m.id, commentDrafts[m.id] || '');
                            setCommentDrafts((p) => ({ ...p, [m.id]: '' }));
                          } catch (err: any) {
                            setFeedback(err?.message || 'Not sent, please try again.');
                          }
                        }}
                        className={`min-h-[38px] px-3 py-1 rounded-xl text-xs ${PURPLE_BTN}`}
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            {displayedMoments.length === 0 && (
              <div className="col-span-full p-8 rounded-3xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
                No photo moments in this view yet. Upload one above!
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
