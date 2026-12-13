import crypto from 'crypto';
import { getServerDb, getServerTimestamp } from './server-firestore.js';
import { applyServerGameLedgerDelta, roundNgn, VerifiedGameCaller } from './game-auth.js';

export const DSJ_MIN_STAKE = 100;
export const DSJ_MAX_STAKE = 20000;
export const DSJ_MAX_WIN_CAP = 500000;
export const DSJ_GROWTH_RATE = 0.14;

export interface DsjBetInput {
  consoleId: 1 | 2;
  betAmount: number;
  isAutoCashout?: boolean;
  autoCashoutMultiplier?: number;
}

export interface DsjStoredBet {
  betId: string;
  consoleId: 1 | 2;
  betAmount: number;
  currency: 'NGN';
  isAutoCashout: boolean;
  autoCashoutMultiplier: number;
  autoCashoutAtMs: number | null;
  status: 'diving' | 'cashed_out' | 'crashed';
  cashoutMultiplier?: number;
  winAmount?: number;
  settledAtMs?: number;
}

export interface DsjRoundRecord {
  roundId: string;
  gameId: 'deepSeaJet';
  userId: string;
  authUid: string;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  crashMultiplier: number;
  growthRate: number;
  startTime: number;
  crashAtMs: number;
  status: 'flying' | 'crashed';
  totalStake: number;
  totalPayout: number;
  bets: Record<string, DsjStoredBet>;
  createdAtIso: string;
  createdAt?: any;
  updatedAt?: any;
}

export function generateProvablyFairCrash(serverSeed: string, clientSeed: string, nonce: number): number {
  const hash = crypto.createHmac('sha256', serverSeed).update(`${clientSeed}:${nonce}`).digest('hex');
  const h = parseInt(hash.slice(0, 13), 16);
  const e = Math.pow(2, 52);
  const random = Math.min(0.999, Math.max(0, h / e));

  const hashEdge = crypto.createHmac('sha256', serverSeed).update(`${clientSeed}:${nonce}:edge`).digest('hex');
  const hEdge = parseInt(hashEdge.slice(0, 13), 16);
  const houseEdgeRoll = hEdge / e;

  // Formula: Crash = 0.99 / (1 - random), min 1.00x, 3% House Edge / 97% RTP
  let crashPoint = houseEdgeRoll < 0.02 ? 1.00 : 0.99 / (1.0 - random);
  if (crashPoint < 1.00) crashPoint = 1.00;
  if (crashPoint > 1000.0) crashPoint = 1000.0;
  return Number(crashPoint.toFixed(2));
}

export function computeDsjDurationMs(crashMultiplier: number): number {
  if (crashMultiplier <= 1.00) return 150;
  const sec = Math.max(0.25, Math.log(crashMultiplier) / DSJ_GROWTH_RATE);
  return Math.round(sec * 1000);
}

export function computeAutoCashoutAtMs(startTime: number, targetMult: number): number {
  const safeMult = Math.min(1000, Math.max(1.05, targetMult));
  const sec = Math.log(safeMult) / DSJ_GROWTH_RATE;
  return startTime + Math.round(sec * 1000);
}

export function computeDsjMultiplierAt(nowMs: number, startTimeMs: number, crashMultiplier: number): number {
  const elapsedSec = Math.max(0, (nowMs - startTimeMs) / 1000);
  const raw = Math.exp(DSJ_GROWTH_RATE * elapsedSec);
  const rounded = Math.max(1.00, Number(raw.toFixed(2)));
  if (crashMultiplier <= 1.00) return 1.00;
  return Math.min(rounded, Number(Math.max(1.00, crashMultiplier - 0.01).toFixed(2)));
}

function sanitizeBetsInput(rawBets: any): DsjBetInput[] {
  if (!Array.isArray(rawBets) || rawBets.length === 0) return [];
  const seenConsoles = new Set<number>();
  const clean: DsjBetInput[] = [];

  for (const item of rawBets) {
    const consoleId = Number(item?.consoleId);
    if (consoleId !== 1 && consoleId !== 2) {
      throw new Error('Invalid helm consoleId (must be 1 or 2).');
    }
    if (seenConsoles.has(consoleId)) {
      throw new Error(`Duplicate bet for console ${consoleId}.`);
    }
    seenConsoles.add(consoleId);

    const amount = roundNgn(Number(item?.betAmount));
    if (!Number.isFinite(amount) || amount < DSJ_MIN_STAKE || amount > DSJ_MAX_STAKE) {
      throw new Error(`Stake must be between ₦${DSJ_MIN_STAKE.toLocaleString()} and ₦${DSJ_MAX_STAKE.toLocaleString()}.`);
    }

    const isAutoCashout = Boolean(item?.isAutoCashout);
    const rawAuto = Number(item?.autoCashoutMultiplier ?? 2.0);
    const autoCashoutMultiplier = isAutoCashout
      ? Number(Math.min(1000, Math.max(1.05, Number.isFinite(rawAuto) ? rawAuto : 2.0)).toFixed(2))
      : 2.0;

    clean.push({
      consoleId: consoleId as 1 | 2,
      betAmount: amount,
      isAutoCashout,
      autoCashoutMultiplier
    });
  }

  return clean;
}

function sanitizePublicBets(bets: Record<string, DsjStoredBet>) {
  const out: Record<string, Omit<DsjStoredBet, 'autoCashoutAtMs'>> = {};
  for (const [k, b] of Object.entries(bets || {})) {
    out[k] = {
      betId: b.betId,
      consoleId: b.consoleId,
      betAmount: b.betAmount,
      currency: b.currency,
      isAutoCashout: b.isAutoCashout,
      autoCashoutMultiplier: b.autoCashoutMultiplier,
      status: b.status,
      ...(b.cashoutMultiplier !== undefined ? { cashoutMultiplier: b.cashoutMultiplier } : {}),
      ...(b.winAmount !== undefined ? { winAmount: b.winAmount } : {}),
      ...(b.settledAtMs !== undefined ? { settledAtMs: b.settledAtMs } : {})
    };
  }
  return out;
}

/**
 * Validates and stages a Deep Sea Jet bet check before dive start.
 * Actual funds are locked atomically when startDsjRound() launches the dive.
 */
export async function validateDsjBetPlacement(
  caller: VerifiedGameCaller,
  body: any
): Promise<{
  success: true;
  betId: string;
  betAmount: number;
  currency: 'NGN';
  consoleId: 1 | 2;
  status: 'placed';
  isAutoCashout: boolean;
  autoCashoutMultiplier: number;
}> {
  const consoleId = Number(body?.consoleId) === 2 ? 2 : 1;
  const rawAmt = roundNgn(Number(body?.betAmount));
  if (!Number.isFinite(rawAmt) || rawAmt < DSJ_MIN_STAKE || rawAmt > DSJ_MAX_STAKE) {
    throw new Error(`Stake must be between ₦${DSJ_MIN_STAKE.toLocaleString()} and ₦${DSJ_MAX_STAKE.toLocaleString()}.`);
  }

  const db = getServerDb();
  const [pocketSnap, userSnap] = await Promise.all([
    db.doc(`wallets/${caller.canonicalUid}/NGN/depositWallet`).get(),
    db.doc(`users/${caller.canonicalUid}`).get()
  ]);

  const pocketBal = pocketSnap?.exists
    ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
    : 0;
  const userData = userSnap?.exists ? userSnap.data() || {} : {};
  const userDeposit = Number(userData.depositWallet ?? 0) || 0;
  const curDeposit = Math.max(pocketBal, pocketSnap?.exists ? pocketBal : userDeposit);
  const curPlayer = Number(userData.playerWallet || 0) || 0;

  if (roundNgn(curDeposit + curPlayer) < rawAmt) {
    throw new Error('Insufficient NGN wallet balance for this stake.');
  }

  const isAutoCashout = Boolean(body?.isAutoCashout);
  const autoMult = Number(body?.autoCashoutMultiplier ?? 2.0);
  const safeAutoMult = Number(Math.min(1000, Math.max(1.05, Number.isFinite(autoMult) ? autoMult : 2.0)).toFixed(2));

  return {
    success: true,
    betId: `bet-${Date.now()}-${consoleId}`,
    betAmount: rawAmt,
    currency: 'NGN',
    consoleId,
    status: 'placed',
    isAutoCashout,
    autoCashoutMultiplier: safeAutoMult
  };
}

/**
 * Starts a single server-authoritative Deep Sea Jet round.
 * - Generates CSPRNG serverSeed + crashMultiplier on server ONLY.
 * - Locks and deducts stake upfront in an atomic Firestore transaction.
 * - NEVER returns crashMultiplier or serverSeed while flying.
 */
export async function startDsjRound(caller: VerifiedGameCaller, body: any) {
  const betsInput = sanitizeBetsInput(body?.bets);
  const clientSeedRaw = typeof body?.clientSeed === 'string' ? body.clientSeed.trim() : '';
  const clientSeed = (clientSeedRaw || `pilot_${caller.canonicalUid.slice(0, 8)}`).slice(0, 64);
  const nonceNum = Number(body?.nonce);
  const nonce = Number.isFinite(nonceNum) && nonceNum > 0 ? Math.floor(nonceNum) : Math.floor(Date.now() % 1000000);
  const launchTokenRaw = typeof body?.launchToken === 'string' ? body.launchToken.trim() : '';
  const launchToken = launchTokenRaw ? launchTokenRaw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) : '';

  const serverSeed = crypto.randomBytes(32).toString('hex');
  const serverSeedHash = crypto.createHash('sha256').update(serverSeed).digest('hex');
  const crashMultiplier = generateProvablyFairCrash(serverSeed, clientSeed, nonce);

  const roundId = `dsj_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
  const startTime = Date.now();
  const durationMs = computeDsjDurationMs(crashMultiplier);
  const crashAtMs = startTime + durationMs;

  const totalStake = roundNgn(betsInput.reduce((sum, b) => sum + b.betAmount, 0));
  const betsMap: Record<string, DsjStoredBet> = {};

  for (const b of betsInput) {
    betsMap[String(b.consoleId)] = {
      betId: `${roundId}-helm${b.consoleId}`,
      consoleId: b.consoleId,
      betAmount: b.betAmount,
      currency: 'NGN',
      isAutoCashout: Boolean(b.isAutoCashout),
      autoCashoutMultiplier: b.autoCashoutMultiplier || 2.0,
      autoCashoutAtMs: b.isAutoCashout ? computeAutoCashoutAtMs(startTime, b.autoCashoutMultiplier || 2.0) : null,
      status: 'diving'
    };
  }

  const db = getServerDb();
  const serverTs = getServerTimestamp();
  const nowIso = new Date(startTime).toISOString();

  let newDepositBalance = 0;
  let newPlayerBalance = 0;

  await db.runTransaction(async (tx: any) => {
    const roundRef = db.doc(`game_rounds/${roundId}`);
    const userRef = db.doc(`users/${caller.canonicalUid}`);
    const pocketRef = db.doc(`wallets/${caller.canonicalUid}/NGN/depositWallet`);

    const [userSnap, pocketSnap] = await Promise.all([tx.get(userRef), tx.get(pocketRef)]);
    const userData = userSnap?.exists ? userSnap.data() || {} : {};
    if (launchToken && userData.lastDsjLaunchToken === launchToken) {
      throw new Error('Round already started for this launch.');
    }

    const curPocket = pocketSnap?.exists
      ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
      : Number(userData.depositWallet || 0) || 0;
    const curPlayer = Number(userData.playerWallet || 0) || 0;

    if (totalStake > 0) {
      if (roundNgn(curPocket + curPlayer) < totalStake) {
        throw new Error('INSUFFICIENT FUNDS in NGN Wallet');
      }

      const deductDeposit = roundNgn(Math.min(curPocket, totalStake));
      const deductPlayer = roundNgn(totalStake - deductDeposit);
      newDepositBalance = roundNgn(curPocket - deductDeposit);
      newPlayerBalance = roundNgn(curPlayer - deductPlayer);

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
          ...(launchToken ? { lastDsjLaunchToken: launchToken } : {}),
          updatedAt: serverTs
        },
        { merge: true }
      );

      const betTxId = `${roundId}-BET`;
      const betTx = {
        id: betTxId,
        userId: caller.canonicalUid,
        type: 'game_bet',
        amount: totalStake,
        currency: 'NGN',
        status: 'completed',
        hub: 'GAME_ARENA',
        gameId: 'deepSeaJet',
        roundId,
        reference: betTxId,
        purpose: `Deep Sea Jet Stake (${betsInput.length} helm${betsInput.length > 1 ? 's' : ''})`,
        createdAtIso: nowIso,
        timestamp: serverTs
      };
      tx.set(db.doc(`transactions/${betTxId}`), betTx, { merge: true });
      tx.set(db.doc(`wallets/${caller.canonicalUid}/transactions/${betTxId}`), betTx, { merge: true });
    } else {
      newDepositBalance = curPocket;
      newPlayerBalance = curPlayer;
      if (launchToken) {
        tx.set(
          userRef,
          {
            lastDsjLaunchToken: launchToken,
            updatedAt: serverTs
          },
          { merge: true }
        );
      }
    }

    const roundDoc: DsjRoundRecord = {
      roundId,
      gameId: 'deepSeaJet',
      userId: caller.canonicalUid,
      authUid: caller.authUid,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce,
      crashMultiplier,
      growthRate: DSJ_GROWTH_RATE,
      startTime,
      crashAtMs,
      status: 'flying',
      totalStake,
      totalPayout: 0,
      bets: betsMap,
      createdAtIso: nowIso,
      createdAt: serverTs,
      updatedAt: serverTs
    };

    tx.set(roundRef, roundDoc);
  });

  if (totalStake > 0) {
    await applyServerGameLedgerDelta('deepSeaJet', totalStake, 0);
  }

  return {
    success: true,
    roundId,
    serverSeedHash,
    clientSeed,
    nonce,
    startTime,
    serverTime: Date.now(),
    growthRate: DSJ_GROWTH_RATE,
    status: 'flying' as const,
    totalStake,
    bets: sanitizePublicBets(betsMap),
    newDepositBalance,
    newPlayerBalance
  };
}

/**
 * Shared atomic settlement step that evaluates any pending Auto-Cashouts
 * whose trigger time arrived before crashAtMs, and transitions expired rounds to 'crashed'.
 */
async function syncAndEvaluateRound(
  caller: VerifiedGameCaller,
  roundId: string,
  manualCashoutConsoleId?: 1 | 2
): Promise<{
  round: DsjRoundRecord;
  manualSettledBet?: DsjStoredBet;
  manualAlreadySettled?: boolean;
  manualMissedCrash?: boolean;
  newlyPaidOutTotal: number;
  newPlayerWallet?: number;
}> {
  const db = getServerDb();
  const roundRef = db.doc(`game_rounds/${roundId}`);
  const serverTs = getServerTimestamp();

  let txResult: {
    round: DsjRoundRecord;
    manualSettledBet?: DsjStoredBet;
    manualAlreadySettled?: boolean;
    manualMissedCrash?: boolean;
    newlyPaidOutTotal: number;
    newPlayerWallet?: number;
  } | null = null;

  await db.runTransaction(async (tx: any) => {
    const snap = await tx.get(roundRef);
    if (!snap?.exists) {
      throw new Error('Round not found.');
    }

    const round = snap.data() as DsjRoundRecord;
    if (round.gameId !== 'deepSeaJet' || round.userId !== caller.canonicalUid) {
      throw new Error('Unauthorized access to this round.');
    }

    const now = Date.now();
    const updatedBets: Record<string, DsjStoredBet> = { ...(round.bets || {}) };
    let runningTotalPayout = roundNgn(Number(round.totalPayout || 0));
    let newlyPaidOutTotal = 0;
    let roundDirty = false;
    const payoutCredits: Array<{ consoleId: 1 | 2; winPayout: number; mult: number; betAmount: number }> = [];

    // 1. Settle any server-locked Auto-Cashouts that beat crashMultiplier & reached trigger time
    for (const key of Object.keys(updatedBets)) {
      const bet = { ...updatedBets[key] };
      if (
        bet.status === 'diving' &&
        bet.isAutoCashout &&
        round.crashMultiplier > 1.00 &&
        bet.autoCashoutMultiplier <= round.crashMultiplier &&
        typeof bet.autoCashoutAtMs === 'number' &&
        now >= bet.autoCashoutAtMs
      ) {
        const capRemaining = roundNgn(Math.max(0, DSJ_MAX_WIN_CAP - runningTotalPayout));
        const rawWin = roundNgn(bet.betAmount * bet.autoCashoutMultiplier);
        const winPayout = roundNgn(Math.min(capRemaining, rawWin));
        bet.status = 'cashed_out';
        bet.cashoutMultiplier = bet.autoCashoutMultiplier;
        bet.winAmount = winPayout;
        bet.settledAtMs = bet.autoCashoutAtMs;
        updatedBets[key] = bet;

        runningTotalPayout = roundNgn(runningTotalPayout + winPayout);
        newlyPaidOutTotal = roundNgn(newlyPaidOutTotal + winPayout);
        payoutCredits.push({
          consoleId: bet.consoleId,
          winPayout,
          mult: bet.autoCashoutMultiplier,
          betAmount: bet.betAmount
        });
        roundDirty = true;
      }
    }

    let manualSettledBet: DsjStoredBet | undefined;
    let manualAlreadySettled = false;
    let manualMissedCrash = false;

    // 2. Process manual cashout if requested and round is still flying in server time
    if (manualCashoutConsoleId === 1 || manualCashoutConsoleId === 2) {
      const key = String(manualCashoutConsoleId);
      const target = updatedBets[key] ? { ...updatedBets[key] } : undefined;
      if (!target) {
        throw new Error(`No active stake on Helm ${manualCashoutConsoleId} for this round.`);
      }

      if (target.status === 'cashed_out') {
        manualAlreadySettled = true;
        manualSettledBet = target;
      } else if (target.status === 'crashed' || now >= round.crashAtMs || round.status === 'crashed') {
        manualMissedCrash = true;
      } else {
        const serverMult = computeDsjMultiplierAt(now, round.startTime, round.crashMultiplier);
        const capRemaining = roundNgn(Math.max(0, DSJ_MAX_WIN_CAP - runningTotalPayout));
        const rawWin = roundNgn(target.betAmount * serverMult);
        const winPayout = roundNgn(Math.min(capRemaining, rawWin));

        target.status = 'cashed_out';
        target.cashoutMultiplier = serverMult;
        target.winAmount = winPayout;
        target.settledAtMs = now;
        updatedBets[key] = target;

        runningTotalPayout = roundNgn(runningTotalPayout + winPayout);
        newlyPaidOutTotal = roundNgn(newlyPaidOutTotal + winPayout);
        payoutCredits.push({
          consoleId: target.consoleId,
          winPayout,
          mult: serverMult,
          betAmount: target.betAmount
        });
        manualSettledBet = target;
        roundDirty = true;
      }
    }

    // 3. Transition round to crashed if server time passed crashAtMs
    let nextStatus = round.status;
    if (now >= round.crashAtMs && round.status !== 'crashed') {
      nextStatus = 'crashed';
      for (const key of Object.keys(updatedBets)) {
        if (updatedBets[key].status === 'diving') {
          updatedBets[key] = { ...updatedBets[key], status: 'crashed' };
        }
      }
      roundDirty = true;
    }

    let newPlayerWallet: number | undefined;
    if (newlyPaidOutTotal > 0) {
      const userRef = db.doc(`users/${caller.canonicalUid}`);
      const userSnap = await tx.get(userRef);
      const userData = userSnap?.exists ? userSnap.data() || {} : {};
      const curPlayer = Number(userData.playerWallet || 0) || 0;
      newPlayerWallet = roundNgn(curPlayer + newlyPaidOutTotal);

      tx.set(
        userRef,
        {
          playerWallet: newPlayerWallet,
          updatedAt: serverTs
        },
        { merge: true }
      );

      const nowIso = new Date(now).toISOString();
      for (const credit of payoutCredits) {
        if (credit.winPayout <= 0) continue;
        const winTxId = `${roundId}-WIN-${credit.consoleId}`;
        const winTx = {
          id: winTxId,
          userId: caller.canonicalUid,
          type: 'game_win',
          amount: credit.winPayout,
          currency: 'NGN',
          status: 'completed',
          hub: 'GAME_ARENA',
          gameId: 'deepSeaJet',
          roundId,
          consoleId: credit.consoleId,
          multiplier: credit.mult,
          reference: winTxId,
          purpose: `Deep Sea Jet Cashout @ ${credit.mult.toFixed(2)}x (Helm ${credit.consoleId})`,
          createdAtIso: nowIso,
          timestamp: serverTs
        };
        tx.set(db.doc(`transactions/${winTxId}`), winTx, { merge: true });
        tx.set(db.doc(`wallets/${caller.canonicalUid}/transactions/${winTxId}`), winTx, { merge: true });
      }
    }

    if (roundDirty) {
      tx.set(
        roundRef,
        {
          status: nextStatus,
          bets: updatedBets,
          totalPayout: runningTotalPayout,
          updatedAt: serverTs
        },
        { merge: true }
      );
    }

    txResult = {
      round: {
        ...round,
        status: nextStatus,
        bets: updatedBets,
        totalPayout: runningTotalPayout
      },
      manualSettledBet,
      manualAlreadySettled,
      manualMissedCrash,
      newlyPaidOutTotal,
      newPlayerWallet
    };
  });

  if (!txResult) {
    throw new Error('Failed to evaluate Deep Sea Jet round state.');
  }

  if (txResult.newlyPaidOutTotal > 0) {
    await applyServerGameLedgerDelta('deepSeaJet', 0, txResult.newlyPaidOutTotal);
  }

  return txResult;
}

export async function getDsjRoundState(caller: VerifiedGameCaller, roundId: string) {
  const cleanId = String(roundId || '').trim();
  if (!cleanId) throw new Error('roundId is required.');

  const db = getServerDb();
  const snap = await db.doc(`game_rounds/${cleanId}`).get();
  if (!snap?.exists) {
    throw new Error('Round not found.');
  }

  const preRound = snap.data() as DsjRoundRecord;
  if (preRound.gameId !== 'deepSeaJet' || preRound.userId !== caller.canonicalUid) {
    throw new Error('Unauthorized access to this round.');
  }

  const now = Date.now();
  const hasDueAutoCashout = Object.values(preRound.bets || {}).some(
    (b) =>
      b.status === 'diving' &&
      b.isAutoCashout &&
      preRound.crashMultiplier > 1.00 &&
      b.autoCashoutMultiplier <= preRound.crashMultiplier &&
      typeof b.autoCashoutAtMs === 'number' &&
      now >= b.autoCashoutAtMs
  );

  // Fast read-only path while still flying with no due auto-cashouts
  if (preRound.status !== 'crashed' && now < preRound.crashAtMs && !hasDueAutoCashout) {
    const serverMultiplier = computeDsjMultiplierAt(now, preRound.startTime, preRound.crashMultiplier);
    return {
      success: true,
      crashed: false,
      status: 'flying' as const,
      roundId: preRound.roundId,
      serverSeedHash: preRound.serverSeedHash,
      clientSeed: preRound.clientSeed,
      nonce: preRound.nonce,
      startTime: preRound.startTime,
      growthRate: preRound.growthRate || DSJ_GROWTH_RATE,
      serverMultiplier,
      bets: sanitizePublicBets(preRound.bets),
      serverTime: now
    };
  }

  if (preRound.status === 'crashed') {
    return {
      success: true,
      crashed: true,
      status: 'crashed' as const,
      roundId: preRound.roundId,
      crashMultiplier: preRound.crashMultiplier,
      serverSeed: preRound.serverSeed,
      serverSeedHash: preRound.serverSeedHash,
      clientSeed: preRound.clientSeed,
      nonce: preRound.nonce,
      bets: sanitizePublicBets(preRound.bets),
      serverTime: now
    };
  }

  // Crash time reached or auto-cashout due: run atomic settlement transaction
  const evaluated = await syncAndEvaluateRound(caller, cleanId);
  const { round, newPlayerWallet } = evaluated;
  const settledNow = Date.now();

  if (round.status === 'crashed') {
    return {
      success: true,
      crashed: true,
      status: 'crashed' as const,
      roundId: round.roundId,
      crashMultiplier: round.crashMultiplier,
      serverSeed: round.serverSeed,
      serverSeedHash: round.serverSeedHash,
      clientSeed: round.clientSeed,
      nonce: round.nonce,
      bets: sanitizePublicBets(round.bets),
      ...(newPlayerWallet !== undefined ? { newPlayerWallet } : {}),
      serverTime: settledNow
    };
  }

  const serverMultiplier = computeDsjMultiplierAt(settledNow, round.startTime, round.crashMultiplier);
  return {
    success: true,
    crashed: false,
    status: 'flying' as const,
    roundId: round.roundId,
    serverSeedHash: round.serverSeedHash,
    clientSeed: round.clientSeed,
    nonce: round.nonce,
    startTime: round.startTime,
    growthRate: round.growthRate || DSJ_GROWTH_RATE,
    serverMultiplier,
    bets: sanitizePublicBets(round.bets),
    ...(newPlayerWallet !== undefined ? { newPlayerWallet } : {}),
    serverTime: settledNow
  };
}

export async function cashoutDsjHelm(caller: VerifiedGameCaller, roundId: string, consoleId: 1 | 2) {
  const cleanId = String(roundId || '').trim();
  if (!cleanId) throw new Error('roundId is required.');

  const evaluated = await syncAndEvaluateRound(caller, cleanId, consoleId);
  const { round, manualSettledBet, manualAlreadySettled, manualMissedCrash, newPlayerWallet } = evaluated;
  const now = Date.now();

  if (manualMissedCrash) {
    return {
      success: false,
      crashed: true,
      error: 'Hull breached before cashout completed.',
      roundId: round.roundId,
      crashMultiplier: round.crashMultiplier,
      serverSeed: round.serverSeed,
      serverSeedHash: round.serverSeedHash,
      clientSeed: round.clientSeed,
      nonce: round.nonce,
      bets: sanitizePublicBets(round.bets),
      serverTime: now
    };
  }

  if (manualAlreadySettled && manualSettledBet) {
    return {
      success: false,
      alreadySettled: true,
      error: `Helm ${consoleId} already cashed out in this round.`,
      roundId: round.roundId,
      consoleId,
      cashoutMultiplier: manualSettledBet.cashoutMultiplier || 1.0,
      winPayout: manualSettledBet.winAmount || 0,
      bets: sanitizePublicBets(round.bets),
      serverTime: now
    };
  }

  if (!manualSettledBet) {
    throw new Error('Unable to settle cashout.');
  }

  const winPayout = manualSettledBet.winAmount || 0;
  const mult = manualSettledBet.cashoutMultiplier || 1.0;
  const profit = roundNgn(winPayout - manualSettledBet.betAmount);

  return {
    success: true,
    roundId: round.roundId,
    consoleId,
    cashoutMultiplier: mult,
    multiplier: mult,
    winPayout,
    profit,
    isMaxWinCapped: roundNgn(manualSettledBet.betAmount * mult) > winPayout,
    status: 'cashed_out' as const,
    bets: sanitizePublicBets(round.bets),
    ...(newPlayerWallet !== undefined ? { newPlayerWallet } : {}),
    serverTime: now
  };
}

export async function crashDsjRound(caller: VerifiedGameCaller, roundId: string) {
  const cleanId = String(roundId || '').trim();
  if (!cleanId) throw new Error('roundId is required.');

  const evaluated = await syncAndEvaluateRound(caller, cleanId);
  const { round, newPlayerWallet } = evaluated;
  const now = Date.now();

  if (round.status !== 'crashed') {
    const serverMultiplier = computeDsjMultiplierAt(now, round.startTime, round.crashMultiplier);
    return {
      success: true,
      crashed: false,
      status: 'flying' as const,
      roundId: round.roundId,
      serverMultiplier,
      bets: sanitizePublicBets(round.bets),
      serverTime: now
    };
  }

  return {
    success: true,
    crashed: true,
    status: 'crashed' as const,
    roundId: round.roundId,
    serverSeed: round.serverSeed,
    serverSeedHash: round.serverSeedHash,
    clientSeed: round.clientSeed,
    nonce: round.nonce,
    crashMultiplier: round.crashMultiplier,
    bets: sanitizePublicBets(round.bets),
    ...(newPlayerWallet !== undefined ? { newPlayerWallet } : {}),
    timestamp: now,
    serverTime: now
  };
}
