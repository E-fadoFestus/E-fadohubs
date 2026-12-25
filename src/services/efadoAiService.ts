import {
  addDoc,
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  writeBatch,
} from '../firebase';
import { getBackendUrl } from '../config/backend';

export const EFADO_AI_DAILY_LIMIT = 10;
export const EFADO_AI_MAX_SAVED_MESSAGES = 50;
export const EFADO_AI_LIMIT_MESSAGE =
  'Free AI limit finished for today. Come back tomorrow. You can still chat, post, and use common phrase translation in Nexus Hub.';
export const EFADO_AI_RESTING_MESSAGE =
  'EFADO AI is resting small, try again in few minutes. Your Nexus Hub chat and posts are still working.';

export interface EfadoAiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAtMs: number;
  source?: 'gemini' | 'local_dictionary' | 'fallback' | 'limit';
  countsTowardLimit?: boolean;
}

export interface EfadoAiStatus {
  configured: boolean;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  limitReached: boolean;
}

export interface EfadoAiResponse {
  ok: boolean;
  reply: string;
  source: 'gemini' | 'local_dictionary' | 'fallback' | 'limit';
  countsTowardLimit: boolean;
  limitReached: boolean;
  resting: boolean;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
}

function localStorageKey(userId: string): string {
  return `efado_ai_chat_history_${userId || 'guest'}`;
}

function readLocalHistory(userId: string): EfadoAiMessage[] {
  try {
    const raw = localStorage.getItem(localStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(-EFADO_AI_MAX_SAVED_MESSAGES);
  } catch {
    return [];
  }
}

function writeLocalHistory(userId: string, messages: EfadoAiMessage[]): void {
  try {
    localStorage.setItem(
      localStorageKey(userId),
      JSON.stringify(messages.slice(-EFADO_AI_MAX_SAVED_MESSAGES))
    );
  } catch {
    // Ignore storage quota errors
  }
}

function canUseFirestoreForUser(userId: string): boolean {
  const safeId = String(userId || '').trim();
  if (!safeId || safeId === 'guest-preview' || safeId === 'anonymous') return false;
  return Boolean(auth.currentUser && auth.currentUser.uid === safeId);
}

function buildApiUrl(path: string): string {
  return getBackendUrl(path);
}

export async function getEfadoAiStatus(userId: string): Promise<EfadoAiStatus> {
  const fallback: EfadoAiStatus = {
    configured: false,
    dailyLimit: EFADO_AI_DAILY_LIMIT,
    usedToday: 0,
    remainingToday: EFADO_AI_DAILY_LIMIT,
    limitReached: false,
  };
  try {
    const uid = encodeURIComponent(userId || 'anonymous');
    const res = await fetch(buildApiUrl(`/api/efado-ai/status?userId=${uid}`), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) return fallback;
    const dailyLimit = Number(data.dailyLimit || EFADO_AI_DAILY_LIMIT);
    const usedToday = Number(data.usedToday || 0);
    return {
      configured: Boolean(data.configured),
      dailyLimit,
      usedToday,
      remainingToday: Math.max(0, Number(data.remainingToday ?? dailyLimit - usedToday)),
      limitReached: Boolean(data.limitReached ?? usedToday >= dailyLimit),
    };
  } catch {
    return fallback;
  }
}

export async function loadEfadoAiHistory(userId: string): Promise<EfadoAiMessage[]> {
  const local = readLocalHistory(userId);
  if (!canUseFirestoreForUser(userId)) {
    return local;
  }
  try {
    const colRef = collection(db, 'efado_ai_chats', userId, 'messages');
    const q = query(colRef, orderBy('createdAtMs', 'desc'), limit(EFADO_AI_MAX_SAVED_MESSAGES));
    const snap = await getDocs(q);
    const docs: EfadoAiMessage[] = [];
    snap.forEach((d) => {
      const data = d.data() || {};
      const role = data.role === 'user' ? 'user' : 'assistant';
      const text = String(data.text || '').trim();
      if (!text) return;
      docs.push({
        id: d.id,
        role,
        text,
        createdAtMs: Number(data.createdAtMs || Date.now()),
        source: data.source,
        countsTowardLimit: Boolean(data.countsTowardLimit),
      });
    });
    docs.sort((a, b) => a.createdAtMs - b.createdAtMs);
    const trimmed = docs.slice(-EFADO_AI_MAX_SAVED_MESSAGES);
    writeLocalHistory(userId, trimmed);
    return trimmed;
  } catch {
    return local;
  }
}

export async function saveEfadoAiMessage(
  userId: string,
  msg: Omit<EfadoAiMessage, 'id'>
): Promise<EfadoAiMessage> {
  const localId = `loc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const fullMsg: EfadoAiMessage = {
    id: localId,
    role: msg.role,
    text: String(msg.text || '').slice(0, 7900),
    createdAtMs: msg.createdAtMs || Date.now(),
    source: msg.source,
    countsTowardLimit: msg.countsTowardLimit,
  };

  const currentLocal = readLocalHistory(userId);
  writeLocalHistory(userId, [...currentLocal, fullMsg].slice(-EFADO_AI_MAX_SAVED_MESSAGES));

  if (!canUseFirestoreForUser(userId)) {
    return fullMsg;
  }

  try {
    const colRef = collection(db, 'efado_ai_chats', userId, 'messages');
    const added = await addDoc(colRef, {
      role: fullMsg.role,
      text: fullMsg.text,
      createdAtMs: fullMsg.createdAtMs,
      ...(fullMsg.source ? { source: fullMsg.source } : {}),
      ...(typeof fullMsg.countsTowardLimit === 'boolean'
        ? { countsTowardLimit: fullMsg.countsTowardLimit }
        : {}),
    });
    fullMsg.id = added.id;

    // Trim strictly to last 50 messages in Firestore
    const trimQ = query(colRef, orderBy('createdAtMs', 'desc'), limit(EFADO_AI_MAX_SAVED_MESSAGES + 15));
    const snap = await getDocs(trimQ);
    if (snap.docs.length > EFADO_AI_MAX_SAVED_MESSAGES) {
      const batch = writeBatch(db);
      snap.docs.slice(EFADO_AI_MAX_SAVED_MESSAGES).forEach((oldDoc) => {
        batch.delete(doc(db, 'efado_ai_chats', userId, 'messages', oldDoc.id));
      });
      await batch.commit().catch(() => {});
    }
  } catch {
    // Non-blocking: local copy still keeps chat working smoothly
  }

  return fullMsg;
}

export async function clearEfadoAiHistory(userId: string): Promise<void> {
  writeLocalHistory(userId, []);
  if (!canUseFirestoreForUser(userId)) return;
  try {
    const colRef = collection(db, 'efado_ai_chats', userId, 'messages');
    const snap = await getDocs(query(colRef, limit(100)));
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit().catch(async () => {
      for (const d of snap.docs) {
        await deleteDoc(d.ref).catch(() => {});
      }
    });
  } catch {
    // Non-blocking
  }
}

export async function sendEfadoAiChat(params: {
  userId: string;
  message: string;
  history: EfadoAiMessage[];
}): Promise<EfadoAiResponse> {
  const { userId, message, history } = params;
  try {
    const res = await fetch(buildApiUrl('/api/efado-ai'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'chat',
        userId: userId || 'anonymous',
        message,
        history: history.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    const dailyLimit = Number(data.dailyLimit || EFADO_AI_DAILY_LIMIT);
    const usedToday = Number(data.usedToday || 0);
    const remainingToday = Math.max(0, Number(data.remainingToday ?? dailyLimit - usedToday));

    if (res.ok && data.success && data.reply) {
      return {
        ok: true,
        reply: String(data.reply),
        source: data.source === 'local_dictionary' ? 'local_dictionary' : 'gemini',
        countsTowardLimit: Boolean(data.countsTowardLimit ?? data.source !== 'local_dictionary'),
        limitReached: Boolean(data.limitReached),
        resting: false,
        dailyLimit,
        usedToday,
        remainingToday,
      };
    }

    if (data.limitReached) {
      return {
        ok: false,
        reply: String(data.reply || data.message || EFADO_AI_LIMIT_MESSAGE),
        source: 'limit',
        countsTowardLimit: false,
        limitReached: true,
        resting: false,
        dailyLimit,
        usedToday: dailyLimit,
        remainingToday: 0,
      };
    }

    return {
      ok: false,
      reply: String(data.reply || data.message || EFADO_AI_RESTING_MESSAGE),
      source: 'fallback',
      countsTowardLimit: false,
      limitReached: false,
      resting: true,
      dailyLimit,
      usedToday,
      remainingToday,
    };
  } catch {
    return {
      ok: false,
      reply: EFADO_AI_RESTING_MESSAGE,
      source: 'fallback',
      countsTowardLimit: false,
      limitReached: false,
      resting: true,
      dailyLimit: EFADO_AI_DAILY_LIMIT,
      usedToday: 0,
      remainingToday: EFADO_AI_DAILY_LIMIT,
    };
  }
}

export async function requestEfadoAiHelpMeWrite(params: {
  userId: string;
  text: string;
}): Promise<EfadoAiResponse> {
  const { userId, text } = params;
  try {
    const res = await fetch(buildApiUrl('/api/efado-ai'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'help_me_write',
        userId: userId || 'anonymous',
        text,
      }),
    });
    const data = await res.json().catch(() => ({}));
    const dailyLimit = Number(data.dailyLimit || EFADO_AI_DAILY_LIMIT);
    const usedToday = Number(data.usedToday || 0);
    const remainingToday = Math.max(0, Number(data.remainingToday ?? dailyLimit - usedToday));

    if (res.ok && data.success && data.reply) {
      return {
        ok: true,
        reply: String(data.reply),
        source: 'gemini',
        countsTowardLimit: true,
        limitReached: Boolean(data.limitReached),
        resting: false,
        dailyLimit,
        usedToday,
        remainingToday,
      };
    }

    if (data.limitReached) {
      return {
        ok: false,
        reply: String(data.reply || data.message || EFADO_AI_LIMIT_MESSAGE),
        source: 'limit',
        countsTowardLimit: false,
        limitReached: true,
        resting: false,
        dailyLimit,
        usedToday: dailyLimit,
        remainingToday: 0,
      };
    }

    return {
      ok: false,
      reply: String(data.reply || data.message || EFADO_AI_RESTING_MESSAGE),
      source: 'fallback',
      countsTowardLimit: false,
      limitReached: false,
      resting: true,
      dailyLimit,
      usedToday,
      remainingToday,
    };
  } catch {
    return {
      ok: false,
      reply: EFADO_AI_RESTING_MESSAGE,
      source: 'fallback',
      countsTowardLimit: false,
      limitReached: false,
      resting: true,
      dailyLimit: EFADO_AI_DAILY_LIMIT,
      usedToday: 0,
      remainingToday: EFADO_AI_DAILY_LIMIT,
    };
  }
}
