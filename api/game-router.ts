import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  GET_ADMIN_STATS as dsjAdminStatsGet,
  GET_HISTORY as dsjHistoryGet,
  HANDLE_STATE as dsjStateHandler,
  POST_BET as dsjBetPost,
  POST_CASHOUT as dsjCashoutPost,
  POST_CRASH as dsjCrashPost,
  POST_START as dsjStartPost
} from '../src/app/api/game/dsj/route.js';
import {
  GET_ALL_GAMES_ADMIN_STATS,
  GET_CARD_HISTORY,
  GET_EQ_HISTORY,
  GET_GAMES_STATUS,
  GET_QUIZ_CONFIG,
  GET_QUIZ_HISTORY,
  GET_SPIN_HISTORY,
  GET_TRADING_HISTORY,
  GET_TRADING_STATE,
  POST_ADMIN_PAUSE_GAME,
  POST_CARD_PICK,
  POST_CARD_START,
  POST_EQ_REVEAL,
  POST_EQ_START,
  POST_QUIZ_ANSWER,
  POST_QUIZ_COMPLETE,
  POST_QUIZ_START,
  POST_SPIN_REVEAL,
  POST_SPIN_START,
  POST_TRADING_SETTLE,
  POST_TRADING_START
} from '../src/app/api/game/arena/route.js';

function getAllowedOrigin(origin: string | undefined): string | null {
  if (!origin) return null;
  try {
    const u = new URL(origin);
    if (
      u.hostname === 'localhost' ||
      u.hostname === '127.0.0.1' ||
      u.hostname.endsWith('.e-fado.com') ||
      u.hostname === 'e-fado.com' ||
      u.hostname.endsWith('.vercel.app')
    ) {
      return origin;
    }
  } catch {
    return null;
  }
  return null;
}

async function readRawBody(req: VercelRequest): Promise<string | undefined> {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return undefined;
  }
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return req.body;
    if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
    return JSON.stringify(req.body);
  }
  return await new Promise<string | undefined>((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      resolve(chunks.length ? Buffer.concat(chunks).toString('utf8') : undefined);
    });
    req.on('error', () => resolve(undefined));
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const allowedOrigin = getAllowedOrigin(req.headers.origin as string | undefined);
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || 'www.e-fado.com';
    const reqUrl = new URL(req.url || '/api/game', `${proto}://${host}`);
    if (req.query?.roundId && !reqUrl.searchParams.has('roundId')) {
      reqUrl.searchParams.set('roundId', String(req.query.roundId));
    }
    if (req.query?.sessionId && !reqUrl.searchParams.has('sessionId')) {
      reqUrl.searchParams.set('sessionId', String(req.query.sessionId));
    }
    const action = String(req.query?.action || '').toLowerCase().trim();
    const game = String(req.query?.game || '').toLowerCase().trim();

    let routeFn: ((r: Request) => Promise<Response>) | null = null;
    if (!game || game === 'dsj') {
      if (action === 'start' && req.method === 'POST') routeFn = dsjStartPost;
      else if (action === 'bet' && req.method === 'POST') routeFn = dsjBetPost;
      else if (action === 'state' && (req.method === 'GET' || req.method === 'POST')) routeFn = dsjStateHandler;
      else if (action === 'cashout' && req.method === 'POST') routeFn = dsjCashoutPost;
      else if (action === 'crash' && req.method === 'POST') routeFn = dsjCrashPost;
      else if (action === 'history' && req.method === 'GET') routeFn = dsjHistoryGet;
      else if (action === 'admin-stats' && req.method === 'GET') routeFn = dsjAdminStatsGet;
      else if (action === 'status' && req.method === 'GET') routeFn = GET_GAMES_STATUS;
    } else if (game === 'spin') {
      if (action === 'start' && req.method === 'POST') routeFn = POST_SPIN_START;
      else if (action === 'reveal' && req.method === 'POST') routeFn = POST_SPIN_REVEAL;
      else if (action === 'history' && req.method === 'GET') routeFn = GET_SPIN_HISTORY;
    } else if (game === 'money-card') {
      if (action === 'start' && req.method === 'POST') routeFn = POST_CARD_START;
      else if (action === 'pick' && req.method === 'POST') routeFn = POST_CARD_PICK;
      else if (action === 'history' && req.method === 'GET') routeFn = GET_CARD_HISTORY;
    } else if (game === 'trading') {
      if (action === 'start' && req.method === 'POST') routeFn = POST_TRADING_START;
      else if (action === 'state' && (req.method === 'GET' || req.method === 'POST')) routeFn = GET_TRADING_STATE;
      else if (action === 'settle' && req.method === 'POST') routeFn = POST_TRADING_SETTLE;
      else if (action === 'history' && req.method === 'GET') routeFn = GET_TRADING_HISTORY;
    } else if (game === 'equilibrium') {
      if (action === 'start' && req.method === 'POST') routeFn = POST_EQ_START;
      else if (action === 'reveal' && req.method === 'POST') routeFn = POST_EQ_REVEAL;
      else if (action === 'history' && req.method === 'GET') routeFn = GET_EQ_HISTORY;
    } else if (game === 'quiz') {
      if (action === 'config' && req.method === 'GET') routeFn = GET_QUIZ_CONFIG;
      else if (action === 'start' && req.method === 'POST') routeFn = POST_QUIZ_START;
      else if (action === 'answer' && req.method === 'POST') routeFn = POST_QUIZ_ANSWER;
      else if (action === 'complete' && req.method === 'POST') routeFn = POST_QUIZ_COMPLETE;
      else if (action === 'history' && req.method === 'GET') routeFn = GET_QUIZ_HISTORY;
    } else if (game === 'admin') {
      if (action === 'stats' && req.method === 'GET') routeFn = GET_ALL_GAMES_ADMIN_STATS;
      else if (action === 'pause' && req.method === 'POST') routeFn = POST_ADMIN_PAUSE_GAME;
    }

    if (!routeFn) {
      return res.status(404).json({ success: false, error: `Unknown game route: ${game || 'default'}/${action}` });
    }

    const HOP_BY_HOP = new Set([
      'content-length',
      'host',
      'connection',
      'transfer-encoding',
      'keep-alive',
      'upgrade'
    ]);

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v !== undefined && !HOP_BY_HOP.has(k.toLowerCase())) {
        headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
      }
    }

    const bodyText = await readRawBody(req);
    if (bodyText !== undefined && !headers.has('content-type')) {
      headers.set('content-type', 'application/json');
    }

    const webRequest = new Request(reqUrl.toString(), {
      method: req.method || 'GET',
      headers,
      body: bodyText
    });

    const webResponse = await routeFn(webRequest);
    const contentType = webResponse.headers.get('content-type') || 'application/json';
    const text = await webResponse.text();

    res.status(webResponse.status);
    res.setHeader('Content-Type', contentType);
    return res.send(text);
  } catch (err: any) {
    console.error('[Vercel Game Router Error]:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error handling game request'
    });
  }
}
