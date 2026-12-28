import type { Express, Request, Response } from 'express';
import crypto from 'crypto';
import {
  auth as getAdminAuth,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount,
  extractBearerToken,
} from './server-firestore.js';
import { isDisabledFutureCurrency, normalizeCurrencyCode } from '../constants/walletCurrencies.js';

interface VerifiedCaller {
  uid: string;
  email: string;
  isAdmin: boolean;
}

const ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

async function verifyCaller(req: Request): Promise<VerifiedCaller | null> {
  const token = extractBearerToken(req);
  if (!token) return null;
  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    const email = String(decoded.email || '').trim().toLowerCase();
    return {
      uid: decoded.uid,
      email,
      isAdmin: ADMIN_EMAILS.has(email) || decoded.role === 'admin' || decoded.admin === true,
    };
  } catch {
    return null;
  }
}

function requireAdminSdk(res: Response): boolean {
  if (!hasAdminServiceAccount()) {
    res.status(503).json({
      success: false,
      code: 'ADMIN_SDK_UNCONFIGURED',
      error:
        'Server wallet settlement requires FIREBASE_SERVICE_ACCOUNT configured on the backend host. Locked Firestore rules block browser wallet writes.',
    });
    return false;
  }
  return true;
}

function safeAmount(raw: any): number | null {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0 || n > 100_000_000) return null;
  return Math.round(n * 100) / 100;
}

function safeString(raw: any, max = 300): string {
  return String(raw ?? '').trim().slice(0, max);
}

function safeRef(prefix: string): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function validateCurrency(raw: any): string {
  const cur = normalizeCurrencyCode(String(raw || 'NGN'));
  if (isDisabledFutureCurrency(cur)) {
    throw new Error(`${cur} is Coming Soon and not yet in circulation.`);
  }
  return cur;
}

function getWalletFieldBalance(pocketData: any, userData: any, sourceWallet: string): number {
  if (sourceWallet === 'depositWallet') {
    return Number(pocketData?.balance ?? pocketData?.depositWallet ?? userData?.depositWallet ?? 0) || 0;
  }
  return Number(userData?.[sourceWallet] ?? 0) || 0;
}

const ALLOWED_SOURCE_WALLETS = new Set(['depositWallet', 'playerWallet', 'cashOutWallet']);
const ALLOWED_DEBIT_TYPES = new Set(['payment', 'withdrawal', 'jamb_fee', 'subscription', 'tip']);

export function registerWalletOpsRoutes(app: Express): void {
  // Public readiness probe (booleans only — never leaks keys or metadata)
  app.get('/api/wallet/ops/health', (_req: Request, res: Response) => {
    res.json({
      success: true,
      adminSdkReady: hasAdminServiceAccount(),
      mode: hasAdminServiceAccount() ? 'admin-sdk-transactional' : 'locked-awaiting-service-account',
    });
  });

  // Initialize NGN deposit pocket with 0 ONLY if missing (never overwrites balance)
  app.post('/api/wallet/ops/init-pocket', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const db = getServerDb();
      const pocketRef = db.doc(`wallets/${caller.uid}/NGN/depositWallet`);
      const balance = await db.runTransaction(async (tx: any) => {
        const snap = await tx.get(pocketRef);
        if (snap.exists) {
          const d = snap.data() || {};
          return Number(d.balance ?? d.depositWallet ?? 0) || 0;
        }
        const now = getServerTimestamp();
        tx.set(
          pocketRef,
          {
            balance: 0,
            depositWallet: 0,
            currency: 'NGN',
            userId: caller.uid,
            createdAt: now,
            updatedAt: now,
          },
          { merge: true }
        );
        return 0;
      });
      return res.json({ success: true, balance });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Pocket init failed' });
    }
  });

  // Create pending manual bank deposit ledger record (NEVER credits balance)
  app.post('/api/wallet/ops/manual-deposit', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const amount = safeAmount(req.body?.amount);
      if (!amount) return res.status(400).json({ success: false, error: 'Invalid deposit amount.' });
      const currency = validateCurrency(req.body?.currency);
      const reference = safeString(req.body?.reference, 80) || safeRef('MDEP');
      const txCustomId = `MAN_DEP_${reference.replace(/[^a-zA-Z0-9_-]/g, '')}`;

      const db = getServerDb();
      const now = getServerTimestamp();
      await db.doc(`transactions/${txCustomId}`).set(
        {
          userId: caller.uid,
          userEmail: caller.email,
          type: 'deposit',
          amount,
          currency,
          status: 'pending',
          reference,
          description: safeString(req.body?.description, 260) || `Bank Transfer (Ref: ${reference})`,
          metadata: {
            gateway: 'direct_bank_transfer',
            depositDocId: safeString(req.body?.depositDocId, 120),
            senderBank: safeString(req.body?.senderBank, 120),
            senderAccountName: safeString(req.body?.senderAccountName, 140),
            bankTransactionId: safeString(req.body?.bankTransactionId, 120),
            proofFileName: safeString(req.body?.proofFileName, 160),
          },
          timestamp: now,
        },
        { merge: true }
      );
      return res.json({ success: true, id: txCustomId, reference, status: 'pending' });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Manual deposit log failed' });
    }
  });

  // Atomically redeem an unused manual game PIN (uses DB amount only — never client amount)
  app.post('/api/wallet/ops/redeem-pin', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    const code = safeString(req.body?.code, 64).toUpperCase();
    if (!code || code.length < 4) {
      return res.status(400).json({ success: false, error: 'Please enter a valid activation code.' });
    }

    try {
      const db = getServerDb();
      const pinRef = db.doc(`manual_game_pins/${code}`);
      const pocketRef = db.doc(`wallets/${caller.uid}/NGN/depositWallet`);
      const userRef = db.doc(`users/${caller.uid}`);
      const txId = `PIN_${code.replace(/[^a-zA-Z0-9_-]/g, '')}`;
      const txRef = db.doc(`transactions/${txId}`);

      const result = await db.runTransaction(async (tx: any) => {
        const [pinSnap, pocketSnap, userSnap] = await Promise.all([
          tx.get(pinRef),
          tx.get(pocketRef),
          tx.get(userRef),
        ]);
        if (!pinSnap.exists) {
          throw Object.assign(new Error('Invalid activation code.'), { status: 404 });
        }
        const pinData = pinSnap.data() || {};
        if (pinData.status === 'completed' || pinData.redeemedBy) {
          throw Object.assign(new Error('This activation code has already been used.'), { status: 409 });
        }
        const creditAmount = safeAmount(pinData.amount);
        if (!creditAmount) {
          throw Object.assign(new Error('Activation code has invalid amount configuration.'), { status: 400 });
        }

        const oldBal = getWalletFieldBalance(pocketSnap.data(), userSnap.data(), 'depositWallet');
        const nextBal = Math.round((oldBal + creditAmount) * 100) / 100;
        const now = getServerTimestamp();

        tx.update(pinRef, {
          status: 'completed',
          redeemedBy: caller.uid,
          redeemedEmail: caller.email,
          activatedAt: now,
        });
        tx.set(
          pocketRef,
          { balance: nextBal, depositWallet: nextBal, currency: 'NGN', userId: caller.uid, updatedAt: now },
          { merge: true }
        );
        tx.set(userRef, { depositWallet: nextBal, updatedAt: now }, { merge: true });
        tx.set(txRef, {
          userId: caller.uid,
          userEmail: caller.email,
          type: 'deposit',
          amount: creditAmount,
          fee: 0,
          currency: 'NGN',
          status: 'completed',
          method: 'Manual Game PIN',
          hub: 'GAMES',
          purpose: 'Manual Game Arena Funding Code Activation',
          reference: code,
          description: `Manual Deposit Code ${code} activated successfully.`,
          timestamp: now,
        });
        return { creditAmount, newBalance: nextBal };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'PIN redemption failed' });
    }
  });

  // Generic atomic wallet debit for legitimate services (VTU, JAMB fee, tip, AI course, subscription)
  app.post('/api/wallet/ops/debit', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const amount = safeAmount(req.body?.amount);
      if (!amount) return res.status(400).json({ success: false, error: 'Invalid debit amount.' });

      const currency = validateCurrency(req.body?.currency);
      const sourceWallet = String(req.body?.sourceWallet || 'depositWallet');
      if (!ALLOWED_SOURCE_WALLETS.has(sourceWallet)) {
        return res.status(400).json({ success: false, error: 'Invalid source wallet.' });
      }
      const txType = String(req.body?.type || 'payment');
      if (!ALLOWED_DEBIT_TYPES.has(txType)) {
        return res.status(400).json({ success: false, error: 'Invalid debit transaction type.' });
      }

      const reference = safeString(req.body?.reference, 90) || safeRef('DEB');
      const purpose = safeString(req.body?.purpose, 140) || 'EFADO Service Payment';
      const description = safeString(req.body?.description, 260) || purpose;

      const db = getServerDb();
      const pocketRef = db.doc(`wallets/${caller.uid}/${currency}/depositWallet`);
      const userRef = db.doc(`users/${caller.uid}`);
      const txRef = db.doc(`transactions/${reference}`);

      const result = await db.runTransaction(async (tx: any) => {
        const existingTx = await tx.get(txRef);
        if (existingTx.exists) {
          return { idempotent: true, reference, txId: txRef.id };
        }

        const [pocketSnap, userSnap] = await Promise.all([tx.get(pocketRef), tx.get(userRef)]);
        const oldBal = getWalletFieldBalance(pocketSnap.data(), userSnap.data(), sourceWallet);
        if (oldBal < amount) {
          throw Object.assign(new Error(`Insufficient balance in ${sourceWallet}.`), { status: 400 });
        }

        const nextBal = Math.round((oldBal - amount) * 100) / 100;
        const now = getServerTimestamp();

        if (sourceWallet === 'depositWallet') {
          tx.set(
            pocketRef,
            { balance: nextBal, depositWallet: nextBal, currency, userId: caller.uid, updatedAt: now },
            { merge: true }
          );
          if (currency === 'NGN') {
            tx.set(userRef, { depositWallet: nextBal, updatedAt: now }, { merge: true });
          }
        } else {
          tx.set(userRef, { [sourceWallet]: nextBal, updatedAt: now }, { merge: true });
        }

        tx.set(txRef, {
          userId: caller.uid,
          userEmail: caller.email,
          type: txType,
          amount,
          currency,
          status: 'completed',
          purpose,
          description,
          reference,
          sourceWallet,
          timestamp: now,
        });

        return { idempotent: false, reference, txId: txRef.id, newBalance: nextBal };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'Wallet debit failed' });
    }
  });

  // Server-authoritative withdrawal request (debits chosen wallet + creates pending withdrawal & tx atomically)
  app.post('/api/wallet/ops/withdrawal-request', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const amount = safeAmount(req.body?.amount);
      if (!amount) return res.status(400).json({ success: false, error: 'Invalid withdrawal amount.' });

      const currency = validateCurrency(req.body?.currency);
      const sourceWallet = String(req.body?.sourceWallet || 'depositWallet');
      if (!ALLOWED_SOURCE_WALLETS.has(sourceWallet)) {
        return res.status(400).json({ success: false, error: 'Invalid source wallet.' });
      }
      const feeRate = Number(req.body?.feeRate ?? 0.03);
      const clampedFeeRate = Number.isFinite(feeRate) && feeRate >= 0 && feeRate <= 0.15 ? feeRate : 0.03;
      const fee = Math.round(amount * clampedFeeRate * 100) / 100;
      const netAmount = Math.round((amount - fee) * 100) / 100;
      const reference = safeString(req.body?.reference, 90) || safeRef('WDR');

      const db = getServerDb();
      const pocketRef = db.doc(`wallets/${caller.uid}/${currency}/depositWallet`);
      const userRef = db.doc(`users/${caller.uid}`);
      const withdrawalRef = db.doc(`withdrawals/${reference}`);
      const txRef = db.doc(`transactions/${reference}`);

      const result = await db.runTransaction(async (tx: any) => {
        const existingW = await tx.get(withdrawalRef);
        if (existingW.exists) {
          return { idempotent: true, reference };
        }
        const [pocketSnap, userSnap] = await Promise.all([tx.get(pocketRef), tx.get(userRef)]);
        const oldBal = getWalletFieldBalance(pocketSnap.data(), userSnap.data(), sourceWallet);
        if (oldBal < amount) {
          throw Object.assign(new Error(`Insufficient balance in ${sourceWallet}.`), { status: 400 });
        }
        const nextBal = Math.round((oldBal - amount) * 100) / 100;
        const now = getServerTimestamp();

        if (sourceWallet === 'depositWallet') {
          tx.set(
            pocketRef,
            { balance: nextBal, depositWallet: nextBal, currency, userId: caller.uid, updatedAt: now },
            { merge: true }
          );
          if (currency === 'NGN') {
            tx.set(userRef, { depositWallet: nextBal, updatedAt: now }, { merge: true });
          }
        } else {
          tx.set(userRef, { [sourceWallet]: nextBal, updatedAt: now }, { merge: true });
        }

        const method = safeString(req.body?.accountDetails?.method || req.body?.method, 80) || 'Wallet Payout';
        tx.set(withdrawalRef, {
          userId: caller.uid,
          userEmail: caller.email,
          amount: netAmount,
          originalAmount: amount,
          fee,
          currency,
          sourceWallet,
          status: 'pending',
          accountDetails: typeof req.body?.accountDetails === 'object' && req.body.accountDetails ? req.body.accountDetails : { method },
          timestamp: now,
        });
        tx.set(txRef, {
          userId: caller.uid,
          userEmail: caller.email,
          type: 'withdrawal',
          amount: netAmount,
          fee,
          currency,
          status: 'pending',
          reference,
          description: safeString(req.body?.description, 260) || `Withdrawal request via ${method}`,
          method,
          timestamp: now,
        });
        return { idempotent: false, reference, netAmount, fee, newBalance: nextBal };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'Withdrawal request failed' });
    }
  });

  // Transfer from telecom vendor earnings wallet into user's NGN depositWallet atomically
  app.post('/api/wallet/ops/vendor-withdraw', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const amount = safeAmount(req.body?.amount);
      if (!amount) return res.status(400).json({ success: false, error: 'Invalid withdrawal amount.' });

      const db = getServerDb();
      const vendorRef = db.doc(`telecom_vendors/${caller.uid}`);
      const pocketRef = db.doc(`wallets/${caller.uid}/NGN/depositWallet`);
      const userRef = db.doc(`users/${caller.uid}`);
      const txId = safeRef('VWD');
      const txRef = db.doc(`transactions/${txId}`);

      const result = await db.runTransaction(async (tx: any) => {
        const [vSnap, pSnap, uSnap] = await Promise.all([
          tx.get(vendorRef),
          tx.get(pocketRef),
          tx.get(userRef),
        ]);
        if (!vSnap.exists) {
          throw Object.assign(new Error('Vendor wallet not found.'), { status: 404 });
        }
        const vendorBal = Number(vSnap.data()?.walletBalance ?? 0) || 0;
        if (vendorBal < amount) {
          throw Object.assign(new Error(`Insufficient vendor balance (${vendorBal}).`), { status: 400 });
        }
        const oldDep = getWalletFieldBalance(pSnap.data(), uSnap.data(), 'depositWallet');
        const nextVendor = Math.round((vendorBal - amount) * 100) / 100;
        const nextDep = Math.round((oldDep + amount) * 100) / 100;
        const now = getServerTimestamp();

        tx.update(vendorRef, { walletBalance: nextVendor, updatedAt: now });
        tx.set(pocketRef, { balance: nextDep, depositWallet: nextDep, currency: 'NGN', userId: caller.uid, updatedAt: now }, { merge: true });
        tx.set(userRef, { depositWallet: nextDep, updatedAt: now }, { merge: true });
        tx.set(txRef, {
          userId: caller.uid,
          userEmail: caller.email,
          type: 'refund',
          amount,
          currency: 'NGN',
          status: 'completed',
          purpose: 'Vendor Wallet Withdrawal',
          description: `Withdrew ₦${amount.toLocaleString()} from telecom vendor wallet to main deposit wallet.`,
          timestamp: now,
        });
        return { newVendorBalance: nextVendor, newDepositBalance: nextDep };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'Vendor withdrawal failed' });
    }
  });

  // Atomic P2P transfer between two EFADO users
  app.post('/api/wallet/ops/p2p-transfer', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const amount = safeAmount(req.body?.amount);
      const targetUserId = safeString(req.body?.targetUserId, 128);
      const currency = validateCurrency(req.body?.currency);
      if (!amount || !targetUserId || targetUserId === caller.uid) {
        return res.status(400).json({ success: false, error: 'Invalid transfer parameters.' });
      }

      const db = getServerDb();
      const senderPocketRef = db.doc(`wallets/${caller.uid}/${currency}/depositWallet`);
      const receiverPocketRef = db.doc(`wallets/${targetUserId}/${currency}/depositWallet`);
      const senderRef = db.doc(`users/${caller.uid}`);
      const receiverRef = db.doc(`users/${targetUserId}`);
      const refBase = safeRef('P2P');

      const result = await db.runTransaction(async (tx: any) => {
        const [sP, rP, sU, rU] = await Promise.all([
          tx.get(senderPocketRef),
          tx.get(receiverPocketRef),
          tx.get(senderRef),
          tx.get(receiverRef),
        ]);
        if (!rU.exists) {
          throw Object.assign(new Error('Recipient account not found.'), { status: 404 });
        }
        const senderBal = getWalletFieldBalance(sP.data(), sU.data(), 'depositWallet');
        if (senderBal < amount) {
          throw Object.assign(new Error('Insufficient balance for transfer.'), { status: 400 });
        }
        const receiverBal = getWalletFieldBalance(rP.data(), rU.data(), 'depositWallet');
        const nextSender = Math.round((senderBal - amount) * 100) / 100;
        const nextReceiver = Math.round((receiverBal + amount) * 100) / 100;
        const now = getServerTimestamp();

        tx.set(senderPocketRef, { balance: nextSender, depositWallet: nextSender, currency, userId: caller.uid, updatedAt: now }, { merge: true });
        tx.set(receiverPocketRef, { balance: nextReceiver, depositWallet: nextReceiver, currency, userId: targetUserId, updatedAt: now }, { merge: true });
        if (currency === 'NGN') {
          tx.set(senderRef, { depositWallet: nextSender, updatedAt: now }, { merge: true });
          tx.set(receiverRef, { depositWallet: nextReceiver, updatedAt: now }, { merge: true });
        }
        tx.set(db.doc(`transactions/${refBase}_SEN`), {
          userId: caller.uid,
          type: 'payment',
          amount,
          currency,
          status: 'completed',
          reference: `${refBase}_SEN`,
          description: safeString(req.body?.description, 240) || `P2P transfer to ${targetUserId}`,
          timestamp: now,
        });
        tx.set(db.doc(`transactions/${refBase}_REC`), {
          userId: targetUserId,
          type: 'deposit',
          amount,
          currency,
          status: 'completed',
          reference: `${refBase}_REC`,
          description: `P2P transfer received from ${caller.email}`,
          timestamp: now,
        });
        return { reference: refBase, newBalance: nextSender };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'P2P transfer failed' });
    }
  });

  // Server-authoritative direct buy of an advertised asset (reads ad price from DB — ignores client price!)
  app.post('/api/wallet/ops/direct-buy-ad', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    const adId = safeString(req.body?.adId, 128);
    if (!adId) return res.status(400).json({ success: false, error: 'Missing adId.' });

    try {
      const db = getServerDb();
      const adRef = db.doc(`ad_listings/${adId}`);
      const buyerPocketRef = db.doc(`wallets/${caller.uid}/NGN/depositWallet`);
      const buyerRef = db.doc(`users/${caller.uid}`);
      const orderRef = db.doc(`market_orders/${safeRef('ADBUY')}`);

      const result = await db.runTransaction(async (tx: any) => {
        const [adSnap, pocketSnap, buyerSnap] = await Promise.all([
          tx.get(adRef),
          tx.get(buyerPocketRef),
          tx.get(buyerRef),
        ]);
        if (!adSnap.exists) {
          throw Object.assign(new Error('Listing not found.'), { status: 404 });
        }
        const ad = adSnap.data() || {};
        const itemPrice = safeAmount(ad.price);
        if (!itemPrice) {
          throw Object.assign(new Error('Listing has no valid price.'), { status: 400 });
        }
        const pocketBal = Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0;
        const playerBal = Number(buyerSnap.data()?.playerWallet ?? 0) || 0;
        const useDeposit = pocketBal >= itemPrice;
        if (!useDeposit && playerBal < itemPrice) {
          throw Object.assign(new Error('Insufficient wallet balance.'), { status: 400 });
        }

        const now = getServerTimestamp();
        if (useDeposit) {
          const nextBal = Math.round((pocketBal - itemPrice) * 100) / 100;
          tx.set(buyerPocketRef, { balance: nextBal, depositWallet: nextBal, currency: 'NGN', userId: caller.uid, updatedAt: now }, { merge: true });
          tx.set(buyerRef, { depositWallet: nextBal, updatedAt: now }, { merge: true });
        } else {
          const nextPlayer = Math.round((playerBal - itemPrice) * 100) / 100;
          tx.set(buyerRef, { playerWallet: nextPlayer, updatedAt: now }, { merge: true });
        }

        const orderCode = `EFD-BUY-${crypto.randomInt(100000, 999999)}`;
        tx.set(orderRef, {
          orderCode,
          userId: caller.uid,
          userEmail: caller.email,
          vendorId: ad.vendorId || 'EFADO_SELLER',
          items: [{ id: adId, title: ad.title || 'Item', price: itemPrice, quantity: 1, image: ad.photos?.[0] || '' }],
          totalAmount: itemPrice,
          status: 'paid_pending_delivery',
          paymentMethod: 'EFADO_WALLET',
          contact: ad.contact || {},
          createdAt: now,
        });
        tx.set(db.doc(`transactions/${orderRef.id}_BUY`), {
          userId: caller.uid,
          userEmail: caller.email,
          type: 'withdrawal',
          amount: itemPrice,
          currency: 'NGN',
          status: 'completed',
          reference: orderRef.id,
          description: `Direct Purchase of Advertised Asset: "${safeString(ad.title, 120)}"`,
          timestamp: now,
        });

        if (ad.vendorId && typeof ad.vendorId === 'string' && ad.vendorId !== caller.uid) {
          const sellerRef = db.doc(`users/${ad.vendorId}`);
          const sellerSnap = await tx.get(sellerRef);
          if (sellerSnap.exists) {
            const sp = Number(sellerSnap.data()?.playerWallet ?? 0) || 0;
            const sc = Number(sellerSnap.data()?.cashOutWallet ?? 0) || 0;
            tx.set(
              sellerRef,
              {
                playerWallet: Math.round((sp + itemPrice) * 100) / 100,
                cashOutWallet: Math.round((sc + itemPrice) * 100) / 100,
                updatedAt: now,
              },
              { merge: true }
            );
            tx.set(db.doc(`transactions/${orderRef.id}_SELL`), {
              userId: ad.vendorId,
              userEmail: ad.contact?.email || 'Vendor',
              type: 'deposit',
              amount: itemPrice,
              currency: 'NGN',
              status: 'completed',
              reference: orderRef.id,
              description: `Product sale proceeds for "${safeString(ad.title, 120)}"`,
              timestamp: now,
            });
          }
        }

        return { orderId: orderRef.id, orderCode, totalAmount: itemPrice };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'Direct purchase failed' });
    }
  });

  // Atomic loan funding by lender (reads amount strictly from loan_applications/{id} in DB!)
  app.post('/api/wallet/ops/loan-fund', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    const applicationId = safeString(req.body?.applicationId, 128);
    if (!applicationId) return res.status(400).json({ success: false, error: 'Missing applicationId.' });

    try {
      const db = getServerDb();
      const appRef = db.doc(`loan_applications/${applicationId}`);
      const lenderRef = db.doc(`users/${caller.uid}`);

      const result = await db.runTransaction(async (tx: any) => {
        const [aSnap, lSnap] = await Promise.all([tx.get(appRef), tx.get(lenderRef)]);
        if (!aSnap.exists) throw Object.assign(new Error('Loan application not found.'), { status: 404 });
        const appData = aSnap.data() || {};
        if (appData.status === 'approved' || appData.fundedAt) {
          throw Object.assign(new Error('Loan application already funded.'), { status: 409 });
        }
        const amount = safeAmount(appData.amount);
        const borrowerId = safeString(appData.userId, 128);
        if (!amount || !borrowerId || borrowerId === caller.uid) {
          throw Object.assign(new Error('Invalid loan application record.'), { status: 400 });
        }
        const lenderBal = Number(lSnap.data()?.playerWallet ?? 0) || 0;
        if (lenderBal < amount) {
          throw Object.assign(new Error('Insufficient Win Wallet balance to fund loan.'), { status: 400 });
        }
        const borrowerRef = db.doc(`users/${borrowerId}`);
        const bSnap = await tx.get(borrowerRef);
        const borrowerBal = Number(bSnap.data()?.playerWallet ?? 0) || 0;
        const now = getServerTimestamp();

        tx.update(appRef, { status: 'approved', fundedBy: safeString(req.body?.businessName, 120) || caller.email, fundedAt: now });
        tx.set(lenderRef, { playerWallet: Math.round((lenderBal - amount) * 100) / 100, updatedAt: now }, { merge: true });
        tx.set(borrowerRef, { playerWallet: Math.round((borrowerBal + amount) * 100) / 100, updatedAt: now }, { merge: true });

        const refBase = safeRef('LOAN');
        tx.set(db.doc(`transactions/${refBase}_LEN`), {
          userId: caller.uid,
          amount: -amount,
          type: 'loan_funded',
          category: 'Lending',
          status: 'completed',
          description: `Disbursed loan funding to borrower ${safeString(appData.userName, 120)}`,
          timestamp: now,
        });
        tx.set(db.doc(`transactions/${refBase}_BOR`), {
          userId: borrowerId,
          amount,
          type: 'loan_received',
          category: 'Borrowing',
          status: 'completed',
          description: `Disbursed loan principal funded by ${safeString(req.body?.businessName, 120) || caller.email}`,
          timestamp: now,
        });
        return { amount, reference: refBase };
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      const status = Number(err?.status) || 500;
      return res.status(status).json({ success: false, error: err?.message || 'Loan funding failed' });
    }
  });

  // Non-balance-mutating audit log (blocks fake completed deposits!)
  app.post('/api/wallet/ops/log-tx', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    const txType = safeString(req.body?.type, 40) || 'payment';
    if (txType === 'deposit' && req.body?.status === 'completed') {
      return res.status(403).json({
        success: false,
        error: 'Completed deposits cannot be logged from the browser; use server payment verification webhooks.',
      });
    }
    if (txType === 'game_win') {
      return res.status(403).json({
        success: false,
        error: 'Game payouts can only be recorded by server game engines.',
      });
    }

    try {
      const amount = Number(req.body?.amount ?? 0);
      if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) {
        return res.status(400).json({ success: false, error: 'Invalid transaction amount.' });
      }
      const currency = validateCurrency(req.body?.currency);
      const reference = safeString(req.body?.reference, 90) || safeRef('LOG');
      const db = getServerDb();
      await db.doc(`transactions/${reference}`).set(
        {
          userId: caller.uid,
          userEmail: caller.email,
          type: txType,
          amount,
          currency,
          status: safeString(req.body?.status, 30) || 'completed',
          purpose: safeString(req.body?.purpose, 140),
          description: safeString(req.body?.description, 260),
          paymentMethod: safeString(req.body?.paymentMethod, 80),
          flwRef: safeString(req.body?.flwRef, 120) || null,
          reference,
          ledgerOnly: true,
          timestamp: getServerTimestamp(),
        },
        { merge: true }
      );
      return res.json({ success: true, id: reference, reference });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Transaction log failed' });
    }
  });

  // Persist creator wallet summary mirror safely via Admin SDK
  app.post('/api/wallet/ops/creator-sync', async (req: Request, res: Response) => {
    const caller = await verifyCaller(req);
    if (!caller) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!requireAdminSdk(res)) return;

    try {
      const db = getServerDb();
      const available = Math.max(0, Number(req.body?.available ?? 0) || 0);
      const pending = Math.max(0, Number(req.body?.pending ?? 0) || 0);
      await db.doc(`wallets/${caller.uid}`).set(
        {
          creatorWallet: { available, pending },
          lastUpdated: getServerTimestamp(),
        },
        { merge: true }
      );
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Creator sync failed' });
    }
  });
}
