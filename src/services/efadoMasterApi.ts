import { auth } from '../firebase';
import { getBackendUrl } from '../config/backend';

const OFFLINE_QUEUE_KEY = 'efado_offline_intentions_queue_v1';

export interface OfflineQueuedIntention {
  clientRequestId: string;
  text: string;
  inputMode: 'text' | 'voice';
  language: string;
  queuedAtIso: string;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  try {
    const token = auth.currentUser ? await auth.currentUser.getIdToken() : '';
    if (token) headers.Authorization = `Bearer ${token}`;
  } catch {
    // Caller may handle 401 cleanly
  }
  return headers;
}

export function getOfflineIntentionQueue(): OfflineQueuedIntention[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOfflineIntentionQueue(items: OfflineQueuedIntention[]): void {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

export function enqueueOfflineIntention(item: Omit<OfflineQueuedIntention, 'queuedAtIso'>): OfflineQueuedIntention[] {
  const current = getOfflineIntentionQueue();
  if (current.some((x) => x.clientRequestId === item.clientRequestId)) return current;
  const next = [{ ...item, queuedAtIso: new Date().toISOString() }, ...current];
  saveOfflineIntentionQueue(next);
  return next;
}

export function generateClientRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function fetchMasterGatewayStatus(): Promise<{
  masterApiEnabled: boolean;
  intentionEngineEnabled: boolean;
}> {
  try {
    const resp = await fetch(getBackendUrl('/api/efado/master/status'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = await resp.json().catch(() => null);
    if (resp.ok && data?.success) {
      return {
        masterApiEnabled: Boolean(data.masterApiEnabled),
        intentionEngineEnabled: Boolean(data.intentionEngineEnabled),
      };
    }
  } catch {
    // Default optimistically when status check fails offline
  }
  return { masterApiEnabled: true, intentionEngineEnabled: true };
}

export async function createIntentionPlan(params: {
  text: string;
  inputMode?: 'text' | 'voice';
  language?: string;
  clientRequestId?: string;
  answers?: Record<string, string>;
}): Promise<{
  ok: boolean;
  queued?: boolean;
  deduplicated?: boolean;
  disabled?: boolean;
  intention?: any;
  gatewayMeta?: any;
  error?: string;
}> {
  const clientRequestId = params.clientRequestId || generateClientRequestId();

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    enqueueOfflineIntention({
      clientRequestId,
      text: params.text,
      inputMode: params.inputMode || 'text',
      language: params.language || 'auto',
    });
    return { ok: true, queued: true };
  }

  try {
    const headers = await getAuthHeaders();
    const resp = await fetch(getBackendUrl('/api/efado/intention/create'), {
      method: 'POST',
      headers,
      body: JSON.stringify({
        text: params.text,
        inputMode: params.inputMode || 'text',
        language: params.language || '',
        clientRequestId,
        answers: params.answers,
      }),
    });
    const data = await resp.json().catch(() => null);
    if (data?.disabled) {
      return { ok: false, disabled: true, error: data.error };
    }
    if (!resp.ok || !data?.success) {
      return { ok: false, error: data?.error || 'Could not create intention plan.' };
    }
    return {
      ok: true,
      deduplicated: Boolean(data.deduplicated),
      intention: data.intention,
      gatewayMeta: data.gatewayMeta,
    };
  } catch {
    enqueueOfflineIntention({
      clientRequestId,
      text: params.text,
      inputMode: params.inputMode || 'text',
      language: params.language || 'auto',
    });
    return { ok: true, queued: true };
  }
}

export async function syncOfflineIntentionQueue(): Promise<{ synced: number; remaining: number }> {
  const queue = getOfflineIntentionQueue();
  if (queue.length === 0) return { synced: 0, remaining: 0 };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { synced: 0, remaining: queue.length };
  }

  try {
    const headers = await getAuthHeaders();
    if (!headers.Authorization) return { synced: 0, remaining: queue.length };
    const resp = await fetch(getBackendUrl('/api/efado/intention/sync-queue'), {
      method: 'POST',
      headers,
      body: JSON.stringify({ items: queue }),
    });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.success || !Array.isArray(data.results)) {
      return { synced: 0, remaining: queue.length };
    }
    const succeededIds = new Set(
      data.results.filter((r: any) => r?.ok && r?.clientRequestId).map((r: any) => String(r.clientRequestId))
    );
    const remaining = queue.filter((q) => !succeededIds.has(q.clientRequestId));
    saveOfflineIntentionQueue(remaining);
    return { synced: succeededIds.size, remaining: remaining.length };
  } catch {
    return { synced: 0, remaining: queue.length };
  }
}

export async function fetchMyIntentions(): Promise<{
  ok: boolean;
  disabled?: boolean;
  intentions: any[];
  sharedIntentions: any[];
  error?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const resp = await fetch(getBackendUrl('/api/efado/intention/list'), {
      method: 'GET',
      headers,
    });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.success) {
      return { ok: false, intentions: [], sharedIntentions: [], error: data?.error };
    }
    return {
      ok: true,
      disabled: Boolean(data.disabled),
      intentions: Array.isArray(data.intentions) ? data.intentions : [],
      sharedIntentions: Array.isArray(data.sharedIntentions) ? data.sharedIntentions : [],
    };
  } catch {
    return { ok: false, intentions: [], sharedIntentions: [], error: 'Network error loading plans.' };
  }
}

export async function submitClarifyingAnswers(intentionId: string, answers: Record<string, string>) {
  const headers = await getAuthHeaders();
  const resp = await fetch(getBackendUrl('/api/efado/intention/answer'), {
    method: 'POST',
    headers,
    body: JSON.stringify({ intentionId, answers }),
  });
  return resp.json().catch(() => ({ success: false }));
}

export async function completeIntentionStep(params: {
  intentionId: string;
  stepId: string;
  proofNote?: string;
  helperUserId?: string;
}) {
  const headers = await getAuthHeaders();
  const resp = await fetch(getBackendUrl('/api/efado/intention/step-complete'), {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  return resp.json().catch(() => ({ success: false }));
}

export async function shareIntentionWithFamily(intentionId: string, memberEmailOrId: string) {
  const headers = await getAuthHeaders();
  const resp = await fetch(getBackendUrl('/api/efado/intention/share'), {
    method: 'POST',
    headers,
    body: JSON.stringify({ intentionId, memberEmailOrId }),
  });
  return resp.json().catch(() => ({ success: false }));
}

export async function sendFamilyEncouragement(intentionId: string, message: string) {
  const headers = await getAuthHeaders();
  const resp = await fetch(getBackendUrl('/api/efado/intention/encourage'), {
    method: 'POST',
    headers,
    body: JSON.stringify({ intentionId, message }),
  });
  return resp.json().catch(() => ({ success: false }));
}

/**
 * Reuses existing /api/nexus/voice-transcribe endpoint (no duplicate transcription service!).
 */
export async function transcribeVoiceIntention(blob: Blob, mimeType: string, language = 'auto'): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64Audio = btoa(binary);
  const headers = await getAuthHeaders();
  const resp = await fetch(getBackendUrl('/api/nexus/voice-transcribe'), {
    method: 'POST',
    headers,
    body: JSON.stringify({
      audioBase64: base64Audio,
      mimeType: mimeType || 'audio/webm',
      language: language === 'auto' ? '' : language,
    }),
  });
  const data = await resp.json().catch(() => null);
  if (!resp.ok || !data?.transcript) {
    throw new Error(data?.message || data?.error || 'Could not transcribe voice note right now. Please type your goal.');
  }
  return String(data.transcript).trim();
}
