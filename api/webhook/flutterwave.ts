import type { VercelRequest, VercelResponse } from '@vercel/node';
import { centralPaymentAndAccessEngine } from '../../src/lib/central-payment-engine.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, verif-hash');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method === 'GET') {
    return res.status(200).json({ status: 'active', endpoint: 'EFADO Flutterwave Webhook' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const verifHash = (req.headers['verif-hash'] || req.headers['verif_hash']) as string | undefined;
    const expectedHash = (process.env.FLW_VERIFY_HASH || 'efadowallet2026secureconnecthubsoperation').trim();
    if (!verifHash || verifHash.trim() !== expectedHash) {
      return res.status(401).json({ success: false, message: 'Unauthorized webhook hash' });
    }

    const payload = req.body || {};
    const data = payload.data || payload;
    const event = String(payload.event || '').toLowerCase();
    const txStatus = String(data.status || '').toLowerCase();
    const txRef = String(data.tx_ref || payload.tx_ref || '').trim();
    const transactionId = data.id ? String(data.id) : undefined;

    if (
      (txRef || transactionId) &&
      (txStatus === 'successful' || txStatus === 'completed' || event === 'charge.completed')
    ) {
      const result = await centralPaymentAndAccessEngine({
        reference: txRef || `FLW_TX_${transactionId}`,
        transactionId,
        gateway: 'flutterwave',
        fromWebhook: true,
        webhookPayload: data,
      });
      return res.status(200).json({
        success: true,
        status: result.status,
        productType: result.productType,
        alreadyVerified: result.alreadyVerified,
        message: result.message,
      });
    }

    return res.status(200).json({ success: true, status: 'received', message: 'Webhook acknowledged' });
  } catch (e: any) {
    console.error('[Vercel Flutterwave Webhook Error]:', e);
    return res.status(200).json({ success: true, message: 'Webhook acked' });
  }
}
