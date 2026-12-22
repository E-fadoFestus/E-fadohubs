import { initializePaystackPayment } from '../../../../lib/paystack.js';
import { getServerDb, getServerTimestamp, auth } from '../../../../lib/server-firestore.js';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization') || req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split('Bearer ')[1]?.trim() : null;
    if (!token) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let decoded: any;
    try {
      decoded = await auth().verifyIdToken(token);
    } catch {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = decoded.uid;
    const userEmail = (decoded.email || `${userId}@efado.com`).trim().toLowerCase();
    const body = await req.json().catch(() => ({}));
    const { amount, amount_in_kobo, currency: rawCurrency } = body || {};

    const requestedCurrency = String(rawCurrency || 'NGN').trim().toUpperCase();
    const ACTIVE_CURRENCIES = ['NGN', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'GHS', 'ZAR', 'KES', 'XOF'];
    if (requestedCurrency === 'SIRA') {
      return Response.json({
        success: false,
        error: 'SIRA is Coming Soon and not yet in circulation. Deposits in SIRA are disabled.'
      }, { status: 400 });
    }
    if (!ACTIVE_CURRENCIES.includes(requestedCurrency)) {
      return Response.json({
        success: false,
        error: `Unsupported currency "${requestedCurrency}". Supported currencies: ${ACTIVE_CURRENCIES.join(', ')}.`
      }, { status: 400 });
    }

    const numAmount = amount !== undefined && amount !== null
      ? Number(amount)
      : (amount_in_kobo !== undefined && amount_in_kobo !== null ? Number(amount_in_kobo) / 100 : NaN);

    const minAmount = requestedCurrency === 'NGN' ? 100 : requestedCurrency === 'XOF' ? 500 : 1;
    if (!Number.isFinite(numAmount) || numAmount < minAmount || numAmount > 10000000) {
      return Response.json({
        success: false,
        error: `Invalid amount: Must be at least ${minAmount} ${requestedCurrency}`
      }, { status: 400 });
    }

    const reference = `EFADO-FUND-${userId.substring(0, 8)}-${Date.now()}`;
    const originHeader = req.headers.get('origin');
    const baseAppUrl = (originHeader || process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.e-fado.com').replace(/\/$/, '');
    const callbackUrl = `${baseAppUrl}/payment/callback`;

    const db = getServerDb();
    const serverTime = getServerTimestamp();
    if (db) {
      try {
        const txDoc = db.doc(`transactions/${reference}`);
        const userTxDoc = db.doc(`wallets/${userId}/transactions/${reference}`);
        const pendingDoc = db.doc(`pendingPayments/${reference}`);
        const nowIso = new Date().toISOString();
        const txData = {
          type: 'deposit',
          productType: 'WALLET_TOPUP',
          status: 'pending',
          credited: false,
          amount: numAmount,
          currency: requestedCurrency,
          reference,
          userId,
          email: userEmail,
          gateway: 'paystack',
          method: 'Paystack Gateway',
          purpose: 'Wallet Top-up',
          createdAtIso: nowIso,
          timestamp: serverTime,
          createdAt: serverTime,
          updatedAt: serverTime
        };

        let dbTimer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            Promise.all([
              txDoc.set(txData, { merge: true }),
              userTxDoc.set(txData, { merge: true }),
              pendingDoc.set(txData, { merge: true })
            ]),
            new Promise<never>((_, reject) => {
              dbTimer = setTimeout(() => {
                const timeoutErr: any = new Error('Database timed out saving transaction (exceeded 8s). Please try again.');
                timeoutErr.code = 'FIRESTORE_TIMEOUT';
                reject(timeoutErr);
              }, 8000);
            })
          ]);
        } finally {
          if (dbTimer) clearTimeout(dbTimer);
        }
      } catch (dbErr: any) {
        if (dbErr?.code === 'FIRESTORE_TIMEOUT') {
          console.error('[Next.js Paystack Init] Firestore timeout:', dbErr);
          return Response.json({
            success: false,
            error: dbErr.message
          }, { status: 504 });
        }
        console.warn('[Next.js Paystack Init] DB record warning:', dbErr);
      }
    }

    const paystackResponse = await initializePaystackPayment(
      userEmail,
      numAmount,
      reference,
      {
        userId,
        purpose: 'wallet_funding',
        currency: requestedCurrency,
        reference
      },
      callbackUrl,
      requestedCurrency
    );

    const authUrl = paystackResponse?.data?.authorization_url;
    if (!paystackResponse?.status || !authUrl) {
      const msg = paystackResponse?.message || 'Failed to initialize payment with Paystack';
      return Response.json({
        success: false,
        status: false,
        message: msg,
        error: msg,
        details: paystackResponse
      }, { status: 502 });
    }

    return Response.json({
      success: true,
      authorization_url: authUrl,
      reference,
      currency: requestedCurrency,
      access_code: paystackResponse?.data?.access_code
    });

  } catch (error: any) {
    console.error('[Next.js Paystack Init Error]:', error);
    const msg = error?.message || 'Failed to initialize payment';
    const isMissingConfig = msg.includes('PAYSTACK_SECRET_KEY');
    const safeMsg = isMissingConfig
      ? process.env.VERCEL
        ? 'Paystack key not set in Vercel'
        : 'Payment will be processed on live app'
      : msg;
    const status = isMissingConfig
      ? 503
      : typeof error?.status === 'number' && error.status >= 400 && error.status < 600
        ? error.status
        : 500;
    return Response.json({
      success: false,
      status: false,
      message: safeMsg,
      error: safeMsg
    }, { status });
  }
}
