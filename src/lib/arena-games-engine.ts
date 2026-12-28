import crypto from 'crypto';
import {
  authedColWhereEq,
  authedDocCreate,
  authedDocGet,
  authedDocPatch,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount
} from './server-firestore.js';
import {
  applyServerGameLedgerDelta,
  GameLedgerId,
  roundNgn,
  VerifiedGameCaller
} from './game-auth.js';
import {
  getQuizQuestionById,
  getQuizStage,
  QUIZ_QUESTIONS,
  QUIZ_STAGES,
  stripQuizQuestionAnswer,
  SUBJECTS as QUIZ_SUBJECTS,
  type PublicQuizQuestion,
  type ServerQuizQuestion
} from './quiz-question-bank.js';
import { getDsjAdminStatsToday, getLagosDateKey } from './dsj-engine.js';

// ============================================================================
// SHARED CONSTANTS & HELPERS
// ============================================================================

export const ALL_GAME_IDS: GameLedgerId[] = [
  'deepSeaJet',
  'spinGame',
  'moneyCard',
  'tradingGame',
  'equilibrium',
  'moneyQuiz'
];

export const GAME_LABELS: Record<GameLedgerId, string> = {
  deepSeaJet: 'Deep Sea Jet',
  spinGame: 'Lucky Spin Wheel',
  moneyCard: 'EFADO Money Card',
  tradingGame: 'Digital Money Trading',
  equilibrium: 'EFADO Equilibrium',
  moneyQuiz: 'EFADO Money Quiz'
};

// Lucky Spin Wheel exact config (matches LuckySpinWheel.tsx)
const SPIN_BASE_MULTIPLIER_LABELS = [12, 8, 5, 15, 20, 2, 10, 18];
export const SPIN_STAGES = [
  { name: 'STARTER STAGE', stake: 56, target: 112 },
  ...Array.from({ length: 12 }, (_, i) => ({
    name: `STAGE ${i + 1}`,
    stake: 56 * Math.pow(2, i + 1),
    target: 112 * Math.pow(2, i + 1)
  }))
];
export const SPIN_ELITE_TIERS = [
  { name: 'BRONZE', multiplier: 2, winIndices: [0, 1, 2, 4, 6] },
  { name: 'SILVER', multiplier: 3, winIndices: [0, 2, 4, 6] },
  { name: 'GOLD', multiplier: 5, winIndices: [0, 3, 5] },
  { name: 'DIAMOND', multiplier: 10, winIndices: [0, 4] },
  { name: 'LORD', multiplier: 25, winIndices: [0] },
  { name: 'MASTER', multiplier: 50, winIndices: [0, 4] }
];
export const SPIN_MIN_ELITE_STAKE = 1;
export const SPIN_MAX_ELITE_STAKE = 500000;
export const SPIN_MAX_PAYOUT_CAP = 25000000;

// Money Card exact config (matches EfadoMoneyCard.tsx)
const CARD_STARTER_BASE_VALUES = [4, 6, 8, 10, 12];
export const CARD_MAX_STAGE = 10;

// Digital Money Trading exact config (matches DigitalMoneyTrading.tsx)
export const TRADING_MIN_STAKE = 10;
export const TRADING_MAX_STAKE = 500000;
export const TRADING_PAYOUT_MULTIPLIER = 1.85;
export const TRADING_DEFAULT_EXPIRY_SEC = 60;
export const TRADING_BASE_PRICE = 24500.5;

// Equilibrium exact config (matches EfadoEquilibrium.tsx)
export const EQ_BASE_STAKE = 100;
export const EQ_BASE_BIG_WIN = 300;
export const EQ_BASE_SMALL_WIN = 50;
export const EQ_MAX_STAGE = 20;
export const EQ_DURATION_SECONDS = 30;

// Quiz exact config (matches EfadoMoneyQuiz.tsx)
export const QUIZ_QUESTION_COUNT = 6;
export const QUIZ_TOTAL_TIME_SECONDS = 60;
export const QUIZ_PER_QUESTION_SECONDS = 10;

const GAME_CONFIG_DOC = 'game_config/status';

function sha256(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex');
}

function makeSeedPair(clientSeedRaw: unknown, fallbackUid: string, nonceRaw: unknown) {
  const serverSeed = crypto.randomBytes(32).toString('hex');
  const serverSeedHash = sha256(serverSeed);
  const clientSeed = (
    typeof clientSeedRaw === 'string' && clientSeedRaw.trim()
      ? clientSeedRaw.trim()
      : `efado_${fallbackUid.slice(0, 8)}`
  )
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64) || `efado_${fallbackUid.slice(0, 8)}`;
  const n = Number(nonceRaw);
  const nonce = Number.isFinite(n) && n > 0 ? Math.floor(n) : crypto.randomInt(1, 1000000000);
  return { serverSeed, serverSeedHash, clientSeed, nonce };
}

/**
 * CSPRNG deterministic stream from HMAC-SHA256(serverSeed, `${clientSeed}:${nonce}:${counter}`).
 * Returns a uniform float in [0, 1).
 */
export function hmacRandomFloat(serverSeed: string, clientSeed: string, nonce: number, counter = 0): number {
  const digest = crypto
    .createHmac('sha256', serverSeed)
    .update(`${clientSeed}:${nonce}:${counter}`)
    .digest('hex');
  const int52 = parseInt(digest.slice(0, 13), 16);
  return Math.min(0.999999999999, Math.max(0, int52 / Math.pow(2, 52)));
}

export function hmacRandomInt(serverSeed: string, clientSeed: string, nonce: number, maxExclusive: number, counter = 0): number {
  const f = hmacRandomFloat(serverSeed, clientSeed, nonce, counter);
  return Math.min(maxExclusive - 1, Math.floor(f * maxExclusive));
}

function csprngGauss(serverSeed: string, clientSeed: string, nonce: number, stepIdx: number): number {
  let u = hmacRandomFloat(serverSeed, clientSeed, nonce, stepIdx * 2);
  const v = hmacRandomFloat(serverSeed, clientSeed, nonce, stepIdx * 2 + 1);
  if (u <= 1e-12) u = 1e-12;
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function fisherYatesSeeded<T>(items: T[], serverSeed: string, clientSeed: string, nonce: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = hmacRandomInt(serverSeed, clientSeed, nonce, i + 1, i);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function isContentionError(err: any): boolean {
  const msg = String(err?.message || err || '');
  return (
    msg.includes('409') ||
    msg.includes('412') ||
    msg.includes('FAILED_PRECONDITION') ||
    msg.includes('ABORTED')
  );
}

function validateStrictPositiveStake(raw: unknown, min: number, max: number, label = 'Stake'): number {
  if (raw === null || raw === undefined || raw === '') {
    throw new Error(`${label} is required.`);
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || Number.isNaN(num) || num <= 0) {
    throw new Error(`${label} must be a positive number.`);
  }
  const rounded = roundNgn(num);
  if (rounded < min || rounded > max) {
    throw new Error(`${label} must be between ₦${min.toLocaleString()} and ₦${max.toLocaleString()}.`);
  }
  return rounded;
}

function sanitizeId(raw: unknown, prefix = ''): string {
  const s = String(raw || '').trim();
  if (!s || !/^[a-zA-Z0-9_-]{4,128}$/.test(s)) {
    throw new Error('Invalid sessionId.');
  }
  if (prefix && !s.startsWith(prefix)) {
    throw new Error('Invalid sessionId for this game.');
  }
  return s;
}

// ============================================================================
// PER-GAME PAUSE / STATUS CONFIG
// ============================================================================

export interface GamePauseStatus {
  pausedGames: Record<GameLedgerId, boolean>;
  updatedAtIso?: string;
  updatedBy?: string;
}

const DEFAULT_PAUSE_MAP: Record<GameLedgerId, boolean> = {
  deepSeaJet: false,
  spinGame: false,
  moneyCard: false,
  tradingGame: false,
  equilibrium: false,
  moneyQuiz: false
};

export async function getGamesPauseStatus(): Promise<GamePauseStatus> {
  try {
    const db = getServerDb();
    const snap = await db.doc(GAME_CONFIG_DOC).get();
    if (!snap?.exists) {
      return { pausedGames: { ...DEFAULT_PAUSE_MAP } };
    }
    const data = snap.data() || {};
    const raw = data.pausedGames && typeof data.pausedGames === 'object' ? data.pausedGames : {};
    const pausedGames: Record<GameLedgerId, boolean> = { ...DEFAULT_PAUSE_MAP };
    for (const gid of ALL_GAME_IDS) {
      pausedGames[gid] = Boolean(raw[gid]);
    }
    return {
      pausedGames,
      updatedAtIso: data.updatedAtIso ? String(data.updatedAtIso) : undefined,
      updatedBy: data.updatedBy ? String(data.updatedBy) : undefined
    };
  } catch {
    return { pausedGames: { ...DEFAULT_PAUSE_MAP } };
  }
}

export async function assertGameNotPaused(gameId: GameLedgerId): Promise<void> {
  const status = await getGamesPauseStatus();
  if (status.pausedGames[gameId]) {
    throw new Error(`GAME_PAUSED:${GAME_LABELS[gameId]} is temporarily paused by admin. Please try another game.`);
  }
}

export async function setGamePaused(
  gameId: GameLedgerId,
  paused: boolean,
  adminEmail: string
): Promise<GamePauseStatus> {
  if (!ALL_GAME_IDS.includes(gameId)) {
    throw new Error('Invalid gameId.');
  }
  const current = await getGamesPauseStatus();
  const nextMap: Record<GameLedgerId, boolean> = {
    ...current.pausedGames,
    [gameId]: Boolean(paused)
  };
  const updatedAtIso = new Date().toISOString();
  const db = getServerDb();
  await db.doc(GAME_CONFIG_DOC).set(
    {
      pausedGames: nextMap,
      updatedAtIso,
      updatedBy: adminEmail
    },
    { merge: true }
  );
  return { pausedGames: nextMap, updatedAtIso, updatedBy: adminEmail };
}

// ============================================================================
// ATOMIC WALLET DEBIT & IDEMPOTENT CREDIT HELPERS
// ============================================================================

interface DebitResult {
  newDepositBalance: number;
  newPlayerBalance: number;
  deductedDeposit: number;
  deductedPlayer: number;
}

async function atomicStartSessionWithDebit(
  caller: VerifiedGameCaller,
  sessionId: string,
  gameId: GameLedgerId,
  stake: number,
  purpose: string,
  sessionDoc: Record<string, any>
): Promise<DebitResult> {
  const historyId = `game_${gameId}_${sessionId}_bet`;
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  if (hasAdminServiceAccount()) {
    const db = getServerDb();
    const serverTs = getServerTimestamp();
    let result: DebitResult = {
      newDepositBalance: 0,
      newPlayerBalance: 0,
      deductedDeposit: 0,
      deductedPlayer: 0
    };

    await db.runTransaction(async (tx: any) => {
      const sessionRef = db.doc(`game_sessions/${sessionId}`);
      const userRef = db.doc(`users/${caller.canonicalUid}`);
      const pocketRef = db.doc(`wallets/${caller.canonicalUid}/NGN/depositWallet`);
      const betTxRef = db.doc(`transactions/${historyId}`);
      const adminRef = db.doc('adminStats/global');

      const [existingSession, userSnap, pocketSnap, adminSnap] = await Promise.all([
        tx.get(sessionRef),
        tx.get(userRef),
        tx.get(pocketRef),
        tx.get(adminRef)
      ]);

      if (existingSession?.exists) {
        throw new Error('Session already exists.');
      }

      const userData = userSnap?.exists ? userSnap.data() || {} : {};
      const curPocket = pocketSnap?.exists
        ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
        : Number(userData.depositWallet || 0) || 0;
      const curPlayer = Number(userData.playerWallet || 0) || 0;

      if (roundNgn(curPocket + curPlayer) < stake) {
        throw new Error('INSUFFICIENT FUNDS in NGN Wallet');
      }

      const deductDeposit = roundNgn(Math.min(curPocket, stake));
      const deductPlayer = roundNgn(stake - deductDeposit);
      const newDepositBalance = roundNgn(curPocket - deductDeposit);
      const newPlayerBalance = roundNgn(curPlayer - deductPlayer);

      tx.set(
        pocketRef,
        {
          balance: newDepositBalance,
          depositWallet: newDepositBalance,
          currency: 'NGN',
          userId: caller.canonicalUid,
          updatedAt: serverTs
        },
        { merge: true }
      );

      tx.set(
        userRef,
        {
          depositWallet: newDepositBalance,
          playerWallet: newPlayerBalance,
          updatedAt: serverTs
        },
        { merge: true }
      );

      tx.set(sessionRef, {
        ...sessionDoc,
        sessionId,
        historyId: `game_${gameId}_${sessionId}`,
        gameId,
        userId: caller.canonicalUid,
        authUid: caller.authUid,
        stake,
        deductedDeposit: deductDeposit,
        deductedPlayer: deductPlayer,
        payoutCredited: false,
        payoutAmount: 0,
        createdAtIso: nowIso,
        createdAt: serverTs,
        updatedAt: serverTs
      });

      const betTx = {
        id: historyId,
        historyId,
        userId: caller.canonicalUid,
        type: 'game_bet',
        amount: stake,
        currency: 'NGN',
        status: 'completed',
        hub: 'GAME_ARENA',
        gameId,
        sessionId,
        reference: historyId,
        purpose,
        createdAtIso: nowIso,
        timestamp: serverTs
      };
      tx.set(betTxRef, betTx, { merge: true });
      tx.set(db.doc(`wallets/${caller.canonicalUid}/transactions/${historyId}`), betTx, { merge: true });

      const cur = adminSnap?.exists ? adminSnap.data() || {} : {};
      const curGw = cur.gameWallets || {};
      tx.set(
        adminRef,
        {
          adminWallet: roundNgn(Number(cur.adminWallet || 0) + stake),
          totalHouseGain: roundNgn(Number(cur.totalHouseGain || 0) + stake),
          totalPlayers: Number(cur.totalPlayers || 0),
          pendingPayouts: Number(cur.pendingPayouts || 0),
          gameWallets: {
            spinGame: roundNgn(Number(curGw.spinGame || 0)),
            moneyCard: roundNgn(Number(curGw.moneyCard || 0)),
            tradingGame: roundNgn(Number(curGw.tradingGame || 0)),
            equilibrium: roundNgn(Number(curGw.equilibrium || 0)),
            deepSeaJet: roundNgn(Number(curGw.deepSeaJet || 0)),
            moneyQuiz: roundNgn(Number(curGw.moneyQuiz || 0)),
            [gameId]: roundNgn(Number(curGw[gameId] || 0) + stake)
          },
          lastUpdated: serverTs
        },
        { merge: true }
      );

      result = { newDepositBalance, newPlayerBalance, deductedDeposit: deductDeposit, deductedPlayer: deductPlayer };
    });

    return result;
  }

  // Authenticated REST optimistic lock path (AI Studio preview without service account)
  for (let attempt = 0; attempt < 4; attempt++) {
    const [userSnap, pocketSnap] = await Promise.all([
      authedDocGet(`users/${caller.canonicalUid}`, caller.idToken),
      authedDocGet(`wallets/${caller.canonicalUid}/NGN/depositWallet`, caller.idToken)
    ]);

    const userData = userSnap?.exists ? userSnap.data() || {} : {};
    const curPocket = pocketSnap?.exists
      ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
      : Number(userData.depositWallet || 0) || 0;
    const curPlayer = Number(userData.playerWallet || 0) || 0;

    if (roundNgn(curPocket + curPlayer) < stake) {
      throw new Error('INSUFFICIENT FUNDS in NGN Wallet');
    }

    const deductDeposit = roundNgn(Math.min(curPocket, stake));
    const deductPlayer = roundNgn(stake - deductDeposit);
    const newDepositBalance = roundNgn(curPocket - deductDeposit);
    const newPlayerBalance = roundNgn(curPlayer - deductPlayer);

    try {
      await authedDocPatch(
        `users/${caller.canonicalUid}`,
        { depositWallet: newDepositBalance, playerWallet: newPlayerBalance, updatedAt: nowDate },
        caller.idToken,
        userSnap.exists ? userSnap.updateTime : undefined
      );
    } catch (err: any) {
      if (isContentionError(err) && attempt < 3) {
        await new Promise((r) => setTimeout(r, 25 + attempt * 20));
        continue;
      }
      throw err;
    }

    try {
      await Promise.all([
        authedDocPatch(
          `wallets/${caller.canonicalUid}/NGN/depositWallet`,
          {
            balance: newDepositBalance,
            depositWallet: newDepositBalance,
            currency: 'NGN',
            userId: caller.canonicalUid,
            updatedAt: nowDate
          },
          caller.idToken
        ),
        authedDocCreate(
          `game_sessions/${sessionId}`,
          {
            ...sessionDoc,
            sessionId,
            historyId: `game_${gameId}_${sessionId}`,
            gameId,
            userId: caller.canonicalUid,
            authUid: caller.authUid,
            stake,
            deductedDeposit: deductDeposit,
            deductedPlayer: deductPlayer,
            payoutCredited: false,
            payoutAmount: 0,
            createdAtIso: nowIso,
            createdAt: nowDate,
            updatedAt: nowDate
          },
          caller.idToken
        )
      ]);
    } catch (createErr) {
      // Best-effort single refund on confirmed session creation failure
      await authedDocPatch(
        `users/${caller.canonicalUid}`,
        { depositWallet: curPocket, playerWallet: curPlayer, updatedAt: new Date() },
        caller.idToken
      ).catch(() => {});
      throw createErr;
    }

    const betTx = {
      id: historyId,
      historyId,
      userId: caller.canonicalUid,
      type: 'game_bet',
      amount: stake,
      currency: 'NGN',
      status: 'completed',
      hub: 'GAME_ARENA',
      gameId,
      sessionId,
      reference: historyId,
      purpose,
      createdAtIso: nowIso,
      timestamp: nowDate
    };
    await Promise.allSettled([
      authedDocCreate(`transactions/${historyId}`, betTx, caller.idToken),
      authedDocCreate(`wallets/${caller.canonicalUid}/transactions/${historyId}`, betTx, caller.idToken)
    ]);

    void applyServerGameLedgerDelta(gameId, stake, 0);
    return { newDepositBalance, newPlayerBalance, deductedDeposit: deductDeposit, deductedPlayer: deductPlayer };
  }

  throw new Error('Could not acquire wallet lock for game start. Please try again.');
}

async function atomicSettleAndCreditPayout(
  caller: VerifiedGameCaller,
  sessionId: string,
  gameId: GameLedgerId,
  mutate: (session: Record<string, any>, nowMs: number) => {
    payout: number;
    purpose: string;
    patch: Record<string, any>;
    alreadySettled?: boolean;
  }
): Promise<{
  session: Record<string, any>;
  payout: number;
  alreadySettled: boolean;
  newPlayerWallet?: number;
}> {
  const historyId = `game_${gameId}_${sessionId}`;
  const nowMs = Date.now();
  const nowDate = new Date(nowMs);
  const nowIso = nowDate.toISOString();

  if (hasAdminServiceAccount()) {
    const db = getServerDb();
    const serverTs = getServerTimestamp();
    let out: { session: Record<string, any>; payout: number; alreadySettled: boolean; newPlayerWallet?: number } | null = null;

    await db.runTransaction(async (tx: any) => {
      const sessionRef = db.doc(`game_sessions/${sessionId}`);
      const snap = await tx.get(sessionRef);
      if (!snap?.exists) throw new Error('Game session not found.');
      const session = snap.data() || {};
      if (session.gameId !== gameId || session.userId !== caller.canonicalUid) {
        throw new Error('Unauthorized access to this game session.');
      }

      if (session.payoutCredited === true) {
        out = { session, payout: roundNgn(Number(session.payoutAmount || 0)), alreadySettled: true };
        return;
      }

      const plan = mutate(session, nowMs);
      if (plan.alreadySettled) {
        out = { session, payout: roundNgn(Number(session.payoutAmount || 0)), alreadySettled: true };
        return;
      }

      const payout = roundNgn(Math.max(0, plan.payout));
      let newPlayerWallet: number | undefined;

      if (payout > 0) {
        const userRef = db.doc(`users/${caller.canonicalUid}`);
        const winTxRef = db.doc(`transactions/${historyId}`);
        const adminRef = db.doc('adminStats/global');
        const [userSnap, existingWinTx, adminSnap] = await Promise.all([
          tx.get(userRef),
          tx.get(winTxRef),
          tx.get(adminRef)
        ]);

        if (!existingWinTx?.exists) {
          const userData = userSnap?.exists ? userSnap.data() || {} : {};
          const curPlayer = Number(userData.playerWallet || 0) || 0;
          newPlayerWallet = roundNgn(curPlayer + payout);

          tx.set(
            userRef,
            { playerWallet: newPlayerWallet, updatedAt: serverTs },
            { merge: true }
          );

          const winTx = {
            id: historyId,
            historyId,
            userId: caller.canonicalUid,
            type: 'game_win',
            amount: payout,
            currency: 'NGN',
            status: 'completed',
            hub: 'GAME_ARENA',
            gameId,
            sessionId,
            reference: historyId,
            purpose: plan.purpose,
            createdAtIso: nowIso,
            timestamp: serverTs
          };
          tx.set(winTxRef, winTx, { merge: true });
          tx.set(db.doc(`wallets/${caller.canonicalUid}/transactions/${historyId}`), winTx, { merge: true });

          const cur = adminSnap?.exists ? adminSnap.data() || {} : {};
          const curGw = cur.gameWallets || {};
          tx.set(
            adminRef,
            {
              adminWallet: roundNgn(Number(cur.adminWallet || 0) - payout),
              totalHouseGain: roundNgn(Number(cur.totalHouseGain || 0) - payout),
              totalPlayers: Number(cur.totalPlayers || 0),
              pendingPayouts: Number(cur.pendingPayouts || 0),
              gameWallets: {
                spinGame: roundNgn(Number(curGw.spinGame || 0)),
                moneyCard: roundNgn(Number(curGw.moneyCard || 0)),
                tradingGame: roundNgn(Number(curGw.tradingGame || 0)),
                equilibrium: roundNgn(Number(curGw.equilibrium || 0)),
                deepSeaJet: roundNgn(Number(curGw.deepSeaJet || 0)),
                moneyQuiz: roundNgn(Number(curGw.moneyQuiz || 0)),
                [gameId]: roundNgn(Number(curGw[gameId] || 0) - payout)
              },
              lastUpdated: serverTs
            },
            { merge: true }
          );
        }
      }

      const finalPatch = {
        ...plan.patch,
        payoutCredited: true,
        payoutAmount: payout,
        settledAtIso: nowIso,
        settledAtMs: nowMs,
        updatedAt: serverTs
      };
      tx.set(sessionRef, finalPatch, { merge: true });

      out = {
        session: { ...session, ...finalPatch },
        payout,
        alreadySettled: false,
        newPlayerWallet
      };
    });

    if (!out) throw new Error('Failed to settle game session.');
    return out;
  }

  // Authenticated REST optimistic lock path (AI Studio preview without service account)
  for (let attempt = 0; attempt < 4; attempt++) {
    const snap = await authedDocGet(`game_sessions/${sessionId}`, caller.idToken);
    if (!snap?.exists) throw new Error('Game session not found.');
    const session = snap.data() || {};
    if (session.gameId !== gameId || session.userId !== caller.canonicalUid) {
      throw new Error('Unauthorized access to this game session.');
    }

    if (session.payoutCredited === true) {
      return {
        session,
        payout: roundNgn(Number(session.payoutAmount || 0)),
        alreadySettled: true
      };
    }

    const plan = mutate(session, nowMs);
    if (plan.alreadySettled) {
      return {
        session,
        payout: roundNgn(Number(session.payoutAmount || 0)),
        alreadySettled: true
      };
    }

    const payout = roundNgn(Math.max(0, plan.payout));
    const finalPatch = {
      ...plan.patch,
      payoutCredited: true,
      payoutAmount: payout,
      settledAtIso: nowIso,
      settledAtMs: nowMs,
      updatedAt: nowDate
    };

    try {
      await authedDocPatch(`game_sessions/${sessionId}`, finalPatch, caller.idToken, snap.updateTime);
    } catch (patchErr: any) {
      if (isContentionError(patchErr) && attempt < 3) {
        await new Promise((r) => setTimeout(r, 25 + attempt * 20));
        continue;
      }
      throw patchErr;
    }

    let newPlayerWallet: number | undefined;
    if (payout > 0) {
      const winTx = {
        id: historyId,
        historyId,
        userId: caller.canonicalUid,
        type: 'game_win',
        amount: payout,
        currency: 'NGN',
        status: 'completed',
        hub: 'GAME_ARENA',
        gameId,
        sessionId,
        reference: historyId,
        purpose: plan.purpose,
        createdAtIso: nowIso,
        timestamp: nowDate
      };

      // Idempotent guard: create win tx first so replays cannot double-credit
      let firstTimeCredit = true;
      try {
        await authedDocCreate(`transactions/${historyId}`, winTx, caller.idToken);
      } catch (e: any) {
        if (String(e?.message || '').includes('ALREADY_EXISTS')) {
          firstTimeCredit = false;
        }
      }

      if (firstTimeCredit) {
        await authedDocCreate(`wallets/${caller.canonicalUid}/transactions/${historyId}`, winTx, caller.idToken).catch(() => {});
        for (let uAttempt = 0; uAttempt < 4; uAttempt++) {
          const userSnap = await authedDocGet(`users/${caller.canonicalUid}`, caller.idToken);
          const userData = userSnap?.exists ? userSnap.data() || {} : {};
          const curPlayer = Number(userData.playerWallet || 0) || 0;
          newPlayerWallet = roundNgn(curPlayer + payout);
          try {
            await authedDocPatch(
              `users/${caller.canonicalUid}`,
              { playerWallet: newPlayerWallet, updatedAt: nowDate },
              caller.idToken,
              userSnap.exists ? userSnap.updateTime : undefined
            );
            break;
          } catch (uErr: any) {
            if (isContentionError(uErr) && uAttempt < 3) {
              await new Promise((r) => setTimeout(r, 25 + uAttempt * 20));
              continue;
            }
            throw uErr;
          }
        }
        void applyServerGameLedgerDelta(gameId, 0, payout);
      }
    }

    return {
      session: { ...session, ...finalPatch },
      payout,
      alreadySettled: false,
      newPlayerWallet
    };
  }

  throw new Error('Failed to settle game session.');
}

async function getUserGameHistory(
  caller: VerifiedGameCaller,
  gameId: GameLedgerId,
  limitCount = 20
): Promise<Array<Record<string, any>>> {
  const safeLimit = Math.min(50, Math.max(1, Math.floor(Number(limitCount) || 20)));
  const rows = await authedColWhereEq(
    'game_sessions',
    [
      { field: 'userId', value: caller.canonicalUid },
      { field: 'gameId', value: gameId }
    ],
    caller.idToken,
    safeLimit
  );

  const items = rows
    .map((r) => r.data() || {})
    .filter((d) => d.status === 'completed' || d.status === 'revealed' || d.status === 'settled' || d.payoutCredited === true)
    .map((d) => ({
      sessionId: d.sessionId,
      gameId: d.gameId,
      stake: Number(d.stake || 0),
      payout: Number(d.payoutAmount || 0),
      status: d.status,
      createdAtIso: d.createdAtIso,
      settledAtIso: d.settledAtIso,
      serverSeedHash: d.serverSeedHash || undefined,
      serverSeed: d.payoutCredited ? d.serverSeed || undefined : undefined,
      clientSeed: d.clientSeed || undefined,
      nonce: d.nonce || undefined,
      outcomeSummary: d.outcomeSummary || undefined
    }));

  items.sort((a, b) => String(b.createdAtIso || '').localeCompare(String(a.createdAtIso || '')));
  return items.slice(0, safeLimit);
}

// ============================================================================
// 1. LUCKY SPIN WHEEL (spinGame)
// ============================================================================

export async function startSpinSession(caller: VerifiedGameCaller, body: any) {
  await assertGameNotPaused('spinGame');

  const mode = body?.gameMode === 'elite' ? 'elite' : 'standard';
  let stake = 0;
  let segmentLabels: string[] = [];
  let stageIdx = 0;
  let eliteTierIdx = 0;
  let targetLabel = '';

  if (mode === 'standard') {
    stageIdx = Math.floor(Number(body?.stageIdx ?? 0));
    if (!Number.isFinite(stageIdx) || stageIdx < 0 || stageIdx >= SPIN_STAGES.length) {
      throw new Error('Invalid spin stage.');
    }
    const stage = SPIN_STAGES[stageIdx];
    stake = stage.stake;
    const mult = Math.pow(2, stageIdx);
    targetLabel = String(stage.target);
    segmentLabels = SPIN_BASE_MULTIPLIER_LABELS.map((base, i) =>
      i === 0 ? String(stage.target) : String(base * mult)
    );
  } else {
    eliteTierIdx = Math.floor(Number(body?.eliteTierIdx ?? 0));
    if (!Number.isFinite(eliteTierIdx) || eliteTierIdx < 0 || eliteTierIdx >= SPIN_ELITE_TIERS.length) {
      throw new Error('Invalid elite tier.');
    }
    const tier = SPIN_ELITE_TIERS[eliteTierIdx];
    stake = validateStrictPositiveStake(body?.customStake ?? body?.stake, SPIN_MIN_ELITE_STAKE, SPIN_MAX_ELITE_STAKE, 'Spin stake');
    targetLabel = String(roundNgn(stake * tier.multiplier));
    segmentLabels = Array.from({ length: 8 }, (_, i) =>
      tier.winIndices.includes(i) ? targetLabel : '0'
    );
  }

  const { serverSeed, serverSeedHash, clientSeed, nonce } = makeSeedPair(body?.clientSeed, caller.canonicalUid, body?.nonce);
  const winningIndex = hmacRandomInt(serverSeed, clientSeed, nonce, 8, 0);
  const rawWin = Number(segmentLabels[winningIndex] || 0);
  const winAmount = roundNgn(Math.min(SPIN_MAX_PAYOUT_CAP, Math.max(0, rawWin)));
  const isTargetWin = mode === 'standard' ? segmentLabels[winningIndex] === targetLabel : winAmount > 0;

  // Pick a random visual landing angle strictly inside the server-chosen segment
  const segAngle = 360 / 8; // 45 deg
  const innerOffset = 6 + hmacRandomInt(serverSeed, clientSeed, nonce, 33, 1); // 6..38 deg inside slice
  const wheelAngleForIndex = (360 - (winningIndex * segAngle + innerOffset)) % 360;
  const totalDegrees = 1800 + Math.round(wheelAngleForIndex);

  const sessionId = `spin_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
  const debit = await atomicStartSessionWithDebit(
    caller,
    sessionId,
    'spinGame',
    stake,
    `Lucky Spin Wheel (${mode === 'standard' ? SPIN_STAGES[stageIdx].name : SPIN_ELITE_TIERS[eliteTierIdx].name})`,
    {
      status: 'spun',
      mode,
      stageIdx,
      eliteTierIdx,
      targetLabel,
      segmentLabels,
      winningIndex,
      winningLabel: String(winAmount),
      winAmount,
      isTargetWin,
      totalDegrees,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce,
      outcomeSummary: `${winAmount > 0 ? 'Won' : '0'} ₦${winAmount.toLocaleString()}`
    }
  );

  // Do NOT leak serverSeed or winAmount before /reveal completes
  return {
    success: true,
    sessionId,
    gameId: 'spinGame' as const,
    mode,
    stageIdx,
    eliteTierIdx,
    stake,
    serverSeedHash,
    clientSeed,
    nonce,
    totalDegrees,
    spinDurationMs: 5000,
    status: 'spun' as const,
    newDepositBalance: debit.newDepositBalance,
    newPlayerBalance: debit.newPlayerBalance
  };
}

export async function revealSpinSession(caller: VerifiedGameCaller, body: any) {
  const sessionId = sanitizeId(body?.sessionId, 'spin_');

  const settled = await atomicSettleAndCreditPayout(caller, sessionId, 'spinGame', (session) => ({
    payout: Number(session.winAmount || 0),
    purpose: `Lucky Spin Wheel Payout (₦${roundNgn(Number(session.winAmount || 0)).toLocaleString()})`,
    patch: { status: 'revealed' }
  }));

  const s = settled.session;
  return {
    success: true,
    alreadySettled: settled.alreadySettled,
    sessionId,
    winningIndex: Number(s.winningIndex || 0),
    winningLabel: String(s.winningLabel || '0'),
    winAmount: settled.payout,
    multiplier: s.stake > 0 ? roundNgn(settled.payout / s.stake) : 0,
    isTargetWin: Boolean(s.isTargetWin),
    serverSeed: String(s.serverSeed || ''),
    serverSeedHash: String(s.serverSeedHash || ''),
    clientSeed: String(s.clientSeed || ''),
    nonce: Number(s.nonce || 0),
    ...(settled.newPlayerWallet !== undefined ? { newPlayerWallet: settled.newPlayerWallet } : {})
  };
}

export async function getSpinHistory(caller: VerifiedGameCaller, limitCount = 20) {
  return getUserGameHistory(caller, 'spinGame', limitCount);
}

// ============================================================================
// 2. EFADO MONEY CARD (moneyCard)
// ============================================================================

export async function startMoneyCardSession(caller: VerifiedGameCaller, body: any) {
  await assertGameNotPaused('moneyCard');

  const stageIdx = Math.floor(Number(body?.stageIdx ?? 0));
  if (!Number.isFinite(stageIdx) || stageIdx < 0 || stageIdx > CARD_MAX_STAGE) {
    throw new Error('Invalid Money Card stage.');
  }

  const mult = Math.pow(2, stageIdx);
  const baseValues = CARD_STARTER_BASE_VALUES.map((v) => v * mult);
  const totalSum = baseValues.reduce((a, b) => a + b, 0);
  const stake = roundNgn(totalSum / 2 + totalSum * 0.1);
  const bigWinValue = totalSum;
  const allValues = [...baseValues, bigWinValue];

  const { serverSeed, serverSeedHash, clientSeed, nonce } = makeSeedPair(body?.clientSeed, caller.canonicalUid, body?.nonce);
  const shuffledValues = fisherYatesSeeded(allValues, serverSeed, clientSeed, nonce);

  const sessionId = `card_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
  const debit = await atomicStartSessionWithDebit(
    caller,
    sessionId,
    'moneyCard',
    stake,
    `EFADO Money Card (Stage ${stageIdx})`,
    {
      status: 'playing',
      stageIdx,
      bigWinValue,
      cardValues: shuffledValues,
      pickedCardId: null,
      pickedValue: 0,
      isWin: false,
      isBigWin: false,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce
    }
  );

  // Face-down cards ONLY — zero values leaked before /pick
  return {
    success: true,
    sessionId,
    gameId: 'moneyCard' as const,
    stageIdx,
    stake,
    bigWinValue,
    cardCount: 6,
    cards: [0, 1, 2, 3, 4, 5].map((id) => ({ id, faceDown: true })),
    serverSeedHash,
    clientSeed,
    nonce,
    status: 'playing' as const,
    newDepositBalance: debit.newDepositBalance,
    newPlayerBalance: debit.newPlayerBalance
  };
}

export async function pickMoneyCard(caller: VerifiedGameCaller, body: any) {
  const sessionId = sanitizeId(body?.sessionId, 'card_');
  const cardId = Math.floor(Number(body?.cardId));
  if (!Number.isFinite(cardId) || cardId < 0 || cardId > 5) {
    throw new Error('Invalid card selection (must be 0 to 5).');
  }

  const settled = await atomicSettleAndCreditPayout(caller, sessionId, 'moneyCard', (session) => {
    const cardValues: number[] = Array.isArray(session.cardValues) ? session.cardValues : [];
    const value = roundNgn(Number(cardValues[cardId] || 0));
    const stake = Number(session.stake || 0);
    const bigWinValue = Number(session.bigWinValue || 0);
    const isWin = value >= stake;
    const isBigWin = value === bigWinValue;
    return {
      payout: value,
      purpose: `EFADO Money Card Reveal (₦${value.toLocaleString()})`,
      patch: {
        status: 'revealed',
        pickedCardId: cardId,
        pickedValue: value,
        isWin,
        isBigWin,
        outcomeSummary: isBigWin ? `Big Win ₦${value.toLocaleString()}` : `Revealed ₦${value.toLocaleString()}`
      }
    };
  });

  const s = settled.session;
  const cardValues: number[] = Array.isArray(s.cardValues) ? s.cardValues : [];
  return {
    success: true,
    alreadySettled: settled.alreadySettled,
    sessionId,
    pickedCardId: Number(s.pickedCardId ?? cardId),
    cardValue: settled.payout,
    winAmount: settled.payout,
    isWin: Boolean(s.isWin),
    isBigWin: Boolean(s.isBigWin),
    allCards: cardValues.map((value, id) => ({ id, value: Number(value), isBigWin: Number(value) === Number(s.bigWinValue) })),
    serverSeed: String(s.serverSeed || ''),
    serverSeedHash: String(s.serverSeedHash || ''),
    clientSeed: String(s.clientSeed || ''),
    nonce: Number(s.nonce || 0),
    ...(settled.newPlayerWallet !== undefined ? { newPlayerWallet: settled.newPlayerWallet } : {})
  };
}

export async function getMoneyCardHistory(caller: VerifiedGameCaller, limitCount = 20) {
  return getUserGameHistory(caller, 'moneyCard', limitCount);
}

// ============================================================================
// 3. DIGITAL MONEY TRADING (tradingGame)
// ============================================================================

export async function startTradingSession(caller: VerifiedGameCaller, body: any) {
  await assertGameNotPaused('tradingGame');

  const direction = String(body?.type || body?.direction || '').toUpperCase();
  if (direction !== 'BUY' && direction !== 'SELL') {
    throw new Error('Trade direction must be BUY or SELL.');
  }

  const stake = validateStrictPositiveStake(body?.stake, TRADING_MIN_STAKE, TRADING_MAX_STAKE, 'Trade stake');
  const rawExpiry = Math.floor(Number(body?.expirySeconds ?? TRADING_DEFAULT_EXPIRY_SEC));
  const expirySeconds = Number.isFinite(rawExpiry) ? Math.min(300, Math.max(10, rawExpiry)) : TRADING_DEFAULT_EXPIRY_SEC;

  // One active trade per user check
  const existingOpen = await authedColWhereEq(
    'game_sessions',
    [
      { field: 'userId', value: caller.canonicalUid },
      { field: 'gameId', value: 'tradingGame' },
      { field: 'status', value: 'open' }
    ],
    caller.idToken,
    5
  );
  const nowCheck = Date.now();
  if (existingOpen.some((d) => Number(d.data()?.expiryAtMs || 0) > nowCheck)) {
    throw new Error('Active round in progress. One active bet per player allowed.');
  }

  const { serverSeed, serverSeedHash, clientSeed, nonce } = makeSeedPair(body?.clientSeed, caller.canonicalUid, body?.nonce);
  const startTimeMs = Date.now();
  const expiryAtMs = startTimeMs + expirySeconds * 1000;

  // Server generates entire deterministic CSPRNG price path with exact original volatility & drift
  const startOffset = csprngGauss(serverSeed, clientSeed, nonce, 0) * 18;
  const entryPrice = Number((TRADING_BASE_PRICE + startOffset).toFixed(2));
  const ticks: Array<{ time: number; price: number }> = [{ time: startTimeMs, price: entryPrice }];

  let lastPrice = entryPrice;
  for (let i = 1; i <= expirySeconds; i++) {
    const step = csprngGauss(serverSeed, clientSeed, nonce, i) - 0.005;
    lastPrice = Number((lastPrice + step * 5).toFixed(2));
    ticks.push({ time: startTimeMs + i * 1000, price: lastPrice });
  }
  const exitPrice = lastPrice;
  const isWin = direction === 'BUY' ? exitPrice > entryPrice : exitPrice < entryPrice;
  const payout = isWin ? roundNgn(stake * TRADING_PAYOUT_MULTIPLIER) : 0;

  const sessionId = `dmt_${startTimeMs}_${crypto.randomBytes(6).toString('hex')}`;
  const debit = await atomicStartSessionWithDebit(
    caller,
    sessionId,
    'tradingGame',
    stake,
    `Digital Money Trading (${direction} ${expirySeconds}s)`,
    {
      status: 'open',
      direction,
      expirySeconds,
      startTimeMs,
      expiryAtMs,
      entryPrice,
      exitPrice,
      isWin,
      computedPayout: payout,
      ticks,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce
    }
  );

  // NEVER return exitPrice, future ticks, isWin, computedPayout, or serverSeed before expiry!
  return {
    success: true,
    sessionId,
    gameId: 'tradingGame' as const,
    direction,
    stake,
    entryPrice,
    startTimeMs,
    expiryAtMs,
    expirySeconds,
    serverTime: Date.now(),
    serverSeedHash,
    clientSeed,
    nonce,
    status: 'open' as const,
    newDepositBalance: debit.newDepositBalance,
    newPlayerBalance: debit.newPlayerBalance
  };
}

export async function getTradingSessionState(caller: VerifiedGameCaller, sessionIdRaw: string) {
  const sessionId = sanitizeId(sessionIdRaw, 'dmt_');
  const snap = hasAdminServiceAccount()
    ? await getServerDb().doc(`game_sessions/${sessionId}`).get()
    : await authedDocGet(`game_sessions/${sessionId}`, caller.idToken);
  if (!snap?.exists) throw new Error('Trading session not found.');
  const s = snap.data() || {};
  if (s.gameId !== 'tradingGame' || s.userId !== caller.canonicalUid) {
    throw new Error('Unauthorized access to this trading session.');
  }

  const now = Date.now();
  const allTicks: Array<{ time: number; price: number }> = Array.isArray(s.ticks) ? s.ticks : [];
  const visibleTicks = allTicks.filter((t) => Number(t.time) <= now);
  const currentTick = visibleTicks.length > 0 ? visibleTicks[visibleTicks.length - 1] : { time: Number(s.startTimeMs || now), price: Number(s.entryPrice || TRADING_BASE_PRICE) };
  const expired = now >= Number(s.expiryAtMs || 0);

  return {
    success: true,
    sessionId,
    direction: s.direction,
    entryPrice: Number(s.entryPrice || TRADING_BASE_PRICE),
    currentPrice: Number(currentTick.price),
    visibleTicks,
    expired,
    status: s.status,
    serverTime: now
  };
}

export async function settleTradingSession(caller: VerifiedGameCaller, body: any) {
  const sessionId = sanitizeId(body?.sessionId, 'dmt_');

  const settled = await atomicSettleAndCreditPayout(caller, sessionId, 'tradingGame', (session, nowMs) => {
    const expiryAtMs = Number(session.expiryAtMs || 0);
    if (nowMs < expiryAtMs - 500) {
      throw new Error('Trade has not reached expiry time yet.');
    }
    const isWin = Boolean(session.isWin);
    const payout = isWin ? roundNgn(Number(session.stake || 0) * TRADING_PAYOUT_MULTIPLIER) : 0;
    return {
      payout,
      purpose: `Digital Money Trading ${isWin ? 'Win' : 'Close'} (${session.direction})`,
      patch: {
        status: isWin ? 'won' : 'lost',
        outcomeSummary: `${session.direction} ${isWin ? 'WON' : 'LOST'} (${session.entryPrice} → ${session.exitPrice})`
      }
    };
  });

  const s = settled.session;
  return {
    success: true,
    alreadySettled: settled.alreadySettled,
    sessionId,
    direction: s.direction,
    entryPrice: Number(s.entryPrice || 0),
    exitPrice: Number(s.exitPrice || 0),
    isWin: Boolean(s.isWin),
    status: s.isWin ? 'WON' : 'LOST',
    payout: settled.payout,
    multiplier: s.isWin ? TRADING_PAYOUT_MULTIPLIER : 0,
    serverSeed: String(s.serverSeed || ''),
    serverSeedHash: String(s.serverSeedHash || ''),
    clientSeed: String(s.clientSeed || ''),
    nonce: Number(s.nonce || 0),
    ...(settled.newPlayerWallet !== undefined ? { newPlayerWallet: settled.newPlayerWallet } : {})
  };
}

export async function getTradingHistory(caller: VerifiedGameCaller, limitCount = 20) {
  return getUserGameHistory(caller, 'tradingGame', limitCount);
}

// ============================================================================
// 4. EFADO EQUILIBRIUM (equilibrium)
// ============================================================================

export async function startEquilibriumSession(caller: VerifiedGameCaller, body: any) {
  await assertGameNotPaused('equilibrium');

  const stageIdx = Math.floor(Number(body?.stageIdx ?? 0));
  if (!Number.isFinite(stageIdx) || stageIdx < 0 || stageIdx > EQ_MAX_STAGE) {
    throw new Error('Invalid Equilibrium stage.');
  }

  const mult = Math.pow(2, stageIdx);
  const stake = EQ_BASE_STAKE * mult;
  const bigWinAmount = EQ_BASE_BIG_WIN * mult;
  const smallWinAmount = EQ_BASE_SMALL_WIN * mult;

  const { serverSeed, serverSeedHash, clientSeed, nonce } = makeSeedPair(body?.clientSeed, caller.canonicalUid, body?.nonce);
  const slots = [
    hmacRandomInt(serverSeed, clientSeed, nonce, 3, 0) + 1,
    hmacRandomInt(serverSeed, clientSeed, nonce, 3, 1) + 1,
    hmacRandomInt(serverSeed, clientSeed, nonce, 3, 2) + 1
  ];

  const uniqueCount = new Set(slots).size;
  let winType: 'none' | 'pair' | 'triple' = 'none';
  let payout = 0;
  if (uniqueCount === 1) {
    winType = 'triple';
    payout = bigWinAmount;
  } else if (uniqueCount === 2) {
    winType = 'pair';
    payout = smallWinAmount;
  }

  const startTimeMs = Date.now();
  const revealAtMs = startTimeMs + (EQ_DURATION_SECONDS - 1) * 1000;
  const sessionId = `eq_${startTimeMs}_${crypto.randomBytes(6).toString('hex')}`;

  const debit = await atomicStartSessionWithDebit(
    caller,
    sessionId,
    'equilibrium',
    stake,
    `EFADO Equilibrium (Stage ${stageIdx})`,
    {
      status: 'spinning',
      stageIdx,
      bigWinAmount,
      smallWinAmount,
      slots,
      winType,
      computedPayout: payout,
      startTimeMs,
      revealAtMs,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce
    }
  );

  // NEVER expose slots, winType, computedPayout, or serverSeed before /reveal!
  return {
    success: true,
    sessionId,
    gameId: 'equilibrium' as const,
    stageIdx,
    stake,
    bigWinAmount,
    smallWinAmount,
    durationSeconds: EQ_DURATION_SECONDS,
    startTimeMs,
    revealAtMs,
    serverTime: Date.now(),
    serverSeedHash,
    clientSeed,
    nonce,
    status: 'spinning' as const,
    newDepositBalance: debit.newDepositBalance,
    newPlayerBalance: debit.newPlayerBalance
  };
}

export async function revealEquilibriumSession(caller: VerifiedGameCaller, body: any) {
  const sessionId = sanitizeId(body?.sessionId, 'eq_');

  const settled = await atomicSettleAndCreditPayout(caller, sessionId, 'equilibrium', (session, nowMs) => {
    const revealAtMs = Number(session.revealAtMs || 0);
    if (nowMs < revealAtMs) {
      throw new Error('Round is still calculating. Wait for the countdown to finish.');
    }
    const payout = roundNgn(Number(session.computedPayout || 0));
    const winType = String(session.winType || 'none');
    return {
      payout,
      purpose: `EFADO Equilibrium ${winType === 'triple' ? 'Triple Match' : winType === 'pair' ? 'Pair Match' : 'Result'}`,
      patch: {
        status: 'revealed',
        outcomeSummary: `${winType.toUpperCase()} [${(session.slots || []).join(',')}]`
      }
    };
  });

  const s = settled.session;
  return {
    success: true,
    alreadySettled: settled.alreadySettled,
    sessionId,
    slots: Array.isArray(s.slots) ? s.slots : [1, 2, 3],
    winType: String(s.winType || 'none'),
    payout: settled.payout,
    serverSeed: String(s.serverSeed || ''),
    serverSeedHash: String(s.serverSeedHash || ''),
    clientSeed: String(s.clientSeed || ''),
    nonce: Number(s.nonce || 0),
    ...(settled.newPlayerWallet !== undefined ? { newPlayerWallet: settled.newPlayerWallet } : {})
  };
}

export async function getEquilibriumHistory(caller: VerifiedGameCaller, limitCount = 20) {
  return getUserGameHistory(caller, 'equilibrium', limitCount);
}

// ============================================================================
// 5. EFADO MONEY QUIZ (moneyQuiz) — Questions & Answers Strictly Server-Side
// ============================================================================

export function getQuizPublicConfig() {
  return {
    subjects: QUIZ_SUBJECTS,
    stages: QUIZ_STAGES,
    questionCount: QUIZ_QUESTION_COUNT,
    totalTimeSeconds: QUIZ_TOTAL_TIME_SECONDS,
    perQuestionSeconds: QUIZ_PER_QUESTION_SECONDS
  };
}

export async function startQuizSession(caller: VerifiedGameCaller, body: any) {
  await assertGameNotPaused('moneyQuiz');

  const stageIndex = Math.floor(Number(body?.stageIndex ?? 0));
  const stage = getQuizStage(stageIndex);
  const requestedSubjects: string[] = Array.isArray(body?.subjects)
    ? body.subjects.map((s: any) => String(s || '').trim()).filter((s: string) => QUIZ_SUBJECTS.includes(s))
    : [];
  const activeSubjects = requestedSubjects.length > 0 ? requestedSubjects : [...QUIZ_SUBJECTS];

  let pool: ServerQuizQuestion[] = QUIZ_QUESTIONS.filter((q) => activeSubjects.includes(q.subject));
  if (pool.length < QUIZ_QUESTION_COUNT) {
    pool = [...QUIZ_QUESTIONS];
  }

  const { serverSeed, serverSeedHash, clientSeed, nonce } = makeSeedPair(body?.clientSeed, caller.canonicalUid, body?.nonce);
  const selected = fisherYatesSeeded(pool, serverSeed, clientSeed, nonce).slice(0, QUIZ_QUESTION_COUNT);
  const questionIds = selected.map((q) => q.id);

  const startTimeMs = Date.now();
  const expiresAtMs = startTimeMs + (QUIZ_TOTAL_TIME_SECONDS + 5) * 1000;
  const sessionId = `quiz_${startTimeMs}_${crypto.randomBytes(6).toString('hex')}`;
  const gainPerQuestion = roundNgn(stage.stake / QUIZ_QUESTION_COUNT);

  const debit = await atomicStartSessionWithDebit(
    caller,
    sessionId,
    'moneyQuiz',
    stage.stake,
    `EFADO Money Quiz Entry (${stage.name})`,
    {
      status: 'playing',
      stageIndex: stage.index,
      stageName: stage.name,
      potentialWin: stage.prize,
      gainPerQuestion,
      subjects: activeSubjects,
      questionIds,
      currentIndex: 0,
      answers: [],
      correctCount: 0,
      startTimeMs,
      questionStartedAtMs: startTimeMs,
      expiresAtMs,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce
    }
  );

  // Return ONLY the first sanitized question — ZERO correctAnswer fields!
  return {
    success: true,
    sessionId,
    gameId: 'moneyQuiz' as const,
    stageIndex: stage.index,
    stake: stage.stake,
    potentialWin: stage.prize,
    gainPerQuestion,
    totalQuestions: QUIZ_QUESTION_COUNT,
    totalTimeSeconds: QUIZ_TOTAL_TIME_SECONDS,
    questionTimeSeconds: QUIZ_PER_QUESTION_SECONDS,
    startTimeMs,
    expiresAtMs,
    serverTime: startTimeMs,
    currentIndex: 0,
    currentQuestion: stripQuizQuestionAnswer(selected[0]),
    status: 'playing' as const,
    newDepositBalance: debit.newDepositBalance,
    newPlayerBalance: debit.newPlayerBalance
  };
}

export async function submitQuizAnswer(caller: VerifiedGameCaller, body: any) {
  const sessionId = sanitizeId(body?.sessionId, 'quiz_');
  const rawAnswer = Math.floor(Number(body?.answerIndex));
  const answerIndex = Number.isFinite(rawAnswer) && rawAnswer >= 0 && rawAnswer <= 3 ? rawAnswer : -1;

  for (let attempt = 0; attempt < 4; attempt++) {
    const snap = hasAdminServiceAccount()
      ? await getServerDb().doc(`game_sessions/${sessionId}`).get()
      : await authedDocGet(`game_sessions/${sessionId}`, caller.idToken);
    if (!snap?.exists) throw new Error('Quiz session not found.');
    const session = snap.data() || {};
    if (session.gameId !== 'moneyQuiz' || session.userId !== caller.canonicalUid) {
      throw new Error('Unauthorized access to this quiz session.');
    }
    if (session.status !== 'playing') {
      throw new Error('Quiz session is already completed.');
    }

    const questionIds: string[] = Array.isArray(session.questionIds) ? session.questionIds : [];
    const currentIndex = Math.floor(Number(session.currentIndex || 0));
    if (currentIndex >= questionIds.length) {
      return { success: true, finished: true, currentIndex, correctCount: Number(session.correctCount || 0) };
    }

    const expectedQId = questionIds[currentIndex];
    if (body?.questionId && String(body.questionId) !== expectedQId) {
      throw new Error('Question mismatch for this quiz step.');
    }

    const nowMs = Date.now();
    const expiredTotal = nowMs > Number(session.expiresAtMs || 0);
    const questionElapsedMs = nowMs - Number(session.questionStartedAtMs || session.startTimeMs || nowMs);
    const timedOutQuestion = questionElapsedMs > (QUIZ_PER_QUESTION_SECONDS + 3) * 1000;

    const q = getQuizQuestionById(expectedQId);
    const isCorrect =
      !expiredTotal && !timedOutQuestion && q !== undefined && answerIndex === q.correctAnswer;

    const prevAnswers = Array.isArray(session.answers) ? [...session.answers] : [];
    prevAnswers.push({
      questionId: expectedQId,
      answerIndex,
      isCorrect,
      timedOut: expiredTotal || timedOutQuestion,
      answeredAtMs: nowMs
    });

    const correctCount = Number(session.correctCount || 0) + (isCorrect ? 1 : 0);
    const nextIndex = currentIndex + 1;
    const finished = nextIndex >= questionIds.length || expiredTotal;
    const currentGain = roundNgn(correctCount * Number(session.gainPerQuestion || 0));

    try {
      const patchData = {
        answers: prevAnswers,
        correctCount,
        currentIndex: nextIndex,
        questionStartedAtMs: nowMs,
        updatedAt: hasAdminServiceAccount() ? getServerTimestamp() : new Date(nowMs)
      };
      if (hasAdminServiceAccount()) {
        await getServerDb().doc(`game_sessions/${sessionId}`).set(patchData, { merge: true });
      } else {
        await authedDocPatch(
          `game_sessions/${sessionId}`,
          patchData,
          caller.idToken,
          snap.updateTime
        );
      }
    } catch (patchErr: any) {
      if (isContentionError(patchErr) && attempt < 3) {
        await new Promise((r) => setTimeout(r, 25 + attempt * 20));
        continue;
      }
      throw patchErr;
    }

    let nextQuestion: PublicQuizQuestion | null = null;
    if (!finished) {
      const nq = getQuizQuestionById(questionIds[nextIndex]);
      nextQuestion = nq ? stripQuizQuestionAnswer(nq) : null;
    }

    return {
      success: true,
      index: currentIndex,
      isCorrect,
      timedOut: expiredTotal || timedOutQuestion,
      finished,
      currentIndex: nextIndex,
      currentGain,
      questionTimeSeconds: QUIZ_PER_QUESTION_SECONDS,
      nextQuestion
    };
  }

  throw new Error('Could not record quiz answer. Please try again.');
}

export async function completeQuizSession(caller: VerifiedGameCaller, body: any) {
  const sessionId = sanitizeId(body?.sessionId, 'quiz_');

  const settled = await atomicSettleAndCreditPayout(caller, sessionId, 'moneyQuiz', (session) => {
    const questionIds: string[] = Array.isArray(session.questionIds) ? session.questionIds : [];
    const answers: Array<any> = Array.isArray(session.answers) ? session.answers : [];

    // Recompute score STRICTLY from server-recorded answers vs server question bank
    let verifiedCorrect = 0;
    for (let i = 0; i < Math.min(answers.length, questionIds.length); i++) {
      const a = answers[i];
      if (!a || a.timedOut) continue;
      const q = getQuizQuestionById(questionIds[i]);
      if (q && Number(a.answerIndex) === q.correctAnswer) {
        verifiedCorrect += 1;
      }
    }

    const isPerfect = verifiedCorrect === QUIZ_QUESTION_COUNT;
    const potentialWin = roundNgn(Number(session.potentialWin || 0));
    const gainPerQuestion = Number(session.gainPerQuestion || Number(session.stake || 0) / QUIZ_QUESTION_COUNT);
    const finalWin = isPerfect ? potentialWin : roundNgn(verifiedCorrect * gainPerQuestion);
    const winType = isPerfect ? 'big' : finalWin > 0 ? 'small' : 'none';

    return {
      payout: finalWin,
      purpose: isPerfect ? 'EFADO Money Quiz Jackpot Win' : 'EFADO Money Quiz Partial Win',
      patch: {
        status: 'completed',
        correctCount: verifiedCorrect,
        isPerfect,
        winType,
        outcomeSummary: `${verifiedCorrect}/${QUIZ_QUESTION_COUNT} correct (${winType})`
      }
    };
  });

  const s = settled.session;
  const qIds: string[] = Array.isArray(s.questionIds) ? s.questionIds : [];
  const ansArr: Array<any> = Array.isArray(s.answers) ? s.answers : [];
  const results = qIds.map((qid, idx) => {
    const q = getQuizQuestionById(qid);
    const a = ansArr[idx];
    const isCorrect = Boolean(q && a && !a.timedOut && Number(a.answerIndex) === q.correctAnswer);
    return {
      questionId: qid,
      subject: q?.subject || 'Quiz',
      answerIndex: a ? Number(a.answerIndex) : -1,
      isCorrect,
      timedOut: Boolean(a?.timedOut)
    };
  });

  return {
    success: true,
    alreadySettled: settled.alreadySettled,
    sessionId,
    correctCount: Number(s.correctCount || 0),
    totalQuestions: QUIZ_QUESTION_COUNT,
    isPerfect: Boolean(s.isPerfect),
    winType: String(s.winType || 'none'),
    finalWin: settled.payout,
    results,
    ...(settled.newPlayerWallet !== undefined ? { newPlayerWallet: settled.newPlayerWallet } : {})
  };
}

export async function getQuizHistory(caller: VerifiedGameCaller, limitCount = 20) {
  return getUserGameHistory(caller, 'moneyQuiz', limitCount);
}

// ============================================================================
// 6. UNIFIED ADMIN STATS (ALL 6 GAMES)
// ============================================================================

export interface SingleGameAdminStat {
  gameId: GameLedgerId;
  label: string;
  paused: boolean;
  playsToday: number;
  entryTotalToday: number;
  payoutTotalToday: number;
  profitLossToday: number;
}

export async function getAllGamesAdminStatsToday(): Promise<{
  dateLagos: string;
  pauseStatus: GamePauseStatus;
  totals: {
    playsToday: number;
    entryTotalToday: number;
    payoutTotalToday: number;
    profitLossToday: number;
  };
  games: SingleGameAdminStat[];
}> {
  const todayKey = getLagosDateKey();
  const [pauseStatus, dsjStats] = await Promise.all([
    getGamesPauseStatus(),
    getDsjAdminStatsToday().catch(() => null)
  ]);

  const counters: Record<GameLedgerId, SingleGameAdminStat> = {
    deepSeaJet: {
      gameId: 'deepSeaJet',
      label: GAME_LABELS.deepSeaJet,
      paused: Boolean(pauseStatus.pausedGames.deepSeaJet),
      playsToday: dsjStats?.roundsCount ?? 0,
      entryTotalToday: dsjStats?.totalBetToday ?? 0,
      payoutTotalToday: dsjStats?.totalPayoutToday ?? 0,
      profitLossToday: dsjStats?.ceoProfitToday ?? 0
    },
    spinGame: {
      gameId: 'spinGame',
      label: GAME_LABELS.spinGame,
      paused: Boolean(pauseStatus.pausedGames.spinGame),
      playsToday: 0,
      entryTotalToday: 0,
      payoutTotalToday: 0,
      profitLossToday: 0
    },
    moneyCard: {
      gameId: 'moneyCard',
      label: GAME_LABELS.moneyCard,
      paused: Boolean(pauseStatus.pausedGames.moneyCard),
      playsToday: 0,
      entryTotalToday: 0,
      payoutTotalToday: 0,
      profitLossToday: 0
    },
    tradingGame: {
      gameId: 'tradingGame',
      label: GAME_LABELS.tradingGame,
      paused: Boolean(pauseStatus.pausedGames.tradingGame),
      playsToday: 0,
      entryTotalToday: 0,
      payoutTotalToday: 0,
      profitLossToday: 0
    },
    equilibrium: {
      gameId: 'equilibrium',
      label: GAME_LABELS.equilibrium,
      paused: Boolean(pauseStatus.pausedGames.equilibrium),
      playsToday: 0,
      entryTotalToday: 0,
      payoutTotalToday: 0,
      profitLossToday: 0
    },
    moneyQuiz: {
      gameId: 'moneyQuiz',
      label: GAME_LABELS.moneyQuiz,
      paused: Boolean(pauseStatus.pausedGames.moneyQuiz),
      playsToday: 0,
      entryTotalToday: 0,
      payoutTotalToday: 0,
      profitLossToday: 0
    }
  };

  try {
    const db = getServerDb();
    const snap = await db.collection('game_sessions').limit(1000).get();
    for (const d of snap?.docs || []) {
      const data = d?.data ? d.data() : {};
      const gid = String(data?.gameId || '') as GameLedgerId;
      if (!counters[gid] || gid === 'deepSeaJet') continue;
      const ms = Date.parse(String(data?.createdAtIso || '')) || Number(data?.startTimeMs || 0);
      if (!ms || getLagosDateKey(ms) !== todayKey) continue;
      counters[gid].playsToday += 1;
      counters[gid].entryTotalToday = roundNgn(counters[gid].entryTotalToday + Number(data?.stake || 0));
      counters[gid].payoutTotalToday = roundNgn(counters[gid].payoutTotalToday + Number(data?.payoutAmount || 0));
    }
    for (const gid of ALL_GAME_IDS) {
      if (gid === 'deepSeaJet') continue;
      counters[gid].profitLossToday = roundNgn(counters[gid].entryTotalToday - counters[gid].payoutTotalToday);
    }
  } catch {
    // Keep zeroed stats if collection is not yet populated or readable without SA
  }

  const games = ALL_GAME_IDS.map((gid) => counters[gid]);
  const totals = games.reduce(
    (acc, g) => ({
      playsToday: acc.playsToday + g.playsToday,
      entryTotalToday: roundNgn(acc.entryTotalToday + g.entryTotalToday),
      payoutTotalToday: roundNgn(acc.payoutTotalToday + g.payoutTotalToday),
      profitLossToday: roundNgn(acc.profitLossToday + g.profitLossToday)
    }),
    { playsToday: 0, entryTotalToday: 0, payoutTotalToday: 0, profitLossToday: 0 }
  );

  return {
    dateLagos: todayKey,
    pauseStatus,
    totals,
    games
  };
}
