import crypto from 'crypto';
import type express from 'express';
import { getServerDb } from './server-firestore.js';
import { verifyBearerUser } from './wallet-security.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';

// ============================================================================
// EFADO NEXUS GROWTH ENGINE — REAL PRODUCTION SERVER MODULE
// Covers: Moments (24h), Daily Earn Card (Africa/Lagos reset), Coins Wallet
// (Pending -> Available 24h, server-side only), Rapid Invite Loop (anti-fake
// device check + 3 real actions + profile photo), Sponsored Tasks (CEO profit
// auto-calc + sponsorPaid lock), Boost Post (24h), Weekly Leaderboard (Top 5),
// Anti-Spam (<3 words / duplicate), 300/day free cap, Max 3 Earn notifs/day.
// ============================================================================

export const EFADO_COINS_DAILY_FREE_CAP = 300;
export const EFADO_MOMENT_TTL_MS = 24 * 60 * 60 * 1000;
export const EFADO_COIN_UNLOCK_MS = 24 * 60 * 60 * 1000;
export const EFADO_BOOST_DURATION_MS = 24 * 60 * 60 * 1000;
export const EFADO_BOOST_COST = 500;
export const EFADO_MAX_EARN_NOTIFS_PER_DAY = 3;

export const TASK_REWARDS = {
  POST: 50,
  COMMENTS_5: 30,
  MOMENT: 30,
  CHATS_2: 20,
  INVITE_INVITER: 200,
  INVITE_NEW_USER: 100,
} as const;

const ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

export function currentNigeriaDateKey(nowMs = Date.now()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lagos',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(nowMs));
  } catch {
    return new Date(nowMs + 3600 * 1000).toISOString().slice(0, 10);
  }
}

export function currentNigeriaWeekKey(nowMs = Date.now()): string {
  const dateStr = currentNigeriaDateKey(nowMs);
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function previousNigeriaDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) - 1));
  return dt.toISOString().slice(0, 10);
}

export function sanitizeId(raw: unknown, maxLen = 80): string {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, maxLen);
}

export function normalizeInviteUsername(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 40);
}

export function normalizeSpamText(raw: unknown): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text: string): number {
  const norm = normalizeSpamText(text);
  if (!norm) return 0;
  return norm.split(' ').filter(Boolean).length;
}

export function hashText(text: string): string {
  return crypto.createHash('sha256').update(normalizeSpamText(text)).digest('hex').slice(0, 24);
}

export function hashDeviceId(deviceId: string): string {
  const clean = String(deviceId || '').trim().slice(0, 180);
  if (!clean || clean.length < 6) return '';
  return `dev_${crypto.createHash('sha256').update(`efado_dev:${clean}`).digest('hex').slice(0, 28)}`;
}

export function isValidSafeUrl(raw: unknown): boolean {
  const s = String(raw || '').trim();
  if (!s) return true;
  if (s.startsWith('data:image/')) return s.length <= 2_200_000;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function computeSponsoredBudget(input: {
  totalBudgetPaid: unknown;
  rewardPerUser: unknown;
  maxUsers: unknown;
}) {
  const totalBudgetPaid = Math.max(0, Math.round(Number(input.totalBudgetPaid || 0)));
  const rewardPerUser = Math.max(0, Math.round(Number(input.rewardPerUser || 0)));
  const maxUsers = Math.max(0, Math.floor(Number(input.maxUsers || 0)));
  const userPool = rewardPerUser * maxUsers;
  const ceoProfit = totalBudgetPaid - userPool;
  return { totalBudgetPaid, rewardPerUser, maxUsers, userPool, ceoProfit };
}

export function isSpamAction(text: string, recentHashes: string[] = []): { spam: boolean; reason?: string } {
  const wc = countWords(text);
  if (wc < 3) {
    return { spam: true, reason: 'LESS_THAN_3_WORDS' };
  }
  const h = hashText(text);
  if (recentHashes.includes(h)) {
    return { spam: true, reason: 'DUPLICATE_TEXT' };
  }
  return { spam: false };
}

async function resolveAdminCaller(req: express.Request): Promise<{ email: string } | null> {
  const boss = await verifyAnyBossAdminRequest(req, false).catch(() => null);
  if (boss?.email) {
    return { email: boss.email };
  }
  const bearer = await verifyBearerUser(req).catch(() => null);
  if (bearer?.email && ADMIN_EMAILS.has(bearer.email.toLowerCase())) {
    return { email: bearer.email };
  }
  return null;
}

async function resolveRequestUser(req: express.Request): Promise<{ uid: string; email?: string; name?: string } | null> {
  const bearer = await verifyBearerUser(req).catch(() => null);
  if (bearer?.uid) {
    return { uid: bearer.uid, email: bearer.email, name: bearer.name };
  }
  return null;
}

function getSafeDb() {
  return getServerDb();
}

async function sendEarnNotification(params: {
  userId: string;
  type: 'moment' | 'sponsored_task' | 'earn_card_4_5' | 'invite_pending';
  title: string;
  message: string;
  link?: string;
}): Promise<boolean> {
  const safeUid = sanitizeId(params.userId);
  if (!safeUid || safeUid === 'guest-preview') return false;
  const dateKey = currentNigeriaDateKey();
  const dailyId = `${safeUid}_${dateKey}`;
  const db = getSafeDb();
  try {
    const dailyRef = db.collection('efado_earn_daily').doc(dailyId);
    const snap = await dailyRef.get().catch(() => null);
    const daily = snap?.exists ? snap.data() || {} : {};
    const sent = Number(daily.earnNotificationsSent || 0);
    if (sent >= EFADO_MAX_EARN_NOTIFS_PER_DAY) return false;

    const nowIso = new Date().toISOString();
    await db.collection('efado_notifications').add({
      userId: safeUid,
      recipientId: safeUid,
      title: params.title,
      message: params.message,
      type: 'earn',
      earnType: params.type,
      link: params.link || '/nexus-hub',
      isRead: false,
      createdAt: nowIso,
      createdAtMs: Date.now(),
    });
    await dailyRef.set(
      {
        userId: safeUid,
        dateKey,
        earnNotificationsSent: sent + 1,
        updatedAtMs: Date.now(),
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export interface CoinsAccountState {
  userId: string;
  availableCoins: number;
  pendingCoins: number;
  totalEarnedCoins: number;
  totalSpentCoins: number;
  weeklyCoins: number;
  weekKey: string;
  earnBanned: boolean;
  earnBanReason: string;
  displayName: string;
  photoURL: string;
}

async function getCoinsAccountAndUnlock(userId: string, meta?: { displayName?: string; photoURL?: string }): Promise<CoinsAccountState> {
  const safeUid = sanitizeId(userId);
  const weekKey = currentNigeriaWeekKey();
  const db = getSafeDb();
  const ref = db.collection('efado_coins').doc(safeUid);
  const snap = await ref.get().catch(() => null);
  const raw = snap?.exists ? snap.data() || {} : {};

  let availableCoins = Math.max(0, Math.round(Number(raw.availableCoins || 0)));
  let pendingCoins = Math.max(0, Math.round(Number(raw.pendingCoins || 0)));
  const totalEarnedCoins = Math.max(0, Math.round(Number(raw.totalEarnedCoins || 0)));
  const totalSpentCoins = Math.max(0, Math.round(Number(raw.totalSpentCoins || 0)));
  let weeklyCoins = raw.weekKey === weekKey ? Math.max(0, Math.round(Number(raw.weeklyCoins || 0))) : 0;
  const earnBanned = Boolean(raw.earnBanned);
  const earnBanReason = String(raw.earnBanReason || '');
  const displayName = String(meta?.displayName || raw.displayName || '').slice(0, 80);
  const photoURL = String(meta?.photoURL || raw.photoURL || '').slice(0, 500);

  // Auto-unlock mature pending coin history entries (24h elapsed)
  let unlockedAmount = 0;
  const nowMs = Date.now();
  try {
    const histSnap = await ref.collection('history').get();
    for (const d of histSnap.docs) {
      const h = d.data() || {};
      if (h.status === 'pending' && Number(h.unlockAtMs || 0) > 0 && Number(h.unlockAtMs) <= nowMs && Number(h.amount || 0) > 0) {
        const amt = Math.round(Number(h.amount));
        unlockedAmount += amt;
        await d.ref.set(
          {
            status: 'available',
            unlockedAtMs: nowMs,
            unlockedAtIso: new Date(nowMs).toISOString(),
          },
          { merge: true }
        );
      }
    }
  } catch {
    // Non-fatal
  }

  if (unlockedAmount > 0 || !snap?.exists || raw.weekKey !== weekKey || (meta?.displayName && meta.displayName !== raw.displayName)) {
    availableCoins += unlockedAmount;
    pendingCoins = Math.max(0, pendingCoins - unlockedAmount);
    await ref
      .set(
        {
          userId: safeUid,
          availableCoins,
          pendingCoins,
          totalEarnedCoins,
          totalSpentCoins,
          weeklyCoins,
          weekKey,
          earnBanned,
          earnBanReason,
          displayName,
          photoURL,
          updatedAtMs: nowMs,
        },
        { merge: true }
      )
      .catch(() => {});
  }

  return {
    userId: safeUid,
    availableCoins,
    pendingCoins,
    totalEarnedCoins,
    totalSpentCoins,
    weeklyCoins,
    weekKey,
    earnBanned,
    earnBanReason,
    displayName,
    photoURL,
  };
}

export async function creditCoinsServerSide(params: {
  userId: string;
  amount: number;
  category:
    | 'daily_post'
    | 'daily_comments'
    | 'daily_moment'
    | 'daily_chats'
    | 'invite_inviter'
    | 'invite_new_user'
    | 'sponsored_task'
    | 'intention_step';
  label: string;
  pending: boolean;
  unlockDelayMs?: number;
  sponsored?: boolean;
  referenceId?: string;
  meta?: { displayName?: string; photoURL?: string };
  historyId?: string;
}): Promise<{ credited: boolean; amount: number; reason?: string; state: CoinsAccountState }> {
  const safeUid = sanitizeId(params.userId);
  const amt = Math.max(0, Math.round(Number(params.amount || 0)));
  const state = await getCoinsAccountAndUnlock(safeUid, params.meta);

  if (!amt) return { credited: false, amount: 0, reason: 'ZERO_AMOUNT', state };
  if (state.earnBanned) {
    return { credited: false, amount: 0, reason: 'EARN_BANNED', state };
  }

  const db = getSafeDb();
  if (params.historyId) {
    const existingRef = db.collection('efado_coins').doc(safeUid).collection('history').doc(params.historyId);
    const existingSnap = await existingRef.get().catch(() => null);
    if (existingSnap?.exists) {
      return { credited: false, amount: 0, reason: 'ALREADY_AWARDED', state };
    }
  }

  const dateKey = currentNigeriaDateKey();
  const dailyRef = db.collection('efado_earn_daily').doc(`${safeUid}_${dateKey}`);
  const dailySnap = await dailyRef.get().catch(() => null);
  const daily = dailySnap?.exists ? dailySnap.data() || {} : {};

  // Daily free coin cap = 300 Coins/day (sponsored tasks are separate!)
  let finalAmt = amt;
  if (!params.sponsored) {
    const freeEarnedToday = Math.max(0, Math.round(Number(daily.freeCoinsEarnedToday || 0)));
    const remainingCap = Math.max(0, EFADO_COINS_DAILY_FREE_CAP - freeEarnedToday);
    if (remainingCap <= 0) {
      return { credited: false, amount: 0, reason: 'DAILY_FREE_CAP_REACHED', state };
    }
    finalAmt = Math.min(amt, remainingCap);
  }

  const nowMs = Date.now();
  const unlockAtMs = params.pending ? nowMs + (params.unlockDelayMs ?? EFADO_COIN_UNLOCK_MS) : nowMs;
  const histRef = params.historyId
    ? db.collection('efado_coins').doc(safeUid).collection('history').doc(params.historyId)
    : db.collection('efado_coins').doc(safeUid).collection('history').doc();

  await histRef.set({
    id: histRef.id,
    userId: safeUid,
    type: 'credit',
    category: params.category,
    label: params.label,
    amount: finalAmt,
    status: params.pending ? 'pending' : 'available',
    sponsored: Boolean(params.sponsored),
    referenceId: params.referenceId || '',
    createdAtMs: nowMs,
    createdAtIso: new Date(nowMs).toISOString(),
    unlockAtMs,
    dateKey,
  });

  const nextAvailable = params.pending ? state.availableCoins : state.availableCoins + finalAmt;
  const nextPending = params.pending ? state.pendingCoins + finalAmt : state.pendingCoins;
  const nextTotal = state.totalEarnedCoins + finalAmt;
  const nextWeekly = state.weeklyCoins + finalAmt;

  await db.collection('efado_coins').doc(safeUid).set(
    {
      userId: safeUid,
      availableCoins: nextAvailable,
      pendingCoins: nextPending,
      totalEarnedCoins: nextTotal,
      weeklyCoins: nextWeekly,
      weekKey: currentNigeriaWeekKey(nowMs),
      displayName: state.displayName || params.meta?.displayName || 'EFADO Member',
      photoURL: state.photoURL || params.meta?.photoURL || '',
      updatedAtMs: nowMs,
    },
    { merge: true }
  );

  if (!params.sponsored) {
    const freeEarnedToday = Math.max(0, Math.round(Number(daily.freeCoinsEarnedToday || 0)));
    await dailyRef.set(
      {
        userId: safeUid,
        dateKey,
        freeCoinsEarnedToday: freeEarnedToday + finalAmt,
        updatedAtMs: nowMs,
      },
      { merge: true }
    );
  }

  return {
    credited: true,
    amount: finalAmt,
    state: {
      ...state,
      availableCoins: nextAvailable,
      pendingCoins: nextPending,
      totalEarnedCoins: nextTotal,
      weeklyCoins: nextWeekly,
    },
  };
}

async function registerDeviceForEarn(userId: string, deviceId?: string): Promise<{ allowed: boolean; ownerUid?: string }> {
  const hash = hashDeviceId(deviceId || '');
  if (!hash) return { allowed: true };
  const safeUid = sanitizeId(userId);
  const db = getSafeDb();
  const ref = db.collection('efado_earn_devices').doc(hash);
  try {
    const snap = await ref.get().catch(() => null);
    if (snap?.exists) {
      const existing = String(snap.data()?.userId || '');
      if (existing && existing !== safeUid) {
        return { allowed: false, ownerUid: existing };
      }
      return { allowed: true, ownerUid: existing };
    }
    await ref.set({
      deviceHash: hash,
      userId: safeUid,
      registeredAtMs: Date.now(),
    });
    return { allowed: true, ownerUid: safeUid };
  } catch {
    return { allowed: true };
  }
}

async function getDailyProgressDoc(userId: string, nowMs = Date.now()) {
  const safeUid = sanitizeId(userId);
  const dateKey = currentNigeriaDateKey(nowMs);
  const db = getSafeDb();
  const ref = db.collection('efado_earn_daily').doc(`${safeUid}_${dateKey}`);
  const snap = await ref.get().catch(() => null);
  const d = snap?.exists ? snap.data() || {} : {};
  return {
    dateKey,
    userId: safeUid,
    freeCoinsEarnedToday: Math.max(0, Math.round(Number(d.freeCoinsEarnedToday || 0))),
    dailyFreeCap: EFADO_COINS_DAILY_FREE_CAP,
    postDone: Boolean(d.postDone),
    commentsDone: Boolean(d.commentsDone),
    commentedPostIds: Array.isArray(d.commentedPostIds) ? (d.commentedPostIds as string[]) : [],
    momentDone: Boolean(d.momentDone),
    chatsDone: Boolean(d.chatsDone),
    chattedFriendIds: Array.isArray(d.chattedFriendIds) ? (d.chattedFriendIds as string[]) : [],
    inviteDone: Boolean(d.inviteDone),
    recentTextHashes: Array.isArray(d.recentTextHashes) ? (d.recentTextHashes as string[]) : [],
    earnNotificationsSent: Math.max(0, Number(d.earnNotificationsSent || 0)),
    notified4of5: Boolean(d.notified4of5),
  };
}

async function bumpStreakIfEligible(userId: string, dateKey: string): Promise<number> {
  const safeUid = sanitizeId(userId);
  const db = getSafeDb();
  const ref = db.collection('efado_earn_streaks').doc(safeUid);
  const snap = await ref.get().catch(() => null);
  const s = snap?.exists ? snap.data() || {} : {};
  const lastDate = String(s.lastActiveDateKey || '');
  let count = Math.max(0, Number(s.streakDays || 0));
  if (lastDate === dateKey) return count || 1;
  const prev = previousNigeriaDateKey(dateKey);
  count = lastDate === prev ? count + 1 : 1;
  await ref
    .set(
      {
        userId: safeUid,
        streakDays: count,
        lastActiveDateKey: dateKey,
        updatedAtMs: Date.now(),
      },
      { merge: true }
    )
    .catch(() => {});
  return count;
}

async function checkAndAdvanceInviteProgress(userId: string): Promise<{ completed: boolean; pending: boolean }> {
  const safeUid = sanitizeId(userId);
  const db = getSafeDb();
  try {
    const invSnap = await db.collection('efado_earn_invites').doc(`inv_${safeUid}`).get().catch(() => null);
    if (!invSnap?.exists) return { completed: false, pending: false };
    const inv = invSnap.data() || {};
    if (inv.status === 'completed') return { completed: true, pending: false };
    if (inv.status !== 'pending') return { completed: false, pending: false };

    // Count real actions across lifetime doc
    const userSnap = await db.collection('users').doc(safeUid).get().catch(() => null);
    const uData = userSnap?.exists ? userSnap.data() || {} : {};
    const hasProfilePhoto = Boolean(uData.photoURL || inv.hasProfilePhoto);
    const postsCount = Number(inv.postsCount || 0);
    const momentsCount = Number(inv.momentsCount || 0);
    const commentsCount = Number(inv.commentsCount || 0);
    const chatsCount = Number(inv.chatsCount || 0);

    const hasPostOrMoment = postsCount >= 1 || momentsCount >= 1;
    const hasTwoEngage = commentsCount + chatsCount >= 2;
    const qualified = hasProfilePhoto && hasPostOrMoment && hasTwoEngage;

    if (!qualified) {
      await invSnap.ref.set({ hasProfilePhoto, updatedAtMs: Date.now() }, { merge: true }).catch(() => {});
      return { completed: false, pending: true };
    }

    const nowMs = Date.now();
    await invSnap.ref.set(
      {
        status: 'completed',
        hasProfilePhoto: true,
        completedAtMs: nowMs,
        updatedAtMs: nowMs,
      },
      { merge: true }
    );

    const inviterId = sanitizeId(inv.inviterId);
    // Unlock pending invite history rows -> schedule 24h unlock into Available Coins
    if (inviterId) {
      await db
        .collection('efado_coins')
        .doc(inviterId)
        .collection('history')
        .doc(`inv_inviter_${safeUid}`)
        .set(
          {
            status: 'pending',
            label: `Invite qualified (${inv.newUserName || 'friend'}) — unlocks in 24h`,
            unlockAtMs: nowMs + EFADO_COIN_UNLOCK_MS,
          },
          { merge: true }
        )
        .catch(() => {});
    }
    await db
      .collection('efado_coins')
      .doc(safeUid)
      .collection('history')
      .doc(`inv_newuser_${safeUid}`)
      .set(
        {
          status: 'pending',
          label: 'Welcome invite bonus qualified — unlocks in 24h',
          unlockAtMs: nowMs + EFADO_COIN_UNLOCK_MS,
        },
        { merge: true }
      )
      .catch(() => {});

    return { completed: true, pending: false };
  } catch {
    return { completed: false, pending: false };
  }
}

export function registerNexusGrowthRoutes(app: express.Express): void {
  // --------------------------------------------------------------------------
  // 1. DASHBOARD (Coins + History + Daily Earn Card + Streak + Invite + Leaderboard + Tasks)
  // --------------------------------------------------------------------------
  app.get('/api/nexus/growth/dashboard', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const userId = sanitizeId(authed?.uid || req.query?.userId || '');
      const displayName = String(req.query?.displayName || authed?.name || '');
      const photoURL = String(req.query?.photoURL || '');
      const nowMs = Date.now();
      const db = getSafeDb();

      // Weekly leaderboard (public Top 5)
      const weekKey = currentNigeriaWeekKey(nowMs);
      let leaderboard: Array<{ userId: string; name: string; photoURL: string; coins: number }> = [];
      try {
        const lbSnap = await db.collection('efado_coins').get();
        leaderboard = lbSnap.docs
          .map((d) => d.data() || {})
          .filter((x) => x.weekKey === weekKey && Number(x.weeklyCoins || 0) > 0 && !x.earnBanned)
          .sort((a, b) => Number(b.weeklyCoins || 0) - Number(a.weeklyCoins || 0))
          .slice(0, 5)
          .map((x) => ({
            userId: String(x.userId || ''),
            name: String(x.displayName || 'EFADO Member'),
            photoURL: String(x.photoURL || ''),
            coins: Math.round(Number(x.weeklyCoins || 0)),
          }));
      } catch {
        leaderboard = [];
      }

      // Live sponsored tasks
      let sponsoredTasks: any[] = [];
      try {
        const taskSnap = await db.collection('sponsored_tasks').get();
        for (const d of taskSnap.docs) {
          const t = d.data() || {};
          if (!t.sponsorPaid) continue;
          if (t.status !== 'live' && t.status !== 'full') continue;
          const expiresAtMs = Number(t.expiresAtMs || 0);
          if (expiresAtMs > 0 && expiresAtMs < nowMs) continue;
          const maxUsers = Math.max(0, Number(t.maxUsers || 0));
          const approvedCount = Math.max(0, Number(t.approvedCount || 0));
          const spotsLeft = Math.max(0, maxUsers - approvedCount);
          let mySubmissionStatus: string | null = null;
          if (userId && userId !== 'guest-preview') {
            const subSnap = await d.ref.collection('submissions').doc(userId).get().catch(() => null);
            if (subSnap?.exists) mySubmissionStatus = String(subSnap.data()?.status || 'pending');
          }
          sponsoredTasks.push({
            id: d.id,
            sponsorName: String(t.sponsorName || ''),
            flyerUrl: String(t.flyerUrl || ''),
            instruction: String(t.instruction || ''),
            taskLink: String(t.taskLink || ''),
            rewardPerUser: Number(t.rewardPerUser || 0),
            maxUsers,
            approvedCount,
            spotsLeft,
            proofRequired: Boolean(t.proofRequired),
            status: spotsLeft <= 0 ? 'full' : 'live',
            expiresAtMs,
            mySubmissionStatus,
          });
        }
        sponsoredTasks.sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
      } catch {
        sponsoredTasks = [];
      }

      if (!userId || userId === 'guest-preview') {
        return res.json({
          success: true,
          coins: null,
          history: [],
          daily: null,
          streakDays: 0,
          inviteStats: { totalInvites: 0, pendingInvites: 0, completedInvites: 0 },
          leaderboard,
          sponsoredTasks,
          nigeriaDateKey: currentNigeriaDateKey(nowMs),
        });
      }

      const [coins, daily, streakSnap, histSnap, invSnap] = await Promise.all([
        getCoinsAccountAndUnlock(userId, { displayName, photoURL }),
        getDailyProgressDoc(userId, nowMs),
        db.collection('efado_earn_streaks').doc(userId).get().catch(() => null),
        db.collection('efado_coins').doc(userId).collection('history').get().catch(() => null),
        db.collection('efado_earn_invites').get().catch(() => null),
      ]);

      const history = histSnap
        ? histSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() || {}) }))
            .sort((a: any, b: any) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0))
            .slice(0, 40)
        : [];

      const myInvites = invSnap
        ? invSnap.docs
            .map((d) => d.data() || {})
            .filter((x) => sanitizeId(x.inviterId) === userId)
        : [];
      const inviteStats = {
        totalInvites: myInvites.length,
        pendingInvites: myInvites.filter((x) => x.status === 'pending').length,
        completedInvites: myInvites.filter((x) => x.status === 'completed').length,
      };

      const streakDays = streakSnap?.exists ? Math.max(0, Number(streakSnap.data()?.streakDays || 0)) : 0;

      const completedTasksCount = [
        daily.postDone,
        daily.commentsDone,
        daily.momentDone,
        daily.chatsDone,
        daily.inviteDone,
      ].filter(Boolean).length;

      return res.json({
        success: true,
        coins,
        history,
        daily: {
          ...daily,
          completedCount: completedTasksCount,
          isGold: completedTasksCount >= 4,
          commentsProgress: daily.commentedPostIds.length,
          chatsProgress: daily.chattedFriendIds.length,
        },
        streakDays,
        inviteStats,
        leaderboard,
        sponsoredTasks,
        nigeriaDateKey: currentNigeriaDateKey(nowMs),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not load earn dashboard.' });
    }
  });

  // --------------------------------------------------------------------------
  // 2. MOMENTS (24h auto-expiry, viewers list, direct reply to Connect Chat)
  // --------------------------------------------------------------------------
  app.get('/api/nexus/growth/moments', async (_req, res) => {
    try {
      const nowMs = Date.now();
      const db = getSafeDb();
      const snap = await db.collection('nexus_moments').get();
      const moments = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() || {}) }))
        .filter((m: any) => Number(m.expiresAtMs || 0) > nowMs)
        .sort((a: any, b: any) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
      return res.json({ success: true, moments });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not load Moments.' });
    }
  });

  app.post('/api/nexus/growth/moments', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const userId = sanitizeId(authed?.uid || req.body?.userId || '');
      if (!userId || userId === 'guest-preview') {
        return res.status(401).json({ success: false, message: 'Please sign in to post a Moment.' });
      }
      const userName = String(req.body?.userName || authed?.name || 'EFADO Member').trim().slice(0, 80);
      const userPhoto = isValidSafeUrl(req.body?.userPhoto) ? String(req.body?.userPhoto || '') : '';
      const mediaUrl = String(req.body?.mediaUrl || '').trim();
      const text = String(req.body?.text || '').trim().slice(0, 500);
      const bgColor = String(req.body?.bgColor || '#4F46E5').replace(/[^#a-zA-Z0-9(),.\s-]/g, '').slice(0, 40);

      if (!mediaUrl && !text) {
        return res.status(400).json({ success: false, message: 'Add a photo or short text for your Moment.' });
      }
      if (mediaUrl && !isValidSafeUrl(mediaUrl)) {
        return res.status(400).json({ success: false, message: 'Invalid Moment media URL.' });
      }

      const nowMs = Date.now();
      const expiresAtMs = nowMs + EFADO_MOMENT_TTL_MS;
      const db = getSafeDb();
      const docRef = await db.collection('nexus_moments').add({
        userId,
        userName,
        userPhoto,
        mediaUrl,
        text,
        bgColor,
        createdAt: new Date(nowMs).toISOString(),
        createdAtMs: nowMs,
        expiresAt: new Date(expiresAtMs).toISOString(),
        expiresAtMs,
        viewers: [],
      });

      // Auto-trigger Daily Earn task: Post 1 Moment = 30 Coins
      const earnResult = await processEarnActionInternal({
        userId,
        action: 'MOMENT',
        text,
        referenceId: docRef.id,
        deviceId: String(req.body?.deviceId || ''),
        displayName: userName,
        photoURL: userPhoto,
      });

      return res.json({
        success: true,
        moment: {
          id: docRef.id,
          userId,
          userName,
          userPhoto,
          mediaUrl,
          text,
          bgColor,
          createdAtMs: nowMs,
          expiresAtMs,
          viewers: [],
        },
        earn: earnResult,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not post Moment.' });
    }
  });

  app.post('/api/nexus/growth/moments/:momentId/view', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const viewerId = sanitizeId(authed?.uid || req.body?.viewerId || '');
      const viewerName = String(req.body?.viewerName || authed?.name || 'EFADO Member').slice(0, 80);
      const viewerPhoto = isValidSafeUrl(req.body?.viewerPhoto) ? String(req.body?.viewerPhoto || '') : '';
      const momentId = sanitizeId(req.params?.momentId || '', 120);
      if (!viewerId || !momentId) return res.status(400).json({ success: false, message: 'Missing viewer or moment.' });

      const db = getSafeDb();
      const ref = db.collection('nexus_moments').doc(momentId);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Moment not found.' });
      const data = snap.data() || {};
      if (Number(data.expiresAtMs || 0) <= Date.now()) {
        return res.status(410).json({ success: false, message: 'This Moment has expired.' });
      }
      if (sanitizeId(data.userId) === viewerId) {
        return res.json({ success: true, viewers: Array.isArray(data.viewers) ? data.viewers : [] });
      }
      const viewers = Array.isArray(data.viewers) ? [...data.viewers] : [];
      if (!viewers.some((v: any) => sanitizeId(v?.uid) === viewerId)) {
        viewers.push({ uid: viewerId, name: viewerName, photoURL: viewerPhoto, viewedAtMs: Date.now() });
        await ref.set({ viewers }, { merge: true });
      }
      return res.json({ success: true, viewers });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not record view.' });
    }
  });

  app.delete('/api/nexus/growth/moments/:momentId', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const boss = await resolveAdminCaller(req);
      const momentId = sanitizeId(req.params?.momentId || '', 120);
      const db = getSafeDb();
      const ref = db.collection('nexus_moments').doc(momentId);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Moment not found.' });
      const ownerId = sanitizeId(snap.data()?.userId);
      const callerId = sanitizeId(authed?.uid || req.body?.userId || '');
      if (!boss && callerId !== ownerId) {
        return res.status(403).json({ success: false, message: 'Only the owner can delete this Moment.' });
      }
      await ref.delete();
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not delete Moment.' });
    }
  });

  // --------------------------------------------------------------------------
  // 3. DAILY EARN ACTION ENGINE (Anti-Spam + Cap + Streak + 4/5 Notif + Invite)
  // --------------------------------------------------------------------------
  async function processEarnActionInternal(params: {
    userId: string;
    action: 'POST' | 'COMMENT' | 'MOMENT' | 'CHAT' | 'PROFILE_PHOTO';
    text?: string;
    targetId?: string;
    referenceId?: string;
    deviceId?: string;
    displayName?: string;
    photoURL?: string;
  }) {
    const safeUid = sanitizeId(params.userId);
    if (!safeUid || safeUid === 'guest-preview') return { coinsAwarded: 0, spam: false };

    const deviceCheck = await registerDeviceForEarn(safeUid, params.deviceId);
    if (!deviceCheck.allowed) {
      return { coinsAwarded: 0, spam: false, reason: 'DEVICE_ALREADY_BOUND' };
    }

    const db = getSafeDb();
    const daily = await getDailyProgressDoc(safeUid);
    const dailyRef = db.collection('efado_earn_daily').doc(`${safeUid}_${daily.dateKey}`);
    const nowMs = Date.now();
    let coinsAwarded = 0;
    let spam = false;
    let reason = '';

    // Track lifetime invite progress too
    const invRef = db.collection('efado_earn_invites').doc(`inv_${safeUid}`);
    const invSnap = await invRef.get().catch(() => null);
    const invData = invSnap?.exists ? invSnap.data() || {} : null;

    if (params.action === 'POST') {
      const check = isSpamTextOrRepeat(String(params.text || ''), daily.recentTextHashes);
      if (check.spam) {
        spam = true;
        reason = check.reason || 'SPAM';
      } else {
        const nextHashes = [...daily.recentTextHashes, hashText(String(params.text || ''))].slice(-25);
        const updates: Record<string, any> = { userId: safeUid, dateKey: daily.dateKey, recentTextHashes: nextHashes, updatedAtMs: nowMs };
        if (!daily.postDone) {
          const cr = await creditCoinsServerSide({
            userId: safeUid,
            amount: TASK_REWARDS.POST,
            category: 'daily_post',
            label: 'Daily Earn: Posted in Nexus Hub',
            pending: true,
            referenceId: params.referenceId,
            meta: { displayName: params.displayName, photoURL: params.photoURL },
            historyId: `dp_${safeUid}_${daily.dateKey}`,
          });
          coinsAwarded = cr.amount;
          reason = cr.reason || '';
          updates.postDone = cr.credited || cr.reason === 'DAILY_FREE_CAP_REACHED';
          await bumpStreakIfEligible(safeUid, daily.dateKey);
        }
        await dailyRef.set(updates, { merge: true });
        if (invData && invData.status === 'pending') {
          await invRef.set({ postsCount: Number(invData.postsCount || 0) + 1 }, { merge: true });
        }
      }
    } else if (params.action === 'COMMENT') {
      const check = isSpamTextOrRepeat(String(params.text || ''), daily.recentTextHashes);
      if (check.spam) {
        spam = true;
        reason = check.reason || 'SPAM';
      } else {
        const postId = sanitizeId(params.targetId || '');
        const nextHashes = [...daily.recentTextHashes, hashText(String(params.text || ''))].slice(-25);
        const nextPosts =
          postId && !daily.commentedPostIds.includes(postId)
            ? [...daily.commentedPostIds, postId]
            : daily.commentedPostIds;
        const updates: Record<string, any> = {
          userId: safeUid,
          dateKey: daily.dateKey,
          recentTextHashes: nextHashes,
          commentedPostIds: nextPosts,
          updatedAtMs: nowMs,
        };
        if (!daily.commentsDone && nextPosts.length >= 5) {
          const cr = await creditCoinsServerSide({
            userId: safeUid,
            amount: TASK_REWARDS.COMMENTS_5,
            category: 'daily_comments',
            label: 'Daily Earn: Commented on 5 different posts',
            pending: true,
            meta: { displayName: params.displayName, photoURL: params.photoURL },
            historyId: `dc_${safeUid}_${daily.dateKey}`,
          });
          coinsAwarded = cr.amount;
          reason = cr.reason || '';
          updates.commentsDone = cr.credited || cr.reason === 'DAILY_FREE_CAP_REACHED';
          await bumpStreakIfEligible(safeUid, daily.dateKey);
        }
        await dailyRef.set(updates, { merge: true });
        if (invData && invData.status === 'pending') {
          await invRef.set({ commentsCount: Number(invData.commentsCount || 0) + 1 }, { merge: true });
        }
      }
    } else if (params.action === 'MOMENT') {
      if (!daily.momentDone) {
        const cr = await creditCoinsServerSide({
          userId: safeUid,
          amount: TASK_REWARDS.MOMENT,
          category: 'daily_moment',
          label: 'Daily Earn: Posted a Moment today',
          pending: true,
          referenceId: params.referenceId,
          meta: { displayName: params.displayName, photoURL: params.photoURL },
          historyId: `dm_${safeUid}_${daily.dateKey}`,
        });
        coinsAwarded = cr.amount;
        reason = cr.reason || '';
        await dailyRef.set(
          { userId: safeUid, dateKey: daily.dateKey, momentDone: cr.credited || cr.reason === 'DAILY_FREE_CAP_REACHED', updatedAtMs: nowMs },
          { merge: true }
        );
        await bumpStreakIfEligible(safeUid, daily.dateKey);
      }
      if (invData && invData.status === 'pending') {
        await invRef.set({ momentsCount: Number(invData.momentsCount || 0) + 1 }, { merge: true });
      }
    } else if (params.action === 'CHAT') {
      const friendId = sanitizeId(params.targetId || '');
      if (friendId && friendId !== safeUid) {
        const nextFriends = !daily.chattedFriendIds.includes(friendId)
          ? [...daily.chattedFriendIds, friendId]
          : daily.chattedFriendIds;
        const updates: Record<string, any> = {
          userId: safeUid,
          dateKey: daily.dateKey,
          chattedFriendIds: nextFriends,
          updatedAtMs: nowMs,
        };
        if (!daily.chatsDone && nextFriends.length >= 2) {
          const cr = await creditCoinsServerSide({
            userId: safeUid,
            amount: TASK_REWARDS.CHATS_2,
            category: 'daily_chats',
            label: 'Daily Earn: Chatted with 2 friends in Connect',
            pending: true,
            meta: { displayName: params.displayName, photoURL: params.photoURL },
            historyId: `dch_${safeUid}_${daily.dateKey}`,
          });
          coinsAwarded = cr.amount;
          reason = cr.reason || '';
          updates.chatsDone = cr.credited || cr.reason === 'DAILY_FREE_CAP_REACHED';
          await bumpStreakIfEligible(safeUid, daily.dateKey);
        }
        await dailyRef.set(updates, { merge: true });
        if (invData && invData.status === 'pending') {
          await invRef.set({ chatsCount: Number(invData.chatsCount || 0) + 1 }, { merge: true });
        }
      }
    } else if (params.action === 'PROFILE_PHOTO') {
      if (invData && invData.status === 'pending') {
        await invRef.set({ hasProfilePhoto: true }, { merge: true });
      }
    }

    // Re-check 4/5 completion notification (max 3 earn notifications/day)
    const updatedDaily = await getDailyProgressDoc(safeUid);
    const doneCount = [
      updatedDaily.postDone,
      updatedDaily.commentsDone,
      updatedDaily.momentDone,
      updatedDaily.chatsDone,
      updatedDaily.inviteDone,
    ].filter(Boolean).length;
    if (doneCount === 4 && !updatedDaily.notified4of5) {
      await sendEarnNotification({
        userId: safeUid,
        type: 'earn_card_4_5',
        title: 'Earn Card 4/5 Complete! 🏆',
        message: 'One more task today to finish your Gold Earn Card on EFADO Nexus Hub!',
      });
      await dailyRef.set({ notified4of5: true }, { merge: true });
    }

    const inviteProgress = await checkAndAdvanceInviteProgress(safeUid);
    return { coinsAwarded, spam, reason, doneCount, inviteProgress };
  }

  function isSpamTextOrRepeat(text: string, recentHashes: string[]) {
    return isSpamAction(text, recentHashes);
  }

  app.post('/api/nexus/growth/earn-action', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const userId = sanitizeId(authed?.uid || req.body?.userId || '');
      if (!userId || userId === 'guest-preview') {
        return res.status(401).json({ success: false, message: 'Sign in required.' });
      }
      const actionRaw = String(req.body?.action || '').toUpperCase();
      if (!['POST', 'COMMENT', 'MOMENT', 'CHAT', 'PROFILE_PHOTO'].includes(actionRaw)) {
        return res.status(400).json({ success: false, message: 'Invalid earn action.' });
      }
      const result = await processEarnActionInternal({
        userId,
        action: actionRaw as 'POST' | 'COMMENT' | 'MOMENT' | 'CHAT' | 'PROFILE_PHOTO',
        text: String(req.body?.text || ''),
        targetId: String(req.body?.targetId || ''),
        referenceId: String(req.body?.referenceId || ''),
        deviceId: String(req.body?.deviceId || ''),
        displayName: String(req.body?.displayName || authed?.name || ''),
        photoURL: String(req.body?.photoURL || ''),
      });
      return res.json({ success: true, ...result });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not process earn action.' });
    }
  });

  // --------------------------------------------------------------------------
  // 4. RAPID CONNECT INVITE LOOP (Anti-fake device + Pending until 3 real actions)
  // --------------------------------------------------------------------------
  app.post('/api/nexus/growth/invite/register', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const newUserId = sanitizeId(authed?.uid || req.body?.newUserId || '');
      const inviterUsername = normalizeInviteUsername(req.body?.inviterUsername || '');
      const deviceId = String(req.body?.deviceId || '');
      const newUserName = String(req.body?.newUserName || authed?.name || 'New Friend').slice(0, 80);

      if (!newUserId || !inviterUsername) {
        return res.status(400).json({ success: false, message: 'Missing invite details.' });
      }

      const db = getSafeDb();
      const invDocRef = db.collection('efado_earn_invites').doc(`inv_${newUserId}`);
      const existing = await invDocRef.get().catch(() => null);
      if (existing?.exists) {
        return res.json({ success: true, status: existing.data()?.status || 'pending', alreadyRegistered: true });
      }

      // One phone/device = one earn account
      const deviceCheck = await registerDeviceForEarn(newUserId, deviceId);
      if (!deviceCheck.allowed) {
        return res.status(409).json({
          success: false,
          reason: 'DEVICE_ALREADY_USED',
          message: 'This device is already linked to another EFADO earn account.',
        });
      }

      // Resolve inviter by username / referralCode / uid
      const usersSnap = await db.collection('users').get();
      const inviterDoc = usersSnap.docs.find((d) => {
        const u = d.data() || {};
        const uname = normalizeInviteUsername(u.username || u.handle || u.referralCode || '');
        return uname === inviterUsername || d.id.toLowerCase() === inviterUsername;
      });
      if (!inviterDoc || inviterDoc.id === newUserId) {
        return res.status(404).json({ success: false, message: 'Inviter account not found.' });
      }

      const inviterId = inviterDoc.id;
      const nowMs = Date.now();
      const dateKey = currentNigeriaDateKey(nowMs);

      await invDocRef.set({
        id: `inv_${newUserId}`,
        inviterId,
        inviterUsername,
        newUserId,
        newUserName,
        deviceHash: hashDeviceId(deviceId),
        status: 'pending',
        hasProfilePhoto: Boolean(req.body?.hasProfilePhoto),
        postsCount: 0,
        momentsCount: 0,
        commentsCount: 0,
        chatsCount: 0,
        createdAtMs: nowMs,
        dateKey,
      });

      // Mark inviter's daily Earn Card invite task done (pending coins until 3 real actions!)
      await db
        .collection('efado_earn_daily')
        .doc(`${inviterId}_${dateKey}`)
        .set({ userId: inviterId, dateKey, inviteDone: true, updatedAtMs: nowMs }, { merge: true });

      // Credit PENDING (far-future unlockAtMs until 3 actions + profile photo qualify!)
      const holdMs = 365 * 24 * 60 * 60 * 1000;
      await creditCoinsServerSide({
        userId: inviterId,
        amount: TASK_REWARDS.INVITE_INVITER,
        category: 'invite_inviter',
        label: `Invite pending (${newUserName} needs photo + 3 actions)`,
        pending: true,
        unlockDelayMs: holdMs,
        sponsored: true, // Invite reward tracked separately from 300/day free post/comment cap
        referenceId: newUserId,
        historyId: `inv_inviter_${newUserId}`,
      });
      await creditCoinsServerSide({
        userId: newUserId,
        amount: TASK_REWARDS.INVITE_NEW_USER,
        category: 'invite_new_user',
        label: 'Welcome bonus pending (add photo + 3 real actions)',
        pending: true,
        unlockDelayMs: holdMs,
        sponsored: true,
        referenceId: inviterId,
        historyId: `inv_newuser_${newUserId}`,
      });

      await sendEarnNotification({
        userId: inviterId,
        type: 'invite_pending',
        title: 'Invite Joined — 200 Coins Pending!',
        message: `${newUserName} joined with your link! Your 200 Coins unlock after they add a photo and complete 3 real actions.`,
      });

      return res.json({ success: true, status: 'pending', inviterId });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not register invite.' });
    }
  });

  // --------------------------------------------------------------------------
  // 5. SPONSORED TASKS — USER VIEW & SUBMIT + ADMIN CREATE / APPROVE / CEO PROFIT
  // --------------------------------------------------------------------------
  app.get('/api/nexus/growth/sponsored-tasks', async (req, res) => {
    try {
      const userId = sanitizeId(req.query?.userId || '');
      const nowMs = Date.now();
      const db = getSafeDb();
      const snap = await db.collection('sponsored_tasks').get();
      const tasks: any[] = [];
      for (const d of snap.docs) {
        const t = d.data() || {};
        if (!t.sponsorPaid) continue;
        if (t.status !== 'live' && t.status !== 'full') continue;
        if (Number(t.expiresAtMs || 0) > 0 && Number(t.expiresAtMs) < nowMs) continue;
        const maxUsers = Number(t.maxUsers || 0);
        const approvedCount = Number(t.approvedCount || 0);
        const spotsLeft = Math.max(0, maxUsers - approvedCount);
        let mySubmissionStatus: string | null = null;
        if (userId) {
          const sub = await d.ref.collection('submissions').doc(userId).get().catch(() => null);
          if (sub?.exists) mySubmissionStatus = String(sub.data()?.status || 'pending');
        }
        tasks.push({
          id: d.id,
          sponsorName: t.sponsorName,
          flyerUrl: t.flyerUrl || '',
          instruction: t.instruction || '',
          taskLink: t.taskLink || '',
          rewardPerUser: Number(t.rewardPerUser || 0),
          maxUsers,
          approvedCount,
          spotsLeft,
          proofRequired: Boolean(t.proofRequired),
          status: spotsLeft <= 0 ? 'full' : 'live',
          expiresAtMs: Number(t.expiresAtMs || 0),
          mySubmissionStatus,
        });
      }
      return res.json({ success: true, tasks });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not load sponsored tasks.' });
    }
  });

  app.post('/api/nexus/growth/sponsored-tasks/:taskId/submit', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const userId = sanitizeId(authed?.uid || req.body?.userId || '');
      const userName = String(req.body?.userName || authed?.name || 'EFADO Member').slice(0, 80);
      const proof = String(req.body?.proof || '').trim().slice(0, 1200);
      const taskId = sanitizeId(req.params?.taskId || '', 120);
      if (!userId || userId === 'guest-preview') {
        return res.status(401).json({ success: false, message: 'Please sign in to submit this task.' });
      }
      const db = getSafeDb();
      const taskRef = db.collection('sponsored_tasks').doc(taskId);
      const taskSnap = await taskRef.get();
      if (!taskSnap.exists) return res.status(404).json({ success: false, message: 'Task not found.' });
      const task = taskSnap.data() || {};
      if (!task.sponsorPaid || task.status !== 'live') {
        return res.status(400).json({ success: false, message: 'Task Full' });
      }
      if (Number(task.expiresAtMs || 0) > 0 && Number(task.expiresAtMs) < Date.now()) {
        return res.status(400).json({ success: false, message: 'This task has expired.' });
      }
      const spotsLeft = Math.max(0, Number(task.maxUsers || 0) - Number(task.approvedCount || 0));
      if (spotsLeft <= 0) {
        return res.status(409).json({ success: false, message: 'Task Full' });
      }
      if (task.proofRequired && !proof) {
        return res.status(400).json({ success: false, message: 'Please include proof before submitting.' });
      }

      const subRef = taskRef.collection('submissions').doc(userId);
      const existing = await subRef.get().catch(() => null);
      if (existing?.exists) {
        return res.status(409).json({ success: false, message: 'You have already submitted this task.' });
      }

      await subRef.set({
        userId,
        userName,
        taskId,
        proof,
        status: 'pending',
        submittedAtMs: Date.now(),
      });
      return res.json({ success: true, status: 'pending', message: 'Submitted! Waiting for Admin approval.' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not submit task.' });
    }
  });

  // Admin: list sponsored tasks + submissions
  app.get('/api/nexus/growth/admin/sponsored-tasks', async (req, res) => {
    const admin = await resolveAdminCaller(req);
    if (!admin) return res.status(403).json({ success: false, message: 'Admin access required.' });
    try {
      const db = getSafeDb();
      const snap = await db.collection('sponsored_tasks').get();
      const tasks: any[] = [];
      for (const d of snap.docs) {
        const subSnap = await d.ref.collection('submissions').get().catch(() => null);
        const submissions = subSnap
          ? subSnap.docs.map((s) => ({ id: s.id, ...(s.data() || {}) }))
          : [];
        const data = d.data() || {};
        const maxUsers = Number(data.maxUsers || 0);
        const approvedCount = Number(data.approvedCount || 0);
        tasks.push({
          id: d.id,
          ...data,
          spotsLeft: Math.max(0, maxUsers - approvedCount),
          submissions,
        });
      }
      tasks.sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
      return res.json({ success: true, tasks });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load admin tasks.' });
    }
  });

  // Admin: create sponsored task (HARD LOCK: cannot go live if sponsorPaid === false)
  app.post('/api/nexus/growth/admin/sponsored-tasks', async (req, res) => {
    const admin = await resolveAdminCaller(req);
    if (!admin) return res.status(403).json({ success: false, message: 'Admin access required.' });
    try {
      const sponsorName = String(req.body?.sponsorName || '').trim().slice(0, 120);
      const flyerUrl = String(req.body?.flyerUrl || '').trim();
      const instruction = String(req.body?.instruction || '').trim().slice(0, 1500);
      const taskLink = String(req.body?.taskLink || '').trim().slice(0, 500);
      const proofRequired = Boolean(req.body?.proofRequired);
      const sponsorPaid = Boolean(req.body?.sponsorPaid);
      const expiresAtMs = req.body?.expiresAt ? new Date(req.body.expiresAt).getTime() : Date.now() + 7 * 86400 * 1000;

      if (!sponsorName || !instruction) {
        return res.status(400).json({ success: false, message: 'Sponsor Name and Task Instruction are required.' });
      }
      if (flyerUrl && !isValidSafeUrl(flyerUrl)) {
        return res.status(400).json({ success: false, message: 'Invalid flyer URL.' });
      }
      if (taskLink && !isValidSafeUrl(taskLink)) {
        return res.status(400).json({ success: false, message: 'Invalid task link URL.' });
      }

      const calc = computeSponsoredBudget(req.body || {});
      if (calc.rewardPerUser <= 0 || calc.maxUsers <= 0) {
        return res.status(400).json({ success: false, message: 'Reward per user and Max users must be greater than 0.' });
      }
      if (calc.totalBudgetPaid < calc.userPool) {
        return res.status(400).json({
          success: false,
          message: `Total Budget (₦${calc.totalBudgetPaid.toLocaleString()}) must be at least the User Pool (₦${calc.userPool.toLocaleString()}).`,
        });
      }

      // HARD RULE: CANNOT go live if Sponsor Paid = NO
      const status = sponsorPaid ? 'live' : 'draft_unpaid';
      const nowMs = Date.now();
      const db = getSafeDb();
      const docRef = await db.collection('sponsored_tasks').add({
        sponsorName,
        flyerUrl,
        instruction,
        taskLink,
        totalBudgetPaid: calc.totalBudgetPaid,
        rewardPerUser: calc.rewardPerUser,
        maxUsers: calc.maxUsers,
        userPool: calc.userPool,
        ceoProfit: calc.ceoProfit,
        approvedCount: 0,
        proofRequired,
        sponsorPaid,
        status,
        expiresAtMs: Number.isFinite(expiresAtMs) ? expiresAtMs : nowMs + 7 * 86400 * 1000,
        createdBy: admin.email,
        createdAtMs: nowMs,
      });

      return res.json({
        success: true,
        task: {
          id: docRef.id,
          sponsorName,
          flyerUrl,
          instruction,
          taskLink,
          ...calc,
          approvedCount: 0,
          spotsLeft: calc.maxUsers,
          proofRequired,
          sponsorPaid,
          status,
          expiresAtMs,
          createdAtMs: nowMs,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to create sponsored task.' });
    }
  });

  // Admin: update sponsorPaid or pause/close
  app.patch('/api/nexus/growth/admin/sponsored-tasks/:taskId', async (req, res) => {
    const admin = await resolveAdminCaller(req);
    if (!admin) return res.status(403).json({ success: false, message: 'Admin access required.' });
    try {
      const taskId = sanitizeId(req.params?.taskId || '', 120);
      const db = getSafeDb();
      const ref = db.collection('sponsored_tasks').doc(taskId);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Task not found.' });
      const current = snap.data() || {};
      const sponsorPaid = req.body?.sponsorPaid !== undefined ? Boolean(req.body.sponsorPaid) : Boolean(current.sponsorPaid);
      let status = String(req.body?.status || current.status || 'draft_unpaid');
      if (status === 'live' && !sponsorPaid) {
        return res.status(400).json({ success: false, message: 'Cannot go live while Sponsor Paid = NO.' });
      }
      if (!sponsorPaid) status = 'draft_unpaid';
      await ref.set({ sponsorPaid, status, updatedAtMs: Date.now() }, { merge: true });
      return res.json({ success: true, sponsorPaid, status });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to update task.' });
    }
  });

  // Admin: approve or reject user submission
  app.post('/api/nexus/growth/admin/submissions/:taskId/:userId/review', async (req, res) => {
    const admin = await resolveAdminCaller(req);
    if (!admin) return res.status(403).json({ success: false, message: 'Admin access required.' });
    try {
      const taskId = sanitizeId(req.params?.taskId || '', 120);
      const targetUserId = sanitizeId(req.params?.userId || '', 120);
      const decision = String(req.body?.decision || '').toLowerCase();
      if (!['approved', 'rejected'].includes(decision)) {
        return res.status(400).json({ success: false, message: 'Decision must be approved or rejected.' });
      }

      const db = getSafeDb();
      const taskRef = db.collection('sponsored_tasks').doc(taskId);
      const taskSnap = await taskRef.get();
      if (!taskSnap.exists) return res.status(404).json({ success: false, message: 'Task not found.' });
      const task = taskSnap.data() || {};
      const subRef = taskRef.collection('submissions').doc(targetUserId);
      const subSnap = await subRef.get();
      if (!subSnap.exists) return res.status(404).json({ success: false, message: 'Submission not found.' });
      const sub = subSnap.data() || {};
      if (sub.status === 'approved') {
        return res.status(409).json({ success: false, message: 'Already approved and credited.' });
      }

      if (decision === 'rejected') {
        await subRef.set({ status: 'rejected', reviewedBy: admin.email, reviewedAtMs: Date.now() }, { merge: true });
        return res.json({ success: true, status: 'rejected' });
      }

      // Approve: verify spots left & sponsorPaid
      if (!task.sponsorPaid) {
        return res.status(400).json({ success: false, message: 'Cannot pay out unpaid sponsor task.' });
      }
      const maxUsers = Number(task.maxUsers || 0);
      const approvedCount = Number(task.approvedCount || 0);
      if (approvedCount >= maxUsers) {
        await taskRef.set({ status: 'full' }, { merge: true });
        return res.status(409).json({ success: false, message: 'Task Full' });
      }

      const reward = Math.max(0, Math.round(Number(task.rewardPerUser || 0)));
      const nextApproved = approvedCount + 1;
      const nextStatus = nextApproved >= maxUsers ? 'full' : 'live';

      await subRef.set({ status: 'approved', reviewedBy: admin.email, reviewedAtMs: Date.now() }, { merge: true });
      await taskRef.set({ approvedCount: nextApproved, status: nextStatus }, { merge: true });

      const credit = await creditCoinsServerSide({
        userId: targetUserId,
        amount: reward,
        category: 'sponsored_task',
        label: `Sponsored Task: ${String(task.sponsorName || 'Partner')}`,
        pending: false, // Funded by Sponsor first — available immediately!
        sponsored: true, // Separate from 300/day free cap
        referenceId: taskId,
        historyId: `sp_${taskId}_${targetUserId}`,
      });

      return res.json({
        success: true,
        status: 'approved',
        creditedCoins: credit.amount,
        approvedCount: nextApproved,
        spotsLeft: Math.max(0, maxUsers - nextApproved),
        taskStatus: nextStatus,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not review submission.' });
    }
  });

  // Admin: ban/unban user from Earn & cancel coins (NEVER bans chat!)
  app.post('/api/nexus/growth/admin/earn-ban', async (req, res) => {
    const admin = await resolveAdminCaller(req);
    if (!admin) return res.status(403).json({ success: false, message: 'Admin access required.' });
    try {
      const targetUserId = sanitizeId(req.body?.userId || '');
      const banned = Boolean(req.body?.banned);
      const reason = String(req.body?.reason || '').trim().slice(0, 300);
      const cancelCoinsAmount = Math.max(0, Math.round(Number(req.body?.cancelCoinsAmount || 0)));
      if (!targetUserId) return res.status(400).json({ success: false, message: 'User ID required.' });

      const db = getSafeDb();
      const state = await getCoinsAccountAndUnlock(targetUserId);
      let nextAvail = state.availableCoins;
      let nextPending = state.pendingCoins;

      if (cancelCoinsAmount > 0) {
        const deductPending = Math.min(nextPending, cancelCoinsAmount);
        nextPending -= deductPending;
        const remainder = cancelCoinsAmount - deductPending;
        const deductAvail = Math.min(nextAvail, remainder);
        nextAvail -= deductAvail;

        await db.collection('efado_coins').doc(targetUserId).collection('history').add({
          type: 'debit',
          category: 'admin_cancel',
          label: `Admin cancelled coins${reason ? `: ${reason}` : ''}`,
          amount: deductPending + deductAvail,
          status: 'cancelled',
          createdAtMs: Date.now(),
          createdAtIso: new Date().toISOString(),
        });
      }

      await db.collection('efado_coins').doc(targetUserId).set(
        {
          earnBanned: banned,
          earnBanReason: banned ? reason || 'Earn policy violation' : '',
          availableCoins: nextAvail,
          pendingCoins: nextPending,
          updatedAtMs: Date.now(),
        },
        { merge: true }
      );

      return res.json({
        success: true,
        userId: targetUserId,
        earnBanned: banned,
        availableCoins: nextAvail,
        pendingCoins: nextPending,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to update Earn status.' });
    }
  });

  // --------------------------------------------------------------------------
  // 6. BOOST POST — ₦500 / 24 hours (Pay from Naira Wallet OR Available Coins)
  // --------------------------------------------------------------------------
  app.post('/api/nexus/growth/boost-post', async (req, res) => {
    try {
      const authed = await resolveRequestUser(req);
      const userId = sanitizeId(authed?.uid || req.body?.userId || '');
      const postId = sanitizeId(req.body?.postId || '', 120);
      const payWith = String(req.body?.payWith || 'coins').toLowerCase() === 'naira' ? 'naira' : 'coins';

      if (!userId || userId === 'guest-preview' || !postId) {
        return res.status(400).json({ success: false, message: 'Sign in and select your post to boost.' });
      }

      const db = getSafeDb();
      const postRef = db.collection('social_posts').doc(postId);
      const postSnap = await postRef.get();
      if (!postSnap.exists) return res.status(404).json({ success: false, message: 'Post not found.' });
      const postData = postSnap.data() || {};
      const ownerId = sanitizeId(postData.ownerId || postData.authorId || postData.userId || '');
      if (ownerId !== userId) {
        return res.status(403).json({ success: false, message: 'You can only boost your own post.' });
      }

      const nowMs = Date.now();
      if (payWith === 'coins') {
        const coins = await getCoinsAccountAndUnlock(userId);
        if (coins.availableCoins < EFADO_BOOST_COST) {
          return res.status(400).json({
            success: false,
            message: `Not enough Available Coins. You have ${coins.availableCoins} Coins (need ${EFADO_BOOST_COST} Coins).`,
          });
        }
        const nextAvail = coins.availableCoins - EFADO_BOOST_COST;
        const nextSpent = coins.totalSpentCoins + EFADO_BOOST_COST;
        await db.collection('efado_coins').doc(userId).set(
          { availableCoins: nextAvail, totalSpentCoins: nextSpent, updatedAtMs: nowMs },
          { merge: true }
        );
        await db.collection('efado_coins').doc(userId).collection('history').add({
          type: 'debit',
          category: 'boost_post',
          label: 'Boosted Nexus post for 24 hours',
          amount: EFADO_BOOST_COST,
          status: 'spent',
          referenceId: postId,
          createdAtMs: nowMs,
          createdAtIso: new Date(nowMs).toISOString(),
        });
      } else {
        const userRef = db.collection('users').doc(userId);
        const userSnap = await userRef.get();
        if (!userSnap.exists) return res.status(404).json({ success: false, message: 'Wallet account not found.' });
        const uData = userSnap.data() || {};
        const depBal = Number(uData.depositWallet || 0);
        const playBal = Number(uData.playerWallet || 0);
        if (depBal >= EFADO_BOOST_COST) {
          await userRef.set({ depositWallet: depBal - EFADO_BOOST_COST }, { merge: true });
        } else if (playBal >= EFADO_BOOST_COST) {
          await userRef.set({ playerWallet: playBal - EFADO_BOOST_COST }, { merge: true });
        } else {
          return res.status(400).json({
            success: false,
            message: `Insufficient Naira Wallet balance for ₦${EFADO_BOOST_COST} Boost.`,
          });
        }
        await db.collection('transactions').add({
          userId,
          type: 'boost_post',
          amount: -EFADO_BOOST_COST,
          currency: 'NGN',
          description: `Nexus Post Boost (24h) — ${postId}`,
          status: 'completed',
          createdAt: new Date(nowMs).toISOString(),
        }).catch(() => {});
      }

      const boostExpiresAtMs = nowMs + EFADO_BOOST_DURATION_MS;
      await postRef.set(
        {
          boosted: true,
          boostedAtMs: nowMs,
          boostExpiresAtMs,
          boostPaidWith: payWith,
        },
        { merge: true }
      );

      return res.json({
        success: true,
        postId,
        payWith,
        boosted: true,
        boostedAtMs: nowMs,
        boostExpiresAtMs,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not boost post.' });
    }
  });
}
