import type express from 'express';
import {
  centralPaymentAndAccessEngine,
  lookupUserAccess,
  retryPendingPayments,
  verifyPaystackSignature,
  verifySquadWebhookSignature,
  type SupportedGateway,
} from './central-payment-engine.js';
import { getServerDb } from './server-firestore.js';
import { verifyBearerUser } from './wallet-security.js';

export function registerPaymentEngineRoutes(app: express.Application): void {
  // 1. Plan B & Universal Manual Verify / Fulfill API (Used by Wallet, MY PINS, MY CLASSES, Checkout & Admin)
  app.all(
    ['/api/payments/verify-and-fulfill', '/api/payments/verify-and-fulfill/'],
    async (req: express.Request, res: express.Response) => {
      try {
        const source = req.method === 'GET' ? req.query || {} : req.body || {};
        const reference = String(
          source.reference || source.ref || source.tx_ref || source.txRef || req.query?.reference || ''
        ).trim();
        const transactionId = String(
          source.transactionId || source.transaction_id || req.query?.transaction_id || ''
        ).trim();
        const rawGateway = String(source.gateway || req.query?.gateway || '')
          .trim()
          .toLowerCase();
        const gateway: SupportedGateway | undefined =
          rawGateway === 'paystack' || rawGateway === 'flutterwave' || rawGateway === 'squad'
            ? rawGateway
            : undefined;

        if (!reference) {
          return res.status(400).json({
            ok: false,
            success: false,
            status: 'ERROR',
            message: 'Please enter your Payment Reference ID.',
          });
        }

        // Handle manual Bank Transfer pending_payments receipts gracefully if entered in Plan B box
        if (/^EFP-[A-Z0-9-]+$/i.test(reference)) {
          try {
            const db = getServerDb();
            const manualSnap = await db.doc(`pending_payments/${reference.toUpperCase()}`).get();
            const exists =
              typeof manualSnap?.exists === 'function' ? manualSnap.exists() : Boolean(manualSnap?.exists);
            if (exists) {
              const mp = manualSnap.data() || {};
              if (mp.status === 'APPROVED' && mp.issuedPin) {
                return res.json({
                  ok: true,
                  success: true,
                  status: 'ALREADY_VERIFIED',
                  alreadyVerified: true,
                  reference: mp.id || reference,
                  productType: 'EXAM_PIN',
                  exam: mp.exam || 'JAMB',
                  pin: mp.issuedPin,
                  amount: mp.amountNgn,
                  currency: 'NGN',
                  buyerName: mp.studentName,
                  buyerEmail: mp.email,
                  message: 'Already Verified',
                });
              }
              return res.json({
                ok: false,
                success: false,
                status: 'PENDING',
                reference: mp.id || reference,
                message: 'Payment Not Confirmed Yet, try again in 5 mins or contact support',
              });
            }
          } catch {
            // Fall through to gateway verification
          }
        }

        const authUser = await verifyBearerUser(req).catch(() => null);
        const result = await centralPaymentAndAccessEngine({
          reference,
          transactionId: transactionId || undefined,
          gateway,
          fallbackMetadata: {
            ...(source.metadata && typeof source.metadata === 'object' ? source.metadata : {}),
            ...(authUser?.uid ? { requestedByUid: authUser.uid } : {}),
            ...(source.buyerEmail || source.email ? { buyerEmail: source.buyerEmail || source.email } : {}),
            ...(source.buyerPhone || source.phone ? { buyerPhone: source.buyerPhone || source.phone } : {}),
            ...(source.productType ? { productType: source.productType } : {}),
            ...(source.sector || source.exam ? { sector: source.sector || source.exam } : {}),
          },
        });

        const httpStatus = result.ok ? 200 : result.status === 'ERROR' ? 400 : 200;
        return res.status(httpStatus).json({
          success: result.ok,
          ...result,
          data: result,
        });
      } catch (err: any) {
        console.error('[Payments Verify-And-Fulfill Error]', err?.message || err);
        return res.status(500).json({
          ok: false,
          success: false,
          status: 'ERROR',
          message: err?.message || 'Unable to verify payment right now.',
        });
      }
    }
  );

  // 2. Multi-Key Universal Access Lookup (Phone AND Email AND Payment Reference)
  app.all(['/api/payments/lookup', '/api/payments/lookup/'], async (req: express.Request, res: express.Response) => {
    try {
      const source = req.method === 'GET' ? req.query || {} : req.body || {};
      const authUser = await verifyBearerUser(req).catch(() => null);

      const phone = String(source.phone || '').trim();
      const email = String(source.email || authUser?.email || '').trim().toLowerCase();
      const reference = String(source.reference || source.ref || '').trim();
      const userId = String(source.userId || authUser?.uid || '').trim();
      const sector = String(source.sector || source.exam || '').trim();

      if (!phone && !email && !reference && !userId) {
        return res.status(400).json({
          ok: false,
          success: false,
          message: 'Provide at least phone, email, or payment reference.',
        });
      }

      const data = await lookupUserAccess({
        phone: phone || undefined,
        email: email || undefined,
        reference: reference || undefined,
        userId: userId || undefined,
        sector: sector || undefined,
      });

      return res.json({
        ok: true,
        success: true,
        ...data,
      });
    } catch (err: any) {
      console.error('[Payments Lookup Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        success: false,
        message: err?.message || 'Lookup failed right now.',
      });
    }
  });

  // 3. Auto-Retry Sweeper Endpoint (For Vercel Cron every 5 mins & manual trigger)
  app.all(['/api/payments/auto-retry', '/api/payments/auto-retry/'], async (req: express.Request, res: express.Response) => {
    try {
      const limit = Number(req.query?.limit || req.body?.limit || 35);
      const summary = await retryPendingPayments({
        maxAgeMinutes: 65,
        limit: Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 35,
        minRetryIntervalMs: req.query?.force === '1' || req.body?.force === true ? 0 : 4 * 60_000,
      });
      return res.json({
        ok: true,
        success: true,
        ...summary,
      });
    } catch (err: any) {
      console.error('[Auto-Retry Sweeper Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        success: false,
        message: err?.message || 'Auto-retry sweep failed.',
      });
    }
  });

  // 4. Squad Webhook Handler -> Central Payment & Access Engine
  app.get(['/api/webhook/squad', '/api/webhooks/squad'], (_req: express.Request, res: express.Response) => {
    return res.status(200).json({ ok: true, status: 'active', endpoint: 'EFADO Squad Webhook' });
  });

  app.post(['/api/webhook/squad', '/api/webhooks/squad'], async (req: express.Request, res: express.Response) => {
    try {
      const signature = String(req.headers['x-squad-encrypted-body'] || '').trim();
      const rawBody: Buffer | string = (req as any).rawBody || JSON.stringify(req.body || {});
      if (!verifySquadWebhookSignature(rawBody, signature)) {
        return res.status(401).json({ ok: false, success: false, message: 'Invalid Squad webhook signature' });
      }

      const payload = req.body || {};
      const bodyObj = payload.Body || payload.data || payload;
      const reference = String(
        bodyObj?.transaction_ref || payload?.transaction_ref || bodyObj?.reference || ''
      ).trim();

      if (!reference) {
        return res.status(200).json({ ok: true, ignored: true, message: 'No transaction_ref in payload' });
      }

      const result = await centralPaymentAndAccessEngine({
        reference,
        gateway: 'squad',
        fromWebhook: true,
        webhookPayload: payload,
      });

      return res.status(200).json({ ok: true, success: result.ok, status: result.status, reference });
    } catch (err: any) {
      console.error('[Squad Webhook Error]', err?.message || err);
      return res.status(200).json({ ok: true, warning: err?.message || 'Webhook acknowledged' });
    }
  });

  // 5. Paystack Universal Webhook Alias -> Central Payment & Access Engine
  app.get(['/api/webhook/paystack', '/api/paystack-webhook'], (_req: express.Request, res: express.Response) => {
    return res.status(200).json({ ok: true, status: 'active', endpoint: 'EFADO Paystack Webhook' });
  });

  app.post(['/api/webhook/paystack', '/api/paystack-webhook'], async (req: express.Request, res: express.Response) => {
    try {
      const signature = String(req.headers['x-paystack-signature'] || '').trim();
      const rawBody: Buffer | string = (req as any).rawBody || JSON.stringify(req.body || {});
      if (!(await verifyPaystackSignature(rawBody, signature))) {
        return res.status(401).json({ ok: false, success: false, message: 'Invalid Paystack webhook signature' });
      }

      const payload = req.body || {};
      const event = String(payload?.event || '').trim().toLowerCase();
      const data = payload?.data || {};
      const reference = String(data?.reference || payload?.reference || '').trim();

      if (event !== 'charge.success' || !reference) {
        return res.status(200).json({ ok: true, ignored: true, event: event || 'unknown' });
      }

      const result = await centralPaymentAndAccessEngine({
        reference,
        gateway: 'paystack',
        fromWebhook: true,
        webhookPayload: data,
      });

      return res.status(200).json({ ok: true, success: result.ok, status: result.status, reference });
    } catch (err: any) {
      console.error('[Paystack Webhook Alias Error]', err?.message || err);
      return res.status(200).json({ ok: true, warning: err?.message || 'Webhook acknowledged' });
    }
  });
}
