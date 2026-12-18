import crypto from 'crypto';
import type express from 'express';
import {
  auth as firebaseAdminAuth,
  getServerDb,
  getServerTimestamp,
  hasAdminServiceAccount,
  authedDocGet,
  authedDocCreate,
  authedDocPatch,
} from './server-firestore.js';
import { isJambPinAdmin } from '../constants/jambPinConfig.js';
import {
  registerBossAdminSessionVerifier,
  verifyAnyBossAdminRequest,
} from './boss-admin-session-registry.js';
import { getPaystackBalance } from './paystack.js';

const CEO_AUTH_DOC_PATH = 'adminStats/ceo_auth';
const CEO_COOKIE_NAME = 'efado_ceo_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_FAILED_ATTEMPTS = 3;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

// In-memory brute-force lockout & revoked session registry
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();
const revokedSessionJtis = new Set<string>();

// In-memory mirror of scrypt credentials so a running node never misses a freshly-configured key even if Firestore fallback lags
let cachedAuthRecord: {
  passwordHash?: string;
  secretCodeHash?: string;
  configuredBy?: string;
  updatedAt?: string;
} | null = null;

function getCeoSessionSecret(): string {
  const explicit = String(
    process.env.CEO_ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || ''
  ).trim();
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
  return crypto.createHash('sha256').update(`efado_ceo_admin_sess:${seed}`).digest('hex');
}

function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyHashedSecret(plain: string, storedHash: string): boolean {
  if (!plain || !storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) return false;
  try {
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(hexDigest, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeEqualText(a: string, b: string): boolean {
  if (!a || !b) return false;
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function signCeoSessionToken(email: string): { token: string; exp: number; jti: string } {
  const secret = getCeoSessionSecret();
  const exp = Date.now() + SESSION_TTL_MS;
  const jti = crypto.randomBytes(16).toString('hex');
  const payloadB64 = Buffer.from(
    JSON.stringify({ role: 'ceo_boss_admin', email, exp, jti }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return {
    token: `efceoadm_${payloadB64}.${sig}`,
    exp,
    jti,
  };
}

function verifyCeoTokenString(rawToken: string): { email: string; exp: number; jti: string } | null {
  if (!rawToken || !rawToken.startsWith('efceoadm_')) return null;
  const body = rawToken.slice('efceoadm_'.length);
  const dotIdx = body.indexOf('.');
  if (dotIdx <= 0) return null;
  const payloadB64 = body.slice(0, dotIdx);
  const sig = body.slice(dotIdx + 1);
  const secret = getCeoSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed || parsed.role !== 'ceo_boss_admin' || !parsed.email || !parsed.exp || !parsed.jti) {
      return null;
    }
    if (Date.now() > Number(parsed.exp)) return null;
    if (revokedSessionJtis.has(String(parsed.jti))) return null;
    if (!isJambPinAdmin({ email: parsed.email })) return null;
    return { email: String(parsed.email), exp: Number(parsed.exp), jti: String(parsed.jti) };
  } catch {
    return null;
  }
}

function extractCookie(req: express.Request, name: string): string {
  const rawCookie = String(req.headers.cookie || '');
  if (!rawCookie) return '';
  for (const part of rawCookie.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

function passesCeoCsrfCheck(req: express.Request): boolean {
  const xrw = String(req.headers['x-requested-with'] || '');
  if (xrw === 'EFADO-CEO-Admin' || xrw === 'EFADO-Admin') return true;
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

function setSessionCookie(res: express.Response, req: express.Request, token: string): void {
  const isHttps =
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').includes('https') ||
    process.env.NODE_ENV === 'production';
  const parts = [
    `${CEO_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(res: express.Response, req: express.Request): void {
  const isHttps =
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').includes('https') ||
    process.env.NODE_ENV === 'production';
  const parts = [
    `${CEO_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

function extractFirebaseTokenFromReq(req: express.Request): string {
  const xFb = String(req.headers['x-firebase-token'] || '').trim();
  if (xFb && xFb.split('.').length === 3) return xFb;
  const authHdr = String(req.headers.authorization || '').trim();
  if (authHdr.startsWith('Bearer ')) {
    const t = authHdr.slice('Bearer '.length).trim();
    if (t.split('.').length === 3) return t;
  }
  return '';
}

async function readDocSmart(docPath: string, fbToken?: string): Promise<{ exists: boolean; id: string; data: () => Record<string, any> }> {
  if (!hasAdminServiceAccount() && fbToken) {
    try {
      const snap = await authedDocGet(docPath, fbToken);
      return { exists: snap.exists, id: snap.id, data: snap.data };
    } catch {
      // Fallback to client adapter
    }
  }
  const db = getServerDb();
  const snap = await db.doc(docPath).get();
  return {
    exists: Boolean(snap?.exists),
    id: snap?.id || docPath.split('/').pop() || '',
    data: () => snap?.data?.() || {},
  };
}

async function writeDocSmart(
  docPath: string,
  patch: Record<string, any>,
  fbToken?: string,
  merge = true
): Promise<void> {
  if (!hasAdminServiceAccount() && fbToken) {
    try {
      if (merge) {
        await authedDocPatch(docPath, patch, fbToken);
      } else {
        await authedDocCreate(docPath, patch, fbToken);
      }
      return;
    } catch {
      // Fallback to client adapter below
    }
  }
  const db = getServerDb();
  await db.doc(docPath).set(patch, { merge });
}

async function addLogEntry(
  action: string,
  details: Record<string, any>,
  adminEmail: string,
  fbToken?: string
): Promise<void> {
  const logId = `log_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const entry = {
    action,
    admin: adminEmail,
    details,
    severity: details.severity || 'INFO',
    timestamp: hasAdminServiceAccount() ? getServerTimestamp() : new Date(),
    createdAtIso: new Date().toISOString(),
  };
  try {
    await writeDocSmart(`admin_logs/${logId}`, entry, fbToken, true);
  } catch (err) {
    console.warn('[CEO Portal] Failed to write admin_logs entry:', err);
  }
}

async function loadCeoAuthConfig(fbToken?: string): Promise<{
  envPassword: string;
  envSecretCode: string;
  passwordHash: string;
  secretCodeHash: string;
  configured: boolean;
}> {
  const envPassword = String(process.env.CEO_PORTAL_PASSWORD || '').trim();
  const envSecretCode = String(process.env.CEO_PORTAL_SECRET_CODE || '').trim();

  let passwordHash = cachedAuthRecord?.passwordHash || '';
  let secretCodeHash = cachedAuthRecord?.secretCodeHash || '';

  try {
    const snap = await readDocSmart(CEO_AUTH_DOC_PATH, fbToken);
    if (snap.exists) {
      const data = snap.data() || {};
      if (typeof data.passwordHash === 'string' && data.passwordHash.startsWith('scrypt$')) {
        passwordHash = data.passwordHash;
      }
      if (typeof data.secretCodeHash === 'string' && data.secretCodeHash.startsWith('scrypt$')) {
        secretCodeHash = data.secretCodeHash;
      }
      cachedAuthRecord = {
        passwordHash: passwordHash || undefined,
        secretCodeHash: secretCodeHash || undefined,
        configuredBy: data.configuredBy,
        updatedAt: data.updatedAt,
      };
    }
  } catch {
    // Non-fatal fallback to env/cache
  }

  const hasPassword = Boolean(envPassword || passwordHash);
  const hasSecretCode = Boolean(envSecretCode || secretCodeHash);
  return {
    envPassword,
    envSecretCode,
    passwordHash,
    secretCodeHash,
    configured: hasPassword && hasSecretCode,
  };
}

function getAttemptKey(req: express.Request, email: string): string {
  const ip = String(req.headers['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
  return `${ip}::${email.toLowerCase()}`;
}

function checkLockout(key: string): { locked: boolean; remainingMinutes: number } {
  const entry = loginAttempts.get(key);
  if (!entry) return { locked: false, remainingMinutes: 0 };
  if (entry.lockedUntil > Date.now()) {
    return {
      locked: true,
      remainingMinutes: Math.max(1, Math.ceil((entry.lockedUntil - Date.now()) / 60000)),
    };
  }
  return { locked: false, remainingMinutes: 0 };
}

function recordFailedAttempt(key: string): { locked: boolean; attemptsRemaining: number; remainingMinutes: number } {
  const prev = loginAttempts.get(key) || { count: 0, lockedUntil: 0 };
  if (prev.lockedUntil && prev.lockedUntil <= Date.now()) {
    prev.count = 0;
    prev.lockedUntil = 0;
  }
  const nextCount = prev.count + 1;
  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_MS;
    loginAttempts.set(key, { count: nextCount, lockedUntil });
    return { locked: true, attemptsRemaining: 0, remainingMinutes: Math.ceil(LOCKOUT_MS / 60000) };
  }
  loginAttempts.set(key, { count: nextCount, lockedUntil: 0 });
  return { locked: false, attemptsRemaining: MAX_FAILED_ATTEMPTS - nextCount, remainingMinutes: 0 };
}

function clearFailedAttempts(key: string): void {
  loginAttempts.delete(key);
}

async function authenticateCeoRequest(
  req: express.Request,
  requireCsrfOnCookie = false
): Promise<{ email: string; authSource: string; jti?: string } | null> {
  // 1. Explicit CEO header or cookie
  const rawHdr = String(req.headers['x-admin-session'] || '').trim();
  if (rawHdr.startsWith('efceoadm_')) {
    const parsed = verifyCeoTokenString(rawHdr);
    if (parsed) return { email: parsed.email, authSource: 'header', jti: parsed.jti };
  }
  const cookieToken = extractCookie(req, CEO_COOKIE_NAME);
  if (cookieToken) {
    if (!requireCsrfOnCookie || passesCeoCsrfCheck(req)) {
      const parsed = verifyCeoTokenString(cookieToken);
      if (parsed) return { email: parsed.email, authSource: 'cookie', jti: parsed.jti };
    }
  }
  // 2. Fall back to shared boss-admin verifier (Firebase Admin Bearer or Boss session)
  const boss = await verifyAnyBossAdminRequest(req, requireCsrfOnCookie);
  if (boss) return { email: boss.email, authSource: boss.authSource };
  return null;
}

const VALID_WALLET_FIELDS = new Set([
  'playerWallet',
  'depositWallet',
  'cashOutWallet',
  'miningWallet',
  'usd_balance',
  'eur_balance',
  'gbp_balance',
]);

function getGlobalVaultFieldForCurrency(currency: string): string {
  const cur = String(currency || 'NGN').trim().toUpperCase();
  if (cur === 'USD') return 'usd_vault';
  if (cur === 'EUR') return 'eur_vault';
  if (cur === 'GBP') return 'gbp_vault';
  return 'adminWallet';
}

function getUserBalanceFieldForCurrency(currency: string, defaultField = 'depositWallet'): string {
  const cur = String(currency || 'NGN').trim().toUpperCase();
  if (cur === 'USD') return 'usd_balance';
  if (cur === 'EUR') return 'eur_balance';
  if (cur === 'GBP') return 'gbp_balance';
  return defaultField;
}

const THREAT_PATTERNS: Array<{ id: string; category: string; severity: 'HIGH' | 'CRITICAL' | 'MEDIUM'; regex: RegExp; recommendation: string }> = [
  {
    id: 'SQLI_INJECTION',
    category: 'SQL / NoSQL Injection Probe',
    severity: 'CRITICAL',
    regex: /('|\b(OR|AND)\b\s+\d+\s*=\s*\d+|\bUNION\b\s+\bSELECT\b|\bDROP\b\s+\bTABLE\b|\$ne\s*:|\$gt\s*:)/i,
    recommendation: 'Block IP/session and enforce parameterized query validation.',
  },
  {
    id: 'XSS_PAYLOAD',
    category: 'Cross-Site Scripting (XSS) Attempt',
    severity: 'HIGH',
    regex: /(<\s*script\b|javascript\s*:|onerror\s*=|onload\s*=|<\s*iframe\b)/i,
    recommendation: 'Reject raw markup payload and sanitize client bindings.',
  },
  {
    id: 'PATH_TRAVERSAL',
    category: 'Directory / Path Traversal Probe',
    severity: 'HIGH',
    regex: /(\.\.\/|\.\.\\|\/etc\/passwd|\/proc\/self|win\.ini)/i,
    recommendation: 'Enforce strict allowlisted path resolution and log source IP.',
  },
  {
    id: 'CMD_INJECTION',
    category: 'Command / Shell Execution Probe',
    severity: 'CRITICAL',
    regex: /(;\s*(cat|ls|rm|wget|curl|bash|sh)\b|\|\s*(bash|sh|nc)\b|`[^`]+`|\$\([^)]+\))/i,
    recommendation: 'Terminate request immediately and alert security directorate.',
  },
  {
    id: 'CREDENTIAL_ENUM',
    category: 'Privilege / Credential Stuffing Keyword',
    severity: 'MEDIUM',
    regex: /(admin_password|service_account|private_key|firebase_secret|\.env\b)/i,
    recommendation: 'Verify zero secret exposure on client endpoints and audit access logs.',
  },
];

export function registerCeoPortalRoutes(app: express.Application): void {
  // Register CEO verifier inside the shared boss-admin session registry
  registerBossAdminSessionVerifier((req, requireCsrfOnCookie) => {
    const rawHdr = String(req.headers['x-admin-session'] || '').trim();
    if (rawHdr.startsWith('efceoadm_')) {
      const parsed = verifyCeoTokenString(rawHdr);
      if (parsed) return { ...parsed, authSource: 'header' };
    }
    const cookieToken = extractCookie(req, CEO_COOKIE_NAME);
    if (cookieToken) {
      if (requireCsrfOnCookie && !passesCeoCsrfCheck(req)) return null;
      const parsed = verifyCeoTokenString(cookieToken);
      if (parsed) return { ...parsed, authSource: 'cookie' };
    }
    return null;
  });

  // --------------------------------------------------------------------------
  // 1. AUTHENTICATION, FIRST-RUN SETUP, SESSION & OVERRIDE PASSWORD ROTATION
  // --------------------------------------------------------------------------
  app.get('/api/ceo/auth/status', async (req, res) => {
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const cfg = await loadCeoAuthConfig(fbToken);
      const session = await authenticateCeoRequest(req, false);
      return res.json({
        success: true,
        configured: cfg.configured,
        authenticated: Boolean(session),
        email: session?.email || null,
        requiresPasswordSetup: !cfg.configured,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to read CEO auth status' });
    }
  });

  app.post('/api/ceo/auth/setup', async (req, res) => {
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const cfg = await loadCeoAuthConfig(fbToken);
      if (cfg.configured) {
        return res.status(409).json({
          success: false,
          error: 'CEO credentials are already initialized. Sign in with your password and security code.',
        });
      }

      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '').trim();
      const secretCode = String(req.body?.secretCode || '').trim();

      if (!email || !isJambPinAdmin({ email })) {
        return res.status(403).json({
          success: false,
          error: 'Only authorized EFADO CEO email accounts can initialize the CEO terminal.',
        });
      }
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          error: 'Executive password must be at least 8 characters long.',
        });
      }
      if (!/^\d{6}$/.test(secretCode)) {
        return res.status(400).json({
          success: false,
          error: 'Security PIN must be a 6-digit numeric code.',
        });
      }

      // If Firebase Auth ID token is present, verify it matches email
      if (fbToken) {
        try {
          const decoded = await firebaseAdminAuth().verifyIdToken(fbToken);
          if (decoded?.email && decoded.email.toLowerCase() !== email) {
            return res.status(403).json({ success: false, error: 'Signed-in Firebase account does not match email.' });
          }
        } catch {
          // Allow first-run setup with authorized email if Admin SDK token verification is unavailable
        }
      }

      const passwordHash = hashSecret(password);
      const secretCodeHash = hashSecret(secretCode);
      const nowIso = new Date().toISOString();

      cachedAuthRecord = { passwordHash, secretCodeHash, configuredBy: email, updatedAt: nowIso };
      await writeDocSmart(
        CEO_AUTH_DOC_PATH,
        {
          passwordHash,
          secretCodeHash,
          configuredBy: email,
          updatedAt: nowIso,
        },
        fbToken,
        true
      );

      const { token, exp } = signCeoSessionToken(email);
      setSessionCookie(res, req, token);
      await addLogEntry('CEO_AUTH_INITIALIZED', { email }, email, fbToken);

      return res.json({
        success: true,
        token,
        expiresAt: exp,
        email,
        message: 'CEO Portal security credentials initialized and session unlocked.',
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Setup failed' });
    }
  });

  app.post('/api/ceo/auth/login', async (req, res) => {
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '').trim();
      const secretCode = String(req.body?.secretCode || '').trim();

      if (!email) {
        return res.status(400).json({ success: false, error: 'Executive email is required.' });
      }

      const attemptKey = getAttemptKey(req, email);
      const lock = checkLockout(attemptKey);
      if (lock.locked) {
        return res.status(429).json({
          success: false,
          locked: true,
          remainingMinutes: lock.remainingMinutes,
          error: `Too many failed attempts. CEO login locked for ${lock.remainingMinutes} minute(s).`,
        });
      }

      if (!isJambPinAdmin({ email })) {
        recordFailedAttempt(attemptKey);
        return res.status(403).json({
          success: false,
          error: 'Unauthorized executive email address.',
        });
      }

      const cfg = await loadCeoAuthConfig(fbToken);
      if (!cfg.configured) {
        return res.status(412).json({
          success: false,
          requiresPasswordSetup: true,
          error: 'CEO credentials are not configured yet. Complete first-time initialization first.',
        });
      }

      const passwordValid =
        (cfg.passwordHash && verifyHashedSecret(password, cfg.passwordHash)) ||
        (cfg.envPassword && safeEqualText(password, cfg.envPassword));

      const secretValid =
        (cfg.secretCodeHash && verifyHashedSecret(secretCode, cfg.secretCodeHash)) ||
        (cfg.envSecretCode && safeEqualText(secretCode, cfg.envSecretCode));

      if (!passwordValid || !secretValid) {
        const failInfo = recordFailedAttempt(attemptKey);
        if (failInfo.locked) {
          return res.status(429).json({
            success: false,
            locked: true,
            remainingMinutes: failInfo.remainingMinutes,
            error: `Security lockout triggered. Try again in ${failInfo.remainingMinutes} minutes.`,
          });
        }
        return res.status(401).json({
          success: false,
          attemptsRemaining: failInfo.attemptsRemaining,
          error: `Invalid executive password or 6-digit security code (${failInfo.attemptsRemaining} attempt(s) remaining).`,
        });
      }

      clearFailedAttempts(attemptKey);
      const { token, exp } = signCeoSessionToken(email);
      setSessionCookie(res, req, token);
      await addLogEntry('CEO_LOGIN_SUCCESS', { email, method: 'password+pin' }, email, fbToken);

      return res.json({
        success: true,
        token,
        expiresAt: exp,
        email,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Login failed' });
    }
  });

  app.post('/api/ceo/auth/verify-code', async (req, res) => {
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const code = String(req.body?.code || req.body?.secretCode || '').trim();
      const email = String(req.body?.email || 'efado226@gmail.com').trim().toLowerCase();

      if (!/^\d{6}$/.test(code)) {
        return res.status(400).json({ success: false, error: 'Enter a valid 6-digit security code.' });
      }

      const attemptKey = getAttemptKey(req, `verify::${email}`);
      const lock = checkLockout(attemptKey);
      if (lock.locked) {
        return res.status(429).json({
          success: false,
          error: `Verification temporarily locked. Try again in ${lock.remainingMinutes} minutes.`,
        });
      }

      const cfg = await loadCeoAuthConfig(fbToken);
      if (!cfg.configured) {
        return res.status(412).json({
          success: false,
          requiresPasswordSetup: true,
          error: 'CEO credentials have not been initialized yet.',
        });
      }

      const codeValid =
        (cfg.secretCodeHash && verifyHashedSecret(code, cfg.secretCodeHash)) ||
        (cfg.envSecretCode && safeEqualText(code, cfg.envSecretCode));

      if (!codeValid) {
        const failInfo = recordFailedAttempt(attemptKey);
        return res.status(401).json({
          success: false,
          error: failInfo.locked
            ? `Locked for ${failInfo.remainingMinutes} minutes due to invalid codes.`
            : `Invalid verification code (${failInfo.attemptsRemaining} attempt(s) left).`,
        });
      }

      clearFailedAttempts(attemptKey);
      const actorEmail = isJambPinAdmin({ email }) ? email : 'efado226@gmail.com';
      const { token, exp } = signCeoSessionToken(actorEmail);
      setSessionCookie(res, req, token);
      return res.json({ success: true, verified: true, token, expiresAt: exp, email: actorEmail });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Verification error' });
    }
  });

  app.get('/api/ceo/auth/session', async (req, res) => {
    const session = await authenticateCeoRequest(req, false);
    if (!session) {
      return res.status(401).json({ success: false, authenticated: false });
    }
    return res.json({ success: true, authenticated: true, email: session.email, source: session.authSource });
  });

  app.post('/api/ceo/auth/logout', async (req, res) => {
    const rawHdr = String(req.headers['x-admin-session'] || '').trim();
    const cookieToken = extractCookie(req, CEO_COOKIE_NAME);
    const tok = verifyCeoTokenString(rawHdr || cookieToken);
    if (tok?.jti) {
      revokedSessionJtis.add(tok.jti);
    }
    clearSessionCookie(res, req);
    return res.json({ success: true, message: 'CEO Portal session locked and signed out.' });
  });

  app.post('/api/ceo/settings/override-key', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Active CEO session required.' });
    }
    const newPassword = String(req.body?.newPassword || '').trim();
    const newSecretCode = String(req.body?.newSecretCode || '').trim();
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'Override password must be at least 8 characters.' });
    }
    if (newSecretCode && !/^\d{6}$/.test(newSecretCode)) {
      return res.status(400).json({ success: false, error: 'Optional secret code must be exactly 6 digits.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const passwordHash = hashSecret(newPassword);
      const patch: Record<string, any> = {
        passwordHash,
        configuredBy: session.email,
        updatedAt: new Date().toISOString(),
      };
      if (newSecretCode) {
        patch.secretCodeHash = hashSecret(newSecretCode);
      }
      cachedAuthRecord = {
        ...cachedAuthRecord,
        ...patch,
      };
      await writeDocSmart(CEO_AUTH_DOC_PATH, patch, fbToken, true);
      await addLogEntry(
        'CEO_CREDENTIALS_ROTATED',
        { updatedSecretCode: Boolean(newSecretCode) },
        session.email,
        fbToken
      );
      return res.json({
        success: true,
        message: 'CEO executive credentials rotated securely on the server.',
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to rotate CEO key' });
    }
  });

  // --------------------------------------------------------------------------
  // 2. LIVE PORTAL OVERVIEW HYDRATION (BACKED BY FIRESTORE)
  // --------------------------------------------------------------------------
  app.get('/api/ceo/overview', async (req, res) => {
    const session = await authenticateCeoRequest(req, false);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }

    try {
      const db = getServerDb();
      const safeCol = async (name: string, max = 120): Promise<any[]> => {
        try {
          const snap = await db.collection(name).limit(max).get();
          return (snap?.docs || []).map((d: any) => ({ id: d.id, ...(d.data?.() || {}) }));
        } catch {
          return [];
        }
      };

      const safeDoc = async (path: string): Promise<any | null> => {
        try {
          const snap = await db.doc(path).get();
          return snap?.exists ? { id: snap.id, ...(snap.data?.() || {}) } : null;
        } catch {
          return null;
        }
      };

      const [
        globalStats,
        rawSettings,
        users,
        withdrawals,
        deposits,
        transactions,
        announcements,
        helpInbox,
        supportTickets,
        cryptoSwaps,
        manualGamePins,
        adminLogs,
      ] = await Promise.all([
        safeDoc('adminStats/global'),
        safeDoc('adminStats/settings'),
        safeCol('users', 200),
        safeCol('withdrawals', 150),
        safeCol('deposits', 150),
        safeCol('transactions', 200),
        safeCol('announcements', 60),
        safeCol('help_inbox', 100),
        safeCol('help_requests', 100),
        safeCol('crypto_swaps', 100),
        safeCol('manual_game_pins', 100),
        safeCol('admin_logs', 100),
      ]);

      // Strip any legacy plaintext password fields before returning settings to client
      const sanitizedSettings = rawSettings ? { ...rawSettings } : null;
      if (sanitizedSettings) {
        delete sanitizedSettings.ceoPassword;
        delete sanitizedSettings.passwordHash;
        delete sanitizedSettings.secretCodeHash;
      }

      // Live Paystack liquidity probe (best effort)
      let paystackBalances: Array<{ currency: string; balanceKobo: number; balanceMajor: number }> = [];
      const paystackConfigured = Boolean(process.env.PAYSTACK_SECRET_KEY);
      if (paystackConfigured) {
        try {
          const ps = await getPaystackBalance();
          if (Array.isArray(ps?.data)) {
            paystackBalances = ps.data.map((b: any) => ({
              currency: String(b.currency || 'NGN'),
              balanceKobo: Number(b.balance || 0),
              balanceMajor: Number((Number(b.balance || 0) / 100).toFixed(2)),
            }));
          }
        } catch {
          // Non-fatal
        }
      }

      return res.json({
        success: true,
        actor: session.email,
        data: {
          globalStats,
          settings: sanitizedSettings,
          users,
          withdrawals,
          deposits,
          transactions,
          announcements,
          helpInbox,
          supportTickets,
          cryptoSwaps,
          manualGamePins,
          adminLogs,
          gateways: {
            paystackConfigured,
            flutterwaveConfigured: Boolean(process.env.FLUTTERWAVE_CLIENT_SECRET),
            opayConfigured: Boolean(process.env.OPAY_SECRET_KEY),
            paystackBalances,
          },
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load CEO overview' });
    }
  });

  // --------------------------------------------------------------------------
  // 3. USER CREDIT / DEBIT & DIRECT USER MESSAGES
  // --------------------------------------------------------------------------
  app.post('/api/ceo/users/credit', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const uid = String(req.body?.uid || '').trim();
    const walletType = String(req.body?.walletType || 'playerWallet').trim();
    const amount = Number(req.body?.amount);
    const reason = String(req.body?.reason || '').trim().slice(0, 200);

    if (!uid || !VALID_WALLET_FIELDS.has(walletType)) {
      return res.status(400).json({ success: false, error: 'Valid target user ID and wallet type are required.' });
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100_000_000) {
      return res.status(400).json({ success: false, error: 'Credit amount must be between 1 and 100,000,000.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const userSnap = await readDocSmart(`users/${uid}`, fbToken);
      if (!userSnap.exists) {
        return res.status(404).json({ success: false, error: 'Target user document does not exist.' });
      }
      const userData = userSnap.data() || {};
      const currentBal = Number(userData[walletType] || 0);
      const nextBal = Number((currentBal + amount).toFixed(2));

      const globalSnap = await readDocSmart('adminStats/global', fbToken);
      const globalData = globalSnap.exists ? globalSnap.data() : {};
      const currentVault = Number(globalData.adminWallet || 0);
      const nextVault = Number((currentVault + amount * 0.05).toFixed(2));

      const refId = `CEO_CREDIT_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
      const nowDate = new Date();

      await writeDocSmart(`users/${uid}`, { [walletType]: nextBal }, fbToken, true);
      await writeDocSmart(
        'adminStats/global',
        { adminWallet: nextVault, lastUpdated: hasAdminServiceAccount() ? getServerTimestamp() : nowDate },
        fbToken,
        true
      );
      await writeDocSmart(
        `transactions/${refId}`,
        {
          userId: uid,
          userEmail: userData.email || uid,
          type: 'credit',
          amount,
          status: 'completed',
          currency:
            walletType === 'usd_balance'
              ? 'USD'
              : walletType === 'eur_balance'
              ? 'EUR'
              : walletType === 'gbp_balance'
              ? 'GBP'
              : 'NGN',
          description: reason || `CEO Direct Sovereign Credit to ${walletType}`,
          processedBy: session.email,
          timestamp: hasAdminServiceAccount() ? getServerTimestamp() : nowDate,
        },
        fbToken,
        true
      );
      await addLogEntry(
        'USER_CREDIT',
        { uid, userEmail: userData.email || uid, walletType, amount, reason },
        session.email,
        fbToken
      );

      return res.json({
        success: true,
        uid,
        walletType,
        previousBalance: currentBal,
        newBalance: nextBal,
        reference: refId,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to credit user wallet' });
    }
  });

  app.post('/api/ceo/users/message', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const uid = String(req.body?.uid || '').trim();
    const subject = String(req.body?.subject || 'Message from EFADO CEO').trim().slice(0, 120);
    const message = String(req.body?.message || '').trim().slice(0, 2000);
    const bonusAmount = Number(req.body?.bonusAmount || 0);

    if (!uid || !message) {
      return res.status(400).json({ success: false, error: 'Target user and message body are required.' });
    }
    if (!Number.isFinite(bonusAmount) || bonusAmount < 0 || bonusAmount > 10_000_000) {
      return res.status(400).json({ success: false, error: 'Invalid optional bonus amount.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const userSnap = await readDocSmart(`users/${uid}`, fbToken);
      if (!userSnap.exists) {
        return res.status(404).json({ success: false, error: 'User not found.' });
      }
      const uData = userSnap.data() || {};
      const notifId = `ceo_msg_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
      const nowDate = new Date();

      await writeDocSmart(
        `notifications/${notifId}`,
        {
          userId: uid,
          userEmail: uData.email || '',
          title: subject,
          message,
          type: 'ceo_direct',
          sender: session.email,
          read: false,
          bonusAmount,
          timestamp: hasAdminServiceAccount() ? getServerTimestamp() : nowDate,
        },
        fbToken,
        true
      );

      if (bonusAmount > 0) {
        const curPlayer = Number(uData.playerWallet || 0);
        await writeDocSmart(`users/${uid}`, { playerWallet: Number((curPlayer + bonusAmount).toFixed(2)) }, fbToken, true);
      }

      await addLogEntry('CEO_DIRECT_MESSAGE', { uid, subject, bonusAmount }, session.email, fbToken);
      return res.json({ success: true, notificationId: notifId });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to send user message' });
    }
  });

  // --------------------------------------------------------------------------
  // 4. WITHDRAWAL & DEPOSIT APPROVALS
  // --------------------------------------------------------------------------
  app.post('/api/ceo/withdrawals/process', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const withdrawalId = String(req.body?.withdrawalId || '').trim();
    const status = String(req.body?.status || '').trim();
    if (!withdrawalId || (status !== 'completed' && status !== 'failed')) {
      return res.status(400).json({ success: false, error: 'Valid withdrawalId and status (completed/failed) required.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const wSnap = await readDocSmart(`withdrawals/${withdrawalId}`, fbToken);
      if (!wSnap.exists) {
        return res.status(404).json({ success: false, error: 'Withdrawal record not found.' });
      }
      const wData = wSnap.data() || {};
      const curStatus = String(wData.status || 'pending').toLowerCase();
      if (curStatus === 'completed' || curStatus === 'failed') {
        return res.json({ success: true, alreadyProcessed: true, status: curStatus });
      }

      const targetUserId = String(wData.userId || '').trim();
      const currency = String(wData.currency || wData.accountDetails?.currency || 'NGN').toUpperCase();
      const feeAmount = Number(wData.fee || 0);
      const refundAmount = Number(wData.originalAmount || Number(wData.amount || 0) + feeAmount);
      const netAmount = Number(wData.amount || 0);
      const nowDate = new Date();
      const ts = hasAdminServiceAccount() ? getServerTimestamp() : nowDate;

      await writeDocSmart(
        `withdrawals/${withdrawalId}`,
        { status, processedAt: ts, processedBy: session.email },
        fbToken,
        true
      );
      await writeDocSmart(
        `transactions/${withdrawalId}`,
        { status, processedBy: session.email, updatedAt: ts },
        fbToken,
        true
      );

      if (status === 'failed' && targetUserId && targetUserId !== 'ADMIN_CEO' && refundAmount > 0) {
        const uSnap = await readDocSmart(`users/${targetUserId}`, fbToken);
        if (uSnap.exists) {
          const uData = uSnap.data() || {};
          const refundField = getUserBalanceFieldForCurrency(
            currency,
            wData.accountDetails?.walletSource || 'depositWallet'
          );
          const curBal = Number(uData[refundField] || 0);
          await writeDocSmart(
            `users/${targetUserId}`,
            { [refundField]: Number((curBal + refundAmount).toFixed(2)) },
            fbToken,
            true
          );
        }
      }

      const gSnap = await readDocSmart('adminStats/global', fbToken);
      const gData = gSnap.exists ? gSnap.data() : {};
      const curPending = Number(gData.pendingPayouts || 0);
      const globalUpdate: Record<string, any> = {
        pendingPayouts: Math.max(0, Number((curPending - netAmount).toFixed(2))),
        lastUpdated: ts,
      };
      if (status === 'failed' && feeAmount > 0 && currency === 'NGN') {
        globalUpdate.adminWallet = Math.max(0, Number(((gData.adminWallet || 0) - feeAmount).toFixed(2)));
      }
      await writeDocSmart('adminStats/global', globalUpdate, fbToken, true);

      await addLogEntry(
        `WITHDRAWAL_${status.toUpperCase()}`,
        { withdrawalId, targetUserId, currency, netAmount, refundAmount },
        session.email,
        fbToken
      );

      return res.json({ success: true, withdrawalId, status, currency });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to process withdrawal' });
    }
  });

  app.post('/api/ceo/deposits/process', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }

    const id = String(req.body?.id || '').trim();
    const source = String(req.body?.source || 'transactions').trim();
    const status = String(req.body?.status || '').trim();
    if (!id || (status !== 'completed' && status !== 'failed')) {
      return res.status(400).json({ success: false, error: 'Valid record id and status required.' });
    }
    if (!['transactions', 'deposits', 'manual_game_pins'].includes(source)) {
      return res.status(400).json({ success: false, error: 'Unsupported deposit source.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const docPath = `${source}/${id}`;
      const snap = await readDocSmart(docPath, fbToken);
      if (!snap.exists) {
        return res.status(404).json({ success: false, error: 'Deposit record not found.' });
      }
      const data = snap.data() || {};
      const existingStatus = String(data.status || 'pending').toLowerCase();
      if (existingStatus === 'completed' || existingStatus === 'failed') {
        return res.json({ success: true, alreadyProcessed: true, status: existingStatus });
      }

      const amount = Number(data.amount || 0);
      const currency = String(data.currency || 'NGN').toUpperCase();
      const targetUserId = String(data.userId || '').trim();
      const nowDate = new Date();
      const ts = hasAdminServiceAccount() ? getServerTimestamp() : nowDate;

      await writeDocSmart(
        docPath,
        {
          status,
          processedAt: ts,
          processedBy: session.email,
          approvedAt: status === 'completed' ? ts : undefined,
        },
        fbToken,
        true
      );

      if (source === 'manual_game_pins') {
        const txId = `PIN_TX_${data.code || id}`;
        await writeDocSmart(
          `transactions/${txId}`,
          {
            userId: targetUserId || 'GUEST_PIN',
            userEmail: data.email || data.userEmail || 'N/A',
            type: 'deposit',
            amount,
            currency,
            status,
            reference: data.code || id,
            description: `Game Payment Activation PIN (${data.code || id}) ${status === 'completed' ? 'Verified' : 'Rejected'} by CEO`,
            processedBy: session.email,
            timestamp: ts,
          },
          fbToken,
          true
        );
      }

      if (status === 'completed' && amount > 0) {
        if (targetUserId && targetUserId !== 'GUEST_PIN' && targetUserId !== 'N/A') {
          const uSnap = await readDocSmart(`users/${targetUserId}`, fbToken);
          if (uSnap.exists) {
            const uData = uSnap.data() || {};
            const balField = getUserBalanceFieldForCurrency(currency, 'depositWallet');
            const curBal = Number(uData[balField] || 0);
            await writeDocSmart(
              `users/${targetUserId}`,
              { [balField]: Number((curBal + amount).toFixed(2)) },
              fbToken,
              true
            );
          }
        }

        const gSnap = await readDocSmart('adminStats/global', fbToken);
        const gData = gSnap.exists ? gSnap.data() : {};
        const vaultField = getGlobalVaultFieldForCurrency(currency);
        const curVault = Number(gData[vaultField] || 0);
        await writeDocSmart(
          'adminStats/global',
          { [vaultField]: Number((curVault + amount).toFixed(2)), lastUpdated: ts },
          fbToken,
          true
        );
      }

      await addLogEntry(
        `DEPOSIT_${status.toUpperCase()}`,
        { id, source, targetUserId, amount, currency },
        session.email,
        fbToken
      );

      return res.json({ success: true, id, source, status, amount, currency });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to process deposit' });
    }
  });

  // --------------------------------------------------------------------------
  // 5. ANNOUNCEMENTS, SYSTEM SETTINGS, HELP INBOX & SUPPORT TICKETS
  // --------------------------------------------------------------------------
  app.post('/api/ceo/announcements', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const message = String(req.body?.message || '').trim().slice(0, 1200);
    if (!message) {
      return res.status(400).json({ success: false, error: 'Announcement message is required.' });
    }
    const title = String(req.body?.title || '').trim().slice(0, 140);
    const type = ['banner', 'modal', 'toast'].includes(req.body?.type) ? req.body.type : 'banner';
    const tier = ['info', 'success', 'warning', 'urgent'].includes(req.body?.tier) ? req.body.tier : 'info';
    const actionText = String(req.body?.actionText || '').trim().slice(0, 60);
    const rawActionUrl = String(req.body?.actionUrl || '').trim().slice(0, 300);
    if (
      rawActionUrl &&
      !rawActionUrl.startsWith('https://') &&
      !rawActionUrl.startsWith('http://') &&
      !rawActionUrl.startsWith('/') &&
      !rawActionUrl.startsWith('#')
    ) {
      return res.status(400).json({ success: false, error: 'Invalid announcement action URL scheme.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const id = `ann_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
      const ts = hasAdminServiceAccount() ? getServerTimestamp() : new Date();
      await writeDocSmart(
        `announcements/${id}`,
        {
          title: title || undefined,
          message,
          type,
          tier,
          actionText: actionText || undefined,
          actionUrl: rawActionUrl || undefined,
          active: true,
          authorEmail: session.email,
          createdAt: ts,
        },
        fbToken,
        true
      );
      await addLogEntry('ANNOUNCEMENT_PUBLISHED', { id, type, tier, title }, session.email, fbToken);
      return res.json({ success: true, id });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to publish announcement' });
    }
  });

  app.post('/api/ceo/announcements/:id/deactivate', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ success: false, error: 'Announcement ID required.' });
    }
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      await writeDocSmart(`announcements/${id}`, { active: false }, fbToken, true);
      await addLogEntry('ANNOUNCEMENT_DEACTIVATED', { id }, session.email, fbToken);
      return res.json({ success: true, id });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to deactivate announcement' });
    }
  });

  app.patch('/api/ceo/settings', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const minWithdrawal = Number(req.body?.minWithdrawal ?? 5000);
    const maxLoanAmount = Number(req.body?.maxLoanAmount ?? 1000000);
    const spinWinRate = Number(req.body?.spinWinRate ?? 0.15);
    const maintenanceMode = Boolean(req.body?.maintenanceMode);

    if (!Number.isFinite(minWithdrawal) || minWithdrawal < 0) {
      return res.status(400).json({ success: false, error: 'Minimum withdrawal must be 0 or greater.' });
    }
    if (!Number.isFinite(maxLoanAmount) || maxLoanAmount < 0) {
      return res.status(400).json({ success: false, error: 'Max loan limit must be 0 or greater.' });
    }
    if (!Number.isFinite(spinWinRate) || spinWinRate < 0 || spinWinRate > 0.8) {
      return res.status(400).json({ success: false, error: 'Spin win rate must be between 0 and 0.8.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const ts = hasAdminServiceAccount() ? getServerTimestamp() : new Date();
      await writeDocSmart(
        'adminStats/settings',
        {
          minWithdrawal,
          maxLoanAmount,
          spinWinRate,
          maintenanceMode,
          updatedBy: session.email,
          updatedAt: ts,
        },
        fbToken,
        true
      );
      await addLogEntry(
        'SYSTEM_SETTINGS_UPDATED',
        { minWithdrawal, maxLoanAmount, spinWinRate, maintenanceMode },
        session.email,
        fbToken
      );
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to save system settings' });
    }
  });

  app.post('/api/ceo/support/help-inbox/:id', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const id = String(req.params.id || '').trim();
    const status = String(req.body?.status || '').trim();
    if (!id || !['New', 'Replied', 'Closed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Valid inbox id and status (New|Replied|Closed) required.' });
    }
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      await writeDocSmart(
        `help_inbox/${id}`,
        { status, updatedBy: session.email, updatedAt: new Date().toISOString() },
        fbToken,
        true
      );
      return res.json({ success: true, id, status });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to update help inbox status' });
    }
  });

  app.post('/api/ceo/support/tickets/:id/reply', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const id = String(req.params.id || '').trim();
    const reply = String(req.body?.reply || '').trim().slice(0, 2000);
    const status = String(req.body?.status || 'replied').trim();
    if (!id || !['pending', 'reviewing', 'replied', 'closed', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Valid ticket id and status required.' });
    }
    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const snap = await readDocSmart(`help_requests/${id}`, fbToken);
      const prevReplies = Array.isArray(snap.data()?.replies) ? snap.data().replies : [];
      const nextReplies = reply
        ? [...prevReplies, { sender: session.email, isCeo: true, message: reply, createdAt: new Date().toISOString() }]
        : prevReplies;
      await writeDocSmart(
        `help_requests/${id}`,
        {
          status,
          replies: nextReplies,
          lastCeoReply: reply || snap.data()?.lastCeoReply || '',
          updatedAt: new Date().toISOString(),
        },
        fbToken,
        true
      );
      await addLogEntry('SUPPORT_TICKET_UPDATED', { id, status, hasReply: Boolean(reply) }, session.email, fbToken);
      return res.json({ success: true, id, status });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to update ticket' });
    }
  });

  // --------------------------------------------------------------------------
  // 6. HUBS OVERSIGHT ACTIONS, BENEFIT LEDGER & DETECTIVE SECURITY ENGINE
  // --------------------------------------------------------------------------
  app.post('/api/ceo/hubs/action', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const action = String(req.body?.action || '').trim();
    const id = String(req.body?.id || '').trim();
    const status = String(req.body?.status || '').trim();
    const colName = String(req.body?.collectionName || '').trim();

    if (!action || !id) {
      return res.status(400).json({ success: false, error: 'Hub action and record id are required.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const ts = hasAdminServiceAccount() ? getServerTimestamp() : new Date();

      if (action === 'verify_provider') {
        await writeDocSmart(`service_providers/${id}`, { isVerified: true, status: 'verified', updatedAt: ts }, fbToken, true);
      } else if (action === 'service_request_status') {
        await writeDocSmart(`service_requests/${id}`, { status: status || 'resolved', updatedAt: ts }, fbToken, true);
      } else if (action === 'approve_loan') {
        await writeDocSmart(`loan_applications/${id}`, { status: 'approved', approvedBy: session.email, updatedAt: ts }, fbToken, true);
      } else if (action === 'reject_loan') {
        await writeDocSmart(`loan_applications/${id}`, { status: 'rejected', rejectedBy: session.email, updatedAt: ts }, fbToken, true);
      } else if (action === 'sourcing_status') {
        await writeDocSmart(`sourcing_requests/${id}`, { status: status || 'processed', updatedAt: ts }, fbToken, true);
      } else if (action === 'crypto_conversion_status') {
        await writeDocSmart(`crypto_conversions/${id}`, { status: status || 'completed', completedAt: ts, updatedAt: ts }, fbToken, true);
      } else if (action === 'toggle_domain_seller') {
        await writeDocSmart(`domain_sellers/${id}`, { verified: Boolean(req.body?.verified), updatedAt: ts }, fbToken, true);
      } else if (action === 'release_creator_escrow') {
        const amount = Number(req.body?.amount || 0);
        const targetUid = String(req.body?.userId || '').trim();
        await writeDocSmart(`creator_wallets/${id}`, { escrowBalance: 0, releasedAt: ts, releasedBy: session.email }, fbToken, true);
        const statsSnap = await readDocSmart(`creator_stats/${id}`, fbToken);
        if (statsSnap.exists) {
          const statsData = statsSnap.data() || {};
          const curAvailable = Number(statsData.availableBalance || 0);
          const curPending = Number(statsData.pendingBalance || 0);
          const releaseValue = amount > 0 ? amount : curPending;
          await writeDocSmart(
            `creator_stats/${id}`,
            {
              availableBalance: Number((curAvailable + releaseValue).toFixed(2)),
              pendingBalance: 0,
              lastPayoutAt: ts,
              releasedBy: session.email,
              updatedAt: ts,
            },
            fbToken,
            true
          );
        }
        if (targetUid && amount > 0) {
          const uSnap = await readDocSmart(`users/${targetUid}`, fbToken);
          if (uSnap.exists) {
            const cur = Number(uSnap.data()?.playerWallet || 0);
            await writeDocSmart(`users/${targetUid}`, { playerWallet: Number((cur + amount).toFixed(2)) }, fbToken, true);
          }
        }
      } else if (action === 'content_status' && ['ad_listings', 'ads', 'market_products', 'social_posts', 'posts', 'reels'].includes(colName)) {
        await writeDocSmart(`${colName}/${id}`, { status: status || 'active', updatedAt: ts }, fbToken, true);
      } else if (action === 'content_delete' && ['ad_listings', 'ads', 'market_products', 'social_posts', 'posts', 'reels'].includes(colName)) {
        const db = getServerDb();
        await db.doc(`${colName}/${id}`).delete();
      } else if (action === 'pitch_feedback') {
        await writeDocSmart(
          `innovation_ideas/${id}`,
          { ceoFeedback: String(req.body?.feedback || '').trim().slice(0, 1000), status: status || 'reviewed', updatedAt: ts },
          fbToken,
          true
        );
      } else {
        return res.status(400).json({ success: false, error: `Unsupported hub action: ${action}` });
      }

      await addLogEntry(`HUB_${action.toUpperCase()}`, { id, status, colName }, session.email, fbToken);
      return res.json({ success: true, action, id });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Hub action failed' });
    }
  });

  app.post('/api/ceo/admin-wallet/record-withdrawal', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const currency = String(req.body?.currency || 'NGN').trim().toUpperCase();
    const amount = Number(req.body?.amount || 0);
    const note = String(req.body?.note || 'CEO Benefit Ledger Withdrawal').trim().slice(0, 200);
    if (!['NGN', 'USD', 'EUR', 'GBP'].includes(currency)) {
      return res.status(400).json({ success: false, error: 'Currency must be NGN, USD, EUR, or GBP.' });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Positive withdrawal amount required.' });
    }

    try {
      const fbToken = extractFirebaseTokenFromReq(req);
      const vaultField = getGlobalVaultFieldForCurrency(currency);
      const gSnap = await readDocSmart('adminStats/global', fbToken);
      const gData = gSnap.exists ? gSnap.data() : {};
      const curVault = Number(gData[vaultField] || 0);
      if (amount > curVault) {
        return res.status(400).json({
          success: false,
          error: `Insufficient ${currency} Benefit Vault balance (${curVault.toLocaleString()}).`,
        });
      }
      const nextVault = Number((curVault - amount).toFixed(2));
      const ts = hasAdminServiceAccount() ? getServerTimestamp() : new Date();
      const refId = `CEO_LEDGER_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;

      await writeDocSmart('adminStats/global', { [vaultField]: nextVault, lastUpdated: ts }, fbToken, true);
      await writeDocSmart(
        `transactions/${refId}`,
        {
          userId: 'ADMIN_CEO',
          userEmail: session.email,
          type: 'withdrawal',
          amount,
          currency,
          status: 'completed',
          description: note,
          processedBy: session.email,
          timestamp: ts,
        },
        fbToken,
        true
      );
      await addLogEntry('CEO_LEDGER_WITHDRAWAL', { currency, amount, nextVault, note }, session.email, fbToken);

      return res.json({ success: true, currency, amount, newVaultBalance: nextVault, reference: refId });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to record ledger withdrawal' });
    }
  });

  app.get('/api/ceo/detective/logs', async (req, res) => {
    const session = await authenticateCeoRequest(req, false);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    try {
      const db = getServerDb();
      const snap = await db.collection('admin_logs').limit(100).get();
      const logs = (snap?.docs || []).map((d: any) => ({ id: d.id, ...(d.data?.() || {}) }));
      return res.json({ success: true, logs });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load security audit logs' });
    }
  });

  app.post('/api/ceo/detective/analyze', async (req, res) => {
    const session = await authenticateCeoRequest(req, true);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized: CEO sign-in required.' });
    }
    const payload = String(req.body?.payload || '').trim().slice(0, 4000);
    if (!payload) {
      return res.status(400).json({ success: false, error: 'Enter a log, URL, query, or event string to inspect.' });
    }

    const findings = THREAT_PATTERNS.filter((p) => p.regex.test(payload)).map((p) => ({
      id: p.id,
      category: p.category,
      severity: p.severity,
      recommendation: p.recommendation,
    }));

    const threatLevel = findings.some((f) => f.severity === 'CRITICAL')
      ? 'CRITICAL'
      : findings.some((f) => f.severity === 'HIGH')
      ? 'HIGH'
      : findings.length > 0
      ? 'MEDIUM'
      : 'CLEAN';

    const fbToken = extractFirebaseTokenFromReq(req);
    await addLogEntry(
      'DETECTIVE_THREAT_SCAN',
      {
        threatLevel,
        matchCount: findings.length,
        signatures: findings.map((f) => f.id),
        sample: payload.slice(0, 120),
        severity: threatLevel === 'CLEAN' ? 'INFO' : threatLevel,
      },
      session.email,
      fbToken
    );

    return res.json({
      success: true,
      threatLevel,
      findings,
      scannedAt: new Date().toISOString(),
      summary:
        findings.length === 0
          ? 'No malicious injection, traversal, or credential exposure patterns detected.'
          : `${findings.length} suspicious threat signature(s) flagged (${threatLevel}).`,
    });
  });
}
