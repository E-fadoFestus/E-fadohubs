import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  type EfadoMomentItem,
  buildInviteUsername,
  createMoment,
  deleteMoment,
  fetchActiveMoments,
  getInviteLink,
  getInviteShareMessage,
  markMomentViewed,
} from '../../services/efadoGrowthApi';
import { compressNexusImage, formatRelativeTime } from './nexusTypes';

export interface EfadoMomentsRowProps {
  user: {
    uid: string;
    displayName?: string;
    photoURL?: string;
    username?: string;
    handle?: string;
    referralCode?: string;
  };
  onReplyInConnect: (friendUserId: string, friendName: string, momentSnippet: string) => void;
  onMomentPosted?: () => void;
}

const MOMENT_BG_PRESETS = ['#4F46E5', '#0F4C8C', '#14532D', '#9F1239', '#92400E', '#111827'];

export const EfadoMomentsRow: React.FC<EfadoMomentsRowProps> = ({
  user,
  onReplyInConnect,
  onMomentPosted,
}) => {
  const [moments, setMoments] = useState<EfadoMomentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [textDraft, setTextDraft] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [bgColor, setBgColor] = useState(MOMENT_BG_PRESETS[0]);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');
  const [showPostShare, setShowPostShare] = useState(false);

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [showViewersList, setShowViewersList] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const inviteUsername = buildInviteUsername(user);
  const inviteLink = getInviteLink(inviteUsername);
  const shareText = getInviteShareMessage(inviteUsername);

  const loadMoments = async () => {
    try {
      const list = await fetchActiveMoments();
      setMoments(list);
    } catch {
      // Non-blocking: hide errors cleanly so Nexus Feed stays fast
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMoments();
  }, [user.uid]);

  // Group moments: mine first, then others (unseen first)
  const orderedMoments = useMemo(() => {
    const now = Date.now();
    const active = moments.filter((m) => Number(m.expiresAtMs || 0) > now);
    const mine = active.filter((m) => m.userId === user.uid);
    const others = active
      .filter((m) => m.userId !== user.uid)
      .sort((a, b) => {
        const aSeen = (a.viewers || []).some((v) => v.uid === user.uid) ? 1 : 0;
        const bSeen = (b.viewers || []).some((v) => v.uid === user.uid) ? 1 : 0;
        return aSeen - bSeen || b.createdAtMs - a.createdAtMs;
      });
    return [...mine, ...others];
  }, [moments, user.uid]);

  const activeMoment = viewerIndex !== null ? orderedMoments[viewerIndex] || null : null;

  useEffect(() => {
    if (!activeMoment || !user.uid || user.uid === 'guest-preview') return;
    if (activeMoment.userId === user.uid) return;
    const alreadySeen = (activeMoment.viewers || []).some((v) => v.uid === user.uid);
    if (alreadySeen) return;
    markMomentViewed({
      momentId: activeMoment.id,
      viewerId: user.uid,
      viewerName: user.displayName || 'EFADO Member',
      viewerPhoto: user.photoURL,
    })
      .then((updatedViewers) => {
        setMoments((prev) =>
          prev.map((m) => (m.id === activeMoment.id ? { ...m, viewers: updatedViewers } : m))
        );
      })
      .catch(() => {});
  }, [activeMoment?.id, user.uid]);

  const handlePublishMoment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError('');
    if (!textDraft.trim() && !mediaUrl) {
      setPostError('Add a photo or short message for your Moment.');
      return;
    }
    setPosting(true);
    try {
      const res = await createMoment({
        userId: user.uid,
        userName: user.displayName || 'EFADO Member',
        userPhoto: user.photoURL,
        mediaUrl,
        text: textDraft.trim(),
        bgColor,
      });
      setMoments((prev) => [res.moment, ...prev]);
      setTextDraft('');
      setMediaUrl('');
      setShowPostShare(true);
      onMomentPosted?.();
    } catch (err: any) {
      setPostError(err?.message || 'Could not post Moment.');
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteCurrent = async () => {
    if (!activeMoment) return;
    try {
      await deleteMoment(activeMoment.id, user.uid);
      setMoments((prev) => prev.filter((m) => m.id !== activeMoment.id));
      setViewerIndex(null);
      setShowViewersList(false);
    } catch {
      // Ignore
    }
  };

  return (
    <>
      {/* Horizontal Moments Row */}
      <section className="p-3.5 sm:p-4 rounded-[16px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[16px] font-extrabold text-[#111111]">Moments (24h)</h3>
          <span className="text-[12px] font-semibold text-[#444444]">
            Disappears after 24 hours
          </span>
        </div>

        <div className="flex items-start gap-3 overflow-x-auto pb-1">
          {/* First circle: My Moment + */}
          <button
            type="button"
            onClick={() => {
              setShowPostShare(false);
              setPostError('');
              setShowCreate(true);
            }}
            className="flex flex-col items-center gap-1.5 shrink-0 w-[74px] cursor-pointer group"
          >
            <div className="relative w-16 h-16 rounded-full p-[3px] bg-gradient-to-tr from-[#4F46E5] via-[#7C3AED] to-[#EC4899]">
              <div className="w-full h-full rounded-full bg-[#EEF2FF] overflow-hidden flex items-center justify-center">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="My Moment" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[18px] font-extrabold text-[#4F46E5]">
                    {String(user.displayName || 'M').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#4F46E5] text-white border-2 border-white flex items-center justify-center shadow">
                <Plus className="w-3.5 h-3.5" />
              </span>
            </div>
            <span className="text-[12px] font-bold text-[#111111] truncate w-full text-center">
              My Moment +
            </span>
          </button>

          {loading ? (
            <div className="py-5 px-2 text-[13px] font-semibold text-[#444444]">Loading Moments...</div>
          ) : (
            orderedMoments.map((m, idx) => {
              const isMine = m.userId === user.uid;
              const seen = isMine || (m.viewers || []).some((v) => v.uid === user.uid);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setShowViewersList(false);
                    setViewerIndex(idx);
                  }}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-[74px] cursor-pointer"
                >
                  <div
                    className={`w-16 h-16 rounded-full p-[3px] ${
                      isMine
                        ? 'bg-gradient-to-tr from-[#059669] to-[#10B981]'
                        : seen
                          ? 'bg-[#D1D5DB]'
                          : 'bg-gradient-to-tr from-[#F59E0B] via-[#EC4899] to-[#4F46E5]'
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-full overflow-hidden flex items-center justify-center border-2 border-white"
                      style={{ backgroundColor: m.bgColor || '#4F46E5' }}
                    >
                      {m.mediaUrl ? (
                        <img src={m.mediaUrl} alt={m.userName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[11px] font-bold text-white px-1 text-center line-clamp-2 leading-tight">
                          {String(m.text || '').slice(0, 22)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[12px] font-bold text-[#111111] truncate w-full text-center">
                    {isMine ? 'My Moment' : m.userName.split(' ')[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Post Moment Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowCreate(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Post a Moment"
        >
          <div
            className="w-full max-w-md rounded-[16px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[19px] font-extrabold text-[#111111]">Post a 24h Moment</h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="min-h-[40px] min-w-[40px] rounded-[10px] bg-[#111111] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {showPostShare ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[12px] bg-[#E6F9EC] border border-[#86EFAC] text-[#14532D] font-bold text-[15px]">
                  Moment is live for 24 hours! (+30 Coins pending if today's Moment task wasn't done yet.)
                </div>
                <p className="text-[15px] font-bold text-[#111111]">
                  Invite friends to view your Moment and earn 200 Coins:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[46px] px-3 rounded-[12px] bg-[#15803D] text-white text-[14px] font-bold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}&quote=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[46px] px-3 rounded-[12px] bg-[#1D4ED8] text-white text-[14px] font-bold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Facebook</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(inviteLink).catch(() => {});
                    }}
                    className="min-h-[46px] px-3 rounded-[12px] bg-[#111111] text-white text-[14px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowPostShare(false);
                    setShowCreate(false);
                  }}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#4F46E5] text-white font-bold text-[15px] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePublishMoment} className="space-y-3.5">
                <div
                  className="rounded-[14px] overflow-hidden min-h-[180px] flex items-center justify-center p-4 relative"
                  style={{ backgroundColor: bgColor }}
                >
                  {mediaUrl ? (
                    <>
                      <img src={mediaUrl} alt="Moment preview" className="max-h-[220px] rounded-[10px] object-contain" />
                      <button
                        type="button"
                        onClick={() => setMediaUrl('')}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white text-[#111111] flex items-center justify-center shadow cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <textarea
                      rows={3}
                      value={textDraft}
                      onChange={(e) => setTextDraft(e.target.value)}
                      placeholder="Write your Moment update..."
                      className="w-full bg-transparent text-white placeholder-white/80 text-center text-[18px] font-bold focus:outline-none resize-none"
                    />
                  )}
                </div>

                {mediaUrl && (
                  <input
                    type="text"
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    placeholder="Add a short caption (optional)..."
                    className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#F8F9FB] border border-[#D1D5DB] text-[15px] font-medium text-[#111111]"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {MOMENT_BG_PRESETS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setBgColor(c)}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                          bgColor === c ? 'border-[#111111] scale-110' : 'border-white shadow'
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Color ${c}`}
                      />
                    ))}
                  </div>
                  <label className="min-h-[42px] px-3.5 py-2 rounded-[10px] bg-[#EEF2FF] border border-[#4F46E5] text-[#312E81] text-[14px] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <ImageIcon className="w-4 h-4" />
                    <span>Add Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const dataUrl = await compressNexusImage(f);
                          setMediaUrl(dataUrl);
                        } catch {
                          setPostError('Could not read photo.');
                        }
                      }}
                    />
                  </label>
                </div>

                {postError && (
                  <p className="p-2.5 rounded-[10px] bg-[#FEE2E2] text-[#991B1B] text-[14px] font-semibold">
                    {postError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={posting}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[16px] font-bold disabled:opacity-60 cursor-pointer"
                >
                  {posting ? 'Posting Moment...' : 'Post Moment (+30 Coins)'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Full-Screen Moment Viewer */}
      {activeMoment && (
        <div
          className="fixed inset-0 z-50 bg-black flex flex-col justify-between"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null || viewerIndex === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
            if (dx < -50 && viewerIndex < orderedMoments.length - 1) {
              setViewerIndex(viewerIndex + 1);
              setShowViewersList(false);
            } else if (dx > 50 && viewerIndex > 0) {
              setViewerIndex(viewerIndex - 1);
              setShowViewersList(false);
            }
            setTouchStartX(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Moment Viewer"
        >
          {/* Top bar */}
          <div className="p-4 flex items-center justify-between gap-2 bg-gradient-to-b from-black/75 to-transparent text-white z-10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#4F46E5] overflow-hidden flex items-center justify-center font-bold shrink-0">
                {activeMoment.userPhoto ? (
                  <img src={activeMoment.userPhoto} alt="" className="w-full h-full object-cover" />
                ) : (
                  activeMoment.userName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-bold truncate">{activeMoment.userName}</p>
                <p className="text-[12px] text-white/85">{formatRelativeTime(activeMoment.createdAtMs)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {activeMoment.userId === user.uid && (
                <button
                  type="button"
                  onClick={handleDeleteCurrent}
                  className="min-h-[42px] min-w-[42px] rounded-full bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Delete Moment"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setViewerIndex(null);
                  setShowViewersList(false);
                }}
                className="min-h-[42px] min-w-[42px] rounded-full bg-white/20 text-white flex items-center justify-center cursor-pointer"
                aria-label="Close Moment"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center media / text */}
          <div
            className="flex-1 flex flex-col items-center justify-center p-4 relative"
            style={{ backgroundColor: activeMoment.mediaUrl ? '#000' : activeMoment.bgColor || '#4F46E5' }}
          >
            {viewerIndex !== null && viewerIndex > 0 && (
              <button
                type="button"
                onClick={() => {
                  setViewerIndex(viewerIndex - 1);
                  setShowViewersList(false);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer z-10"
                aria-label="Previous Moment"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            {viewerIndex !== null && viewerIndex < orderedMoments.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  setViewerIndex(viewerIndex + 1);
                  setShowViewersList(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer z-10"
                aria-label="Next Moment"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {activeMoment.mediaUrl && (
              <img
                src={activeMoment.mediaUrl}
                alt={activeMoment.text || activeMoment.userName}
                className="max-h-[65dvh] max-w-full rounded-[12px] object-contain"
              />
            )}
            {activeMoment.text && (
              <p
                className={`text-white font-bold text-center max-w-lg px-4 ${
                  activeMoment.mediaUrl ? 'mt-3 text-[16px]' : 'text-[24px] leading-snug'
                }`}
              >
                {activeMoment.text}
              </p>
            )}
          </div>

          {/* Bottom bar: Viewers list (Owner) OR Reply -> EFADO Connect Chat */}
          <div className="p-4 bg-gradient-to-t from-black/85 to-transparent text-white space-y-3">
            {activeMoment.userId === user.uid ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowViewersList((v) => !v)}
                  className="w-full min-h-[48px] px-4 rounded-[12px] bg-white/15 hover:bg-white/25 text-white font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-5 h-5" />
                  <span>
                    {(activeMoment.viewers || []).length}{' '}
                    {(activeMoment.viewers || []).length === 1 ? 'person' : 'people'} saw your Moment
                  </span>
                </button>
                {showViewersList && (
                  <div className="max-h-48 overflow-y-auto rounded-[12px] bg-white text-[#111111] p-3 space-y-2">
                    {(activeMoment.viewers || []).length === 0 ? (
                      <p className="text-[14px] font-semibold text-[#444444] text-center py-2">
                        No viewers yet. Share your Moment link to invite friends!
                      </p>
                    ) : (
                      (activeMoment.viewers || []).map((v) => (
                        <div key={v.uid} className="flex items-center justify-between gap-2 text-[14px] font-bold">
                          <span>{v.name}</span>
                          <span className="text-[12px] font-semibold text-[#444444]">
                            {formatRelativeTime(v.viewedAtMs)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const snippet = activeMoment.text || 'your Moment';
                  setViewerIndex(null);
                  onReplyInConnect(activeMoment.userId, activeMoment.userName, snippet);
                }}
                className="w-full min-h-[48px] px-4 rounded-[12px] bg-[#15803D] hover:bg-[#166534] text-white font-bold text-[16px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Reply in EFADO Connect Chat</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default EfadoMomentsRow;
