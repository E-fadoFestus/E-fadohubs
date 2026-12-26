import React, { useState, useEffect, useRef, useCallback } from 'react';
import { UserProfile, DeepSeaBet, DeepSeaCurrency, DeepSeaRoundOutcome, SubmarinePilot } from '../types';
import { getBackendUrl } from '../config/backend';
import { auth } from '../firebase';
import { DeepSeaCanvas } from './DeepSeaCanvas';
import { BettingConsole } from './BettingConsole';
import { MultiplierHistoryBar } from './MultiplierHistoryBar';
import { MultiplayerPanel } from './MultiplayerPanel';
import { CashierModal } from './CashierModal';
import { ProvablyFairModal } from './ProvablyFairModal';
import { RulesModal } from './RulesModal';
import { soundManager } from '../services/sound';
import confetti from 'canvas-confetti';
import {
  X,
  Volume2,
  VolumeX,
  Wallet,
  BookOpen,
  Sparkles,
  Maximize2,
  Minimize2,
  Compass,
  Play,
  CheckCircle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';

interface DeepSeaJetGameProps {
  onClose: () => void;
  user: UserProfile;
  onResult: (multiplier: number, bet: number, gameId: any, payoutOverride?: number) => Promise<void>;
  onGameStart?: (amount: number, gameId: string) => Promise<void>;
  onUpdateBalance?: () => void;
  onOpenWallet?: (tab: 'deposit' | 'withdraw') => void;
}

const CURRENCY_SYMBOLS: Record<DeepSeaCurrency, string> = {
  NGN: '₦',
  USD: '$',
  EUR: '€',
  GBP: '£',
  USDT: '₮',
  BTC: '₿',
  ETH: 'Ξ',
};

const DSJ_GROWTH_RATE = 0.14;

// Strict single-session ownership guard to guarantee no two DeepSeaJetGame mounts ever overlap
let activeDeepSeaSessionId: number | null = null;
let nextDeepSeaSessionSeq = 1;

const INITIAL_HISTORY: DeepSeaRoundOutcome[] = [];

export const DeepSeaJetGame: React.FC<DeepSeaJetGameProps> = ({
  onClose,
  user,
  onOpenWallet,
}) => {
  // Game Lifecycle States: 'betting' (5s countdown) -> 'diving'/'flying' -> 'crashed'
  const [gameState, setGameState] = useState<'betting' | 'diving' | 'flying' | 'crashed' | 'idle'>('betting');
  const [bettingCountdown, setBettingCountdown] = useState<number>(5.0);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [crashMultiplier, setCrashMultiplier] = useState<number>(1.0);
  const [history, setHistory] = useState<DeepSeaRoundOutcome[]>(INITIAL_HISTORY);
  const [currentRoundId, setCurrentRoundId] = useState<string>(`dsj-${Date.now()}`);
  const [roundNotice, setRoundNotice] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState<boolean>(false);

  // Currency & Wallets (NGN default)
  const [activeCurrency, setActiveCurrency] = useState<DeepSeaCurrency>('NGN');
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(false);
  const [practiceBalance, setPracticeBalance] = useState<number>(50000);
  const realBalance = (user.depositWallet || 0) + (user.playerWallet || 0);
  const currentBalance = isPracticeMode ? practiceBalance : realBalance;

  // Sound & Fullscreen
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Modals
  const [showCashier, setShowCashier] = useState<boolean>(false);
  const [showFairness, setShowFairness] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [selectedRound, setSelectedRound] = useState<DeepSeaRoundOutcome | null>(null);

  // Auto-Bet Toggles
  const [autoBetConsole1, setAutoBetConsole1] = useState<boolean>(false);
  const [autoBetConsole2, setAutoBetConsole2] = useState<boolean>(false);

  // Dual Betting Consoles (Console 1 & Console 2)
  const [bet1, setBet1] = useState<DeepSeaBet>({
    id: 'bet-1',
    betAmount: 500,
    currency: 'NGN',
    isAutoCashout: false,
    autoCashoutMultiplier: 2.0,
    status: 'idle',
    consoleId: 1,
  });

  const [bet2, setBet2] = useState<DeepSeaBet>({
    id: 'bet-2',
    betAmount: 200,
    currency: 'NGN',
    isAutoCashout: false,
    autoCashoutMultiplier: 1.5,
    status: 'idle',
    consoleId: 2,
  });

  // Multiplayer Fleet
  const [pilots, setPilots] = useState<SubmarinePilot[]>([
    { id: 'p1', callsign: 'CaptainNemo', rank: 'Fleet Admiral', betAmount: 5000, currency: 'NGN', status: 'diving' },
    { id: 'p2', callsign: 'AbyssExplorer', rank: 'Commander', betAmount: 2500, currency: 'NGN', status: 'diving' },
    { id: 'p3', callsign: 'AquaStrike', rank: 'Lieutenant', betAmount: 1000, currency: 'NGN', status: 'diving' },
    { id: 'p4', callsign: 'DeepSonar', rank: 'Deep Scout', betAmount: 500, currency: 'NGN', status: 'diving' },
  ]);

  // Provably Fair Cryptographic State (Server Seed Hash only while flying)
  const [currentServerSeedHash, setCurrentServerSeedHash] = useState('7f9a12c8e034bd19a3b4e102f9c8d7e6');
  const [currentClientSeed, setCurrentClientSeed] = useState(`pilot_${user.uid.slice(0, 8)}`);
  const [currentNonce, setCurrentNonce] = useState(111);

  const userRef = useRef(user);
  userRef.current = user;

  // REFS FOR SMOOTH 60FPS TICK WITHOUT REACT CLOSURE RE-RUNS
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const multiplierRef = useRef(1.0);
  multiplierRef.current = multiplier;

  // Only populated in Practice Demo mode; stays 0 in Real mode until server reveals crash!
  const practiceCrashRef = useRef(0);

  const bet1Ref = useRef(bet1);
  bet1Ref.current = bet1;

  const bet2Ref = useRef(bet2);
  bet2Ref.current = bet2;

  const isPracticeModeRef = useRef(isPracticeMode);
  isPracticeModeRef.current = isPracticeMode;

  const currentBalanceRef = useRef(currentBalance);
  currentBalanceRef.current = currentBalance;

  const autoBetConsole1Ref = useRef(autoBetConsole1);
  autoBetConsole1Ref.current = autoBetConsole1;

  const autoBetConsole2Ref = useRef(autoBetConsole2);
  autoBetConsole2Ref.current = autoBetConsole2;

  const currentRoundIdRef = useRef(currentRoundId);
  currentRoundIdRef.current = currentRoundId;

  const currentServerSeedHashRef = useRef(currentServerSeedHash);
  currentServerSeedHashRef.current = currentServerSeedHash;

  const currentClientSeedRef = useRef(currentClientSeed);
  currentClientSeedRef.current = currentClientSeed;

  const currentNonceRef = useRef(currentNonce);
  currentNonceRef.current = currentNonce;

  // Animation, Server Sync & Single-Instance Guard Handles
  const sessionIdRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(false);
  const roundSeqRef = useRef<number>(0);
  const roundSlotTokenRef = useRef<string>('');
  const gameLoopRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statePollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const instantPollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const crashResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noticeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoPollTimeoutsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const launchAbortRef = useRef<AbortController | null>(null);
  const pollAbortRef = useRef<AbortController | null>(null);
  const isPollInFlightRef = useRef<boolean>(false);
  const countdownTargetTimeRef = useRef<number>(0);
  const serverStartTimeRef = useRef<number>(0);
  const serverSkewMsRef = useRef<number>(0);
  const growthRateRef = useRef<number>(DSJ_GROWTH_RATE);
  const isLaunchingRef = useRef<boolean>(false);
  const cashingOutRef = useRef<Set<number>>(new Set());
  const autoSyncTriggeredRef = useRef<Set<number>>(new Set());
  const lastPressureAlertIntRef = useRef<number>(0);
  const roundPracticeModeRef = useRef<boolean>(false);

  const isSessionActive = useCallback(() => {
    return (
      isMountedRef.current &&
      sessionIdRef.current > 0 &&
      activeDeepSeaSessionId === sessionIdRef.current
    );
  }, []);

  const cleanupAllGameActivity = useCallback((stopAudioMode: 'engine' | 'all' | 'none' = 'engine') => {
    if (gameLoopRef.current !== null) {
      cancelAnimationFrame(gameLoopRef.current);
      gameLoopRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (statePollIntervalRef.current !== null) {
      clearInterval(statePollIntervalRef.current);
      statePollIntervalRef.current = null;
    }
    if (instantPollTimeoutRef.current !== null) {
      clearTimeout(instantPollTimeoutRef.current);
      instantPollTimeoutRef.current = null;
    }
    if (crashResetTimeoutRef.current !== null) {
      clearTimeout(crashResetTimeoutRef.current);
      crashResetTimeoutRef.current = null;
    }
    for (const tid of autoPollTimeoutsRef.current) {
      clearTimeout(tid);
    }
    autoPollTimeoutsRef.current.clear();

    if (launchAbortRef.current) {
      launchAbortRef.current.abort();
      launchAbortRef.current = null;
    }
    if (pollAbortRef.current) {
      pollAbortRef.current.abort();
      pollAbortRef.current = null;
    }
    isPollInFlightRef.current = false;

    if (stopAudioMode === 'all') {
      soundManager.stopAllSounds();
    } else if (stopAudioMode === 'engine') {
      soundManager.stopEngineSound(true);
    }
  }, []);

  const showTempNotice = useCallback((msg: string) => {
    if (!isSessionActive()) return;
    setRoundNotice(msg);
    if (noticeTimeoutRef.current !== null) {
      clearTimeout(noticeTimeoutRef.current);
    }
    noticeTimeoutRef.current = setTimeout(() => {
      noticeTimeoutRef.current = null;
      if (isSessionActive()) {
        setRoundNotice((cur) => (cur === msg ? null : cur));
      }
    }, 4500);
  }, [isSessionActive]);

  const getBearerHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (typeof (auth as any)?.authStateReady === 'function') {
      await (auth as any).authStateReady().catch(() => {});
    }
    const currentUser = auth.currentUser;
    const token = currentUser ? await currentUser.getIdToken() : '';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, []);

  const loadRealHistory = useCallback(async () => {
    try {
      const resp = await fetch(getBackendUrl('/api/game/dsj/history?limit=20'), {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!resp.ok) return;
      const data = await resp.json().catch(() => null);
      if (data?.success && Array.isArray(data.history) && isMountedRef.current) {
        setHistory(
          data.history.slice(0, 20).map((r: any) => ({
            roundId: String(r.roundId || ''),
            crashMultiplier: Number(r.crashMultiplier || 1.0),
            serverSeed: String(r.serverSeed || ''),
            clientSeed: String(r.clientSeed || ''),
            nonce: Number(r.nonce || 0),
            hash: String(r.serverSeedHash || r.hash || ''),
            timestamp: Number(r.timestamp || Date.now()),
          }))
        );
      }
    } catch {
      // Keep current list on transient network error
    }
  }, []);

  // Toggle Sound
  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundManager.setMuted(nextMuted);
  };

  // Toggle Fullscreen
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Update Bet Stakes
  const updateBet1 = (updated: Partial<DeepSeaBet>) => {
    setBet1((prev) => ({ ...prev, ...updated }));
  };

  const updateBet2 = (updated: Partial<DeepSeaBet>) => {
    setBet2((prev) => ({ ...prev, ...updated }));
  };

  // Place or Cancel Bet on Console (staged until Dive Launches)
  const handlePlaceBet = (consoleId: 1 | 2) => {
    soundManager.playClick();
    const targetBet = consoleId === 1 ? bet1 : bet2;
    const setTargetBet = consoleId === 1 ? setBet1 : setBet2;

    if (targetBet.status === 'placed') {
      setTargetBet((prev) => ({ ...prev, status: 'idle' }));
      return;
    }

    if (gameStateRef.current !== 'betting' && gameStateRef.current !== 'idle') {
      showTempNotice('Bets can only be placed before takeoff.');
      return;
    }

    const correctedAmount = Math.min(10000, Math.max(50, Number(targetBet.betAmount) || 50));
    if (correctedAmount !== targetBet.betAmount) {
      setTargetBet((prev) => ({ ...prev, betAmount: correctedAmount }));
    }

    if (correctedAmount > currentBalance) {
      if (!isPracticeMode && onOpenWallet) {
        onOpenWallet('deposit');
      } else {
        setShowCashier(true);
      }
      return;
    }

    setTargetBet((prev) => ({ ...prev, betAmount: correctedAmount, status: 'placed' }));

    // Optional server pre-validation in Real mode (stake lock happens atomically at launch)
    if (!isPracticeMode) {
      void getBearerHeaders().then((headers) => {
        if (!headers.Authorization) return;
        return fetch(getBackendUrl('/api/game/dsj/bet'), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            betAmount: correctedAmount,
            currency: 'NGN',
            consoleId,
            phase: gameStateRef.current,
            isAutoCashout: targetBet.isAutoCashout,
            autoCashoutMultiplier: targetBet.autoCashoutMultiplier,
          }),
        }).catch(() => {});
      });
    }
  };

  // Apply server-confirmed cashout UI update
  const applyCashoutVisuals = useCallback(
    (consoleId: 1 | 2, cashoutMult: number, winPayout: number, betAmount: number) => {
      const profit = Number((winPayout - betAmount).toFixed(2));
      const setTargetBet = consoleId === 1 ? setBet1 : setBet2;

      soundManager.playCashoutChime();
      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#06b6d4', '#38bdf8', '#f59e0b', '#10b981'],
      });

      setTargetBet((prev) => {
        if (prev.status === 'cashed_out') return prev;
        return {
          ...prev,
          status: 'cashed_out',
          cashoutMultiplier: cashoutMult,
          winAmount: winPayout,
        };
      });

      setPilots((prev) =>
        prev.map((p) =>
          p.isUser && p.id === `user-${consoleId}`
            ? { ...p, status: 'cashed_out', cashoutMultiplier: cashoutMult, profit }
            : p
        )
      );
    },
    []
  );

  // Forward ref to startBettingPhase for crashGame reset timer
  const startBettingPhaseRef = useRef<() => void>(() => {});

  // CRASH HANDLER (In Real Mode, only called after server confirms crash + reveals serverSeed!)
  const crashGame = useCallback(
    (finalCrash: number, revealedServerSeed?: string, revealedSeedHash?: string) => {
      if (!isSessionActive()) return;
      if (gameStateRef.current === 'crashed') return;

      const crashedSeq = ++roundSeqRef.current;
      cleanupAllGameActivity('none');

      const effectiveCrash = Number(Math.max(1.0, finalCrash).toFixed(2));
      setCrashMultiplier(effectiveCrash);
      setMultiplier(effectiveCrash);
      multiplierRef.current = effectiveCrash;
      setGameState('crashed');
      gameStateRef.current = 'crashed';
      isLaunchingRef.current = false;
      setIsLaunching(false);

      soundManager.playImplosionCrash();

      // Mark un-cashed bets as crashed
      setBet1((prev) => (prev.status === 'placed' ? { ...prev, status: 'crashed' } : prev));
      setBet2((prev) => (prev.status === 'placed' ? { ...prev, status: 'crashed' } : prev));

      // Mark un-cashed pilots as crashed
      setPilots((prev) =>
        prev.map((p) => (p.status === 'diving' ? { ...p, status: 'crashed' } : p))
      );

      // Record revealed round to history
      const roundOutcome: DeepSeaRoundOutcome = {
        roundId: currentRoundIdRef.current,
        crashMultiplier: effectiveCrash,
        serverSeed: revealedServerSeed || currentServerSeedHashRef.current,
        clientSeed: currentClientSeedRef.current,
        nonce: currentNonceRef.current,
        hash: revealedSeedHash || currentServerSeedHashRef.current,
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        const deduped = prev.filter((item) => item.roundId !== roundOutcome.roundId);
        return [roundOutcome, ...deduped].slice(0, 20);
      });
      setCurrentNonce((prev) => prev + 1);
      if (!roundPracticeModeRef.current) {
        void loadRealHistory();
      }

      // After 3 seconds, start the next 5-second Betting Phase (tracked & guarded against stale unmount/round)
      crashResetTimeoutRef.current = setTimeout(() => {
        crashResetTimeoutRef.current = null;
        if (!isSessionActive() || roundSeqRef.current !== crashedSeq) return;
        startBettingPhaseRef.current();
      }, 3000);
    },
    [cleanupAllGameActivity, isSessionActive, loadRealHistory]
  );

  // Cashout Implementation: Server-Authoritative for Real Stakes, Local for Practice Demo
  const handleCashout = useCallback(
    async (consoleId: 1 | 2) => {
      const targetBet = consoleId === 1 ? bet1Ref.current : bet2Ref.current;
      const isCurrentFlying = gameStateRef.current === 'diving' || gameStateRef.current === 'flying';
      if (!isCurrentFlying || targetBet.status !== 'placed') return;
      if (cashingOutRef.current.has(consoleId)) return;

      // PRACTICE DEMO MODE: Local calculation only
      if (roundPracticeModeRef.current || isPracticeModeRef.current) {
        cashingOutRef.current.add(consoleId);
        const currentVal = multiplierRef.current;
        const rawPayout = targetBet.betAmount * currentVal;
        const winPayout = Math.min(100000, Number(rawPayout.toFixed(2)));
        setPracticeBalance((prev) => Number((prev + winPayout).toFixed(2)));
        applyCashoutVisuals(consoleId, currentVal, winPayout, targetBet.betAmount);
        cashingOutRef.current.delete(consoleId);
        return;
      }

      // REAL STAKES MODE: Server computes multiplier from Server Time & credits wallet atomically
      cashingOutRef.current.add(consoleId);
      try {
        const headers = await getBearerHeaders();
        if (!headers.Authorization) {
          showTempNotice('Please sign in again to cash out.');
          return;
        }

        const resp = await fetch(getBackendUrl('/api/game/dsj/cashout'), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            roundId: currentRoundIdRef.current,
            consoleId,
          }),
        });
        const data = await resp.json().catch(() => ({}));

        if (data?.crashed) {
          crashGame(
            Number(data.crashMultiplier || multiplierRef.current),
            data.serverSeed,
            data.serverSeedHash
          );
          return;
        }

        if (resp.ok && data?.success) {
          const serverMult = Number(data.cashoutMultiplier || data.multiplier || multiplierRef.current);
          const serverWin = Number(data.winPayout || 0);
          applyCashoutVisuals(consoleId, serverMult, serverWin, targetBet.betAmount);
        } else if (data?.alreadySettled) {
          applyCashoutVisuals(
            consoleId,
            Number(data.cashoutMultiplier || multiplierRef.current),
            Number(data.winPayout || 0),
            targetBet.betAmount
          );
        } else if (data?.error) {
          showTempNotice(String(data.error));
        }
      } catch (err: any) {
        console.warn('[DSJ Server Cashout Error]:', err);
        showTempNotice('Connection hiccup checking cashout — syncing round...');
      } finally {
        cashingOutRef.current.delete(consoleId);
      }
    },
    [applyCashoutVisuals, crashGame, getBearerHeaders, showTempNotice]
  );

  // Sync round state from server in Real mode (auto-cashouts & server-decided crash reveal)
  const syncRealRoundFromServer = useCallback(async () => {
    if (!isSessionActive() || roundPracticeModeRef.current) return;
    if (gameStateRef.current !== 'diving' && gameStateRef.current !== 'flying') return;
    if (isPollInFlightRef.current) return;

    const roundId = currentRoundIdRef.current;
    const expectedSeq = roundSeqRef.current;
    if (!roundId) return;

    isPollInFlightRef.current = true;
    const abortCtrl = new AbortController();
    pollAbortRef.current = abortCtrl;
    const stallTimer = setTimeout(() => {
      abortCtrl.abort();
    }, 6000);

    try {
      const headers = await getBearerHeaders();
      if (!isSessionActive() || roundSeqRef.current !== expectedSeq || currentRoundIdRef.current !== roundId) return;
      if (!headers.Authorization) return;

      const resp = await fetch(
        getBackendUrl(`/api/game/dsj/state?roundId=${encodeURIComponent(roundId)}`),
        { method: 'GET', headers, signal: abortCtrl.signal }
      );
      if (!isSessionActive() || roundSeqRef.current !== expectedSeq) return;
      if (!resp.ok) return;
      const data = await resp.json().catch(() => null);
      if (!data || data.roundId !== currentRoundIdRef.current || !isSessionActive() || roundSeqRef.current !== expectedSeq) return;

      // Sync any server-triggered Auto-Cashout settlements
      if (data.bets) {
        const b1Server = data.bets['1'];
        if (b1Server?.status === 'cashed_out' && bet1Ref.current.status === 'placed') {
          applyCashoutVisuals(
            1,
            Number(b1Server.cashoutMultiplier || multiplierRef.current),
            Number(b1Server.winAmount || 0),
            Number(b1Server.betAmount || bet1Ref.current.betAmount)
          );
        }
        const b2Server = data.bets['2'];
        if (b2Server?.status === 'cashed_out' && bet2Ref.current.status === 'placed') {
          applyCashoutVisuals(
            2,
            Number(b2Server.cashoutMultiplier || multiplierRef.current),
            Number(b2Server.winAmount || 0),
            Number(b2Server.betAmount || bet2Ref.current.betAmount)
          );
        }
      }

      if (data.crashed) {
        crashGame(
          Number(data.crashMultiplier || multiplierRef.current),
          data.serverSeed,
          data.serverSeedHash
        );
      }
    } catch {
      // Transient polling hiccup or abort - will retry on next tick if still active
    } finally {
      clearTimeout(stallTimer);
      if (pollAbortRef.current === abortCtrl) {
        pollAbortRef.current = null;
      }
      isPollInFlightRef.current = false;
    }
  }, [applyCashoutVisuals, crashGame, getBearerHeaders, isSessionActive]);

  // START / LAUNCH THE DIVE (Strictly once per betting round)
  const launchDiveNow = useCallback(async () => {
    if (!isSessionActive()) return;
    if (isLaunchingRef.current) return;
    if (gameStateRef.current !== 'betting' && gameStateRef.current !== 'idle') return;

    isLaunchingRef.current = true;
    setIsLaunching(true);
    const mySeq = ++roundSeqRef.current;
    const mySlotToken = roundSlotTokenRef.current || `slot-${Date.now()}-${mySeq}`;

    try {
      // Stop any previous countdown, RAF loop, timers, and lingering audio BEFORE starting new round
      cleanupAllGameActivity('engine');
      cashingOutRef.current.clear();
      autoSyncTriggeredRef.current.clear();
      lastPressureAlertIntRef.current = 0;

      const practiceMode = isPracticeModeRef.current;
      roundPracticeModeRef.current = practiceMode;

      const b1Placed = bet1Ref.current.status === 'placed';
      const b2Placed = bet2Ref.current.status === 'placed';
      const placedBets = [
        ...(b1Placed
          ? [{
              consoleId: 1 as const,
              betAmount: bet1Ref.current.betAmount,
              isAutoCashout: bet1Ref.current.isAutoCashout,
              autoCashoutMultiplier: bet1Ref.current.autoCashoutMultiplier,
            }]
          : []),
        ...(b2Placed
          ? [{
              consoleId: 2 as const,
              betAmount: bet2Ref.current.betAmount,
              isAutoCashout: bet2Ref.current.isAutoCashout,
              autoCashoutMultiplier: bet2Ref.current.autoCashoutMultiplier,
            }]
          : []),
      ];

      let effectivePracticeMode = practiceMode;
      let spectatorUnauthed = false;

      if (!effectivePracticeMode) {
        // REAL STAKES MODE: Server decides crash point & locks stake upfront!
        const headers = await getBearerHeaders();
        if (!isSessionActive() || roundSeqRef.current !== mySeq) return;

        if (!headers.Authorization) {
          if (placedBets.length === 0) {
            // Spectator dive (no stake placed, no auth session yet): animate locally instead of error-looping
            effectivePracticeMode = true;
            spectatorUnauthed = true;
            roundPracticeModeRef.current = true;
          } else {
            showTempNotice('Please sign in with your EFADO account to stake Real NGN (or switch to Practice Demo in Cashier).');
            setBet1((prev) => (prev.status === 'placed' ? { ...prev, status: 'idle' } : prev));
            setBet2((prev) => (prev.status === 'placed' ? { ...prev, status: 'idle' } : prev));
            startBettingPhaseRef.current();
            return;
          }
        }

        if (!spectatorUnauthed) {
          const abortCtrl = new AbortController();
          launchAbortRef.current = abortCtrl;

          const startResp = await fetch(getBackendUrl('/api/game/dsj/start'), {
            method: 'POST',
            headers,
            signal: abortCtrl.signal,
            body: JSON.stringify({
              clientSeed: currentClientSeedRef.current,
              nonce: currentNonceRef.current,
              launchToken: mySlotToken,
              bets: placedBets,
            }),
          });
          if (launchAbortRef.current === abortCtrl) {
            launchAbortRef.current = null;
          }
          if (!isSessionActive() || roundSeqRef.current !== mySeq) return;

          const startData = await startResp.json().catch(() => ({}));
          if (!isSessionActive() || roundSeqRef.current !== mySeq) return;

          if (!startResp.ok || !startData?.success || !startData?.roundId) {
            const errMsg = startData?.error || 'Could not start round — check your wallet balance.';
            showTempNotice(errMsg);
            setBet1((prev) => (prev.status === 'placed' ? { ...prev, status: 'idle' } : prev));
            setBet2((prev) => (prev.status === 'placed' ? { ...prev, status: 'idle' } : prev));
            startBettingPhaseRef.current();
            return;
          }

          // Server locked stake & started round — client NEVER receives crashMultiplier!
          setCurrentRoundId(startData.roundId);
          currentRoundIdRef.current = startData.roundId;
          if (startData.serverSeedHash) {
            setCurrentServerSeedHash(startData.serverSeedHash);
            currentServerSeedHashRef.current = startData.serverSeedHash;
          }
          practiceCrashRef.current = 0;
          growthRateRef.current = Number(startData.growthRate || DSJ_GROWTH_RATE);
          serverStartTimeRef.current = Number(startData.startTime || Date.now());
          serverSkewMsRef.current = Date.now() - Number(startData.serverTime || Date.now());
        }
      }

      if (effectivePracticeMode) {
        // PRACTICE DEMO / UN-AUTHED SPECTATOR: Purely local simulation, never touches real wallets
        if (practiceMode) {
          const totalStake = placedBets.reduce((s, b) => s + b.betAmount, 0);
          if (totalStake > 0) {
            setPracticeBalance((prev) => Math.max(0, Number((prev - totalStake).toFixed(2))));
          }
        }

        const randomNumber = Math.min(0.999999, Math.max(0, Math.random()));
        let rawCrash = Math.max(1.00, 0.97 / (1.0 - randomNumber));
        if (rawCrash > 100.0) rawCrash = 100.0;
        const targetCrash = Math.floor(rawCrash * 100) / 100;

        const demoRoundId = `${spectatorUnauthed ? 'spec' : 'demo'}-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
        setCurrentRoundId(demoRoundId);
        currentRoundIdRef.current = demoRoundId;
        practiceCrashRef.current = targetCrash;
        growthRateRef.current = DSJ_GROWTH_RATE;
        serverStartTimeRef.current = Date.now();
        serverSkewMsRef.current = 0;
      }

      if (!isSessionActive() || roundSeqRef.current !== mySeq) return;

      setMultiplier(1.0);
      multiplierRef.current = 1.0;

      // Build active fleet pilots
      const activePilots: SubmarinePilot[] = [
        { id: 'p1', callsign: 'CaptainNemo', rank: 'Fleet Admiral', betAmount: Math.floor(Math.random() * 800 + 100), currency: activeCurrency, status: 'diving' },
        { id: 'p2', callsign: 'AbyssExplorer', rank: 'Commander', betAmount: Math.floor(Math.random() * 400 + 50), currency: activeCurrency, status: 'diving' },
        { id: 'p3', callsign: 'DeepDiver99', rank: 'Lieutenant', betAmount: Math.floor(Math.random() * 200 + 20), currency: activeCurrency, status: 'diving' },
        { id: 'p4', callsign: 'SonarScout', rank: 'Scout', betAmount: Math.floor(Math.random() * 150 + 10), currency: activeCurrency, status: 'diving' },
      ];

      if (b1Placed) {
        activePilots.unshift({
          id: 'user-1',
          callsign: userRef.current.displayName || 'You (Helm 1)',
          rank: 'Sub Captain',
          betAmount: bet1Ref.current.betAmount,
          currency: activeCurrency,
          status: 'diving',
          isUser: true,
        });
      }

      if (b2Placed) {
        activePilots.unshift({
          id: 'user-2',
          callsign: userRef.current.displayName || 'You (Helm 2)',
          rank: 'Sub Captain',
          betAmount: bet2Ref.current.betAmount,
          currency: activeCurrency,
          status: 'diving',
          isUser: true,
        });
      }

      setPilots(activePilots);

      // Audio & Launch Event (startEngineSound internally tears down any old audio first)
      soundManager.playSonarPing();
      soundManager.startEngineSound(1.0);

      // Set Game State to 'diving' IMMEDIATELY
      setGameState('diving');
      gameStateRef.current = 'diving';

      // Start server polling in Real mode (immediate 50ms check for instant 1.00x crash + every 250ms, non-overlapping)
      if (!effectivePracticeMode) {
        instantPollTimeoutRef.current = setTimeout(() => {
          instantPollTimeoutRef.current = null;
          if (isSessionActive() && roundSeqRef.current === mySeq) {
            void syncRealRoundFromServer();
          }
        }, 50);
        statePollIntervalRef.current = setInterval(() => {
          if (isSessionActive() && roundSeqRef.current === mySeq) {
            void syncRealRoundFromServer();
          }
        }, 250);
      }

      // Start 60 FPS Visual Curve Loop (strictly bound to mySeq and active session)
      const tick = () => {
        if (!isSessionActive() || roundSeqRef.current !== mySeq) return;
        const isCurrentFlying = gameStateRef.current === 'diving' || gameStateRef.current === 'flying';
        if (!isCurrentFlying) return;

        const serverNow = Date.now() - serverSkewMsRef.current;
        const elapsedSec = Math.max(0, (serverNow - serverStartTimeRef.current) / 1000);
        const calculatedMult = Math.max(1.0, Math.exp(growthRateRef.current * elapsedSec));
        const roundedVal = Number(calculatedMult.toFixed(2));

        // Practice Demo check against local target crash
        if (roundPracticeModeRef.current) {
          const demoCrash = practiceCrashRef.current;
          if (demoCrash <= 1.0) {
            crashGame(1.0, 'practice-demo-seed', 'practice-demo');
            return;
          }
          const demoDurationSec = Math.max(0.15, Math.log(demoCrash) / growthRateRef.current);
          if (elapsedSec >= demoDurationSec || roundedVal >= demoCrash) {
            crashGame(demoCrash, 'practice-demo-seed', 'practice-demo');
            return;
          }
        }

        multiplierRef.current = roundedVal;
        setMultiplier(roundedVal);

        // Sound update: pitch increases with multiplier
        soundManager.updateEngineSound(roundedVal);
        const floorVal = Math.floor(roundedVal);
        if (roundedVal > 5.0 && floorVal % 4 === 0 && floorVal > lastPressureAlertIntRef.current) {
          lastPressureAlertIntRef.current = floorVal;
          soundManager.playPressureAlert();
        }

        // Check Auto-Cashout 1
        const b1 = bet1Ref.current;
        if (
          b1.status === 'placed' &&
          b1.isAutoCashout &&
          b1.autoCashoutMultiplier &&
          roundedVal >= b1.autoCashoutMultiplier
        ) {
          if (roundPracticeModeRef.current) {
            if (!cashingOutRef.current.has(1)) {
              void handleCashout(1);
            }
          } else if (!autoSyncTriggeredRef.current.has(1)) {
            autoSyncTriggeredRef.current.add(1);
            const tid = setTimeout(() => {
              autoPollTimeoutsRef.current.delete(tid);
              if (isSessionActive() && roundSeqRef.current === mySeq) {
                void syncRealRoundFromServer();
              }
            }, 60);
            autoPollTimeoutsRef.current.add(tid);
          }
        }

        // Check Auto-Cashout 2
        const b2 = bet2Ref.current;
        if (
          b2.status === 'placed' &&
          b2.isAutoCashout &&
          b2.autoCashoutMultiplier &&
          roundedVal >= b2.autoCashoutMultiplier
        ) {
          if (roundPracticeModeRef.current) {
            if (!cashingOutRef.current.has(2)) {
              void handleCashout(2);
            }
          } else if (!autoSyncTriggeredRef.current.has(2)) {
            autoSyncTriggeredRef.current.add(2);
            const tid = setTimeout(() => {
              autoPollTimeoutsRef.current.delete(tid);
              if (isSessionActive() && roundSeqRef.current === mySeq) {
                void syncRealRoundFromServer();
              }
            }, 60);
            autoPollTimeoutsRef.current.add(tid);
          }
        }

        // Random bot pilots cashout visually
        if (Math.random() < 0.02) {
          setPilots((prev) =>
            prev.map((p) => {
              if (!p.isUser && p.status === 'diving' && Math.random() < 0.05 * roundedVal) {
                return {
                  ...p,
                  status: 'cashed_out',
                  cashoutMultiplier: roundedVal,
                  profit: Math.floor(p.betAmount * (roundedVal - 1)),
                };
              }
              return p;
            })
          );
        }

        if (isSessionActive() && roundSeqRef.current === mySeq) {
          gameLoopRef.current = requestAnimationFrame(tick);
        }
      };

      gameLoopRef.current = requestAnimationFrame(tick);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.warn('[DSJ Launch Error]:', err);
      }
    } finally {
      isLaunchingRef.current = false;
      if (isMountedRef.current) {
        setIsLaunching(false);
      }
    }
  }, [activeCurrency, cleanupAllGameActivity, crashGame, getBearerHeaders, handleCashout, isSessionActive, showTempNotice, syncRealRoundFromServer]);

  // START BETTING PHASE (5.0s Countdown)
  const startBettingPhase = useCallback(() => {
    if (!isSessionActive()) return;

    const bettingSeq = ++roundSeqRef.current;
    cleanupAllGameActivity('engine');
    roundSlotTokenRef.current = `slot-${Date.now()}-${bettingSeq}-${Math.random().toString(36).slice(2, 7)}`;
    isLaunchingRef.current = false;
    setIsLaunching(false);
    lastPressureAlertIntRef.current = 0;

    setGameState('betting');
    gameStateRef.current = 'betting';
    setMultiplier(1.0);
    multiplierRef.current = 1.0;

    // Handle Auto-Bet with balance check so insolvent auto-bet doesn't loop errors
    const availBal = currentBalanceRef.current;
    const wantAuto1 = autoBetConsole1Ref.current && availBal >= bet1Ref.current.betAmount;
    const remAfter1 = wantAuto1 ? availBal - bet1Ref.current.betAmount : availBal;
    const wantAuto2 = autoBetConsole2Ref.current && remAfter1 >= bet2Ref.current.betAmount;

    if (autoBetConsole1Ref.current && !wantAuto1) {
      setAutoBetConsole1(false);
      showTempNotice('Auto-Bet Helm 1 paused: insufficient wallet balance.');
    }
    if (autoBetConsole2Ref.current && !wantAuto2) {
      setAutoBetConsole2(false);
      showTempNotice('Auto-Bet Helm 2 paused: insufficient wallet balance.');
    }

    setBet1((prev) => ({
      ...prev,
      status: wantAuto1 ? 'placed' : 'idle',
      winAmount: undefined,
      cashoutMultiplier: undefined,
    }));

    setBet2((prev) => ({
      ...prev,
      status: wantAuto2 ? 'placed' : 'idle',
      winAmount: undefined,
      cashoutMultiplier: undefined,
    }));

    setBettingCountdown(5.0);
    countdownTargetTimeRef.current = Date.now() + 5000;

    countdownIntervalRef.current = setInterval(() => {
      if (!isSessionActive() || roundSeqRef.current !== bettingSeq) {
        if (countdownIntervalRef.current !== null) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        return;
      }

      const remainingTime = Math.max(0, (countdownTargetTimeRef.current - Date.now()) / 1000);
      setBettingCountdown(Number(remainingTime.toFixed(1)));

      if (remainingTime <= 0.05) {
        if (countdownIntervalRef.current !== null) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        void launchDiveNow();
      }
    }, 80);
  }, [cleanupAllGameActivity, isSessionActive, launchDiveNow]);

  startBettingPhaseRef.current = startBettingPhase;

  const handleCloseGame = useCallback(() => {
    isMountedRef.current = false;
    roundSeqRef.current += 1;
    if (noticeTimeoutRef.current !== null) {
      clearTimeout(noticeTimeoutRef.current);
      noticeTimeoutRef.current = null;
    }
    if (activeDeepSeaSessionId === sessionIdRef.current) {
      activeDeepSeaSessionId = null;
    }
    cleanupAllGameActivity('all');
    onClose();
  }, [cleanupAllGameActivity, onClose]);

  // Initial mount: Enforce single active instance & clean up completely on unmount
  useEffect(() => {
    const myId = nextDeepSeaSessionSeq++;
    sessionIdRef.current = myId;
    activeDeepSeaSessionId = myId;
    isMountedRef.current = true;
    soundManager.stopAllSounds();

    void loadRealHistory();
    startBettingPhaseRef.current();

    return () => {
      isMountedRef.current = false;
      roundSeqRef.current += 1;
      if (noticeTimeoutRef.current !== null) {
        clearTimeout(noticeTimeoutRef.current);
        noticeTimeoutRef.current = null;
      }
      if (activeDeepSeaSessionId === myId) {
        activeDeepSeaSessionId = null;
      }
      cleanupAllGameActivity('all');
    };
  }, [cleanupAllGameActivity, loadRealHistory]);

  const hasPlacedAnyBet = bet1.status === 'placed' || bet2.status === 'placed';
  const isFlying = gameState === 'diving' || gameState === 'flying';
  const currentTotalStake = (bet1.status === 'placed' ? bet1.betAmount : 0) + (bet2.status === 'placed' ? bet2.betAmount : 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-2 sm:p-4 overflow-y-auto no-scrollbar font-sans text-slate-100">
      <div className="relative w-full max-w-7xl bg-slate-900 border-2 border-cyan-500/30 rounded-[2.5rem] shadow-[0_0_80px_rgba(6,182,212,0.2)] overflow-hidden flex flex-col">
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-cyan-500/20 bg-slate-950/60 backdrop-blur-md">
          {/* Brand Logo & Telemetry */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <Compass className="w-6 h-6 text-cyan-400 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-white tracking-wider flex items-center gap-1.5">
                  DEEP SEA JET
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    EFADO
                  </span>
                </h1>
              </div>
              <p className="text-[11px] font-bold text-slate-400">
                PROVABLY FAIR HYDRODYNAMIC DIVE ENGINE • 60 FPS
              </p>
            </div>
          </div>

          {/* Wallet Balance, Controls & Sound */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Wallet Chip */}
            <button
              type="button"
              id="game-wallet-chip"
              onClick={() => setShowCashier(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-950/90 border border-cyan-500/30 hover:border-cyan-400 rounded-2xl transition-all shadow-inner group cursor-pointer"
            >
              <Wallet className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                  {isPracticeMode ? 'Demo Tank' : 'Real Wallet'}
                </div>
                <div className="text-sm font-black text-cyan-300 font-mono">
                  {CURRENCY_SYMBOLS[activeCurrency]}
                  {currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </button>

            {/* Win Wallet Readout in Real Stakes */}
            {!isPracticeMode && (
              <button
                type="button"
                onClick={() => (onOpenWallet ? onOpenWallet('withdraw') : setShowCashier(true))}
                title="Withdraw Winnings via Account Profile Wallet"
                className="flex items-center gap-2 px-3 py-2 bg-emerald-950/50 border border-emerald-500/30 hover:border-emerald-400 rounded-2xl transition-all text-left cursor-pointer"
              >
                <div>
                  <div className="text-[9px] font-black text-emerald-400 uppercase tracking-widest leading-none">
                    Win Wallet
                  </div>
                  <div className="text-sm font-black text-emerald-300 font-mono">
                    ₦{(user.playerWallet || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </button>
            )}

            {/* Direct Fund & Cash Out Shadow Buttons */}
            {!isPracticeMode && onOpenWallet && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenWallet('deposit')}
                  className="flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md uppercase tracking-wider transition-all cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Fund</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWallet('withdraw')}
                  className="flex items-center gap-1 px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md uppercase tracking-wider transition-all cursor-pointer"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Cash Out</span>
                </button>
              </>
            )}

            {/* Cashier Button */}
            <button
              type="button"
              id="open-cashier-modal"
              onClick={() => setShowCashier(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.3)] uppercase tracking-wider transition-all cursor-pointer"
            >
              Cashier
            </button>

            {/* Sound Toggle */}
            <button
              onClick={handleToggleSound}
              className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all"
              title={isMuted ? 'Unmute Hydrophone Sound' : 'Mute Sound'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            </button>

            {/* Rules Button */}
            <button
              onClick={() => setShowRules(true)}
              className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all hidden sm:block"
              title="Game Rules & Provably Fair Guide"
            >
              <BookOpen className="w-4 h-4 text-slate-300" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={handleToggleFullscreen}
              className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all hidden sm:block"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={handleCloseGame}
              className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30 transition-all"
              title="Exit Deep Sea Jet"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multiplier History Ribbon */}
        <div className="px-6 py-2 bg-slate-950/40 border-b border-cyan-500/10">
          <MultiplierHistoryBar
            history={history}
            onSelectRound={(round) => {
              setSelectedRound(round);
              setShowFairness(true);
            }}
            onOpenFairness={() => {
              setSelectedRound(null);
              setShowFairness(true);
            }}
          />
        </div>

        {roundNotice && (
          <div className="mx-6 mt-3 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold text-center">
            {roundNotice}
          </div>
        )}

        {/* Main Game Interface Body */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(88vh-80px)] space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 8 Cols: Canvas Arena & Dual Helm Consoles */}
            <div className="lg:col-span-8 flex flex-col space-y-4">
              {/* Deep Sea Hydrodynamic Canvas Arena */}
              <DeepSeaCanvas
                multiplier={multiplier}
                gameState={gameState}
                crashMultiplier={crashMultiplier}
                bettingCountdown={bettingCountdown}
              >
                {/* On-Screen Direct Cashout HUD during dive */}
                {isFlying && hasPlacedAnyBet && (
                  <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-col gap-2">
                    <div className="flex flex-col sm:flex-row items-stretch gap-3">
                      {/* Helm 1 Direct On-Screen Cashout */}
                      {bet1.status === 'placed' && (
                        <button
                          id="onscreen-cashout-helm-1"
                          onClick={() => void handleCashout(1)}
                          className="flex-1 py-3 sm:py-4 px-4 sm:px-5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-2xl shadow-[0_0_35px_rgba(245,158,11,0.65)] border-2 border-amber-200 transform active:scale-95 transition-all flex items-center justify-between gap-3 group animate-pulse cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-slate-950/25 flex items-center justify-center text-slate-950">
                              <TrendingUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="text-left">
                              <div className="text-[10px] font-black uppercase tracking-wider text-slate-950">
                                CASHOUT HELM 1
                              </div>
                              <div className="text-[11px] font-bold text-slate-900/80">
                                Stake: {CURRENCY_SYMBOLS[activeCurrency]}{bet1.betAmount.toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-base sm:text-xl font-black font-mono text-slate-950 tracking-tight leading-tight">
                              {CURRENCY_SYMBOLS[activeCurrency]}
                              {Math.min(100000, bet1.betAmount * multiplier).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <div className="text-[10px] font-black text-slate-900/90 font-mono">
                              @ {multiplier.toFixed(2)}x
                            </div>
                          </div>
                        </button>
                      )}

                      {/* Helm 2 Direct On-Screen Cashout */}
                      {bet2.status === 'placed' && (
                        <button
                          id="onscreen-cashout-helm-2"
                          onClick={() => void handleCashout(2)}
                          className="flex-1 py-3 sm:py-4 px-4 sm:px-5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-2xl shadow-[0_0_35px_rgba(234,179,8,0.65)] border-2 border-yellow-100 transform active:scale-95 transition-all flex items-center justify-between gap-3 group animate-pulse cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-slate-950/25 flex items-center justify-center text-slate-950">
                              <TrendingUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="text-left">
                              <div className="text-[10px] font-black uppercase tracking-wider text-slate-950">
                                CASHOUT HELM 2
                              </div>
                              <div className="text-[11px] font-bold text-slate-900/80">
                                Stake: {CURRENCY_SYMBOLS[activeCurrency]}{bet2.betAmount.toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-base sm:text-xl font-black font-mono text-slate-950 tracking-tight leading-tight">
                              {CURRENCY_SYMBOLS[activeCurrency]}
                              {Math.min(100000, bet2.betAmount * multiplier).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <div className="text-[10px] font-black text-slate-900/90 font-mono">
                              @ {multiplier.toFixed(2)}x
                            </div>
                          </div>
                        </button>
                      )}
                    </div>

                    {/* Dual Cashout Button when both helms are active */}
                    {bet1.status === 'placed' && bet2.status === 'placed' && (
                      <button
                        id="onscreen-cashout-all"
                        onClick={() => {
                          void handleCashout(1);
                          void handleCashout(2);
                        }}
                        className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black rounded-xl shadow-[0_0_25px_rgba(16,185,129,0.5)] border border-emerald-200 transform active:scale-95 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-slate-950" />
                        <span>
                          CASHOUT BOTH HELMS NOW ({CURRENCY_SYMBOLS[activeCurrency]}
                          {Math.min(100000, (bet1.betAmount + bet2.betAmount) * multiplier).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                        </span>
                      </button>
                    )}
                  </div>
                )}

                {/* Celebratory Banner when bets were secured in this round */}
                {isFlying && (bet1.status === 'cashed_out' || bet2.status === 'cashed_out') && !(bet1.status === 'placed' || bet2.status === 'placed') && (
                  <div className="absolute bottom-4 left-4 right-4 z-30 flex items-center justify-center">
                    <div className="px-6 py-3 bg-emerald-950/80 backdrop-blur-md border-2 border-emerald-500/50 rounded-2xl text-emerald-300 text-xs font-black flex items-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-pulse">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span>ALL CASHOUTS SECURED! JET ACCELERATING...</span>
                    </div>
                  </div>
                )}

                {/* Launch Button During Betting Phase */}
                {gameState === 'betting' && (
                  <div className="absolute bottom-4 left-4 right-4 z-30 flex items-center justify-center">
                    <button
                      id="onscreen-start-dive"
                      disabled={isLaunching}
                      onClick={() => void launchDiveNow()}
                      className="w-full sm:w-auto min-w-[280px] py-4 px-8 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-60 text-white font-black rounded-2xl shadow-[0_10px_35px_rgba(6,182,212,0.55)] border border-cyan-300 transform active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-sm animate-pulse cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-current text-white" />
                      <span>
                        {isLaunching
                          ? 'LAUNCHING DIVE...'
                          : currentTotalStake > 0
                            ? `LAUNCH DIVE NOW • ${CURRENCY_SYMBOLS[activeCurrency]}${currentTotalStake.toLocaleString()} STAKE`
                            : 'LAUNCH DIVE NOW • NO STAKE (SPECTATOR)'}
                      </span>
                    </button>
                  </div>
                )}
              </DeepSeaCanvas>

              {/* Efado-Style Dual Betting Consoles (Console 1 & Console 2) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <BettingConsole
                  consoleId={1}
                  bet={bet1}
                  onUpdateBet={updateBet1}
                  gameState={gameState === 'betting' ? 'idle' : gameState}
                  currentMultiplier={multiplier}
                  onPlaceBet={handlePlaceBet}
                  onCashout={(cid) => void handleCashout(cid)}
                  onStartDive={() => void launchDiveNow()}
                  hasPlacedAnyBet={hasPlacedAnyBet}
                  currencySymbol={CURRENCY_SYMBOLS[activeCurrency]}
                  userBalance={currentBalance}
                  isAutoBetActive={autoBetConsole1}
                  onToggleAutoBet={() => setAutoBetConsole1(!autoBetConsole1)}
                  isLaunching={isLaunching}
                />

                <BettingConsole
                  consoleId={2}
                  bet={bet2}
                  onUpdateBet={updateBet2}
                  gameState={gameState === 'betting' ? 'idle' : gameState}
                  currentMultiplier={multiplier}
                  onPlaceBet={handlePlaceBet}
                  onCashout={(cid) => void handleCashout(cid)}
                  onStartDive={() => void launchDiveNow()}
                  hasPlacedAnyBet={hasPlacedAnyBet}
                  currencySymbol={CURRENCY_SYMBOLS[activeCurrency]}
                  userBalance={currentBalance}
                  isAutoBetActive={autoBetConsole2}
                  onToggleAutoBet={() => setAutoBetConsole2(!autoBetConsole2)}
                  isLaunching={isLaunching}
                />
              </div>
            </div>

            {/* Right 4 Cols: Real-Time Multiplayer Fleet & Radio Comms */}
            <div className="lg:col-span-4">
              <MultiplayerPanel
                pilots={pilots}
                currencySymbol={CURRENCY_SYMBOLS[activeCurrency]}
                userCallsign={user.displayName || 'Pilot'}
              />
            </div>
          </div>
        </div>

        {/* MODALS */}
        {showCashier && (
          <CashierModal
            onClose={() => setShowCashier(false)}
            activeCurrency={activeCurrency}
            onSelectCurrency={setActiveCurrency}
            realBalance={realBalance}
            practiceBalance={practiceBalance}
            isPracticeMode={isPracticeMode}
            onTogglePracticeMode={setIsPracticeMode}
            onDeposit={(amount) => {
              if (isPracticeMode) {
                setPracticeBalance((prev) => prev + amount);
              } else if (onOpenWallet) {
                onOpenWallet('deposit');
              }
            }}
            onWithdraw={(amount) => {
              if (isPracticeMode) {
                setPracticeBalance((prev) => Math.max(0, prev - amount));
              } else if (onOpenWallet) {
                onOpenWallet('withdraw');
              }
            }}
            onResetPracticeBalance={() => setPracticeBalance(1000)}
            onOpenProfileWallet={onOpenWallet}
            depositBalance={user.depositWallet || 0}
            winBalance={user.playerWallet || 0}
          />
        )}

        {showFairness && (
          <ProvablyFairModal
            onClose={() => setShowFairness(false)}
            selectedRound={selectedRound}
            currentServerSeed={currentServerSeedHash}
            currentClientSeed={currentClientSeed}
            currentNonce={currentNonce}
          />
        )}

        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </div>
    </div>
  );
};
