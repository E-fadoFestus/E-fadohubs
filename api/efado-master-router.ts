import type { VercelRequest, VercelResponse } from '@vercel/node';
import express from 'express';
import { registerEfadoMasterRoutes } from '../src/lib/efado-master-routes.js';

let cachedApp: express.Express | null = null;

function getApp(): express.Express {
  if (!cachedApp) {
    const app = express();
    app.set('trust proxy', 1);
    app.use(express.json({ limit: '2mb' }));
    registerEfadoMasterRoutes(app);
    cachedApp = app;
  }
  return cachedApp;
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  const routeParam = req.query?.__route;
  if (typeof routeParam === 'string' && routeParam.startsWith('/api/')) {
    const qsIdx = (req.url || '').indexOf('?');
    if (qsIdx !== -1) {
      const params = new URLSearchParams((req.url || '').slice(qsIdx + 1));
      params.delete('__route');
      const rest = params.toString();
      req.url = rest ? `${routeParam}?${rest}` : routeParam;
    } else {
      req.url = routeParam;
    }
  }
  return getApp()(req as any, res as any);
}
