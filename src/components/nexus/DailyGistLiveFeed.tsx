import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle, MessageSquare, Send, Trash2 } from 'lucide-react';
import type { UserProfile } from '../../types';
import {
  MAX_REPLY_LENGTH,
  addVoteReply,
  deleteVoteReply,
  subscribeDailyGistVotes,
  subscribeVoteLikes,
  subscribeVoteReplies,
  toggleVoteLike,
  type DailyGistReplyDoc,
  type DailyGistVoteDoc,
} from '../../services/dailyGistService';
import { formatRelativeTime } from './nexusTypes';

export interface DailyGistLiveFeedProps {
  dateKey: string;
  user: UserProfile;
  isAdmin?: boolean;
}

interface ReasonCardProps {
  dateKey: string;
  vote: DailyGistVoteDoc;
  user: UserProfile;
  isSignedIn: boolean;
  isAdmin: boolean;
}

const DailyGistReasonCard: React.FC<ReasonCardProps> = ({
  dateKey,
  vote,
  user,
  isSignedIn,
  isAdmin,
}) => {
  const [likeCount, setLikeCount] = useState(0);
  const [likedByMe, setLikedByMe] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const [replies, setReplies] = useState<DailyGistReplyDoc[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);
  const [deletingReplyId, setDeletingReplyId] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    const unsubLikes = subscribeVoteLikes(dateKey, vote.userId, user.uid, (state) => {
      setLikeCount(state.count);
      setLikedByMe(state.likedByMe);
    });
    const unsubReplies = subscribeVoteReplies(dateKey, vote.userId, setReplies);
    return () => {
      unsubLikes();
      unsubReplies();
    };
  }, [dateKey, vote.userId, user.uid, isSignedIn]);

  const isA = vote.choice === 'A';
  const displayName = vote.userName || 'EFADO Member';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'E';
  const timeLabel = formatRelativeTime(vote.updatedAt || vote.createdAt);

  const handleToggleLike = async () => {
    if (likeBusy) return;
    setCardError(null);
    if (!isSignedIn) {
      setCardError('Please sign in to like this reason.');
      return;
    }
    setLikeBusy(true);
    try {
      await toggleVoteLike({
        dateKey,
        voteUid: vote.userId,
        user,
        currentlyLiked: likedByMe,
      });
    } catch (err: any) {
      setCardError(err?.message || 'Could not update like right now.');
    } finally {
      setLikeBusy(false);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (replyBusy) return;
    setCardError(null);
    if (!isSignedIn) {
      setCardError('Please sign in to reply.');
      return;
    }
    const clean = replyText.trim();
    if (!clean) {
      setCardError('Please write a reply first.');
      return;
    }
    setReplyBusy(true);
    try {
      await addVoteReply({
        dateKey,
        voteUid: vote.userId,
        user,
        text: clean,
      });
      setReplyText('');
    } catch (err: any) {
      setCardError(err?.message || 'Could not post reply right now.');
    } finally {
      setReplyBusy(false);
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    if (deletingReplyId) return;
    setCardError(null);
    setDeletingReplyId(replyId);
    try {
      await deleteVoteReply({ dateKey, voteUid: vote.userId, replyId });
    } catch (err: any) {
      setCardError(err?.message || 'Could not delete reply.');
    } finally {
      setDeletingReplyId(null);
    }
  };

  return (
    <article className="rounded-[14px] bg-[#FAF8FD] border border-purple-100 p-3.5 space-y-2.5">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-gradient-to-br from-[#4B0082] to-[#7C3AED] text-white font-black text-sm flex items-center justify-center ring-2 ring-white shadow-xs">
          {vote.userPhoto ? (
            <img
              src={vote.userPhoto}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>

        {/* Body */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-extrabold text-[#1E0E33] truncate">{displayName}</span>
              <span
                className={`w-5 h-5 rounded-md text-[11px] font-black flex items-center justify-center shrink-0 ${
                  isA ? 'bg-[#FFC107] text-[#1E0E33]' : 'bg-[#4B0082] text-white'
                }`}
                title={`Chose option ${vote.choice}`}
              >
                {vote.choice}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
              {timeLabel}
            </span>
          </div>

          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
            {vote.reason}
          </p>

          {/* Action Row: Like + Reply */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={likeBusy}
              aria-pressed={likedByMe}
              className={`min-h-[34px] px-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 ${
                likedByMe
                  ? 'bg-rose-50 border border-rose-200 text-rose-600'
                  : 'bg-white border border-purple-100 text-slate-600 hover:border-rose-200 hover:text-rose-600'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span className="tabular-nums">{likeCount}</span>
              <span>{likedByMe ? 'Liked' : 'Like'}</span>
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className={`min-h-[34px] px-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                expanded
                  ? 'bg-[#4B0082] text-white'
                  : 'bg-white border border-purple-100 text-slate-600 hover:border-[#4B0082]/40 hover:text-[#4B0082]'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="tabular-nums">{replies.length}</span>
              <span>Reply</span>
            </button>
          </div>
        </div>
      </div>

      {cardError && (
        <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-[10px] px-3 py-1.5">
          {cardError}
        </p>
      )}

      {/* Expandable Replies Section */}
      {expanded && (
        <div className="pt-2.5 border-t border-purple-100 space-y-2.5 pl-2 sm:pl-12">
          <form onSubmit={handlePostReply} className="space-y-1.5">
            <div className="flex gap-2 items-start">
              <textarea
                rows={2}
                maxLength={MAX_REPLY_LENGTH}
                value={replyText}
                onChange={(e) => {
                  setCardError(null);
                  setReplyText(e.target.value.slice(0, MAX_REPLY_LENGTH));
                }}
                placeholder={isSignedIn ? 'Write a reply...' : 'Sign in to reply...'}
                disabled={!isSignedIn || replyBusy}
                className="flex-1 min-w-0 px-3 py-2 rounded-[12px] bg-white border border-purple-200 focus:outline-none focus:border-[#4B0082] text-xs sm:text-sm text-[#1E0E33] placeholder-slate-400 resize-none disabled:bg-slate-50"
              />
              <button
                type="submit"
                disabled={!isSignedIn || replyBusy || !replyText.trim()}
                aria-label="Post reply"
                className="min-h-[40px] px-3 rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] disabled:opacity-50 text-[#1E0E33] font-extrabold text-xs inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{replyBusy ? '...' : 'Send'}</span>
              </button>
            </div>
            <div className="flex justify-end text-[10px] font-semibold text-slate-500 tabular-nums">
              {replyText.length}/{MAX_REPLY_LENGTH}
            </div>
          </form>

          {replies.length === 0 ? (
            <p className="text-xs text-slate-500 font-medium py-1">
              No replies yet. Start the conversation!
            </p>
          ) : (
            <div className="space-y-2">
              {replies.map((reply) => {
                const replyInitial = reply.name.trim().charAt(0).toUpperCase() || 'E';
                const canDelete = isSignedIn && (reply.uid === user.uid || isAdmin);
                return (
                  <div
                    key={reply.id}
                    className="rounded-[12px] bg-white border border-purple-100 px-3 py-2.5 flex items-start gap-2.5"
                  >
                    <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 bg-[#4B0082] text-white text-[11px] font-black flex items-center justify-center">
                      {reply.photo ? (
                        <img
                          src={reply.photo}
                          alt={reply.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{replyInitial}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#1E0E33] truncate">
                          {reply.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
                            {formatRelativeTime(reply.createdAt)}
                          </span>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReply(reply.id)}
                              disabled={deletingReplyId === reply.id}
                              aria-label="Delete reply"
                              className="text-slate-400 hover:text-red-600 disabled:opacity-50 p-0.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                        {reply.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export const DailyGistLiveFeed: React.FC<DailyGistLiveFeedProps> = ({
  dateKey,
  user,
  isAdmin = false,
}) => {
  const isSignedIn = Boolean(user?.uid && user.uid !== 'guest-preview');
  const [votes, setVotes] = useState<DailyGistVoteDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(isSignedIn);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      setVotes([]);
      setLoading(false);
      setErrorMsg(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeDailyGistVotes(
      dateKey,
      (items) => {
        setVotes(items);
        setLoading(false);
      },
      () => {
        setErrorMsg('Could not load today’s live gist feed right now.');
        setLoading(false);
      }
    );
    return () => unsub();
  }, [dateKey, isSignedIn]);

  return (
    <section
      aria-label="Today's Live Gist Feed"
      className="rounded-[18px] bg-white border border-purple-100 shadow-[0_8px_24px_rgba(75,0,130,0.08)] p-4 sm:p-5 space-y-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              votes.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-[#FFC107]'
            }`}
          />
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-black text-[#1E0E33] leading-tight truncate">
              Today&apos;s Live Gist
            </h2>
            <p className="text-xs text-slate-500 font-medium leading-tight">
              Latest reasons from today&apos;s votes
            </p>
          </div>
        </div>
        {isSignedIn && (
          <span className="px-2.5 py-1 rounded-full bg-[#F3E8FF] text-[#4B0082] text-xs font-extrabold whitespace-nowrap shrink-0 tabular-nums">
            {votes.length} {votes.length === 1 ? 'reason' : 'reasons'}
          </span>
        )}
      </div>

      {/* Signed-Out Notice (matches authenticated read rule) */}
      {!isSignedIn ? (
        <div className="rounded-[14px] bg-[#F8F5FC] border border-purple-100 px-4 py-6 text-center space-y-1.5">
          <div className="w-10 h-10 rounded-full bg-white text-[#4B0082] flex items-center justify-center mx-auto shadow-2xs">
            <MessageSquare className="w-5 h-5" />
          </div>
          <p className="text-sm font-extrabold text-[#1E0E33]">Sign in to join today&apos;s Live Gist</p>
          <p className="text-xs text-slate-600 font-medium">
            Read everyone&apos;s reasons, like your favourites, and post replies.
          </p>
        </div>
      ) : loading ? (
        <div className="space-y-2.5 py-1">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-[14px] bg-[#F8F5FC] border border-purple-50 p-3 flex items-start gap-3 animate-pulse"
            >
              <div className="w-10 h-10 rounded-full bg-purple-200/60 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 rounded bg-purple-200/60" />
                <div className="h-3 w-5/6 rounded bg-purple-200/50" />
              </div>
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="rounded-[14px] bg-red-50 border border-red-200 px-3.5 py-3 text-xs font-bold text-red-700">
          {errorMsg}
        </div>
      ) : votes.length === 0 ? (
        <div className="rounded-[14px] bg-[#F8F5FC] border border-purple-100 px-4 py-7 text-center space-y-2">
          <div className="w-11 h-11 rounded-full bg-white text-[#4B0082] flex items-center justify-center mx-auto shadow-2xs">
            <MessageSquare className="w-5 h-5" />
          </div>
          <p className="text-sm font-extrabold text-[#1E0E33]">No reasons yet today</p>
          <p className="text-xs text-slate-600 font-medium max-w-xs mx-auto leading-relaxed">
            Be the first to choose A or B above and share why.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {votes.map((vote) => (
            <DailyGistReasonCard
              key={`${vote.dateKey}_${vote.userId}`}
              dateKey={dateKey}
              vote={vote}
              user={user}
              isSignedIn={isSignedIn}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}
    </section>
  );
};
