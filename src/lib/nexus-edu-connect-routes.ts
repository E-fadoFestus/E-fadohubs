import type express from 'express';
import crypto from 'crypto';
import {
  authedDocCreate,
  authedDocPatch,
  getServerDb,
  getServerTimestamp,
} from './server-firestore.js';

function isAdminSdkActive(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT);
}
import { checkRateLimit, maskPhoneNumber, verifyBearerUser } from './wallet-security.js';
import { normalizeNigerianPhoneDigits } from '../constants/jambPinConfig.js';

export type CanonicalEduSector = 'JAMB' | 'WAEC' | 'NECO' | 'POST_UTME' | 'JOB';

export interface NexusGroupTarget {
  sector: CanonicalEduSector;
  sectorLabel: string;
  groupRoomId: 'JAMB' | 'WAEC' | 'NECO' | 'POST-UTME' | 'JOB-CBT';
  groupName: string;
}

export interface NexusEduPinMessageRecord {
  id: string;
  phoneHash: string;
  roomId: string;
  groupRoomId: string;
  sector: CanonicalEduSector;
  sectorLabel: string;
  pinCode: string;
  senderId: string;
  senderName: string;
  content: string;
  msgType: 'cbt_pin';
  source: string;
  createdAtIso: string;
  createdAtMs: number;
}

export interface NexusEduChatAccountRecord {
  id: string;
  phoneHash: string;
  phoneMasked: string;
  emailMasked: string;
  displayName: string;
  uid: string | null;
  personalRoomId: string;
  joinedGroups: string[];
  activeSector: CanonicalEduSector;
  pinMessageIds: string[];
  lastPinCode?: string | null;
  lastSector?: CanonicalEduSector | null;
  linkedAtIso: string;
  updatedAtIso: string;
}

export interface ConnectEduChatResult {
  ok: boolean;
  createdNewChatAccount: boolean;
  personalRoomId: string;
  groupRoomId: string;
  groupName: string;
  sector: CanonicalEduSector;
  sectorLabel: string;
  phoneHash: string;
  phoneMasked: string;
  emailMasked: string;
  displayName: string;
  uid: string | null;
  joinedGroups: string[];
  sessionToken: string;
  messageId?: string;
  pinMessageContent?: string;
  messages: NexusEduPinMessageRecord[];
}

function getClientIp(req: express.Request): string {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
}

function docExists(snap: any): boolean {
  if (!snap) return false;
  return typeof snap.exists === 'function' ? Boolean(snap.exists()) : Boolean(snap.exists);
}

export function normalizeNexusPhoneKey(rawPhone: unknown): string {
  const raw = String(rawPhone || '').trim();
  if (!raw) return '';
  const ng = normalizeNigerianPhoneDigits(raw);
  if (ng && ng.length >= 10) return ng;
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 7) return digits;
  return '';
}

export function hashNexusPhoneKey(phoneKey: string): string {
  return crypto.createHash('sha256').update(String(phoneKey || '').trim()).digest('hex');
}

export function maskEmailAddress(rawEmail: unknown): string {
  const clean = String(rawEmail || '').trim().toLowerCase();
  if (!clean || !clean.includes('@')) return '';
  const [local, domain] = clean.split('@');
  if (!local || !domain) return '';
  const head = local.slice(0, 2);
  return `${head}***@${domain}`;
}

export function resolveEduNexusGroupTarget(rawSector: unknown): NexusGroupTarget {
  const upper = String(rawSector || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (upper.includes('WAEC')) {
    return {
      sector: 'WAEC',
      sectorLabel: 'WAEC',
      groupRoomId: 'WAEC',
      groupName: 'WAEC SSCE Study Group',
    };
  }
  if (upper.includes('NECO')) {
    return {
      sector: 'NECO',
      sectorLabel: 'NECO',
      groupRoomId: 'NECO',
      groupName: 'NECO Exam Prep Group',
    };
  }
  if (upper.includes('POST') || upper.includes('PUTME')) {
    return {
      sector: 'POST_UTME',
      sectorLabel: 'Post-UTME',
      groupRoomId: 'POST-UTME',
      groupName: 'Post-UTME Admissions Hub',
    };
  }
  if (upper.includes('JOB')) {
    return {
      sector: 'JOB',
      sectorLabel: 'Job CBT',
      groupRoomId: 'JOB-CBT',
      groupName: 'Job CBT & Aptitude Hub',
    };
  }
  return {
    sector: 'JAMB',
    sectorLabel: 'JAMB',
    groupRoomId: 'JAMB',
    groupName: 'JAMB CBT Aspirants Hub',
  };
}

function getSessionSecret(): string {
  const configured = String(
    process.env.NEXUS_CHAT_SECRET ||
      process.env.ADMIN_SESSION_SECRET ||
      process.env.PAYSTACK_SECRET_KEY ||
      ''
  ).trim();
  if (configured) return configured;
  return crypto
    .createHash('sha256')
    .update(`${process.cwd()}:efado-nexus-edu-connect-v1`)
    .digest('hex');
}

interface SessionPayload {
  phoneHash: string;
  personalRoomId: string;
  groupRoomId: string;
  uid: string | null;
  iat: number;
  exp: number;
}

export function issueNexusConnectSessionToken(payload: {
  phoneHash: string;
  personalRoomId: string;
  groupRoomId: string;
  uid: string | null;
}): string {
  const now = Date.now();
  const full: SessionPayload = {
    phoneHash: payload.phoneHash,
    personalRoomId: payload.personalRoomId,
    groupRoomId: payload.groupRoomId,
    uid: payload.uid || null,
    iat: now,
    exp: now + 30 * 86_400_000,
  };
  const encoded = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyNexusConnectSessionToken(rawToken: unknown): SessionPayload | null {
  try {
    const token = String(rawToken || '').trim();
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded || !/^[a-f0-9]{64}$/.test(String(decoded.phoneHash || ''))) return null;
    if (!decoded.exp || Date.now() > Number(decoded.exp)) return null;
    return decoded;
  } catch {
    return null;
  }
}

async function resolveExistingEfadoUserByPhoneOrUid(
  db: any,
  params: {
    uid?: string | null;
    phoneKey: string;
    rawPhone: string;
    emailClean: string;
    displayName: string;
    personalRoomId: string;
    groupRoomId: string;
    idToken?: string;
    nowIso: string;
  }
): Promise<{ uid: string | null; existingEmailMasked: string; existingDisplayName: string }> {
  let matchedUid: string | null = params.uid ? String(params.uid).trim() : null;
  let existingData: Record<string, any> | null = null;

  try {
    if (matchedUid) {
      const snap = await db.collection('users').doc(matchedUid).get();
      if (docExists(snap)) {
        existingData = snap.data() || {};
      }
    }

    if (!existingData && params.phoneKey) {
      const byNorm = await db
        .collection('users')
        .where('normalizedPhone', '==', params.phoneKey)
        .limit(2)
        .get();
      if (byNorm?.docs?.length > 0) {
        matchedUid = byNorm.docs[0].id;
        existingData = byNorm.docs[0].data() || {};
      }
    }

    if (!existingData && params.rawPhone) {
      const local11 = params.phoneKey.startsWith('234')
        ? `0${params.phoneKey.slice(3)}`
        : params.rawPhone;
      for (const candidate of Array.from(new Set([params.rawPhone, local11, `+${params.phoneKey}`])).slice(0, 3)) {
        if (!candidate) continue;
        const byPhone = await db
          .collection('users')
          .where('phoneNumber', '==', candidate)
          .limit(2)
          .get();
        if (byPhone?.docs?.length > 0) {
          matchedUid = byPhone.docs[0].id;
          existingData = byPhone.docs[0].data() || {};
          break;
        }
      }
    }

    if (matchedUid) {
      const prevGroups = Array.isArray(existingData?.joinedNexusGroups)
        ? existingData!.joinedNexusGroups
        : [];
      const mergedGroups = Array.from(new Set([...prevGroups, params.groupRoomId])).slice(0, 20);
      const patchPayload: Record<string, any> = {
        normalizedPhone: params.phoneKey,
        nexusChatConnected: true,
        nexusPersonalRoomId: params.personalRoomId,
        joinedNexusGroups: mergedGroups,
        nexusUpdatedAt: params.nowIso,
      };
      if (!existingData?.phoneNumber && params.rawPhone) {
        patchPayload.phoneNumber = params.rawPhone;
      }
      if (!existingData?.email && params.emailClean && params.emailClean.includes('@')) {
        patchPayload.email = params.emailClean;
      }

      if (params.idToken) {
        await authedDocPatch(`users/${matchedUid}`, patchPayload, params.idToken).catch(() => {});
      } else {
        await db.collection('users').doc(matchedUid).set(patchPayload, { merge: true }).catch(() => {});
      }
    }
  } catch {
    // Non-fatal linking fallback — phone-keyed chat account still connects seamlessly
  }

  return {
    uid: matchedUid,
    existingEmailMasked: existingData?.email ? maskEmailAddress(existingData.email) : '',
    existingDisplayName: String(existingData?.displayName || existingData?.fullName || '').trim(),
  };
}

async function fetchPinMessagesByIds(
  db: any,
  msgIds: string[],
  roomFilter?: string
): Promise<NexusEduPinMessageRecord[]> {
  const cleanIds = Array.from(
    new Set(msgIds.filter((id) => /^pinmsg_[a-zA-Z0-9_-]{8,64}$/.test(String(id || '').trim())))
  ).slice(-30);
  if (cleanIds.length === 0) return [];

  const snaps = await Promise.all(
    cleanIds.map((id) => db.collection('edu_nexus_pin_messages').doc(id).get().catch(() => null))
  );
  const out: NexusEduPinMessageRecord[] = [];
  for (const snap of snaps) {
    if (!snap || !docExists(snap)) continue;
    const data = snap.data() as NexusEduPinMessageRecord;
    if (!data || !data.id) continue;
    if (roomFilter && data.roomId !== roomFilter && data.groupRoomId !== roomFilter) continue;
    out.push(data);
  }
  out.sort((a, b) => Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0));
  return out;
}

export async function connectEducationUserToNexusChat(
  db: any,
  params: {
    phone: string;
    email?: string | null;
    name?: string | null;
    sector?: string | null;
    uid?: string | null;
    idToken?: string;
    source?: string;
  }
): Promise<ConnectEduChatResult> {
  const rawPhone = String(params.phone || '').trim().slice(0, 40);
  const phoneKey = normalizeNexusPhoneKey(rawPhone);
  if (!phoneKey) {
    throw new Error('A valid phone number is required to connect your EFADO Chat.');
  }

  const phoneHash = hashNexusPhoneKey(phoneKey);
  const phoneMasked = maskPhoneNumber(rawPhone || phoneKey);
  const emailClean = String(params.email || '').trim().toLowerCase().slice(0, 160);
  const emailMaskedFromInput = maskEmailAddress(emailClean);
  const cleanNameInput = String(params.name || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const groupTarget = resolveEduNexusGroupTarget(params.sector);
  const personalRoomId = `edu-pin-${phoneHash.slice(0, 16)}`;
  const nowIso = new Date().toISOString();

  // 1. Link existing EFADO account if any (single phone key, never duplicate)
  const linkedUser = await resolveExistingEfadoUserByPhoneOrUid(db, {
    uid: params.uid,
    phoneKey,
    rawPhone,
    emailClean,
    displayName: cleanNameInput,
    personalRoomId,
    groupRoomId: groupTarget.groupRoomId,
    idToken: params.idToken,
    nowIso,
  });

  // 2. Get or auto-create deterministic phone-keyed chat account
  const accRef = db.collection('edu_nexus_chat_accounts').doc(phoneHash);
  const existingAccSnap = await accRef.get().catch(() => null);
  const hasExisting = Boolean(existingAccSnap && docExists(existingAccSnap));
  const existingAcc = hasExisting ? (existingAccSnap.data() as NexusEduChatAccountRecord) : null;

  const prevGroups = Array.isArray(existingAcc?.joinedGroups) ? existingAcc!.joinedGroups : [];
  const joinedGroups = Array.from(
    new Set([...prevGroups, personalRoomId, groupTarget.groupRoomId])
  ).slice(0, 20);
  const resolvedDisplayName =
    cleanNameInput && cleanNameInput !== 'Student' && cleanNameInput !== 'EFADO Student'
      ? cleanNameInput
      : existingAcc?.displayName || linkedUser.existingDisplayName || 'EFADO Student';
  const resolvedEmailMasked =
    emailMaskedFromInput || existingAcc?.emailMasked || linkedUser.existingEmailMasked || '';
  const resolvedUid = linkedUser.uid || existingAcc?.uid || null;

  const accountDoc: NexusEduChatAccountRecord = {
    id: phoneHash,
    phoneHash,
    phoneMasked,
    emailMasked: resolvedEmailMasked,
    displayName: resolvedDisplayName,
    uid: resolvedUid,
    personalRoomId,
    joinedGroups,
    activeSector: groupTarget.sector,
    pinMessageIds: Array.isArray(existingAcc?.pinMessageIds) ? existingAcc!.pinMessageIds.slice(-30) : [],
    lastPinCode: existingAcc?.lastPinCode || null,
    lastSector: existingAcc?.lastSector || groupTarget.sector,
    linkedAtIso: existingAcc?.linkedAtIso || nowIso,
    updatedAtIso: nowIso,
  };

  await accRef.set(accountDoc, { merge: true });

  // 3. Best-effort room/group document upserts (when SA SDK or user idToken is available)
  const canWriteAuthedDocs = isAdminSdkActive() || Boolean(params.idToken);
  if (canWriteAuthedDocs) {
    const personalRoomDoc = {
      id: personalRoomId,
      name: 'My EFADO PIN Chat',
      kind: 'Personal PIN & Support Chat',
      ownerPhoneHash: phoneHash,
      memberUids: resolvedUid ? [resolvedUid] : [],
      sector: groupTarget.sector,
      updatedAtIso: nowIso,
    };
    const groupMetaPatch = {
      id: groupTarget.groupRoomId,
      name: groupTarget.groupName,
      category: 'Education & CBT',
      updatedAtIso: nowIso,
    };
    if (params.idToken && !isAdminSdkActive()) {
      await authedDocPatch(`chats/${personalRoomId}`, personalRoomDoc, params.idToken).catch(async () => {
        await authedDocCreate(`chats/${personalRoomId}`, personalRoomDoc, params.idToken!).catch(() => {});
      });
      await authedDocPatch(`chats/${groupTarget.groupRoomId}`, groupMetaPatch, params.idToken).catch(() => {});
    } else {
      await db.collection('chats').doc(personalRoomId).set(personalRoomDoc, { merge: true }).catch(() => {});
      await db.collection('chats').doc(groupTarget.groupRoomId).set(groupMetaPatch, { merge: true }).catch(() => {});
    }
  }

  const sessionToken = issueNexusConnectSessionToken({
    phoneHash,
    personalRoomId,
    groupRoomId: groupTarget.groupRoomId,
    uid: resolvedUid,
  });

  const messages = await fetchPinMessagesByIds(db, accountDoc.pinMessageIds);

  return {
    ok: true,
    createdNewChatAccount: !hasExisting,
    personalRoomId,
    groupRoomId: groupTarget.groupRoomId,
    groupName: groupTarget.groupName,
    sector: groupTarget.sector,
    sectorLabel: groupTarget.sectorLabel,
    phoneHash,
    phoneMasked,
    emailMasked: resolvedEmailMasked,
    displayName: resolvedDisplayName,
    uid: resolvedUid,
    joinedGroups,
    sessionToken,
    messages,
  };
}

export async function sendPinToNexusChat(
  db: any,
  params: {
    phone: string;
    email?: string | null;
    name?: string | null;
    sector?: string | null;
    pin: string;
    uid?: string | null;
    idToken?: string;
    source?: string;
  }
): Promise<ConnectEduChatResult> {
  const connected = await connectEducationUserToNexusChat(db, {
    phone: params.phone,
    email: params.email,
    name: params.name,
    sector: params.sector,
    uid: params.uid,
    idToken: params.idToken,
    source: params.source,
  });

  const cleanPin = String(params.pin || '').trim().toUpperCase().slice(0, 64);
  if (!cleanPin) {
    return connected;
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const msgDigest = crypto
    .createHash('sha256')
    .update(`${connected.phoneHash}:${cleanPin}`)
    .digest('hex')
    .slice(0, 24);
  const msgId = `pinmsg_${msgDigest}`;
  const exactContent = `Your EFADO CBT PIN is: ${cleanPin} — Tap to Activate`;

  const pinMsgDoc: NexusEduPinMessageRecord = {
    id: msgId,
    phoneHash: connected.phoneHash,
    roomId: connected.personalRoomId,
    groupRoomId: connected.groupRoomId,
    sector: connected.sector,
    sectorLabel: connected.sectorLabel,
    pinCode: cleanPin,
    senderId: 'efado_cbt_desk',
    senderName: 'EFADO CBT PIN Desk',
    content: exactContent,
    msgType: 'cbt_pin',
    source: String(params.source || 'EDUCATION_BUY_PIN').slice(0, 40),
    createdAtIso: nowIso,
    createdAtMs: nowMs,
  };

  // Persist idempotently in edu_nexus_pin_messages + update account index
  const msgRef = db.collection('edu_nexus_pin_messages').doc(msgId);
  const existingMsgSnap = await msgRef.get().catch(() => null);
  const isAlreadyStored = Boolean(existingMsgSnap && docExists(existingMsgSnap));
  if (!isAlreadyStored) {
    await msgRef.set(pinMsgDoc);
  }

  const accRef = db.collection('edu_nexus_chat_accounts').doc(connected.phoneHash);
  const accSnap = await accRef.get().catch(() => null);
  const existingIds: string[] =
    accSnap && docExists(accSnap) && Array.isArray(accSnap.data()?.pinMessageIds)
      ? accSnap.data().pinMessageIds
      : [];
  const nextIds = Array.from(new Set([...existingIds, msgId])).slice(-30);

  await accRef.set(
    {
      pinMessageIds: nextIds,
      lastPinCode: cleanPin,
      lastSector: connected.sector,
      updatedAtIso: nowIso,
    },
    { merge: true }
  );

  // Best-effort mirror to gist_chat_messages so live signed-in chat listeners see it too
  if (isAdminSdkActive() || params.idToken) {
    const mirrorPayload = {
      id: msgId,
      roomId: connected.personalRoomId,
      senderId: params.idToken && connected.uid ? connected.uid : 'efado_cbt_desk',
      senderName: 'EFADO CBT PIN Desk',
      content: exactContent,
      msgType: 'cbt_pin',
      pinCode: cleanPin,
      sector: connected.sector,
      sectorLabel: connected.sectorLabel,
      createdAtIso: nowIso,
      createdAtMs: nowMs,
      timestamp: getServerTimestamp(),
    };
    if (params.idToken && !isAdminSdkActive()) {
      await authedDocCreate(`gist_chat_messages/${msgId}`, mirrorPayload, params.idToken).catch(() => {});
    } else {
      await db.collection('gist_chat_messages').doc(msgId).set(mirrorPayload, { merge: true }).catch(() => {});
    }
  }

  const messages = await fetchPinMessagesByIds(db, nextIds);

  return {
    ...connected,
    messageId: msgId,
    pinMessageContent: exactContent,
    messages,
  };
}

export function registerNexusEduConnectRoutes(app: express.Express): void {
  // 1. Connect same phone + email to EFADO Nexus Chat + Education/CBT Group (auto-creates if missing, never duplicates)
  app.post('/api/nexus/connect-chat', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`nexus_connect_chat_${ip}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Please try again in ${rate.retryAfterSec}s.`,
        });
      }

      const phone = String(req.body?.phone || '').trim().slice(0, 40);
      const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);
      const name = String(req.body?.name || '').trim().slice(0, 120);
      const sector = String(req.body?.sector || 'JAMB').trim().slice(0, 40);
      const pin = String(req.body?.pin || '').trim().toUpperCase().slice(0, 64);
      const source = String(req.body?.source || 'CONNECT_MY_CHAT').trim().slice(0, 40);

      if (!normalizeNexusPhoneKey(phone)) {
        return res.status(400).json({
          ok: false,
          message: 'Please enter a valid phone number to connect your EFADO Chat.',
        });
      }

      const authHeader = String(req.headers.authorization || '').trim();
      const idToken = authHeader.toLowerCase().startsWith('bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
      const verifiedUser = await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();

      const result = pin
        ? await sendPinToNexusChat(db, {
            phone,
            email,
            name,
            sector,
            pin,
            uid: verifiedUser?.uid || null,
            idToken,
            source,
          })
        : await connectEducationUserToNexusChat(db, {
            phone,
            email,
            name,
            sector,
            uid: verifiedUser?.uid || null,
            idToken,
            source,
          });

      return res.json(result);
    } catch (err: any) {
      console.error('[Nexus Connect Chat Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not link EFADO Chat right now. Please try again.',
      });
    }
  });

  // 2. Deliver CBT PIN to EFADO Nexus Chat as interactive message
  app.post('/api/nexus/send-pin-to-chat', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`nexus_send_pin_${ip}`, 30, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({
          ok: false,
          message: `Too many requests. Please try again in ${rate.retryAfterSec}s.`,
        });
      }

      const phone = String(req.body?.phone || '').trim().slice(0, 40);
      const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);
      const name = String(req.body?.name || '').trim().slice(0, 120);
      const sector = String(req.body?.sector || 'JAMB').trim().slice(0, 40);
      const pin = String(req.body?.pin || '').trim().toUpperCase().slice(0, 64);
      const source = String(req.body?.source || 'PIN_DELIVERY').trim().slice(0, 40);

      if (!normalizeNexusPhoneKey(phone)) {
        return res.status(400).json({ ok: false, message: 'Valid phone number is required.' });
      }
      if (!pin || pin.length < 6) {
        return res.status(400).json({ ok: false, message: 'Valid PIN is required.' });
      }

      const authHeader = String(req.headers.authorization || '').trim();
      const idToken = authHeader.toLowerCase().startsWith('bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
      const verifiedUser = await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();

      const result = await sendPinToNexusChat(db, {
        phone,
        email,
        name,
        sector,
        pin,
        uid: verifiedUser?.uid || null,
        idToken,
        source,
      });

      return res.json(result);
    } catch (err: any) {
      console.error('[Nexus Send PIN To Chat Error]', err?.message || err);
      return res.status(500).json({
        ok: false,
        message: 'Could not deliver PIN to EFADO Chat.',
      });
    }
  });

  // 3. Get connected chat account (authenticated via signed Nexus sessionToken or Firebase Bearer user)
  app.get('/api/nexus/chat-account', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`nexus_chat_account_${ip}`, 60, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: `Too many requests.` });
      }

      const tokenRaw = req.headers['x-nexus-connect-token'] || req.query.token || '';
      const session = verifyNexusConnectSessionToken(tokenRaw);
      const verifiedUser = session ? null : await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();

      let phoneHash = session?.phoneHash || '';
      if (!phoneHash && verifiedUser?.uid) {
        const uSnap = await db.collection('users').doc(verifiedUser.uid).get().catch(() => null);
        const uData = uSnap && docExists(uSnap) ? uSnap.data() : null;
        const phoneKey = normalizeNexusPhoneKey(uData?.normalizedPhone || uData?.phoneNumber || uData?.phone || '');
        if (phoneKey) phoneHash = hashNexusPhoneKey(phoneKey);
      }

      if (!phoneHash) {
        return res.status(401).json({ ok: false, message: 'Nexus Chat session token or sign-in required.' });
      }

      const accSnap = await db.collection('edu_nexus_chat_accounts').doc(phoneHash).get().catch(() => null);
      if (!accSnap || !docExists(accSnap)) {
        return res.status(404).json({ ok: false, message: 'No connected EFADO Chat account found yet.' });
      }

      const acc = accSnap.data() as NexusEduChatAccountRecord;
      const groupTarget = resolveEduNexusGroupTarget(acc.activeSector || 'JAMB');
      const messages = await fetchPinMessagesByIds(db, acc.pinMessageIds || []);

      return res.json({
        ok: true,
        account: {
          phoneHash: acc.phoneHash,
          phoneMasked: acc.phoneMasked,
          emailMasked: acc.emailMasked,
          displayName: acc.displayName,
          personalRoomId: acc.personalRoomId,
          joinedGroups: acc.joinedGroups || [],
          groupRoomId: groupTarget.groupRoomId,
          groupName: groupTarget.groupName,
          lastPinCode: acc.lastPinCode || null,
          lastSector: acc.lastSector || null,
          linkedAtIso: acc.linkedAtIso,
          updatedAtIso: acc.updatedAtIso,
        },
        messages,
      });
    } catch (err: any) {
      console.error('[Nexus Chat Account Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load chat account.' });
    }
  });

  // 4. Fetch PIN messages for a Nexus Connect room (authenticated via signed sessionToken or Firebase Bearer user)
  app.get('/api/nexus/pin-chat-messages', async (req: express.Request, res: express.Response) => {
    try {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`nexus_pin_msgs_${ip}`, 90, 60_000);
      if (!rate.allowed) {
        return res.status(429).json({ ok: false, message: 'Too many requests.' });
      }

      const tokenRaw = req.headers['x-nexus-connect-token'] || req.query.token || '';
      const session = verifyNexusConnectSessionToken(tokenRaw);
      const verifiedUser = session ? null : await verifyBearerUser(req).catch(() => null);
      const db = getServerDb();

      let phoneHash = session?.phoneHash || '';
      if (!phoneHash && verifiedUser?.uid) {
        const uSnap = await db.collection('users').doc(verifiedUser.uid).get().catch(() => null);
        const uData = uSnap && docExists(uSnap) ? uSnap.data() : null;
        const phoneKey = normalizeNexusPhoneKey(uData?.normalizedPhone || uData?.phoneNumber || uData?.phone || '');
        if (phoneKey) phoneHash = hashNexusPhoneKey(phoneKey);
      }

      if (!phoneHash) {
        return res.json({ ok: true, messages: [] });
      }

      const accSnap = await db.collection('edu_nexus_chat_accounts').doc(phoneHash).get().catch(() => null);
      if (!accSnap || !docExists(accSnap)) {
        return res.json({ ok: true, messages: [] });
      }

      const acc = accSnap.data() as NexusEduChatAccountRecord;
      const roomFilter = String(req.query.roomId || '').trim();
      const messages = await fetchPinMessagesByIds(
        db,
        acc.pinMessageIds || [],
        roomFilter && roomFilter !== acc.personalRoomId ? roomFilter : undefined
      );

      return res.json({
        ok: true,
        personalRoomId: acc.personalRoomId,
        joinedGroups: acc.joinedGroups || [],
        messages,
      });
    } catch (err: any) {
      console.error('[Nexus Pin Chat Messages Error]', err?.message || err);
      return res.status(500).json({ ok: false, message: 'Could not load PIN chat messages.' });
    }
  });
}
