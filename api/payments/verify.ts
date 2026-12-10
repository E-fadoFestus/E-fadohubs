import type { VercelRequest, VercelResponse } from '@vercel/node';
import { centralPaymentAndAccessEngine } from '../../src/lib/central-payment-engine.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ success: false, status: false, message: 'Method not allowed' });
  }

  try {
    const source = req.method === 'POST' ? req.body || {} : req.query || {};
    const tx_ref = String(
      source.tx_ref || source.txRef || source.reference || req.query?.tx_ref || ''
    ).trim();
    const transaction_id = String(
      source.transaction_id || source.transactionId || source.id || req.query?.transaction_id || ''
    ).trim();
    const fallbackUserId = String(source.userId || source.user_id || req.query?.userId || '').trim();

    if (!tx_ref && !transaction_id) {
      return res.status(400).json({
        success: false,
        status: false,
        message: 'tx_ref or transaction_id is required',
      });
    }

    const result = await centralPaymentAndAccessEngine({
      reference: tx_ref || `FLW_TX_${transaction_id}`,
      transactionId: transaction_id || undefined,
      gateway: 'flutterwave',
      userId: fallbackUserId || undefined,
    });

    if (!result.ok) {
      return res.status(result.transientError ? 502 : 400).json({
        success: false,
        status: false,
        credited: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      status: true,
      verified: true,
      credited: true,
      alreadyCredited: result.alreadyVerified,
      already_processed: result.alreadyVerified,
      tx_ref: result.reference,
      reference: result.reference,
      productType: result.productType,
      amount: result.amount,
      currency: result.currency || 'NGN',
      newBalance: result.newBalance,
      pin: result.pin,
      classCode: result.classCode,
      classTime: result.classTime,
      joinLink: result.joinLink,
      creditedPocket:
        result.productType === 'WALLET_TOPUP' && result.userId
          ? `wallets/${result.userId}/${result.currency || 'NGN'}/depositWallet`
          : undefined,
      data: {
        status: 'success',
        amount: result.amount,
        currency: result.currency || 'NGN',
        tx_ref: result.reference,
      },
      message: result.message,
    });
  } catch (error: any) {
    console.error('[Vercel Flutterwave Verify Crash]:', error);
    return res.status(500).json({
      success: false,
      status: false,
      message: error?.message || 'Server error verifying Flutterwave payment',
    });
  }
}
