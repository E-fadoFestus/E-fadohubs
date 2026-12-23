import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Coins,
  Film,
  Flame,
  Flag,
  Gift,
  Hand,
  Heart,
  Mic,
  MicOff,
  Music,
  Radio,
  Search,
  Share2,
  Sparkles,
  Swords,
  Upload,
  Users,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { db, collection, doc, limit, onSnapshot, query, where } from '../../firebase';
import { UserProfile } from '../../types';
import { ReelFeed } from '../ReelFeed';
import { efadoNexusApi, startEfadoWebRtcSession } from '../../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  formatRelativeTime,
} from './nexusTypes';

interface EfadoVibesPageProps {
  user: UserProfile;
  onBack: () => void;
  creatorStats?: any;
}

const SOUND_CHOICES = [
  'Original Sound',
  'Afrobeats Happy Groove',
  'Lagos Market Hustle Beat',
  'Calm Acoustic Harmony',
  'Celebration Drums',
];

const FILTER_CHOICES = [
  'Natural Bright',
  'Warm Sunshine',
  'Clean Studio Glow',
  'Pastel Soft',
];

export const EfadoVibesPage: React.FC<EfadoVibesPageProps> = ({
  user,
  onBack,
  creatorStats,
}) => {
  const [activeTab, setActiveTab] = useState<'FOR_YOU' | 'FOLLOWING' | 'TRENDING' | 'LIVE' | 'STUDIO' | 'EARNINGS'>('FOR_YOU');
  const [reels, setReels] = useState<any[]>([]);
  const [liveRooms, setLiveRooms] = useState<any[]>([]);
  const [myFollowing, setMyFollowing] = useState<string[]>([]);
  const [discoverQuery, setDiscoverQuery] = useState('');

  // Creator Studio Upload state (supports up to 500MB chunked/Storage upload)
  const [caption, setCaption] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [soundTitle, setSoundTitle] = useState(SOUND_CHOICES[0]);
  const [filterName, setFilterName] = useState(FILTER_CHOICES[0]);
  const [duetFrom, setDuetFrom] = useState('');
  const [textOverlay, setTextOverlay] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  // Full Real Live Room state
  const [liveTitle, setLiveTitle] = useState('');
  const [liveQuality, setLiveQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [activeLiveId, setActiveLiveId] = useState<string | null>(null);
  const [liveRole, setLiveRole] = useState<'host' | 'viewer'>('host');
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'connected' | 'reconnecting' | 'ended'>('idle');
  const [liveComments, setLiveComments] = useState<any[]>([]);
  const [liveCommentDraft, setLiveCommentDraft] = useState('');
  const [liveMuted, setLiveMuted] = useState(false);
  const [liveCamOff, setLiveCamOff] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [endedLive, setEndedLive] = useState<{ liveId: string; title: string; blob: Blob | null } | null>(null);
  const [savingReplay, setSavingReplay] = useState(false);
  const rtcRef = useRef<Awaited<ReturnType<typeof startEfadoWebRtcSession>> | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const unsubReels = onSnapshot(query(collection(db, 'reels'), limit(80)), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      data.sort((a: any, b: any) => (b.likes?.length || 0) - (a.likes?.length || 0));
      setReels(data);
    });
    const unsubLive = onSnapshot(query(collection(db, 'lives'), limit(25)), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setLiveRooms(list);
    });
    let unsubUser: (() => void) | undefined;
    if (user?.uid && user.uid !== 'guest-preview') {
      unsubUser = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        if (snap.exists() && Array.isArray(snap.data()?.following)) {
          setMyFollowing(snap.data()!.following);
        }
      });
    }
    return () => {
      unsubReels();
      unsubLive();
      unsubUser?.();
      rtcRef.current?.stop().catch(() => {});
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

  const totalViews = useMemo(
    () => reels.reduce((acc, r) => acc + Number(r.views || 1), 0),
    [reels]
  );

  const discoveredReels = useMemo(() => {
    const q = discoverQuery.trim().toLowerCase();
    return reels.filter((r) => {
      if (activeTab === 'FOLLOWING') {
        if (!myFollowing.includes(r.authorId || r.userId)) return false;
      }
      if (!q) return true;
      return (
        String(r.caption || '').toLowerCase().includes(q) ||
        String(r.soundTitle || '').toLowerCase().includes(q) ||
        String(r.authorName || '').toLowerCase().includes(q)
      );
    });
  }, [reels, activeTab, myFollowing, discoverQuery]);

  const activeLiveDoc = useMemo(
    () => liveRooms.find((r) => r.id === activeLiveId || r.liveId === activeLiveId) || null,
    [liveRooms, activeLiveId]
  );

  const handleVideoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    setUploadProgress(5);
    setStatusMsg('Uploading short video (up to 500MB supported)...');
    try {
      const url = await efadoNexusApi.upload.uploadMedia(user, f, 'vibes', (pct) => setUploadProgress(pct));
      setVideoUrl(url);
      setStatusMsg('Video uploaded and ready to publish!');
    } catch (err: any) {
      setStatusMsg(err?.message || 'Could not upload that video file.');
    } finally {
      setUploading(false);
    }
  };

  const handlePublishVibe = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setStatusMsg(null);
    try {
      await efadoNexusApi.vibes.publishVibe(user, {
        caption,
        videoUrl,
        soundTitle,
        filterName,
        duetFrom,
        textOverlay,
      });
      setCaption('');
      setVideoUrl('');
      setDuetFrom('');
      setTextOverlay('');
      setUploadProgress(0);
      setStatusMsg('Your short video is live on EFADO Vibes!');
      setActiveTab('FOR_YOU');
    } catch (err: any) {
      setStatusMsg(err?.message || 'Not sent, please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleStartVibeLive = async () => {
    try {
      const title = liveTitle.trim() || `${user.displayName || 'Creator'} Live Vibe`;
      const liveId = await efadoNexusApi.live.startLive(user, {
        hub: 'vibes',
        mode: 'VIDEO',
        title,
      });
      setActiveLiveId(liveId);
      setLiveRole('host');
      setEndedLive(null);
      const session = await startEfadoWebRtcSession(
        {
          collectionName: 'lives',
          sessionId: liveId,
          role: 'host',
          video: true,
          quality: liveQuality,
          recordReplay: true,
        },
        {
          onLocalStream: (stream) => {
            if (videoPreviewRef.current) videoPreviewRef.current.srcObject = stream;
          },
          onRemoteStream: (stream) => {
            if (videoPreviewRef.current) videoPreviewRef.current.srcObject = stream;
          },
          onStatus: (st) => setLiveStatus(st),
        }
      );
      rtcRef.current = session;
      setStatusMsg('Live Vibe started! Camera & microphone active.');
    } catch (err: any) {
      setStatusMsg(err?.message || 'Could not start camera/mic for Live Vibe.');
    }
  };

  const handleJoinVibeLive = async (room: any) => {
    try {
      const id = room.id || room.liveId;
      setActiveLiveId(id);
      const role = room.hostId === user.uid ? 'host' : 'viewer';
      setLiveRole(role);
      const session = await startEfadoWebRtcSession(
        {
          collectionName: 'lives',
          sessionId: id,
          role,
          video: true,
          quality: liveQuality,
        },
        {
          onLocalStream: (s) => {
            if (videoPreviewRef.current && role === 'host') videoPreviewRef.current.srcObject = s;
          },
          onRemoteStream: (s) => {
            if (videoPreviewRef.current && role === 'viewer') videoPreviewRef.current.srcObject = s;
          },
          onStatus: (st) => setLiveStatus(st),
        }
      );
      rtcRef.current = session;
    } catch (err: any) {
      setStatusMsg(err?.message || 'Could not join Live Vibe.');
    }
  };

  const handleEndVibeLive = async () => {
    if (!activeLiveId) return;
    try {
      const title = activeLiveDoc?.title || 'EFADO Live Vibe';
      const blob = await rtcRef.current?.stop();
      rtcRef.current = null;
      if (liveRole === 'host') {
        await efadoNexusApi.live.endLive(user, activeLiveId);
        setEndedLive({ liveId: activeLiveId, title, blob: blob || null });
      }
      setActiveLiveId(null);
      setLiveStatus('ended');
      setStatusMsg(liveRole === 'host' ? 'Live Vibe ended! Save or delete your replay below.' : 'Left Live Vibe.');
    } catch (err: any) {
      setStatusMsg(err?.message || 'Only host can end live.');
    }
  };

  const ROSE_BTN = `bg-[#BE123C] hover:bg-[#9F1239] text-white ${NEXUS_BTN_SHADOW}`;

  return (
    <div className="nexus-root min-h-screen bg-[#F8F9FB] text-[#111111] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-rose-100 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm flex items-center gap-2 ${ROSE_BTN}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Hub</span>
            </button>
            <div>
              <h1 className={`text-lg sm:text-xl ${NEXUS_HEADING_CLASS}`}>EFADO Vibes</h1>
              <p className="text-xs text-slate-600">Short videos, music, duets, real-time Live Vibes & creator earnings</p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'FOR_YOU', label: 'For You', icon: Film },
              { id: 'FOLLOWING', label: 'Following', icon: Users },
              { id: 'TRENDING', label: 'Discover', icon: Flame },
              { id: 'LIVE', label: 'Live Vibes', icon: Radio },
              { id: 'STUDIO', label: 'Create Vibe', icon: Upload },
              { id: 'EARNINGS', label: 'Creator Earnings', icon: Coins },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm whitespace-nowrap flex items-center gap-1.5 border ${
                    activeTab === t.id
                      ? `${ROSE_BTN} border-[#BE123C]`
                      : 'bg-rose-50 text-[#BE123C] border-rose-200 font-bold'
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
        {statusMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-semibold flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'FOR_YOU' && (
          <div className="space-y-6">
            <div className="p-4 sm:p-5 rounded-3xl bg-rose-50 border border-rose-200">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Watch Short Videos</h2>
                  <p className="text-xs text-slate-600">Swipe up or tap arrows to enjoy creator videos</p>
                </div>
                <button
                  onClick={() => setActiveTab('STUDIO')}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm ${ROSE_BTN}`}
                >
                  + Upload Short Video
                </button>
              </div>
              <div className="max-w-md mx-auto rounded-3xl overflow-hidden border border-rose-200 shadow-sm">
                <ReelFeed
                  user={user}
                  onOpenCreator={() => setActiveTab('STUDIO')}
                  onLike={(id) => {
                    const target = reels.find((r) => r.id === id);
                    const liked = Array.isArray(target?.likes) && target.likes.includes(user.uid);
                    efadoNexusApi.vibes.toggleLikeVibe(user, id, liked).catch((e) => setStatusMsg(e.message));
                  }}
                  onShare={(item) => efadoNexusApi.vibes.shareVibe(item.id)}
                  onTip={() => setActiveTab('EARNINGS')}
                />
              </div>
            </div>
          </div>
        )}

        {(activeTab === 'TRENDING' || activeTab === 'FOLLOWING') && (
          <section className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={discoverQuery}
                onChange={(e) => setDiscoverQuery(e.target.value)}
                placeholder="Search sound, #hashtag, or creator..."
                className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {discoveredReels.map((reel) => {
                const liked = Array.isArray(reel.likes) && reel.likes.includes(user.uid);
                const faved = Array.isArray(reel.favouritedBy) && reel.favouritedBy.includes(user.uid);
                return (
                  <div key={reel.id} className="p-5 rounded-3xl bg-purple-50/70 border border-purple-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className={`text-sm ${NEXUS_HEADING_CLASS}`}>{reel.authorName || reel.ownerName || 'Creator'}</h3>
                        <p className="text-xs text-slate-500">
                          {reel.soundTitle || 'Original Sound'} · {reel.filterName || 'Bright'}
                        </p>
                      </div>
                      {reel.duetFrom && (
                        <span className="text-xs font-bold text-[#6D28D9] bg-white px-2.5 py-1 rounded-lg border border-purple-200">
                          Duet / Stitch with {reel.duetFrom}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      {reel.videoUrl && (
                        <video src={reel.videoUrl} controls className="w-full h-56 rounded-2xl bg-slate-100 object-cover" />
                      )}
                      {reel.textOverlay && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-xs font-bold">
                          {reel.textOverlay}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-800">{reel.caption}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => efadoNexusApi.vibes.toggleLikeVibe(user, reel.id, liked).catch((e) => setStatusMsg(e.message))}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 border ${
                          liked ? `${ROSE_BTN} border-[#BE123C]` : 'bg-white text-[#222222] border-slate-300 font-bold'
                        }`}
                      >
                        <Heart className="w-4 h-4" />
                        <span>{(reel.likes || []).length}</span>
                      </button>
                      <button
                        onClick={() => efadoNexusApi.vibes.toggleFavouriteVibe(user, reel.id, faved).catch((e) => setStatusMsg(e.message))}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 border ${
                          faved ? NEXUS_BTN_PRIMARY : 'bg-white text-[#222222] border-slate-300 font-bold'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>{faved ? 'Saved' : 'Favourite'}</span>
                      </button>
                      <button
                        onClick={() => {
                          setDuetFrom(reel.authorName || 'Creator');
                          setActiveTab('STUDIO');
                        }}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW}`}
                      >
                        <Users className="w-4 h-4" />
                        <span>Duet / Stitch</span>
                      </button>
                      <button
                        onClick={() => efadoNexusApi.vibes.shareVibe(reel.id)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share ({reel.shares || 0})</span>
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentText[reel.id] || ''}
                        onChange={(e) => setCommentText((p) => ({ ...p, [reel.id]: e.target.value }))}
                        placeholder="Write a comment..."
                        className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                      />
                      <button
                        onClick={async () => {
                          try {
                            await efadoNexusApi.vibes.addVibeComment(user, reel.id, commentText[reel.id] || '');
                            setCommentText((p) => ({ ...p, [reel.id]: '' }));
                          } catch (err: any) {
                            setStatusMsg(err?.message || 'Not sent, please try again.');
                          }
                        }}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW}`}
                      >
                        Post
                      </button>
                    </div>
                  </div>
                );
              })}
              {discoveredReels.length === 0 && (
                <div className="col-span-full p-6 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                  {activeTab === 'FOLLOWING'
                    ? 'Follow creators in EFADO to see their latest short videos here.'
                    : 'No matching short videos yet.'}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'STUDIO' && (
          <form onSubmit={handlePublishVibe} className="p-6 rounded-3xl bg-rose-50 border border-rose-200 space-y-4 max-w-2xl mx-auto">
            <h2 className={`text-lg ${NEXUS_HEADING_CLASS}`}>Create a Short Video Vibe (Up to 500MB)</h2>
            {duetFrom && (
              <div className="p-3 rounded-2xl bg-white border border-rose-200 flex items-center justify-between text-sm">
                <span>Duet / Stitch with: <strong>{duetFrom}</strong></span>
                <button type="button" onClick={() => setDuetFrom('')} className="text-[#BE123C] font-bold">Clear</button>
              </div>
            )}
            <label className="block p-5 rounded-2xl bg-white border-2 border-dashed border-rose-300 text-center cursor-pointer hover:bg-rose-50/50">
              <Upload className="w-7 h-7 text-[#BE123C] mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">
                {uploading
                  ? `Uploading... ${uploadProgress}%`
                  : videoUrl
                    ? 'Video attached and ready!'
                    : 'Tap to choose a short video from your device (up to 500MB)'}
              </p>
              <input type="file" accept="video/*" className="hidden" onChange={handleVideoPick} />
            </label>

            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a fun title or caption..."
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white border border-rose-200 text-sm"
            />
            <input
              type="text"
              value={textOverlay}
              onChange={(e) => setTextOverlay(e.target.value)}
              placeholder="On-screen Text Overlay (optional)"
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white border border-rose-200 text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Music className="w-3.5 h-3.5 text-[#BE123C]" /> Music & Sound
                </label>
                <select
                  value={soundTitle}
                  onChange={(e) => setSoundTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-rose-200 text-sm"
                >
                  {SOUND_CHOICES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#6D28D9]" /> Visual Filter
                </label>
                <select
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-rose-200 text-sm"
                >
                  {FILTER_CHOICES.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className={`w-full min-h-[48px] rounded-xl text-base ${ROSE_BTN}`}
            >
              {uploading ? 'Uploading...' : 'Publish to EFADO Vibes'}
            </button>
          </form>
        )}

        {activeTab === 'LIVE' && (
          <section className="space-y-4">
            <div className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Go Live on EFADO Vibes (WebRTC + Gifts + PK)</h2>
                  <p className="text-sm text-slate-600">Real camera & mic broadcast, floating hearts, gifts, hand raise & replay.</p>
                </div>
                <select
                  value={liveQuality}
                  onChange={(e) => setLiveQuality(e.target.value as any)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-bold"
                >
                  <option value="low">Data Saver (240p)</option>
                  <option value="medium">Standard (480p)</option>
                  <option value="high">HD Quality (720p)</option>
                </select>
              </div>

              {!activeLiveId ? (
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={liveTitle}
                    onChange={(e) => setLiveTitle(e.target.value)}
                    placeholder="Live Vibe title (e.g. Friday Acoustic Session)"
                    className="flex-1 min-w-[200px] min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                  />
                  <button
                    onClick={handleStartVibeLive}
                    className={`min-h-[44px] px-5 py-2 rounded-xl text-sm ${ROSE_BTN}`}
                  >
                    Start Live Vibe
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-white border border-sky-200 space-y-3">
                  {liveStatus === 'reconnecting' && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                      Reconnecting automatically within 5s...
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold uppercase bg-[#BE123C] text-white px-2.5 py-1 rounded-lg">
                        ● LIVE ({liveStatus})
                      </span>
                      <span className="text-xs font-bold text-slate-700">
                        👁 {activeLiveDoc?.viewerCount || 1} · ❤️ {activeLiveDoc?.likesCount || 0} · 🎁 ₦{Number(activeLiveDoc?.giftsTotal || 0).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {liveRole === 'host' && (
                        <>
                          <button
                            onClick={() => {
                              const next = !liveMuted;
                              setLiveMuted(next);
                              rtcRef.current?.setMuted(next);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                          >
                            {liveMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                            <span>{liveMuted ? 'Unmute' : 'Mute'}</span>
                          </button>
                          <button
                            onClick={() => {
                              const next = !liveCamOff;
                              setLiveCamOff(next);
                              rtcRef.current?.setCameraEnabled(!next);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                          >
                            {liveCamOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                            <span>{liveCamOff ? 'Cam On' : 'Cam Off'}</span>
                          </button>
                          <button
                            onClick={() => rtcRef.current?.flipCamera().catch(() => {})}
                            className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                          >
                            Flip Cam
                          </button>
                        </>
                      )}
                      {liveRole === 'viewer' && (
                        <>
                          <button
                            onClick={() => {
                              const next = !handRaised;
                              setHandRaised(next);
                              efadoNexusApi.live.raiseHand(user, activeLiveId, next);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${
                              handRaised ? NEXUS_BTN_GREEN : NEXUS_BTN_PRIMARY
                            }`}
                          >
                            <Hand className="w-3.5 h-3.5" />
                            <span>{handRaised ? 'Hand Raised' : 'Raise Hand'}</span>
                          </button>
                          <button
                            onClick={() =>
                              efadoNexusApi.live
                                .reportLive(user, activeLiveId, 'Inappropriate content')
                                .then(() => setStatusMsg('Live stream reported to safety team.'))
                            }
                            className="px-3 py-1.5 rounded-xl text-xs bg-slate-100 text-[#BE123C] font-bold flex items-center gap-1"
                          >
                            <Flag className="w-3.5 h-3.5" />
                            <span>Report</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={handleEndVibeLive}
                        className={`px-4 py-1.5 rounded-xl text-xs ${ROSE_BTN}`}
                      >
                        {liveRole === 'host' ? 'End Live (Host)' : 'Leave'}
                      </button>
                    </div>
                  </div>

                  {/* PK Battle Progress Bar */}
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 text-xs font-bold">
                    <span className="flex items-center gap-1 text-[#BE123C]">
                      <Swords className="w-4 h-4" /> PK Score: Host {activeLiveDoc?.pkScoreHost || 0}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-white overflow-hidden border border-rose-200">
                      <div
                        className="h-full bg-[#BE123C]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              20,
                              ((activeLiveDoc?.pkScoreHost || 1) /
                                ((activeLiveDoc?.pkScoreHost || 1) + (activeLiveDoc?.pkScoreGuest || 1))) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-[#0F4C8C]">Guest {activeLiveDoc?.pkScoreGuest || 0}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-2xl overflow-hidden bg-slate-900 aspect-video relative">
                      <video
                        ref={videoPreviewRef}
                        autoPlay
                        playsInline
                        muted={liveRole === 'host'}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between h-60 space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => efadoNexusApi.live.likeLive(user, activeLiveId)}
                          className={`px-2.5 py-1 rounded-lg text-xs ${ROSE_BTN}`}
                        >
                          ❤️ Heart
                        </button>
                        {[100, 500, 1000].map((amt) => (
                          <button
                            key={amt}
                            onClick={() =>
                              efadoNexusApi.live.sendComment(user, activeLiveId, `Sent a ₦${amt} Gift 🎁`, amt)
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 ${NEXUS_BTN_GREEN}`}
                          >
                            <Gift className="w-3 h-3" /> ₦{amt}
                          </button>
                        ))}
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-1">
                        {liveComments.map((c) => (
                          <div key={c.id} className="text-xs bg-white p-2 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
                            <span>
                              <strong className="text-[#0F4C8C]">{c.userName}:</strong> {c.text}
                            </span>
                            {liveRole === 'host' && c.userId !== user.uid && (
                              <div className="flex gap-1 shrink-0">
                                <button
                                  onClick={() => efadoNexusApi.live.moderateViewer(activeLiveId, c.userName, 'MUTE')}
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100"
                                >
                                  Mute
                                </button>
                                <button
                                  onClick={() => efadoNexusApi.live.moderateViewer(activeLiveId, c.userName, 'REMOVE')}
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-[#BE123C]"
                                >
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={liveCommentDraft}
                          onChange={(e) => setLiveCommentDraft(e.target.value)}
                          placeholder="Comment live..."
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

                  {liveRole === 'host' && Array.isArray(activeLiveDoc?.handRaisedUsers) && activeLiveDoc.handRaisedUsers.length > 0 && (
                    <div className="text-xs font-bold text-[#0F4C8C] bg-sky-50 p-2.5 rounded-xl border border-sky-200">
                      ✋ Raised Hands: {activeLiveDoc.handRaisedUsers.join(', ')}
                    </div>
                  )}
                </div>
              )}

              {endedLive && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className={`text-sm ${NEXUS_HEADING_CLASS}`}>Live Ended: {endedLive.title}</p>
                    <p className="text-xs text-slate-600">Save replay to EFADO Vibes feed or delete permanently.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={savingReplay}
                      onClick={async () => {
                        setSavingReplay(true);
                        try {
                          let url = '';
                          if (endedLive.blob) {
                            const f = new File([endedLive.blob], `${endedLive.liveId}.webm`, { type: 'video/webm' });
                            url = await efadoNexusApi.upload.uploadMedia(user, f, 'vibes');
                          }
                          await efadoNexusApi.live.saveReplay(user, {
                            liveId: endedLive.liveId,
                            hub: 'vibes',
                            title: endedLive.title,
                            videoUrl: url || 'https://efado.com/replay-saved',
                          });
                          setEndedLive(null);
                          setStatusMsg('Live Replay saved to Vibes!');
                        } catch (err: any) {
                          setStatusMsg(err?.message || 'Could not save replay.');
                        } finally {
                          setSavingReplay(false);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                    >
                      {savingReplay ? 'Saving...' : 'Save Replay'}
                    </button>
                    <button
                      onClick={async () => {
                        await efadoNexusApi.live.deleteReplay(endedLive.liveId);
                        setEndedLive(null);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
                    >
                      Delete Replay
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {liveRooms.map((r) => (
                <div key={r.id} className="p-5 rounded-3xl bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#BE123C]">
                      {r.status === 'LIVE' || r.status === 'live' ? '● Live Now' : 'Ended'}
                    </span>
                    <span className="text-xs text-slate-500">{formatRelativeTime(r.createdAt)}</span>
                  </div>
                  <h3 className={`text-base ${NEXUS_HEADING_CLASS}`}>{r.title}</h3>
                  <p className="text-xs text-slate-500">Creator: {r.hostName || r.ownerName} · ❤️ {r.likesCount || 0}</p>
                  {(r.status === 'LIVE' || r.status === 'live') && activeLiveId !== r.id && (
                    <button
                      onClick={() => handleJoinVibeLive(r)}
                      className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs ${NEXUS_BTN_PRIMARY}`}
                    >
                      Watch / Join Live
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'EARNINGS' && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-1">
              <p className="text-xs font-bold text-[#1E7A46]">Creator Fund Balance</p>
              <p className="text-2xl font-extrabold text-slate-900">
                ₦{Number(creatorStats?.earnings || 0).toLocaleString()}
              </p>
              <p className="text-xs text-slate-600">₦100 per 1,000 qualified 5s+ views</p>
            </div>
            <div className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-1">
              <p className="text-xs font-bold text-[#0F4C8C]">Videos Published</p>
              <p className="text-2xl font-extrabold text-slate-900">{reels.length}</p>
              <p className="text-xs text-slate-600">Live across EFADO Vibes</p>
            </div>
            <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 space-y-1">
              <p className="text-xs font-bold text-[#B45309]">Total Community Views</p>
              <p className="text-2xl font-extrabold text-slate-900">{totalViews.toLocaleString()}</p>
              <p className="text-xs text-slate-600">Updated automatically</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
