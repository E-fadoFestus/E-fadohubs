import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore, FieldValue as AdminFieldValue } from 'firebase-admin/firestore';
import { initializeApp as initializeClientApp, getApps as getClientApps } from 'firebase/app';
import {
  initializeFirestore as initializeClientFirestore,
  getFirestore as getClientFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  runTransaction,
  serverTimestamp as clientServerTimestamp,
  type QueryConstraint
} from 'firebase/firestore/lite';

function loadFirebaseConfig(): any {
  const candidates: string[] = [
    path.resolve(process.cwd(), 'firebase-applet-config.json')
  ];

  try {
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      candidates.push(fileURLToPath(new URL('../../firebase-applet-config.json', import.meta.url)));
    }
  } catch {
    // Ignore when bundled into CommonJS
  }

  try {
    if (typeof __dirname !== 'undefined') {
      candidates.push(path.resolve(__dirname, '../../firebase-applet-config.json'));
      candidates.push(path.resolve(__dirname, '../firebase-applet-config.json'));
    }
  } catch {
    // Ignore in pure ESM
  }

  for (const candidate of candidates) {
    try {
      if (candidate && fs.existsSync(candidate)) {
        return JSON.parse(fs.readFileSync(candidate, 'utf8'));
      }
    } catch {
      // Try next candidate
    }
  }

  return {
    projectId: process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'efado-market-hubs-8leju',
    appId: process.env.FIREBASE_APP_ID || process.env.VITE_FIREBASE_APP_ID || '1:101379452246:web:8fc923051745f8dfa5baf7',
    apiKey: process.env.FIREBASE_WEB_API_KEY || process.env.VITE_FIREBASE_API_KEY || '',
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'efado-market-hubs-8leju.firebaseapp.com',
    firestoreDatabaseId: process.env.FIREBASE_DATABASE_ID || 'ai-studio-ae55e9a4-6837-4ca3-a2d6-3ec7ce41d18a',
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'efado-market-hubs-8leju.firebasestorage.app',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '101379452246'
  };
}

const cfg = loadFirebaseConfig();

function hasServiceAccount(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT);
}

function getAdminApp() {
  const apps = getApps();
  if (apps.length) {
    return apps[0];
  }

  const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccountRaw) {
    try {
      const trimmed = serviceAccountRaw.trim();
      let serviceAccount: any;
      if (trimmed.startsWith('{')) {
        serviceAccount = JSON.parse(trimmed);
      } else {
        try {
          const decoded = Buffer.from(trimmed, 'base64').toString('utf8');
          serviceAccount = JSON.parse(decoded);
        } catch {
          serviceAccount = JSON.parse(serviceAccountRaw);
        }
      }
      return initializeApp({
        credential: cert(serviceAccount),
        projectId: cfg.projectId
      });
    } catch (err) {
      console.warn('[Server Admin] Failed to parse service account, falling back to projectId:', err);
    }
  }

  return initializeApp({
    projectId: cfg.projectId
  });
}

/**
 * Returns Firebase Admin Auth instance for token verification
 */
export function auth() {
  return getAuth(getAdminApp());
}

let cachedServerLiteDb: ReturnType<typeof getClientFirestore> | null = null;

export function getServerLiteDb() {
  if (cachedServerLiteDb) return cachedServerLiteDb;
  const appName = 'efado-server-client-fallback';
  const existing = getClientApps().find((a) => a.name === appName);
  const clientApp = existing || initializeClientApp(cfg, appName);
  const databaseId = cfg.firestoreDatabaseId || '(default)';
  try {
    cachedServerLiteDb = initializeClientFirestore(
      clientApp,
      {
        ignoreUndefinedProperties: true
      },
      databaseId
    );
  } catch {
    cachedServerLiteDb = getClientFirestore(clientApp, databaseId);
  }
  return cachedServerLiteDb;
}

async function getClientDb() {
  return getServerLiteDb();
}

const CLIENT_FALLBACK_TIMEOUT_MS = 5000;

async function withClientTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Firestore ${label} timed out after ${CLIENT_FALLBACK_TIMEOUT_MS}ms`)),
          CLIENT_FALLBACK_TIMEOUT_MS
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function wrapClientQuery(
  collectionPath: string,
  filters: Array<{ field: string; op: any; value: any }> = [],
  orders: Array<{ field: string; dir: 'asc' | 'desc' }> = [],
  limitCount?: number
) {
  return {
    where(field: string, op: any, value: any) {
      return wrapClientQuery(collectionPath, [...filters, { field, op, value }], orders, limitCount);
    },
    orderBy(field: string, dir: 'asc' | 'desc' = 'asc') {
      return wrapClientQuery(collectionPath, filters, [...orders, { field, dir }], limitCount);
    },
    limit(n: number) {
      return wrapClientQuery(collectionPath, filters, orders, n);
    },
    async get() {
      const clientDb = await getClientDb();
      const colRef = collection(clientDb, collectionPath);
      const constraints: QueryConstraint[] = [];
      for (const f of filters) {
        constraints.push(where(f.field, f.op, f.value));
      }
      for (const o of orders) {
        constraints.push(orderBy(o.field, o.dir));
      }
      if (typeof limitCount === 'number' && limitCount > 0) {
        constraints.push(limit(limitCount));
      }
      const q = constraints.length ? query(colRef, ...constraints) : colRef;
      const snap = await withClientTimeout(getDocs(q), `query(${collectionPath})`);
      const docs = snap.docs.map((d) => ({
        id: d.id,
        exists: true,
        data: () => d.data(),
        ref: {
          _path: `${collectionPath}/${d.id}`,
          async delete() {
            return await withClientTimeout(deleteDoc(d.ref), `delete(${collectionPath}/${d.id})`);
          }
        }
      }));
      return {
        empty: snap.empty,
        size: docs.length,
        docs,
        forEach(cb: (docSnap: any) => void) {
          docs.forEach(cb);
        }
      };
    },
    async add(data: any) {
      const clientDb = await getClientDb();
      const colRef = collection(clientDb, collectionPath);
      const added = await withClientTimeout(addDoc(colRef, data), `add(${collectionPath})`);
      return { id: added.id, path: `${collectionPath}/${added.id}` };
    },
    doc(docId?: string) {
      const generatedId = docId || `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      return createClientDocRef(`${collectionPath}/${generatedId}`);
    }
  };
}

function createClientDocRef(docPath: string) {
  return {
    _path: docPath,
    id: docPath.split('/').pop() || '',
    async get() {
      const clientDb = await getClientDb();
      const d = doc(clientDb, docPath);
      const snap = await withClientTimeout(getDoc(d), `get(${docPath})`);
      return {
        id: snap.id,
        exists: snap.exists(),
        data: () => snap.data()
      };
    },
    async set(data: any, options?: { merge?: boolean }) {
      const clientDb = await getClientDb();
      const d = doc(clientDb, docPath);
      return await withClientTimeout(setDoc(d, data, options || {}), `set(${docPath})`);
    },
    async update(data: any) {
      const clientDb = await getClientDb();
      const d = doc(clientDb, docPath);
      return await withClientTimeout(updateDoc(d, data), `update(${docPath})`);
    },
    async delete() {
      const clientDb = await getClientDb();
      const d = doc(clientDb, docPath);
      return await withClientTimeout(deleteDoc(d), `delete(${docPath})`);
    }
  };
}

/**
 * Creates lazy client SDK adapter for Firestore operations when no service account is provided
 */
function createClientDbAdapter() {
  return {
    doc(docPath: string) {
      return createClientDocRef(docPath);
    },
    collection(collectionPath: string) {
      return wrapClientQuery(collectionPath);
    },
    async runTransaction(updateFn: (tx: any) => Promise<any>) {
      const clientDb = await getClientDb();
      return await withClientTimeout(
        runTransaction(clientDb, async (clientTx) => {
          const txAdapter = {
            async get(docRef: any) {
              const rawDoc = docRef._d || (docRef._path ? doc(clientDb, docRef._path) : docRef);
              const snap = await clientTx.get(rawDoc);
              return {
                id: snap.id,
                exists: snap.exists(),
                data: () => snap.data()
              };
            },
            set(docRef: any, data: any, options?: { merge?: boolean }) {
              const rawDoc = docRef._d || (docRef._path ? doc(clientDb, docRef._path) : docRef);
              return clientTx.set(rawDoc, data, options || {});
            },
            update(docRef: any, data: any) {
              const rawDoc = docRef._d || (docRef._path ? doc(clientDb, docRef._path) : docRef);
              return clientTx.update(rawDoc, data);
            },
            delete(docRef: any) {
              const rawDoc = docRef._d || (docRef._path ? doc(clientDb, docRef._path) : docRef);
              return clientTx.delete(rawDoc);
            }
          };
          return await updateFn(txAdapter);
        }),
        'runTransaction'
      );
    }
  };
}

let useAdminSdkFirestore = false;

/**
 * Singleton Firestore access for backend routes
 */
export function getServerDb(): any {
  if (hasServiceAccount()) {
    try {
      const adminApp = getAdminApp();
      const adminDb = cfg.firestoreDatabaseId
        ? getAdminFirestore(adminApp, cfg.firestoreDatabaseId)
        : getAdminFirestore(adminApp);
      useAdminSdkFirestore = true;
      return adminDb;
    } catch (err) {
      console.warn('[Server Firestore] Admin Firestore init failed, falling back to client adapter:', err);
    }
  }
  useAdminSdkFirestore = false;
  return createClientDbAdapter();
}

export function hasAdminServiceAccount(): boolean {
  return hasServiceAccount();
}

export function getServerTimestamp() {
  try {
    if (useAdminSdkFirestore) {
      return AdminFieldValue.serverTimestamp();
    }
    return clientServerTimestamp();
  } catch {
    return new Date();
  }
}

// ============================================================================
// AUTHENTICATED FIRESTORE REST HELPERS (For zero-SA environments with strict rules)
// ============================================================================
function toFsValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { doubleValue: 0 };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (val instanceof Date) return { timestampValue: val.toISOString() };
  if (Array.isArray(val)) return { arrayValue: { values: val.map(toFsValue) } };
  if (typeof val === 'object') {
    // Handle Firestore serverTimestamp sentinel objects cleanly
    if (val._methodName === 'serverTimestamp' || (val.constructor && val.constructor.name === 'FieldValue')) {
      return { timestampValue: new Date().toISOString() };
    }
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFsValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFsValue(v: any): any {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return Array.isArray(v.arrayValue?.values) ? v.arrayValue.values.map(fromFsValue) : [];
  if ('mapValue' in v) {
    const out: Record<string, any> = {};
    const fields = v.mapValue?.fields || {};
    for (const [k, fv] of Object.entries(fields)) {
      out[k] = fromFsValue(fv);
    }
    return out;
  }
  return null;
}

function fromFsDocument(docJson: any): { id: string; exists: boolean; updateTime?: string; data: () => Record<string, any> } {
  const fullName = String(docJson?.name || '');
  const id = fullName.split('/').pop() || '';
  const fields = docJson?.fields || {};
  const parsed: Record<string, any> = {};
  for (const [k, fv] of Object.entries(fields)) {
    parsed[k] = fromFsValue(fv);
  }
  return {
    id,
    exists: true,
    updateTime: docJson?.updateTime,
    data: () => parsed
  };
}

function fsBaseUrl(): string {
  const dbId = cfg.firestoreDatabaseId || '(default)';
  return `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents`;
}

export function extractBearerToken(req: any): string {
  const hdr = String(req?.headers?.authorization || req?.headers?.Authorization || '').trim();
  return hdr.startsWith('Bearer ') ? hdr.slice(7).trim() : '';
}

export async function authedDocGet(docPath: string, idToken: string): Promise<{ id: string; exists: boolean; updateTime?: string; data: () => Record<string, any> }> {
  if (hasServiceAccount()) {
    const snap = await getServerDb().doc(docPath).get();
    return {
      id: snap.id,
      exists: snap.exists,
      data: () => snap.data() || {}
    };
  }
  const resp = await fetch(`${fsBaseUrl()}/${docPath}`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });
  if (resp.status === 404) {
    return { id: docPath.split('/').pop() || '', exists: false, data: () => ({}) };
  }
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Firestore GET failed (${resp.status}): ${errText}`);
  }
  const json = await resp.json();
  return fromFsDocument(json);
}

export async function authedDocCreate(docPath: string, data: Record<string, any>, idToken: string): Promise<void> {
  if (hasServiceAccount()) {
    await getServerDb().doc(docPath).set(data);
    return;
  }
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) fields[k] = toFsValue(v);
  }
  const resp = await fetch(`${fsBaseUrl()}/${docPath}?currentDocument.exists=false`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields })
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    if (resp.status === 409 || errText.includes('ALREADY_EXISTS')) {
      throw new Error('ALREADY_EXISTS');
    }
    throw new Error(`Firestore CREATE failed (${resp.status}): ${errText}`);
  }
}

export async function authedDocPatch(
  docPath: string,
  patch: Record<string, any>,
  idToken: string,
  expectedUpdateTime?: string
): Promise<void> {
  if (hasServiceAccount()) {
    await getServerDb().doc(docPath).set(patch, { merge: true });
    return;
  }
  const fields: Record<string, any> = {};
  const maskParams = new URLSearchParams();
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) {
      fields[k] = toFsValue(v);
      maskParams.append('updateMask.fieldPaths', k);
    }
  }
  if (expectedUpdateTime) {
    maskParams.set('currentDocument.updateTime', expectedUpdateTime);
  }
  const resp = await fetch(`${fsBaseUrl()}/${docPath}?${maskParams.toString()}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields })
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Firestore PATCH failed (${resp.status}): ${errText}`);
  }
}

export async function authedColWhereEq(
  collectionId: string,
  filters: Array<{ field: string; value: any }>,
  idToken: string,
  limitCount = 20
): Promise<Array<{ id: string; exists: boolean; data: () => Record<string, any> }>> {
  if (hasServiceAccount()) {
    let q: any = getServerDb().collection(collectionId);
    for (const f of filters) {
      q = q.where(f.field, '==', f.value);
    }
    const snap = await q.limit(limitCount).get();
    return snap.docs.map((d: any) => ({ id: d.id, exists: true, data: () => d.data() }));
  }
  const whereClause =
    filters.length === 1
      ? {
          fieldFilter: {
            field: { fieldPath: filters[0].field },
            op: 'EQUAL',
            value: toFsValue(filters[0].value)
          }
        }
      : {
          compositeFilter: {
            op: 'AND',
            filters: filters.map((f) => ({
              fieldFilter: {
                field: { fieldPath: f.field },
                op: 'EQUAL',
                value: toFsValue(f.value)
              }
            }))
          }
        };

  const resp = await fetch(`${fsBaseUrl()}:runQuery`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: whereClause,
        limit: limitCount
      }
    })
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Firestore QUERY failed (${resp.status}): ${errText}`);
  }
  const rows: any[] = await resp.json();
  return rows.filter((r) => Boolean(r?.document)).map((r) => fromFsDocument(r.document));
}
