import { auth } from '../firebase';
import { getBackendUrl } from '../config/backend';

// Session token lives strictly in memory (never localStorage or sessionStorage)
let inMemoryCeoToken: string | null = null;
let inMemoryCeoEmail: string | null = null;

export function setCeoSessionToken(token: string | null, email?: string | null): void {
  inMemoryCeoToken = token;
  if (email !== undefined) {
    inMemoryCeoEmail = email;
  }
}

export function getCeoSessionToken(): string | null {
  return inMemoryCeoToken;
}

export function getCeoSessionEmail(): string | null {
  return inMemoryCeoEmail;
}

export async function getCeoAuthHeaders(extraHeaders: Record<string, string> = {}): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'EFADO-CEO-Admin',
    ...extraHeaders,
  };
  if (inMemoryCeoToken) {
    headers['X-Admin-Session'] = inMemoryCeoToken;
  }
  try {
    if (auth.currentUser) {
      const fbToken = await auth.currentUser.getIdToken();
      if (fbToken) {
        headers['Authorization'] = `Bearer ${fbToken}`;
        headers['X-Firebase-Token'] = fbToken;
      }
    }
  } catch {
    // Non-fatal
  }
  return headers;
}

async function ceoFetch<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = await getCeoAuthHeaders(
    init.body ? { 'Content-Type': 'application/json' } : {}
  );
  const res = await fetch(getBackendUrl(path), {
    ...init,
    credentials: 'include',
    headers: {
      ...headers,
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    const err = new Error(json?.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      data?: any;
    };
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json as T;
}

export const ceoApi = {
  getAuthStatus: () =>
    ceoFetch<{
      success: boolean;
      configured: boolean;
      authenticated: boolean;
      email: string | null;
      requiresPasswordSetup: boolean;
    }>('/api/ceo/auth/status'),

  setupCredentials: async (payload: { email: string; password: string; secretCode: string }) => {
    const res = await ceoFetch<{ success: boolean; token: string; email: string; expiresAt: number; message: string }>(
      '/api/ceo/auth/setup',
      { method: 'POST', body: JSON.stringify(payload) }
    );
    setCeoSessionToken(res.token, res.email);
    return res;
  },

  login: async (payload: { email: string; password: string; secretCode: string }) => {
    const res = await ceoFetch<{ success: boolean; token: string; email: string; expiresAt: number }>(
      '/api/ceo/auth/login',
      { method: 'POST', body: JSON.stringify(payload) }
    );
    setCeoSessionToken(res.token, res.email);
    return res;
  },

  verifySecurityCode: async (payload: { code: string; email?: string }) => {
    const res = await ceoFetch<{ success: boolean; verified: boolean; token: string; email: string }>(
      '/api/ceo/auth/verify-code',
      { method: 'POST', body: JSON.stringify(payload) }
    );
    if (res.token) setCeoSessionToken(res.token, res.email);
    return res;
  },

  logout: async () => {
    try {
      await ceoFetch('/api/ceo/auth/logout', { method: 'POST', body: JSON.stringify({}) });
    } finally {
      setCeoSessionToken(null, null);
    }
  },

  rotateOverrideKey: (payload: { newPassword: string; newSecretCode?: string }) =>
    ceoFetch<{ success: boolean; message: string }>('/api/ceo/settings/override-key', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getOverview: () => ceoFetch<{ success: boolean; actor: string; data: any }>('/api/ceo/overview'),
  getMonitoring: () => ceoFetch<{ success: boolean; data: any }>('/api/ceo/monitoring'),

  creditUser: (payload: { uid: string; walletType: string; amount: number; reason?: string }) =>
    ceoFetch('/api/ceo/users/credit', { method: 'POST', body: JSON.stringify(payload) }),

  messageUser: (payload: { uid: string; subject: string; message: string; bonusAmount?: number }) =>
    ceoFetch('/api/ceo/users/message', { method: 'POST', body: JSON.stringify(payload) }),

  processWithdrawal: (payload: { withdrawalId: string; status: 'completed' | 'failed' }) =>
    ceoFetch('/api/ceo/withdrawals/process', { method: 'POST', body: JSON.stringify(payload) }),

  processDeposit: (payload: { id: string; source: 'transactions' | 'deposits' | 'manual_game_pins'; status: 'completed' | 'failed' }) =>
    ceoFetch('/api/ceo/deposits/process', { method: 'POST', body: JSON.stringify(payload) }),

  publishAnnouncement: (payload: {
    title?: string;
    message: string;
    type: 'banner' | 'modal' | 'toast';
    tier: 'info' | 'success' | 'warning' | 'urgent';
    actionText?: string;
    actionUrl?: string;
  }) => ceoFetch('/api/ceo/announcements', { method: 'POST', body: JSON.stringify(payload) }),

  deactivateAnnouncement: (id: string) =>
    ceoFetch(`/api/ceo/announcements/${encodeURIComponent(id)}/deactivate`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  saveSettings: (payload: {
    minWithdrawal: number;
    maxLoanAmount: number;
    spinWinRate: number;
    maintenanceMode: boolean;
  }) => ceoFetch('/api/ceo/settings', { method: 'PATCH', body: JSON.stringify(payload) }),

  updateHelpInboxStatus: (id: string, status: 'New' | 'Replied' | 'Closed') =>
    ceoFetch(`/api/ceo/support/help-inbox/${encodeURIComponent(id)}`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  replySupportTicket: (id: string, payload: { reply?: string; status: string }) =>
    ceoFetch(`/api/ceo/support/tickets/${encodeURIComponent(id)}/reply`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  performHubAction: (payload: {
    action: string;
    id: string;
    status?: string;
    collectionName?: string;
    verified?: boolean;
    amount?: number;
    userId?: string;
    feedback?: string;
  }) => ceoFetch('/api/ceo/hubs/action', { method: 'POST', body: JSON.stringify(payload) }),

  recordAdminLedgerWithdrawal: (payload: { currency: 'NGN' | 'USD' | 'EUR' | 'GBP'; amount: number; note?: string }) =>
    ceoFetch('/api/ceo/admin-wallet/record-withdrawal', { method: 'POST', body: JSON.stringify(payload) }),

  getDetectiveLogs: () => ceoFetch<{ success: boolean; logs: any[] }>('/api/ceo/detective/logs'),

  analyzeThreat: (payload: { payload: string }) =>
    ceoFetch<{
      success: boolean;
      threatLevel: 'CLEAN' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      findings: Array<{ id: string; category: string; severity: string; recommendation: string }>;
      scannedAt: string;
      summary: string;
    }>('/api/ceo/detective/analyze', { method: 'POST', body: JSON.stringify(payload) }),
};
