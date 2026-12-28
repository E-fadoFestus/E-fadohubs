import { auth } from '../firebase';
import { getBackendUrl } from '../config/backend';

export type ArenaGameId =
  | 'deepSeaJet'
  | 'spinGame'
  | 'moneyCard'
  | 'tradingGame'
  | 'equilibrium'
  | 'moneyQuiz';

async function getIdToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to play.');
  }
  return user.getIdToken();
}

async function callArenaApi<T = any>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: any; requireAuth?: boolean } = {}
): Promise<T> {
  const { method = 'POST', body, requireAuth = true } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (requireAuth) {
    const token = await getIdToken();
    headers.Authorization = `Bearer ${token}`;
  } else if (auth.currentUser) {
    try {
      headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
    } catch {
      // Optional auth header
    }
  }

  const res = await fetch(getBackendUrl(path), {
    method,
    headers,
    ...(method === 'POST' ? { body: JSON.stringify(body ?? {}) } : {})
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    const err: any = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.paused = Boolean(data?.paused);
    err.data = data;
    throw err;
  }
  return data as T;
}

export const arenaGameApi = {
  // Public pause status across all 6 games
  getStatus: () =>
    callArenaApi<{ success: true; pausedGames: Record<ArenaGameId, boolean>; updatedAtIso?: string; updatedBy?: string }>(
      '/api/game/status',
      { method: 'GET', requireAuth: false }
    ),

  // Lucky Spin Wheel
  spinStart: (payload: {
    gameMode: 'standard' | 'elite';
    stageIdx?: number;
    eliteTierIdx?: number;
    customStake?: number;
    clientSeed?: string;
    nonce?: number;
  }) => callArenaApi('/api/game/spin/start', { method: 'POST', body: payload }),

  spinReveal: (sessionId: string) =>
    callArenaApi('/api/game/spin/reveal', { method: 'POST', body: { sessionId } }),

  spinHistory: (limit = 20) =>
    callArenaApi(`/api/game/spin/history?limit=${encodeURIComponent(String(limit))}`, { method: 'GET' }),

  // Money Card
  cardStart: (payload: { stageIdx: number; clientSeed?: string; nonce?: number }) =>
    callArenaApi('/api/game/money-card/start', { method: 'POST', body: payload }),

  cardPick: (sessionId: string, cardId: number) =>
    callArenaApi('/api/game/money-card/pick', { method: 'POST', body: { sessionId, cardId } }),

  cardHistory: (limit = 20) =>
    callArenaApi(`/api/game/money-card/history?limit=${encodeURIComponent(String(limit))}`, { method: 'GET' }),

  // Digital Money Trading
  tradingStart: (payload: {
    type: 'BUY' | 'SELL';
    stake: number;
    expirySeconds?: number;
    clientSeed?: string;
    nonce?: number;
  }) => callArenaApi('/api/game/trading/start', { method: 'POST', body: payload }),

  tradingState: (sessionId: string) =>
    callArenaApi(`/api/game/trading/state?sessionId=${encodeURIComponent(sessionId)}`, { method: 'GET' }),

  tradingSettle: (sessionId: string) =>
    callArenaApi('/api/game/trading/settle', { method: 'POST', body: { sessionId } }),

  tradingHistory: (limit = 20) =>
    callArenaApi(`/api/game/trading/history?limit=${encodeURIComponent(String(limit))}`, { method: 'GET' }),

  // EFADO Equilibrium
  equilibriumStart: (payload: { stageIdx: number; clientSeed?: string; nonce?: number }) =>
    callArenaApi('/api/game/equilibrium/start', { method: 'POST', body: payload }),

  equilibriumReveal: (sessionId: string) =>
    callArenaApi('/api/game/equilibrium/reveal', { method: 'POST', body: { sessionId } }),

  equilibriumHistory: (limit = 20) =>
    callArenaApi(`/api/game/equilibrium/history?limit=${encodeURIComponent(String(limit))}`, { method: 'GET' }),

  // EFADO Money Quiz
  quizConfig: () =>
    callArenaApi<{
      success: true;
      subjects: string[];
      stages: Array<{ index: number; name: string; stake: number; prize: number }>;
      questionCount: number;
      totalTimeSeconds: number;
      perQuestionSeconds: number;
    }>('/api/game/quiz/config', { method: 'GET', requireAuth: false }),

  quizStart: (payload: { subjects: string[]; stageIndex: number; clientSeed?: string; nonce?: number }) =>
    callArenaApi('/api/game/quiz/start', { method: 'POST', body: payload }),

  quizAnswer: (sessionId: string, questionId: string, answerIndex: number) =>
    callArenaApi('/api/game/quiz/answer', {
      method: 'POST',
      body: { sessionId, questionId, answerIndex }
    }),

  quizComplete: (sessionId: string) =>
    callArenaApi('/api/game/quiz/complete', { method: 'POST', body: { sessionId } }),

  quizHistory: (limit = 20) =>
    callArenaApi(`/api/game/quiz/history?limit=${encodeURIComponent(String(limit))}`, { method: 'GET' }),

  // Boss Admin controls
  adminGetStats: async (extraHeaders?: Record<string, string>) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(extraHeaders || {}) };
    if (!headers.Authorization && auth.currentUser) {
      headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
    }
    const res = await fetch(getBackendUrl('/api/game/admin/stats'), { method: 'GET', headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.success === false) {
      throw new Error(data?.error || `Failed to load game stats (${res.status})`);
    }
    return data;
  },

  adminSetPaused: async (gameId: ArenaGameId, paused: boolean, extraHeaders?: Record<string, string>) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(extraHeaders || {}) };
    if (!headers.Authorization && auth.currentUser) {
      headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
    }
    const res = await fetch(getBackendUrl('/api/game/admin/pause'), {
      method: 'POST',
      headers,
      body: JSON.stringify({ gameId, paused })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.success === false) {
      throw new Error(data?.error || `Failed to update game pause (${res.status})`);
    }
    return data;
  }
};
