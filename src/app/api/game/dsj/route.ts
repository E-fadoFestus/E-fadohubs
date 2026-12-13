import { verifyGameCaller } from '../../../../lib/game-auth.js';
import {
  cashoutDsjHelm,
  crashDsjRound,
  getDsjRoundState,
  startDsjRound,
  validateDsjBetPlacement
} from '../../../../lib/dsj-engine.js';

export async function POST_START(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) {
      return Response.json({ success: false, error: 'Please sign in to launch Deep Sea Jet.' }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const res = await startDsjRound(caller, body);
    return Response.json(res);
  } catch (err: any) {
    const msg = err?.message || 'Failed to launch Deep Sea Jet round.';
    const status = msg.includes('INSUFFICIENT') ? 400 : 400;
    return Response.json({ success: false, error: msg }, { status });
  }
}

export async function POST_BET(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) {
      return Response.json({ success: false, error: 'Please sign in to place a stake.' }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const res = await validateDsjBetPlacement(caller, body);
    return Response.json(res);
  } catch (err: any) {
    return Response.json({ success: false, error: err?.message || 'Invalid bet placement.' }, { status: 400 });
  }
}

export async function HANDLE_STATE(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const url = new URL(req.url);
    let roundId = url.searchParams.get('roundId') || '';
    if (!roundId && req.method !== 'GET') {
      const body = await req.json().catch(() => ({}));
      roundId = String(body?.roundId || '');
    }
    const res = await getDsjRoundState(caller, roundId);
    return Response.json(res);
  } catch (err: any) {
    const msg = err?.message || 'Failed to read round state.';
    const status = msg.includes('Unauthorized') ? 403 : msg.includes('not found') ? 404 : 400;
    return Response.json({ success: false, error: msg }, { status });
  }
}

export async function POST_CASHOUT(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const roundId = String(body?.roundId || '').trim();
    const consoleId = Number(body?.consoleId) === 2 ? 2 : 1;
    const res = await cashoutDsjHelm(caller, roundId, consoleId);
    if (!res.success && (res as any).alreadySettled) {
      return Response.json(res, { status: 409 });
    }
    return Response.json(res);
  } catch (err: any) {
    const msg = err?.message || 'Cashout failed.';
    const status = msg.includes('Unauthorized') ? 403 : msg.includes('not found') ? 404 : 400;
    return Response.json({ success: false, error: msg }, { status });
  }
}

export async function POST_CRASH(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const roundId = String(body?.roundId || '').trim();
    const res = await crashDsjRound(caller, roundId);
    return Response.json(res);
  } catch (err: any) {
    const msg = err?.message || 'Failed to conclude round.';
    const status = msg.includes('Unauthorized') ? 403 : msg.includes('not found') ? 404 : 400;
    return Response.json({ success: false, error: msg }, { status });
  }
}
