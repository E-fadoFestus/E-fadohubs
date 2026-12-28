import { auth } from '../firebase';
import { getBackendUrl } from '../config/backend';

async function callWalletOps<T = any>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: any; requireAuth?: boolean } = {}
): Promise<T> {
  const { method = 'POST', body, requireAuth = true } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (requireAuth) {
    const user = auth.currentUser;
    if (!user) throw new Error('Please sign in to continue.');
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }
  const resp = await fetch(getBackendUrl(path), {
    method,
    headers,
    ...(method === 'POST' ? { body: JSON.stringify(body ?? {}) } : {}),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data?.success === false) {
    const err: any = new Error(data?.error || `Wallet request failed (${resp.status})`);
    err.status = resp.status;
    err.code = data?.code;
    throw err;
  }
  return data as T;
}

export const walletOpsApi = {
  health: () => callWalletOps<{ success: true; adminSdkReady: boolean; mode: string }>('/api/wallet/ops/health', { method: 'GET', requireAuth: false }),
  initPocket: () => callWalletOps<{ success: true; balance: number }>('/api/wallet/ops/init-pocket'),
  manualDeposit: (payload: {
    amount: number;
    currency: string;
    reference: string;
    description?: string;
    depositDocId?: string;
    senderBank?: string;
    senderAccountName?: string;
    bankTransactionId?: string;
    proofFileName?: string;
  }) => callWalletOps('/api/wallet/ops/manual-deposit', { body: payload }),
  redeemPin: (code: string) =>
    callWalletOps<{ success: true; creditAmount: number; newBalance: number }>('/api/wallet/ops/redeem-pin', {
      body: { code },
    }),
  debit: (payload: {
    amount: number;
    currency?: string;
    sourceWallet?: 'depositWallet' | 'playerWallet' | 'cashOutWallet';
    type?: 'payment' | 'withdrawal' | 'jamb_fee' | 'subscription' | 'tip';
    purpose?: string;
    description?: string;
    reference?: string;
  }) => callWalletOps<{ success: true; reference: string; newBalance?: number }>('/api/wallet/ops/debit', { body: payload }),
  withdrawalRequest: (payload: {
    amount: number;
    currency?: string;
    sourceWallet?: 'depositWallet' | 'playerWallet' | 'cashOutWallet';
    feeRate?: number;
    reference?: string;
    description?: string;
    method?: string;
    accountDetails?: Record<string, any>;
  }) => callWalletOps('/api/wallet/ops/withdrawal-request', { body: payload }),
  vendorWithdraw: (amount: number) =>
    callWalletOps<{ success: true; newVendorBalance: number; newDepositBalance: number }>(
      '/api/wallet/ops/vendor-withdraw',
      { body: { amount } }
    ),
  p2pTransfer: (payload: {
    targetUserId: string;
    amount: number;
    currency?: string;
    description?: string;
  }) => callWalletOps('/api/wallet/ops/p2p-transfer', { body: payload }),
  directBuyAd: (adId: string) =>
    callWalletOps<{ success: true; orderId: string; orderCode: string; totalAmount: number }>(
      '/api/wallet/ops/direct-buy-ad',
      { body: { adId } }
    ),
  loanFund: (applicationId: string, businessName?: string) =>
    callWalletOps('/api/wallet/ops/loan-fund', { body: { applicationId, businessName } }),
  logTx: (payload: {
    type: string;
    amount?: number;
    currency?: string;
    status?: string;
    purpose?: string;
    description?: string;
    paymentMethod?: string;
    flwRef?: string | null;
    reference?: string;
  }) => callWalletOps<{ success: true; id: string; reference: string }>('/api/wallet/ops/log-tx', { body: payload }),
  creatorSync: (available: number, pending: number) =>
    callWalletOps('/api/wallet/ops/creator-sync', { body: { available, pending } }),
};
