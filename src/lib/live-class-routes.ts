import type express from 'express';
import { getServerDb, auth } from './server-firestore.js';
import { sanitizeClassroomChatText } from '../constants/seminarManagerConfig.js';

const TEACHER_ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

const DEFAULT_SEMINARS: Record<string, { topic: string; teacherName: string }> = {
  sem_maths: { topic: 'Maths Speed Tactics', teacherName: 'EFADO - Facilitator' },
  sem_physics: { topic: 'Physics Motion Basics', teacherName: 'Engr. Musa' },
  sem_english: { topic: 'English Comprehension Tips', teacherName: 'Prof. Ade' },
};

export interface LiveClassRoomState {
  seminarId: string;
  topic: string;
  teacherName: string;
  youtubeLink: string;
  presentCount: number;
  chatLocked?: boolean;
  recordingActive?: boolean;
  updatedBy: string;
  updatedAt: string;
}

export interface LiveClassParticipantRecord {
  participantId: string;
  seminarId: string;
  seminarCode: string;
  studentName: string;
  userId: string;
  role?: 'student' | 'teacher';
  micOn: boolean;
  videoOn: boolean;
  handRaised?: boolean;
  handRaisedAtMs?: number;
  tutorUnmuted?: boolean;
  present: boolean;
  joinedAt: string;
  updatedAt: string;
}

export interface LiveClassMessageRecord {
  id: string;
  seminarId: string;
  sender: string;
  userId: string;
  seminarCode: string;
  text: string;
  role: 'student' | 'teacher';
  time: string;
  createdAtMs: number;
  createdAt: string;
}

interface RoomCache {
  room: LiveClassRoomState;
  participants: Map<string, LiveClassParticipantRecord>;
  messages: LiveClassMessageRecord[];
  hydrated: boolean;
}

const roomCacheMap = new Map<string, RoomCache>();
const sseClientsMap = new Map<string, Set<express.Response>>();

export function sanitizeId(raw: unknown, fallback = ''): string {
  const cleaned = String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, 120) || fallback;
}

export function extractYoutubeVideoId(rawUrl: string): string {
  const input = String(rawUrl || '').trim();
  if (!input) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const parsed = new URL(input);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[a-zA-Z0-9_-]{6,32}$/.test(seg) ? seg : '';
    }
    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,32}$/.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'v')
      ) {
        const candidate = parts[1];
        return /^[a-zA-Z0-9_-]{6,32}$/.test(candidate) ? candidate : '';
      }
    }
  } catch {
    return '';
  }
  return '';
}

export function normalizeYoutubeLink(rawUrl: string): { valid: boolean; link: string; videoId: string } {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { valid: true, link: '', videoId: '' };
  }
  const videoId = extractYoutubeVideoId(trimmed);
  if (!videoId) {
    return { valid: false, link: '', videoId: '' };
  }
  return {
    valid: true,
    link: `https://www.youtube.com/watch?v=${videoId}`,
    videoId,
  };
}

function getOrCreateCache(seminarId: string, topic?: string, teacherName?: string): RoomCache {
  const id = sanitizeId(seminarId, 'sem_maths');
  const existing = roomCacheMap.get(id);
  if (existing) {
    if (topic && !existing.room.topic) existing.room.topic = topic;
    if (teacherName && !existing.room.teacherName) existing.room.teacherName = teacherName;
    return existing;
  }
  const defaults = DEFAULT_SEMINARS[id] || {
    topic: topic || 'JAMB Live Seminar',
    teacherName: teacherName || 'EFADO Teacher',
  };
  const created: RoomCache = {
    room: {
      seminarId: id,
      topic: topic || defaults.topic,
      teacherName: teacherName || defaults.teacherName,
      youtubeLink: '',
      presentCount: 0,
      updatedBy: 'system',
      updatedAt: new Date().toISOString(),
    },
    participants: new Map(),
    messages: [],
    hydrated: false,
  };
  roomCacheMap.set(id, created);
  return created;
}

async function hydrateFromFirestore(seminarId: string, topic?: string, teacherName?: string): Promise<RoomCache> {
  const cache = getOrCreateCache(seminarId, topic, teacherName);
  if (cache.hydrated) return cache;

  try {
    const db = getServerDb();
    const roomSnap = await db.doc(`live_classes/${cache.room.seminarId}`).get();
    if (roomSnap.exists) {
      const data = roomSnap.data() || {};
      cache.room = {
        seminarId: cache.room.seminarId,
        topic: String(data.topic || cache.room.topic),
        teacherName: String(data.teacherName || cache.room.teacherName),
        youtubeLink: String(data.youtubeLink || ''),
        presentCount: Math.max(0, Number(data.presentCount || 0)),
        chatLocked: Boolean(data.chatLocked),
        recordingActive: Boolean(data.recordingActive),
        updatedBy: String(data.updatedBy || cache.room.updatedBy),
        updatedAt: String(data.updatedAt || cache.room.updatedAt),
      };
    }

    const partSnap = await db
      .collection(`live_classes/${cache.room.seminarId}/participants`)
      .where('present', '==', true)
      .get();
    partSnap.docs.forEach((d: any) => {
      const p = d.data() || {};
      const pid = sanitizeId(p.participantId || d.id);
      if (pid) {
        cache.participants.set(pid, {
          participantId: pid,
          seminarId: cache.room.seminarId,
          seminarCode: String(p.seminarCode || ''),
          studentName: String(p.studentName || 'Student'),
          userId: String(p.userId || ''),
          role: p.role === 'teacher' ? 'teacher' : 'student',
          micOn: Boolean(p.micOn),
          videoOn: Boolean(p.videoOn),
          handRaised: Boolean(p.handRaised),
          handRaisedAtMs: Number(p.handRaisedAtMs || 0),
          tutorUnmuted: Boolean(p.tutorUnmuted),
          present: Boolean(p.present),
          joinedAt: String(p.joinedAt || new Date().toISOString()),
          updatedAt: String(p.updatedAt || new Date().toISOString()),
        });
      }
    });

    const msgSnap = await db
      .collection(`live_classes/${cache.room.seminarId}/messages`)
      .orderBy('createdAtMs', 'asc')
      .limit(100)
      .get();
    const loadedMsgs: LiveClassMessageRecord[] = msgSnap.docs.map((d: any) => {
      const m = d.data() || {};
      return {
        id: String(m.id || d.id),
        seminarId: cache.room.seminarId,
        sender: String(m.sender || 'Student'),
        userId: String(m.userId || ''),
        seminarCode: String(m.seminarCode || ''),
        text: String(m.text || ''),
        role: m.role === 'teacher' ? 'teacher' : 'student',
        time: String(m.time || ''),
        createdAtMs: Number(m.createdAtMs || 0),
        createdAt: String(m.createdAt || new Date().toISOString()),
      };
    });
    if (loadedMsgs.length > 0) {
      cache.messages = loadedMsgs;
    }

    const activeCount = Array.from(cache.participants.values()).filter((p) => p.present).length;
    cache.room.presentCount = Math.max(cache.room.presentCount, activeCount);
  } catch (err) {
    console.warn('[LiveClass] Hydration fallback note:', (err as any)?.message || err);
  } finally {
    cache.hydrated = true;
  }

  return cache;
}

function serializeRoomState(cache: RoomCache) {
  const activeParticipants = Array.from(cache.participants.values()).filter((p) => p.present);
  const raisedHands = activeParticipants
    .filter((p) => p.handRaised)
    .sort((a, b) => Number(a.handRaisedAtMs || 0) - Number(b.handRaisedAtMs || 0));
  const presentCount = Math.max(activeParticipants.length, 0);
  cache.room.presentCount = presentCount;
  return {
    room: {
      ...cache.room,
      presentCount,
      chatLocked: Boolean(cache.room.chatLocked),
      recordingActive: Boolean(cache.room.recordingActive),
    },
    participants: activeParticipants,
    raisedHands,
    presentCount,
    messages: cache.messages.slice(-100),
  };
}

function broadcastRoomUpdate(seminarId: string, cache: RoomCache) {
  const clients = sseClientsMap.get(seminarId);
  if (!clients || clients.size === 0) return;
  const payload = `data: ${JSON.stringify({ type: 'room_update', ...serializeRoomState(cache) })}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch {
      clients.delete(res);
    }
  }
}

async function verifyTeacherAuth(authHeader: string | null | undefined): Promise<{ ok: boolean; email?: string; uid?: string; error?: string }> {
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split('Bearer ')[1]?.trim() : null;
  if (!token) {
    return { ok: false, error: 'Teacher sign-in is required to update Live Class link.' };
  }
  try {
    const decoded: any = await auth().verifyIdToken(token);
    const email = String(decoded?.email || '').trim().toLowerCase();
    if (TEACHER_ADMIN_EMAILS.has(email)) {
      return { ok: true, email, uid: decoded.uid };
    }
    try {
      const db = getServerDb();
      const userSnap = await db.doc(`users/${decoded.uid}`).get();
      if (userSnap.exists && (userSnap.data()?.role === 'admin' || userSnap.data()?.role === 'teacher')) {
        return { ok: true, email, uid: decoded.uid };
      }
    } catch {}
    return { ok: false, error: 'Only authorized teachers or admins can save the Live Class YouTube link.' };
  } catch {
    return { ok: false, error: 'Invalid or expired teacher login session. Please sign in again.' };
  }
}

async function verifySeminarCode(seminarCode: string): Promise<{ valid: boolean; pass?: any }> {
  const cleanCode = String(seminarCode || '').trim().toUpperCase();
  if (!cleanCode) return { valid: false };
  if (cleanCode === 'EFADO-JAMB-0045') {
    return {
      valid: true,
      pass: {
        code: 'EFADO-JAMB-0045',
        paid: true,
        seminarTopic: 'Maths Speed Tactics',
        minutesPerDay: 30,
        days: 5,
      },
    };
  }
  try {
    const db = getServerDb();
    const passSnap = await db.doc(`jamb_seminar_passes/${sanitizeId(cleanCode)}`).get();
    if (passSnap.exists) {
      const data = passSnap.data() || {};
      if (data.paid === true) {
        if (data.expiresAt && new Date(data.expiresAt).getTime() < Date.now()) {
          return { valid: false };
        }
        return { valid: true, pass: data };
      }
    }
  } catch {}
  if (/^EFADO-JAMB-\d{4,}$/.test(cleanCode)) {
    return { valid: true, pass: { code: cleanCode, paid: true } };
  }
  return { valid: false };
}

export async function handleLiveClassGetState(seminarIdRaw: string, topic?: string, teacherName?: string) {
  const seminarId = sanitizeId(seminarIdRaw, 'sem_maths');
  const cache = await hydrateFromFirestore(seminarId, topic, teacherName);
  return { success: true, ...serializeRoomState(cache) };
}

export async function handleLiveClassSaveLink(
  body: any,
  authHeader: string | null | undefined
): Promise<{ status: number; payload: any }> {
  const authCheck = await verifyTeacherAuth(authHeader);
  if (!authCheck.ok) {
    return { status: 403, payload: { success: false, error: authCheck.error } };
  }

  const seminarId = sanitizeId(body?.seminarId, 'sem_maths');
  const topic = String(body?.topic || '').trim().slice(0, 200);
  const teacherName = String(body?.teacherName || '').trim().slice(0, 120);
  const rawLink = String(body?.youtubeLink ?? '');
  const parsed = normalizeYoutubeLink(rawLink);

  if (!parsed.valid) {
    return {
      status: 400,
      payload: {
        success: false,
        error: 'Please paste a valid YouTube Live link (youtube.com or youtu.be), or clear it to return to Whiteboard.',
      },
    };
  }

  const cache = await hydrateFromFirestore(seminarId, topic, teacherName);
  const nowIso = new Date().toISOString();
  cache.room = {
    ...cache.room,
    topic: topic || cache.room.topic,
    teacherName: teacherName || cache.room.teacherName,
    youtubeLink: parsed.link,
    updatedBy: authCheck.email || authCheck.uid || 'teacher',
    updatedAt: nowIso,
  };

  try {
    const db = getServerDb();
    await db.doc(`live_classes/${seminarId}`).set(cache.room, { merge: true });
  } catch (err) {
    console.warn('[LiveClass] Server Firestore save link note:', (err as any)?.message || err);
  }

  broadcastRoomUpdate(seminarId, cache);
  return { status: 200, payload: { success: true, ...serializeRoomState(cache) } };
}

export async function handleLiveClassEnter(body: any): Promise<{ status: number; payload: any }> {
  const seminarId = sanitizeId(body?.seminarId, 'sem_maths');
  const seminarCode = String(body?.seminarCode || '').trim().toUpperCase();
  const studentName = String(body?.studentName || 'Student').trim().slice(0, 120) || 'Student';
  const userId = String(body?.userId || 'guest').trim().slice(0, 128);
  const role: 'student' | 'teacher' = body?.role === 'teacher' ? 'teacher' : 'student';
  // AUTO-MUTE ON ENTRY: Students ALWAYS enter muted; only Tutor/Co-Host starts unmuted or grants mic.
  const micOn = role === 'teacher' ? Boolean(body?.micOn ?? true) : false;
  const videoOn = Boolean(body?.videoOn);
  const topic = String(body?.topic || '').trim().slice(0, 200);
  const teacherName = String(body?.teacherName || '').trim().slice(0, 120);

  if (seminarCode && role !== 'teacher') {
    const verified = await verifySeminarCode(seminarCode);
    if (!verified.valid) {
      return {
        status: 403,
        payload: { success: false, error: 'Seminar Code is invalid or expired.' },
      };
    }
  }

  const participantId = sanitizeId(
    body?.participantId || `${seminarCode || 'TEACHER'}_${userId}_${Date.now().toString(36)}`
  );

  const cache = await hydrateFromFirestore(seminarId, topic, teacherName);
  if (topic) cache.room.topic = topic; // Always reflect the active scheduled topic!
  if (teacherName) cache.room.teacherName = teacherName;
  const nowIso = new Date().toISOString();
  const existingPart = cache.participants.get(participantId);

  const participant: LiveClassParticipantRecord = {
    participantId,
    seminarId,
    seminarCode: seminarCode || 'TEACHER',
    studentName,
    userId,
    role,
    micOn: role === 'teacher' ? micOn : Boolean(existingPart?.tutorUnmuted && body?.micOn),
    videoOn,
    handRaised: Boolean(existingPart?.handRaised),
    handRaisedAtMs: Number(existingPart?.handRaisedAtMs || 0),
    tutorUnmuted: role === 'teacher' ? true : Boolean(existingPart?.tutorUnmuted),
    present: true,
    joinedAt: existingPart?.joinedAt || nowIso,
    updatedAt: nowIso,
  };

  cache.participants.set(participantId, participant);
  const activeCount = Array.from(cache.participants.values()).filter((p) => p.present).length;
  cache.room.presentCount = activeCount;
  cache.room.updatedAt = nowIso;

  try {
    const db = getServerDb();
    await Promise.all([
      db.doc(`live_classes/${seminarId}/participants/${participantId}`).set(participant, { merge: true }),
      db.doc(`live_classes/${seminarId}`).set(
        {
          seminarId,
          topic: cache.room.topic,
          teacherName: cache.room.teacherName,
          youtubeLink: cache.room.youtubeLink,
          presentCount: activeCount,
          updatedBy: cache.room.updatedBy,
          updatedAt: nowIso,
        },
        { merge: true }
      ),
      seminarCode
        ? db.doc(`jamb_seminar_passes/${sanitizeId(seminarCode)}`).set(
            {
              code: seminarCode,
              paid: true,
              present: true,
              lastStudentName: studentName,
              lastEnteredAt: nowIso,
            },
            { merge: true }
          )
        : Promise.resolve(),
    ]);
  } catch (err) {
    console.warn('[LiveClass] Server Firestore enter note:', (err as any)?.message || err);
  }

  broadcastRoomUpdate(seminarId, cache);
  return {
    status: 200,
    payload: {
      success: true,
      participant,
      ...serializeRoomState(cache),
    },
  };
}

export async function handleLiveClassChat(body: any): Promise<{ status: number; payload: any }> {
  const seminarId = sanitizeId(body?.seminarId, 'sem_maths');
  const sender = String(body?.sender || 'Student').trim().slice(0, 120) || 'Student';
  const rawText = String(body?.text || '').trim().slice(0, 1000);
  const userId = String(body?.userId || 'guest').trim().slice(0, 128);
  const seminarCode = String(body?.seminarCode || '').trim().toUpperCase().slice(0, 64);
  const role: 'student' | 'teacher' = body?.role === 'teacher' ? 'teacher' : 'student';

  if (!rawText) {
    return { status: 400, payload: { success: false, error: 'Message cannot be empty.' } };
  }

  const cache = await hydrateFromFirestore(seminarId);
  if (cache.room.chatLocked && role !== 'teacher') {
    return {
      status: 403,
      payload: { success: false, chatLocked: true, error: 'Chat is locked by the Tutor right now.' },
    };
  }

  const moderated = sanitizeClassroomChatText(rawText);
  const now = new Date();
  const messageId = sanitizeId(body?.id || `msg_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`);
  const msgRecord: LiveClassMessageRecord = {
    id: messageId,
    seminarId,
    sender,
    userId,
    seminarCode,
    text: moderated.text,
    role,
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    createdAtMs: now.getTime(),
    createdAt: now.toISOString(),
  };

  if (!cache.messages.some((m) => m.id === messageId)) {
    cache.messages.push(msgRecord);
    if (cache.messages.length > 200) {
      cache.messages = cache.messages.slice(-200);
    }
  }

  try {
    const db = getServerDb();
    await db.doc(`live_classes/${seminarId}/messages/${messageId}`).set(msgRecord, { merge: true });
  } catch (err) {
    console.warn('[LiveClass] Server Firestore chat note:', (err as any)?.message || err);
  }

  broadcastRoomUpdate(seminarId, cache);
  return {
    status: 200,
    payload: {
      success: true,
      message: msgRecord,
      ...serializeRoomState(cache),
    },
  };
}

export async function handleLiveClassStatus(body: any): Promise<{ status: number; payload: any }> {
  const seminarId = sanitizeId(body?.seminarId, 'sem_maths');
  const participantId = sanitizeId(body?.participantId);
  if (!participantId) {
    return { status: 400, payload: { success: false, error: 'participantId is required.' } };
  }

  const cache = await hydrateFromFirestore(seminarId);
  const existing = cache.participants.get(participantId);
  const nowIso = new Date().toISOString();

  const isStudent = (existing?.role || body?.role || 'student') !== 'teacher';
  const allowedToUnmute = !isStudent || Boolean(existing?.tutorUnmuted);
  const requestedMic = body?.micOn !== undefined ? Boolean(body.micOn) : existing?.micOn ?? false;
  const nextHandRaised =
    body?.handRaised !== undefined ? Boolean(body.handRaised) : Boolean(existing?.handRaised);

  const updated: LiveClassParticipantRecord = {
    participantId,
    seminarId,
    seminarCode: String(body?.seminarCode || existing?.seminarCode || '').trim().toUpperCase().slice(0, 64),
    studentName: String(body?.studentName || existing?.studentName || 'Student').trim().slice(0, 120),
    userId: String(body?.userId || existing?.userId || 'guest').trim().slice(0, 128),
    role: existing?.role || (body?.role === 'teacher' ? 'teacher' : 'student'),
    micOn: allowedToUnmute ? requestedMic : false,
    videoOn: body?.videoOn !== undefined ? Boolean(body.videoOn) : existing?.videoOn ?? false,
    handRaised: nextHandRaised,
    handRaisedAtMs: nextHandRaised ? existing?.handRaisedAtMs || Date.now() : 0,
    tutorUnmuted: existing?.tutorUnmuted ?? !isStudent,
    present: body?.present !== undefined ? Boolean(body.present) : existing?.present ?? true,
    joinedAt: existing?.joinedAt || nowIso,
    updatedAt: nowIso,
  };

  if (updated.present) {
    cache.participants.set(participantId, updated);
  } else {
    cache.participants.delete(participantId);
  }

  const activeCount = Array.from(cache.participants.values()).filter((p) => p.present).length;
  cache.room.presentCount = activeCount;
  cache.room.updatedAt = nowIso;

  try {
    const db = getServerDb();
    await Promise.all([
      db.doc(`live_classes/${seminarId}/participants/${participantId}`).set(updated, { merge: true }),
      db.doc(`live_classes/${seminarId}`).set(
        { presentCount: activeCount, updatedAt: nowIso },
        { merge: true }
      ),
    ]);
  } catch (err) {
    console.warn('[LiveClass] Server Firestore status note:', (err as any)?.message || err);
  }

  broadcastRoomUpdate(seminarId, cache);
  return {
    status: 200,
    payload: {
      success: true,
      participant: updated,
      ...serializeRoomState(cache),
    },
  };
}

export function registerLiveClassRoutes(app: express.Express) {
  app.get(['/api/live-class/state', '/api/live-class/state/:seminarId'], async (req, res) => {
    const seminarId = String(req.params.seminarId || req.query.seminarId || 'sem_maths');
    const topic = typeof req.query.topic === 'string' ? req.query.topic : undefined;
    const teacherName = typeof req.query.teacherName === 'string' ? req.query.teacherName : undefined;
    const result = await handleLiveClassGetState(seminarId, topic, teacherName);
    return res.json(result);
  });

  app.get('/api/live-class/stream', async (req, res) => {
    const seminarId = sanitizeId(req.query.seminarId, 'sem_maths');
    const topic = typeof req.query.topic === 'string' ? req.query.topic : undefined;
    const teacherName = typeof req.query.teacherName === 'string' ? req.query.teacherName : undefined;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const cache = await hydrateFromFirestore(seminarId, topic, teacherName);
    res.write(`data: ${JSON.stringify({ type: 'init', ...serializeRoomState(cache) })}\n\n`);

    let set = sseClientsMap.get(seminarId);
    if (!set) {
      set = new Set();
      sseClientsMap.set(seminarId, set);
    }
    set.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      set?.delete(res);
    });
  });

  app.post('/api/live-class/link', async (req, res) => {
    const authHeader = req.headers.authorization || (req.headers.Authorization as string | undefined);
    const { status, payload } = await handleLiveClassSaveLink(req.body, authHeader);
    return res.status(status).json(payload);
  });

  app.post('/api/live-class/enter', async (req, res) => {
    const { status, payload } = await handleLiveClassEnter(req.body);
    return res.status(status).json(payload);
  });

  app.post('/api/live-class/chat', async (req, res) => {
    const { status, payload } = await handleLiveClassChat(req.body);
    return res.status(status).json(payload);
  });

  app.post('/api/live-class/status', async (req, res) => {
    const { status, payload } = await handleLiveClassStatus(req.body);
    return res.status(status).json(payload);
  });

  app.post('/api/live-class/moderate', async (req, res) => {
    const authHeader = req.headers.authorization || (req.headers.Authorization as string | undefined);
    const authCheck = await verifyTeacherAuth(authHeader);
    if (!authCheck.ok) {
      return res.status(403).json({ success: false, error: authCheck.error || 'Tutor sign-in required.' });
    }
    const body = req.body || {};
    const seminarId = sanitizeId(body.seminarId, 'sem_maths');
    const action = String(body.action || '').trim();
    const targetParticipantId = sanitizeId(body.targetParticipantId || '');
    const cache = await hydrateFromFirestore(seminarId);
    const nowIso = new Date().toISOString();
    const db = getServerDb();

    if (action === 'lock_chat' || action === 'unlock_chat') {
      cache.room.chatLocked = action === 'lock_chat';
      cache.room.updatedAt = nowIso;
      await db.doc(`live_classes/${seminarId}`).set({ chatLocked: cache.room.chatLocked, updatedAt: nowIso }, { merge: true }).catch(() => {});
    } else if (action === 'start_recording' || action === 'stop_recording') {
      cache.room.recordingActive = action === 'start_recording';
      cache.room.updatedAt = nowIso;
      await db.doc(`live_classes/${seminarId}`).set({ recordingActive: cache.room.recordingActive, updatedAt: nowIso }, { merge: true }).catch(() => {});
    } else if (action === 'unmute_one' && targetParticipantId) {
      // Only one student unmuted at a time: mute other students first, grant mic to target
      for (const [pid, p] of cache.participants.entries()) {
        if (p.role !== 'teacher') {
          const isTarget = pid === targetParticipantId;
          p.tutorUnmuted = isTarget;
          p.micOn = isTarget;
          if (isTarget) {
            p.handRaised = false;
            p.handRaisedAtMs = 0;
          }
          p.updatedAt = nowIso;
          await db.doc(`live_classes/${seminarId}/participants/${pid}`).set(p, { merge: true }).catch(() => {});
        }
      }
    } else if (action === 'mute_one' && targetParticipantId) {
      const target = cache.participants.get(targetParticipantId);
      if (target) {
        target.tutorUnmuted = false;
        target.micOn = false;
        target.updatedAt = nowIso;
        await db.doc(`live_classes/${seminarId}/participants/${targetParticipantId}`).set(target, { merge: true }).catch(() => {});
      }
    } else if (action === 'mute_all') {
      for (const [pid, p] of cache.participants.entries()) {
        if (p.role !== 'teacher') {
          p.tutorUnmuted = false;
          p.micOn = false;
          p.updatedAt = nowIso;
          await db.doc(`live_classes/${seminarId}/participants/${pid}`).set(p, { merge: true }).catch(() => {});
        }
      }
    } else if (action === 'lower_hand' && targetParticipantId) {
      const target = cache.participants.get(targetParticipantId);
      if (target) {
        target.handRaised = false;
        target.handRaisedAtMs = 0;
        target.updatedAt = nowIso;
        await db.doc(`live_classes/${seminarId}/participants/${targetParticipantId}`).set(target, { merge: true }).catch(() => {});
      }
    } else {
      return res.status(400).json({ success: false, error: 'Unknown moderation action.' });
    }

    broadcastRoomUpdate(seminarId, cache);
    return res.json({ success: true, ...serializeRoomState(cache) });
  });
}
