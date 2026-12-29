import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';

export interface DailyGistHeroCardProps {
  variant: 'preview' | 'hero';
  question?: string;
  optionALabel?: string;
  optionBLabel?: string;
  imageAUrl?: string | null;
  imageBUrl?: string | null;
  votesA?: number;
  votesB?: number;
  onJoin?: () => void;
  onChooseA?: () => void;
  onChooseB?: () => void;
}

const DEFAULT_QUESTION = 'Is one wife better than many wives?';
const DEFAULT_OPTION_A = 'One Wife Is Better';
const DEFAULT_OPTION_B = 'Many Wives Are Better';

/**
 * Returns a clean countdown string to the next 12:00 Midnight in Africa/Lagos (WAT, UTC+1).
 */
function formatCountdownToLagosMidnight(nowMs: number): string {
  const lagosOffsetMs = 60 * 60 * 1000;
  const lagosNow = new Date(nowMs + lagosOffsetMs);
  const nextMidnightUtcMs = Date.UTC(
    lagosNow.getUTCFullYear(),
    lagosNow.getUTCMonth(),
    lagosNow.getUTCDate() + 1,
    0,
    0,
    0,
    0
  ) - lagosOffsetMs;
  const diffSec = Math.max(0, Math.floor((nextMidnightUtcMs - nowMs) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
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
  onJoin,
  onChooseA,
  onChooseB,
}) => {
  const [countdown, setCountdown] = useState<string>(() => formatCountdownToLagosMidnight(Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatCountdownToLagosMidnight(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const safeVotesA = Math.max(0, Number(votesA) || 0);
  const safeVotesB = Math.max(0, Number(votesB) || 0);
  const totalVotes = safeVotesA + safeVotesB;
  const hasLiveVotes = totalVotes > 0;
  const pctA = hasLiveVotes ? Math.round((safeVotesA / totalVotes) * 100) : 0;
  const pctB = hasLiveVotes ? 100 - pctA : 0;

  const isPreview = variant === 'preview';

  const splitImage = (
    <div
      className={`relative w-full overflow-hidden rounded-[12px] grid grid-cols-2 ${
        isPreview ? 'h-24 sm:h-28' : 'h-44 sm:h-56'
      }`}
    >
      {/* Left Side — Option A */}
      <div className="relative bg-gradient-to-br from-[#35005C] via-[#4B0082] to-[#6B1FA6] flex flex-col items-center justify-center overflow-hidden">
        {imageAUrl ? (
          <img
            src={imageAUrl}
            alt={`Option A: ${optionALabel}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center px-2 text-center select-none">
            <span
              className={`font-black leading-none text-[#FFC107] ${
                isPreview ? 'text-4xl' : 'text-6xl sm:text-7xl'
              }`}
            >
              A
            </span>
            {!isPreview && (
              <span className="mt-2 text-xs font-semibold text-white/90 line-clamp-2 max-w-[140px]">
                {optionALabel}
              </span>
            )}
          </div>
        )}
        <span className="absolute top-2 left-2 w-7 h-7 rounded-full bg-[#FFC107] text-[#240040] text-sm font-black flex items-center justify-center shadow">
          A
        </span>
      </div>

      {/* Thick Gold Vertical Divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[5px] bg-[#FFC107] z-10 shadow-[0_0_8px_rgba(255,193,7,0.65)]"
      />

      {/* Right Side — Option B */}
      <div className="relative bg-gradient-to-br from-[#FFF3C4] via-[#FFE082] to-[#FFC107] flex flex-col items-center justify-center overflow-hidden">
        {imageBUrl ? (
          <img
            src={imageBUrl}
            alt={`Option B: ${optionBLabel}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center px-2 text-center select-none">
            <span
              className={`font-black leading-none text-[#4B0082] ${
                isPreview ? 'text-4xl' : 'text-6xl sm:text-7xl'
              }`}
            >
              B
            </span>
            {!isPreview && (
              <span className="mt-2 text-xs font-semibold text-[#2E0052] line-clamp-2 max-w-[140px]">
                {optionBLabel}
              </span>
            )}
          </div>
        )}
        <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#4B0082] text-white text-sm font-black flex items-center justify-center shadow">
          B
        </span>
      </div>
    </div>
  );

  const resultBar = (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold tabular-nums">
        {hasLiveVotes ? (
          <>
            <span className="text-[#4B0082]">A · {pctA}%</span>
            <span className="text-slate-600 font-semibold">{totalVotes.toLocaleString()} votes</span>
            <span className="text-[#8A6100]">B · {pctB}%</span>
          </>
        ) : (
          <>
            <span className="text-[#4B0082]">Voting opens soon</span>
            <span className="text-slate-600 font-semibold">0 votes</span>
          </>
        )}
      </div>

      <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden flex">
        {hasLiveVotes ? (
          <>
            <div
              className="h-full bg-[#FFC107] transition-all duration-300"
              style={{ width: `${pctA}%` }}
            />
            <div
              className="h-full bg-[#4B0082] transition-all duration-300"
              style={{ width: `${pctB}%` }}
            />
          </>
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-[#4B0082]/20 via-slate-200 to-[#FFC107]/30" />
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-slate-600 font-medium tabular-nums">
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-[#4B0082] shrink-0" />
          <span>Ends 12:00 Midnight</span>
        </span>
        <span className="font-semibold text-[#4B0082]">{countdown}</span>
      </div>
    </div>
  );

  if (isPreview) {
    return (
      <section
        aria-label="Today's Big Question"
        className="rounded-[16px] bg-white border-2 border-[#FFC107] shadow-[0_8px_24px_rgba(75,0,130,0.10)] p-4 sm:p-5 space-y-3"
      >
        <div className="space-y-1">
          <p className="text-xs font-extrabold tracking-wide uppercase text-[#8A6100]">
            Today&apos;s Big Question
          </p>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#1E0E33] leading-snug text-balance">
            {question}
          </h2>
        </div>

        {splitImage}
        {resultBar}

        <button
          type="button"
          onClick={onJoin}
          className="w-full min-h-[48px] px-5 py-2.5 rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition cursor-pointer"
        >
          <span>Join Today&apos;s Gist</span>
          <ArrowRight className="w-4 h-4 stroke-[2.6]" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Today's Big Question"
      className="rounded-[16px] bg-white border-2 border-[#FFC107] shadow-[0_10px_28px_rgba(75,0,130,0.12)] p-4 sm:p-6 space-y-4"
    >
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold tracking-wide uppercase text-[#8A6100]">
          Today&apos;s Big Question
        </p>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E0E33] leading-tight text-balance">
          {question}
        </h2>
      </div>

      {splitImage}
      {resultBar}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onChooseA}
          className="w-full min-h-[52px] px-4 py-3 rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] font-extrabold text-sm sm:text-base shadow-sm active:scale-[0.99] transition cursor-pointer"
        >
          A - {optionALabel}
        </button>
        <button
          type="button"
          onClick={onChooseB}
          className="w-full min-h-[52px] px-4 py-3 rounded-[12px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-extrabold text-sm sm:text-base shadow-sm active:scale-[0.99] transition cursor-pointer"
        >
          B - {optionBLabel}
        </button>
      </div>
    </section>
  );
};
