import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ChevronRight, Clock, Trophy, X } from 'lucide-react';
import type { UserProfile } from '../../types';
import {
  computeDailyResult,
  subscribeDailyGistArchive,
  type DailyGistDoc,
} from '../../services/dailyGistService';

export interface DailyGistArchiveProps {
  todayDateKey: string;
  user: UserProfile;
}

function getArchiveStats(doc: DailyGistDoc) {
  const rawA = typeof doc.resultA === 'number' ? doc.resultA : doc.votesA;
  const rawB = typeof doc.resultB === 'number' ? doc.resultB : doc.votesB;
  const computed = computeDailyResult(rawA, rawB);
  const winner = doc.winner !== undefined ? doc.winner : computed.winner;
  return { ...computed, winner };
}

export const DailyGistArchive: React.FC<DailyGistArchiveProps> = ({ todayDateKey, user }) => {
  const isSignedIn = Boolean(user?.uid && user.uid !== 'guest-preview');
  const [items, setItems] = useState<DailyGistDoc[]>([]);
  const [loading, setLoading] = useState(isSignedIn);
  const [selected, setSelected] = useState<DailyGistDoc | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeDailyGistArchive(
      todayDateKey,
      (list) => {
        setItems(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
      30
    );
    return () => unsub();
  }, [todayDateKey, isSignedIn]);

  if (!isSignedIn) return null;

  return (
    <section
      aria-label="Past Days Archive"
      className="rounded-[18px] bg-white border border-purple-100 shadow-[0_6px_18px_rgba(75,0,130,0.06)] p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-[10px] bg-[#F3E8FF] text-[#4B0082] flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </span>
          <h2 className="text-sm sm:text-base font-black text-[#1E0E33] truncate">
            Past Days Archive
          </h2>
        </div>
        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
          {items.length} {items.length === 1 ? 'day' : 'days'}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-12 rounded-[12px] bg-purple-50" />
          <div className="h-12 rounded-[12px] bg-purple-50" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-slate-500 font-medium text-center py-3">
          No archived days yet. Past daily questions appear here after midnight.
        </p>
      ) : (
        <div className="divide-y divide-slate-100 border border-purple-50 rounded-[14px] overflow-hidden">
          {items.map((item) => {
            const st = getArchiveStats(item);
            const pctLabel =
              st.total === 0
                ? '0 votes'
                : st.winner === 'A'
                  ? `A ${st.pctA}%`
                  : st.winner === 'B'
                    ? `B ${st.pctB}%`
                    : `50% / 50%`;

            return (
              <button
                key={item.dateKey}
                type="button"
                onClick={() => setSelected(item)}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left bg-white hover:bg-[#FAF8FD] transition cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                      {item.dateKey}
                    </span>
                    {st.total > 0 && st.winner && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          st.winner === 'A'
                            ? 'bg-[#FFC107] text-[#1E0E33]'
                            : st.winner === 'B'
                              ? 'bg-[#4B0082] text-white'
                              : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {st.winner === 'Tie' ? 'Tie' : `${st.winner} Wins`}
                      </span>
                    )}
                    <span className="text-[11px] font-extrabold text-[#4B0082] tabular-nums">
                      {pctLabel}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#1E0E33] truncate">
                    {item.question}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Archive Day Detail Modal */}
      {selected && (() => {
        const st = getArchiveStats(selected);
        const approved =
          selected.answerStatus === 'approved' && selected.standardizedAnswer?.trim()
            ? selected.standardizedAnswer.trim()
            : null;
        return (
          <div
            className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Archive details for ${selected.dateKey}`}
          >
            <div
              className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[18px] bg-white border border-purple-100 shadow-2xl p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold text-[#4B0082] tabular-nums">
                    {selected.dateKey}
                  </p>
                  <h3 className="text-base font-black text-[#1E0E33] leading-snug mt-0.5">
                    {selected.question}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close archive detail"
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {st.total === 0 ? (
                <p className="rounded-[12px] bg-[#F8F5FC] border border-purple-100 px-3.5 py-3 text-xs font-bold text-slate-600 text-center">
                  No votes recorded on this day.
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#1E0E33] inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-[#FFC107]" />
                      {st.winner === 'Tie' ? 'Tie' : `${st.winner} Wins`}
                    </span>
                    <span className="font-bold text-slate-600 tabular-nums">
                      {st.total.toLocaleString()} {st.total === 1 ? 'vote' : 'votes'}
                    </span>
                  </div>
                  <div className="w-full h-8 rounded-[10px] overflow-hidden flex bg-[#E6D9F2] text-xs font-black tabular-nums">
                    {st.pctA > 0 && (
                      <div
                        className="h-full bg-[#FFC107] text-[#1E0E33] flex items-center justify-start px-2.5 whitespace-nowrap"
                        style={{ width: `${Math.max(st.pctA, 16)}%` }}
                      >
                        A {st.pctA}%
                      </div>
                    )}
                    {st.pctB > 0 && (
                      <div
                        className="h-full bg-[#4B0082] text-white flex items-center justify-end px-2.5 flex-1 whitespace-nowrap"
                        style={{ width: `${st.pctB}%` }}
                      >
                        B {st.pctB}%
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 tabular-nums">
                    A {st.countA.toLocaleString()} · B {st.countB.toLocaleString()}
                  </p>
                </div>
              )}

              {approved ? (
                <div className="rounded-[12px] bg-[#EBF9EE] border border-[#BBF7D0] p-3 space-y-1">
                  <p className="text-[11px] font-extrabold text-[#14532D] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                    Standardized Answer
                  </p>
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {approved}
                  </p>
                </div>
              ) : (
                <div className="rounded-[12px] bg-[#F8F5FC] border border-purple-100 px-3 py-2.5 flex items-center gap-2 text-xs font-bold text-[#4B0082]">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Answer coming soon</span>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </section>
  );
};
