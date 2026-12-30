import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Pencil,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { UserProfile } from '../../types';
import {
  MAX_REASON_LENGTH,
  submitDailyGistVoteAndReason,
  type DailyGistChoice,
  type DailyGistDoc,
  type DailyGistVoteDoc,
} from '../../services/dailyGistService';

export interface ChooseAndReasonViewProps {
  user: UserProfile;
  gist: DailyGistDoc;
  initialChoice: DailyGistChoice;
  existingVote: DailyGistVoteDoc | null;
  onBack: () => void;
  onSubmitted?: (result: { choice: DailyGistChoice; reason: string }) => void;
}

const DEFAULT_CHIPS_A = [
  'Peace at home',
  'Better for children',
  'Less stress',
  'True love',
];

const DEFAULT_CHIPS_B = [
  'Shared support',
  'Bigger family',
  'More hands at home',
  'Tradition and unity',
];

function isDefaultWifeQuestion(question: string): boolean {
  return /wife|wives/i.test(question);
}

export const ChooseAndReasonView: React.FC<ChooseAndReasonViewProps> = ({
  user,
  gist,
  initialChoice,
  existingVote,
  onBack,
  onSubmitted,
}) => {
  const [choice, setChoice] = useState<DailyGistChoice>(initialChoice);
  const [reason, setReason] = useState<string>(() => existingVote?.reason || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  useEffect(() => {
    setChoice(initialChoice);
  }, [initialChoice]);

  useEffect(() => {
    if (existingVote?.reason && !reason) {
      setReason(existingVote.reason);
    }
  }, [existingVote?.reason]);

  const isGuest = !user?.uid || user.uid === 'guest-preview';
  const isA = choice === 'A';
  const optionLabel = isA ? gist.optionALabel : gist.optionBLabel;
  const optionDesc = isA
    ? gist.optionADesc || 'Clear focus and commitment.'
    : gist.optionBDesc || 'Shared household and family perspective.';
  const optionImage = isA ? gist.imageAUrl : gist.imageBUrl;

  const chips = isDefaultWifeQuestion(gist.question)
    ? isA
      ? DEFAULT_CHIPS_A
      : DEFAULT_CHIPS_B
    : isA
      ? ['Stronger focus', 'More practical', 'Better long term', 'My experience']
      : ['Broader support', 'More balanced', 'Better value', 'My experience'];

  const handleAppendChip = (chip: string) => {
    setErrorMsg(null);
    setSavedNotice(null);
    setReason((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip.slice(0, MAX_REASON_LENGTH);
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev;
      const next = `${trimmed}, ${chip.toLowerCase()}`;
      return next.length <= MAX_REASON_LENGTH ? next : prev;
    });
  };

  const handleChangeVote = () => {
    setErrorMsg(null);
    setSavedNotice(null);
    setChoice((c) => (c === 'A' ? 'B' : 'A'));
  };

  const handleShare = async () => {
    const shareText = `Today's Big Question on EFADO Gist World: "${gist.question}" — I chose ${choice}: ${optionLabel}.`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'EFADO Gist World',
          text: shareText,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareMsg('Copied question to share!');
        window.setTimeout(() => setShareMsg(null), 2200);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedNotice(null);

    if (isGuest) {
      setErrorMsg('Please sign in first to submit your daily vote and reason.');
      return;
    }

    const clean = reason.trim();
    if (!clean) {
      setErrorMsg('Please write a short reason explaining your choice.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitDailyGistVoteAndReason({
        dateKey: gist.dateKey,
        user,
        choice,
        reason: clean,
      });
      setSavedNotice(
        result.isFirstVote
          ? `Your vote (${result.choice}) and reason have been saved for today.`
          : result.changedChoice
            ? `Your vote was changed to ${result.choice} and your reason was updated.`
            : `Your reason for Option ${result.choice} has been updated.`
      );
      onSubmitted?.({ choice: result.choice, reason: result.reason });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not save your vote right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[#F6F4FA] text-[#1E0E33] flex flex-col">
      {/* Header matching Image 2 right phone */}
      <header className="sticky top-0 z-30 bg-[#4B0082] text-white px-4 py-3 shadow-[0_6px_18px_rgba(75,0,130,0.24)] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Gist World"
            className="w-10 h-10 rounded-full hover:bg-white/15 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="flex-1 text-center min-w-0">
            <h1 className="text-base sm:text-lg font-black tracking-wide uppercase text-white truncate">
              Choose and Reason
            </h1>
            <div className="h-[2.5px] w-24 mx-auto mt-0.5 rounded-full bg-gradient-to-r from-transparent via-[#FFC107] to-transparent" />
          </div>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share today's question"
            className="w-10 h-10 rounded-full hover:bg-white/15 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-4 pb-8 space-y-4">
        {shareMsg && (
          <div className="px-3.5 py-2 rounded-[12px] bg-[#4B0082] text-white text-xs font-bold text-center shadow">
            {shareMsg}
          </div>
        )}

        {/* 1. Light-Green Confirmation Banner */}
        <section className="rounded-[16px] bg-[#EBF9EE] border border-[#C6EED0] px-4 py-3.5 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FFD54F] to-[#F59E0B] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Check className="w-6 h-6 stroke-[3]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-600">You chose</p>
            <p className="text-lg sm:text-xl font-black text-[#2E0052] leading-tight truncate">
              {choice} - {optionLabel}
            </p>
          </div>
        </section>

        {/* 2. Chosen Option Summary Card */}
        <section className="rounded-[16px] bg-white border border-purple-100 shadow-[0_6px_18px_rgba(75,0,130,0.06)] p-3 flex items-center gap-3">
          <div className="w-20 h-16 rounded-[12px] overflow-hidden shrink-0 flex items-center justify-center bg-gradient-to-br from-[#35005C] to-[#5B1FA6]">
            {optionImage ? (
              <img
                src={optionImage}
                alt={`Option ${choice}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className={`w-full h-full flex items-center justify-center font-black text-2xl ${
                  isA
                    ? 'bg-gradient-to-br from-[#35005C] to-[#6B1FA6] text-white'
                    : 'bg-gradient-to-br from-[#FFF3C4] to-[#FFC107] text-[#1E0E33]'
                }`}
              >
                {choice}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base font-black text-[#2E0052] leading-tight truncate">
              {choice} - {optionLabel}
            </p>
            <p className="text-xs text-slate-600 font-medium leading-snug mt-0.5 line-clamp-2">
              {optionDesc}
            </p>
          </div>

          <span
            className={`w-10 h-10 rounded-[10px] font-black text-lg flex items-center justify-center shrink-0 shadow-xs ${
              isA
                ? 'bg-gradient-to-br from-[#FFD54F] to-[#F59E0B] text-[#2E0052]'
                : 'bg-[#4B0082] text-white'
            }`}
          >
            {choice}
          </span>
        </section>

        {/* 3. Write Your Reason Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <section className="space-y-2">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#2E0052] inline-flex items-center gap-1.5">
                <span>Write your reason</span>
                <Pencil className="w-4 h-4 text-[#4B0082]" />
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Why did you choose this? Share your mind.
              </p>
            </div>

            <div className="rounded-[16px] bg-white border border-purple-200 focus-within:border-[#4B0082] focus-within:ring-2 focus-within:ring-[#4B0082]/15 shadow-xs overflow-hidden transition">
              <textarea
                value={reason}
                onChange={(e) => {
                  setErrorMsg(null);
                  setSavedNotice(null);
                  setReason(e.target.value.slice(0, MAX_REASON_LENGTH));
                }}
                rows={4}
                maxLength={MAX_REASON_LENGTH}
                placeholder={`Write your reason... (e.g. ${
                  isA ? chips[0] : chips[0]
                } matters most to me because...)`}
                className="w-full px-4 pt-3.5 pb-2 bg-transparent text-sm sm:text-base text-[#1E0E33] placeholder-slate-400 resize-none focus:outline-none leading-relaxed"
              />
              <div className="px-4 pb-2.5 flex items-center justify-between text-xs text-slate-500 font-semibold tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Pencil className="w-3.5 h-3.5" />
                  Concise English recommended
                </span>
                <span
                  className={
                    reason.length >= MAX_REASON_LENGTH ? 'text-red-600 font-bold' : 'text-slate-600'
                  }
                >
                  {reason.length}/{MAX_REASON_LENGTH}
                </span>
              </div>
            </div>

            {/* Quick Starter Suggestion Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAppendChip(chip)}
                  className="px-3 py-1.5 rounded-full bg-white border border-purple-100 hover:border-[#FFC107] hover:bg-[#FFF9E6] text-xs font-bold text-[#2E0052] shadow-2xs transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </section>

          {isGuest && (
            <div className="rounded-[12px] bg-[#FFF8E1] border border-[#FFC107] px-3.5 py-2.5 text-xs font-bold text-[#6D4C00]">
              Sign in to your EFADO account to save your vote and reason for today.
            </div>
          )}

          {errorMsg && (
            <div className="rounded-[12px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-700">
              {errorMsg}
            </div>
          )}

          {savedNotice && (
            <div className="rounded-[14px] bg-[#EBF9EE] border border-[#86EFAC] p-3.5 space-y-2">
              <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-[#14532D]">
                <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                <span>{savedNotice}</span>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="w-full min-h-[42px] rounded-[10px] bg-[#4B0082] hover:bg-[#3A0066] text-white text-xs font-extrabold cursor-pointer"
              >
                Back to Live Results
              </button>
            </div>
          )}

          {/* Submit CTA Button (Gold #FFC107) */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[54px] px-5 py-3 rounded-[14px] bg-[#FFC107] hover:bg-[#FFB300] disabled:opacity-60 text-[#1E0E33] font-black text-base flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(255,193,7,0.38)] active:scale-[0.99] transition cursor-pointer"
          >
            <span>
              {submitting
                ? 'Saving your vote...'
                : existingVote
                  ? 'Update Vote & Reason'
                  : 'Submit to Live Gist'}
            </span>
            <Send className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Change Vote Link */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleChangeVote}
              className="inline-flex items-center gap-1.5 py-1.5 px-3 text-sm font-extrabold text-[#2E0052] hover:text-[#4B0082] underline underline-offset-4 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Change Vote</span>
            </button>
          </div>
        </form>

        {/* 4. One Vote Per User Per Day Info Card */}
        <section className="rounded-[14px] bg-[#F1EAF8] border border-purple-100 px-4 py-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white text-[#4B0082] flex items-center justify-center shrink-0 shadow-2xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-black text-[#2E0052]">
              One vote per user per day
            </p>
            <p className="text-xs text-slate-600 font-medium leading-snug">
              Your reason will appear on Live Gist after submission.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
