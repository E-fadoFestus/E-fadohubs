import crypto from 'crypto';
import {
  getPaystackBalance,
  resolveAccountNumber,
  createTransferRecipient,
  initiateTransfer
} from '../../../../lib/paystack.js';
import {
  auth,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount,
  authedDocGet,
  authedDocCreate,
  authedDocPatch
} from '../../../../lib/server-firestore.js';

const ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com'
]);

const MIN_CEO_TRANSFER_NGN = 100;
const MAX_CEO_TRANSFER_NGN = 50_000_000;

async function isAuthorizedCeo(decoded: any, idToken: string): Promise<boolean> {
  const email = String(decoded?.email || '').trim().toLowerCase();
  if (email && ADMIN_EMAILS.has(email)) return true;

  try {
    const userSnap = await authedDocGet(`users/${decoded.uid}`, idToken);
    const uData = userSnap?.exists ? userSnap.data() : null;
    if (uData && (uData.role === 'admin' || uData.is_super_admin === true)) {
      return true;
    }
  } catch {
    // Non-fatal fallback
  }
  return false;
}

async function debitCeoBenefitVault(opts: {
  idToken: string;
  amount: number;
  reference: string;
  actorEmail: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  reason: string;
}): Promise<{ previousBalance: number; newBalance: number }> {
  const { idToken, amount, reference, actorEmail, bankCode, bankName, accountNumber, accountName, reason } = opts;
  const nowIso = new Date().toISOString();

  const buildBaseRecord = () => ({
    userId: 'ADMIN_CEO',
    userEmail: actorEmail || 'efado226@gmail.com',
    type: 'withdrawal',
    isCeoVaultTransfer: true,
    isRealTransfer: true,
    sourceWallet: 'adminWallet',
    gateway: 'paystack',
    method: 'Paystack Live Transfer',
    purpose: 'CEO Benefit Vault Cash-Out',
    amount,
    currency: 'NGN',
    status: 'pending',
    reference,
    bankCode,
    bankName,
    accountNumber,
    accountName,
    reason,
    description: `CEO Paystack Cash-Out to ${accountName} (${bankName} - ${accountNumber})`,
    processedBy: actorEmail || 'CEO',
    processedDateString: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' }),
    accountDetails: {
      bankName,
      bankCode,
      accountNumber,
      accountName,
      currency: 'NGN'
    },
    createdAtIso: nowIso
  });

  if (hasAdminServiceAccount()) {
    const db = getServerDb();
    const serverTime = getServerTimestamp();
    const adminRef = db.doc('adminStats/global');
    const txRef = db.doc(`transactions/${reference}`);
    const wdRef = db.doc(`withdrawals/${reference}`);
    const logRef = db.doc(`admin_logs/${reference}`);

    let previousBalance = 0;
    let newBalance = 0;

    await db.runTransaction(async (tx: any) => {
      const adminSnap = await tx.get(adminRef);
      if (!adminSnap.exists) {
        throw new Error('VAULT_EMPTY: Benefit Vault ledger (adminStats/global) has not been initialized yet.');
      }
      const adminData = adminSnap.data() || {};
      previousBalance = Number(adminData.adminWallet || 0);
      if (!Number.isFinite(previousBalance) || amount > previousBalance) {
        throw new Error(`INSUFFICIENT_VAULT: Benefit Vault has ₦${Math.max(0, previousBalance).toLocaleString()}, less than ₦${amount.toLocaleString()}.`);
      }
      newBalance = Number((previousBalance - amount).toFixed(2));
      tx.set(adminRef, { adminWallet: newBalance, lastUpdated: serverTime }, { merge: true });

      const rec = {
        ...buildBaseRecord(),
        timestamp: serverTime,
        createdAt: serverTime,
        updatedAt: serverTime
      };
      tx.set(txRef, rec, { merge: true });
      tx.set(wdRef, rec, { merge: true });
      tx.set(logRef, {
        action: 'CEO_PAYSTACK_TRANSFER_INITIATED',
        amount,
        currency: 'NGN',
        reference,
        admin: actorEmail || 'CEO',
        timestamp: serverTime,
        details: {
          bankName,
          bankCode,
          accountNumber,
          accountName,
          previousVaultBalance: previousBalance,
          newVaultBalance: newBalance
        }
      });
    });

    return { previousBalance, newBalance };
  }

  // Zero-SA path using caller's authenticated Admin Firebase ID token + Firestore optimistic concurrency
  const adminSnap = await authedDocGet('adminStats/global', idToken);
  if (!adminSnap.exists) {
    throw new Error('VAULT_EMPTY: Benefit Vault ledger (adminStats/global) has not been initialized yet.');
  }
  const adminData = adminSnap.data() || {};
  const previousBalance = Number(adminData.adminWallet || 0);
  if (!Number.isFinite(previousBalance) || amount > previousBalance) {
    throw new Error(`INSUFFICIENT_VAULT: Benefit Vault has ₦${Math.max(0, previousBalance).toLocaleString()}, less than ₦${amount.toLocaleString()}.`);
  }
  const newBalance = Number((previousBalance - amount).toFixed(2));

  await authedDocPatch(
    'adminStats/global',
    {
      adminWallet: newBalance,
      lastUpdated: new Date()
    },
    idToken,
    adminSnap.updateTime
  );

  const nowDate = new Date();
  const rec = {
    ...buildBaseRecord(),
    timestamp: nowDate,
    createdAt: nowDate,
    updatedAt: nowDate
  };

  await Promise.all([
    authedDocCreate(`transactions/${reference}`, rec, idToken),
    authedDocCreate(`withdrawals/${reference}`, rec, idToken),
    authedDocCreate(
      `admin_logs/${reference}`,
      {
        action: 'CEO_PAYSTACK_TRANSFER_INITIATED',
        amount,
        currency: 'NGN',
        reference,
        admin: actorEmail || 'CEO',
        timestamp: nowDate,
        details: {
          bankName,
          bankCode,
          accountNumber,
          accountName,
          previousVaultBalance: previousBalance,
          newVaultBalance: newBalance
        }
      },
      idToken
    )
  ]);

  return { previousBalance, newBalance };
}

async function refundCeoBenefitVault(opts: {
  idToken: string;
  amount: number;
  reference: string;
  errorMessage: string;
}): Promise<number | null> {
  const { idToken, amount, reference, errorMessage } = opts;
  const failPatch = {
    status: 'failed',
    transfer_status: 'failed',
    refunded: true,
    refundAmount: amount,
    error: errorMessage,
    failureReason: errorMessage,
    updatedAt: new Date()
  };

  if (hasAdminServiceAccount()) {
    const db = getServerDb();
    const serverTime = getServerTimestamp();
    const adminRef = db.doc('adminStats/global');
    const txRef = db.doc(`transactions/${reference}`);
    const wdRef = db.doc(`withdrawals/${reference}`);
    let restoredBalance = 0;

    await db.runTransaction(async (tx: any) => {
      const adminSnap = await tx.get(adminRef);
      const cur = adminSnap.exists ? Number(adminSnap.data()?.adminWallet || 0) : 0;
      restoredBalance = Number((cur + amount).toFixed(2));
      tx.set(adminRef, { adminWallet: restoredBalance, lastUpdated: serverTime }, { merge: true });
      tx.set(txRef, { ...failPatch, updatedAt: serverTime }, { merge: true });
      tx.set(wdRef, { ...failPatch, updatedAt: serverTime }, { merge: true });
    });
    return restoredBalance;
  }

  const adminSnap = await authedDocGet('adminStats/global', idToken);
  const cur = adminSnap.exists ? Number(adminSnap.data()?.adminWallet || 0) : 0;
  const restoredBalance = Number((cur + amount).toFixed(2));
  await authedDocPatch(
    'adminStats/global',
    { adminWallet: restoredBalance, lastUpdated: new Date() },
    idToken,
    adminSnap.updateTime
  );
  await Promise.all([
    authedDocPatch(`transactions/${reference}`, failPatch, idToken),
    authedDocPatch(`withdrawals/${reference}`, failPatch, idToken)
  ]);
  return restoredBalance;
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization') || req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split('Bearer ')[1]?.trim() : null;
    if (!token) {
      return Response.json({ success: false, error: 'Unauthorized: Sign in with your Admin Firebase account first.' }, { status: 401 });
    }

    let decoded: any;
    try {
      decoded = await auth().verifyIdToken(token);
    } catch {
      return Response.json({ success: false, error: 'Unauthorized: Invalid or expired session token.' }, { status: 401 });
    }

    if (!decoded?.uid) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const isCeo = await isAuthorizedCeo(decoded, token);
    if (!isCeo) {
      return Response.json({ success: false, error: 'Forbidden: Only authorized CEO / Admin accounts can transfer from the Benefit Vault.' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const numAmount = Number(body?.amount);
    if (!Number.isFinite(numAmount) || numAmount < MIN_CEO_TRANSFER_NGN || numAmount > MAX_CEO_TRANSFER_NGN) {
      return Response.json(
        {
          success: false,
          error: `Amount must be between ₦${MIN_CEO_TRANSFER_NGN.toLocaleString()} and ₦${MAX_CEO_TRANSFER_NGN.toLocaleString()}.`
        },
        { status: 400 }
      );
    }

    const cleanAccount = String(body?.account_number || '').trim().replace(/\D/g, '');
    if (cleanAccount.length !== 10) {
      return Response.json({ success: false, error: 'Please enter a valid 10-digit NUBAN account number.' }, { status: 400 });
    }

    const cleanBank = String(body?.bank_code || '').trim();
    if (!cleanBank || cleanBank === '000' || !/^[a-zA-Z0-9_-]{2,20}$/.test(cleanBank)) {
      return Response.json({ success: false, error: 'Please select a valid Nigerian bank from the list.' }, { status: 400 });
    }

    const cleanBankName = String(body?.bank_name || '').trim().slice(0, 80) || 'Nigerian Bank';
    const cleanReason =
      String(body?.reason || '')
        .trim()
        .replace(/[\r\n]+/g, ' ')
        .slice(0, 120) || 'EFADO CEO Benefit Vault Cash-Out';

    // 1. Check live Paystack Available Balance first so notebook Vault balance is never confused with actual bank liquidity
    let paystackNgnBalanceMajor = 0;
    try {
      const balanceRes = await getPaystackBalance();
      const balances = Array.isArray(balanceRes?.data) ? balanceRes.data : [];
      const ngnObj = balances.find((b: any) => String(b?.currency || '').toUpperCase() === 'NGN') || balances[0];
      const balanceKobo = Number(ngnObj?.balance || 0);
      paystackNgnBalanceMajor = Number((balanceKobo / 100).toFixed(2));
      if (balanceKobo < Math.round(numAmount * 100)) {
        return Response.json(
          {
            success: false,
            error: `Insufficient Real Paystack Balance: Only ₦${paystackNgnBalanceMajor.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} is settled in Paystack right now, so ₦${numAmount.toLocaleString()} cannot be sent. Benefit Vault is internal notebook profit; top up or wait for Paystack settlements.`,
            paystackBalanceNgn: paystackNgnBalanceMajor
          },
          { status: 400 }
        );
      }
    } catch (balErr: any) {
      const msg = String(balErr?.message || 'Unable to verify live Paystack balance.');
      const isMissingKey = msg.includes('PAYSTACK_SECRET_KEY');
      return Response.json(
        {
          success: false,
          error: isMissingKey
            ? 'PAYSTACK_SECRET_KEY is not configured on the server. Add your live Paystack Secret Key to enable real bank transfers.'
            : `Could not verify live Paystack balance: ${msg}`
        },
        { status: isMissingKey ? 500 : 502 }
      );
    }

    // 2. Always re-verify destination account name directly with Paystack NIBSS before transferring
    let verifiedAccountName = '';
    try {
      const resolveRes = await resolveAccountNumber(cleanAccount, cleanBank);
      verifiedAccountName = String(resolveRes?.data?.account_name || '').trim();
      if (!verifiedAccountName) {
        return Response.json(
          { success: false, error: 'Destination bank account could not be verified. Check bank and 10-digit account number.' },
          { status: 400 }
        );
      }
    } catch (resErr: any) {
      const isTimeout = resErr?.status === 504;
      return Response.json(
        {
          success: false,
          error: isTimeout
            ? 'Bank verification timed out. Please try again in a few seconds.'
            : (resErr?.message || 'Failed to verify destination bank account name.')
        },
        { status: isTimeout ? 504 : 400 }
      );
    }

    // 3. Create / retrieve Paystack Transfer Recipient
    let recipientCode = '';
    try {
      const recipientRes = await createTransferRecipient(verifiedAccountName, cleanAccount, cleanBank, 'NGN');
      recipientCode = String(recipientRes?.data?.recipient_code || '').trim();
      if (!recipientCode) {
        return Response.json({ success: false, error: 'Paystack failed to create a transfer recipient for this bank account.' }, { status: 502 });
      }
    } catch (recErr: any) {
      return Response.json(
        {
          success: false,
          error: recErr?.message || 'Paystack rejected beneficiary registration for this bank account.'
        },
        { status: 400 }
      );
    }

    // 4. Atomically debit Benefit Vault (adminStats/global.adminWallet) BEFORE calling Paystack /transfer
    const reference = `EFADO-CEO-PO-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const actorEmail = String(decoded.email || 'efado226@gmail.com').trim().toLowerCase();

    let newVaultBalance = 0;
    try {
      const debitRes = await debitCeoBenefitVault({
        idToken: token,
        amount: numAmount,
        reference,
        actorEmail,
        bankCode: cleanBank,
        bankName: cleanBankName,
        accountNumber: cleanAccount,
        accountName: verifiedAccountName,
        reason: cleanReason
      });
      newVaultBalance = debitRes.newBalance;
    } catch (debitErr: any) {
      const msg = String(debitErr?.message || 'Failed to debit Benefit Vault.');
      const isInsufficient = msg.startsWith('INSUFFICIENT_VAULT:') || msg.startsWith('VAULT_EMPTY:');
      return Response.json(
        {
          success: false,
          error: msg.replace(/^(INSUFFICIENT_VAULT|VAULT_EMPTY):\s*/, '')
        },
        { status: isInsufficient ? 400 : 500 }
      );
    }

    // 5. Execute REAL Paystack Transfer to CEO's external bank account
    try {
      const transferRes = await initiateTransfer(numAmount, recipientCode, reference, cleanReason);
      const transferData = transferRes?.data || {};
      const transferCode = String(transferData?.transfer_code || '').trim();
      const transferStatus = String(transferData?.status || 'pending').trim().toLowerCase();

      if (!transferRes?.status || !transferCode) {
        throw new Error(transferRes?.message || 'Paystack did not return a transfer confirmation code.');
      }

      const finalStatus = transferStatus === 'success' ? 'completed' : 'pending';
      const statusUpdate = {
        status: finalStatus,
        transfer_code: transferCode,
        transfer_status: transferStatus,
        recipient_code: recipientCode,
        updatedAt: new Date()
      };

      try {
        if (hasAdminServiceAccount()) {
          const db = getServerDb();
          const serverTime = getServerTimestamp();
          await Promise.all([
            db.doc(`transactions/${reference}`).set({ ...statusUpdate, updatedAt: serverTime }, { merge: true }),
            db.doc(`withdrawals/${reference}`).set({ ...statusUpdate, updatedAt: serverTime }, { merge: true })
          ]);
        } else {
          await Promise.all([
            authedDocPatch(`transactions/${reference}`, statusUpdate, token),
            authedDocPatch(`withdrawals/${reference}`, statusUpdate, token)
          ]);
        }
      } catch (patchErr) {
        console.warn('[CEO Cash-Out Status Sync Notice]:', patchErr);
      }

      // Fetch refreshed live Paystack balance (best effort)
      let updatedPaystackBalanceNgn: number | null = null;
      try {
        const postBalRes = await getPaystackBalance();
        const postBalances = Array.isArray(postBalRes?.data) ? postBalRes.data : [];
        const ngnPost = postBalances.find((b: any) => String(b?.currency || '').toUpperCase() === 'NGN') || postBalances[0];
        if (ngnPost && ngnPost.balance !== undefined) {
          updatedPaystackBalanceNgn = Number((Number(ngnPost.balance) / 100).toFixed(2));
        }
      } catch {
        // Non-fatal
      }

      const statusMessage =
        transferStatus === 'success'
          ? `Real Paystack transfer of ₦${numAmount.toLocaleString()} sent to ${verifiedAccountName} (${cleanBankName} • ${cleanAccount})!`
          : transferStatus === 'otp'
            ? `Paystack transfer ₦${numAmount.toLocaleString()} created (${transferCode}) — Paystack OTP confirmation is enabled on your Paystack Dashboard; approve the OTP in Paystack to release funds.`
            : `Real Paystack transfer of ₦${numAmount.toLocaleString()} to ${verifiedAccountName} (${cleanBankName}) is ${transferStatus.toUpperCase()} and settling to your bank.`;

      return Response.json({
        success: true,
        message: statusMessage,
        reference,
        transfer_code: transferCode,
        transfer_status: transferStatus,
        recipient_code: recipientCode,
        amount: numAmount,
        currency: 'NGN',
        bankName: cleanBankName,
        bankCode: cleanBank,
        accountNumber: cleanAccount,
        accountName: verifiedAccountName,
        newVaultBalance,
        updatedPaystackBalanceNgn
      });
    } catch (transferErr: any) {
      const errMsg = String(transferErr?.message || 'Paystack transfer failed');
      console.error('[CEO Paystack Cash-Out Failed -> Refunding Benefit Vault]:', errMsg);

      let restoredVaultBalance: number | null = null;
      try {
        restoredVaultBalance = await refundCeoBenefitVault({
          idToken: token,
          amount: numAmount,
          reference,
          errorMessage: errMsg
        });
      } catch (refundErr) {
        console.error('[CRITICAL] CEO Benefit Vault refund failed after Paystack error:', refundErr);
      }

      return Response.json(
        {
          success: false,
          refundedToVault: restoredVaultBalance !== null,
          restoredVaultBalance,
          reference,
          error: `Paystack transfer failed (${errMsg}). Your Benefit Vault balance has been restored.`
        },
        { status: transferErr?.status && transferErr.status >= 400 && transferErr.status < 500 ? 400 : 502 }
      );
    }
  } catch (error: any) {
    console.error('[CEO Paystack Cash-Out Route Error]:', error);
    return Response.json(
      {
        success: false,
        error: error?.message || 'Server error processing CEO Paystack cash-out'
      },
      { status: 500 }
    );
  }
}
