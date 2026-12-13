import {
  auth,
  authedColWhereEq,
  authedDocGet,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount
} from './server-firestore.js';

export interface VerifiedGameCaller {
  authUid: string;
  canonicalUid: string;
  email: string;
  displayName: string;
  idToken: string;
}

export type GameLedgerId =
  | 'spinGame'
  | 'moneyCard'
  | 'tradingGame'
  | 'equilibrium'
  | 'deepSeaJet'
  | 'moneyQuiz';

export function extractBearerFromRequest(req: Request | any): string {
  if (req?.headers && typeof req.headers.get === 'function') {
    const hdr = String(req.headers.get('Authorization') || req.headers.get('authorization') || '').trim();
    return hdr.startsWith('Bearer ') ? hdr.slice(7).trim() : '';
  }
  const hdr = String(req?.headers?.authorization || req?.headers?.Authorization || '').trim();
  return hdr.startsWith('Bearer ') ? hdr.slice(7).trim() : '';
}

export async function verifyGameCaller(req: Request | any): Promise<VerifiedGameCaller | null> {
  const token = extractBearerFromRequest(req);
  if (!token) return null;

  let decoded: any;
  try {
    decoded = await auth().verifyIdToken(token);
  } catch (err: any) {
    console.warn('[Game Auth] verifyIdToken failed:', err?.message || err);
    return null;
  }
  if (!decoded?.uid) return null;

  const authUid = String(decoded.uid);
  const rawEmail = String(decoded.email || '').trim();
  const emailLower = rawEmail.toLowerCase();
  const fallbackName = String(decoded.name || (rawEmail ? rawEmail.split('@')[0] : 'EFADO Pilot')).trim();

  let canonicalUid = authUid;
  let displayName = fallbackName;

  try {
    const directSnap = await authedDocGet(`users/${authUid}`, token);
    if (directSnap?.exists) {
      const data = directSnap.data() || {};
      canonicalUid = authUid;
      displayName = String(data.displayName || data.fullName || fallbackName);
      return { authUid, canonicalUid, email: rawEmail, displayName, idToken: token };
    }

    if (emailLower) {
      const byLower = await authedColWhereEq('users', [{ field: 'emailLower', value: emailLower }], token, 1);
      if (byLower.length > 0 && byLower[0]) {
        const d = byLower[0];
        const data = d.data() || {};
        canonicalUid = d.id;
        displayName = String(data.displayName || data.fullName || fallbackName);
        return { authUid, canonicalUid, email: rawEmail, displayName, idToken: token };
      }

      if (rawEmail) {
        const byExact = await authedColWhereEq('users', [{ field: 'email', value: rawEmail }], token, 1);
        if (byExact.length > 0 && byExact[0]) {
          const d = byExact[0];
          const data = d.data() || {};
          canonicalUid = d.id;
          displayName = String(data.displayName || data.fullName || fallbackName);
          return { authUid, canonicalUid, email: rawEmail, displayName, idToken: token };
        }
      }
    }
  } catch (lookupErr: any) {
    console.warn('[Game Auth] canonicalUid lookup fallback to authUid:', lookupErr?.message || lookupErr);
  }

  return {
    authUid,
    canonicalUid,
    email: rawEmail,
    displayName,
    idToken: token
  };
}

export function roundNgn(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.round(val * 100) / 100;
}

/**
 * Updates adminStats/global gameWallets & house gain atomically on the server.
 * Non-fatal when running in preview without a service account.
 */
export async function applyServerGameLedgerDelta(
  gameId: GameLedgerId,
  stakeDelta: number,
  payoutDelta: number
): Promise<void> {
  const delta = roundNgn(stakeDelta - payoutDelta);
  if (delta === 0) return;

  if (!hasAdminServiceAccount()) {
    return;
  }

  const db = getServerDb();
  if (!db) return;

  try {
    await db.runTransaction(async (tx: any) => {
      const adminRef = db.doc('adminStats/global');
      const snap = await tx.get(adminRef);
      const cur = snap?.exists ? snap.data() || {} : {};
      const curGw = cur.gameWallets || {};

      const nextGameWallets = {
        spinGame: roundNgn(Number(curGw.spinGame || 0)),
        moneyCard: roundNgn(Number(curGw.moneyCard || 0)),
        tradingGame: roundNgn(Number(curGw.tradingGame || 0)),
        equilibrium: roundNgn(Number(curGw.equilibrium || 0)),
        deepSeaJet: roundNgn(Number(curGw.deepSeaJet || 0)),
        moneyQuiz: roundNgn(Number(curGw.moneyQuiz || 0))
      };
      nextGameWallets[gameId] = roundNgn(nextGameWallets[gameId] + delta);

      const nextAdminWallet = roundNgn(Number(cur.adminWallet || 0) + delta);
      const nextTotalHouseGain = roundNgn(Number(cur.totalHouseGain || 0) + delta);

      tx.set(
        adminRef,
        {
          adminWallet: nextAdminWallet,
          totalHouseGain: nextTotalHouseGain,
          totalPlayers: Number(cur.totalPlayers || 0),
          pendingPayouts: Number(cur.pendingPayouts || 0),
          gameWallets: nextGameWallets,
          lastUpdated: getServerTimestamp()
        },
        { merge: true }
      );
    });
  } catch (err: any) {
    console.error(`[Game Ledger] Admin stats update error for ${gameId}:`, err?.message || err);
  }
}
