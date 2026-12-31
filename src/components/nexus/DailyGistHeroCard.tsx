import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Pencil,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import {
  computeVoteStats,
  formatCountdownToLagosMidnight,
  type DailyGistChoice,
} from '../../services/dailyGistService';

export interface DailyGistHeroCardProps {
  variant: 'preview' | 'hero';
  question?: string;
  optionALabel?: string;
  optionBLabel?: string;
  imageAUrl?: string | null;
  imageBUrl?: string | null;
  votesA?: number;
  votesB?: number;
  userVoteChoice?: DailyGistChoice | null;
  isAdmin?: boolean;
  onEditAdmin?: () => void;
  onJoin?: () => void;
  onChooseA?: () => void;
  onChooseB?: () => void;
}

const DEFAULT_QUESTION = 'Is one wife better than many wives?';
const DEFAULT_OPTION_A = 'One Wife Is Better';
const DEFAULT_OPTION_B = 'Many Wives Are Better';

function shortOptionCaption(label: string, fallback: string): string {
  const clean = String(label || fallback).trim();
  const stripped = clean.replace(/\s+is\s+better$/i, '').replace(/\s+are\s+better$/i, '');
  return stripped.length > 0 && stripped.length <= 20 ? stripped : clean.slice(0, 20);
}

export const DailyGistHeroCard: React.FC<DailyGistHeroCardProps> = ({
  variant,
  question = DEFAULT_QUESTION,
  optionALabel = DEFAULT_OPTION_A,
  optionBLabel = DEFAULT_OPTION_B,
  imageAUrl = null,
  imageBUrl = null,
  votesA = 0,
  votesB = 0,
  userVoteChoice = null,
  isAdmin = false,
  onEditAdmin,
  onJoin,
  onChooseA,
  onChooseB,
}) => {
  const [countdown, setCountdown] = useState<string>(() =>
    formatCountdownToLagosMidnight(Date.now())
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatCountdownToLagosMidnight(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const stats = computeVoteStats(votesA, votesB);
  const isPreview = variant === 'preview';
  const hasRealImages = Boolean(imageAUrl || imageBUrl);
  const captionA = shortOptionCaption(optionALabel, 'One Wife');
  const captionB = shortOptionCaption(optionBLabel, 'Many Wives');

  const splitImage = (
    <div
      className={`relative w-full overflow-hidden rounded-[14px] grid grid-cols-2 shadow-inner ${
        isPreview ? 'h-32 sm:h-36' : 'h-48 sm:h-60'
      }`}
    >
      {/* Left Side — Option A */}
      <div className="relative bg-gradient-to-br from-[#2B0050] via-[#4B0082] to-[#6B1FA6] flex flex-col items-center justify-center overflow-hidden">
        {imageAUrl ? (
          <>
            <img
              src={imageAUrl}
              alt={`Option A: ${optionALabel}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute top-2.5 left-2.5 w-8 h-8 rounded-[10px] bg-[#4B0082] text-white text-sm font-black flex items-center justify-center shadow-md border border-white/25">
              A
            </span>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-2 text-center select-none">
            <div
              className={`rounded-full border-[3px] border-white flex items-center justify-center bg-[#4B0082]/40 ${
                isPreview ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'
              }`}
            >
              <span
                className={`font-black leading-none text-white ${
                  isPreview ? 'text-2xl' : 'text-4xl sm:text-5xl'
                }`}
              >
                A
              </span>
            </div>
            <span
              className={`mt-2 font-bold text-white leading-tight line-clamp-1 ${
                isPreview ? 'text-xs' : 'text-sm'
              }`}
            >
              {captionA}
            </span>
          </div>
        )}
      </div>

      {/* Thick Gold Vertical Divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[5px] bg-[#FFC107] z-10 shadow-[0_0_10px_rgba(255,193,7,0.7)]"
      />
      {hasRealImages && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#FFC107] border-2 border-white shadow-[0_4px_14px_rgba(0,0,0,0.28)] flex items-center justify-center"
        >
          <Zap className="w-4 h-4 text-[#1E0E33] fill-[#1E0E33]" />
        </div>
      )}

      {/* Right Side — Option B */}
      <div className="relative bg-gradient-to-br from-[#FFF3C4] via-[#FFD54F] to-[#FFC107] flex flex-col items-center justify-center overflow-hidden">
        {imageBUrl ? (
          <>
            <img
              src={imageBUrl}
              alt={`Option B: ${optionBLabel}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-[10px] bg-[#FFE082] text-[#240040] text-sm font-black flex items-center justify-center shadow-md border border-[#4B0082]/15">
              B
            </span>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-2 text-center select-none">
            <div
              className={`rounded-full border-[3px] border-[#1E0E33] flex items-center justify-center bg-[#FFC107]/40 ${
                isPreview ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'
              }`}
            >
              <span
                className={`font-black leading-none text-[#1E0E33] ${
                  isPreview ? 'text-2xl' : 'text-4xl sm:text-5xl'
                }`}
              >
                B
              </span>
            </div>
            <span
              className={`mt-2 font-bold text-[#1E0E33] leading-tight line-clamp-1 ${
                isPreview ? 'text-xs' : 'text-sm'
              }`}
            >
              {captionB}
            </span>
          </div>
        )}
      </div>
    </div>
  );

  // =========================================================================
  // SCREEN 1 — NEXUS HUB PREVIEW CARD (Matches Image 1 Left Phone)
  // =========================================================================
  if (isPreview) {
    return (
      <div className="space-y-3">
        <section
          aria-label="Today's Big Question"
          className="rounded-[16px] bg-white border-2 border-[#FFC107] shadow-[0_8px_24px_rgba(75,0,130,0.12)] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFE082] text-[#2E0052] text-[10px] font-black tracking-wide uppercase">
              <Sparkles className="w-3 h-3 text-[#4B0082]" />
              Today&apos;s Big Question
            </span>
            <span className="text-xs font-extrabold text-[#D9531E] inline-flex items-center gap-1 shrink-0">
              Hot Gist
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#1E0E33] leading-tight text-balance">
            {question}
          </h2>

          {splitImage}

          {stats.hasVotes ? (
            <div className="space-y-1.5">
              <div className="w-full h-2.5 rounded-full bg-[#EDE7F6] overflow-hidden flex">
                <div
                  className="h-full bg-[#4B0082] transition-all duration-300"
                  style={{ width: `${stats.pctA}%` }}
                />
                <div
                  className="h-full bg-[#FFC107] transition-all duration-300"
                  style={{ width: `${stats.pctB}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs font-bold tabular-nums text-[#4B0082]">
                <span>A {stats.pctA}%</span>
                <span className="text-slate-600 font-semibold">
                  {stats.total.toLocaleString()} {stats.total === 1 ? 'vote' : 'votes'}
                </span>
                <span className="text-[#8A6100]">B {stats.pctB}%</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 pt-0.5 text-xs font-semibold text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#4B0082]">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                Voting open · Ends in {countdown}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#4B0082]" />
                0 votes
              </span>
            </div>
          )}
        </section>

        <button
          type="button"
          onClick={onJoin}
          className="w-full min-h-[50px] px-5 py-2.5 rounded-[14px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(75,0,130,0.24)] active:scale-[0.99] transition cursor-pointer"
        >
          <span>Join Today&apos;s Gist</span>
          <span className="w-6 h-6 rounded-full border border-white/60 flex items-center justify-center">
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </span>
        </button>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 2 — GIST WORLD HERO CARD (Matches Image 1 Right & Image 2 Left)
  // =========================================================================
  const chosenA = userVoteChoice === 'A';
  const chosenB = userVoteChoice === 'B';

  return (
    <section
      aria-label="Today's Big Question"
      className="rounded-[18px] bg-white border border-purple-100 shadow-[0_10px_28px_rgba(75,0,130,0.10)] p-4 sm:p-5 space-y-3.5"
    >
      {/* Top Badge Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4B0082] text-white text-[10px] font-black tracking-wide uppercase">
          <Sparkles className="w-3 h-3 text-[#FFC107]" />
          Today&apos;s Big Question
        </span>
        <div className="flex items-center gap-1.5">
          {isAdmin && onEditAdmin && (
            <button
              type="button"
              onClick={onEditAdmin}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#4B0082] text-[10px] font-extrabold border border-[#4B0082]/20 cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFE082] text-[#2E0052] text-[10px] font-extrabold">
            <Clock className="w-3 h-3 text-[#4B0082]" />
            Ends 12:00 Midnight
          </span>
        </div>
      </div>

      {/* Question */}
      <h2 className="text-xl sm:text-2xl font-black text-[#1E0E33] leading-tight text-balance">
        {question}
      </h2>

      {/* Split A/B Hero Visual */}
      {splitImage}

      {/* Real Live Vote Results Panel (Zero Fake Percentages) */}
      <div className="rounded-[14px] bg-[#F8F5FC] border border-purple-100 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wide text-[#4B0082]">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                stats.hasVotes ? 'bg-red-500 animate-pulse' : 'bg-[#FFC107]'
              }`}
            />
            {stats.hasVotes ? 'Live Results' : 'Live Voting'}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#4B0082] text-white text-[11px] font-bold tabular-nums">
            <Clock className="w-3 h-3 text-[#FFC107]" />
            Ends in {countdown}
          </span>
        </div>

        {stats.hasVotes ? (
          <>
            <div className="w-full h-9 rounded-[10px] overflow-hidden flex bg-[#E6D9F2] text-xs sm:text-sm font-black tabular-nums">
              {stats.pctA > 0 && (
                <div
                  className="h-full bg-gradient-to-r from-[#3D0066] to-[#5B1A96] text-white flex items-center justify-start px-3 transition-all duration-300 whitespace-nowrap"
                  style={{ width: `${Math.max(stats.pctA, stats.pctA > 0 ? 18 : 0)}%` }}
                >
                  A {stats.pctA}%
                </div>
              )}
              {stats.pctB > 0 && (
                <div
                  className="h-full bg-[#E6D9F2] text-[#4B0082] flex items-center justify-end px-3 flex-1 transition-all duration-300 whitespace-nowrap"
                  style={{ width: `${stats.pctB}%` }}
                >
                  B {stats.pctB}%
                </div>
              )}
            </div>
            <div className="text-center space-y-0.5 text-xs tabular-nums">
              <p className="font-semibold text-slate-700">
                A {stats.votesA.toLocaleString()} {stats.votesA === 1 ? 'vote' : 'votes'} · B{' '}
                {stats.votesB.toLocaleString()} {stats.votesB === 1 ? 'vote' : 'votes'}
              </p>
              <p className="inline-flex items-center justify-center gap-1 font-extrabold text-[#1E0E33]">
                <Users className="w-3.5 h-3.5 text-[#4B0082]" />
                Total votes: {stats.total.toLocaleString()}
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-1.5">
            <div className="w-full h-4 rounded-full bg-gradient-to-r from-[#4B0082]/20 via-slate-200 to-[#FFC107]/35" />
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
              <span>Voting open — be the first to vote!</span>
              <span className="font-extrabold text-[#1E0E33]">0 votes</span>
            </div>
          </div>
        )}
      </div>

      {/* Big A and B Action Buttons */}
      <div className="space-y-2.5 pt-0.5">
        <button
          type="button"
          onClick={onChooseA}
          className={`w-full min-h-[54px] px-4 py-3 rounded-[14px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] font-extrabold text-sm sm:text-base flex items-center justify-between gap-3 shadow-sm active:scale-[0.99] transition cursor-pointer ${
            chosenA ? 'ring-2 ring-offset-2 ring-[#4B0082]' : ''
          }`}
        >
          <span className="truncate text-left">A - {optionALabel}</span>
          <span
            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 ${
              chosenA
                ? 'bg-[#4B0082] border-[#4B0082] text-white'
                : 'border-[#1E0E33]/70 text-transparent'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </span>
        </button>

        <button
          type="button"
          onClick={onChooseB}
          className={`w-full min-h-[54px] px-4 py-3 rounded-[14px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-extrabold text-sm sm:text-base flex items-center justify-between gap-3 shadow-sm active:scale-[0.99] transition cursor-pointer ${
            chosenB ? 'ring-2 ring-offset-2 ring-[#FFC107]' : ''
          }`}
        >
          <span className="truncate text-left">B - {optionBLabel}</span>
          <span
            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 ${
              chosenB
                ? 'bg-[#FFC107] border-[#FFC107] text-[#1E0E33]'
                : 'border-white/75 text-transparent'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </span>
        </button>
      </div>

      {userVoteChoice && (
        <p className="text-center text-xs font-bold text-[#4B0082]">
          You voted {userVoteChoice} today · Tap A or B to update your reason or change vote
        </p>
      )}
    </section>
  );
};
