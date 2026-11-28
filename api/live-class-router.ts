import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  handleLiveClassGetState,
  handleLiveClassSaveLink,
  handleLiveClassEnter,
  handleLiveClassChat,
  handleLiveClassStatus,
} from '../src/lib/live-class-routes.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const action = String(req.query?.action || '').toLowerCase().trim();
    const urlPath = (req.url || '').toLowerCase();
    const resolved =
      action ||
      (urlPath.includes('state')
        ? 'state'
        : urlPath.includes('link')
          ? 'link'
          : urlPath.includes('enter')
            ? 'enter'
            : urlPath.includes('chat')
              ? 'chat'
              : urlPath.includes('status')
                ? 'status'
                : 'state');

    if (resolved === 'state' && req.method === 'GET') {
      const seminarId = String(req.query?.seminarId || 'sem_maths');
      const topic = typeof req.query?.topic === 'string' ? req.query.topic : undefined;
      const teacherName = typeof req.query?.teacherName === 'string' ? req.query.teacherName : undefined;
      const result = await handleLiveClassGetState(seminarId, topic, teacherName);
      return res.status(200).json(result);
    }

    if (resolved === 'link' && req.method === 'POST') {
      const authHeader = (req.headers.authorization || req.headers.Authorization) as string | undefined;
      const { status, payload } = await handleLiveClassSaveLink(req.body, authHeader);
      return res.status(status).json(payload);
    }

    if (resolved === 'enter' && req.method === 'POST') {
      const { status, payload } = await handleLiveClassEnter(req.body);
      return res.status(status).json(payload);
    }

    if (resolved === 'chat' && req.method === 'POST') {
      const { status, payload } = await handleLiveClassChat(req.body);
      return res.status(status).json(payload);
    }

    if (resolved === 'status' && req.method === 'POST') {
      const { status, payload } = await handleLiveClassStatus(req.body);
      return res.status(status).json(payload);
    }

    return res.status(404).json({ success: false, error: `Unknown live-class route: ${resolved}` });
  } catch (err: any) {
    console.error('[Vercel LiveClass Router Error]:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Live class server error' });
  }
}
