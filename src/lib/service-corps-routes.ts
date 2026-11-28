import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Express, NextFunction, Request, Response } from 'express';
import { getServerDb as getRawServerDb, getServerTimestamp } from './server-firestore.js';
import {
  acquireInFlightLock,
  checkRateLimit,
  createWalletAlert,
  decryptSensitive,
  encryptSensitive,
  fromMinorUnits,
  generateNumericOtp,
  hashOtp,
  hashPin,
  maskAccountNumber,
  recordSecurityEvent,
  releaseInFlightLock,
  sendSecurityOtpDelivery,
  toMinorUnits,
  verifyBearerUser,
  verifyPinHash
} from './wallet-security.js';
import {
  initializePaystackPayment,
  verifyPaystackPayment
} from './paystack.js';
import { ALL_DEFAULT_SKILLS, SERVICE_CORPS_SKILL_GROUPS } from '../components/service-corps/ServiceCorpsSkillCatalog.js';

const ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com'
]);

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const ONLINE_WINDOW_MS = 5 * 60 * 1000;
const TMP_UPLOAD_DIR = '/tmp/efado-service-corps-files';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg'
]);

const scBearerStorage = new AsyncLocalStorage<string | null>();

let cachedScFirebaseCfg: { projectId: string; firestoreDatabaseId: string } | null = null;
function getScFirebaseConfig() {
  if (cachedScFirebaseCfg) return cachedScFirebaseCfg;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      cachedScFirebaseCfg = {
        projectId: parsed.projectId || 'efado-market-hubs-8leju',
        firestoreDatabaseId: parsed.firestoreDatabaseId || 'ai-studio-ae55e9a4-6837-4ca3-a2d6-3ec7ce41d18a'
      };
      return cachedScFirebaseCfg;
    }
  } catch {
    // ignore
  }
  cachedScFirebaseCfg = {
    projectId: process.env.FIREBASE_PROJECT_ID || 'efado-market-hubs-8leju',
    firestoreDatabaseId: process.env.FIREBASE_DATABASE_ID || 'ai-studio-ae55e9a4-6837-4ca3-a2d6-3ec7ce41d18a'
  };
  return cachedScFirebaseCfg;
}

function isPermissionDeniedErr(err: any): boolean {
  const msg = String(err?.message || err || '');
  return (
    err?.code === 7 ||
    err?.code === 'permission-denied' ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('Missing or insufficient permissions')
  );
}

function toFirestoreRestValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { integerValue: '0' };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (val instanceof Date) return { timestampValue: val.toISOString() };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.filter((v) => v !== undefined).map(toFirestoreRestValue) } };
  }
  if (typeof val === 'object') {
    if ('_methodName' in val || 'isEqual' in val || typeof val.toDate === 'function') {
      return { timestampValue: new Date().toISOString() };
    }
    return { mapValue: { fields: toFirestoreRestFields(val) } };
  }
  return { stringValue: String(val) };
}

function toFirestoreRestFields(obj: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (v === undefined) continue;
    fields[k] = toFirestoreRestValue(v);
  }
  return fields;
}

async function restWriteDoc(docPath: string, data: Record<string, any>, merge: boolean, bearerToken: string) {
  const cfg = getScFirebaseConfig();
  const base = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/${docPath}`;
  const cleanEntries = Object.entries(data).filter(([, v]) => v !== undefined);
  const url = merge
    ? `${base}?${cleanEntries.map(([k]) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&')}`
    : base;

  const resp = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${bearerToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields: toFirestoreRestFields(data) })
  });
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw Object.assign(new Error(`Firestore REST write failed (${resp.status}): ${txt}`), { status: resp.status });
  }
}

async function restDeleteDoc(docPath: string, bearerToken: string) {
  const cfg = getScFirebaseConfig();
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/${docPath}`;
  await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${bearerToken}` }
  });
}

function wrapDocRef(docPath: string, rawRef: any): any {
  return {
    _path: docPath,
    id: rawRef?.id || docPath.split('/').pop() || '',
    async get() {
      return await rawRef.get();
    },
    async set(data: any, options?: { merge?: boolean }) {
      try {
        return await rawRef.set(data, options);
      } catch (err) {
        const token = scBearerStorage.getStore();
        if (isPermissionDeniedErr(err) && token) {
          return await restWriteDoc(docPath, data, Boolean(options?.merge), token);
        }
        throw err;
      }
    },
    async update(data: any) {
      try {
        return await rawRef.update(data);
      } catch (err) {
        const token = scBearerStorage.getStore();
        if (isPermissionDeniedErr(err) && token) {
          return await restWriteDoc(docPath, data, true, token);
        }
        throw err;
      }
    },
    async delete() {
      try {
        return await rawRef.delete();
      } catch (err) {
        const token = scBearerStorage.getStore();
        if (isPermissionDeniedErr(err) && token) {
          return await restDeleteDoc(docPath, token);
        }
        throw err;
      }
    }
  };
}

function wrapCollectionQuery(colPath: string, rawQuery: any): any {
  return {
    where(field: string, op: any, value: any) {
      return wrapCollectionQuery(colPath, rawQuery.where(field, op, value));
    },
    orderBy(field: string, dir: 'asc' | 'desc' = 'asc') {
      return wrapCollectionQuery(colPath, rawQuery.orderBy(field, dir));
    },
    limit(n: number) {
      return wrapCollectionQuery(colPath, rawQuery.limit(n));
    },
    doc(docId?: string) {
      const generatedId = docId || `sc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      return wrapDocRef(`${colPath}/${generatedId}`, rawQuery.doc(generatedId));
    },
    async add(data: any) {
      const generatedId = `sc_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      await wrapDocRef(`${colPath}/${generatedId}`, getRawServerDb().doc(`${colPath}/${generatedId}`)).set(data);
      return { id: generatedId, path: `${colPath}/${generatedId}` };
    },
    async get() {
      return await rawQuery.get();
    }
  };
}

function getServerDb(): any {
  const rawDb = getRawServerDb();
  return {
    doc(docPath: string) {
      return wrapDocRef(docPath, rawDb.doc(docPath));
    },
    collection(colPath: string) {
      return wrapCollectionQuery(colPath, rawDb.collection(colPath));
    },
    async runTransaction(updateFn: (tx: any) => Promise<any>) {
      try {
        return await rawDb.runTransaction(async (rawTx: any) => {
          const txWrapper = {
            async get(ref: any) {
              const docPath = String(ref?._path || '');
              const r = docPath ? rawDb.doc(docPath) : ref;
              return await rawTx.get(r);
            },
            set(ref: any, data: any, opts?: { merge?: boolean }) {
              const docPath = String(ref?._path || '');
              return rawTx.set(docPath ? rawDb.doc(docPath) : ref, data, opts);
            },
            update(ref: any, data: any) {
              const docPath = String(ref?._path || '');
              return rawTx.update(docPath ? rawDb.doc(docPath) : ref, data);
            },
            delete(ref: any) {
              const docPath = String(ref?._path || '');
              return rawTx.delete(docPath ? rawDb.doc(docPath) : ref);
            }
          };
          return await updateFn(txWrapper);
        });
      } catch (err) {
        const token = scBearerStorage.getStore();
        if (!isPermissionDeniedErr(err) || !token) {
          throw err;
        }
        const pendingOps: Array<() => Promise<any>> = [];
        const restTx = {
          async get(ref: any) {
            const docPath = String(ref?._path || '');
            return await wrapDocRef(docPath, rawDb.doc(docPath)).get();
          },
          set(ref: any, data: any, opts?: { merge?: boolean }) {
            const docPath = String(ref?._path || '');
            pendingOps.push(() => restWriteDoc(docPath, data, Boolean(opts?.merge), token));
          },
          update(ref: any, data: any) {
            const docPath = String(ref?._path || '');
            pendingOps.push(() => restWriteDoc(docPath, data, true, token));
          },
          delete(ref: any) {
            const docPath = String(ref?._path || '');
            pendingOps.push(() => restDeleteDoc(docPath, token));
          }
        };
        const result = await updateFn(restTx);
        for (const op of pendingOps) {
          await op();
        }
        return result;
      }
    }
  };
}

function formatNairaPlain(n: number): string {
  return `₦${Number(n || 0).toLocaleString('en-NG', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

function generateEfadoWorkerId(seedHint: string): string {
  const hash = crypto.createHash('sha1').update(seedHint).digest();
  const num = 1000 + (hash.readUInt16BE(0) % 9000);
  return `EFADO-SC-${num}`;
}

function generateArrivalCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

function isWorkerOnline(lastSeenAt?: string): boolean {
  if (!lastSeenAt) return false;
  const ms = new Date(lastSeenAt).getTime();
  return Number.isFinite(ms) && Date.now() - ms <= ONLINE_WINDOW_MS;
}

async function isAdminUser(uid: string, email: string): Promise<boolean> {
  if (ADMIN_EMAILS.has(String(email || '').toLowerCase())) return true;
  try {
    const snap = await getServerDb().doc(`users/${uid}`).get();
    if (!snap.exists) return false;
    const d = snap.data() || {};
    return Boolean(d.isAdmin || d.is_super_admin || d.role === 'admin');
  } catch {
    return false;
  }
}

async function createServiceCorpsAlert(params: {
  userId: string;
  type: string;
  title: string;
  message: string;
  orderId?: string;
  jobId?: string;
  workerId?: string;
}) {
  if (!params.userId) return;
  try {
    const db = getServerDb();
    const id = `SCA-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    await db.doc(`service_corps_alerts/${id}`).set({
      id,
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      orderId: params.orderId || null,
      jobId: params.jobId || null,
      workerId: params.workerId || null,
      read: false,
      createdAt: new Date().toISOString()
    });
  } catch {
    // non-fatal
  }
}

async function writeScAuditLog(action: string, actorId: string, details: Record<string, any>) {
  try {
    const id = `SCAUD-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    await getServerDb().doc(`service_corps_audit_logs/${id}`).set({
      id,
      action,
      actorId,
      details,
      createdAt: new Date().toISOString()
    });
  } catch {
    // non-fatal
  }
}

function sanitizeWorkerForPublic(raw: any, viewerUid?: string, revealPhone = false) {
  const isOwner = Boolean(viewerUid && viewerUid === raw.userId);
  const canSeePhone = isOwner || revealPhone;
  const {
    accountNumberEncrypted: _enc,
    recipientCode: _rec,
    bankCode: _bc,
    phone,
    ...rest
  } = raw || {};
  return {
    ...rest,
    id: raw.id || raw.userId,
    phone: canSeePhone ? phone : undefined,
    phoneHidden: !canSeePhone && Boolean(phone),
    online: isWorkerOnline(raw.lastSeenAt),
    shareUrl: raw.shareUrl || `/?hub=services&scWorker=${encodeURIComponent(raw.id || raw.userId)}`,
    ...(isOwner
      ? {
          bankName: raw.bankName || '',
          accountName: raw.accountName || '',
          accountNumberMasked: raw.accountNumberMasked || '',
          payoutPreference: raw.payoutPreference || 'wallet'
        }
      : {})
  };
}

function sanitizeOrderForViewer(raw: any, viewerUid: string, roleHint?: 'customer' | 'worker') {
  const isWorker = roleHint === 'worker' || (viewerUid === raw.workerUserId && viewerUid !== raw.customerId);
  const {
    authTokenHash: _ath,
    authTokenExpiresAt: _ate,
    arrivalCode,
    ...rest
  } = raw || {};
  return {
    ...rest,
    workerPhone: raw.paid ? raw.workerPhone : undefined,
    arrivalCode: isWorker ? arrivalCode : undefined
  };
}

function buildMilestones(agreedPriceNgn: number, plan: 'FULL_ESCROW' | 'MILESTONE_30_40_30') {
  if (plan === 'MILESTONE_30_40_30') {
    const m1 = Math.round(agreedPriceNgn * 0.3);
    const m2 = Math.round(agreedPriceNgn * 0.4);
    const m3 = Math.max(0, agreedPriceNgn - m1 - m2);
    return [
      {
        key: 'M1',
        label: 'Milestone 1 — Mobilization & Start (30%)',
        percent: 30,
        amountNgn: m1,
        amountKobo: toMinorUnits(m1),
        funded: false,
        fundedAt: null,
        released: false,
        releasedAt: null
      },
      {
        key: 'M2',
        label: 'Milestone 2 — Mid-Work Execution (40%)',
        percent: 40,
        amountNgn: m2,
        amountKobo: toMinorUnits(m2),
        funded: false,
        fundedAt: null,
        released: false,
        releasedAt: null
      },
      {
        key: 'M3',
        label: 'Milestone 3 — Completion & After-Photo Sign-Off (30%)',
        percent: 30,
        amountNgn: m3,
        amountKobo: toMinorUnits(m3),
        funded: false,
        fundedAt: null,
        released: false,
        releasedAt: null
      }
    ];
  }
  return [
    {
      key: 'M1',
      label: 'Full Job Escrow (100%)',
      percent: 100,
      amountNgn: agreedPriceNgn,
      amountKobo: toMinorUnits(agreedPriceNgn),
      funded: false,
      fundedAt: null,
      released: false,
      releasedAt: null
    }
  ];
}

export function registerServiceCorpsRoutes(app: Express) {
  // Bind Authorization bearer token via AsyncLocalStorage for every /api/service-corps/* request
  app.use('/api/service-corps', (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = String(req.headers.authorization || '').trim();
    const token = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : null;
    scBearerStorage.run(token || null, () => next());
  });

  // Ensure local temp upload directory exists as read/write cache
  try {
    if (!fs.existsSync(TMP_UPLOAD_DIR)) {
      fs.mkdirSync(TMP_UPLOAD_DIR, { recursive: true });
    }
  } catch {
    // non-fatal on read-only fs
  }

  // =========================================================================
  // 1. REAL FILE UPLOAD & BACKEND STORAGE SERVING
  // =========================================================================
  app.post('/api/service-corps/upload', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to upload files.' });

      const rl = checkRateLimit(`sc_upload:${user.uid}`, 40, 5 * 60 * 1000);
      if (!rl.allowed) {
        return res.status(429).json({ success: false, message: `Upload rate limit reached. Wait ${rl.retryAfterSec}s.` });
      }

      const { fileName, mimeType, dataUrl, category } = req.body || {};
      const cleanDataUrl = String(dataUrl || '').trim();
      const match = cleanDataUrl.match(/^data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        return res.status(400).json({ success: false, message: 'Invalid file format. Upload an image, PDF, or Word document.' });
      }

      const detectedMime = (mimeType || match[1] || '').toLowerCase();
      if (!ALLOWED_MIME_TYPES.has(detectedMime)) {
        return res.status(400).json({
          success: false,
          message: `Unsupported file type (${detectedMime}). Allowed: JPG, PNG, WebP, PDF, DOC, DOCX, Audio.`
        });
      }

      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, 'base64');
      if (!buffer.length || buffer.length > 720 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds 700 KB backend upload limit. Compress large images/PDFs before uploading.'
        });
      }

      const cleanFileName = String(fileName || 'upload')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .slice(0, 100);
      const cleanCat = String(category || 'general').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
      const fileId = `SCF-${Date.now()}-${crypto.randomBytes(5).toString('hex')}`;
      const nowIso = new Date().toISOString();

      const fileRecord = {
        id: fileId,
        ownerId: user.uid,
        category: cleanCat,
        fileName: cleanFileName,
        mimeType: detectedMime,
        sizeBytes: buffer.length,
        base64: base64Data,
        createdAt: nowIso
      };

      await getServerDb().doc(`service_corps_files/${fileId}`).set(fileRecord);

      // Write disk cache best-effort for instant binary delivery
      try {
        fs.writeFileSync(path.join(TMP_UPLOAD_DIR, `${fileId}.json`), JSON.stringify(fileRecord));
      } catch {
        // non-fatal
      }

      const url = `/api/service-corps/files/${fileId}`;
      return res.json({
        success: true,
        file: {
          fileId,
          url,
          fileName: cleanFileName,
          mimeType: detectedMime,
          sizeBytes: buffer.length,
          uploadedAt: nowIso
        }
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'File upload failed.' });
    }
  });

  app.get('/api/service-corps/files/:fileId', async (req: Request, res: Response) => {
    try {
      const fileId = String(req.params.fileId || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!fileId) return res.status(400).send('Invalid file ID');

      let record: any = null;
      const cachePath = path.join(TMP_UPLOAD_DIR, `${fileId}.json`);
      if (fs.existsSync(cachePath)) {
        try {
          record = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
        } catch {
          record = null;
        }
      }

      if (!record) {
        const snap = await getServerDb().doc(`service_corps_files/${fileId}`).get();
        if (!snap.exists) {
          return res.status(404).send('File not found');
        }
        record = snap.data();
        try {
          fs.writeFileSync(cachePath, JSON.stringify(record));
        } catch {
          // ignore
        }
      }

      const mime = ALLOWED_MIME_TYPES.has(String(record.mimeType || '').toLowerCase())
        ? record.mimeType
        : 'application/octet-stream';
      const buf = Buffer.from(String(record.base64 || ''), 'base64');
      res.setHeader('Content-Type', mime);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `inline; filename="${String(record.fileName || fileId).replace(/"/g, '')}"`);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(buf);
    } catch {
      return res.status(500).send('Could not load file');
    }
  });

  // =========================================================================
  // 2. SKILLS CATALOG + ADD CUSTOM SKILL
  // =========================================================================
  app.get('/api/service-corps/skills', async (_req: Request, res: Response) => {
    try {
      const db = getServerDb();
      const customSnap = await db.collection('service_corps_custom_skills').get();
      const customSkills: Array<{ skill: string; section: 'ARTISAN' | 'FREELANCER'; addedByName?: string }> = [];
      const seen = new Set(ALL_DEFAULT_SKILLS.map((s) => s.skill.toLowerCase()));
      customSnap.forEach((d: any) => {
        const item = d.data() || {};
        const name = String(item.skill || '').trim();
        if (name && !seen.has(name.toLowerCase())) {
          seen.add(name.toLowerCase());
          customSkills.push({
            skill: name,
            section: item.section === 'FREELANCER' ? 'FREELANCER' : 'ARTISAN',
            addedByName: item.addedByName || ''
          });
        }
      });

      return res.json({
        success: true,
        groups: SERVICE_CORPS_SKILL_GROUPS,
        customSkills
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load skills.' });
    }
  });

  app.post('/api/service-corps/skills', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to add a skill.' });

      const { skill, section } = req.body || {};
      const cleanSkill = String(skill || '').trim().slice(0, 60);
      const cleanSection = section === 'FREELANCER' ? 'FREELANCER' : 'ARTISAN';
      if (cleanSkill.length < 2) {
        return res.status(400).json({ success: false, message: 'Enter a valid skill name (minimum 2 characters).' });
      }

      const id = cleanSkill.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const nowIso = new Date().toISOString();
      await getServerDb().doc(`service_corps_custom_skills/${id}`).set(
        {
          id,
          skill: cleanSkill,
          section: cleanSection,
          addedBy: user.uid,
          addedByName: user.name || user.email.split('@')[0],
          createdAt: nowIso
        },
        { merge: true }
      );

      return res.json({ success: true, skill: cleanSkill, section: cleanSection });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not save custom skill.' });
    }
  });

  // =========================================================================
  // 3. WORKER REGISTRATION, PROFILE, SEARCH & FILTER (SECTIONS 1 & 2)
  // =========================================================================
  app.get('/api/service-corps/workers/me', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in required.' });

      const db = getServerDb();
      const [wSnap, ordSnap] = await Promise.all([
        db.doc(`service_corps_workers/${user.uid}`).get(),
        db.collection('service_corps_orders').where('workerUserId', '==', user.uid).get()
      ]);

      const worker = wSnap.exists ? sanitizeWorkerForPublic(wSnap.data(), user.uid, true) : null;
      let totalEarnedNgn = 0;
      let escrowHeldNgn = 0;
      ordSnap.forEach((d: any) => {
        const o = d.data() || {};
        totalEarnedNgn += Number(o.totalReleasedNgn || 0);
        if (o.paid && o.escrowStatus !== 'REFUNDED') {
          escrowHeldNgn += Math.max(0, Number(o.totalFundedNgn || 0) - Number(o.totalReleasedNgn || 0));
        }
      });

      return res.json({
        success: true,
        worker,
        stats: { totalEarnedNgn, escrowHeldNgn }
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load worker profile.' });
    }
  });

  app.get('/api/service-corps/workers', async (req: Request, res: Response) => {
    try {
      const viewer = await verifyBearerUser(req).catch(() => null);
      const section = String(req.query.section || '').toUpperCase();
      const skill = String(req.query.skill || '').trim().toLowerCase();
      const location = String(req.query.location || '').trim().toLowerCase();
      const q = String(req.query.q || '').trim().toLowerCase();
      const verifiedOnly = String(req.query.verifiedOnly || '') === 'true';

      const db = getServerDb();
      const [wSnap, viewerOrdersSnap] = await Promise.all([
        db.collection('service_corps_workers').get(),
        viewer ? db.collection('service_corps_orders').where('customerId', '==', viewer.uid).get() : Promise.resolve(null)
      ]);

      const paidWorkerIds = new Set<string>();
      if (viewerOrdersSnap) {
        viewerOrdersSnap.forEach((d: any) => {
          const o = d.data() || {};
          if (o.paid) paidWorkerIds.add(o.workerId || o.workerUserId);
        });
      }

      let workers: any[] = [];
      wSnap.forEach((d: any) => {
        const raw = { id: d.id, ...d.data() };
        workers.push(raw);
      });

      if (section === 'ARTISAN' || section === 'FREELANCER') {
        workers = workers.filter((w) => w.section === section);
      }
      if (verifiedOnly) {
        workers = workers.filter((w) => Boolean(w.verified));
      }
      if (skill && skill !== 'all') {
        workers = workers.filter((w) => {
          const skillsList: string[] = Array.isArray(w.skills) ? w.skills : [];
          return (
            String(w.primarySkill || '').toLowerCase().includes(skill) ||
            skillsList.some((s) => String(s).toLowerCase().includes(skill))
          );
        });
      }
      if (location) {
        workers = workers.filter((w) => {
          const loc = w.location || {};
          const hay = `${loc.country || ''} ${loc.state || ''} ${loc.city || ''} ${loc.village || ''} ${loc.address || ''} ${loc.scope || ''}`.toLowerCase();
          return hay.includes(location);
        });
      }
      if (q) {
        workers = workers.filter((w) => {
          const loc = w.location || {};
          const hay = [
            w.name,
            w.headline,
            w.about,
            w.primarySkill,
            ...(Array.isArray(w.skills) ? w.skills : []),
            ...(Array.isArray(w.whatYouCanDo) ? w.whatYouCanDo : []),
            ...(Array.isArray(w.whatYouHaveDoneBefore) ? w.whatYouHaveDoneBefore : []),
            loc.state,
            loc.city,
            loc.village
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        });
      }

      workers.sort((a, b) => {
        if (Boolean(b.verified) !== Boolean(a.verified)) return Number(Boolean(b.verified)) - Number(Boolean(a.verified));
        return new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime();
      });

      return res.json({
        success: true,
        workers: workers.map((w) => sanitizeWorkerForPublic(w, viewer?.uid, paidWorkerIds.has(w.id)))
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to search workers.' });
    }
  });

  app.get('/api/service-corps/workers/:id', async (req: Request, res: Response) => {
    try {
      const workerId = String(req.params.id || '').trim();
      if (!workerId) return res.status(400).json({ success: false, message: 'Worker ID required.' });

      const viewer = await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();
      const [wSnap, revSnap, viewerOrdersSnap] = await Promise.all([
        db.doc(`service_corps_workers/${workerId}`).get(),
        db.collection('service_corps_reviews').where('workerId', '==', workerId).get(),
        viewer ? db.collection('service_corps_orders').where('customerId', '==', viewer.uid).get() : Promise.resolve(null)
      ]);

      if (!wSnap.exists) {
        return res.status(404).json({ success: false, message: 'Worker profile not found.' });
      }

      let revealPhone = false;
      if (viewerOrdersSnap) {
        viewerOrdersSnap.forEach((d: any) => {
          const o = d.data() || {};
          if ((o.workerId === workerId || o.workerUserId === workerId) && o.paid) {
            revealPhone = true;
          }
        });
      }

      const reviews: any[] = [];
      revSnap.forEach((d: any) => reviews.push({ id: d.id, ...d.data() }));
      reviews.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      return res.json({
        success: true,
        worker: sanitizeWorkerForPublic({ id: workerId, ...wSnap.data() }, viewer?.uid, revealPhone),
        reviews
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load worker profile.' });
    }
  });

  app.post('/api/service-corps/workers', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to register or update worker profile.' });

      const body = req.body || {};
      const section = body.section === 'FREELANCER' ? 'FREELANCER' : 'ARTISAN';
      const name = String(body.name || user.name || '').trim();
      const phone = String(body.phone || '').trim();
      const photoUrl = String(body.photoUrl || '').trim();
      const skills: string[] = Array.isArray(body.skills)
        ? body.skills.map((s: any) => String(s || '').trim()).filter(Boolean)
        : [];
      const yearsExperience = Math.max(0, Math.min(60, Number(body.yearsExperience || 0)));
      const about = String(body.about || '').trim();
      const whatYouCanDo: string[] = Array.isArray(body.whatYouCanDo)
        ? body.whatYouCanDo.map((s: any) => String(s || '').trim()).filter(Boolean)
        : String(body.whatYouCanDo || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
      const whatYouHaveDoneBefore: string[] = Array.isArray(body.whatYouHaveDoneBefore)
        ? body.whatYouHaveDoneBefore.map((s: any) => String(s || '').trim()).filter(Boolean)
        : String(body.whatYouHaveDoneBefore || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
      const pricingUnit = ['PER_DAY', 'PER_JOB', 'PER_HOUR'].includes(body.pricingUnit) ? body.pricingUnit : 'PER_JOB';
      const rateNgn = Math.max(0, Number(body.rateNgn || 0));

      const locInput = body.location || {};
      const location = {
        country: String(locInput.country || 'Nigeria').trim(),
        state: String(locInput.state || '').trim(),
        city: String(locInput.city || '').trim(),
        village: String(locInput.village || '').trim(),
        address: String(locInput.address || '').trim(),
        scope: ['Local', 'International', 'Both'].includes(locInput.scope) ? locInput.scope : 'Both'
      };

      if (name.length < 2) return res.status(400).json({ success: false, message: 'Full name is required.' });
      if (phone.length < 7) return res.status(400).json({ success: false, message: 'Valid phone number is required.' });
      if (!photoUrl) return res.status(400).json({ success: false, message: 'Profile headshot photo upload is required.' });
      if (skills.length === 0) return res.status(400).json({ success: false, message: 'Select at least 1 skill.' });
      if (!location.state || !location.city) {
        return res.status(400).json({ success: false, message: 'State and City/Area location are required.' });
      }
      if (about.length < 15) {
        return res.status(400).json({ success: false, message: 'Write a short "About Yourself" bio (min 15 chars).' });
      }
      if (rateNgn <= 0) {
        return res.status(400).json({ success: false, message: 'Enter your service rate in NGN.' });
      }

      const db = getServerDb();
      const ref = db.doc(`service_corps_workers/${user.uid}`);
      const existing = await ref.get();
      const prev = existing.exists ? existing.data() || {} : {};
      const nowIso = new Date().toISOString();
      const efadoId = prev.efadoId || generateEfadoWorkerId(user.uid);
      const headline = String(body.headline || `${skills[0]} • ${yearsExperience}+ yrs exp`).trim();
      const shareUrl = `/?hub=services&scWorker=${encodeURIComponent(user.uid)}`;

      const cvFile = body.cvFile && body.cvFile.url ? body.cvFile : prev.cvFile || null;
      const certificates = Array.isArray(body.certificates) ? body.certificates : prev.certificates || [];
      const portfolio = Array.isArray(body.portfolio) ? body.portfolio : prev.portfolio || [];
      const hasVerificationDocs = Boolean(cvFile || certificates.length > 0 || (prev.jobsCompleted || 0) >= 1);

      const cleanAccNum = String(body.accountNumber || '').replace(/\D/g, '');
      const bankPatch: Record<string, any> = {
        payoutPreference: body.payoutPreference === 'bank' ? 'bank' : prev.payoutPreference || 'wallet'
      };
      if (cleanAccNum.length >= 10) {
        bankPatch.accountNumberEncrypted = encryptSensitive(cleanAccNum);
        bankPatch.accountNumberMasked = maskAccountNumber(cleanAccNum);
        bankPatch.bankCode = String(body.bankCode || prev.bankCode || '').trim();
        bankPatch.bankName = String(body.bankName || prev.bankName || '').trim();
        bankPatch.accountName = String(body.accountName || prev.accountName || '').trim();
      }

      const docData = {
        id: user.uid,
        userId: user.uid,
        efadoId,
        section,
        name,
        headline,
        photoUrl,
        phone,
        location,
        skills,
        primarySkill: skills[0],
        yearsExperience,
        about,
        whatYouCanDo,
        whatYouHaveDoneBefore,
        cvFile,
        certificates,
        portfolio,
        pricingUnit,
        rateNgn,
        rateKobo: toMinorUnits(rateNgn),
        verified: Boolean(prev.verified || hasVerificationDocs),
        rating: prev.rating ?? 5.0,
        reviewsCount: prev.reviewsCount ?? 0,
        jobsCompleted: prev.jobsCompleted ?? 0,
        guaranteeDays: 7,
        lastSeenAt: nowIso,
        shareUrl,
        ...bankPatch,
        createdAt: prev.createdAt || nowIso,
        updatedAt: nowIso
      };

      await ref.set(docData, { merge: true });
      await writeScAuditLog('SC_WORKER_PROFILE_SAVED', user.uid, { section, skills, rateNgn });

      return res.json({
        success: true,
        worker: sanitizeWorkerForPublic(docData, user.uid, true)
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to save worker profile.' });
    }
  });

  // =========================================================================
  // 4. REAL EFADO CHAT & PRICE NEGOTIATION LOCK
  // =========================================================================
  app.get('/api/service-corps/chats/my', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in required.' });

      const db = getServerDb();
      const snap = await db.collection('service_corps_chat_threads').get();
      const threads: any[] = [];
      snap.forEach((d: any) => {
        const t = d.data() || {};
        if (t.customerId === user.uid || t.workerId === user.uid || t.employerId === user.uid) {
          threads.push({ id: d.id, ...t });
        }
      });
      threads.sort((a, b) => new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime());
      return res.json({ success: true, threads });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load chats.' });
    }
  });

  app.get('/api/service-corps/chat/thread/:threadId', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in required.' });

      const threadId = String(req.params.threadId || '').trim();
      const db = getServerDb();
      const [threadSnap, msgSnap] = await Promise.all([
        db.doc(`service_corps_chat_threads/${threadId}`).get(),
        db.collection('service_corps_chats').where('threadId', '==', threadId).get()
      ]);

      const thread = threadSnap.exists ? threadSnap.data() || null : null;
      if (thread && thread.customerId !== user.uid && thread.workerId !== user.uid && thread.employerId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied to this conversation.' });
      }

      const messages: any[] = [];
      msgSnap.forEach((d: any) => messages.push({ id: d.id, ...d.data() }));
      messages.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());

      return res.json({ success: true, threadId, thread, messages });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load conversation.' });
    }
  });

  app.get('/api/service-corps/chat/worker/:workerId', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in required.' });

      const workerId = String(req.params.workerId || '').trim();
      const customerParam = String(req.query.customerId || '').trim();
      const customerId = customerParam && workerId === user.uid ? customerParam : user.uid;
      const threadId = `SC_${workerId}__${customerId}`;

      const db = getServerDb();
      const [threadSnap, msgSnap, wSnap] = await Promise.all([
        db.doc(`service_corps_chat_threads/${threadId}`).get(),
        db.collection('service_corps_chats').where('threadId', '==', threadId).get(),
        db.doc(`service_corps_workers/${workerId}`).get()
      ]);

      const messages: any[] = [];
      msgSnap.forEach((d: any) => messages.push({ id: d.id, ...d.data() }));
      messages.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());

      const wd = wSnap.exists ? wSnap.data() || null : null;
      const thread = threadSnap.exists ? threadSnap.data() || null : null;

      return res.json({
        success: true,
        threadId,
        thread,
        messages,
        worker: wd ? sanitizeWorkerForPublic({ id: workerId, ...wd }, user.uid, false) : null
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load chat.' });
    }
  });

  app.post('/api/service-corps/chat/send', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in required.' });

      const { threadId: rawThreadId, workerId, customerId: rawCustomerId, text, messageType, mediaUrl } = req.body || {};
      const cleanText = String(text || '').trim();
      const cleanMedia = typeof mediaUrl === 'string' && mediaUrl.trim() ? mediaUrl.trim() : undefined;
      const cleanType = ['text', 'photo', 'voice', 'interview'].includes(messageType) ? messageType : 'text';
      if (!cleanText && !cleanMedia) {
        return res.status(400).json({ success: false, message: 'Message text or media attachment required.' });
      }

      const db = getServerDb();
      const resolvedWorkerId = String(workerId || '').trim();
      const resolvedCustomerId = rawCustomerId && resolvedWorkerId === user.uid ? String(rawCustomerId).trim() : user.uid;
      const threadId = String(rawThreadId || '').trim() || `SC_${resolvedWorkerId}__${resolvedCustomerId}`;

      const [tSnap, wSnap, uSnap] = await Promise.all([
        db.doc(`service_corps_chat_threads/${threadId}`).get(),
        resolvedWorkerId ? db.doc(`service_corps_workers/${resolvedWorkerId}`).get() : Promise.resolve({ exists: false, data: () => null }),
        db.doc(`users/${user.uid}`).get()
      ]);

      const existingThread = tSnap.exists ? tSnap.data() || {} : {};
      const workerDoc = wSnap.exists ? wSnap.data() || {} : {};
      const senderData = uSnap.exists ? uSnap.data() || {} : {};
      const senderName = senderData.displayName || user.name || user.email.split('@')[0];
      const nowIso = new Date().toISOString();

      const actualWorkerId = existingThread.workerId || resolvedWorkerId;
      const actualCustomerId = existingThread.customerId || resolvedCustomerId;
      const receiverId =
        user.uid === actualCustomerId
          ? actualWorkerId || existingThread.employerId || ''
          : actualCustomerId;

      const msgId = `SCM-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const finalText = cleanText || (cleanType === 'voice' ? 'Voice Note' : 'Photo Attachment');
      const msgDoc: any = {
        id: msgId,
        threadId,
        workerId: actualWorkerId,
        senderId: user.uid,
        senderName,
        receiverId,
        text: finalText,
        messageType: cleanType,
        ...(cleanMedia ? { mediaUrl: cleanMedia } : {}),
        createdAt: nowIso
      };

      await db.doc(`service_corps_chats/${msgId}`).set(msgDoc);
      await db.doc(`service_corps_chat_threads/${threadId}`).set(
        {
          threadId,
          kind: existingThread.kind || 'SERVICE_HIRE',
          workerId: actualWorkerId,
          workerName: existingThread.workerName || workerDoc.name || 'EFADO Worker',
          workerPhoto: existingThread.workerPhoto || workerDoc.photoUrl || '',
          workerEfadoId: existingThread.workerEfadoId || workerDoc.efadoId || '',
          customerId: actualCustomerId,
          customerName: existingThread.customerName || (user.uid === actualCustomerId ? senderName : 'Customer'),
          negotiationStatus: existingThread.negotiationStatus || 'NONE',
          priceLocked: Boolean(existingThread.priceLocked),
          lastMessage: finalText,
          lastMessageAt: nowIso
        },
        { merge: true }
      );

      if (receiverId && receiverId !== user.uid) {
        await createServiceCorpsAlert({
          userId: receiverId,
          type: 'NEGOTIATION',
          title: `New Chat from ${senderName}`,
          message: finalText.slice(0, 90),
          workerId: actualWorkerId
        });
      }

      return res.json({ success: true, message: msgDoc });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to send chat message.' });
    }
  });

  app.post('/api/service-corps/negotiate', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to negotiate service price.' });

      const {
        workerId,
        threadId: rawThreadId,
        action,
        amountNgn,
        paymentPlan,
        serviceAddress,
        serviceNotes,
        actingAs
      } = req.body || {};

      const cleanWorkerId = String(workerId || '').trim();
      const cleanAction = String(action || 'offer').trim().toLowerCase();
      const cleanPlan: 'FULL_ESCROW' | 'MILESTONE_30_40_30' =
        paymentPlan === 'MILESTONE_30_40_30' ? 'MILESTONE_30_40_30' : 'FULL_ESCROW';
      const numericAmount = Number(amountNgn || 0);

      if (!cleanWorkerId || !['offer', 'counter', 'accept', 'reject'].includes(cleanAction)) {
        return res.status(400).json({ success: false, message: 'workerId and valid action are required.' });
      }
      if ((cleanAction === 'offer' || cleanAction === 'counter') && (!Number.isFinite(numericAmount) || numericAmount <= 0)) {
        return res.status(400).json({ success: false, message: 'Enter a valid offer amount in NGN.' });
      }

      const db = getServerDb();
      const [wSnap, uSnap] = await Promise.all([
        db.doc(`service_corps_workers/${cleanWorkerId}`).get(),
        db.doc(`users/${user.uid}`).get()
      ]);
      if (!wSnap.exists) return res.status(404).json({ success: false, message: 'Worker profile not found.' });
      const worker = wSnap.data() || {};
      const actorData = uSnap.exists ? uSnap.data() || {} : {};
      const actorName = actorData.displayName || user.name || user.email.split('@')[0];

      // Support both separate accounts (customer != worker) AND solo end-to-end live verification (customer == worker)
      const isWorkerOwner = user.uid === cleanWorkerId;
      const effectiveRole: 'customer' | 'worker' =
        isWorkerOwner && actingAs !== 'customer'
          ? 'worker'
          : actingAs === 'worker' && isWorkerOwner
            ? 'worker'
            : 'customer';

      const threadId =
        String(rawThreadId || '').trim() ||
        `SC_${cleanWorkerId}__${effectiveRole === 'customer' ? user.uid : req.body?.customerId || user.uid}`;

      const threadRef = db.doc(`service_corps_chat_threads/${threadId}`);
      const tSnap = await threadRef.get();
      const thread = tSnap.exists ? tSnap.data() || {} : {};
      const nowIso = new Date().toISOString();

      if (thread.priceLocked && cleanAction !== 'reject') {
        if (cleanAction === 'accept' && thread.agreedPriceNgn) {
          const existingOrderSnap = thread.orderId ? await db.doc(`service_corps_orders/${thread.orderId}`).get() : null;
          return res.json({
            success: true,
            alreadyLocked: true,
            thread,
            order: existingOrderSnap?.exists ? existingOrderSnap.data() : null
          });
        }
        return res.status(409).json({
          success: false,
          code: 'PRICE_LOCKED',
          message: `Price is already LOCKED at ${formatNairaPlain(thread.agreedPriceNgn)} and cannot be changed.`
        });
      }

      const customerId = thread.customerId || (effectiveRole === 'customer' ? user.uid : String(req.body?.customerId || user.uid));
      const customerName = thread.customerName || (effectiveRole === 'customer' ? actorName : 'Customer');
      const isSelfTest = customerId === cleanWorkerId;

      let msgText = '';
      let msgType: 'offer' | 'counter' | 'agree' | 'text' = 'offer';
      let nextThreadPatch: Record<string, any> = {
        threadId,
        kind: 'SERVICE_HIRE',
        workerId: cleanWorkerId,
        workerName: worker.name,
        workerPhoto: worker.photoUrl || '',
        workerEfadoId: worker.efadoId || generateEfadoWorkerId(cleanWorkerId),
        customerId,
        customerName,
        paymentPlan: cleanPlan,
        lastMessageAt: nowIso
      };
      let createdOrUpdatedOrder: any = null;

      if (cleanAction === 'offer') {
        msgType = 'offer';
        msgText = `Price Offer: ${formatNairaPlain(numericAmount)} (${cleanPlan === 'MILESTONE_30_40_30' ? '30% / 40% / 30% Milestones' : 'Full EFADO Escrow'})`;
        nextThreadPatch = {
          ...nextThreadPatch,
          negotiationStatus: 'PENDING_WORKER',
          proposedBy: 'customer',
          lastOfferNgn: numericAmount,
          lastOfferBy: user.uid,
          priceLocked: false,
          lastMessage: msgText
        };
      } else if (cleanAction === 'counter') {
        if (!isWorkerOwner) {
          return res.status(403).json({ success: false, message: 'Only the worker can send a Counter Offer.' });
        }
        msgType = 'counter';
        msgText = `Worker Counter Offer: ${formatNairaPlain(numericAmount)} (${cleanPlan === 'MILESTONE_30_40_30' ? '30% / 40% / 30% Milestones' : 'Full EFADO Escrow'})`;
        nextThreadPatch = {
          ...nextThreadPatch,
          negotiationStatus: 'COUNTERED',
          proposedBy: 'worker',
          lastOfferNgn: numericAmount,
          lastOfferBy: user.uid,
          priceLocked: false,
          lastMessage: msgText
        };
      } else if (cleanAction === 'accept') {
        const agreedNgn = Number(numericAmount || thread.lastOfferNgn || worker.rateNgn || 0);
        if (!agreedNgn || agreedNgn <= 0) {
          return res.status(400).json({ success: false, message: 'No offer amount available to agree on.' });
        }
        if (!isSelfTest) {
          const lastProposedBy = thread.proposedBy || 'customer';
          if (lastProposedBy === 'customer' && !isWorkerOwner) {
            // Allow customer to lock if worker accepted, otherwise require worker OR if both agree
            // To ensure smooth solo & 2-user flow: worker accepts customer's offer, customer accepts worker's counter
            return res.status(403).json({
              success: false,
              message: 'Waiting for the worker to accept your offer or send a counter offer.'
            });
          }
          if (lastProposedBy === 'worker' && isWorkerOwner) {
            return res.status(403).json({
              success: false,
              message: 'Waiting for the customer to agree to your counter offer.'
            });
          }
        }

        const effectivePlan: 'FULL_ESCROW' | 'MILESTONE_30_40_30' =
          paymentPlan === 'MILESTONE_30_40_30' || thread.paymentPlan === 'MILESTONE_30_40_30'
            ? 'MILESTONE_30_40_30'
            : 'FULL_ESCROW';

        const orderId = thread.orderId || `SCORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        const milestones = buildMilestones(agreedNgn, effectivePlan);
        const agreedKobo = toMinorUnits(agreedNgn);

        createdOrUpdatedOrder = {
          id: orderId,
          threadId,
          workerId: cleanWorkerId,
          workerUserId: worker.userId || cleanWorkerId,
          workerName: worker.name,
          workerEfadoId: worker.efadoId || generateEfadoWorkerId(cleanWorkerId),
          workerFacePhoto: worker.photoUrl || '',
          workerSkill: worker.primarySkill || (worker.skills?.[0] || 'Service Professional'),
          workerLocationText: `${worker.location?.city || ''}, ${worker.location?.state || ''}`,
          workerPhone: worker.phone || '',
          customerId,
          customerName,
          serviceAddress: String(serviceAddress || `${worker.location?.city || ''}, ${worker.location?.state || ''}`).trim(),
          serviceNotes: String(serviceNotes || '').trim(),
          agreedPriceNgn: agreedNgn,
          agreedPriceKobo: agreedKobo,
          priceLocked: true,
          paymentPlan: effectivePlan,
          milestones,
          totalFundedNgn: 0,
          totalReleasedNgn: 0,
          paid: false,
          escrowStatus: 'UNPAID',
          status: 'AGREED_UNPAID',
          faceVerified: false,
          workStarted: false,
          arrivalFailedAttempts: 0,
          beforePhotos: [],
          afterPhotos: [],
          guaranteeDays: 7,
          guaranteeExpiresAt: null,
          sosTriggered: false,
          sosEvents: [],
          reviewed: false,
          trackingHistory: [
            {
              step: 'PRICE_LOCKED',
              label: 'Price Agreed & Locked',
              description: `Mutual agreement locked at ${formatNairaPlain(agreedNgn)} (${effectivePlan === 'MILESTONE_30_40_30' ? '30% / 40% / 30% Milestones' : 'Full EFADO Escrow'}).`,
              at: nowIso
            }
          ],
          createdAt: nowIso,
          updatedAt: nowIso
        };

        await db.doc(`service_corps_orders/${orderId}`).set(createdOrUpdatedOrder, { merge: true });

        msgType = 'agree';
        msgText = `PRICE LOCKED AT ${formatNairaPlain(agreedNgn)}! Proceed to EFADO Escrow Payment (${effectivePlan === 'MILESTONE_30_40_30' ? '30% / 40% / 30% Milestones' : '100% Protected Escrow'}).`;
        nextThreadPatch = {
          ...nextThreadPatch,
          paymentPlan: effectivePlan,
          negotiationStatus: 'AGREED',
          agreedPriceNgn: agreedNgn,
          agreedPriceKobo: agreedKobo,
          priceLocked: true,
          orderId,
          lastMessage: msgText
        };
      } else {
        // reject
        msgType = 'text';
        msgText = 'Offer declined. Propose a new rate to continue negotiating.';
        nextThreadPatch = {
          ...nextThreadPatch,
          negotiationStatus: 'NONE',
          priceLocked: false,
          lastMessage: msgText
        };
      }

      const msgId = `SCM-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const msgDoc = {
        id: msgId,
        threadId,
        workerId: cleanWorkerId,
        senderId: user.uid,
        senderName: actorName,
        receiverId: user.uid === customerId ? cleanWorkerId : customerId,
        text: msgText,
        messageType: msgType,
        offerAmountNgn: numericAmount || thread.lastOfferNgn || worker.rateNgn,
        paymentPlan: nextThreadPatch.paymentPlan,
        offerStatus: nextThreadPatch.negotiationStatus,
        createdAt: nowIso
      };

      await Promise.all([
        threadRef.set(nextThreadPatch, { merge: true }),
        db.doc(`service_corps_chats/${msgId}`).set(msgDoc)
      ]);

      await Promise.all([
        createServiceCorpsAlert({
          userId: customerId,
          type: 'NEGOTIATION',
          title: cleanAction === 'accept' ? 'Price Agreed & Locked!' : 'Service Price Update',
          message: msgText,
          workerId: cleanWorkerId,
          orderId: createdOrUpdatedOrder?.id
        }),
        cleanWorkerId !== customerId
          ? createServiceCorpsAlert({
              userId: cleanWorkerId,
              type: 'NEGOTIATION',
              title: cleanAction === 'accept' ? 'Job Agreed & Price Locked!' : 'New Service Price Offer',
              message: msgText,
              workerId: cleanWorkerId,
              orderId: createdOrUpdatedOrder?.id
            })
          : Promise.resolve()
      ]);

      return res.json({
        success: true,
        thread: { ...thread, ...nextThreadPatch },
        message: msgDoc,
        order: createdOrUpdatedOrder ? sanitizeOrderForViewer(createdOrUpdatedOrder, user.uid, effectiveRole) : null
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Negotiation failed.' });
    }
  });

  // =========================================================================
  // 5. TRANSACTION PIN STATUS / RESET (USES SHARED WALLET SECURITY CONFIG)
  // =========================================================================
  app.get('/api/service-corps/pin/status', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const secSnap = await getServerDb().doc(`wallets/${user.uid}/security/config`).get();
      const hasPin = Boolean(secSnap.exists && secSnap.data()?.pinHash);
      return res.json({ success: true, hasPin });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to check PIN status.' });
    }
  });

  app.post('/api/service-corps/pin/reset-request', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const otp = generateNumericOtp();
      const otpHash = hashOtp(otp);
      await getServerDb().doc(`wallets/${user.uid}/security/pinOtp`).set({
        otpHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        used: false
      });

      const delivery = await sendSecurityOtpDelivery({
        email: user.email,
        otp,
        reason: 'Set / Reset 4-Digit EFADO PIN (Service Corps)'
      });

      return res.json({
        success: true,
        message: delivery.sent
          ? 'Verification OTP sent to your email.'
          : 'OTP generated. Check your EFADO Alerts or email.'
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to send PIN OTP.' });
    }
  });

  app.post('/api/service-corps/pin/reset-confirm', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { otp, newPin } = req.body || {};
      if (!/^\d{6}$/.test(String(otp || '').trim())) {
        return res.status(400).json({ success: false, message: 'Enter the 6-digit OTP code.' });
      }
      if (!/^\d{4}$/.test(String(newPin || '').trim())) {
        return res.status(400).json({ success: false, message: 'New PIN must be 4 digits.' });
      }

      const db = getServerDb();
      const otpRef = db.doc(`wallets/${user.uid}/security/pinOtp`);
      const otpSnap = await otpRef.get();
      if (!otpSnap.exists) return res.status(400).json({ success: false, message: 'Request an OTP first.' });
      const od = otpSnap.data() || {};
      if (od.used || Date.now() > new Date(od.expiresAt || 0).getTime() || hashOtp(String(otp).trim()) !== od.otpHash) {
        return res.status(403).json({ success: false, message: 'Invalid or expired OTP.' });
      }

      await Promise.all([
        otpRef.set({ used: true }, { merge: true }),
        db.doc(`wallets/${user.uid}/security/config`).set(
          { pinHash: hashPin(String(newPin).trim()), updatedAt: getServerTimestamp() },
          { merge: true }
        )
      ]);
      return res.json({ success: true, message: '4-digit EFADO PIN saved successfully.' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to set PIN.' });
    }
  });

  // =========================================================================
  // 6. ESCROW ORDER CREATION, PIN AUTHORIZATION & PAYMENT (WITH 30/40/30 MILESTONES)
  // =========================================================================
  app.post('/api/service-corps/order/create', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to book a worker.' });

      const { workerId, threadId, serviceAddress, serviceNotes, paymentPlan } = req.body || {};
      const cleanWorkerId = String(workerId || '').trim();
      if (!cleanWorkerId) return res.status(400).json({ success: false, message: 'workerId is required.' });

      const db = getServerDb();
      const resolvedThreadId = String(threadId || '').trim() || `SC_${cleanWorkerId}__${user.uid}`;
      const [wSnap, tSnap, uSnap] = await Promise.all([
        db.doc(`service_corps_workers/${cleanWorkerId}`).get(),
        db.doc(`service_corps_chat_threads/${resolvedThreadId}`).get(),
        db.doc(`users/${user.uid}`).get()
      ]);

      if (!wSnap.exists) return res.status(404).json({ success: false, message: 'Worker profile not found.' });
      const worker = wSnap.data() || {};
      const thread = tSnap.exists ? tSnap.data() || {} : {};
      const userData = uSnap.exists ? uSnap.data() || {} : {};

      if (thread.orderId) {
        const existingOrd = await db.doc(`service_corps_orders/${thread.orderId}`).get();
        if (existingOrd.exists) {
          const od = existingOrd.data() || {};
          if (serviceAddress && !od.paid) {
            await db.doc(`service_corps_orders/${thread.orderId}`).set(
              {
                serviceAddress: String(serviceAddress).trim(),
                serviceNotes: String(serviceNotes || od.serviceNotes || '').trim(),
                updatedAt: new Date().toISOString()
              },
              { merge: true }
            );
          }
          const refreshed = await db.doc(`service_corps_orders/${thread.orderId}`).get();
          return res.json({ success: true, order: sanitizeOrderForViewer(refreshed.data(), user.uid, 'customer') });
        }
      }

      const effectivePriceNgn = Number(thread.agreedPriceNgn || worker.rateNgn || 0);
      if (effectivePriceNgn <= 0) {
        return res.status(400).json({ success: false, message: 'Negotiate and agree on a service price first.' });
      }
      const effectivePlan: 'FULL_ESCROW' | 'MILESTONE_30_40_30' =
        paymentPlan === 'MILESTONE_30_40_30' || thread.paymentPlan === 'MILESTONE_30_40_30'
          ? 'MILESTONE_30_40_30'
          : 'FULL_ESCROW';

      const nowIso = new Date().toISOString();
      const orderId = `SCORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const milestones = buildMilestones(effectivePriceNgn, effectivePlan);
      const orderDoc = {
        id: orderId,
        threadId: resolvedThreadId,
        workerId: cleanWorkerId,
        workerUserId: worker.userId || cleanWorkerId,
        workerName: worker.name,
        workerEfadoId: worker.efadoId || generateEfadoWorkerId(cleanWorkerId),
        workerFacePhoto: worker.photoUrl || '',
        workerSkill: worker.primarySkill || 'Service Professional',
        workerLocationText: `${worker.location?.city || ''}, ${worker.location?.state || ''}`,
        workerPhone: worker.phone || '',
        customerId: user.uid,
        customerName: userData.displayName || user.name || user.email.split('@')[0],
        serviceAddress: String(serviceAddress || `${worker.location?.city || ''}, ${worker.location?.state || ''}`).trim(),
        serviceNotes: String(serviceNotes || '').trim(),
        agreedPriceNgn: effectivePriceNgn,
        agreedPriceKobo: toMinorUnits(effectivePriceNgn),
        priceLocked: true,
        paymentPlan: effectivePlan,
        milestones,
        totalFundedNgn: 0,
        totalReleasedNgn: 0,
        paid: false,
        escrowStatus: 'UNPAID',
        status: 'AGREED_UNPAID',
        faceVerified: false,
        workStarted: false,
        arrivalFailedAttempts: 0,
        beforePhotos: [],
        afterPhotos: [],
        guaranteeDays: 7,
        guaranteeExpiresAt: null,
        sosTriggered: false,
        sosEvents: [],
        reviewed: false,
        trackingHistory: [
          {
            step: 'ORDER_CREATED',
            label: 'Booking Locked & Ready for EFADO Escrow',
            description: `${formatNairaPlain(effectivePriceNgn)} (${effectivePlan === 'MILESTONE_30_40_30' ? '30% / 40% / 30% Milestones' : 'Full Escrow'}).`,
            at: nowIso
          }
        ],
        createdAt: nowIso,
        updatedAt: nowIso
      };

      await Promise.all([
        db.doc(`service_corps_orders/${orderId}`).set(orderDoc),
        db.doc(`service_corps_chat_threads/${resolvedThreadId}`).set(
          {
            threadId: resolvedThreadId,
            kind: 'SERVICE_HIRE',
            workerId: cleanWorkerId,
            workerName: worker.name,
            workerPhoto: worker.photoUrl || '',
            customerId: user.uid,
            customerName: orderDoc.customerName,
            agreedPriceNgn: effectivePriceNgn,
            priceLocked: true,
            paymentPlan: effectivePlan,
            negotiationStatus: 'AGREED',
            orderId,
            lastMessageAt: nowIso
          },
          { merge: true }
        )
      ]);

      return res.json({ success: true, order: sanitizeOrderForViewer(orderDoc, user.uid, 'customer') });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not create service order.' });
    }
  });

  app.post('/api/service-corps/order/authorize', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { orderId, pin } = req.body || {};
      const cleanOrderId = String(orderId || '').trim();
      const cleanPin = String(pin || '').trim();
      if (!cleanOrderId || !/^\d{4}$/.test(cleanPin)) {
        return res.status(400).json({ success: false, message: 'Order ID and 4-digit EFADO PIN are required.' });
      }

      const db = getServerDb();
      const [ordSnap, secSnap] = await Promise.all([
        db.doc(`service_corps_orders/${cleanOrderId}`).get(),
        db.doc(`wallets/${user.uid}/security/config`).get()
      ]);

      if (!ordSnap.exists) return res.status(404).json({ success: false, message: 'Service order not found.' });
      const ord = ordSnap.data() || {};
      if (ord.customerId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied for this order.' });
      }

      const sec = secSnap.exists ? secSnap.data() || {} : {};
      if (!sec.pinHash) {
        return res.status(400).json({
          success: false,
          code: 'PIN_NOT_SET',
          message: 'No 4-digit EFADO Transaction PIN set yet. Set your PIN right below to continue.'
        });
      }
      if (!verifyPinHash(cleanPin, sec.pinHash)) {
        return res.status(403).json({ success: false, message: 'Incorrect 4-digit Transaction PIN.' });
      }

      const authToken = crypto.randomBytes(24).toString('hex');
      const authTokenHash = crypto.createHash('sha256').update(authToken).digest('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      await db.doc(`service_corps_orders/${cleanOrderId}`).set(
        { authTokenHash, authTokenExpiresAt: expiresAt, updatedAt: new Date().toISOString() },
        { merge: true }
      );

      return res.json({ success: true, authToken, expiresAt });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Authorization failed.' });
    }
  });

  app.post('/api/service-corps/order/pay', async (req: Request, res: Response) => {
    const user = await verifyBearerUser(req);
    if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

    const { orderId, paymentMethod, authToken, milestoneKey, returnOrigin } = req.body || {};
    const cleanOrderId = String(orderId || '').trim();
    const cleanMethod = String(paymentMethod || 'wallet').trim().toLowerCase();
    if (!cleanOrderId || !['wallet', 'card', 'bank', 'opay'].includes(cleanMethod)) {
      return res.status(400).json({ success: false, message: 'Valid orderId and paymentMethod are required.' });
    }

    const lockKey = `sc_pay:${cleanOrderId}`;
    if (!acquireInFlightLock(lockKey)) {
      return res.status(409).json({ success: false, message: 'Payment already processing. Wait a moment.' });
    }

    try {
      const db = getServerDb();
      const serverTime = getServerTimestamp();
      const nowIso = new Date().toISOString();
      const orderRef = db.doc(`service_corps_orders/${cleanOrderId}`);
      const snap = await orderRef.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Service order not found.' });

      const order = snap.data() || {};
      if (order.customerId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied for this order.' });
      }

      const providedHash = crypto.createHash('sha256').update(String(authToken || '')).digest('hex');
      if (
        !authToken ||
        !order.authTokenHash ||
        providedHash !== order.authTokenHash ||
        Date.now() > new Date(order.authTokenExpiresAt || 0).getTime()
      ) {
        return res.status(403).json({
          success: false,
          code: 'AUTH_REQUIRED',
          message: 'Please authorize payment with your 4-digit EFADO PIN first.'
        });
      }

      const milestones: any[] = Array.isArray(order.milestones)
        ? order.milestones.map((m) => ({ ...m }))
        : buildMilestones(order.agreedPriceNgn, order.paymentPlan || 'FULL_ESCROW');

      const unfunded = milestones.filter((m) => !m.funded);
      if (unfunded.length === 0) {
        return res.status(409).json({ success: false, message: 'All escrow milestones for this job are already funded.' });
      }

      const targetKey = String(milestoneKey || '').toUpperCase();
      const targetsToFund =
        targetKey === 'FULL'
          ? unfunded
          : targetKey
            ? unfunded.filter((m) => m.key === targetKey)
            : [unfunded[0]];

      if (targetsToFund.length === 0) {
        return res.status(400).json({ success: false, message: 'Requested milestone is already funded or invalid.' });
      }

      const payAmountNgn = targetsToFund.reduce((s, m) => s + Number(m.amountNgn || 0), 0);
      const payAmountKobo = toMinorUnits(payAmountNgn);
      const paymentRef = `SC-PAY-${cleanOrderId}-${targetsToFund.map((t) => t.key).join('')}-${Date.now()}`;

      if (cleanMethod === 'wallet') {
        const arrivalCode = order.arrivalCode || generateArrivalCode();
        try {
          await db.runTransaction(async (tx: any) => {
            const oSnap = await tx.get(orderRef);
            const cur = oSnap.exists ? oSnap.data() || {} : {};
            const walletRef = db.doc(`wallets/${user.uid}/NGN/depositWallet`);
            const userRef = db.doc(`users/${user.uid}`);
            const wSnap = await tx.get(walletRef);

            const curBal = wSnap.exists ? Number(wSnap.data()?.balance ?? wSnap.data()?.depositWallet ?? 0) : 0;
            const curBalKobo = toMinorUnits(curBal);
            if (curBalKobo < payAmountKobo) {
              throw Object.assign(
                new Error(`Insufficient EFADO Wallet NGN balance for ${formatNairaPlain(payAmountNgn)}. Fund Wallet or pay via Card/Bank.`),
                { status: 400, code: 'INSUFFICIENT_BALANCE' }
              );
            }

            const nextBal = fromMinorUnits(curBalKobo - payAmountKobo);
            tx.set(
              walletRef,
              { balance: nextBal, depositWallet: nextBal, currency: 'NGN', userId: user.uid, updatedAt: serverTime },
              { merge: true }
            );
            tx.set(userRef, { depositWallet: nextBal, updatedAt: serverTime }, { merge: true });

            const ledgerRecord = {
              type: 'payment',
              status: 'completed',
              credited: false,
              amount: payAmountNgn,
              currency: 'NGN',
              reference: paymentRef,
              userId: user.uid,
              hub: 'EFADO_SERVICE_CORPS',
              gateway: 'efado_wallet',
              method: 'EFADO Wallet',
              purpose: `Service Corps Escrow (${targetsToFund.map((t) => t.key).join('+')}) - ${cur.workerName}`,
              orderId: cleanOrderId,
              createdAtIso: nowIso,
              timestamp: serverTime,
              updatedAt: serverTime
            };
            tx.set(db.doc(`transactions/${paymentRef}`), ledgerRecord, { merge: true });
            tx.set(db.doc(`wallets/${user.uid}/transactions/${paymentRef}`), ledgerRecord, { merge: true });

            const targetSet = new Set(targetsToFund.map((t) => t.key));
            const updatedMilestones = milestones.map((m) =>
              targetSet.has(m.key)
                ? { ...m, funded: true, fundedAt: nowIso, paymentMethod: 'wallet', paymentReference: paymentRef }
                : m
            );
            const totalFundedNgn = updatedMilestones
              .filter((m) => m.funded)
              .reduce((s, m) => s + Number(m.amountNgn || 0), 0);

            const history = Array.isArray(cur.trackingHistory) ? [...cur.trackingHistory] : [];
            history.push({
              step: 'ESCROW_FUNDED',
              label: `Escrow Funded (${formatNairaPlain(payAmountNgn)})`,
              description: `${targetsToFund.map((t) => t.label).join(' + ')} secured in EFADO Escrow. Worker phone unlocked & arrival verification active.`,
              at: nowIso
            });

            tx.set(
              orderRef,
              {
                milestones: updatedMilestones,
                totalFundedNgn,
                paid: true,
                arrivalCode,
                escrowStatus: cur.totalReleasedNgn > 0 ? 'PARTIAL_RELEASED' : 'HELD',
                status: cur.workStarted ? 'IN_PROGRESS' : 'PAID_AWAITING_ARRIVAL',
                paymentMethod: 'wallet',
                paymentGateway: 'wallet',
                paymentReference: paymentRef,
                trackingHistory: history,
                updatedAt: nowIso
              },
              { merge: true }
            );
          });
        } catch (txErr: any) {
          return res.status(txErr?.status || 400).json({
            success: false,
            code: txErr?.code,
            message: txErr?.message || 'Wallet escrow payment failed.'
          });
        }

        const updatedSnap = await orderRef.get();
        const finalOrder = updatedSnap.data() || order;

        await Promise.all([
          createServiceCorpsAlert({
            userId: user.uid,
            type: 'PAYMENT',
            title: 'Escrow Payment Protected!',
            message: `${formatNairaPlain(payAmountNgn)} secured in EFADO Escrow for ${order.workerName}. Ask worker for their Secret Arrival Code before work starts.`,
            orderId: cleanOrderId,
            workerId: order.workerId
          }),
          createServiceCorpsAlert({
            userId: order.workerUserId,
            type: 'ARRIVAL_CODE',
            title: 'Escrow Funded — Your Secret Arrival Code',
            message: `Customer funded ${formatNairaPlain(payAmountNgn)} for ${order.workerSkill}. Give this Secret Arrival Code to customer when you arrive: ${finalOrder.arrivalCode}`,
            orderId: cleanOrderId,
            workerId: order.workerId
          }),
          createWalletAlert(
            user.uid,
            'withdrawal',
            'Service Corps Escrow Protected',
            `-${formatNairaPlain(payAmountNgn)} held safely in EFADO Escrow for ${order.workerName} (${cleanOrderId}).`,
            { orderId: cleanOrderId, paymentRef }
          ),
          writeScAuditLog('SC_ESCROW_FUNDED_WALLET', user.uid, { orderId: cleanOrderId, payAmountNgn, paymentRef })
        ]);

        return res.json({
          success: true,
          paid: true,
          order: sanitizeOrderForViewer(finalOrder, user.uid, 'customer')
        });
      }

      // External Paystack checkout for Card / Bank / OPay
      const baseOrigin = String(returnOrigin || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      const callbackUrl = `${baseOrigin}/?hub=services&service_corps_order=${encodeURIComponent(cleanOrderId)}&reference=${encodeURIComponent(paymentRef)}&gateway=paystack`;

      await db.doc(`pendingServiceCorpsPayments/${paymentRef}`).set({
        reference: paymentRef,
        orderId: cleanOrderId,
        customerId: user.uid,
        targetKeys: targetsToFund.map((t) => t.key),
        amountNgn: payAmountNgn,
        amountKobo: payAmountKobo,
        gateway: 'paystack',
        paymentMethod: cleanMethod,
        status: 'pending',
        createdAt: nowIso
      });

      const ps = await initializePaystackPayment(
        user.email,
        payAmountNgn,
        paymentRef,
        { kind: 'service_corps_order', orderId: cleanOrderId, customerId: user.uid },
        callbackUrl,
        'NGN'
      );
      if (!ps?.status || !ps?.data?.authorization_url) {
        return res.status(502).json({
          success: false,
          message: ps?.message || 'Could not start Card/Bank payment checkout. Your money was NOT taken.'
        });
      }

      return res.json({
        success: true,
        paid: false,
        gateway: 'paystack',
        reference: paymentRef,
        redirectUrl: ps.data.authorization_url
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Escrow payment failed.' });
    } finally {
      releaseInFlightLock(lockKey);
    }
  });

  app.post('/api/service-corps/order/verify-payment', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { reference } = req.body || {};
      const cleanRef = String(reference || '').trim();
      if (!cleanRef) return res.status(400).json({ success: false, message: 'Payment reference is required.' });

      const db = getServerDb();
      const pendRef = db.doc(`pendingServiceCorpsPayments/${cleanRef}`);
      const pendSnap = await pendRef.get();
      if (!pendSnap.exists) return res.status(404).json({ success: false, message: 'Pending payment record not found.' });
      const pend = pendSnap.data() || {};
      if (pend.customerId !== user.uid) return res.status(403).json({ success: false, message: 'Forbidden.' });

      const orderRef = db.doc(`service_corps_orders/${pend.orderId}`);
      if (pend.status === 'completed') {
        const oSnap = await orderRef.get();
        return res.json({ success: true, order: sanitizeOrderForViewer(oSnap.data(), user.uid, 'customer') });
      }

      const psVerify = await verifyPaystackPayment(cleanRef);
      if (!psVerify?.status || psVerify?.data?.status !== 'success') {
        return res.status(400).json({
          success: false,
          message: `Payment not confirmed: ${psVerify?.data?.gateway_response || psVerify?.data?.status || 'pending'}.`
        });
      }

      const nowIso = new Date().toISOString();
      const ordSnap = await orderRef.get();
      const cur = ordSnap.data() || {};
      const arrivalCode = cur.arrivalCode || generateArrivalCode();
      const targetSet = new Set<string>(Array.isArray(pend.targetKeys) ? pend.targetKeys : ['M1']);
      const updatedMilestones = (Array.isArray(cur.milestones) ? cur.milestones : []).map((m: any) =>
        targetSet.has(m.key)
          ? { ...m, funded: true, fundedAt: nowIso, paymentMethod: pend.paymentMethod || 'card', paymentReference: cleanRef }
          : m
      );
      const totalFundedNgn = updatedMilestones.filter((m: any) => m.funded).reduce((s: number, m: any) => s + Number(m.amountNgn || 0), 0);
      const history = Array.isArray(cur.trackingHistory) ? [...cur.trackingHistory] : [];
      history.push({
        step: 'ESCROW_FUNDED',
        label: `Card/Bank Escrow Funded (${formatNairaPlain(pend.amountNgn)})`,
        description: `Verified via Paystack (${cleanRef}). Worker phone unlocked & arrival verification active.`,
        at: nowIso
      });

      await Promise.all([
        pendRef.set({ status: 'completed', verifiedAt: nowIso }, { merge: true }),
        orderRef.set(
          {
            milestones: updatedMilestones,
            totalFundedNgn,
            paid: true,
            arrivalCode,
            escrowStatus: cur.totalReleasedNgn > 0 ? 'PARTIAL_RELEASED' : 'HELD',
            status: cur.workStarted ? 'IN_PROGRESS' : 'PAID_AWAITING_ARRIVAL',
            paymentMethod: pend.paymentMethod || 'card',
            paymentGateway: 'paystack',
            paymentReference: cleanRef,
            trackingHistory: history,
            updatedAt: nowIso
          },
          { merge: true }
        ),
        createServiceCorpsAlert({
          userId: cur.workerUserId,
          type: 'ARRIVAL_CODE',
          title: 'Escrow Funded — Your Secret Arrival Code',
          message: `Customer funded ${formatNairaPlain(pend.amountNgn)}. Share Secret Arrival Code ${arrivalCode} when you arrive.`,
          orderId: pend.orderId,
          workerId: cur.workerId
        })
      ]);

      const refreshed = await orderRef.get();
      return res.json({ success: true, order: sanitizeOrderForViewer(refreshed.data(), user.uid, 'customer') });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Payment verification failed.' });
    }
  });

  // =========================================================================
  // 7. ORDERS LISTING, FACE + CODE VERIFICATION, BEFORE/AFTER PHOTOS, WORK DONE RELEASE, SOS, DISPUTE, REVIEW
  // =========================================================================
  app.get('/api/service-corps/orders/my', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const db = getServerDb();
      const [custSnap, workSnap] = await Promise.all([
        db.collection('service_corps_orders').where('customerId', '==', user.uid).get(),
        db.collection('service_corps_orders').where('workerUserId', '==', user.uid).get()
      ]);

      const customerOrders: any[] = [];
      custSnap.forEach((d: any) => customerOrders.push(sanitizeOrderForViewer({ id: d.id, ...d.data() }, user.uid, 'customer')));
      customerOrders.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      const workerOrders: any[] = [];
      workSnap.forEach((d: any) => workerOrders.push(sanitizeOrderForViewer({ id: d.id, ...d.data() }, user.uid, 'worker')));
      workerOrders.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      return res.json({ success: true, customerOrders, workerOrders });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load orders.' });
    }
  });

  app.get('/api/service-corps/orders/:id', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const orderId = String(req.params.id || '').trim();
      const snap = await getServerDb().doc(`service_corps_orders/${orderId}`).get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Order not found.' });

      const ord = snap.data() || {};
      if (ord.customerId !== user.uid && ord.workerUserId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      const roleHint = req.query.role === 'worker' && user.uid === ord.workerUserId ? 'worker' : 'customer';
      return res.json({ success: true, order: sanitizeOrderForViewer({ id: orderId, ...ord }, user.uid, roleHint) });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load order.' });
    }
  });

  app.post('/api/service-corps/order/verify-arrival', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { orderId, code } = req.body || {};
      const cleanOrderId = String(orderId || '').trim();
      const cleanCode = String(code || '').trim();
      if (!cleanOrderId || !cleanCode) {
        return res.status(400).json({ success: false, message: 'Order ID and 6-digit Arrival Code are required.' });
      }

      const db = getServerDb();
      const orderRef = db.doc(`service_corps_orders/${cleanOrderId}`);
      const snap = await orderRef.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Order not found.' });

      const ord = snap.data() || {};
      if (ord.customerId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Only the customer can verify the worker on arrival.' });
      }
      if (!ord.paid) {
        return res.status(400).json({ success: false, message: 'Fund EFADO Escrow first before arrival verification.' });
      }
      if (ord.workStarted) {
        return res.json({ success: true, workStarted: true, order: sanitizeOrderForViewer(ord, user.uid, 'customer') });
      }

      const nowIso = new Date().toISOString();
      if (cleanCode !== String(ord.arrivalCode || '').trim()) {
        const nextAttempts = Number(ord.arrivalFailedAttempts || 0) + 1;
        await orderRef.set({ arrivalFailedAttempts: nextAttempts, updatedAt: nowIso }, { merge: true });
        return res.status(403).json({
          success: false,
          workStarted: false,
          message: 'WRONG ARRIVAL CODE — Work CANNOT start! Match the worker face photo and ask the worker for their exact 6-digit EFADO Secret Code.'
        });
      }

      const history = Array.isArray(ord.trackingHistory) ? [...ord.trackingHistory] : [];
      history.push({
        step: 'FACE_AND_CODE_VERIFIED',
        label: 'Face + Code Verified — Work Started',
        description: `Customer confirmed worker photo and valid Secret Code. Work officially began.`,
        at: nowIso
      });

      await orderRef.set(
        {
          faceVerified: true,
          workStarted: true,
          workStartedAt: nowIso,
          status: 'IN_PROGRESS',
          trackingHistory: history,
          updatedAt: nowIso
        },
        { merge: true }
      );

      await Promise.all([
        createServiceCorpsAlert({
          userId: ord.workerUserId,
          type: 'ARRIVAL_CODE',
          title: 'Arrival Verified — You May Start Work',
          message: `Customer confirmed your Face + Secret Code for ${cleanOrderId}. Capture Before/After photos!`,
          orderId: cleanOrderId
        })
      ]);

      const updated = await orderRef.get();
      return res.json({
        success: true,
        workStarted: true,
        message: 'Face & Secret Code verified! Work is now IN PROGRESS.',
        order: sanitizeOrderForViewer(updated.data(), user.uid, 'customer')
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Arrival verification failed.' });
    }
  });

  app.post('/api/service-corps/order/photos', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { orderId, stage, file } = req.body || {};
      const cleanOrderId = String(orderId || '').trim();
      const cleanStage = stage === 'after' ? 'after' : stage === 'before' ? 'before' : '';
      if (!cleanOrderId || !cleanStage || !file?.url) {
        return res.status(400).json({ success: false, message: 'orderId, stage (before/after), and uploaded file are required.' });
      }

      const db = getServerDb();
      const orderRef = db.doc(`service_corps_orders/${cleanOrderId}`);
      const snap = await orderRef.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Order not found.' });

      const ord = snap.data() || {};
      if (ord.customerId !== user.uid && ord.workerUserId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      if (!ord.paid) {
        return res.status(400).json({ success: false, message: 'Escrow payment must be active before uploading job proof.' });
      }

      const nowIso = new Date().toISOString();
      const entry = {
        fileId: String(file.fileId || ''),
        url: String(file.url),
        fileName: String(file.fileName || `${cleanStage}_photo.jpg`),
        mimeType: String(file.mimeType || 'image/jpeg'),
        uploadedAt: nowIso
      };

      const beforePhotos = Array.isArray(ord.beforePhotos) ? [...ord.beforePhotos] : [];
      const afterPhotos = Array.isArray(ord.afterPhotos) ? [...ord.afterPhotos] : [];
      if (cleanStage === 'before') beforePhotos.push(entry);
      else afterPhotos.push(entry);

      const history = Array.isArray(ord.trackingHistory) ? [...ord.trackingHistory] : [];
      history.push({
        step: cleanStage === 'before' ? 'BEFORE_PHOTO_UPLOADED' : 'AFTER_PHOTO_UPLOADED',
        label: cleanStage === 'before' ? 'Before-Work Photo Saved' : 'After-Work Photo Saved',
        description: `${cleanStage === 'before' ? 'Before' : 'After'} photo saved to EFADO Service Corps evidence vault.`,
        at: nowIso
      });

      await orderRef.set(
        {
          beforePhotos,
          afterPhotos,
          trackingHistory: history,
          updatedAt: nowIso
        },
        { merge: true }
      );

      const updated = await orderRef.get();
      return res.json({
        success: true,
        order: sanitizeOrderForViewer(updated.data(), user.uid, user.uid === ord.customerId ? 'customer' : 'worker')
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not save job photo.' });
    }
  });

  app.post('/api/service-corps/order/work-done', async (req: Request, res: Response) => {
    const user = await verifyBearerUser(req);
    if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

    const { orderId, pin, milestoneKey } = req.body || {};
    const cleanOrderId = String(orderId || '').trim();
    const cleanPin = String(pin || '').trim();
    if (!cleanOrderId || !/^\d{4}$/.test(cleanPin)) {
      return res.status(400).json({ success: false, message: 'orderId and your 4-digit EFADO PIN are required.' });
    }

    const lockKey = `sc_release:${cleanOrderId}`;
    if (!acquireInFlightLock(lockKey)) {
      return res.status(409).json({ success: false, message: 'Payment release already in progress.' });
    }

    try {
      const db = getServerDb();
      const serverTime = getServerTimestamp();
      const nowIso = new Date().toISOString();

      const [ordSnap, secSnap] = await Promise.all([
        db.doc(`service_corps_orders/${cleanOrderId}`).get(),
        db.doc(`wallets/${user.uid}/security/config`).get()
      ]);

      if (!ordSnap.exists) return res.status(404).json({ success: false, message: 'Order not found.' });
      const ord = ordSnap.data() || {};
      if (ord.customerId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Only the customer can click Work Done & release escrow.' });
      }
      if (!ord.paid || !ord.workStarted) {
        return res.status(400).json({
          success: false,
          message: 'Pay Escrow and verify the Worker Face + Secret Code first before releasing payment.'
        });
      }
      if (ord.escrowStatus === 'DISPUTED' || ord.escrowStatus === 'REFUNDED') {
        return res.status(400).json({ success: false, message: 'Order is under dispute or refunded.' });
      }

      const sec = secSnap.exists ? secSnap.data() || {} : {};
      if (!sec.pinHash || !verifyPinHash(cleanPin, sec.pinHash)) {
        return res.status(403).json({ success: false, message: 'Incorrect 4-digit Transaction PIN.' });
      }

      const milestones: any[] = Array.isArray(ord.milestones) ? ord.milestones.map((m) => ({ ...m })) : [];
      const releasable = milestones.filter((m) => m.funded && !m.released);
      if (releasable.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No funded unreleased milestone available right now. Fund the next milestone first.'
        });
      }

      const targetKey = String(milestoneKey || '').toUpperCase();
      const targetsToRelease =
        targetKey === 'ALL'
          ? releasable
          : targetKey
            ? releasable.filter((m) => m.key === targetKey)
            : [releasable[0]];

      if (targetsToRelease.length === 0) {
        return res.status(400).json({ success: false, message: 'Requested milestone is not ready for release.' });
      }

      const willCompleteJob = milestones.every(
        (m) => m.released || targetsToRelease.some((t) => t.key === m.key)
      );

      // CRITICAL BUSINESS RULE: No After Photo = No Final Payment Release!
      const isFinalRelease = willCompleteJob || ord.paymentPlan === 'FULL_ESCROW' || targetsToRelease.some((t) => t.key === 'M3');
      if (isFinalRelease && (!Array.isArray(ord.afterPhotos) || ord.afterPhotos.length === 0)) {
        return res.status(400).json({
          success: false,
          code: 'AFTER_PHOTO_REQUIRED',
          message: 'After Photo is required before final Escrow payment can be released! Upload an After Photo first.'
        });
      }

      const releaseNgn = targetsToRelease.reduce((s, m) => s + Number(m.amountNgn || 0), 0);
      const releaseKobo = toMinorUnits(releaseNgn);
      const payoutRef = `SC-REL-${cleanOrderId}-${targetsToRelease.map((t) => t.key).join('')}-${Date.now()}`;
      const guaranteeExpiresAt = willCompleteJob ? new Date(Date.now() + SEVEN_DAYS_MS).toISOString() : ord.guaranteeExpiresAt || null;

      await db.runTransaction(async (tx: any) => {
        const orderRef = db.doc(`service_corps_orders/${cleanOrderId}`);
        const wWalletRef = db.doc(`wallets/${ord.workerUserId}/NGN/depositWallet`);
        const wUserRef = db.doc(`users/${ord.workerUserId}`);
        const workerProfileRef = db.doc(`service_corps_workers/${ord.workerId}`);

        const [wWalSnap, wpSnap] = await Promise.all([tx.get(wWalletRef), tx.get(workerProfileRef)]);
        const curWBal = wWalSnap.exists ? Number(wWalSnap.data()?.balance ?? wWalSnap.data()?.depositWallet ?? 0) : 0;
        const nextWBal = fromMinorUnits(toMinorUnits(curWBal) + releaseKobo);

        tx.set(
          wWalletRef,
          { balance: nextWBal, depositWallet: nextWBal, currency: 'NGN', userId: ord.workerUserId, updatedAt: serverTime },
          { merge: true }
        );
        tx.set(wUserRef, { depositWallet: nextWBal, updatedAt: serverTime }, { merge: true });

        const ledger = {
          type: 'deposit',
          status: 'completed',
          credited: true,
          amount: releaseNgn,
          currency: 'NGN',
          reference: payoutRef,
          userId: ord.workerUserId,
          hub: 'EFADO_SERVICE_CORPS',
          gateway: 'efado_escrow',
          method: 'Service Corps Escrow Release',
          purpose: `Escrow Payout (${targetsToRelease.map((t) => t.key).join('+')}) - ${ord.workerSkill} (${cleanOrderId})`,
          orderId: cleanOrderId,
          createdAtIso: nowIso,
          timestamp: serverTime,
          updatedAt: serverTime
        };
        tx.set(db.doc(`transactions/${payoutRef}`), ledger, { merge: true });
        tx.set(db.doc(`wallets/${ord.workerUserId}/transactions/${payoutRef}`), ledger, { merge: true });

        const relSet = new Set(targetsToRelease.map((t) => t.key));
        const nextMilestones = milestones.map((m) =>
          relSet.has(m.key) ? { ...m, released: true, releasedAt: nowIso } : m
        );
        const totalReleasedNgn = nextMilestones.filter((m) => m.released).reduce((s, m) => s + Number(m.amountNgn || 0), 0);

        const history = Array.isArray(ord.trackingHistory) ? [...ord.trackingHistory] : [];
        history.push({
          step: willCompleteJob ? 'WORK_DONE_RELEASED' : 'MILESTONE_RELEASED',
          label: willCompleteJob
            ? `Work Done — Full Escrow Released (${formatNairaPlain(releaseNgn)})`
            : `Milestone Released (${formatNairaPlain(releaseNgn)})`,
          description: willCompleteJob
            ? `Credited to worker wallet. 7 Days Work Guarantee active until ${new Date(guaranteeExpiresAt!).toLocaleDateString()}.`
            : `${targetsToRelease.map((t) => t.label).join(' + ')} credited to worker wallet.`,
          at: nowIso
        });

        tx.set(
          orderRef,
          {
            milestones: nextMilestones,
            totalReleasedNgn,
            escrowStatus: willCompleteJob ? 'RELEASED' : 'PARTIAL_RELEASED',
            status: willCompleteJob ? 'COMPLETED' : 'IN_PROGRESS',
            guaranteeExpiresAt,
            trackingHistory: history,
            updatedAt: nowIso
          },
          { merge: true }
        );

        if (willCompleteJob && wpSnap.exists) {
          const wp = wpSnap.data() || {};
          tx.set(
            workerProfileRef,
            {
              jobsCompleted: Number(wp.jobsCompleted || 0) + 1,
              verified: true,
              updatedAt: nowIso
            },
            { merge: true }
          );
        }
      });

      await Promise.all([
        createServiceCorpsAlert({
          userId: ord.workerUserId,
          type: 'WORK_DONE',
          title: `Payment Released: +${formatNairaPlain(releaseNgn)}!`,
          message: `Customer confirmed ${willCompleteJob ? 'Work Done' : 'Milestone'} on ${cleanOrderId}. Funds credited to your EFADO Wallet.`,
          orderId: cleanOrderId,
          workerId: ord.workerId
        }),
        createServiceCorpsAlert({
          userId: ord.customerId,
          type: 'WORK_DONE',
          title: willCompleteJob ? 'Work Completed — 7 Days Guarantee Active' : 'Milestone Released to Worker',
          message: `Released ${formatNairaPlain(releaseNgn)} to ${ord.workerName}. ${willCompleteJob ? '7-Day Guarantee covers workmanship!' : ''}`,
          orderId: cleanOrderId,
          workerId: ord.workerId
        }),
        createWalletAlert(
          ord.workerUserId,
          'deposit',
          'EFADO Service Corps Payout',
          `+${formatNairaPlain(releaseNgn)} released from Escrow (${cleanOrderId}).`,
          { orderId: cleanOrderId, payoutRef }
        ),
        writeScAuditLog('SC_ESCROW_RELEASED', user.uid, { orderId: cleanOrderId, releaseNgn, payoutRef })
      ]);

      const updated = await db.doc(`service_corps_orders/${cleanOrderId}`).get();
      return res.json({
        success: true,
        releasedNgn: releaseNgn,
        completed: willCompleteJob,
        message: `${formatNairaPlain(releaseNgn)} released to ${ord.workerName}!`,
        order: sanitizeOrderForViewer(updated.data(), user.uid, 'customer')
      });
    } catch (err: any) {
      return res.status(err?.status || 500).json({ success: false, message: err?.message || 'Escrow release failed.' });
    } finally {
      releaseInFlightLock(lockKey);
    }
  });

  app.post('/api/service-corps/order/dispute', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { orderId, reason } = req.body || {};
      const cleanOrderId = String(orderId || '').trim();
      const cleanReason = String(reason || '').trim();
      if (!cleanOrderId || cleanReason.length < 5) {
        return res.status(400).json({ success: false, message: 'Provide a clear reason (min 5 characters).' });
      }

      const db = getServerDb();
      const orderRef = db.doc(`service_corps_orders/${cleanOrderId}`);
      const snap = await orderRef.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Order not found.' });

      const ord = snap.data() || {};
      if (ord.customerId !== user.uid && ord.workerUserId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }

      const nowIso = new Date().toISOString();
      const disputeId = `SC-DSP-${cleanOrderId}-${Date.now()}`;
      const history = Array.isArray(ord.trackingHistory) ? [...ord.trackingHistory] : [];
      history.push({
        step: 'DISPUTE_OR_GUARANTEE_CLAIM',
        label: ord.status === 'COMPLETED' ? '7-Day Guarantee Claim Opened' : 'Dispute Opened — Escrow Frozen',
        description: cleanReason,
        at: nowIso
      });

      await Promise.all([
        db.doc(`service_corps_disputes/${disputeId}`).set({
          id: disputeId,
          orderId: cleanOrderId,
          openedBy: user.uid,
          customerId: ord.customerId,
          workerUserId: ord.workerUserId,
          reason: cleanReason,
          guaranteeClaim: ord.status === 'COMPLETED',
          status: 'OPEN',
          createdAt: nowIso
        }),
        orderRef.set(
          {
            escrowStatus: ord.status === 'COMPLETED' ? ord.escrowStatus : 'DISPUTED',
            status: ord.status === 'COMPLETED' ? 'COMPLETED' : 'DISPUTED',
            disputeReason: cleanReason,
            disputedAt: nowIso,
            trackingHistory: history,
            updatedAt: nowIso
          },
          { merge: true }
        ),
        createServiceCorpsAlert({
          userId: ord.workerUserId,
          type: 'DISPUTE',
          title: 'Service Guarantee / Dispute Claim',
          message: `Claim on ${cleanOrderId}: ${cleanReason}`,
          orderId: cleanOrderId
        }),
        createServiceCorpsAlert({
          userId: ord.customerId,
          type: 'DISPUTE',
          title: 'Guarantee Claim Logged',
          message: `EFADO Support received your claim for ${cleanOrderId}.`,
          orderId: cleanOrderId
        })
      ]);

      const updated = await orderRef.get();
      return res.json({ success: true, disputeId, order: sanitizeOrderForViewer(updated.data(), user.uid, 'customer') });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not submit claim.' });
    }
  });

  app.post('/api/service-corps/order/sos', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const { orderId, note } = req.body || {};
      const cleanOrderId = String(orderId || '').trim();
      const cleanNote = String(note || 'Emergency SOS triggered during active service job').trim();
      if (!cleanOrderId) return res.status(400).json({ success: false, message: 'orderId is required.' });

      const db = getServerDb();
      const orderRef = db.doc(`service_corps_orders/${cleanOrderId}`);
      const snap = await orderRef.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Order not found.' });

      const ord = snap.data() || {};
      if (ord.customerId !== user.uid && ord.workerUserId !== user.uid) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }

      const nowIso = new Date().toISOString();
      const sosId = `SOS-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const sosEvents = Array.isArray(ord.sosEvents) ? [...ord.sosEvents] : [];
      sosEvents.push({ id: sosId, by: user.uid, note: cleanNote, at: nowIso });
      const history = Array.isArray(ord.trackingHistory) ? [...ord.trackingHistory] : [];
      history.push({
        step: 'SOS_TRIGGERED',
        label: 'EMERGENCY SOS ALERT LOGGED',
        description: cleanNote,
        at: nowIso
      });

      await Promise.all([
        db.doc(`service_corps_sos/${sosId}`).set({
          id: sosId,
          orderId: cleanOrderId,
          triggeredBy: user.uid,
          customerId: ord.customerId,
          workerUserId: ord.workerUserId,
          address: ord.serviceAddress,
          note: cleanNote,
          status: 'ACTIVE_ALERT',
          createdAt: nowIso
        }),
        orderRef.set(
          {
            sosTriggered: true,
            sosEvents,
            trackingHistory: history,
            updatedAt: nowIso
          },
          { merge: true }
        ),
        createServiceCorpsAlert({
          userId: ord.customerId,
          type: 'SOS',
          title: `SOS Alert Active (${sosId})`,
          message: `Safety Desk notified for ${cleanOrderId} at ${ord.serviceAddress}.`,
          orderId: cleanOrderId
        }),
        createServiceCorpsAlert({
          userId: ord.workerUserId,
          type: 'SOS',
          title: `SOS Alert Logged (${sosId})`,
          message: `Safety Desk notified on order ${cleanOrderId}.`,
          orderId: cleanOrderId
        }),
        writeScAuditLog('SC_EMERGENCY_SOS', user.uid, { sosId, orderId: cleanOrderId, note: cleanNote })
      ]);

      const updated = await orderRef.get();
      return res.json({
        success: true,
        sosId,
        message: 'SOS Safety Alert recorded! EFADO Safety Desk has been notified.',
        order: sanitizeOrderForViewer(updated.data(), user.uid, user.uid === ord.customerId ? 'customer' : 'worker')
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to trigger SOS.' });
    }
  });

  app.post('/api/service-corps/reviews', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to leave a review.' });

      const { workerId, orderId, rating, comment, tags } = req.body || {};
      const cleanWorkerId = String(workerId || '').trim();
      const cleanOrderId = String(orderId || '').trim();
      const cleanRating = Math.max(1, Math.min(5, Math.round(Number(rating || 5))));
      const cleanComment = String(comment || '').trim();
      if (!cleanWorkerId || cleanComment.length < 3) {
        return res.status(400).json({ success: false, message: 'Worker ID and review comment are required.' });
      }

      const db = getServerDb();
      const [uSnap, wSnap] = await Promise.all([
        db.doc(`users/${user.uid}`).get(),
        db.doc(`service_corps_workers/${cleanWorkerId}`).get()
      ]);
      if (!wSnap.exists) return res.status(404).json({ success: false, message: 'Worker not found.' });

      const uData = uSnap.exists ? uSnap.data() || {} : {};
      const customerName = uData.displayName || user.name || user.email.split('@')[0];
      const nowIso = new Date().toISOString();
      const reviewId = cleanOrderId ? `SCREV-${cleanOrderId}` : `SCREV-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

      const revDoc = {
        id: reviewId,
        workerId: cleanWorkerId,
        orderId: cleanOrderId,
        customerId: user.uid,
        customerName,
        customerPhoto: uData.photoURL || '',
        rating: cleanRating,
        comment: cleanComment,
        tags: Array.isArray(tags) ? tags.map(String).slice(0, 4) : ['Verified Work'],
        createdAt: nowIso
      };

      await db.doc(`service_corps_reviews/${reviewId}`).set(revDoc, { merge: true });
      if (cleanOrderId) {
        await db.doc(`service_corps_orders/${cleanOrderId}`).set({ reviewed: true, updatedAt: nowIso }, { merge: true }).catch(() => {});
      }

      const allRevSnap = await db.collection('service_corps_reviews').where('workerId', '==', cleanWorkerId).get();
      let sum = 0;
      let count = 0;
      allRevSnap.forEach((d: any) => {
        sum += Number(d.data()?.rating || 5);
        count++;
      });
      const avg = count > 0 ? Math.round((sum / count) * 10) / 10 : 5.0;
      await db.doc(`service_corps_workers/${cleanWorkerId}`).set(
        { rating: avg, reviewsCount: count, updatedAt: nowIso },
        { merge: true }
      );

      await createServiceCorpsAlert({
        userId: cleanWorkerId,
        type: 'REVIEW',
        title: `New ${cleanRating}★ Review Received`,
        message: `${customerName}: "${cleanComment.slice(0, 80)}"`,
        workerId: cleanWorkerId,
        orderId: cleanOrderId
      });

      return res.json({ success: true, review: revDoc, averageRating: avg, reviewsCount: count });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to save review.' });
    }
  });

  // =========================================================================
  // 8. SECTION 3: OFFICE & COMPANY JOBS + APPLY (CV AUTO-SEND) + INTERVIEW + HIRED/REJECTED + REPORT
  // =========================================================================
  app.get('/api/service-corps/jobs', async (req: Request, res: Response) => {
    try {
      const viewer = await verifyBearerUser(req).catch(() => null);
      const q = String(req.query.q || '').trim().toLowerCase();
      const location = String(req.query.location || '').trim().toLowerCase();
      const jobType = String(req.query.jobType || '').trim();

      const db = getServerDb();
      const [jobsSnap, myAppsSnap] = await Promise.all([
        db.collection('service_corps_jobs').get(),
        viewer ? db.collection('service_corps_applications').where('applicantId', '==', viewer.uid).get() : Promise.resolve(null)
      ]);

      const appliedMap = new Map<string, string>();
      if (myAppsSnap) {
        myAppsSnap.forEach((d: any) => {
          const a = d.data() || {};
          appliedMap.set(a.jobId, a.status);
        });
      }

      let jobs: any[] = [];
      jobsSnap.forEach((d: any) => {
        const j = d.data() || {};
        jobs.push({
          id: d.id,
          ...j,
          hasApplied: appliedMap.has(d.id),
          myApplicationStatus: appliedMap.get(d.id) || null
        });
      });

      if (q) {
        jobs = jobs.filter((j) =>
          `${j.companyName || ''} ${j.title || ''} ${j.description || ''} ${j.duties || ''} ${j.requirements || ''} ${j.salary || ''}`
            .toLowerCase()
            .includes(q)
        );
      }
      if (location) {
        jobs = jobs.filter((j) => String(j.location || '').toLowerCase().includes(location));
      }
      if (jobType && jobType !== 'All') {
        jobs = jobs.filter((j) => String(j.jobType || '').toLowerCase() === jobType.toLowerCase());
      }

      jobs.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      return res.json({ success: true, jobs });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load company jobs.' });
    }
  });

  app.post('/api/service-corps/jobs', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to post an office/company job.' });

      const b = req.body || {};
      const companyName = String(b.companyName || '').trim();
      const title = String(b.title || '').trim();
      const description = String(b.description || '').trim();
      const duties = String(b.duties || '').trim();
      const requirements = String(b.requirements || '').trim();
      const salary = String(b.salary || '').trim();
      const location = String(b.location || '').trim();
      const jobType = ['Full-Time', 'Part-Time', 'Contract', 'Remote', 'Hybrid'].includes(b.jobType) ? b.jobType : 'Full-Time';
      const interviewDate = String(b.interviewDate || '').trim();
      const interviewPlaceOrLink = String(b.interviewPlaceOrLink || '').trim();
      const deadline = String(b.deadline || '').trim();
      const companyLogoUrl = String(b.companyLogoUrl || '').trim();

      if (!companyName || !title || !description || !salary || !location) {
        return res.status(400).json({
          success: false,
          message: 'Company Name, Job Title, Description, Salary, and Location are required.'
        });
      }

      const db = getServerDb();
      const nowIso = new Date().toISOString();
      const jobId = `SCJOB-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const jobDoc = {
        id: jobId,
        employerId: user.uid,
        employerName: user.name || user.email.split('@')[0],
        companyName,
        companyLogoUrl,
        title,
        description,
        duties,
        requirements,
        salary,
        location,
        jobType,
        interviewDate,
        interviewPlaceOrLink,
        deadline,
        applicantsCount: 0,
        reportsCount: 0,
        status: 'OPEN',
        createdAt: nowIso,
        updatedAt: nowIso
      };

      await db.doc(`service_corps_jobs/${jobId}`).set(jobDoc);
      await writeScAuditLog('SC_JOB_POSTED', user.uid, { jobId, companyName, title });

      return res.json({ success: true, job: jobDoc });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to post company job.' });
    }
  });

  app.get('/api/service-corps/jobs/my-posted', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const snap = await getServerDb().collection('service_corps_jobs').where('employerId', '==', user.uid).get();
      const jobs: any[] = [];
      snap.forEach((d: any) => jobs.push({ id: d.id, ...d.data() }));
      jobs.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      return res.json({ success: true, jobs });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load your posted jobs.' });
    }
  });

  app.get('/api/service-corps/jobs/my-applications', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const snap = await getServerDb().collection('service_corps_applications').where('applicantId', '==', user.uid).get();
      const applications: any[] = [];
      snap.forEach((d: any) => applications.push({ id: d.id, ...d.data() }));
      applications.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      return res.json({ success: true, applications });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load your job applications.' });
    }
  });

  app.post('/api/service-corps/jobs/:id/apply', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to apply (applying is 100% free).' });

      const jobId = String(req.params.id || '').trim();
      const { coverNote, cvFile: bodyCvFile } = req.body || {};
      const db = getServerDb();

      const [jobSnap, workerSnap, userSnap] = await Promise.all([
        db.doc(`service_corps_jobs/${jobId}`).get(),
        db.doc(`service_corps_workers/${user.uid}`).get(),
        db.doc(`users/${user.uid}`).get()
      ]);

      if (!jobSnap.exists) return res.status(404).json({ success: false, message: 'Job listing not found.' });
      const job = jobSnap.data() || {};
      const worker = workerSnap.exists ? workerSnap.data() || {} : {};
      const uData = userSnap.exists ? userSnap.data() || {} : {};

      const resolvedCv = bodyCvFile?.url ? bodyCvFile : worker.cvFile || null;
      const appId = `SCAPP-${jobId}__${user.uid}`;
      const existingApp = await db.doc(`service_corps_applications/${appId}`).get();
      if (existingApp.exists) {
        return res.status(409).json({
          success: false,
          message: 'You already applied for this role! Check your applications tab.'
        });
      }

      const nowIso = new Date().toISOString();
      const applicantName = worker.name || uData.displayName || user.name || user.email.split('@')[0];
      const appDoc = {
        id: appId,
        jobId,
        jobTitle: job.title,
        companyName: job.companyName,
        employerId: job.employerId,
        applicantId: user.uid,
        applicantName,
        applicantEmail: user.email,
        applicantPhone: worker.phone || uData.phoneNumber || '',
        applicantPhoto: worker.photoUrl || uData.photoURL || '',
        applicantHeadline: worker.headline || 'EFADO Candidate',
        applicantSkills: Array.isArray(worker.skills) ? worker.skills : [],
        yearsExperience: Number(worker.yearsExperience || 0),
        locationText: worker.location ? `${worker.location.city}, ${worker.location.state}` : 'Nigeria',
        cvFile: resolvedCv,
        certificates: Array.isArray(worker.certificates) ? worker.certificates : [],
        coverNote: String(coverNote || '').trim(),
        status: 'APPLIED',
        createdAt: nowIso,
        updatedAt: nowIso
      };

      await Promise.all([
        db.doc(`service_corps_applications/${appId}`).set(appDoc),
        db.doc(`service_corps_jobs/${jobId}`).set(
          { applicantsCount: Number(job.applicantsCount || 0) + 1, updatedAt: nowIso },
          { merge: true }
        ),
        createServiceCorpsAlert({
          userId: job.employerId,
          type: 'JOB_APPLY',
          title: `New Job Applicant: ${job.title}`,
          message: `${applicantName} applied for ${job.title} at ${job.companyName}${resolvedCv ? ' with CV attached' : ''}.`,
          jobId
        }),
        createServiceCorpsAlert({
          userId: user.uid,
          type: 'JOB_APPLY',
          title: `Application Sent — ${job.companyName}`,
          message: `Your profile & CV were sent free for ${job.title}.`,
          jobId
        })
      ]);

      return res.json({ success: true, application: appDoc, message: 'Application submitted (Free — Zero fee)!' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Application failed.' });
    }
  });

  app.get('/api/service-corps/jobs/:id/applicants', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const jobId = String(req.params.id || '').trim();
      const db = getServerDb();
      const jobSnap = await db.doc(`service_corps_jobs/${jobId}`).get();
      if (!jobSnap.exists) return res.status(404).json({ success: false, message: 'Job not found.' });
      const job = jobSnap.data() || {};
      const admin = await isAdminUser(user.uid, user.email);
      if (job.employerId !== user.uid && !admin) {
        return res.status(403).json({ success: false, message: 'Only the employer who posted this job can view applicants.' });
      }

      const appSnap = await db.collection('service_corps_applications').where('jobId', '==', jobId).get();
      const applicants: any[] = [];
      appSnap.forEach((d: any) => applicants.push({ id: d.id, ...d.data() }));
      applicants.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      return res.json({ success: true, job, applicants });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load applicants.' });
    }
  });

  app.post('/api/service-corps/applications/:id/status', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const appId = String(req.params.id || '').trim();
      const { status, note, interviewDate, interviewPlaceOrLink } = req.body || {};
      const cleanStatus = ['INTERVIEW_INVITED', 'HIRED', 'REJECTED'].includes(String(status || '').toUpperCase())
        ? String(status).toUpperCase()
        : '';
      if (!appId || !cleanStatus) {
        return res.status(400).json({ success: false, message: 'Application ID and valid status (INTERVIEW_INVITED, HIRED, REJECTED) required.' });
      }

      const db = getServerDb();
      const appRef = db.doc(`service_corps_applications/${appId}`);
      const snap = await appRef.get();
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Application not found.' });

      const application = snap.data() || {};
      const admin = await isAdminUser(user.uid, user.email);
      if (application.employerId !== user.uid && !admin) {
        return res.status(403).json({ success: false, message: 'Only the employer can update applicant status.' });
      }

      const jobSnap = await db.doc(`service_corps_jobs/${application.jobId}`).get();
      const job = jobSnap.exists ? jobSnap.data() || {} : {};
      const nowIso = new Date().toISOString();
      const resolvedInterviewDate = String(interviewDate || job.interviewDate || '').trim();
      const resolvedInterviewPlace = String(interviewPlaceOrLink || job.interviewPlaceOrLink || '').trim();

      let chatThreadId = application.chatThreadId || `JOB_${application.jobId}__${application.applicantId}`;

      if (cleanStatus === 'INTERVIEW_INVITED') {
        const inviteText = `INTERVIEW INVITE for ${application.jobTitle} (${application.companyName})${resolvedInterviewDate ? ` • Date: ${resolvedInterviewDate}` : ''}${resolvedInterviewPlace ? ` • Venue/Link: ${resolvedInterviewPlace}` : ''}${note ? ` • Note: ${String(note).trim()}` : ''}`;
        const msgId = `SCM-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

        await Promise.all([
          db.doc(`service_corps_chat_threads/${chatThreadId}`).set(
            {
              threadId: chatThreadId,
              kind: 'JOB_INTERVIEW',
              employerId: user.uid,
              workerId: user.uid,
              workerName: `${application.companyName} Hiring`,
              workerPhoto: job.companyLogoUrl || '',
              customerId: application.applicantId,
              customerName: application.applicantName,
              jobId: application.jobId,
              jobTitle: application.jobTitle,
              negotiationStatus: 'NONE',
              priceLocked: false,
              lastMessage: inviteText,
              lastMessageAt: nowIso
            },
            { merge: true }
          ),
          db.doc(`service_corps_chats/${msgId}`).set({
            id: msgId,
            threadId: chatThreadId,
            workerId: user.uid,
            senderId: user.uid,
            senderName: application.companyName || 'Employer',
            receiverId: application.applicantId,
            text: inviteText,
            messageType: 'interview',
            createdAt: nowIso
          })
        ]);
      }

      await appRef.set(
        {
          status: cleanStatus,
          interviewDate: resolvedInterviewDate,
          interviewPlaceOrLink: resolvedInterviewPlace,
          chatThreadId,
          decisionNote: String(note || '').trim(),
          updatedAt: nowIso
        },
        { merge: true }
      );

      await createServiceCorpsAlert({
        userId: application.applicantId,
        type: cleanStatus === 'INTERVIEW_INVITED' ? 'INTERVIEW' : 'JOB_DECISION',
        title:
          cleanStatus === 'INTERVIEW_INVITED'
            ? `Interview Invite: ${application.jobTitle}`
            : cleanStatus === 'HIRED'
              ? `Congratulations! Hired at ${application.companyName}`
              : `Application Update: ${application.jobTitle}`,
        message:
          cleanStatus === 'INTERVIEW_INVITED'
            ? `You are invited for interview (${resolvedInterviewDate || 'See chat'} • ${resolvedInterviewPlace || 'Open EFADO Chat'}).`
            : cleanStatus === 'HIRED'
              ? `${application.companyName} marked your application as HIRED!`
              : `${application.companyName} updated your application status to REJECTED.`,
        jobId: application.jobId
      });

      const updated = await appRef.get();
      return res.json({
        success: true,
        application: updated.data(),
        chatThreadId: cleanStatus === 'INTERVIEW_INVITED' ? chatThreadId : undefined
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to update application status.' });
    }
  });

  app.post('/api/service-corps/jobs/:id/report', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Sign in to report a job listing.' });

      const jobId = String(req.params.id || '').trim();
      const { reason } = req.body || {};
      const cleanReason = String(reason || '').trim();
      if (!jobId || cleanReason.length < 4) {
        return res.status(400).json({ success: false, message: 'Enter why you are reporting this job.' });
      }

      const db = getServerDb();
      const jobRef = db.doc(`service_corps_jobs/${jobId}`);
      const jobSnap = await jobRef.get();
      if (!jobSnap.exists) return res.status(404).json({ success: false, message: 'Job not found.' });

      const job = jobSnap.data() || {};
      const nowIso = new Date().toISOString();
      const reportId = `SCREP-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

      await Promise.all([
        db.doc(`service_corps_reports/${reportId}`).set({
          id: reportId,
          jobId,
          jobTitle: job.title,
          companyName: job.companyName,
          reporterId: user.uid,
          reason: cleanReason,
          createdAt: nowIso
        }),
        jobRef.set({ reportsCount: Number(job.reportsCount || 0) + 1, updatedAt: nowIso }, { merge: true }),
        writeScAuditLog('SC_JOB_REPORTED', user.uid, { reportId, jobId, reason: cleanReason })
      ]);

      return res.json({ success: true, reportId, message: 'Report submitted! EFADO Moderation Team will review this listing.' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Report failed.' });
    }
  });

  // =========================================================================
  // 9. ALERTS & WORKER PRESENCE HEARTBEAT
  // =========================================================================
  app.get('/api/service-corps/alerts', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const snap = await getServerDb().collection('service_corps_alerts').where('userId', '==', user.uid).get();
      const alerts: any[] = [];
      snap.forEach((d: any) => alerts.push({ id: d.id, ...d.data() }));
      alerts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      return res.json({ success: true, alerts: alerts.slice(0, 50) });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Failed to load alerts.' });
    }
  });

  app.post('/api/service-corps/worker/presence', async (req: Request, res: Response) => {
    try {
      const user = await verifyBearerUser(req);
      if (!user) return res.status(401).json({ success: false, message: 'Authentication required.' });

      const nowIso = new Date().toISOString();
      const ref = getServerDb().doc(`service_corps_workers/${user.uid}`);
      const snap = await ref.get();
      if (snap.exists) {
        await ref.set({ lastSeenAt: nowIso }, { merge: true });
      }
      return res.json({ success: true, online: true, lastSeenAt: nowIso });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Presence update failed.' });
    }
  });
}
