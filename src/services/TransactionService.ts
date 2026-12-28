import { Transaction } from '../types';
import { isDisabledFutureCurrency, normalizeCurrencyCode } from '../constants/walletCurrencies';
import { walletOpsApi } from './walletOpsApi';

export const TransactionService = {
  /**
   * Records a transaction via authenticated server endpoints (Admin SDK).
   * Locked Firestore rules reject direct browser writes to wallets/transactions.
   */
  async recordTransaction(
    data: Omit<Transaction, 'timestamp' | 'id'> & { ledgerOnly?: boolean }
  ): Promise<string> {
    try {
      const currency = normalizeCurrencyCode(data.currency || 'NGN');
      if (isDisabledFutureCurrency(currency)) {
        throw new Error(`${currency} is Coming Soon and not yet in circulation.`);
      }

      const reference =
        data.reference ||
        `EFD-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString().slice(-4)}`;

      const { ledgerOnly, ...cleanedData } = data;
      const amount = Number(data.amount || 0);

      if (ledgerOnly) {
        const res = await walletOpsApi.logTx({
          type: String(cleanedData.type || 'payment'),
          amount,
          currency,
          status: String(cleanedData.status || 'pending'),
          purpose: cleanedData.purpose,
          description: cleanedData.description,
          paymentMethod: cleanedData.method,
          reference,
        });
        return res.id;
      }

      if (data.type === 'deposit' && data.status === 'completed') {
        throw new Error('Completed deposits can only be credited by server payment verification webhooks.');
      }

      if (data.type === 'game_win') {
        throw new Error('Game payouts can only be credited by server game engines.');
      }

      if (data.type === 'withdrawal') {
        const sourceWallet = (
          data.metadata?.sourceWallet ||
          data.metadata?.walletField ||
          data.metadata?.walletSource ||
          'depositWallet'
        ) as 'depositWallet' | 'playerWallet' | 'cashOutWallet';
        const res = await walletOpsApi.withdrawalRequest({
          amount,
          currency,
          sourceWallet,
          reference,
          description: cleanedData.description,
          method: cleanedData.method,
          accountDetails: data.metadata,
        });
        return res.reference || reference;
      }

      if (data.type === 'payment') {
        const sourceWallet = (data.metadata?.walletField || 'depositWallet') as
          | 'depositWallet'
          | 'playerWallet'
          | 'cashOutWallet';
        const res = await walletOpsApi.debit({
          amount,
          currency,
          sourceWallet,
          type: 'payment',
          purpose: cleanedData.purpose,
          description: cleanedData.description,
          reference,
        });
        return res.reference || reference;
      }

      if (data.type === 'deposit' && data.status === 'pending') {
        const res = await walletOpsApi.logTx({
          type: 'deposit',
          amount,
          currency,
          status: 'pending',
          purpose: cleanedData.purpose,
          description: cleanedData.description,
          paymentMethod: cleanedData.method,
          reference,
        });
        return res.id;
      }

      throw new Error(`Unsupported browser transaction type: ${String(data.type)}`);
    } catch (error) {
      console.error('Error recording EFADO transaction:', error);
      throw error;
    }
  },

  /**
   * Formats a transaction into a printable receipt format.
   */
  generateReceiptData(tx: Transaction) {
    return {
      ...tx,
      issuer: 'EFADO Hubs Connect',
      verified: true,
      integritySignature: btoa(JSON.stringify(tx)).slice(0, 32)
    };
  }
};
