import { verifyGameCaller, GameLedgerId } from '../../../../lib/game-auth.js';
import { verifyAnyBossAdminRequest } from '../../../../lib/boss-admin-session-registry.js';
import {
  ALL_GAME_IDS,
  completeQuizSession,
  getAllGamesAdminStatsToday,
  getEquilibriumHistory,
  getGamesPauseStatus,
  getMoneyCardHistory,
  getQuizHistory,
  getQuizPublicConfig,
  getSpinHistory,
  getTradingHistory,
  getTradingSessionState,
  pickMoneyCard,
  revealEquilibriumSession,
  revealSpinSession,
  setGamePaused,
  settleTradingSession,
  startEquilibriumSession,
  startMoneyCardSession,
  startQuizSession,
  startSpinSession,
  startTradingSession,
  submitQuizAnswer
} from '../../../../lib/arena-games-engine.js';

function errStatus(msg: string): number {
  if (msg.startsWith('GAME_PAUSED:')) return 403;
  if (msg.includes('Unauthorized')) return 403;
  if (msg.includes('not found')) return 404;
  if (msg.includes('already')) return 409;
  return 400;
}

function formatErr(err: any, fallback: string) {
  const raw = String(err?.message || fallback);
  const clean = raw.startsWith('GAME_PAUSED:') ? raw.slice('GAME_PAUSED:'.length) : raw;
  return { status: errStatus(raw), body: { success: false, error: clean, ...(raw.startsWith('GAME_PAUSED:') ? { paused: true } : {}) } };
}

function toExpressLikeAdminReq(req: Request): any {
  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  return {
    method: req.method,
    url: req.url,
    headers,
    header: (name: string) => headers[String(name || '').toLowerCase()],
    get: (name: string) => headers[String(name || '').toLowerCase()]
  };
}

// ============================================================================
// LUCKY SPIN WHEEL
// ============================================================================

export async function POST_SPIN_START(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Please sign in to spin.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await startSpinSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to start spin session.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function POST_SPIN_REVEAL(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await revealSpinSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to reveal spin result.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function GET_SPIN_HISTORY(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get('limit') || 20);
    return Response.json({ success: true, history: await getSpinHistory(caller, limit) });
  } catch (err: any) {
    const e = formatErr(err, 'Failed to load spin history.');
    return Response.json(e.body, { status: e.status });
  }
}

// ============================================================================
// MONEY CARD
// ============================================================================

export async function POST_CARD_START(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Please sign in to play Money Card.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await startMoneyCardSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to start Money Card session.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function POST_CARD_PICK(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await pickMoneyCard(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to reveal Money Card.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function GET_CARD_HISTORY(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get('limit') || 20);
    return Response.json({ success: true, history: await getMoneyCardHistory(caller, limit) });
  } catch (err: any) {
    const e = formatErr(err, 'Failed to load Money Card history.');
    return Response.json(e.body, { status: e.status });
  }
}

// ============================================================================
// DIGITAL MONEY TRADING
// ============================================================================

export async function POST_TRADING_START(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Please sign in to trade.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await startTradingSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to open trade.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function GET_TRADING_STATE(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const url = new URL(req.url);
    let sessionId = url.searchParams.get('sessionId') || '';
    if (!sessionId && req.method !== 'GET') {
      const body = await req.json().catch(() => ({}));
      sessionId = String(body?.sessionId || '');
    }
    return Response.json(await getTradingSessionState(caller, sessionId));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to read trading state.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function POST_TRADING_SETTLE(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await settleTradingSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to settle trade.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function GET_TRADING_HISTORY(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get('limit') || 20);
    return Response.json({ success: true, history: await getTradingHistory(caller, limit) });
  } catch (err: any) {
    const e = formatErr(err, 'Failed to load trading history.');
    return Response.json(e.body, { status: e.status });
  }
}

// ============================================================================
// EFADO EQUILIBRIUM
// ============================================================================

export async function POST_EQ_START(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Please sign in to play Equilibrium.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await startEquilibriumSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to start Equilibrium round.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function POST_EQ_REVEAL(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await revealEquilibriumSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to reveal Equilibrium result.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function GET_EQ_HISTORY(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get('limit') || 20);
    return Response.json({ success: true, history: await getEquilibriumHistory(caller, limit) });
  } catch (err: any) {
    const e = formatErr(err, 'Failed to load Equilibrium history.');
    return Response.json(e.body, { status: e.status });
  }
}

// ============================================================================
// EFADO MONEY QUIZ
// ============================================================================

export async function GET_QUIZ_CONFIG() {
  return Response.json({ success: true, ...getQuizPublicConfig() });
}

export async function POST_QUIZ_START(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Please sign in to play Money Quiz.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await startQuizSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to start quiz session.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function POST_QUIZ_ANSWER(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await submitQuizAnswer(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to submit quiz answer.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function POST_QUIZ_COMPLETE(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    return Response.json(await completeQuizSession(caller, body));
  } catch (err: any) {
    const e = formatErr(err, 'Failed to complete quiz session.');
    return Response.json(e.body, { status: e.status });
  }
}

export async function GET_QUIZ_HISTORY(req: Request) {
  try {
    const caller = await verifyGameCaller(req);
    if (!caller) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get('limit') || 20);
    return Response.json({ success: true, history: await getQuizHistory(caller, limit) });
  } catch (err: any) {
    const e = formatErr(err, 'Failed to load quiz history.');
    return Response.json(e.body, { status: e.status });
  }
}

// ============================================================================
// PUBLIC STATUS + ADMIN STATS & PAUSE CONTROLS
// ============================================================================

export async function GET_GAMES_STATUS() {
  const status = await getGamesPauseStatus();
  return Response.json({ success: true, ...status });
}

export async function GET_ALL_GAMES_ADMIN_STATS(req: Request) {
  try {
    const admin = await verifyAnyBossAdminRequest(toExpressLikeAdminReq(req), false);
    if (!admin) {
      return Response.json({ success: false, error: 'Admin access required.' }, { status: 403 });
    }
    const stats = await getAllGamesAdminStatsToday();
    return Response.json({ success: true, stats });
  } catch (err: any) {
    return Response.json(
      { success: false, error: err?.message || 'Failed to load game admin stats.' },
      { status: 500 }
    );
  }
}

export async function POST_ADMIN_PAUSE_GAME(req: Request) {
  try {
    const admin = await verifyAnyBossAdminRequest(toExpressLikeAdminReq(req), false);
    if (!admin) {
      return Response.json({ success: false, error: 'Admin access required.' }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));
    const gameId = String(body?.gameId || '').trim() as GameLedgerId;
    if (!ALL_GAME_IDS.includes(gameId)) {
      return Response.json({ success: false, error: 'Invalid gameId.' }, { status: 400 });
    }
    const paused = Boolean(body?.paused);
    const updated = await setGamePaused(gameId, paused, String((admin as any)?.email || 'boss-admin'));
    return Response.json({ success: true, gameId, paused, ...updated });
  } catch (err: any) {
    return Response.json(
      { success: false, error: err?.message || 'Failed to update game pause state.' },
      { status: 500 }
    );
  }
}
