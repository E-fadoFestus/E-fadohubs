import crypto from 'crypto';
import {
  authedDocCreate,
  authedDocGet,
  authedDocPatch,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount
} from './server-firestore.js';
import { applyServerGameLedgerDelta, roundNgn, VerifiedGameCaller } from './game-auth.js';

export const DSJ_MIN_STAKE = 50;
export const DSJ_MAX_STAKE = 10000;
export const DSJ_MAX_WIN_CAP = 100000;
export const DSJ_MAX_CRASH = 100.0;
export const DSJ_MIN_AUTO_CASHOUT = 1.01;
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
  const randomNumber = Math.min(0.999999, Math.max(0, h / e));

  // Exact 97% RTP formula: crashPoint = max(1.00, 0.97 / (1 - randomNumber)), capped at 100.00x
  // Flooring to 2 decimals yields ~3.96% instant 1.00x crashes (inside 3%-5%) and preserves 97% RTP.
  let crashPoint = Math.max(1.00, 0.97 / (1.0 - randomNumber));
  if (crashPoint > DSJ_MAX_CRASH) crashPoint = DSJ_MAX_CRASH;
  return Math.floor(crashPoint * 100) / 100;
}

export function computeDsjDurationMs(crashMultiplier: number): number {
  // Instant 1.00x crash has strictly 0ms duration so nobody can cash out on takeoff
  if (crashMultiplier <= 1.00) return 0;
  const sec = Math.max(0.08, Math.log(crashMultiplier) / DSJ_GROWTH_RATE);
  return Math.round(sec * 1000);
}

export function computeAutoCashoutAtMs(startTime: number, targetMult: number): number {
  const safeMult = Math.min(DSJ_MAX_CRASH, Math.max(DSJ_MIN_AUTO_CASHOUT, targetMult));
  const sec = Math.log(safeMult) / DSJ_GROWTH_RATE;
  return startTime + Math.round(sec * 1000);
}

export function computeDsjMultiplierAt(nowMs: number, startTimeMs: number, crashMultiplier: number): number {
  if (crashMultiplier <= 1.00 || nowMs <= startTimeMs) return 1.00;
  const elapsedSec = Math.max(0, (nowMs - startTimeMs) / 1000);
  const raw = Math.exp(DSJ_GROWTH_RATE * elapsedSec);
  const rounded = Math.max(1.00, Number(raw.toFixed(2)));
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
      ? Number(Math.min(DSJ_MAX_CRASH, Math.max(DSJ_MIN_AUTO_CASHOUT, Number.isFinite(rawAuto) ? rawAuto : 2.0)).toFixed(2))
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

function isFirestoreContentionError(err: any): boolean {
  const msg = String(err?.message || err || '');
  return (
    msg.includes('409') ||
    msg.includes('412') ||
    msg.includes('FAILED_PRECONDITION') ||
    msg.includes('ABORTED')
  );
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
  const rawRoundId = typeof body?.roundId === 'string' ? body.roundId.trim() : '';
  if (rawRoundId) {
    const roundSnap = await authedDocGet(`game_rounds/${rawRoundId}`, caller.idToken);
    if (roundSnap?.exists) {
      const rData = roundSnap.data() || {};
      if (rData.status === 'flying' || rData.status === 'crashed' || Date.now() >= Number(rData.startTime || 0)) {
        throw new Error('Betting is closed once takeoff has started.');
      }
    }
  }
  if (body?.phase === 'flying' || body?.phase === 'diving' || body?.phase === 'crashed') {
    throw new Error('Betting is only allowed before takeoff.');
  }

  const rawAmt = roundNgn(Number(body?.betAmount));
  if (!Number.isFinite(rawAmt) || rawAmt < DSJ_MIN_STAKE || rawAmt > DSJ_MAX_STAKE) {
    throw new Error(`Stake must be between ₦${DSJ_MIN_STAKE.toLocaleString()} and ₦${DSJ_MAX_STAKE.toLocaleString()}.`);
  }

  const [pocketSnap, userSnap] = await Promise.all([
    authedDocGet(`wallets/${caller.canonicalUid}/NGN/depositWallet`, caller.idToken),
    authedDocGet(`users/${caller.canonicalUid}`, caller.idToken)
  ]);

  const pocketBal = pocketSnap?.exists
    ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
    : 0;
  const userData = userSnap?.exists ? userSnap.data() || {} : {};
  const userDeposit = Number(userData.depositWallet ?? 0) || 0;
  const curDeposit = pocketSnap?.exists ? pocketBal : userDeposit;
  const curPlayer = Number(userData.playerWallet || 0) || 0;

  if (roundNgn(curDeposit + curPlayer) < rawAmt) {
    throw new Error('Insufficient NGN wallet balance for this stake.');
  }

  const isAutoCashout = Boolean(body?.isAutoCashout);
  const autoMult = Number(body?.autoCashoutMultiplier ?? 2.0);
  const safeAutoMult = Number(Math.min(DSJ_MAX_CRASH, Math.max(DSJ_MIN_AUTO_CASHOUT, Number.isFinite(autoMult) ? autoMult : 2.0)).toFixed(2));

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
 * - Locks and deducts stake upfront (Admin SDK ACID tx in production; authenticated REST optimistic lock in preview).
 * - NEVER returns crashMultiplier or serverSeed while flying.
 */
async function assertDsjNotPaused(idToken?: string): Promise<void> {
  try {
    if (hasAdminServiceAccount()) {
      const snap = await getServerDb().doc('game_config/status').get();
      if (snap?.exists && snap.data()?.paused?.deepSeaJet === true) {
        throw new Error('GAME_PAUSED:Deep Sea Jet is temporarily paused by admin.');
      }
      return;
    }
    if (idToken) {
      const snap = await authedDocGet('game_config/status', idToken);
      if (snap?.exists && snap.data()?.paused?.deepSeaJet === true) {
        throw new Error('GAME_PAUSED:Deep Sea Jet is temporarily paused by admin.');
      }
    }
  } catch (err: any) {
    if (String(err?.message || '').startsWith('GAME_PAUSED:')) throw err;
  }
}

async function mirrorCrashedDsjPublicHistory(round: DsjRoundRecord, idToken?: string): Promise<void> {
  if (round.status !== 'crashed') return;
  const payload = {
    roundId: round.roundId,
    gameId: 'deepSeaJet',
    crashMultiplier: Number(Number(round.crashMultiplier || 1.0).toFixed(2)),
    serverSeed: String(round.serverSeed || ''),
    serverSeedHash: String(round.serverSeedHash || ''),
    hash: String(round.serverSeedHash || ''),
    clientSeed: String(round.clientSeed || ''),
    nonce: Number(round.nonce || 0),
    timestamp: Number(round.startTime || Date.now()),
    createdAtIso: round.createdAtIso || new Date().toISOString()
  };
  try {
    if (hasAdminServiceAccount()) {
      await getServerDb().doc(`game_public_history/${round.roundId}`).set(payload, { merge: true });
    } else if (idToken) {
      await authedDocPatch(`game_public_history/${round.roundId}`, payload, idToken);
    }
  } catch {
    // Non-fatal in preview if rules lock game_public_history writes without service account
  }
}

export async function startDsjRound(caller: VerifiedGameCaller, body: any) {
  await assertDsjNotPaused(caller.idToken);
  if (body?.phase === 'flying' || body?.phase === 'diving' || body?.phase === 'crashed') {
    throw new Error('Bets are only accepted before takeoff.');
  }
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
  const durationMs = computeDsjDurationMs(crashMultiplier);
  const totalStake = roundNgn(betsInput.reduce((sum, b) => sum + b.betAmount, 0));

  const buildBetsAndRound = (startTime: number, serverTs: any): { betsMap: Record<string, DsjStoredBet>; roundDoc: DsjRoundRecord; nowIso: string } => {
    const crashAtMs = startTime + durationMs;
    const nowIso = new Date(startTime).toISOString();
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

    return { betsMap, roundDoc, nowIso };
  };

  let newDepositBalance = 0;
  let newPlayerBalance = 0;
  let finalStartTime = Date.now();
  let finalBetsMap: Record<string, DsjStoredBet> = {};

  if (hasAdminServiceAccount()) {
    const db = getServerDb();
    const serverTs = getServerTimestamp();

    await db.runTransaction(async (tx: any) => {
      const roundRef = db.doc(`game_rounds/${roundId}`);
      const userRef = db.doc(`users/${caller.canonicalUid}`);
      const pocketRef = db.doc(`wallets/${caller.canonicalUid}/NGN/depositWallet`);
      const adminRef = db.doc('adminStats/global');

      const reads: Promise<any>[] = [tx.get(userRef), tx.get(pocketRef)];
      if (totalStake > 0) reads.push(tx.get(adminRef));
      const [userSnap, pocketSnap, adminSnap] = await Promise.all(reads);

      const userData = userSnap?.exists ? userSnap.data() || {} : {};
      if (launchToken && userData.lastDsjLaunchToken === launchToken) {
        throw new Error('Round already started for this launch.');
      }

      const curPocket = pocketSnap?.exists
        ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
        : Number(userData.depositWallet || 0) || 0;
      const curPlayer = Number(userData.playerWallet || 0) || 0;

      // Instant 1.00x crashes start immediately with zero cushion so no cashout can beat takeoff
      const startTime = crashMultiplier <= 1.00 ? Date.now() : Date.now() + 100;
      finalStartTime = startTime;
      const { betsMap, roundDoc, nowIso } = buildBetsAndRound(startTime, serverTs);
      finalBetsMap = betsMap;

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

        if (adminSnap) {
          const cur = adminSnap.exists ? adminSnap.data() || {} : {};
          const curGw = cur.gameWallets || {};
          tx.set(
            adminRef,
            {
              adminWallet: roundNgn(Number(cur.adminWallet || 0) + totalStake),
              totalHouseGain: roundNgn(Number(cur.totalHouseGain || 0) + totalStake),
              totalPlayers: Number(cur.totalPlayers || 0),
              pendingPayouts: Number(cur.pendingPayouts || 0),
              gameWallets: {
                spinGame: roundNgn(Number(curGw.spinGame || 0)),
                moneyCard: roundNgn(Number(curGw.moneyCard || 0)),
                tradingGame: roundNgn(Number(curGw.tradingGame || 0)),
                equilibrium: roundNgn(Number(curGw.equilibrium || 0)),
                deepSeaJet: roundNgn(Number(curGw.deepSeaJet || 0) + totalStake),
                moneyQuiz: roundNgn(Number(curGw.moneyQuiz || 0))
              },
              lastUpdated: serverTs
            },
            { merge: true }
          );
        }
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

      tx.set(roundRef, roundDoc);
    });
  } else {
    // Authenticated REST path (AI Studio preview without service account)
    const nowDate = new Date();
    const [userSnap, pocketSnap] = await Promise.all([
      authedDocGet(`users/${caller.canonicalUid}`, caller.idToken),
      authedDocGet(`wallets/${caller.canonicalUid}/NGN/depositWallet`, caller.idToken)
    ]);

    const userData = userSnap?.exists ? userSnap.data() || {} : {};
    if (launchToken && userData.lastDsjLaunchToken === launchToken) {
      throw new Error('Round already started for this launch.');
    }

    const curPocket = pocketSnap?.exists
      ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
      : Number(userData.depositWallet || 0) || 0;
    const curPlayer = Number(userData.playerWallet || 0) || 0;

    if (totalStake > 0 && roundNgn(curPocket + curPlayer) < totalStake) {
      throw new Error('INSUFFICIENT FUNDS in NGN Wallet');
    }

    const startTime = crashMultiplier <= 1.00 ? Date.now() : Date.now() + 120;
    finalStartTime = startTime;
    const { betsMap, roundDoc, nowIso } = buildBetsAndRound(startTime, nowDate);
    finalBetsMap = betsMap;

    if (totalStake > 0) {
      const deductDeposit = roundNgn(Math.min(curPocket, totalStake));
      const deductPlayer = roundNgn(totalStake - deductDeposit);
      newDepositBalance = roundNgn(curPocket - deductDeposit);
      newPlayerBalance = roundNgn(curPlayer - deductPlayer);

      // Lock user wallet + launchToken atomically with expectedUpdateTime first
      await authedDocPatch(
        `users/${caller.canonicalUid}`,
        {
          depositWallet: newDepositBalance,
          playerWallet: newPlayerBalance,
          ...(launchToken ? { lastDsjLaunchToken: launchToken } : {}),
          updatedAt: nowDate
        },
        caller.idToken,
        userSnap.exists ? userSnap.updateTime : undefined
      );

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
        authedDocCreate(`game_rounds/${roundId}`, roundDoc, caller.idToken)
      ]);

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
        timestamp: nowDate
      };
      await Promise.allSettled([
        authedDocCreate(`transactions/${betTxId}`, betTx, caller.idToken),
        authedDocCreate(`wallets/${caller.canonicalUid}/transactions/${betTxId}`, betTx, caller.idToken)
      ]);

      void applyServerGameLedgerDelta('deepSeaJet', totalStake, 0);
    } else {
      newDepositBalance = curPocket;
      newPlayerBalance = curPlayer;
      if (launchToken) {
        await authedDocPatch(
          `users/${caller.canonicalUid}`,
          { lastDsjLaunchToken: launchToken, updatedAt: nowDate },
          caller.idToken,
          userSnap.exists ? userSnap.updateTime : undefined
        );
      }
      await authedDocCreate(`game_rounds/${roundId}`, roundDoc, caller.idToken);
    }
  }

  return {
    success: true,
    roundId,
    serverSeedHash,
    clientSeed,
    nonce,
    startTime: finalStartTime,
    serverTime: Date.now(),
    growthRate: DSJ_GROWTH_RATE,
    status: 'flying' as const,
    totalStake,
    bets: sanitizePublicBets(finalBetsMap),
    newDepositBalance,
    newPlayerBalance
  };
}

function evaluateRoundTransition(
  round: DsjRoundRecord,
  now: number,
  manualCashoutConsoleId?: 1 | 2
) {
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
    } else if (
      target.status === 'crashed' ||
      round.crashMultiplier <= 1.00 ||
      now >= round.crashAtMs ||
      round.status === 'crashed'
    ) {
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

  // 3. Transition round to crashed immediately on instant 1.00x or once server time passes crashAtMs
  let nextStatus = round.status;
  if ((round.crashMultiplier <= 1.00 || now >= round.crashAtMs) && round.status !== 'crashed') {
    nextStatus = 'crashed';
    for (const key of Object.keys(updatedBets)) {
      if (updatedBets[key].status === 'diving') {
        updatedBets[key] = { ...updatedBets[key], status: 'crashed' };
      }
    }
    roundDirty = true;
  }

  return {
    updatedBets,
    runningTotalPayout,
    newlyPaidOutTotal,
    roundDirty,
    payoutCredits,
    nextStatus,
    manualSettledBet,
    manualAlreadySettled,
    manualMissedCrash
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
  if (hasAdminServiceAccount()) {
    const db = getServerDb();
    const roundRef = db.doc(`game_rounds/${roundId}`);
    const adminRef = db.doc('adminStats/global');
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
      const evalRes = evaluateRoundTransition(round, now, manualCashoutConsoleId);

      let newPlayerWallet: number | undefined;
      if (evalRes.newlyPaidOutTotal > 0) {
        const userRef = db.doc(`users/${caller.canonicalUid}`);
        const [userSnap, adminSnap] = await Promise.all([tx.get(userRef), tx.get(adminRef)]);
        const userData = userSnap?.exists ? userSnap.data() || {} : {};
        const curPlayer = Number(userData.playerWallet || 0) || 0;
        newPlayerWallet = roundNgn(curPlayer + evalRes.newlyPaidOutTotal);

        tx.set(
          userRef,
          {
            playerWallet: newPlayerWallet,
            updatedAt: serverTs
          },
          { merge: true }
        );

        const nowIso = new Date(now).toISOString();
        for (const credit of evalRes.payoutCredits) {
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

        if (adminSnap) {
          const cur = adminSnap.exists ? adminSnap.data() || {} : {};
          const curGw = cur.gameWallets || {};
          tx.set(
            adminRef,
            {
              adminWallet: roundNgn(Number(cur.adminWallet || 0) - evalRes.newlyPaidOutTotal),
              totalHouseGain: roundNgn(Number(cur.totalHouseGain || 0) - evalRes.newlyPaidOutTotal),
              totalPlayers: Number(cur.totalPlayers || 0),
              pendingPayouts: Number(cur.pendingPayouts || 0),
              gameWallets: {
                spinGame: roundNgn(Number(curGw.spinGame || 0)),
                moneyCard: roundNgn(Number(curGw.moneyCard || 0)),
                tradingGame: roundNgn(Number(curGw.tradingGame || 0)),
                equilibrium: roundNgn(Number(curGw.equilibrium || 0)),
                deepSeaJet: roundNgn(Number(curGw.deepSeaJet || 0) - evalRes.newlyPaidOutTotal),
                moneyQuiz: roundNgn(Number(curGw.moneyQuiz || 0))
              },
              lastUpdated: serverTs
            },
            { merge: true }
          );
        }
      }

      if (evalRes.roundDirty) {
        tx.set(
          roundRef,
          {
            status: evalRes.nextStatus,
            bets: evalRes.updatedBets,
            totalPayout: evalRes.runningTotalPayout,
            updatedAt: serverTs
          },
          { merge: true }
        );
      }

      txResult = {
        round: {
          ...round,
          status: evalRes.nextStatus,
          bets: evalRes.updatedBets,
          totalPayout: evalRes.runningTotalPayout
        },
        manualSettledBet: evalRes.manualSettledBet,
        manualAlreadySettled: evalRes.manualAlreadySettled,
        manualMissedCrash: evalRes.manualMissedCrash,
        newlyPaidOutTotal: evalRes.newlyPaidOutTotal,
        newPlayerWallet
      };
    });

    if (!txResult) {
      throw new Error('Failed to evaluate Deep Sea Jet round state.');
    }
    const finalTxResult = txResult as {
      round: DsjRoundRecord;
      manualSettledBet?: DsjStoredBet;
      manualAlreadySettled?: boolean;
      manualMissedCrash?: boolean;
      newlyPaidOutTotal: number;
      newPlayerWallet?: number;
    };
    if (finalTxResult.round.status === 'crashed') {
      void mirrorCrashedDsjPublicHistory(finalTxResult.round);
    }
    return finalTxResult;
  }

  // Authenticated REST optimistic concurrency path (AI Studio preview without service account)
  for (let attempt = 0; attempt < 4; attempt++) {
    const snap = await authedDocGet(`game_rounds/${roundId}`, caller.idToken);
    if (!snap?.exists) {
      throw new Error('Round not found.');
    }

    const round = snap.data() as DsjRoundRecord;
    if (round.gameId !== 'deepSeaJet' || round.userId !== caller.canonicalUid) {
      throw new Error('Unauthorized access to this round.');
    }

    const now = Date.now();
    const evalRes = evaluateRoundTransition(round, now, manualCashoutConsoleId);
    const nowDate = new Date(now);

    if (evalRes.roundDirty) {
      try {
        await authedDocPatch(
          `game_rounds/${roundId}`,
          {
            status: evalRes.nextStatus,
            bets: evalRes.updatedBets,
            totalPayout: evalRes.runningTotalPayout,
            updatedAt: nowDate
          },
          caller.idToken,
          snap.updateTime
        );
      } catch (patchErr: any) {
        if (isFirestoreContentionError(patchErr) && attempt < 3) {
          await new Promise((r) => setTimeout(r, 25 + attempt * 20));
          continue;
        }
        throw patchErr;
      }
    }

    let newPlayerWallet: number | undefined;
    if (evalRes.newlyPaidOutTotal > 0) {
      for (let uAttempt = 0; uAttempt < 4; uAttempt++) {
        const userSnap = await authedDocGet(`users/${caller.canonicalUid}`, caller.idToken);
        const userData = userSnap?.exists ? userSnap.data() || {} : {};
        const curPlayer = Number(userData.playerWallet || 0) || 0;
        newPlayerWallet = roundNgn(curPlayer + evalRes.newlyPaidOutTotal);
        try {
          await authedDocPatch(
            `users/${caller.canonicalUid}`,
            { playerWallet: newPlayerWallet, updatedAt: nowDate },
            caller.idToken,
            userSnap.exists ? userSnap.updateTime : undefined
          );
          break;
        } catch (uErr: any) {
          if (isFirestoreContentionError(uErr) && uAttempt < 3) {
            await new Promise((r) => setTimeout(r, 25 + uAttempt * 20));
            continue;
          }
          throw uErr;
        }
      }

      const nowIso = nowDate.toISOString();
      await Promise.allSettled(
        evalRes.payoutCredits
          .filter((c) => c.winPayout > 0)
          .flatMap((credit) => {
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
              timestamp: nowDate
            };
            return [
              authedDocCreate(`transactions/${winTxId}`, winTx, caller.idToken),
              authedDocCreate(`wallets/${caller.canonicalUid}/transactions/${winTxId}`, winTx, caller.idToken)
            ];
          })
      );

      void applyServerGameLedgerDelta('deepSeaJet', 0, evalRes.newlyPaidOutTotal);
    }

    const settledRound: DsjRoundRecord = {
      ...round,
      status: evalRes.nextStatus,
      bets: evalRes.updatedBets,
      totalPayout: evalRes.runningTotalPayout
    };
    if (settledRound.status === 'crashed' && evalRes.roundDirty) {
      void mirrorCrashedDsjPublicHistory(settledRound, caller.idToken);
    }

    return {
      round: settledRound,
      manualSettledBet: evalRes.manualSettledBet,
      manualAlreadySettled: evalRes.manualAlreadySettled,
      manualMissedCrash: evalRes.manualMissedCrash,
      newlyPaidOutTotal: evalRes.newlyPaidOutTotal,
      newPlayerWallet
    };
  }

  throw new Error('Failed to evaluate Deep Sea Jet round state.');
}

export async function getDsjRoundState(caller: VerifiedGameCaller, roundId: string) {
  const cleanId = String(roundId || '').trim();
  if (!cleanId) throw new Error('roundId is required.');

  const snap = await authedDocGet(`game_rounds/${cleanId}`, caller.idToken);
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

  // Fast read-only path while still flying with no due auto-cashouts and not an instant 1.00x crash
  if (
    preRound.status !== 'crashed' &&
    preRound.crashMultiplier > 1.00 &&
    now < preRound.crashAtMs &&
    !hasDueAutoCashout
  ) {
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

  // Crash time reached or auto-cashout due: run atomic settlement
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

export interface DsjPublicHistoryItem {
  roundId: string;
  crashMultiplier: number;
  serverSeed: string;
  serverSeedHash: string;
  hash: string;
  clientSeed: string;
  nonce: number;
  timestamp: number;
}

/**
 * Returns the last N (default 20) real crashed Deep Sea Jet rounds from Firestore.
 * NEVER returns flying rounds, serverSeed, or crashMultiplier for unsettled rounds.
 */
export async function getDsjHistory(limitCount = 20): Promise<DsjPublicHistoryItem[]> {
  const safeLimit = Math.min(50, Math.max(1, Math.floor(Number(limitCount) || 20)));
  const db = getServerDb();
  const crashed: DsjPublicHistoryItem[] = [];

  try {
    const publicSnap = await db.collection('game_public_history').where('gameId', '==', 'deepSeaJet').get();
    for (const docSnap of publicSnap?.docs || []) {
      const data = docSnap?.data ? docSnap.data() : {};
      const crashMult = Number(data.crashMultiplier);
      if (!Number.isFinite(crashMult) || crashMult < 1.0) continue;
      const ts = Number(data.timestamp || Date.parse(data.createdAtIso || '') || 0);
      const seedHash = String(data.serverSeedHash || data.hash || '');
      crashed.push({
        roundId: String(data.roundId || docSnap.id),
        crashMultiplier: Number(crashMult.toFixed(2)),
        serverSeed: String(data.serverSeed || ''),
        serverSeedHash: seedHash,
        hash: seedHash,
        clientSeed: String(data.clientSeed || ''),
        nonce: Number(data.nonce || 0),
        timestamp: ts
      });
    }
  } catch {
    // Public history collection may be empty on first boot
  }

  // Fallback to game_rounds ONLY when server has Admin SDK service account (never unauthenticated browser reads)
  if (crashed.length === 0 && hasAdminServiceAccount()) {
    const snap = await db.collection('game_rounds').where('gameId', '==', 'deepSeaJet').get();
    for (const docSnap of snap?.docs || []) {
      const data = docSnap?.data ? docSnap.data() : {};
      if (data?.status !== 'crashed') continue;
      const crashMult = Number(data.crashMultiplier);
      if (!Number.isFinite(crashMult) || crashMult < 1.0) continue;
      const ts = Number(data.startTime || Date.parse(data.createdAtIso || '') || 0);
      const seedHash = String(data.serverSeedHash || '');
      crashed.push({
        roundId: String(data.roundId || docSnap.id),
        crashMultiplier: Number(crashMult.toFixed(2)),
        serverSeed: String(data.serverSeed || ''),
        serverSeedHash: seedHash,
        hash: seedHash,
        clientSeed: String(data.clientSeed || ''),
        nonce: Number(data.nonce || 0),
        timestamp: ts
      });
    }
  }

  crashed.sort((a, b) => b.timestamp - a.timestamp);
  return crashed.slice(0, safeLimit);
}

export function getLagosDateKey(ms = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(ms));
}

export interface DsjAdminStatsToday {
  dateLagos: string;
  totalBetToday: number;
  totalPayoutToday: number;
  ceoProfitToday: number;
  actualRtpToday: number;
  roundsCount: number;
  crashedRoundsCount: number;
  instantCrashCount: number;
  biggestWin: number;
  rtpTargetPercent: number;
  minStake: number;
  maxStake: number;
  maxWinCap: number;
  maxCrashMultiplier: number;
}

/**
 * Read-only today's Deep Sea Jet analytics (Africa/Lagos day) for Admin/CEO Portal.
 * Provides zero controls to modify or manually crash any round.
 */
export async function getDsjAdminStatsToday(): Promise<DsjAdminStatsToday> {
  const todayKey = getLagosDateKey();
  const db = getServerDb();
  const snap = await db.collection('game_rounds').where('gameId', '==', 'deepSeaJet').get();

  let totalBetToday = 0;
  let totalPayoutToday = 0;
  let roundsCount = 0;
  let crashedRoundsCount = 0;
  let instantCrashCount = 0;
  let biggestWin = 0;

  for (const docSnap of snap?.docs || []) {
    const data = docSnap?.data ? docSnap.data() : {};
    const roundMs = Number(data.startTime || Date.parse(data.createdAtIso || '') || 0);
    if (!Number.isFinite(roundMs) || roundMs <= 0) continue;
    if (getLagosDateKey(roundMs) !== todayKey) continue;

    roundsCount += 1;
    totalBetToday = roundNgn(totalBetToday + (Number(data.totalStake) || 0));
    const roundPayout = Number(data.totalPayout) || 0;
    totalPayoutToday = roundNgn(totalPayoutToday + roundPayout);

    if (data.status === 'crashed') {
      crashedRoundsCount += 1;
      if (Number(data.crashMultiplier) <= 1.0) {
        instantCrashCount += 1;
      }
    }

    const betsObj = data.bets && typeof data.bets === 'object' ? data.bets : {};
    let roundMaxBetWin = 0;
    for (const bet of Object.values(betsObj) as any[]) {
      const w = Number(bet?.winAmount || 0);
      if (w > roundMaxBetWin) roundMaxBetWin = w;
    }
    const candidateWin = Math.max(roundMaxBetWin, roundPayout);
    if (candidateWin > biggestWin) biggestWin = roundNgn(candidateWin);
  }

  const ceoProfitToday = roundNgn(totalBetToday - totalPayoutToday);
  const actualRtpToday = totalBetToday > 0 ? Number(((totalPayoutToday / totalBetToday) * 100).toFixed(2)) : 0;

  return {
    dateLagos: todayKey,
    totalBetToday,
    totalPayoutToday,
    ceoProfitToday,
    actualRtpToday,
    roundsCount,
    crashedRoundsCount,
    instantCrashCount,
    biggestWin,
    rtpTargetPercent: 97,
    minStake: DSJ_MIN_STAKE,
    maxStake: DSJ_MAX_STAKE,
    maxWinCap: DSJ_MAX_WIN_CAP,
    maxCrashMultiplier: DSJ_MAX_CRASH
  };
}

