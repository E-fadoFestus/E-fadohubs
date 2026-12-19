import type { VercelRequest, VercelResponse } from '@vercel/node';
import express from 'express';
import { EventEmitter } from 'events';
import { Readable } from 'stream';
import { registerSeminarManagerRoutes } from '../src/lib/seminar-manager-routes.js';

let cachedApp: express.Express | null = null;

function getSeminarManagerExpressApp(): express.Express {
  if (cachedApp) return cachedApp;

  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    const origin = req.headers.origin || '*';
    if (origin !== '*') {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With, X-Admin-Session, Accept, Origin'
    );
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    next();
  });

  app.use((req: any, res, next) => {
    if (req._body) return next();
    return express.json({ limit: '5mb' })(req, res, next);
  });

  registerSeminarManagerRoutes(app);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: `API route not found: ${req.method} ${req.originalUrl || req.url}`,
    });
  });

  app.use((err: any, _req: any, res: any, _next: any) => {
    console.error('[Vercel SeminarManager Express Error]:', err);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error handling seminar manager request',
      });
    }
  });

  cachedApp = app;
  return app;
}

async function readNormalizedBody(req: VercelRequest): Promise<any> {
  const method = String(req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return undefined;
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try {
        return req.body.trim() ? JSON.parse(req.body) : {};
      } catch {
        return {};
      }
    }
    if (Buffer.isBuffer(req.body)) {
      try {
        return JSON.parse(req.body.toString('utf8'));
      } catch {
        return {};
      }
    }
    return req.body;
  }
  return {};
}

function resolveTargetUrl(req: VercelRequest): string {
  const rawUrl = String(req.url || '/api/seminar-manager-router');
  const parsedUrl = new URL(rawUrl, 'https://www.e-fado.com');
  const queryRouteRaw = req.query?.__route;
  const queryRoute = Array.isArray(queryRouteRaw)
    ? queryRouteRaw.join('/')
    : typeof queryRouteRaw === 'string'
      ? queryRouteRaw
      : '';
  const routeParam = parsedUrl.searchParams.get('__route') || queryRoute;
  if (routeParam) {
    parsedUrl.searchParams.delete('__route');
    parsedUrl.searchParams.delete('path');
    const remaining = parsedUrl.searchParams.toString();
    const norm = routeParam.startsWith('/') ? routeParam : `/${routeParam}`;
    return `${norm}${remaining ? `?${remaining}` : ''}`;
  }
  return rawUrl;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const targetUrl = resolveTargetUrl(req);
    const parsedBody = await readNormalizedBody(req);
    const app = getSeminarManagerExpressApp();

    const expressReq: any = new Readable({
      read() {
        this.push(null);
      },
    });
    const cleanHeaders: Record<string, string | string[]> = {};
    for (const [k, v] of Object.entries(req.headers || {})) {
      if (v !== undefined) cleanHeaders[k.toLowerCase()] = v as string | string[];
    }
    expressReq.method = req.method || 'GET';
    expressReq.url = targetUrl;
    expressReq.originalUrl = targetUrl;
    expressReq.headers = cleanHeaders;
    expressReq.httpVersion = '1.1';
    expressReq.socket = (req as any).socket || {};
    expressReq.connection = expressReq.socket;
    expressReq.body = parsedBody;
    expressReq._body = true;

    const expressRes: any = new EventEmitter();
    const capturedHeaders: Record<string, string | string[]> = {};
    const bodyChunks: Buffer[] = [];
    let statusCode = 200;
    let ended = false;

    expressRes.statusCode = 200;
    expressRes.headersSent = false;
    expressRes.locals = {};
    expressRes.setHeader = (name: string, value: string | number | string[]) => {
      capturedHeaders[String(name).toLowerCase()] = Array.isArray(value) ? value.map(String) : String(value);
      return expressRes;
    };
    expressRes.getHeader = (name: string) => capturedHeaders[String(name).toLowerCase()];
    expressRes.getHeaders = () => ({ ...capturedHeaders });
    expressRes.hasHeader = (name: string) => String(name).toLowerCase() in capturedHeaders;
    expressRes.removeHeader = (name: string) => {
      delete capturedHeaders[String(name).toLowerCase()];
    };
    expressRes.writeHead = (code: number, hdrs?: Record<string, any>) => {
      statusCode = code;
      expressRes.statusCode = code;
      if (hdrs) {
        for (const [k, v] of Object.entries(hdrs)) {
          if (v !== undefined) expressRes.setHeader(k, v);
        }
      }
      expressRes.headersSent = true;
      return expressRes;
    };
    expressRes.write = (chunk: any, encoding?: BufferEncoding) => {
      if (chunk !== undefined && chunk !== null) {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), encoding || 'utf8'));
      }
      return true;
    };

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Seminar manager request timed out.')), 25000);
      expressRes.end = (chunk?: any, encoding?: BufferEncoding) => {
        if (ended) return expressRes;
        ended = true;
        clearTimeout(timer);
        if (chunk !== undefined && chunk !== null) {
          bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), encoding || 'utf8'));
        }
        statusCode = expressRes.statusCode || statusCode || 200;
        for (const [k, v] of Object.entries(capturedHeaders)) {
          if (k !== 'transfer-encoding' && k !== 'content-length') res.setHeader(k, v);
        }
        res.status(statusCode).send(Buffer.concat(bodyChunks).toString('utf8'));
        expressRes.headersSent = true;
        expressRes.emit('finish');
        resolve();
        return expressRes;
      };
      try {
        app(expressReq, expressRes);
      } catch (e) {
        clearTimeout(timer);
        reject(e);
      }
    });
  } catch (err: any) {
    console.error('[Vercel SeminarManager Router Error]:', err);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error handling seminar manager request',
      });
    }
  }
}
