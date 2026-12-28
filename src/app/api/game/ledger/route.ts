import { auth } from '../../../../lib/server-firestore.js';

/**
 * HARDENED /api/game/ledger
 * Client-supplied stake/payout mutations are permanently DISABLED.
 * All 6 EFADO games update the ledger strictly server-side inside their
 * verified CSPRNG game session endpoints (/api/game/dsj/*, /api/game/spin/*,
 * /api/game/money-card/*, /api/game/trading/*, /api/game/equilibrium/*,
 * /api/game/quiz/*).
 */
export async function POST(req: Request) {
  const authHeader = req.headers.get('Authorization') || req.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split('Bearer ')[1]?.trim() : null;
  if (!token) {
    return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const decoded = await auth().verifyIdToken(token);
    if (!decoded?.uid) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
  } catch {
    return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  return Response.json(
    {
      success: false,
      error:
        'Direct client game ledger updates are disabled. Use server-verified game session endpoints.'
    },
    { status: 403 }
  );
}
