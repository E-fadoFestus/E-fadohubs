import crypto from 'crypto';
import type express from 'express';
import { verifyBearerUser } from './wallet-security.js';
import { isJambPinAdmin } from '../constants/jambPinConfig.js';

export type BossAdminVerifier = (
  req: express.Request,
  requireCsrfOnCookie: boolean
) => { email: string; exp: number; jti: string; authSource: 'header' | 'cookie' } | null;

const registeredVerifiers: BossAdminVerifier[] = [];

export function registerBossAdminSessionVerifier(fn: BossAdminVerifier): void {
  if (!registeredVerifiers.includes(fn)) {
    registeredVerifiers.push(fn);
  }
}

function extractCookie(req: express.Request, name: string): string {
  const rawCookie = String(req.headers.cookie || '');
  if (!rawCookie) return '';
  const parts = rawCookie.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

function passesCsrfCheck(req: express.Request): boolean {
  const xrw = String(req.headers['x-requested-with'] || '');
  if (
    xrw === 'EFADO-Admin' ||
    xrw === 'EFADO-WAEC-Admin' ||
    xrw === 'EFADO-NECO-Admin' ||
    xrw === 'EFADO-PostUtme-Admin' ||
    xrw === 'EFADO-Job-Admin' ||
    xrw === 'EFADO-CEO-Admin'
  ) {
    return true;
  }
  const originHeader = String(req.headers.origin || '');
  const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  if (originHeader && expectedHost) {
    try {
      return new URL(originHeader).host === expectedHost;
    } catch {
      return false;
    }
  }
  return false;
}

function derivePortalSecret(portal: 'jamb' | 'waec' | 'neco' | 'putm' | 'job' | 'ceo'): string {
  if (portal === 'ceo') {
    const explicit = String(process.env.CEO_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '').trim();
    if (explicit) return explicit;
    const seed = [
      process.env.CEO_PORTAL_PASSWORD,
      process.env.CEO_PORTAL_SECRET_CODE,
      process.env.JAMB_ADMIN_PASSWORD,
      process.env.JAMB_PIN_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_SECRET_CODE,
      process.env.SECRET_ADMIN_CODE,
      process.env.PAYSTACK_SECRET_KEY,
      process.env.FIREBASE_PROJECT_ID,
      'efado-ceo-portal-v2',
    ]
      .filter(Boolean)
      .join(':');
    return seed ? crypto.createHash('sha256').update(`efado_ceo_admin_sess:${seed}`).digest('hex') : '';
  }

  if (portal === 'jamb') {
    const explicit = String(process.env.ADMIN_SESSION_SECRET || '').trim();
    if (explicit) return explicit;
    const seed = [
      process.env.JAMB_ADMIN_PASSWORD,
      process.env.JAMB_PIN_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_SECRET_CODE,
      process.env.JAMB_PIN_ADMIN_SECRET_CODE,
      process.env.SECRET_ADMIN_CODE,
      process.env.JAMB_SECRET_CODE,
      process.env.PAYSTACK_SECRET_KEY,
      process.env.FIREBASE_PROJECT_ID,
    ]
      .filter(Boolean)
      .join(':');
    return seed ? crypto.createHash('sha256').update(`efado_jamb_admin_sess:${seed}`).digest('hex') : '';
  }

  if (portal === 'waec') {
    const explicit = String(process.env.WAEC_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '').trim();
    if (explicit) return explicit;
    const seed = [
      process.env.WAEC_ADMIN_PASSWORD,
      process.env.WAEC_ADMIN_SECRET_CODE,
      process.env.JAMB_ADMIN_PASSWORD,
      process.env.JAMB_PIN_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_SECRET_CODE,
      process.env.SECRET_ADMIN_CODE,
      process.env.PAYSTACK_SECRET_KEY,
      process.env.FIREBASE_PROJECT_ID,
    ]
      .filter(Boolean)
      .join(':');
    return seed ? crypto.createHash('sha256').update(`efado_waec_admin_sess:${seed}`).digest('hex') : '';
  }

  if (portal === 'neco') {
    const explicit = String(process.env.NECO_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '').trim();
    if (explicit) return explicit;
    const seed = [
      process.env.NECO_ADMIN_PASSWORD,
      process.env.NECO_ADMIN_SECRET_CODE,
      process.env.WAEC_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_PASSWORD,
      process.env.JAMB_PIN_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_SECRET_CODE,
      process.env.SECRET_ADMIN_CODE,
      process.env.PAYSTACK_SECRET_KEY,
      process.env.FIREBASE_PROJECT_ID,
    ]
      .filter(Boolean)
      .join(':');
    return seed ? crypto.createHash('sha256').update(`efado_neco_admin_sess:${seed}`).digest('hex') : '';
  }

  if (portal === 'job') {
    const explicit = String(process.env.JOB_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '').trim();
    if (explicit) return explicit;
    const seed = [
      process.env.JOB_ADMIN_PASSWORD,
      process.env.JOB_ADMIN_SECRET_CODE,
      process.env.WAEC_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_PASSWORD,
      process.env.JAMB_PIN_ADMIN_PASSWORD,
      process.env.JAMB_ADMIN_SECRET_CODE,
      process.env.SECRET_ADMIN_CODE,
      process.env.PAYSTACK_SECRET_KEY,
      process.env.FIREBASE_PROJECT_ID,
    ]
      .filter(Boolean)
      .join(':');
    return seed ? crypto.createHash('sha256').update(`efado_job_admin_sess:${seed}`).digest('hex') : '';
  }

  const explicit = String(
    process.env.POST_UTME_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || ''
  ).trim();
  if (explicit) return explicit;
  const seed = [
    process.env.POST_UTME_ADMIN_PASSWORD,
    process.env.POST_UTME_ADMIN_SECRET_CODE,
    process.env.WAEC_ADMIN_PASSWORD,
    process.env.JAMB_ADMIN_PASSWORD,
    process.env.JAMB_PIN_ADMIN_PASSWORD,
    process.env.JAMB_ADMIN_SECRET_CODE,
    process.env.SECRET_ADMIN_CODE,
    process.env.PAYSTACK_SECRET_KEY,
    process.env.FIREBASE_PROJECT_ID,
  ]
    .filter(Boolean)
    .join(':');
  return seed ? crypto.createHash('sha256').update(`efado_putm_admin_sess:${seed}`).digest('hex') : '';
}

function verifyStatelessToken(rawToken: string): { email: string; exp: number; jti: string } | null {
  const prefixes = [
    { prefix: 'efceoadm_', portal: 'ceo' as const, role: 'ceo_boss_admin' },
    { prefix: 'efadm_', portal: 'jamb' as const, role: 'jamb_boss_admin' },
    { prefix: 'efwadm_', portal: 'waec' as const, role: 'waec_boss_admin' },
    { prefix: 'efnadm_', portal: 'neco' as const, role: 'neco_boss_admin' },
    { prefix: 'efpadm_', portal: 'putm' as const, role: 'post_utme_boss_admin' },
    { prefix: 'efjadm_', portal: 'job' as const, role: 'job_boss_admin' },
  ];

  for (const cfg of prefixes) {
    if (!rawToken.startsWith(cfg.prefix)) continue;
    const secret = derivePortalSecret(cfg.portal);
    if (!secret) continue;
    const body = rawToken.slice(cfg.prefix.length);
    const dotIdx = body.indexOf('.');
    if (dotIdx <= 0) return null;
    const payloadB64 = body.slice(0, dotIdx);
    const sig = body.slice(dotIdx + 1);
    const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    try {
      const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
      if (!parsed || parsed.role !== cfg.role || !parsed.email || !parsed.exp || !parsed.jti) {
        return null;
      }
      if (Date.now() > Number(parsed.exp)) return null;
      if (!isJambPinAdmin({ email: parsed.email })) return null;
      return { email: String(parsed.email), exp: Number(parsed.exp), jti: String(parsed.jti) };
    } catch {
      return null;
    }
  }
  return null;
}

export async function verifyAnyBossAdminRequest(
  req: express.Request,
  requireCsrfOnCookie: boolean
): Promise<{ email: string; authSource: 'header' | 'cookie' | 'firebase' } | null> {
  // 1. Check in-process registered verifiers from CEO/JAMB/WAEC/NECO/Post-UTME portals
  for (const verifier of registeredVerifiers) {
    try {
      const result = verifier(req, requireCsrfOnCookie);
      if (result) {
        return { email: result.email, authSource: result.authSource };
      }
    } catch {
      // continue checking others
    }
  }

  // 2. Check stateless HMAC header or cookies (supports isolated serverless routers)
  const rawHeader = String(req.headers['x-admin-session'] || req.headers.authorization || '').trim();
  const headerToken = rawHeader.startsWith('Bearer ') ? rawHeader.slice('Bearer '.length).trim() : rawHeader;
  if (headerToken) {
    const parsed = verifyStatelessToken(headerToken);
    if (parsed) return { email: parsed.email, authSource: 'header' };
  }

  const cookieNames = [
    'efado_ceo_admin_session',
    'efado_jamb_admin_session',
    'efado_waec_admin_session',
    'efado_neco_admin_session',
    'efado_post_utme_admin_session',
    'efado_job_admin_session',
  ];
  for (const cname of cookieNames) {
    const token = extractCookie(req, cname);
    if (!token) continue;
    if (requireCsrfOnCookie && !passesCsrfCheck(req)) continue;
    const parsed = verifyStatelessToken(token);
    if (parsed) return { email: parsed.email, authSource: 'cookie' };
  }

  // 3. Check Firebase Auth ID Token if caller is a verified EFADO Admin
  if (headerToken && headerToken.split('.').length === 3) {
    try {
      const fbUser = await verifyBearerUser(req);
      if (fbUser && isJambPinAdmin({ email: fbUser.email })) {
        return { email: fbUser.email || 'admin@e-fado.com', authSource: 'firebase' };
      }
    } catch {
      // invalid/expired bearer token
    }
  }

  return null;
}
