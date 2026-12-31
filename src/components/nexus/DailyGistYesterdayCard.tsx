import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, FileEdit, Loader2, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import type { UserProfile } from '../../types';
import {
  computeDailyResult,
  generateDailyGistStandardizedAnswer,
  getDefaultDailyGist,
  getPreviousLagosDateKey,
  saveDailyGistStandardizedAnswer,
  subscribeDailyGistResult,
  type DailyGistComputedResult,
  type DailyGistDoc,
} from '../../services/dailyGistService';

export interface DailyGistYesterdayCardProps {
  user: UserProfile;
  isAdmin?: boolean;
  showAdminPanel?: boolean;
  compact?: boolean;
  onOpenGistWorld?: () => void;
}

export const DailyGistYesterdayCard: React.FC<DailyGistYesterdayCardProps> = ({
  user,
  isAdmin = false,
  showAdminPanel = false,
  compact = false,
  onOpenGistWorld,
}) => {
  const isSignedIn = Boolean(user?.uid && user.uid !== 'guest-preview');
  const yesterdayKey = getPreviousLagosDateKey();

  const [gist, setGist] = useState<DailyGistDoc>(() => getDefaultDailyGist(yesterdayKey));
  const [hasDoc, setHasDoc] = useState(false);
  const [result, setResult] = useState<DailyGistComputedResult>(() => computeDailyResult(0, 0));
  const [loading, setLoading] = useState(isSignedIn);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin draft/approve state (built so Phase 4B AI generation can fill the same field)
  const [draftText, setDraftText] = useState('');
  const [draftDirty, setDraftDirty] = useState(false);
  const [savingStatus, setSavingStatus] = useState<'draft' | 'approved' | null>(null);
  const [generatingMode, setGeneratingMode] = useState<'generate' | 'regenerate' | null>(null);
  const [adminMsg, setAdminMsg] = useState<string | null>(null);
  const [adminErr, setAdminErr] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      setErrorMsg(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeDailyGistResult(
      yesterdayKey,
      (payload) => {
        setGist(payload.gist);
        setHasDoc(payload.hasDoc);
        setResult(payload.result);
        setLoading(!payload.loaded);
      },
      () => {
        setErrorMsg("Could not load yesterday's results right now.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, [yesterdayKey, isSignedIn]);

  useEffect(() => {
    if (!draftDirty && gist.standardizedAnswer) {
      setDraftText(gist.standardizedAnswer);
    }
  }, [gist.standardizedAnswer, draftDirty]);

  const approvedAnswer =
    gist.answerStatus === 'approved' && gist.standardizedAnswer?.trim()
      ? gist.standardizedAnswer.trim()
      : null;

  const winnerBadge = (() => {
    if (result.total === 0 || !result.winner) return null;
    if (result.winner === 'A') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFC107] text-[#1E0E33] text-[11px] font-black whitespace-nowrap">
          <Trophy className="w-3 h-3" />A Wins
        </span>
      );
    }
    if (result.winner === 'B') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4B0082] text-white text-[11px] font-black whitespace-nowrap">
          <Trophy className="w-3 h-3 text-[#FFC107]" />B Wins
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 text-[11px] font-black whitespace-nowrap">
        Tie
      </span>
    );
  })();

  const handleSaveAnswer = async (status: 'draft' | 'approved') => {
    setAdminMsg(null);
    setAdminErr(null);
    setSavingStatus(status);
    try {
      await saveDailyGistStandardizedAnswer({
        dateKey: yesterdayKey,
        adminUser: user,
        standardizedAnswer: draftText,
        status,
        result,
        question: hasDoc ? gist.question : undefined,
        optionALabel: hasDoc ? gist.optionALabel : undefined,
        optionBLabel: hasDoc ? gist.optionBLabel : undefined,
      });
      setDraftDirty(false);
      setAdminMsg(
        status === 'approved'
          ? "Yesterday's answer approved and published live."
          : 'Draft saved for review.'
      );
    } catch (err: any) {
      setAdminErr(err?.message || 'Could not save answer.');
    } finally {
      setSavingStatus(null);
    }
  };

  const handleGenerateWithAi = async (mode: 'generate' | 'regenerate') => {
    setAdminMsg(null);
    setAdminErr(null);
    setGeneratingMode(mode);
    try {
      const { text, reasonsUsed } = await generateDailyGistStandardizedAnswer({
        dateKey: yesterdayKey,
        adminUser: user,
        question: gist.question,
        optionALabel: gist.optionALabel,
        optionBLabel: gist.optionBLabel,
        result,
      });
      setDraftText(text);
      setDraftDirty(true);
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      setAdminMsg(
        `Draft ready (${wordCount} words, ${reasonsUsed} top ${reasonsUsed === 1 ? 'reason' : 'reasons'} used). Still draft — review and tap Approve & Publish when ready.`
      );
    } catch (err: any) {
      setAdminErr(err?.message || 'Could not generate standardized answer with AI.');
    } finally {
      setGeneratingMode(null);
    }
  };

  const draftWordCount = draftText.trim() ? draftText.trim().split(/\s+/).filter(Boolean).length : 0;
  const isBusy = savingStatus !== null || generatingMode !== null;

  return (
    <section
      aria-label="Yesterday's Answer"
      className="rounded-[18px] bg-white border border-purple-100 shadow-[0_8px_24px_rgba(75,0,130,0.08)] p-4 sm:p-5 space-y-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-[10px] bg-[#FFE082] text-[#4B0082] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-[#1E0E33] leading-tight truncate">
              Yesterday&apos;s Answer
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 tabular-nums">{yesterdayKey}</p>
          </div>
        </div>
        {isSignedIn && winnerBadge}
      </div>

      {!isSignedIn ? (
        <div className="rounded-[12px] bg-[#F8F5FC] border border-purple-100 px-3.5 py-4 text-center">
          <p className="text-xs font-bold text-slate-700">
            Sign in to view yesterday&apos;s results and standardized answer.
          </p>
        </div>
      ) : loading ? (
        <div className="space-y-2 py-2 animate-pulse">
          <div className="h-4 w-3/4 rounded bg-purple-100" />
          <div className="h-7 w-full rounded bg-purple-100" />
          <div className="h-10 w-full rounded bg-purple-50" />
        </div>
      ) : errorMsg ? (
        <p className="rounded-[12px] bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
          {errorMsg}
        </p>
      ) : (
        <>
          {/* Question */}
          <p className="text-sm sm:text-base font-extrabold text-[#1E0E33] leading-snug">
            {gist.question}
          </p>

          {/* Results Bar or Clean Empty State */}
          {result.total === 0 ? (
            <div className="rounded-[12px] bg-[#F8F5FC] border border-purple-100 px-3.5 py-3 text-center space-y-0.5">
              <p className="text-xs font-extrabold text-[#1E0E33]">No votes recorded yesterday</p>
              <p className="text-[11px] text-slate-500 font-medium">
                Yesterday&apos;s final tally will appear here whenever votes are cast.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="w-full h-8 rounded-[10px] overflow-hidden flex bg-[#E6D9F2] text-xs font-black tabular-nums">
                {result.pctA > 0 && (
                  <div
                    className="h-full bg-[#FFC107] text-[#1E0E33] flex items-center justify-start px-2.5 whitespace-nowrap"
                    style={{ width: `${Math.max(result.pctA, 16)}%` }}
                  >
                    A {result.pctA}%
                  </div>
                )}
                {result.pctB > 0 && (
                  <div
                    className="h-full bg-[#4B0082] text-white flex items-center justify-end px-2.5 flex-1 whitespace-nowrap"
                    style={{ width: `${result.pctB}%` }}
                  >
                    B {result.pctB}%
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 tabular-nums">
                <span>
                  A {result.countA.toLocaleString()} · B {result.countB.toLocaleString()}
                </span>
                <span className="font-extrabold text-[#1E0E33]">
                  Total: {result.total.toLocaleString()}{' '}
                  {result.total === 1 ? 'vote' : 'votes'}
                </span>
              </div>
            </div>
          )}

          {/* Standardized Answer (Visible ONLY when approved) */}
          {approvedAnswer ? (
            <div className="rounded-[12px] bg-[#EBF9EE] border border-[#BBF7D0] p-3 space-y-1">
              <p className="text-[11px] font-extrabold text-[#14532D] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                Standardized Answer
              </p>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {approvedAnswer}
              </p>
            </div>
          ) : (
            <div className="rounded-[12px] bg-[#F8F5FC] border border-purple-100 px-3 py-2.5 flex items-center gap-2 text-xs font-bold text-[#4B0082]">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Answer coming soon</span>
            </div>
          )}

          {compact && onOpenGistWorld && (
            <button
              type="button"
              onClick={onOpenGistWorld}
              className="w-full min-h-[38px] rounded-[10px] bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#4B0082] text-xs font-extrabold cursor-pointer transition"
            >
              View Yesterday &amp; Archive in Gist World
            </button>
          )}

          {/* Admin-Only Approval Panel (Gist World only) */}
          {isAdmin && showAdminPanel && (
            <div className="pt-3 border-t border-purple-100 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#4B0082] inline-flex items-center gap-1">
                  <FileEdit className="w-3.5 h-3.5" />
                  Admin: Standardized Answer
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    gist.answerStatus === 'approved'
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : gist.answerStatus === 'draft'
                        ? 'bg-[#FFE082] text-[#2E0052]'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {gist.answerStatus === 'approved'
                    ? 'Approved'
                    : gist.answerStatus === 'draft'
                      ? 'Draft'
                      : 'Not set'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleGenerateWithAi('generate')}
                  className="min-h-[40px] px-3 rounded-[10px] bg-[#FFE082] hover:bg-[#FFC107] disabled:opacity-50 text-[#1E0E33] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  {generatingMode === 'generate' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[#4B0082]" />
                      Generate with AI
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isBusy || !draftText.trim()}
                  onClick={() => handleGenerateWithAi('regenerate')}
                  className="min-h-[40px] px-3 rounded-[10px] bg-[#F3E8FF] hover:bg-[#E9D5FF] disabled:opacity-50 text-[#4B0082] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border border-[#4B0082]/20 cursor-pointer transition"
                >
                  {generatingMode === 'regenerate' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Regenerating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      Regenerate
                    </>
                  )}
                </button>
              </div>

              <textarea
                rows={5}
                maxLength={3000}
                value={draftText}
                onChange={(e) => {
                  setDraftDirty(true);
                  setAdminMsg(null);
                  setAdminErr(null);
                  setDraftText(e.target.value);
                }}
                placeholder="Write, edit, or tap Generate with AI for a balanced 120–180 word answer..."
                className="w-full px-3 py-2 rounded-[12px] bg-slate-50 border border-purple-200 focus:outline-none focus:border-[#4B0082] text-xs sm:text-sm text-[#1E0E33] placeholder-slate-400"
              />
              {draftWordCount > 0 && (
                <p className="text-[11px] font-semibold text-slate-500 text-right tabular-nums">
                  {draftWordCount} {draftWordCount === 1 ? 'word' : 'words'}
                </p>
              )}

              {adminErr && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-[10px] px-3 py-1.5">
                  {adminErr}
                </p>
              )}
              {adminMsg && (
                <p className="text-xs font-bold text-[#14532D] bg-[#EBF9EE] border border-[#BBF7D0] rounded-[10px] px-3 py-1.5">
                  {adminMsg}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isBusy || !draftText.trim()}
                  onClick={() => handleSaveAnswer('draft')}
                  className="min-h-[42px] px-3 rounded-[10px] bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-[#1E0E33] text-xs font-extrabold cursor-pointer"
                >
                  {savingStatus === 'draft' ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  disabled={isBusy || !draftText.trim()}
                  onClick={() => handleSaveAnswer('approved')}
                  className="min-h-[42px] px-3 rounded-[10px] bg-[#4B0082] hover:bg-[#3A0066] disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer"
                >
                  {savingStatus === 'approved' ? 'Publishing...' : 'Approve & Publish'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};
