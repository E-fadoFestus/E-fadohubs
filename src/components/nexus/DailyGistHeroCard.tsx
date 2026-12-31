import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Pencil,
  Users,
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
  const stripped = clean
    .replace(/\s+is\s+better$/i, '')
    .replace(/\s+are\s+better$/i, '');
  return stripped.length > 0 && stripped.length <= 24 ? stripped : clean.slice(0, 24);
}

/** Crisp geometric emblem for Option A/B gradient fallback panels (zero emoji). */
function FallbackPanelArt({
  side,
  letter,
}: {
  side: DailyGistChoice;
  letter: 'A' | 'B';
}) {
  const isA = side === 'A';
  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${
        isA
          ? 'bg-gradient-to-br from-[#210042] via-[#4B0082] to-[#7326B8]'
          : 'bg-gradient-to-br from-[#8C5200] via-[#D49200] to-[#FFC107]'
      }`}
    >
      {/* Subtle architectural concentric ring geometry */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 260"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
      >
        <circle
          cx={isA ? '65' : '135'}
          cy="108"
          r="58"
          fill="none"
          stroke={isA ? '#FFC107' : '#FFFFFF'}
          strokeWidth="2"
        />
        <circle
          cx={isA ? '65' : '135'}
          cy="108"
          r="94"
          fill="none"
          stroke={isA ? '#E9D5FF' : '#1E0E33'}
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <circle
          cx={isA ? '65' : '135'}
          cy="108"
          r="130"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
      </svg>

      {/* Large crisp letter symbol centered inside its own half, above the label overlay */}
      <div
        className={`relative -mt-6 w-16 h-16 sm:w-20 sm:h-20 rounded-full border-[3px] flex items-center justify-center shadow-lg ${
          isA
            ? 'mr-[8%] border-[#FFC107] bg-[#2D0052]/65 text-white'
            : 'ml-[8%] border-white bg-[#1E0E33]/25 text-white'
        }`}
      >
        <span className="text-3xl sm:text-4xl font-black leading-none select-none">
          {letter}
        </span>
      </div>
    </div>
  );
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
  const [imgAFailed, setImgAFailed] = useState(false);
  const [imgBFailed, setImgBFailed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatCountdownToLagosMidnight(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setImgAFailed(false);
  }, [imageAUrl]);

  useEffect(() => {
    setImgBFailed(false);
  }, [imageBUrl]);

  const stats = computeVoteStats(votesA, votesB);
  const isPreview = variant === 'preview';
  const isClosed = countdown === '00:00:00';
  const chosenA = userVoteChoice === 'A';
  const chosenB = userVoteChoice === 'B';

  const overlayA = shortOptionCaption(optionALabel, 'One Wife');
  const overlayB = shortOptionCaption(optionBLabel, 'Many Wives');
  const showImageA = Boolean(imageAUrl && !imgAFailed);
  const showImageB = Boolean(imageBUrl && !imgBFailed);

  const handleSelectA = isPreview ? onJoin : onChooseA;
  const handleSelectB = isPreview ? onJoin : onChooseB;

  const statusLine = isClosed ? 'Voting closed' : `Voting open - Ends in ${countdown}`;

  // =========================================================================
  // BLUEPRINT SPLIT IMAGE AREA (Aspect 4:3 overall, diagonal seam, VS badge)
  // =========================================================================
  const splitVisual = (
    <div className="relative w-full aspect-[4/3] rounded-[14px] overflow-hidden bg-[#1E0E33] shadow-sm select-none">
      {/* Left Half — Option A (Purple), framed inside its own left box */}
      <div
        className="absolute inset-y-0 left-0 w-[54%] overflow-hidden"
        style={{ clipPath: 'polygon(0 0, 100% 0, 85.185% 100%, 0 100%)' }}
      >
        {showImageA ? (
          <img
            src={imageAUrl as string}
            alt={`Option A: ${optionALabel}`}
            referrerPolicy="no-referrer"
            onError={() => setImgAFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <FallbackPanelArt side="A" letter="A" />
        )}

        {/* Measured scrim for crisp WCAG AA overlay legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/45 to-transparent"
        />

        {/* Chosen highlight ring */}
        {chosenA && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-inset ring-[4px] ring-[#FFC107]"
          />
        )}
      </div>

      {/* Right Half — Option B (Gold), framed inside its own right box */}
      <div
        className="absolute inset-y-0 right-0 w-[54%] overflow-hidden"
        style={{ clipPath: 'polygon(14.815% 0, 100% 0, 100% 100%, 0 100%)' }}
      >
        {showImageB ? (
          <img
            src={imageBUrl as string}
            alt={`Option B: ${optionBLabel}`}
            referrerPolicy="no-referrer"
            onError={() => setImgBFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <FallbackPanelArt side="B" letter="B" />
        )}

        {/* Measured scrim for crisp WCAG AA overlay legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/45 to-transparent"
        />

        {/* Chosen highlight ring */}
        {chosenB && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-inset ring-[4px] ring-[#4B0082]"
          />
        )}
      </div>

      {/* Crisp Diagonal Gold/White Seam */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <line
          x1="54"
          y1="0"
          x2="46"
          y2="100"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1="54"
          y1="0"
          x2="46"
          y2="100"
          stroke="#FFC107"
          strokeWidth="0.9"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Subtle top-corner markers showing Your vote if chosen */}
      {chosenA && (
        <span className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4B0082] text-white text-[10px] font-bold shadow-md">
          <Check className="w-3 h-3 text-[#FFC107] stroke-[3]" />
          Your vote
        </span>
      )}
      {chosenB && (
        <span className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFC107] text-[#1E0E33] text-[10px] font-bold shadow-md">
          <Check className="w-3 h-3 stroke-[3]" />
          Your vote
        </span>
      )}

      {/* Overlaid Option Labels at Bottom of Each Half */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 grid grid-cols-2 items-end pb-3 px-3 gap-4">
        <div className="text-left pr-2 min-w-0">
          <span className="block text-[10px] font-bold tracking-wide text-[#FFE082]">
            Option A
          </span>
          <span className="block text-sm sm:text-base font-black text-white leading-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] line-clamp-2">
            {overlayA}
          </span>
        </div>
        <div className="text-right pl-2 min-w-0">
          <span className="block text-[10px] font-bold tracking-wide text-[#FFE082]">
            Option B
          </span>
          <span className="block text-sm sm:text-base font-black text-white leading-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] line-clamp-2">
            {overlayB}
          </span>
        </div>
      </div>

      {/* Circular "VS" Badge Centered on the Divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#1E0E33] border-[3px] border-[#FFC107] shadow-[0_6px_18px_rgba(0,0,0,0.34)] flex items-center justify-center"
      >
        <span className="text-xs sm:text-sm font-black tracking-wider leading-none">
          VS
        </span>
      </div>
    </div>
  );

  // =========================================================================
  // VOTE BUTTONS (Matching Each Side's Colour: A = Purple, B = Gold)
  // =========================================================================
  const voteButtons = (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        onClick={handleSelectA}
        className={`min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-extrabold text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5 shadow-sm active:scale-[0.98] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#4B0082] ${
          chosenA ? 'ring-2 ring-offset-2 ring-[#FFC107]' : ''
        }`}
      >
        <span className="inline-flex items-center gap-1 max-w-full">
          {chosenA && <Check className="w-3.5 h-3.5 text-[#FFC107] stroke-[3] shrink-0" />}
          <span className="truncate">A · {overlayA}</span>
        </span>
        {chosenA && (
          <span className="text-[10px] font-bold text-[#FFE082] leading-none">
            Your vote
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={handleSelectB}
        className={`min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[#FFC107] hover:bg-[#FFB300] text-[#1E0E33] font-extrabold text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5 shadow-sm active:scale-[0.98] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#4B0082] ${
          chosenB ? 'ring-2 ring-offset-2 ring-[#4B0082]' : ''
        }`}
      >
        <span className="inline-flex items-center gap-1 max-w-full">
          {chosenB && <Check className="w-3.5 h-3.5 text-[#4B0082] stroke-[3] shrink-0" />}
          <span className="truncate">B · {overlayB}</span>
        </span>
        {chosenB && (
          <span className="text-[10px] font-bold text-[#4B0082] leading-none">
            Your vote
          </span>
        )}
      </button>
    </div>
  );

  // =========================================================================
  // LIVE PERCENTAGE BAR (With % on Each Side + Real Vote Counts)
  // =========================================================================
  const percentageBar = (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-black tabular-nums">
        <span className="text-[#4B0082]">A {stats.pctA}%</span>
        <span className="text-[11px] font-semibold text-slate-600 inline-flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-[#4B0082]" />
          {stats.total.toLocaleString()} {stats.total === 1 ? 'vote' : 'votes'}
        </span>
        <span className="text-[#8A6100]">B {stats.pctB}%</span>
      </div>

      <div
        role="progressbar"
        aria-label={`Option A ${stats.pctA} percent versus Option B ${stats.pctB} percent`}
        aria-valuenow={stats.pctA}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-3 rounded-full bg-[#EDE7F6] overflow-hidden flex"
      >
        {stats.hasVotes ? (
          <>
            {stats.pctA > 0 && (
              <div
                className="h-full bg-[#4B0082] transition-all duration-300"
                style={{ width: `${stats.pctA}%` }}
              />
            )}
            {stats.pctB > 0 && (
              <div
                className="h-full bg-[#FFC107] transition-all duration-300"
                style={{ width: `${stats.pctB}%` }}
              />
            )}
          </>
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-[#4B0082]/20 via-slate-200 to-[#FFC107]/30" />
        )}
      </div>

      {!isPreview && stats.hasVotes && (
        <p className="text-center text-[11px] font-semibold text-slate-500 tabular-nums">
          A {stats.votesA.toLocaleString()} {stats.votesA === 1 ? 'vote' : 'votes'} · B{' '}
          {stats.votesB.toLocaleString()} {stats.votesB === 1 ? 'vote' : 'votes'}
        </p>
      )}
    </div>
  );

  // =========================================================================
  // FOOTER STATUS LINE (Countdown all day WAT / Closed state)
  // =========================================================================
  const countdownFooter = (
    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 tabular-nums">
      <Clock
        className={`w-3.5 h-3.5 shrink-0 ${
          isClosed ? 'text-slate-500' : 'text-[#4B0082]'
        }`}
      />
      <span className={isClosed ? 'text-slate-600 font-bold' : 'text-[#4B0082]'}>
        {statusLine}
      </span>
    </div>
  );

  // =========================================================================
  // RENDER CARD (Shared Blueprint Structure for Nexus Hub & Gist World)
  // =========================================================================
  return (
    <div className="space-y-3">
      <section
        aria-label="Today's Big Question"
        className={`rounded-[18px] bg-white p-4 sm:p-5 space-y-3.5 ${
          isPreview
            ? 'border-2 border-[#FFC107] shadow-[0_8px_24px_rgba(75,0,130,0.12)]'
            : 'border border-purple-100 shadow-[0_10px_28px_rgba(75,0,130,0.10)]'
        }`}
      >
        {/* Quiet unboxed top metadata row (Admin Edit inline when permitted) */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-bold text-[#4B0082] whitespace-nowrap">
            Today&apos;s Big Question
          </span>
          {!isPreview && isAdmin && onEditAdmin ? (
            <button
              type="button"
              onClick={onEditAdmin}
              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-lg bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#4B0082] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          ) : (
            <span className="font-semibold text-slate-500 whitespace-nowrap">
              Daily Debate
            </span>
          )}
        </div>

        {/* 1. Question Text at Top — Bold & Centered */}
        <h2 className="text-lg sm:text-2xl font-black text-[#1E0E33] leading-tight text-center text-balance px-1">
          {question}
        </h2>

        {/* 2–4. Diagonal 4:3 Split Visual + Bottom Labels + Circular VS Badge */}
        {splitVisual}

        {/* 5. Two Colour-Matched Vote Buttons (Purple = A, Gold = B) */}
        {voteButtons}

        {/* 5b. Live Percentage Bar with % on Each Side */}
        {percentageBar}

        {/* 6. Change Vote Hint + Countdown / Closed State */}
        <div className="pt-1 border-t border-purple-100/80 space-y-1">
          {countdownFooter}
          {!isPreview && userVoteChoice && (
            <p className="text-center text-[11px] font-semibold text-slate-600">
              Tap the other side anytime before midnight to change your vote
            </p>
          )}
        </div>
      </section>

      {/* Primary Nexus Hub CTA to open full Gist World discussion */}
      {isPreview && onJoin && (
        <button
          type="button"
          onClick={onJoin}
          className="w-full min-h-[48px] px-5 py-2.5 rounded-[14px] bg-[#4B0082] hover:bg-[#3A0066] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(75,0,130,0.24)] active:scale-[0.99] transition cursor-pointer"
        >
          <span>Join Today&apos;s Gist</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      )}
    </div>
  );
};
