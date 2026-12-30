import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import {
  subscribeDailyGistVotes,
  type DailyGistVoteDoc,
} from '../../services/dailyGistService';
import { formatRelativeTime } from './nexusTypes';

export interface DailyGistLiveFeedProps {
  dateKey: string;
}

export const DailyGistLiveFeed: React.FC<DailyGistLiveFeedProps> = ({ dateKey }) => {
  const [votes, setVotes] = useState<DailyGistVoteDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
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
  }, [dateKey]);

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
        <span className="px-2.5 py-1 rounded-full bg-[#F3E8FF] text-[#4B0082] text-xs font-extrabold whitespace-nowrap shrink-0 tabular-nums">
          {votes.length} {votes.length === 1 ? 'reason' : 'reasons'}
        </span>
      </div>

      {/* Loading State */}
      {loading ? (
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
          {votes.map((vote) => {
            const isA = vote.choice === 'A';
            const displayName = vote.userName || 'EFADO Member';
            const initial = displayName.trim().charAt(0).toUpperCase() || 'E';
            const timeLabel = formatRelativeTime(vote.updatedAt || vote.createdAt);

            return (
              <article
                key={`${vote.dateKey}_${vote.userId}`}
                className="rounded-[14px] bg-[#FAF8FD] border border-purple-100 p-3.5 flex items-start gap-3"
              >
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
                      <span className="text-sm font-extrabold text-[#1E0E33] truncate">
                        {displayName}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-md text-[11px] font-black flex items-center justify-center shrink-0 ${
                          isA
                            ? 'bg-[#FFC107] text-[#1E0E33]'
                            : 'bg-[#4B0082] text-white'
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
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
