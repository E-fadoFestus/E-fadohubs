import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Coins, 
  Plus, 
  ChevronDown, 
  ChevronUp,
  Volume2,
  VolumeX,
  Music,
  Bookmark,
  Send,
  X,
  Check,
  Flame,
  Sparkles,
  Zap,
  TrendingUp,
  Gift
} from 'lucide-react';
import { collection, query, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { recordQualifiedView } from '../lib/creatorMonetization';
import { efadoNexusApi } from '../services/efadoNexusApi';

interface Reel {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  videoUrl: string;
  caption: string;
  likes: string[];
  comments: any[];
  shares: number;
  tags?: string[];
  linkedAdId?: string;
  linkedAdSlug?: string;
  createdAt?: any;
}

interface ReelFeedProps {
  user: any;
  onOpenCreator: () => void;
  onLike: (id: string) => void;
  onShare: (item: any) => void;
  onTip: (id: string) => void;
  onSelectTag?: (tag: string) => void;
}

export const ReelFeed: React.FC<ReelFeedProps> = ({ 
  user, 
  onOpenCreator, 
  onLike, 
  onShare, 
  onTip,
  onSelectTag 
}) => {
  const [reels, setReels] = useState<Reel[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [likedReels, setLikedReels] = useState<string[]>([]);
  const [savedReels, setSavedReels] = useState<string[]>([]);
  const [followingAuthors, setFollowingAuthors] = useState<string[]>([]);
  
  // Comments modal state (backed by live Firestore currentReel.comments)
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [reelFeedback, setReelFeedback] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [reelsLoaded, setReelsLoaded] = useState(false);
  const [reelsError, setReelsError] = useState<string | null>(null);

  // 5-second qualified view tracking
  const [watchSeconds, setWatchSeconds] = useState(0);
  const [earnedViewToast, setEarnedViewToast] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);

  const touchStartYRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'reels'), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reel));
      data.sort((a, b) => {
        const tA = a.createdAt?.seconds || (a.createdAt instanceof Date ? a.createdAt.getTime() / 1000 : 0);
        const tB = b.createdAt?.seconds || (b.createdAt instanceof Date ? b.createdAt.getTime() / 1000 : 0);
        return tB - tA;
      });

      setReels(data);
      setReelsLoaded(true);
      setReelsError(null);
    }, (error) => {
      console.error("Failed to load reels:", error);
      setReelsLoaded(true);
      setReelsError('Could not load reels right now. Check your connection and retry.');
    });
    return unsub;
  }, []);

  // Track 5-second qualified views for current reel
  useEffect(() => {
    setWatchSeconds(0);
    const interval = setInterval(() => {
      setWatchSeconds(prev => {
        const next = prev + 1;
        if (next === 5 && reels[activeIndex]) {
          // Qualified view logged: >= 5 seconds watch time!
          // Real-time: adds ₦0.20 to pendingBalance, updates creator_stats & wallets
          if (user?.uid) {
            recordQualifiedView(user.uid).then(() => {
              setEarnedViewToast(true);
              setTimeout(() => setEarnedViewToast(false), 3000);
            }).catch(() => {});
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeIndex, reels, user.uid]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleScroll('DOWN');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleScroll('UP');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, reels.length]);

  const handleScroll = (direction: 'UP' | 'DOWN') => {
    if (direction === 'DOWN' && activeIndex < reels.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else if (direction === 'UP' && activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
    }
  };

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartYRef.current - touchEndY;
    if (diff > 50) {
      handleScroll('DOWN');
    } else if (diff < -50) {
      handleScroll('UP');
    }
  };

  // Wheel scroll debounce
  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 50) {
      handleScroll('DOWN');
    } else if (e.deltaY < -50) {
      handleScroll('UP');
    }
  };

  const currentReel = reels[activeIndex];
  if (!currentReel) {
    return (
      <div className="relative w-full max-w-md h-full min-h-[420px] bg-slate-950 md:rounded-[2.5rem] border border-white/10 shadow-2xl p-8 flex flex-col items-center justify-center text-center text-white gap-4">
        <Flame className="w-10 h-10 text-amber-400" />
        <div>
          <h3 className="text-lg font-bold">{reelsError ? 'Reels Unavailable' : reelsLoaded ? 'No Reels Posted Yet' : 'Loading Reels...'}</h3>
          <p className="text-xs text-slate-300 mt-1">
            {reelsError || (reelsLoaded ? 'Upload the first video reel in EFADO Nexus Hub to start earning from views.' : 'Fetching the latest videos from EFADO servers...')}
          </p>
        </div>
        {reelsLoaded && (
          <button
            type="button"
            onClick={onOpenCreator}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0A4D2E] to-[#1E7A46] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Reel
          </button>
        )}
      </div>
    );
  }

  const realLikes: string[] = Array.isArray(currentReel.likes) ? currentReel.likes : [];
  const activeComments: any[] = Array.isArray(currentReel.comments) ? currentReel.comments : [];
  const isLiked = likedReels.includes(currentReel.id) || Boolean(user?.uid && realLikes.includes(user.uid));
  const likeCount = realLikes.length + (likedReels.includes(currentReel.id) && !realLikes.includes(user?.uid) ? 1 : 0);
  const isSaved = savedReels.includes(currentReel.id);
  const isFollowing = followingAuthors.includes(currentReel.authorId);

  const showToast = (msg: string) => {
    setReelFeedback(msg);
    window.setTimeout(() => setReelFeedback((cur) => (cur === msg ? null : cur)), 3000);
  };

  const toggleLike = async () => {
    const currentlyLiked = isLiked;
    setLikedReels(prev =>
      currentlyLiked ? prev.filter(id => id !== currentReel.id) : [...prev, currentReel.id]
    );
    try {
      await efadoNexusApi.vibes.toggleLikeVibe(user, currentReel.id, currentlyLiked);
      onLike(currentReel.id);
    } catch (err: any) {
      setLikedReels(prev =>
        currentlyLiked ? [...prev, currentReel.id] : prev.filter(id => id !== currentReel.id)
      );
      showToast(err?.message || 'Sign in to like reels.');
    }
  };

  const toggleSave = async () => {
    const currentlySaved = isSaved;
    setSavedReels(prev =>
      currentlySaved ? prev.filter(id => id !== currentReel.id) : [...prev, currentReel.id]
    );
    try {
      await efadoNexusApi.vibes.toggleFavouriteVibe(user, currentReel.id, currentlySaved);
      showToast(currentlySaved ? 'Removed from saved reels.' : 'Saved to your favourites!');
    } catch (err: any) {
      setSavedReels(prev =>
        currentlySaved ? [...prev, currentReel.id] : prev.filter(id => id !== currentReel.id)
      );
      showToast(err?.message || 'Sign in to save reels.');
    }
  };

  const toggleFollow = async () => {
    const currentlyFollowing = isFollowing;
    setFollowingAuthors(prev =>
      currentlyFollowing ? prev.filter(id => id !== currentReel.authorId) : [...prev, currentReel.authorId]
    );
    try {
      await efadoNexusApi.social.toggleFollow(user, currentReel.authorId, currentReel.authorName, currentlyFollowing);
      showToast(currentlyFollowing ? `Unfollowed ${currentReel.authorName}` : `Following ${currentReel.authorName}!`);
    } catch (err: any) {
      setFollowingAuthors(prev =>
        currentlyFollowing ? [...prev, currentReel.authorId] : prev.filter(id => id !== currentReel.authorId)
      );
      showToast(err?.message || 'Sign in to follow creators.');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCommentText.trim();
    if (!clean || commentSubmitting) return;
    setCommentSubmitting(true);
    try {
      await efadoNexusApi.vibes.addVibeComment(user, currentReel.id, clean);
      setNewCommentText('');
      showToast('Comment posted!');
    } catch (err: any) {
      showToast(err?.message || 'Could not post comment. Please sign in and retry.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleShareReel = async () => {
    await efadoNexusApi.vibes.shareVibe(currentReel.id);
    onShare(currentReel);
    const shareUrl = `${window.location.origin}/hub/nexus-hub/vibes`;
    const shareText = `Watch this reel on EFADO Nexus Hub: "${currentReel.caption || 'EFADO Reel'}"`;
    if (navigator.share) {
      navigator.share({ title: 'EFADO Reel', text: shareText, url: shareUrl }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} ${shareUrl}`).then(() => showToast('Reel link copied to share!')).catch(() => {});
    }
  };

  return (
    <div 
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      className="relative w-full max-w-md h-full aspect-[9/16] bg-black md:rounded-[2.5rem] shadow-2xl overflow-hidden group select-none flex flex-col justify-between"
    >
      {/* Background Video Player */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={currentReel.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-0 bg-black flex items-center justify-center"
        >
          {currentReel.videoUrl && (
            currentReel.videoUrl.includes('.mp4') || 
            currentReel.videoUrl.includes('.webm') || 
            currentReel.videoUrl.includes('.mov') ||
            currentReel.videoUrl.includes('firebasestorage') ||
            currentReel.videoUrl.startsWith('blob:') ||
            currentReel.videoUrl.startsWith('data:video') ||
            currentReel.videoUrl.includes('mixkit') ||
            currentReel.videoUrl.includes('pexels') ||
            !currentReel.videoUrl.match(/\.(jpeg|jpg|png|webp|gif)/i)
          ) ? (
            <div className="relative w-full h-full">
              <video 
                ref={videoPlayerRef}
                src={currentReel.videoUrl} 
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => {
                  if (videoPlayerRef.current) {
                    if (videoPlayerRef.current.paused) {
                      videoPlayerRef.current.play();
                      setIsPlaying(true);
                    } else {
                      videoPlayerRef.current.pause();
                      setIsPlaying(false);
                    }
                  }
                }}
                onTimeUpdate={() => {
                  if (videoPlayerRef.current) {
                    const cur = videoPlayerRef.current.currentTime;
                    const dur = videoPlayerRef.current.duration || 1;
                    setPlaybackProgress((cur / dur) * 100);
                  }
                }}
                onWaiting={() => setIsBuffering(true)}
                onPlaying={() => { setIsBuffering(false); setIsPlaying(true); }}
              />

              {/* Buffering Spinner */}
              {isBuffering && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                  <div className="w-12 h-12 border-3 border-purple-500 border-t-transparent rounded-full animate-spin shadow-lg" />
                </div>
              )}

              {/* Paused Overlay Indicator */}
              {!isPlaying && !isBuffering && (
                <div 
                  onClick={() => {
                    videoPlayerRef.current?.play();
                    setIsPlaying(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer pointer-events-auto"
                >
                  <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white scale-110 shadow-2xl">
                    <div className="w-0 h-0 border-y-[10px] border-y-transparent border-l-[18px] border-l-white ml-1" />
                  </div>
                </div>
              )}

              {/* Bottom Video Progress Scrubber */}
              <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20 z-20">
                <div 
                  style={{ width: `${playbackProgress}%` }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-150"
                />
              </div>
            </div>
          ) : currentReel.videoUrl ? (
            <img 
              src={currentReel.videoUrl} 
              alt="Reel background" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/90 pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Top Header Overlay */}
      <div className="relative z-30 p-4 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-bold text-white">
          <Flame className="w-4 h-4 text-rose-500" />
          <span>Reels ({activeIndex + 1}/{reels.length})</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Create Reel Pulsing Button */}
          <button 
            onClick={onOpenCreator}
            className="px-4 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] hover:from-[#7C3AED] hover:to-[#0891B2] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-lg shadow-[#8B5CF6]/50 animate-pulse active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Create Reel
          </button>

          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 bg-black/40 backdrop-blur-md hover:bg-black/60 rounded-full text-white transition-all border border-white/10"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Real-time Qualified View Reward Toast */}
      <AnimatePresence>
        {earnedViewToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-16 left-4 right-4 z-50 mx-auto max-w-xs bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#FACC15] p-2.5 rounded-2xl shadow-2xl flex items-center gap-2.5 text-white"
          >
            <div className="w-7 h-7 rounded-xl bg-black/30 flex items-center justify-center font-black text-xs text-amber-300">
              ₦
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold leading-tight">+₦0.20 Earned!</p>
              <p className="text-[10px] text-white/85 leading-tight">5s Qualified View Logged to Creator Wallet</p>
            </div>
            <Sparkles className="w-4 h-4 text-white animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right Sidebar - TikTok Style Action Bar */}
      <div className="absolute right-3 bottom-20 z-40 flex flex-col items-center gap-4 pointer-events-auto">
        {/* Creator Avatar with Follow Ring */}
        <div className="relative mb-1">
          <div className="w-12 h-12 rounded-full border-2 border-[#8B5CF6] p-0.5 bg-slate-900 shadow-xl overflow-hidden flex items-center justify-center text-white font-black text-sm">
            {currentReel.authorPhoto ? (
              <img 
                src={currentReel.authorPhoto} 
                alt={currentReel.authorName} 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span>{(currentReel.authorName || 'E').charAt(0).toUpperCase()}</span>
            )}
          </div>
          {!isFollowing && currentReel.authorId !== user.uid && (
            <button 
              onClick={toggleFollow}
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-all border-2 border-slate-950"
            >
              <Plus className="w-3 h-3 font-bold" />
            </button>
          )}
        </div>

        {/* Like Button */}
        <button 
          onClick={toggleLike}
          className="flex flex-col items-center gap-1 group active:scale-90 transition-transform"
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
            isLiked 
              ? 'bg-rose-600/90 border-rose-500 shadow-lg shadow-rose-500/40 text-white' 
              : 'bg-black/40 border-white/20 text-white hover:bg-black/60'
          }`}>
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-white' : ''}`} />
          </div>
          <span className="text-[10px] font-bold text-white drop-shadow-md">
            {likeCount.toLocaleString()}
          </span>
        </button>

        {/* Comments Button */}
        <button 
          onClick={() => setShowCommentsModal(true)}
          className="flex flex-col items-center gap-1 group active:scale-90 transition-transform"
        >
          <div className="w-11 h-11 bg-black/40 backdrop-blur-md border border-white/20 hover:bg-black/60 rounded-full flex items-center justify-center text-white transition-all">
            <MessageCircle className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold text-white drop-shadow-md">
            {activeComments.length}
          </span>
        </button>

        {/* Tip / Gift Button */}
        <button 
          onClick={() => onTip(currentReel.id)}
          className="flex flex-col items-center gap-1 group active:scale-90 transition-transform"
        >
          <div className="w-11 h-11 bg-gradient-to-tr from-amber-500 to-rose-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-amber-500/30 transition-all">
            <Gift className="w-5 h-5 animate-bounce" />
          </div>
          <span className="text-[10px] font-bold text-amber-300 drop-shadow-md">
            Gift
          </span>
        </button>

        {/* Save / Bookmark Button */}
        <button 
          onClick={toggleSave}
          className="flex flex-col items-center gap-1 group active:scale-90 transition-transform"
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
            isSaved 
              ? 'bg-amber-500/90 border-amber-400 text-white shadow-md' 
              : 'bg-black/40 border-white/20 text-white hover:bg-black/60'
          }`}>
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-white' : ''}`} />
          </div>
          <span className="text-[10px] font-bold text-white drop-shadow-md">
            Save
          </span>
        </button>

        {/* Share Button */}
        <button 
          type="button"
          onClick={() => void handleShareReel()}
          className="flex flex-col items-center gap-1 group active:scale-90 transition-transform cursor-pointer"
        >
          <div className="w-11 h-11 bg-black/40 backdrop-blur-md border border-white/20 hover:bg-black/60 rounded-full flex items-center justify-center text-white transition-all">
            <Share2 className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold text-white drop-shadow-md">
            {Number(currentReel.shares || 0).toLocaleString()}
          </span>
        </button>

        {/* Direct Share Link Button */}
        <button 
          type="button"
          onClick={() => {
            void efadoNexusApi.vibes.shareVibe(currentReel.id);
            const text = `Watch this reel on EFADO Nexus Hub: "${currentReel.caption || 'EFADO Reel'}"`;
            const url = `${window.location.origin}/hub/nexus-hub/vibes`;
            const waLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(text + '\n' + url)}`;
            if (navigator.share) {
              navigator.share({ title: 'EFADO Reel', text, url }).catch(() => {
                navigator.clipboard?.writeText(waLink).catch(() => {});
                showToast('Share link copied!');
              });
            } else {
              navigator.clipboard?.writeText(`${text}\n${url}`).then(() => showToast('WhatsApp share text copied!')).catch(() => {});
            }
          }}
          className="flex flex-col items-center gap-1 group active:scale-90 transition-transform cursor-pointer"
          title="Share Reel"
        >
          <div className="w-11 h-11 bg-emerald-600/40 backdrop-blur-md border border-emerald-500/40 hover:bg-emerald-600 rounded-full flex items-center justify-center text-emerald-300 hover:text-white transition-all shadow-lg shadow-emerald-900/30">
            <Share2 className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-bold text-emerald-300 drop-shadow-md">
            Share
          </span>
        </button>
      </div>

      {reelFeedback && (
        <div className="absolute top-16 left-4 right-4 z-50 mx-auto max-w-xs rounded-xl bg-slate-900/95 border border-emerald-400/50 px-3 py-2 text-center text-xs font-semibold text-white shadow-xl">
          {reelFeedback}
        </div>
      )}

      {/* Bottom Info Overlay - TikTok Style */}
      <div className="relative z-30 p-5 space-y-2 pointer-events-auto max-w-[80%]">
        {/* Author Handle & Verified Badge */}
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-bold text-white drop-shadow-md truncate">
            @{currentReel.authorName.toLowerCase().replace(/\s/g, '_')}
          </h4>
          <span className="px-1.5 py-0.5 bg-[#8B5CF6]/30 border border-[#8B5CF6]/50 text-[#06B6D4] text-[9px] font-bold uppercase rounded-full">
            Verified
          </span>
        </div>

        {/* Caption & Hashtags */}
        <p className="text-xs text-slate-100 font-normal leading-relaxed drop-shadow-md line-clamp-2">
          {currentReel.caption.split(' ').map((word, i) => {
            if (word.startsWith('#')) {
              return (
                <span 
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectTag) onSelectTag(word);
                  }}
                  className="text-[#06B6D4] font-bold cursor-pointer hover:underline mr-1"
                >
                  {word}{' '}
                </span>
              );
            }
            return <span key={i}>{word} </span>;
          })}
        </p>

        {(currentReel.linkedAdSlug || currentReel.linkedAdId) && (
          <a
            href={`/advert/${currentReel.linkedAdSlug || currentReel.linkedAdId}`}
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
          >
            View Full Advert &rarr;
          </a>
        )}

        {/* Rotating Music Disc & Sound Track Marquee */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
            <Music className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span className="text-[11px] truncate max-w-[160px]">Original Sound - EFADO Viral</span>
          </div>

          {/* Rotating vinyl disc */}
          <div className="w-8 h-8 rounded-full border-2 border-slate-700 bg-slate-950 p-1 flex items-center justify-center animate-spin" style={{ animationDuration: '4s' }}>
            <div className="w-3 h-3 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#06B6D4]" />
          </div>
        </div>
      </div>

      {/* Scroll Navigation Arrows */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2 pointer-events-auto opacity-40 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={() => handleScroll('UP')}
          disabled={activeIndex === 0}
          className="p-2 bg-black/50 hover:bg-black/80 rounded-full text-white disabled:opacity-20 transition-all border border-white/10"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <button 
          onClick={() => handleScroll('DOWN')}
          disabled={activeIndex === reels.length - 1}
          className="p-2 bg-black/50 hover:bg-black/80 rounded-full text-white disabled:opacity-20 transition-all border border-white/10"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Comments Drawer */}
      <AnimatePresence>
        {showCommentsModal && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full bg-[#121A2F] border-t border-white/15 rounded-t-3xl p-5 shadow-2xl flex flex-col max-h-[70%] text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Comments ({activeComments.length})
                </h4>
                <button 
                  onClick={() => setShowCommentsModal(false)}
                  className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comments List */}
              <div className="flex-grow overflow-y-auto custom-scrollbar py-4 space-y-3">
                {activeComments.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No comments yet. Start the conversation!</p>
                ) : (
                  activeComments.map((c: any, idx: number) => (
                    <div key={c.id || idx} className="text-xs leading-relaxed">
                      <span className="font-bold text-[#06B6D4] mr-1.5">@{c.user || c.authorName || 'Member'}:</span>
                      <span className="text-slate-200">{c.text}</span>
                    </div>
                  ))
                )}
              </div>

              {/* Comment Input */}
              <form onSubmit={(e) => void handleAddComment(e)} className="pt-2 border-t border-white/10 flex items-center gap-2">
                <input 
                  type="text"
                  placeholder="Add comment..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="flex-grow bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
                />
                <button 
                  type="submit"
                  disabled={commentSubmitting || !newCommentText.trim()}
                  className="p-2.5 bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white rounded-xl shadow-md active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
