import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  RotateCw,
  Waves,
  HelpCircle,
  Scale,
  Flame,
  ArrowLeft,
  ArrowDownLeft,
  Plus,
  Home,
  Gamepad2,
  Wallet,
  Trophy,
  User,
  X,
  Users,
} from 'lucide-react';
import { DeepSeaJetGame } from './DeepSeaJetGame';
import { LuckySpinWheel } from './LuckySpinWheel';
import { DigitalMoneyTrading } from './DigitalMoneyTrading';
import { EfadoMoneyCard } from './EfadoMoneyCard';
import { EfadoMoneyQuiz } from './EfadoMoneyQuiz';
import { EfadoEquilibrium } from './EfadoEquilibrium';
import { DMT_Hero_Preview } from './DMT_Hero_Preview';
import { UserProfile } from '../types';
import { db } from '../firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { applyHubManifestMeta, detectActiveHubPwaId } from '../utils/hubPwaInstall';
import { HubPwaInstallButton } from './HubPwaInstallButton';

import deepSeaJetArt from '../assets/images/game_card_deep_sea_jet_1797964173648.jpg';
import luckySpinArt from '../assets/images/game_card_lucky_spin_1797964172125.jpg';
import dmtArt from '../assets/images/game_card_dmt_1797964172513.jpg';
import moneyCardArt from '../assets/images/game_card_money_card_1797964172878.jpg';
import moneyQuizArt from '../assets/images/game_card_money_quiz_1797964173272.jpg';
import equilibriumArt from '../assets/images/game_card_equilibrium_1797964173567.jpg';

interface ArenaHubViewProps {
  user: UserProfile | null;
  wallet: number;
  onResult: (winAmount: number, gameId: string, stake: number, metadata?: any) => void;
  onStakeDeduction?: (amount: number, gameId: string) => Promise<void>;
  onBalanceRefresh?: () => void;
  onOpenCashier?: (tab?: 'overview' | 'profile' | 'deposit' | 'withdraw' | 'history' | 'settings') => void;
  onLogin?: () => void;
  onNavigateHome?: () => void;
  initialGame?: 'jet' | 'spin' | 'dmt' | 'card' | 'quiz' | 'equilibrium';
}

type ActiveGameId = 'none' | 'jet' | 'spin' | 'dmt' | 'card' | 'quiz' | 'equilibrium';

const PREVIEW_LEADERBOARD = [
  { rank: 1, handle: '@Sam_K01', game: 'Deep Sea Jet', won: '₦128,500' },
  { rank: 2, handle: '@Chidinma_O', game: 'Digital Money Trading', won: '₦94,200' },
  { rank: 3, handle: '@Ibrahim_M', game: 'Lucky Spin', won: '₦68,000' },
  { rank: 4, handle: '@Tolu_A', game: 'Efado Money Card', won: '₦52,400' },
  { rank: 5, handle: '@Ngozi_E', game: 'Equilibrium', won: '₦41,900' },
];

export const ArenaHubView: React.FC<ArenaHubViewProps> = ({
  user,
  wallet,
  onResult,
  onStakeDeduction,
  onBalanceRefresh,
  onOpenCashier,
  onLogin,
  onNavigateHome,
  initialGame,
}) => {
  const [activeGame, setActiveGame] = useState<ActiveGameId>(initialGame || 'none');
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    applyHubManifestMeta('game-arena');
    return () => {
      applyHubManifestMeta(detectActiveHubPwaId());
    };
  }, []);

  // Real wallet balance derived strictly from existing props/user state — never altered by hero preview
  const realWalletBalance =
    typeof wallet === 'number' && Number.isFinite(wallet)
      ? wallet
      : (user?.depositWallet || 0) + (user?.playerWallet || 0);

  // All 6 games are strictly server-authoritative; client callbacks only refresh displayed balance.
  const SERVER_LOCKED_GAMES = new Set([
    'deepSeaJet',
    'spinGame',
    'moneyCard',
    'tradingGame',
    'equilibrium',
    'moneyQuiz',
  ]);

  const handleGameResult = async (multiplier: number, bet: number, gameId: any, payoutOverride?: number) => {
    if (SERVER_LOCKED_GAMES.has(String(gameId))) {
      onBalanceRefresh?.();
      return;
    }
    const winAmount = payoutOverride !== undefined ? payoutOverride : bet * multiplier;
    onResult(winAmount, String(gameId), bet, { multiplier });
  };

  const handleUpdateBalance = async (_amount: number, _type?: any) => {
    // Money Quiz & all 6 games mutate wallet strictly on the server.
    onBalanceRefresh?.();
  };

  const handleAddTransaction = async (_tx: any) => {
    // Server records immutable game transactions inside atomic settlement.
  };

  const handleGameStart = async (amount: number, gameId: string) => {
    if (SERVER_LOCKED_GAMES.has(String(gameId))) {
      onBalanceRefresh?.();
      return;
    }
    if (onStakeDeduction) {
      await onStakeDeduction(amount, gameId);
    }
  };

  const handleBackHome = () => {
    if (onNavigateHome) {
      onNavigateHome();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  const handleOpenWalletTab = (tab: 'overview' | 'deposit' | 'withdraw' | 'profile') => {
    if (onOpenCashier) {
      if (!user && onLogin && (tab === 'deposit' || tab === 'withdraw' || tab === 'profile')) {
        onLogin();
        return;
      }
      onOpenCashier(tab);
    } else if (onLogin) {
      onLogin();
    }
  };

  const GAMES: Array<{
    id: Exclude<ActiveGameId, 'none'>;
    title: string;
    subtitle: string;
    reward: string;
    image: string;
    overlayBadge?: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'jet',
      title: 'Deep Sea Jet — Crash Game',
      subtitle: 'Multiplier • High Win',
      reward: 'Up to 10,000x',
      image: deepSeaJetArt,
      overlayBadge: '25.4x',
      accent: 'from-blue-700 to-cyan-600',
      icon: Waves,
    },
    {
      id: 'spin',
      title: 'Lucky Spin — Instant Win',
      subtitle: 'Spin & Win Instantly',
      reward: 'Up to 500x',
      image: luckySpinArt,
      accent: 'from-purple-700 to-fuchsia-600',
      icon: RotateCw,
    },
    {
      id: 'dmt',
      title: 'Digital Money Trading — Prediction',
      subtitle: 'Predict Price • Instant Payout',
      reward: 'Up to 2.5x',
      image: dmtArt,
      accent: 'from-emerald-700 to-teal-600',
      icon: TrendingUp,
    },
    {
      id: 'card',
      title: 'Efado Money Card — Card Game',
      subtitle: 'Skill & Luck • Fast Action',
      reward: 'Up to 100x',
      image: moneyCardArt,
      accent: 'from-amber-700 to-orange-600',
      icon: Flame,
    },
    {
      id: 'quiz',
      title: 'Efado Money Quiz — Knowledge',
      subtitle: 'Answer Fast • Win Pot',
      reward: 'Prize Pot',
      image: moneyQuizArt,
      accent: 'from-sky-700 to-indigo-700',
      icon: HelpCircle,
    },
    {
      id: 'equilibrium',
      title: 'Equilibrium — Choice Game',
      subtitle: 'Predict Balance • 50/50 Chance',
      reward: 'Dynamic Odds',
      image: equilibriumArt,
      accent: 'from-indigo-700 to-purple-800',
      icon: Scale,
    },
  ];

  const handleOpenGame = (gameId: Exclude<ActiveGameId, 'none'>) => {
    setActiveGame(gameId);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF8E7] via-[#F9F6F0] to-[#F9F6F0] text-[#0A1A3A] flex flex-col">
      {/* Light Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#0A1A3A]/10 shadow-sm pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Left: Back to Home */}
          <button
            type="button"
            onClick={activeGame === 'none' ? handleBackHome : () => setActiveGame('none')}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[#0A1A3A] hover:bg-[#F9F6F0] font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title={activeGame === 'none' ? 'Back to Home' : 'Back to Games'}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden min-[420px]:inline">
              {activeGame === 'none' ? 'Back to Home' : 'All Games'}
            </span>
          </button>

          {/* Center: EFADO Game Hub */}
          <button
            type="button"
            onClick={() => setActiveGame('none')}
            className="flex items-center gap-2 min-w-0 cursor-pointer"
          >
            <img
              src="/efado_game_hub_192.png"
              alt="EFADO Game Hub"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FFC107] shadow-sm shrink-0"
            />
            <span className="text-sm sm:text-lg font-extrabold tracking-tight text-[#0A1A3A] whitespace-nowrap truncate">
              EFADO Game Hub
            </span>
          </button>

          {/* Right: Real Wallet + Gold Fund Button */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenWalletTab('overview')}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#F9F6F0] hover:bg-[#FFF8E7] border border-[#0A1A3A]/10 text-left transition-colors cursor-pointer"
              title="Open Wallet"
            >
              <Wallet className="w-3.5 h-3.5 text-[#D99B00] shrink-0" />
              <span className="hidden sm:inline text-xs font-medium text-[#666666]">Wallet</span>
              <span className="text-xs sm:text-sm font-extrabold text-[#0A1A3A] tabular-nums whitespace-nowrap">
                ₦{realWalletBalance.toLocaleString()}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWalletTab('deposit')}
              className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] active:scale-[0.98] text-[#0A1A3A] font-extrabold text-xs sm:text-sm shadow-md shadow-[#FFC107]/25 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
              <span>Fund</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 space-y-5">
        {/* Active Game Window (Exact existing game logic & components — untouched) */}
        {activeGame !== 'none' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveGame('none')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FFF8E7] text-[#0A1A3A] font-semibold text-xs sm:text-sm shadow-sm border border-[#0A1A3A]/10 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Game Hub</span>
              </button>
              {user && onOpenCashier && (
                <button
                  type="button"
                  onClick={() => onOpenCashier('withdraw')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FFF8E7] text-[#0A1A3A] font-semibold text-xs sm:text-sm shadow-sm border border-[#0A1A3A]/10 transition-colors cursor-pointer"
                >
                  <ArrowDownLeft className="w-4 h-4 text-[#D99B00]" />
                  <span>Cash Out</span>
                </button>
              )}
            </div>

            {activeGame === 'jet' && (
              <div className="relative rounded-2xl overflow-hidden border border-[#0A1A3A]/15 shadow-xl bg-slate-950 text-white p-2 sm:p-4">
                {user ? (
                  <DeepSeaJetGame
                    user={user}
                    onClose={() => setActiveGame('none')}
                    onResult={handleGameResult}
                    onGameStart={handleGameStart}
                    onUpdateBalance={() => {}}
                    onOpenWallet={(tab) => onOpenCashier?.(tab)}
                  />
                ) : (
                  <div className="text-center py-14 px-4">
                    <Waves className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Deep Sea Jet</h3>
                    <p className="text-slate-300 text-sm max-w-md mx-auto mb-5">
                      Sign in with your EFADO account to play and cash out your winnings directly.
                    </p>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-bold text-sm transition-colors cursor-pointer"
                    >
                      Sign In to Play
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeGame === 'spin' && (
              <div className="relative rounded-2xl overflow-hidden border border-[#0A1A3A]/15 shadow-xl bg-slate-950 text-white p-3 sm:p-4">
                {user ? (
                  <LuckySpinWheel
                    user={user}
                    onClose={() => setActiveGame('none')}
                    onResult={handleGameResult}
                    onBalanceRefresh={onBalanceRefresh}
                    onOpenWallet={(tab) => onOpenCashier?.(tab)}
                  />
                ) : (
                  <div className="text-center py-14 px-4">
                    <RotateCw className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Lucky Spin Wheel</h3>
                    <p className="text-slate-300 text-sm max-w-md mx-auto mb-5">
                      Sign in with your EFADO account to spin the prize wheel.
                    </p>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-bold text-sm transition-colors cursor-pointer"
                    >
                      Sign In to Play
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeGame === 'dmt' && (
              <div className="relative rounded-2xl overflow-hidden border border-[#0A1A3A]/15 shadow-xl bg-slate-950 text-white p-3 sm:p-4">
                {user ? (
                  <DigitalMoneyTrading
                    user={user}
                    onClose={() => setActiveGame('none')}
                    onResult={handleGameResult}
                    onBalanceRefresh={onBalanceRefresh}
                    onOpenWallet={(tab) => onOpenCashier?.(tab)}
                  />
                ) : (
                  <div className="text-center py-14 px-4">
                    <TrendingUp className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Digital Money Trading</h3>
                    <p className="text-slate-300 text-sm max-w-md mx-auto mb-5">
                      Sign in with your EFADO account to play with your shared wallet.
                    </p>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-bold text-sm transition-colors cursor-pointer"
                    >
                      Sign In to Play
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeGame === 'card' && (
              <div className="relative rounded-2xl overflow-hidden border border-[#0A1A3A]/15 shadow-xl bg-slate-950 text-white p-3 sm:p-4">
                {user ? (
                  <EfadoMoneyCard
                    user={user}
                    onClose={() => setActiveGame('none')}
                    onResult={handleGameResult}
                    onBalanceRefresh={onBalanceRefresh}
                    onOpenWallet={(tab) => onOpenCashier?.(tab)}
                  />
                ) : (
                  <div className="text-center py-14 px-4">
                    <Flame className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Efado Money Card</h3>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-bold text-sm mt-4 transition-colors cursor-pointer"
                    >
                      Sign In to Play
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeGame === 'quiz' && (
              <div className="relative rounded-2xl overflow-hidden border border-[#0A1A3A]/15 shadow-xl bg-slate-950 text-white p-3 sm:p-4">
                {user ? (
                  <EfadoMoneyQuiz
                    user={user}
                    onUpdateBalance={handleUpdateBalance}
                    onAddTransaction={handleAddTransaction}
                    onBalanceRefresh={onBalanceRefresh}
                    onClose={() => setActiveGame('none')}
                    onOpenWallet={(tab) => onOpenCashier?.(tab)}
                  />
                ) : (
                  <div className="text-center py-14 px-4">
                    <HelpCircle className="w-12 h-12 text-sky-400 mx-auto mb-3" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Efado Money Quiz</h3>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-bold text-sm mt-4 transition-colors cursor-pointer"
                    >
                      Sign In to Play
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeGame === 'equilibrium' && (
              <div className="relative rounded-2xl overflow-hidden border border-[#0A1A3A]/15 shadow-xl bg-slate-950 text-white p-3 sm:p-4">
                {user ? (
                  <EfadoEquilibrium
                    user={user}
                    onClose={() => setActiveGame('none')}
                    onResult={handleGameResult}
                    onGameStart={handleGameStart}
                    onBalanceRefresh={onBalanceRefresh}
                    onUpdateBalance={handleUpdateBalance}
                    onAddTransaction={handleAddTransaction}
                    onOpenWallet={(tab) => onOpenCashier?.(tab)}
                  />
                ) : (
                  <div className="text-center py-14 px-4">
                    <Scale className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Equilibrium Arena</h3>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-bold text-sm mt-4 transition-colors cursor-pointer"
                    >
                      Sign In to Play
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Game Hub Home Page */}
        {activeGame === 'none' && (
          <>
            {/* Animated Automated DMT Hero Preview (isolated — zero wallet/API calls) */}
            <DMT_Hero_Preview onStartTrading={() => handleOpenGame('dmt')} />

            {/* Light Live Activity Strip (read-only informational strip) */}
            <section
              aria-label="Arena highlights"
              className="w-full bg-white rounded-2xl shadow-md shadow-[#0A1A3A]/6 border border-[#0A1A3A]/5 px-4 py-3"
            >
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-[#0A1A3A]">
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="tabular-nums">14,280 Players Online</span>
                </div>

                <span aria-hidden="true" className="hidden sm:inline text-[#0A1A3A]/20">
                  |
                </span>

                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-[#666666] font-medium">Won Today:</span>
                  <span className="text-[#B8860B] font-extrabold tabular-nums">₦3,842,000</span>
                </div>

                <span aria-hidden="true" className="hidden sm:inline text-[#0A1A3A]/20">
                  |
                </span>

                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-[#666666] font-medium">Recent Winner:</span>
                  <span className="text-[#0A1A3A] font-bold">@Sam_K01</span>
                  <span className="text-[#666666] font-medium">won</span>
                  <span className="text-emerald-700 font-extrabold tabular-nums">₦25,000</span>
                </div>
              </div>
            </section>

            {/* Quick utilities row (keeps Cash Out & Game Hub App Install accessible) */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="text-xs sm:text-sm text-[#666666] font-medium">
                Choose a game to play with your wallet
              </div>
              <div className="flex items-center gap-2">
                {user && onOpenCashier && (
                  <button
                    type="button"
                    onClick={() => handleOpenWalletTab('withdraw')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF8E7] text-[#0A1A3A] font-semibold text-xs border border-[#0A1A3A]/10 shadow-sm transition-colors cursor-pointer"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5 text-[#D99B00]" />
                    <span>Cash Out</span>
                  </button>
                )}
                <HubPwaInstallButton hubId="game-arena" compact />
              </div>
            </div>

            {/* 6 Game Cards — 2-column grid on mobile/tablet matching reference, 3x2 on desktop */}
            <section
              aria-label="Available Games"
              className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
            >
              {GAMES.map((game) => {
                const FallbackIcon = game.icon;
                return (
                  <article
                    key={game.id}
                    className="group bg-white rounded-2xl shadow-md shadow-[#0A1A3A]/8 hover:shadow-xl hover:shadow-[#0A1A3A]/12 border border-[#0A1A3A]/5 overflow-hidden flex flex-col transition-all duration-200"
                  >
                    {/* Card Artwork Top */}
                    <button
                      type="button"
                      onClick={() => handleOpenGame(game.id)}
                      className={`relative w-full aspect-[16/9] overflow-hidden bg-gradient-to-br ${game.accent} block cursor-pointer text-left`}
                      aria-label={`Open ${game.title}`}
                    >
                      <FallbackIcon className="w-10 h-10 text-white/30 absolute inset-0 m-auto z-0 pointer-events-none" />
                      <img
                        src={game.image}
                        alt={game.title}
                        referrerPolicy="no-referrer"
                        className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />

                      {game.overlayBadge && (
                        <span className="absolute top-2 right-2.5 z-20 text-sm sm:text-base font-extrabold text-cyan-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] tabular-nums">
                          {game.overlayBadge}
                        </span>
                      )}
                    </button>

                    {/* Card Details & Gold CTA */}
                    <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-3">
                      <div className="space-y-1">
                        <h2 className="text-sm sm:text-base font-extrabold text-[#0A1A3A] leading-snug">
                          {game.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#666666] leading-snug">
                          {game.subtitle}
                        </p>
                        <p className="text-xs font-extrabold text-[#B8860B] pt-0.5 tabular-nums">
                          {game.reward}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenGame(game.id)}
                        className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] active:scale-[0.98] text-[#0A1A3A] font-extrabold text-xs sm:text-sm tracking-wide shadow-sm shadow-[#FFC107]/30 transition-all cursor-pointer whitespace-nowrap"
                      >
                        PLAY NOW
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* Light Bottom Menu: Home, Games, Wallet, Leaderboard, Profile */}
      <nav
        aria-label="Game Hub navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#0A1A3A]/10 shadow-[0_-4px_20px_rgba(10,26,58,0.07)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-3xl mx-auto px-2 h-16 grid grid-cols-5 items-center">
          <button
            type="button"
            onClick={handleBackHome}
            className="flex flex-col items-center justify-center gap-1 py-1.5 text-[#666666] hover:text-[#0A1A3A] transition-colors cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveGame('none');
              setShowLeaderboard(false);
              if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 transition-colors cursor-pointer ${
              activeGame === 'none' && !showLeaderboard
                ? 'text-[#0A1A3A]'
                : 'text-[#666666] hover:text-[#0A1A3A]'
            }`}
          >
            <span
              className={`p-1 rounded-lg ${
                activeGame === 'none' && !showLeaderboard ? 'bg-[#FFC107]/25 text-[#0A1A3A]' : ''
              }`}
            >
              <Gamepad2 className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold">Games</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenWalletTab('overview')}
            className="flex flex-col items-center justify-center gap-1 py-1.5 text-[#666666] hover:text-[#0A1A3A] transition-colors cursor-pointer"
          >
            <Wallet className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Wallet</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLeaderboard(true)}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 transition-colors cursor-pointer ${
              showLeaderboard ? 'text-[#0A1A3A]' : 'text-[#666666] hover:text-[#0A1A3A]'
            }`}
          >
            <span
              className={`p-1 rounded-lg ${
                showLeaderboard ? 'bg-[#FFC107]/25 text-[#0A1A3A]' : ''
              }`}
            >
              <Trophy className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-semibold">Leaderboard</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenWalletTab('profile')}
            className="flex flex-col items-center justify-center gap-1 py-1.5 text-[#666666] hover:text-[#0A1A3A] transition-colors cursor-pointer"
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>

      {/* Read-Only Leaderboard Sheet (Light Theme) */}
      {showLeaderboard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1A3A]/45 backdrop-blur-xs p-4"
          onClick={() => setShowLeaderboard(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Game Hub Leaderboard"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-[#0A1A3A]/10 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#0A1A3A]/10 bg-[#FFF8E7]">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#D99B00]" />
                <h2 className="text-base font-extrabold text-[#0A1A3A]">Top Winners Today</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowLeaderboard(false)}
                className="p-1.5 rounded-lg hover:bg-white text-[#666666] hover:text-[#0A1A3A] cursor-pointer"
                aria-label="Close leaderboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-[#0A1A3A]/8 px-5 py-2">
              {PREVIEW_LEADERBOARD.map((row) => (
                <div key={row.rank} className="flex items-center justify-between py-3 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        row.rank === 1
                          ? 'bg-[#FFC107] text-[#0A1A3A]'
                          : 'bg-[#F9F6F0] text-[#0A1A3A]'
                      }`}
                    >
                      {row.rank}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0A1A3A] truncate">{row.handle}</p>
                      <p className="text-xs text-[#666666] truncate">{row.game}</p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-[#B8860B] tabular-nums shrink-0">
                    {row.won}
                  </span>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-[#F9F6F0] text-center">
              <p className="text-xs text-[#666666] mb-2">Sample preview board — play any game to compete</p>
              <button
                type="button"
                onClick={() => setShowLeaderboard(false)}
                className="w-full py-2.5 rounded-xl bg-[#FFC107] hover:bg-[#ffca2c] text-[#0A1A3A] font-extrabold text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
