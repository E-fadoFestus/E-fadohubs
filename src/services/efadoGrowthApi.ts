import { auth } from '../firebase';
import { getBackendUrl } from '../config/backend';

export interface EfadoMomentViewer {
  uid: string;
  name: string;
  photoURL?: string;
  viewedAtMs: number;
}

export interface EfadoMomentItem {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  mediaUrl?: string;
  text?: string;
  bgColor?: string;
  createdAtMs: number;
  expiresAtMs: number;
  viewers: EfadoMomentViewer[];
}

export interface EfadoCoinsAccount {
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

export interface EfadoCoinsHistoryItem {
  id: string;
  type: 'credit' | 'debit';
  category: string;
  label: string;
  amount: number;
  status: 'pending' | 'available' | 'spent' | 'cancelled';
  sponsored?: boolean;
  createdAtMs: number;
  unlockAtMs?: number;
}

export interface EfadoDailyEarnProgress {
  dateKey: string;
  freeCoinsEarnedToday: number;
  dailyFreeCap: number;
  postDone: boolean;
  commentsDone: boolean;
  commentsProgress: number;
  momentDone: boolean;
  chatsDone: boolean;
  chatsProgress: number;
  inviteDone: boolean;
  completedCount: number;
  isGold: boolean;
}

export interface EfadoSponsoredTask {
  id: string;
  sponsorName: string;
  flyerUrl: string;
  instruction: string;
  taskLink: string;
  rewardPerUser: number;
  maxUsers: number;
  approvedCount: number;
  spotsLeft: number;
  proofRequired: boolean;
  status: 'live' | 'full' | 'draft_unpaid' | 'paused';
  expiresAtMs: number;
  mySubmissionStatus: string | null;
}

export interface EfadoLeaderboardEntry {
  userId: string;
  name: string;
  photoURL: string;
  coins: number;
}

export interface EfadoGrowthDashboard {
  success: boolean;
  coins: EfadoCoinsAccount | null;
  history: EfadoCoinsHistoryItem[];
  daily: EfadoDailyEarnProgress | null;
  streakDays: number;
  inviteStats: { totalInvites: number; pendingInvites: number; completedInvites: number };
  leaderboard: EfadoLeaderboardEntry[];
  sponsoredTasks: EfadoSponsoredTask[];
  nigeriaDateKey: string;
}

export function getOrCreateDeviceId(): string {
  const key = 'efado_dev_fp_v1';
  try {
    let existing = localStorage.getItem(key);
    if (!existing || existing.length < 10) {
      const rand = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
      existing = `ef_${rand}`;
      localStorage.setItem(key, existing);
    }
    return existing;
  } catch {
    return '';
  }
}

export function buildInviteUsername(user: { uid?: string; displayName?: string; username?: string; handle?: string; referralCode?: string }): string {
  const raw = user.username || user.handle || user.referralCode || user.displayName || user.uid || 'friend';
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 32) || 'friend';
}

export function getInviteLink(username: string): string {
  const clean = encodeURIComponent(String(username || 'friend').trim().toLowerCase());
  return `https://www.e-fado.com/invite/${clean}`;
}

export function getInviteShareMessage(username: string): string {
  const link = getInviteLink(username);
  return `Join me on EFADO Nexus Hub, post your Moment, chat, and earn coins daily. Use my link: ${link}`;
}

async function authHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(extra || {}),
  };
  try {
    const token = await auth.currentUser?.getIdToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } catch {
    // Non-blocking
  }
  return headers;
}

async function growthFetch<T = any>(path: string, init?: RequestInit): Promise<T> {
  const url = getBackendUrl(path);
  const headers = await authHeaders((init?.headers as Record<string, string>) || {});
  const res = await fetch(url, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchGrowthDashboard(user: {
  uid?: string;
  displayName?: string;
  photoURL?: string;
}): Promise<EfadoGrowthDashboard> {
  const params = new URLSearchParams();
  if (user?.uid) params.set('userId', user.uid);
  if (user?.displayName) params.set('displayName', user.displayName);
  if (user?.photoURL) params.set('photoURL', user.photoURL);
  return growthFetch<EfadoGrowthDashboard>(`/api/nexus/growth/dashboard?${params.toString()}`, {
    method: 'GET',
  });
}

export async function fetchActiveMoments(): Promise<EfadoMomentItem[]> {
  const res = await growthFetch<{ success: boolean; moments: EfadoMomentItem[] }>(
    '/api/nexus/growth/moments',
    { method: 'GET' }
  );
  return Array.isArray(res?.moments) ? res.moments : [];
}

export async function createMoment(params: {
  userId: string;
  userName: string;
  userPhoto?: string;
  mediaUrl?: string;
  text?: string;
  bgColor?: string;
}): Promise<{ moment: EfadoMomentItem; earn?: any }> {
  return growthFetch('/api/nexus/growth/moments', {
    method: 'POST',
    body: JSON.stringify({
      ...params,
      deviceId: getOrCreateDeviceId(),
    }),
  });
}

export async function markMomentViewed(params: {
  momentId: string;
  viewerId: string;
  viewerName: string;
  viewerPhoto?: string;
}): Promise<EfadoMomentViewer[]> {
  const res = await growthFetch<{ success: boolean; viewers: EfadoMomentViewer[] }>(
    `/api/nexus/growth/moments/${encodeURIComponent(params.momentId)}/view`,
    {
      method: 'POST',
      body: JSON.stringify(params),
    }
  );
  return Array.isArray(res?.viewers) ? res.viewers : [];
}

export async function deleteMoment(momentId: string, userId: string): Promise<void> {
  await growthFetch(`/api/nexus/growth/moments/${encodeURIComponent(momentId)}`, {
    method: 'DELETE',
    body: JSON.stringify({ userId }),
  });
}

/**
 * Silently reports a real Earn action (never breaks post, comment, or chat on failure).
 */
export async function reportEarnActionSilent(params: {
  userId: string;
  action: 'POST' | 'COMMENT' | 'MOMENT' | 'CHAT' | 'PROFILE_PHOTO';
  text?: string;
  targetId?: string;
  referenceId?: string;
  displayName?: string;
  photoURL?: string;
}): Promise<void> {
  if (!params.userId || params.userId === 'guest-preview') return;
  try {
    await growthFetch('/api/nexus/growth/earn-action', {
      method: 'POST',
      body: JSON.stringify({
        ...params,
        deviceId: getOrCreateDeviceId(),
      }),
    });
  } catch {
    // Never interrupt posting, commenting, or chatting
  }
}

export async function registerPendingInvite(params: {
  newUserId: string;
  newUserName?: string;
  hasProfilePhoto?: boolean;
}): Promise<void> {
  try {
    const pending = localStorage.getItem('efado_pending_invite_username');
    if (!pending || !params.newUserId || params.newUserId === 'guest-preview') return;
    await growthFetch('/api/nexus/growth/invite/register', {
      method: 'POST',
      body: JSON.stringify({
        newUserId: params.newUserId,
        inviterUsername: pending,
        newUserName: params.newUserName || 'New Friend',
        hasProfilePhoto: Boolean(params.hasProfilePhoto),
        deviceId: getOrCreateDeviceId(),
      }),
    });
    localStorage.removeItem('efado_pending_invite_username');
  } catch {
    // Non-blocking
  }
}

export async function submitSponsoredTask(params: {
  taskId: string;
  userId: string;
  userName: string;
  proof: string;
}): Promise<{ status: string; message: string }> {
  return growthFetch(`/api/nexus/growth/sponsored-tasks/${encodeURIComponent(params.taskId)}/submit`, {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function boostPost(params: {
  postId: string;
  userId: string;
  payWith: 'coins' | 'naira';
}): Promise<{ success: boolean; boostExpiresAtMs: number; payWith: string }> {
  return growthFetch('/api/nexus/growth/boost-post', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}
