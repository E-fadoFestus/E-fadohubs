import { verifyPaystackSignature } from '../../../../lib/paystack.js';
import { getServerDb, getServerTimestamp } from '../../../../lib/server-firestore.js';
import { centralPaymentAndAccessEngine } from '../../../../lib/central-payment-engine.js';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-paystack-signature') || '';

    const isValid = verifyPaystackSignature(rawBody, signature);
    if (!isValid) {
      console.error('[Next.js Paystack Webhook] Invalid signature rejected');
      return Response.json({ success: false, message: 'Invalid Paystack signature' }, { status: 401 });
    }

    let payload: any = {};
    try {
      payload = JSON.parse(rawBody);
    } catch {
      payload = {};
    }

    const event = payload.event;
    const data = payload.data || {};
    const reference = String(data.reference || '').trim();

    if (event === 'charge.success') {
      if (!reference) {
        return Response.json({ success: true, ignored: true, reason: 'No reference' }, { status: 200 });
      }
      const result = await centralPaymentAndAccessEngine({
        reference,
        gateway: 'paystack',
        fromWebhook: true,
        webhookPayload: data,
      });
      return Response.json(
        {
          success: true,
          status: result.status,
          productType: result.productType,
          alreadyVerified: result.alreadyVerified,
        },
        { status: 200 }
      );
    }

    const db = getServerDb();
    if (!db) {
      return Response.json({ success: true, warning: 'DB connection offline' }, { status: 200 });
    }

    const serverTime = getServerTimestamp();

    if (event === 'transfer.success') {
      if (reference) {
        const txDoc = db.doc(`transactions/${reference}`);
        const txSnap = await txDoc.get();
        if (txSnap.exists) {
          const txData = txSnap.data();
          const userId = txData?.userId;
          const successPatch = {
            status: 'completed',
            transfer_status: 'success',
            settledAt: serverTime,
            updatedAt: serverTime
          };
          await txDoc.set(successPatch, { merge: true });
          if (txData?.isCeoVaultTransfer || txData?.sourceWallet === 'adminWallet' || userId === 'ADMIN_CEO') {
            await db.doc(`withdrawals/${reference}`).set(successPatch, { merge: true });
          } else if (userId) {
            await db.doc(`wallets/${userId}/transactions/${reference}`).set(successPatch, { merge: true });
          }
        }
      }
      return Response.json({ success: true, status: 'transfer_success_handled' }, { status: 200 });
    }

    if (event === 'transfer.failed' || event === 'transfer.reversed') {
      if (reference) {
        const txDoc = db.doc(`transactions/${reference}`);
        const txSnap = await txDoc.get();

        if (txSnap.exists) {
          const txData = txSnap.data();
          const userId = txData.userId;
          const withdrawAmount = Number(txData.amount || 0);
          const wdCurrency = String(txData.currency || 'NGN').trim().toUpperCase();
          const sourceWallet = txData.sourceWallet || 'depositWallet';
          const isCeoVault =
            txData.isCeoVaultTransfer === true ||
            sourceWallet === 'adminWallet' ||
            userId === 'ADMIN_CEO';

          if (txData.status === 'pending' && !txData.refunded && withdrawAmount > 0) {
            if (isCeoVault) {
              const adminRef = db.doc('adminStats/global');
              const wdRef = db.doc(`withdrawals/${reference}`);
              await db.runTransaction(async (transaction: any) => {
                const adminSnap = await transaction.get(adminRef);
                const oldAdminBal = adminSnap.exists ? Number(adminSnap.data()?.adminWallet || 0) : 0;
                const restoredBal = Number((oldAdminBal + withdrawAmount).toFixed(2));
                transaction.set(adminRef, {
                  adminWallet: restoredBal,
                  lastUpdated: serverTime
                }, { merge: true });

                const failRecord = {
                  status: 'failed',
                  transfer_status: 'failed',
                  refunded: true,
                  refundAmount: withdrawAmount,
                  failureReason: data.reason || 'Transfer failed or reversed by destination bank',
                  updatedAt: serverTime
                };
                transaction.set(txDoc, failRecord, { merge: true });
                transaction.set(wdRef, failRecord, { merge: true });
              });
            } else if (userId) {
              const walletRef = db.doc(`wallets/${userId}/${wdCurrency}/depositWallet`);
              const userRef = db.doc(`users/${userId}`);

              await db.runTransaction(async (transaction: any) => {
                if (sourceWallet === 'playerWallet' || sourceWallet === 'cashOutWallet') {
                  const userSnap = await transaction.get(userRef);
                  const oldBal = userSnap.exists ? Number(userSnap.data()?.[sourceWallet] || 0) : 0;
                  transaction.set(userRef, {
                    [sourceWallet]: oldBal + withdrawAmount,
                    updatedAt: serverTime
                  }, { merge: true });
                } else {
                  const walletSnap = await transaction.get(walletRef);
                  const oldBalance = walletSnap.exists ? Number(walletSnap.data()?.balance ?? walletSnap.data()?.depositWallet ?? 0) : 0;
                  const refundedBalance = oldBalance + withdrawAmount;
                  transaction.set(walletRef, {
                    balance: refundedBalance,
                    depositWallet: refundedBalance,
                    currency: wdCurrency,
                    updatedAt: serverTime
                  }, { merge: true });
                }

                const failRecord = {
                  status: 'failed',
                  refunded: true,
                  refundAmount: withdrawAmount,
                  failureReason: data.reason || 'Transfer failed or reversed by destination bank',
                  updatedAt: serverTime
                };

                transaction.set(txDoc, failRecord, { merge: true });
                transaction.set(db.doc(`wallets/${userId}/transactions/${reference}`), failRecord, { merge: true });
              });
            }
          }
        }
      }
      return Response.json({ success: true, status: 'transfer_failure_refunded' }, { status: 200 });
    }

    return Response.json({ success: true, status: 'event_acknowledged' }, { status: 200 });

  } catch (error: any) {
    console.error('[Next.js Webhook Error]:', error);
    return Response.json({ success: true, warning: error.message }, { status: 200 });
  }
}
