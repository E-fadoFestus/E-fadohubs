import React, { useEffect, useState } from 'react';
import { Play, TrendingUp, CheckCircle2, ArrowUp, ArrowDown } from 'lucide-react';

// Purely visual demo candles — completely isolated from real DMT game, wallet, and backend.
const BASE_CANDLES = [
  { o: 18, c: 26, h: 30, l: 14 },
  { o: 26, c: 22, h: 29, l: 19 },
  { o: 22, c: 34, h: 38, l: 20 },
  { o: 34, c: 31, h: 39, l: 28 },
  { o: 31, c: 44, h: 48, l: 29 },
  { o: 44, c: 39, h: 47, l: 35 },
  { o: 39, c: 52, h: 56, l: 36 },
  { o: 52, c: 45, h: 55, l: 41 },
  { o: 45, c: 58, h: 63, l: 43 },
  { o: 58, c: 54, h: 62, l: 50 },
  { o: 54, c: 67, h: 72, l: 51 },
  { o: 67, c: 61, h: 70, l: 56 },
  { o: 61, c: 75, h: 80, l: 59 },
  { o: 75, c: 72, h: 79, l: 67 },
  { o: 72, c: 84, h: 89, l: 69 },
  { o: 84, c: 79, h: 88, l: 74 },
  { o: 79, c: 91, h: 95, l: 77 },
  { o: 91, c: 87, h: 94, l: 82 },
  { o: 87, c: 96, h: 100, l: 84 },
];

/**
 * Isolated animated preview banner for Digital Money Trading (DMT).
 * Does NOT import wallet, Firestore, or game logic — clicking any CTA opens the real DMT game.
 *
 * @param {{ onStartTrading?: () => void }} props
 */
export function DMT_Hero_Preview({ onStartTrading }) {
  const [tick, setTick] = useState(0);
  const [popupPhase, setPopupPhase] = useState(0);
  const [popupVisible, setPopupVisible] = useState(true);

  // Smooth looping candlestick motion (visual only)
  useEffect(() => {
    const motionTimer = window.setInterval(() => {
      setTick((prev) => (prev + 1) % 10000);
    }, 900);
    return () => window.clearInterval(motionTimer);
  }, []);

  // Every 5 seconds cycle demo win/profit popup badges
  useEffect(() => {
    let hideTimeout;
    const popupTimer = window.setInterval(() => {
      setPopupVisible(false);
      hideTimeout = window.setTimeout(() => {
        setPopupPhase((prev) => (prev + 1) % 2);
        setPopupVisible(true);
      }, 280);
    }, 5000);

    return () => {
      window.clearInterval(popupTimer);
      if (hideTimeout) window.clearTimeout(hideTimeout);
    };
  }, []);

  const handleOpenRealDMT = () => {
    if (typeof onStartTrading === 'function') {
      onStartTrading();
    }
  };

  // Shift candle window and apply gentle oscillation so chart animates forever
  const visibleCandles = Array.from({ length: 16 }, (_, idx) => {
    const source = BASE_CANDLES[(idx + tick) % BASE_CANDLES.length];
    const wave = Math.sin((tick + idx) * 0.65) * 3.5;
    const trendSlope = idx * 1.4;
    const clamp = (v) => Math.max(8, Math.min(96, v));
    const o = clamp(source.o * 0.62 + trendSlope + wave);
    const c = clamp(source.c * 0.62 + trendSlope + wave + (idx % 3 === 0 ? 4 : -1.5));
    const h = clamp(Math.max(o, c) + 4 + ((idx + tick) % 3) * 1.5);
    const l = clamp(Math.min(o, c) - 4 - ((idx + tick) % 2) * 1.5);
    return { o, c, h, l, isUp: c >= o };
  });

  const deltaPercent = (2.1 + ((tick % 7) * 0.15)).toFixed(1);

  // Trend polyline points mapped to SVG viewBox 320x150
  const chartW = 320;
  const chartH = 150;
  const toY = (val) => chartH - 14 - (val / 100) * (chartH - 28);
  const stepX = chartW / (visibleCandles.length + 0.6);

  const trendPoints = visibleCandles
    .map((candle, idx) => {
      const x = (idx + 0.8) * stepX;
      const y = Math.max(18, toY(Math.max(candle.o, candle.c)) - 10);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const lastCandle = visibleCandles[visibleCandles.length - 1];
  const lastX = (visibleCandles.length - 0.2) * stepX;
  const lastY = Math.max(16, toY(Math.max(lastCandle.o, lastCandle.c)) - 10);

  return (
    <section aria-label="Digital Money Trading demo preview" className="w-full">
      {/* Dark chart hero container — intentionally dark inside so candles & neon arrows pop cleanly */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1736] via-[#0F2048] to-[#081229] text-white shadow-xl shadow-[#0A1A3A]/15 border border-[#1E3A6D]/50">
        {/* Subtle coordinate grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(rgba(96,165,250,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(96,165,250,0.22) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Soft ambient chart glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 bottom-0 h-32 w-48 rounded-full bg-[#FFC107]/10 blur-2xl"
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-4 p-4 sm:p-6">
          {/* Left Copy & Gold CTA */}
          <div className="md:col-span-5 flex flex-col items-start justify-center space-y-2.5 sm:space-y-3">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight text-white">
              DIGITAL MONEY TRADING (DMT)
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-200">
              Trade Up. Win Big.
            </p>
            <div className="pt-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleOpenRealDMT}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] active:scale-[0.98] text-[#0A1A3A] font-extrabold text-sm sm:text-base px-6 py-3 shadow-lg shadow-[#FFC107]/30 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>START TRADING</span>
                <Play className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>

          {/* Right Animated Candlestick Chart Panel */}
          <div className="md:col-span-7 relative h-[190px] sm:h-[215px] w-full rounded-xl bg-[#071128]/70 border border-white/10 overflow-hidden p-2">
            {/* Top-Right Looping Demo Popup Badge */}
            <div
              className={`absolute top-2.5 right-2.5 z-20 flex items-center gap-2 rounded-xl bg-[#0A1E3D]/95 border border-emerald-400/50 px-3 py-1.5 shadow-lg transition-all duration-300 ${
                popupVisible && popupPhase === 0
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-90 translate-y-0.5'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="leading-tight">
                <span className="block text-xs sm:text-sm font-bold text-white tabular-nums whitespace-nowrap">
                  +₦25,000 Won - Just now
                </span>
              </div>
            </div>

            {/* Decorative BUY button -> opens real DMT */}
            <button
              type="button"
              onClick={handleOpenRealDMT}
              className="absolute top-12 left-3 sm:left-6 z-20 inline-flex items-center gap-1 rounded-lg bg-emerald-500/90 hover:bg-emerald-400 text-white font-bold text-xs px-3 py-1.5 shadow-md shadow-emerald-500/30 transition-transform active:scale-95 cursor-pointer"
              aria-label="Open Digital Money Trading to buy"
            >
              <span>BUY</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>

            {/* Decorative SELL button -> opens real DMT */}
            <button
              type="button"
              onClick={handleOpenRealDMT}
              className="absolute bottom-11 right-3 sm:right-6 z-20 inline-flex items-center gap-1 rounded-lg bg-rose-500/90 hover:bg-rose-400 text-white font-bold text-xs px-3 py-1.5 shadow-md shadow-rose-500/30 transition-transform active:scale-95 cursor-pointer"
              aria-label="Open Digital Money Trading to sell"
            >
              <span>SELL</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>

            {/* Bottom-Left Percentage Indicator */}
            <div className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1 rounded-lg bg-[#0A1E3D]/90 border border-cyan-400/35 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-cyan-300 tabular-nums">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              <span>+{deltaPercent}%</span>
              <span aria-hidden="true" className="text-emerald-400">▲</span>
            </div>

            {/* Bottom-Right Looping Demo Profit Popup Badge */}
            <div
              className={`absolute bottom-2 right-2.5 z-20 inline-flex items-center gap-1.5 rounded-lg bg-[#0A1E3D]/95 border border-sky-400/45 px-2.5 py-1 shadow-md transition-all duration-300 ${
                popupVisible && popupPhase === 1
                  ? 'opacity-100 scale-100'
                  : 'opacity-85 scale-[0.98]'
              }`}
            >
              <span className="text-[11px] sm:text-xs font-bold text-sky-200 tabular-nums whitespace-nowrap">
                +₦12,500 Profit
              </span>
            </div>

            {/* Animated SVG Candlestick Chart */}
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              preserveAspectRatio="none"
              className="w-full h-full"
              role="img"
              aria-label="Animated preview candlestick chart"
            >
              <defs>
                <linearGradient id="dmtHeroTrend" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
                </linearGradient>
                <linearGradient id="dmtHeroArea" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Soft horizontal guide lines */}
              {[32, 66, 100, 132].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2={chartW}
                  y2={y}
                  stroke="rgba(148,163,184,0.14)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              ))}

              {/* Subtle rising trend area */}
              <polygon
                points={`${(0.8 * stepX).toFixed(1)},${chartH} ${trendPoints} ${lastX.toFixed(1)},${chartH}`}
                fill="url(#dmtHeroArea)"
              />

              {/* Candlesticks */}
              {visibleCandles.map((c, idx) => {
                const x = (idx + 0.8) * stepX;
                const yTop = toY(Math.max(c.o, c.c));
                const yBottom = toY(Math.min(c.o, c.c));
                const bodyH = Math.max(4, yBottom - yTop);
                const color = c.isUp ? '#22c55e' : '#ef4444';
                return (
                  <g key={idx} className="transition-all duration-700 ease-out">
                    <line
                      x1={x}
                      y1={toY(c.h)}
                      x2={x}
                      y2={toY(c.l)}
                      stroke={color}
                      strokeWidth="1.6"
                      opacity="0.9"
                    />
                    <rect
                      x={x - 3.6}
                      y={yTop}
                      width="7.2"
                      height={bodyH}
                      rx="1.5"
                      fill={color}
                    />
                  </g>
                );
              })}

              {/* Rising trend line */}
              <polyline
                points={trendPoints}
                fill="none"
                stroke="url(#dmtHeroTrend)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Arrowhead at tip */}
              <polygon
                points={`${lastX + 6},${lastY - 4} ${lastX - 3},${lastY - 5} ${lastX + 2},${lastY + 4}`}
                fill="#38bdf8"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Required caption directly under the hero banner */}
      <p className="mt-2 text-center text-xs font-medium text-[#666666]">
        Demo Preview - Not Real Trade
      </p>
    </section>
  );
}

export default DMT_Hero_Preview;
