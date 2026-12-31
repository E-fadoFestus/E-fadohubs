import type express from 'express';
import { GoogleGenAI } from '@google/genai';
import {
  lookupEfadoLocalDictionary,
  makeTranslationCacheDocId,
  normalizeTranslationText,
  EFADO_LOCAL_DICTIONARY_COUNT,
} from './efado-local-dictionary.js';
import { getServerDb } from './server-firestore.js';
import { verifyBearerUser } from './wallet-security.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';

export type NexusLanguageCode =
  | 'english'
  | 'pidgin'
  | 'yoruba'
  | 'igbo'
  | 'hausa'
  | 'french'
  | 'spanish'
  | 'arabic'
  | 'portuguese';

export const NEXUS_LANGUAGE_LABELS: Record<NexusLanguageCode, string> = {
  english: 'English',
  pidgin: 'Nigerian Pidgin',
  yoruba: 'Yorùbá',
  igbo: 'Igbo',
  hausa: 'Hausa',
  french: 'Français',
  spanish: 'Español',
  arabic: 'العربية',
  portuguese: 'Português',
};

const NEXUS_LANGUAGE_INSTRUCTIONS: Record<NexusLanguageCode, string> = {
  english: 'clear, natural, idiomatic English',
  pidgin: 'natural everyday Nigerian Pidgin English (authentic Lagos/Naija phrasing, e.g. "abeg", "no wahala", "wey", "go")',
  yoruba: 'natural, accurate Yorùbá with proper tonal marks and diacritics (ẹ, ọ, ṣ)',
  igbo: 'natural, accurate Igbo with proper diacritics (ị, ọ, ụ, ṅ)',
  hausa: 'natural, accurate Hausa (using standard hooked letters where appropriate)',
  french: 'natural, idiomatic French',
  spanish: 'natural, idiomatic Spanish',
  arabic: 'natural, modern standard Arabic',
  portuguese: 'natural, idiomatic Portuguese',
};

const NEXUS_BCP47_MAP: Record<NexusLanguageCode, string> = {
  english: 'en-US',
  pidgin: 'en-NG',
  yoruba: 'yo-NG',
  igbo: 'ig-NG',
  hausa: 'ha-NG',
  french: 'fr-FR',
  spanish: 'es-ES',
  arabic: 'ar-SA',
  portuguese: 'pt-BR',
};

// Shared module-scope Gemini clients (never instantiated per request)
let cachedTextAi: GoogleGenAI | null = null;
let cachedTextAiKey = '';
let cachedImageAi: GoogleGenAI | null = null;
let cachedImageAiKey = '';
let cachedAudioAi: GoogleGenAI | null = null;
let cachedAudioAiKey = '';

const AI_TIMEOUT_MS = 15000;

// ONE KEY ONLY: read strictly from GEMINI_API_KEY_NEW (never fallback to GEMINI_API_KEY)
function getGeminiApiKey(): string {
  return String(process.env.GEMINI_API_KEY_NEW || '').trim();
}

function getTextAi(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  if (!cachedTextAi || cachedTextAiKey !== apiKey) {
    cachedTextAiKey = apiKey;
    cachedTextAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
        timeout: AI_TIMEOUT_MS,
        retryOptions: { attempts: 1 },
      },
    });
  }
  return cachedTextAi;
}

function getImageAi(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  if (!cachedImageAi || cachedImageAiKey !== apiKey) {
    cachedImageAiKey = apiKey;
    cachedImageAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
        timeout: DAILY_GIST_IMAGE_TIMEOUT_MS,
        retryOptions: { attempts: 1 },
      },
    });
  }
  return cachedImageAi;
}

function getAudioAi(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  if (!cachedAudioAi || cachedAudioAiKey !== apiKey) {
    cachedAudioAiKey = apiKey;
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
        timeout: AI_TIMEOUT_MS,
        retryOptions: { attempts: 1 },
      },
    });
  }
  return cachedAudioAi;
}

function isTimeoutError(err: any): boolean {
  const msg = String(err?.name || '') + ' ' + String(err?.message || '') + ' ' + String(err?.code || '');
  return /TIMEOUT|TIMEDOUT|ETIMEDOUT|AbortError|aborted|AI_REQUEST_TIMEOUT/i.test(msg);
}

async function withTimeout<T>(promise: Promise<T>, ms = AI_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr: any = new Error('AI_REQUEST_TIMEOUT');
          timeoutErr.code = 'ETIMEDOUT';
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function normalizeLanguage(raw: unknown): NexusLanguageCode {
  const key = String(raw || 'english').toLowerCase().trim();
  if (key === 'en' || key === 'eng' || key === 'english') return 'english';
  if (key === 'pcm' || key === 'pidgin' || key === 'naija' || key === 'nigerian pidgin') return 'pidgin';
  if (key === 'yo' || key === 'yoruba' || key === 'yorùbá') return 'yoruba';
  if (key === 'ig' || key === 'igbo') return 'igbo';
  if (key === 'ha' || key === 'hausa') return 'hausa';
  if (key === 'fr' || key === 'french' || key === 'français') return 'french';
  if (key === 'es' || key === 'spanish' || key === 'español') return 'spanish';
  if (key === 'ar' || key === 'arabic' || key === 'العربية') return 'arabic';
  if (key === 'pt' || key === 'portuguese' || key === 'português') return 'portuguese';
  return 'english';
}

function normalizeAudioMimeType(raw: unknown): string {
  const base = String(raw || 'audio/webm').split(';')[0].trim().toLowerCase();
  const allowed = new Set([
    'audio/webm',
    'audio/mp4',
    'audio/m4a',
    'audio/x-m4a',
    'audio/mpeg',
    'audio/mp3',
    'audio/ogg',
    'audio/wav',
    'audio/x-wav',
    'audio/aac',
    'audio/flac',
  ]);
  if (allowed.has(base)) {
    if (base === 'audio/m4a' || base === 'audio/x-m4a') return 'audio/mp4';
    if (base === 'audio/x-wav') return 'audio/wav';
    if (base === 'audio/mp3') return 'audio/mpeg';
    return base;
  }
  return 'audio/webm';
}

function isSafeHttpsUrl(raw: unknown): string | null {
  try {
    const parsed = new URL(String(raw || '').trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    // Block loopback / link-local / private metadata SSRF targets
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

// EFADO Smart Translator: lightweight Flash Lite model (NOT gemini-helium, NOT deprecated gemini-2.0-flash)
const FREE_FLASH_MODEL = 'gemini-3.5-flash-lite';
// Phase 5B: Current Gemini image generation model (matches server.ts and gemini-api skill)
const DAILY_GIST_IMAGE_MODEL = 'gemini-3.1-flash-lite-image';
const DAILY_GIST_IMAGE_TIMEOUT_MS = 45_000;
const ESTIMATED_DAILY_FREE_LIMIT = 1500;
const USER_DAILY_GEMINI_LIMIT = 10;
const RETRY_429_DELAY_MS = 3000;
const TRANSLATION_UNAVAILABLE_MSG = 'Translation unavailable, sent as original';
const USER_DAILY_LIMIT_MSG =
  'Free AI limit finished for today, message will send as original. Common phrases will still translate. Try tomorrow.';
const AI_RESTING_MSG =
  'AI is resting, free limit reached. Your original is saved in Vault, will translate when quota returns. Tap to retry.';
const QUEUED_AI_MSG =
  'Queued - will deliver (waiting for AI). Your original is safely stored in your private Vault.';
const MIN_FREE_GAP_MS = 1200;
const QUOTA_COOLDOWN_MS = 60_000;
const RETRY_DELAY_5M_MS = 5 * 60 * 1000;
const RETRY_DELAY_30M_MS = 30 * 60 * 1000;

let quotaRestingUntilMs = 0;
let lastAiCallStartedMs = 0;
let freeAiQueueChain: Promise<unknown> = Promise.resolve();

function currentPacificDateKey(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

const dailyStats = {
  dateKey: currentPacificDateKey(),
  apiCallsToday: 0,
  cacheHitsToday: 0,
  skippedSameLangToday: 0,
  rateLimitHitsToday: 0,
};

interface OfflineAiQueueItem {
  queueId: string;
  ownerId: string;
  roomId: string;
  messageId?: string;
  vaultEntryId?: string;
  originalText: string;
  sourceLanguage?: string;
  targetLanguage: NexusLanguageCode;
  status: 'waiting_for_ai' | 'ready';
  deliveredText?: string;
  fallback?: 'gemini_flash' | 'original';
  retryCount: number;
  nextRetryAtMs: number;
  createdAtMs: number;
  updatedAtMs: number;
}

const OFFLINE_AI_QUEUE = new Map<string, OfflineAiQueueItem>();
let offlineRetryIntervalStarted = false;

function nextMidnightPtMs(): number {
  const now = new Date();
  // Approximate next midnight Pacific Time (UTC-8 / UTC-7 safe upper bound using Intl parts)
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    const s = Number(parts.find((p) => p.type === 'second')?.value || 0);
    const secsUntilMidnight = Math.max(60, (24 * 3600) - (h * 3600 + m * 60 + s));
    return now.getTime() + secsUntilMidnight * 1000;
  } catch {
    return now.getTime() + 6 * 60 * 60 * 1000;
  }
}

function computeNextRetryAtMs(retryCount: number): number {
  if (retryCount <= 0) return Date.now() + RETRY_DELAY_5M_MS;
  if (retryCount === 1) return Date.now() + RETRY_DELAY_30M_MS;
  return nextMidnightPtMs();
}

function enqueueOfflineAiItem(input: {
  ownerId: string;
  roomId: string;
  messageId?: string;
  vaultEntryId?: string;
  originalText: string;
  sourceLanguage?: string;
  targetLanguage: NexusLanguageCode;
}): OfflineAiQueueItem {
  const now = Date.now();
  // Reuse existing queue entry if same owner + vaultEntryId or identical pending message
  for (const existing of OFFLINE_AI_QUEUE.values()) {
    if (
      existing.status === 'waiting_for_ai' &&
      existing.ownerId === input.ownerId &&
      ((input.vaultEntryId && existing.vaultEntryId === input.vaultEntryId) ||
        (existing.roomId === input.roomId &&
          existing.targetLanguage === input.targetLanguage &&
          existing.originalText === input.originalText))
    ) {
      if (input.messageId) existing.messageId = input.messageId;
      if (input.vaultEntryId) existing.vaultEntryId = input.vaultEntryId;
      existing.updatedAtMs = now;
      return existing;
    }
  }
  const queueId = `aq_${now}_${Math.random().toString(36).slice(2, 7)}`;
  const item: OfflineAiQueueItem = {
    queueId,
    ownerId: input.ownerId || 'anonymous',
    roomId: input.roomId || 'connect-general',
    messageId: input.messageId,
    vaultEntryId: input.vaultEntryId,
    originalText: input.originalText.slice(0, 3000),
    sourceLanguage: input.sourceLanguage,
    targetLanguage: input.targetLanguage,
    status: 'waiting_for_ai',
    retryCount: 0,
    nextRetryAtMs: computeNextRetryAtMs(0),
    createdAtMs: now,
    updatedAtMs: now,
  };
  if (OFFLINE_AI_QUEUE.size >= 500) {
    const oldestKey = OFFLINE_AI_QUEUE.keys().next().value;
    if (oldestKey) OFFLINE_AI_QUEUE.delete(oldestKey);
  }
  OFFLINE_AI_QUEUE.set(queueId, item);
  return item;
}

function syncDailyStats() {
  const key = currentPacificDateKey();
  if (dailyStats.dateKey !== key) {
    dailyStats.dateKey = key;
    dailyStats.apiCallsToday = 0;
    dailyStats.cacheHitsToday = 0;
    dailyStats.skippedSameLangToday = 0;
    dailyStats.rateLimitHitsToday = 0;
    quotaRestingUntilMs = 0;
    // Quota reset at midnight PT: mark all waiting items due immediately
    const now = Date.now();
    for (const item of OFFLINE_AI_QUEUE.values()) {
      if (item.status === 'waiting_for_ai') {
        item.nextRetryAtMs = now;
      }
    }
  }
}

async function processDueOfflineQueueItems(ownerFilter?: string, forceAll = false): Promise<number> {
  syncDailyStats();
  const ai = getTextAi();
  const now = Date.now();
  let resolvedCount = 0;

  for (const item of OFFLINE_AI_QUEUE.values()) {
    if (item.status !== 'waiting_for_ai') continue;
    if (ownerFilter && item.ownerId !== ownerFilter) continue;
    if (!forceAll && item.nextRetryAtMs > now) continue;

    // 1. Check real Gemini translation cache first (0 API cost, never mock dictionary)
    const cached = getCachedTranslation(item.targetLanguage, item.originalText);
    if (cached) {
      item.status = 'ready';
      item.deliveredText = cached;
      item.fallback = 'gemini_flash';
      item.updatedAtMs = Date.now();
      resolvedCount += 1;
      continue;
    }

    // 2. Try Gemini Flash if configured and not resting
    if (!ai || (isQuotaResting(false) && !forceAll)) {
      item.retryCount += 1;
      item.nextRetryAtMs = computeNextRetryAtMs(item.retryCount);
      item.updatedAtMs = Date.now();
      continue;
    }
    try {
      const translatedText = await runTranslationOnce(ai, item.originalText, item.targetLanguage, AI_TIMEOUT_MS, forceAll);
      setCachedTranslation(item.targetLanguage, item.originalText, translatedText);
      item.status = 'ready';
      item.deliveredText = translatedText;
      item.fallback = 'gemini_flash';
      item.updatedAtMs = Date.now();
      resolvedCount += 1;
    } catch {
      item.retryCount += 1;
      item.nextRetryAtMs = computeNextRetryAtMs(item.retryCount);
      item.updatedAtMs = Date.now();
    }
  }
  return resolvedCount;
}

function startOfflineQueueWorker() {
  if (offlineRetryIntervalStarted) return;
  offlineRetryIntervalStarted = true;
  const timer = setInterval(() => {
    void processDueOfflineQueueItems();
  }, 60_000);
  if (typeof (timer as any)?.unref === 'function') {
    (timer as any).unref();
  }
}

function makeCacheKey(scope: string, text: string): string {
  return `${scope}::${text.replace(/\s+/g, ' ').trim().toLowerCase()}`;
}

function isQuotaResting(forceRetry = false): boolean {
  if (forceRetry) return false;
  syncDailyStats();
  return Date.now() < quotaRestingUntilMs;
}

function makeRestingError(): any {
  const err: any = new Error(AI_RESTING_MSG);
  err.status = 429;
  err.reason = 'QUOTA_EXCEEDED';
  err.resting = true;
  return err;
}

function enqueueFreeAiCall<T>(task: () => Promise<T>, forceRetry = false): Promise<T> {
  syncDailyStats();
  if (isQuotaResting(forceRetry)) {
    return Promise.reject(makeRestingError());
  }
  const run = async (): Promise<T> => {
    syncDailyStats();
    if (isQuotaResting(forceRetry)) {
      throw makeRestingError();
    }
    const elapsed = Date.now() - lastAiCallStartedMs;
    if (elapsed < MIN_FREE_GAP_MS) {
      await new Promise((r) => setTimeout(r, MIN_FREE_GAP_MS - elapsed));
    }
    lastAiCallStartedMs = Date.now();
    dailyStats.apiCallsToday += 1;
    try {
      const result = await task();
      quotaRestingUntilMs = 0;
      return result;
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'AI request failed.');
      if (mapped.status === 429) {
        dailyStats.rateLimitHitsToday += 1;
        quotaRestingUntilMs = Date.now() + QUOTA_COOLDOWN_MS;
      }
      throw err;
    }
  };
  const next = freeAiQueueChain.then(run, run);
  freeAiQueueChain = next.catch(() => {});
  return next;
}

// Fast lightweight same-language skip (saves free quota when both users speak English or same language)
function isLikelySameLanguage(text: string, targetLang: NexusLanguageCode, sourceLang?: string): boolean {
  const normSource = sourceLang ? normalizeLanguage(sourceLang) : null;
  if (normSource && normSource === targetLang) return true;
  const clean = text.trim();
  if (!clean) return true;
  // Numbers, links, codes, and emojis alone don't need translation
  if (/^[\d\s.,!?;:'"()\-_@#$%^&*+=<>\/\\[\]{}|~`]+$/.test(clean)) return true;
  if (/^https?:\/\/\S+$/i.test(clean)) return true;
  if (/^EFADO-[A-Z0-9-]+$/i.test(clean)) return true;

  if (targetLang === 'english') {
    const hasNonAsciiLetters = /[ẹọṣịụṅàáâãäåèéêëìíîïòóôõöùúûüñçÀ-ÿ\u0600-\u06FF]/i.test(clean);
    if (hasNonAsciiLetters) return false;
    const hasStrongNonEnglishWord =
      /\b(abeg|wahala|wetin|dey|sabi|oya|no be|pikin|chop|oga|na so|shey|omo|bawo|eku|se o|kedu|nne|sannu|yaya|ina kwana|bonjour|merci|comment|vous|hola|gracias|buenos|obrigado|como esta|bom dia)\b/i.test(
        clean
      );
    if (hasStrongNonEnglishWord) return false;
    const hasCommonEnglishCue =
      /\b(the|is|are|was|were|have|has|had|will|would|can|could|please|thank|thanks|hello|hi|good|morning|afternoon|evening|when|where|what|who|how|why|yes|no|okay|ok|see|you|we|they|my|your|our|for|from|with|about|today|tomorrow|now|meeting|class|seminar|send|money|payment|done|ready|wait|coming|home|time|start|starting)\b/i.test(
        clean
      );
    if (hasCommonEnglishCue) return true;
  }
  return false;
}

// Fast bounded in-memory caches for instant repeat / auto-translate lookups (saves free quota)
const TRANSLATION_CACHE = new Map<string, string>();
const REWRITE_CACHE = new Map<string, string>();
const SMART_REPLY_CACHE = new Map<string, string[]>();
const MAX_CACHE_ENTRIES = 1000;
const MAX_REWRITE_CACHE = 300;
const MAX_SMART_REPLY_CACHE = 200;

function getLru<V>(map: Map<string, V>, key: string): V | null {
  const hit = map.get(key);
  if (hit !== undefined) {
    map.delete(key);
    map.set(key, hit);
    return hit;
  }
  return null;
}

function setLru<V>(map: Map<string, V>, key: string, value: V, maxSize: number) {
  if (map.size >= maxSize) {
    const oldest = map.keys().next().value;
    if (oldest) map.delete(oldest);
  }
  map.set(key, value);
}

function getCachedTranslation(lang: NexusLanguageCode, text: string): string | null {
  const hit = getLru(TRANSLATION_CACHE, makeCacheKey(lang, text));
  if (hit) {
    syncDailyStats();
    dailyStats.cacheHitsToday += 1;
  }
  return hit;
}

function setCachedTranslation(lang: NexusLanguageCode, text: string, translated: string) {
  setLru(TRANSLATION_CACHE, makeCacheKey(lang, text), translated, MAX_CACHE_ENTRIES);
}

// Per-user 10/day Gemini free call limit (Local Dictionary & Cache NEVER count toward this limit)
const USER_DAILY_LIMIT_MEM = new Map<string, number>();

function sanitizeUserId(raw: unknown): string {
  const clean = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return clean || 'anonymous';
}

function makeUserLimitDocId(userId: string, dateKey: string): string {
  return `uil_${sanitizeUserId(userId)}_${dateKey}`;
}

async function getUserGeminiCallsToday(userId: string): Promise<number> {
  syncDailyStats();
  const dateKey = dailyStats.dateKey;
  const docId = makeUserLimitDocId(userId, dateKey);
  const memCount = USER_DAILY_LIMIT_MEM.get(docId) || 0;
  try {
    const db = getServerDb();
    const snap = await db.collection('efado_user_ai_limits').doc(docId).get();
    if (snap?.exists) {
      const dbCount = Number(snap.data()?.usedToday || 0);
      const best = Math.max(memCount, dbCount);
      USER_DAILY_LIMIT_MEM.set(docId, best);
      return best;
    }
  } catch {
    // Non-blocking fallback to in-memory counter
  }
  return memCount;
}

async function incrementUserGeminiCallsToday(userId: string): Promise<number> {
  syncDailyStats();
  const dateKey = dailyStats.dateKey;
  const safeUid = sanitizeUserId(userId);
  const docId = makeUserLimitDocId(safeUid, dateKey);
  const current = USER_DAILY_LIMIT_MEM.get(docId) || 0;
  const nextCount = current + 1;
  USER_DAILY_LIMIT_MEM.set(docId, nextCount);
  try {
    const db = getServerDb();
    const ref = db.collection('efado_user_ai_limits').doc(docId);
    const snap = await ref.get().catch(() => null);
    const dbCount = snap?.exists ? Number(snap.data()?.usedToday || 0) : 0;
    const finalCount = Math.max(nextCount, dbCount + 1);
    USER_DAILY_LIMIT_MEM.set(docId, finalCount);
    await ref.set(
      {
        userId: safeUid,
        dateKey,
        usedToday: finalCount,
        dailyLimit: USER_DAILY_GEMINI_LIMIT,
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
    return finalCount;
  } catch {
    return nextCount;
  }
}

// Permanent Firestore cache lookup (efado_translation_cache — never expires)
async function getPermanentCachedTranslation(
  fromLanguage: string,
  targetLanguage: NexusLanguageCode,
  originalText: string
): Promise<string | null> {
  const memHit = getCachedTranslation(targetLanguage, originalText);
  if (memHit) return memHit;

  const normalizedFrom = String(fromLanguage || 'auto').toLowerCase().trim() || 'auto';
  const candidateIds = [makeTranslationCacheDocId(normalizedFrom, targetLanguage, originalText)];
  if (normalizedFrom !== 'auto') {
    candidateIds.push(makeTranslationCacheDocId('auto', targetLanguage, originalText));
  }
  for (const docId of candidateIds) {
    try {
      const db = getServerDb();
      const ref = db.collection('efado_translation_cache').doc(docId);
      const snap = await ref.get();
      if (snap?.exists) {
        const data = snap.data() || {};
        const translatedText = String(data.translatedText || '').trim();
        if (translatedText) {
          setCachedTranslation(targetLanguage, originalText, translatedText);
          syncDailyStats();
          dailyStats.cacheHitsToday += 1;
          void ref
            .set(
              {
                hitCount: Number(data.hitCount || 1) + 1,
                lastUsedAtIso: new Date().toISOString(),
              },
              { merge: true }
            )
            .catch(() => {});
          return translatedText;
        }
      }
    } catch {
      // Non-blocking
    }
  }
  return null;
}

async function savePermanentCachedTranslation(
  fromLanguage: string,
  targetLanguage: NexusLanguageCode,
  originalText: string,
  translatedText: string
): Promise<void> {
  setCachedTranslation(targetLanguage, originalText, translatedText);
  const normalizedFrom = String(fromLanguage || 'auto').toLowerCase().trim() || 'auto';
  const normalizedText = normalizeTranslationText(originalText);
  const docId = makeTranslationCacheDocId(normalizedFrom, targetLanguage, originalText);
  const nowIso = new Date().toISOString();
  try {
    const db = getServerDb();
    await db.collection('efado_translation_cache').doc(docId).set(
      {
        originalText: originalText.slice(0, 3000),
        normalizedText: normalizedText.slice(0, 3000),
        fromLanguage: normalizedFrom,
        toLanguage: targetLanguage,
        translatedText: translatedText.slice(0, 5000),
        createdAtIso: nowIso,
        lastUsedAtIso: nowIso,
        neverExpires: true,
        provider: 'gemini',
        model: FREE_FLASH_MODEL,
        hitCount: 1,
      },
      { merge: true }
    );
  } catch {
    // Non-blocking
  }
}

const TEXT_INTERACTION_OPTS = {
  timeout_ms: AI_TIMEOUT_MS,
  retries: { strategy: 'none' as const },
};

const AUDIO_INTERACTION_OPTS = {
  timeout_ms: AI_TIMEOUT_MS,
  retries: { strategy: 'none' as const },
};

async function runTranslationOnce(
  ai: GoogleGenAI,
  text: string,
  lang: NexusLanguageCode,
  timeoutMs = AI_TIMEOUT_MS,
  forceRetry = false
): Promise<string> {
  const targetLabel = NEXUS_LANGUAGE_LABELS[lang] || lang;
  const systemInstruction =
    'You are an expert multilingual translator for Nigerian conversations. ' +
    'Keep names, numbers, dates, years, URLs, and codes intact. ' +
    'Return ONLY the translation, no explanation, no quotes.';

  const prompt = `Translate this Nigerian message to ${targetLabel}. Keep meaning, keep friendly tone, keep Naija slang natural. Return ONLY the translation, no explanation.\n\nMessage: ${text}`;

  return enqueueFreeAiCall(async () => {
    const interaction = await withTimeout(
      ai.interactions.create(
        {
          model: FREE_FLASH_MODEL,
          input: prompt,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
        },
        { ...TEXT_INTERACTION_OPTS, timeout_ms: timeoutMs }
      ),
      timeoutMs
    );
    const out = String(interaction.output_text || '').trim().replace(/^["'“”]|["'“”]$/g, '').trim();
    if (out) return out;
    throw new Error('Empty translation returned from engine.');
  }, forceRetry);
}

// On HTTP 429: wait 3 seconds, retry ONCE. If still 429, STOP — do not retry again.
async function runTranslationWithRetry(
  ai: GoogleGenAI,
  text: string,
  lang: NexusLanguageCode,
  timeoutMs = AI_TIMEOUT_MS,
  forceRetry = false
): Promise<string> {
  try {
    return await runTranslationOnce(ai, text, lang, timeoutMs, forceRetry);
  } catch (firstErr: any) {
    const mapped = extractGeminiErrorMessage(firstErr, TRANSLATION_UNAVAILABLE_MSG);
    if (mapped.status === 429) {
      await new Promise((r) => setTimeout(r, RETRY_429_DELAY_MS));
      return await runTranslationOnce(ai, text, lang, timeoutMs, true);
    }
    throw firstErr;
  }
}

type SmartTranslateResult =
  | {
      ok: true;
      translatedText: string;
      source: 'same_language' | 'local_dictionary' | 'cache' | 'gemini';
      cached?: boolean;
      skipped?: boolean;
      matchedPhrase?: string;
      usedToday?: number;
      remainingToday?: number;
    }
  | {
      ok: false;
      httpStatus: number;
      reason: string;
      limitReached?: boolean;
      resting?: boolean;
      usedToday?: number;
      message: string;
    };

async function executeSmartTranslate(opts: {
  text: string;
  targetLanguage: NexusLanguageCode;
  sourceLanguage?: string;
  userId?: string;
  forceRetry?: boolean;
}): Promise<SmartTranslateResult> {
  const cleanText = String(opts.text || '').trim().slice(0, 3000);
  const lang = opts.targetLanguage;
  const fromLang = String(opts.sourceLanguage || 'auto').toLowerCase().trim() || 'auto';
  const userId = sanitizeUserId(opts.userId);

  if (isLikelySameLanguage(cleanText, lang, opts.sourceLanguage)) {
    syncDailyStats();
    dailyStats.skippedSameLangToday += 1;
    return {
      ok: true,
      translatedText: cleanText,
      source: 'same_language',
      skipped: true,
    };
  }

  // Step 1: Local Dictionary (200 Nigerian phrases — instant, 0 API, 0 limit, works offline)
  const dictHit = lookupEfadoLocalDictionary(cleanText, lang);
  if (dictHit) {
    return {
      ok: true,
      translatedText: dictHit.translatedText,
      source: 'local_dictionary',
      matchedPhrase: dictHit.matchedPhrase,
    };
  }

  // Step 2: Permanent Cache (memory + Firestore efado_translation_cache — 0 API, 0 limit)
  const cached = await getPermanentCachedTranslation(fromLang, lang, cleanText);
  if (cached) {
    console.log('EFADO TRANSLATOR - CACHE HIT', { targetLanguage: lang, fromLang });
    return {
      ok: true,
      translatedText: cached,
      source: 'cache',
      cached: true,
    };
  }

  // Step 3: Per-user 10/day Gemini free limit (only Gemini calls count)
  const usedToday = await getUserGeminiCallsToday(userId);
  if (usedToday >= USER_DAILY_GEMINI_LIMIT) {
    console.warn('EFADO TRANSLATOR - DAILY USER LIMIT REACHED', { userId, usedToday, dailyLimit: USER_DAILY_GEMINI_LIMIT });
    return {
      ok: false,
      httpStatus: 429,
      reason: 'DAILY_FREE_LIMIT_REACHED',
      limitReached: true,
      resting: true,
      usedToday,
      message: USER_DAILY_LIMIT_MSG,
    };
  }

  // Step 4: Verify ONE KEY ONLY (GEMINI_API_KEY_NEW)
  const ai = getTextAi();
  if (!ai) {
    console.warn('GEMINI API FAILED - USING FALLBACK', { targetLanguage: lang, reason: 'NOT_CONFIGURED' });
    return {
      ok: false,
      httpStatus: 503,
      reason: 'NOT_CONFIGURED',
      message: TRANSLATION_UNAVAILABLE_MSG,
    };
  }

  // Step 5: Call Gemini (with 3s single retry on 429) & count toward user's 10/day free limit
  const newUsedToday = await incrementUserGeminiCallsToday(userId);
  try {
    const translatedText = await runTranslationWithRetry(ai, cleanText, lang, AI_TIMEOUT_MS, Boolean(opts.forceRetry));
    await savePermanentCachedTranslation(fromLang, lang, cleanText, translatedText);
    console.log('GEMINI API CALLED - SUCCESS', {
      targetLanguage: lang,
      model: FREE_FLASH_MODEL,
      userUsedToday: newUsedToday,
      dailyLimit: USER_DAILY_GEMINI_LIMIT,
    });
    return {
      ok: true,
      translatedText,
      source: 'gemini',
      usedToday: newUsedToday,
      remainingToday: Math.max(0, USER_DAILY_GEMINI_LIMIT - newUsedToday),
    };
  } catch (aiErr: any) {
    const mapped = extractGeminiErrorMessage(aiErr, TRANSLATION_UNAVAILABLE_MSG);
    console.warn('GEMINI API FAILED - USING FALLBACK', {
      targetLanguage: lang,
      status: mapped.status,
      reason: mapped.reason || 'UPSTREAM_ERROR',
      model: FREE_FLASH_MODEL,
    });
    return {
      ok: false,
      httpStatus: mapped.status >= 400 ? mapped.status : 502,
      reason: mapped.reason || 'UPSTREAM_ERROR',
      resting: Boolean(mapped.resting),
      usedToday: newUsedToday,
      message: TRANSLATION_UNAVAILABLE_MSG,
    };
  }
}

function extractGeminiErrorMessage(err: any, fallback: string): { status: number; message: string; reason?: string; resting?: boolean } {
  const parts = [
    err?.message,
    typeof err?.body === 'string' ? err.body : err?.body ? JSON.stringify(err.body) : '',
    typeof err?.error === 'string' ? err.error : err?.error ? JSON.stringify(err.error) : '',
  ].filter(Boolean);
  const raw = parts.join(' ') || String(err || fallback);
  const statusNum = Number(err?.status || err?.statusCode || 0);
  if (isTimeoutError(err) || statusNum === 504) {
    return {
      status: 504,
      reason: 'TIMEOUT',
      resting: true,
      message: AI_RESTING_MSG,
    };
  }
  if (/PERMISSION_DENIED|API_KEY_INVALID|API key not valid|403/i.test(raw) || statusNum === 403) {
    return {
      status: 503,
      reason: 'INVALID_KEY',
      message: 'AI key needs attention. Please check your Gemini key in Settings > Secrets or Vercel Environment Variables.',
    };
  }
  if (/RESOURCE_EXHAUSTED|quota|429|AI is resting/i.test(raw) || statusNum === 429) {
    const quotaZero = /limit:\s*0\b|free_tier|billing/i.test(raw);
    return {
      status: 429,
      reason: quotaZero ? 'QUOTA_EXCEEDED' : 'RATE_LIMITED',
      resting: true,
      message: AI_RESTING_MSG,
    };
  }
  if (/NOT_FOUND|404/i.test(raw) || statusNum === 404) {
    return { status: 502, reason: 'MODEL_NOT_FOUND', message: 'The requested AI speech or translation model is currently unavailable.' };
  }
  return { status: 502, reason: 'UPSTREAM_ERROR', message: fallback };
}

export function registerNexusAiRoutes(app: express.Express) {
  startOfflineQueueWorker();

  // 0. FREE-MODE AI QUOTA & CACHE STATUS (with daily % remaining, local dictionary count, and optional per-user 10/day usage)
  app.get('/api/nexus/ai-quota-status', async (req, res) => {
    syncDailyStats();
    const restingSecondsLeft = Math.max(0, Math.ceil((quotaRestingUntilMs - Date.now()) / 1000));
    const waitingItems = Array.from(OFFLINE_AI_QUEUE.values()).filter((q) => q.status === 'waiting_for_ai').length;
    const isResting = restingSecondsLeft > 0;
    const percentRemaining = isResting
      ? 0
      : Math.max(0, Math.min(100, Math.round(((ESTIMATED_DAILY_FREE_LIMIT - dailyStats.apiCallsToday) / ESTIMATED_DAILY_FREE_LIMIT) * 100)));
    const userIdParam = String(req.query?.userId || '').trim();
    let userUsedToday: number | undefined;
    if (userIdParam) {
      userUsedToday = await getUserGeminiCallsToday(userIdParam);
    }
    return res.json({
      success: true,
      mode: 'SMART_LOCAL_CACHE_FLASH',
      model: FREE_FLASH_MODEL,
      oneKeyOnly: true,
      envKeyName: 'GEMINI_API_KEY_NEW',
      configured: Boolean(getGeminiApiKey()),
      localDictionaryCount: EFADO_LOCAL_DICTIONARY_COUNT,
      dailyUserLimit: USER_DAILY_GEMINI_LIMIT,
      ...(userUsedToday !== undefined
        ? {
            userUsedToday,
            userRemainingToday: Math.max(0, USER_DAILY_GEMINI_LIMIT - userUsedToday),
            userLimitReached: userUsedToday >= USER_DAILY_GEMINI_LIMIT,
          }
        : {}),
      dateKeyPT: dailyStats.dateKey,
      apiCallsToday: dailyStats.apiCallsToday,
      estimatedDailyFreeLimit: ESTIMATED_DAILY_FREE_LIMIT,
      percentRemaining,
      queuedCount: waitingItems,
      cacheHitsToday: dailyStats.cacheHitsToday,
      skippedSameLangToday: dailyStats.skippedSameLangToday,
      rateLimitHitsToday: dailyStats.rateLimitHitsToday,
      cacheEntries: {
        translations: TRANSLATION_CACHE.size,
        rewrites: REWRITE_CACHE.size,
        smartReplies: SMART_REPLY_CACHE.size,
      },
      resting: isResting,
      restingSecondsLeft,
      minGapMs: MIN_FREE_GAP_MS,
      resetWindow: 'Midnight Pacific Time (PT)',
      quotaDashboardUrl: 'https://aistudio.google.com/rate-limit',
    });
  });

  // 0b. OFFLINE AI QUEUE — list sender's queued items (never exposes others' originals)
  app.get('/api/nexus/offline-queue', (req, res) => {
    const ownerId = String(req.query?.ownerId || '').trim();
    if (!ownerId) {
      return res.status(400).json({ success: false, message: 'ownerId is required.' });
    }
    const items = Array.from(OFFLINE_AI_QUEUE.values())
      .filter((item) => item.ownerId === ownerId)
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 100);
    return res.json({ success: true, items });
  });

  app.post('/api/nexus/offline-queue/enqueue', (req, res) => {
    const ownerId = String(req.body?.ownerId || '').trim();
    const roomId = String(req.body?.roomId || 'connect-general').trim();
    const originalText = String(req.body?.originalText || req.body?.text || '').trim().slice(0, 3000);
    if (!ownerId || !originalText) {
      return res.status(400).json({ success: false, message: 'ownerId and originalText are required.' });
    }
    const targetLanguage = normalizeLanguage(req.body?.targetLanguage || 'english');
    const sourceLanguage = req.body?.sourceLanguage ? String(req.body.sourceLanguage) : undefined;
    const item = enqueueOfflineAiItem({
      ownerId,
      roomId,
      messageId: req.body?.messageId ? String(req.body.messageId) : undefined,
      vaultEntryId: req.body?.vaultEntryId ? String(req.body.vaultEntryId) : undefined,
      originalText,
      sourceLanguage,
      targetLanguage,
    });
    return res.status(202).json({
      success: true,
      item,
      message: QUEUED_AI_MSG,
    });
  });

  app.post('/api/nexus/offline-queue/flush', async (req, res) => {
    const ownerId = String(req.body?.ownerId || '').trim();
    const forceAll = Boolean(req.body?.forceAll);
    const resolvedCount = await processDueOfflineQueueItems(ownerId || undefined, forceAll);
    const items = ownerId
      ? Array.from(OFFLINE_AI_QUEUE.values())
          .filter((item) => item.ownerId === ownerId)
          .sort((a, b) => b.createdAtMs - a.createdAtMs)
          .slice(0, 100)
      : [];
    return res.json({ success: true, resolvedCount, items });
  });

  app.delete('/api/nexus/offline-queue/:ownerId', (req, res) => {
    const ownerId = String(req.params?.ownerId || '').trim();
    if (!ownerId) {
      return res.status(400).json({ success: false, message: 'ownerId is required.' });
    }
    let deleted = 0;
    for (const [k, item] of OFFLINE_AI_QUEUE.entries()) {
      if (item.ownerId === ownerId) {
        OFFLINE_AI_QUEUE.delete(k);
        deleted += 1;
      }
    }
    return res.json({ success: true, deleted });
  });

  // 1. EFADO SMART TRANSLATOR (Local Dictionary -> Permanent Firestore Cache -> 10/day Limit -> GEMINI_API_KEY_NEW / gemini-3.5-flash-lite)
  const handleTranslateRequest = async (req: express.Request, res: express.Response) => {
    try {
      const cleanText = String(req.body?.text || '').trim().slice(0, 3000);
      if (!cleanText) {
        return res.status(400).json({ success: false, message: 'Text is required for translation.' });
      }
      const lang = normalizeLanguage(req.body?.targetLanguage);
      const sourceLang = req.body?.sourceLanguage ? String(req.body.sourceLanguage) : undefined;
      const forceRetry = Boolean(req.body?.forceRetry);
      const userId = String(req.body?.userId || req.body?.ownerId || req.ip || 'anonymous');

      const result = await executeSmartTranslate({
        text: cleanText,
        targetLanguage: lang,
        sourceLanguage: sourceLang,
        userId,
        forceRetry,
      });

      if (result.ok) {
        return res.json({
          success: true,
          targetLanguage: lang,
          targetLanguageLabel: NEXUS_LANGUAGE_LABELS[lang],
          translatedText: result.translatedText,
          source: result.source,
          cached: Boolean(result.cached),
          skipped: Boolean(result.skipped),
          matchedPhrase: result.matchedPhrase,
          provider: result.source === 'gemini' ? 'gemini' : result.source,
          model: result.source === 'gemini' ? FREE_FLASH_MODEL : undefined,
          geminiCalled: result.source === 'gemini',
          dailyLimit: USER_DAILY_GEMINI_LIMIT,
          usedToday: result.usedToday,
          remainingToday: result.remainingToday,
        });
      }

      const fail = result as Extract<SmartTranslateResult, { ok: false }>;
      return res.status(fail.httpStatus).json({
        success: false,
        translationUnavailable: !fail.limitReached,
        limitReached: Boolean(fail.limitReached),
        fallback: 'original',
        reason: fail.reason,
        resting: Boolean(fail.resting),
        usedToday: fail.usedToday,
        dailyLimit: USER_DAILY_GEMINI_LIMIT,
        geminiCalled: fail.reason !== 'DAILY_FREE_LIMIT_REACHED' && fail.reason !== 'NOT_CONFIGURED',
        message: fail.message,
      });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, TRANSLATION_UNAVAILABLE_MSG);
      console.warn('GEMINI API FAILED - USING FALLBACK', {
        status: mapped.status,
        reason: mapped.reason || 'UPSTREAM_ERROR',
      });
      return res.status(mapped.status).json({
        success: false,
        translationUnavailable: true,
        fallback: 'original',
        reason: mapped.reason || 'UPSTREAM_ERROR',
        resting: mapped.resting,
        message: TRANSLATION_UNAVAILABLE_MSG,
      });
    }
  };
  app.post('/api/nexus/translate', handleTranslateRequest);
  app.post('/api/translate', handleTranslateRequest);

  // 2. REAL Voice-to-Text Transcription (supports EN, Pidgin, Yoruba, Igbo, Hausa, French, Spanish, Arabic, Portuguese)
  app.post('/api/nexus/voice-transcribe', async (req, res) => {
    try {
      const { audioBase64 = '', audioUrl = '', mimeType = 'audio/webm', targetLanguage = '' } = req.body || {};
      const audioAi = getAudioAi();
      const textAi = getTextAi();
      if (!audioAi) {
        return res.status(503).json({
          success: false,
          message: 'Voice transcription service is not configured yet on this server.',
        });
      }

      let base64Body = '';
      let resolvedMime = normalizeAudioMimeType(mimeType);

      if (audioBase64 && String(audioBase64).length > 32) {
        const str = String(audioBase64);
        const match = str.match(/^data:([^;,]+)(?:;[^,]+)*;base64,/i);
        if (match?.[1]) resolvedMime = normalizeAudioMimeType(match[1]);
        base64Body = str.replace(/^data:[^,]+;base64,/i, '').replace(/\s+/g, '').slice(0, 8_000_000);
      } else if (audioUrl) {
        const safeUrl = isSafeHttpsUrl(audioUrl);
        if (!safeUrl) {
          return res.status(400).json({ success: false, message: 'Invalid audio URL.' });
        }
        const dl = await fetch(safeUrl);
        if (!dl.ok) {
          return res.status(400).json({ success: false, message: 'Could not download voice note audio.' });
        }
        const ct = dl.headers.get('content-type');
        if (ct) resolvedMime = normalizeAudioMimeType(ct);
        const ab = await dl.arrayBuffer();
        if (ab.byteLength > 10 * 1024 * 1024) {
          return res.status(413).json({ success: false, message: 'Voice note is too large to transcribe (max 10MB).' });
        }
        base64Body = Buffer.from(ab).toString('base64');
      }

      if (!base64Body || base64Body.length < 32) {
        return res.status(400).json({ success: false, message: 'No voice audio received to convert to text.' });
      }

      const requestedLang = targetLanguage ? normalizeLanguage(targetLanguage) : null;
      const transcribePrompt = requestedLang
        ? `Transcribe this voice note accurately. Preserve the spoken words clearly; if spoken in ${NEXUS_LANGUAGE_LABELS[requestedLang]} or another language, write the transcript cleanly in ${NEXUS_LANGUAGE_LABELS[requestedLang]} (${NEXUS_LANGUAGE_INSTRUCTIONS[requestedLang]}). Return ONLY the transcript text with no quotes or preamble.`
        : 'Transcribe this voice note verbatim into plain text (it may be in English, Nigerian Pidgin, Yoruba, Igbo, Hausa, French, Spanish, Arabic, or Portuguese). Return ONLY the spoken words with no quotes or explanation.';

      const startedAt = Date.now();
      let transcript = '';
      try {
        const interaction = await withTimeout(
          audioAi.interactions.create(
            {
              model: 'gemini-3.5-transcribe',
              input: [
                {
                  type: 'audio',
                  data: base64Body,
                  mime_type: resolvedMime,
                },
                {
                  type: 'text',
                  text: transcribePrompt,
                },
              ],
              store: false,
            },
            AUDIO_INTERACTION_OPTS
          ),
          AI_TIMEOUT_MS
        );
        transcript = String(interaction.output_text || '').trim();
      } catch (primaryErr: any) {
        const primaryStatus = Number(primaryErr?.status || primaryErr?.statusCode || 0);
        const remainingMs = AI_TIMEOUT_MS - (Date.now() - startedAt);
        // Retry with gemini-helium audio multimodal only if transcribe model errors fast (not on timeout/429/403/401)
        if (textAi && !isTimeoutError(primaryErr) && remainingMs > 4000 && primaryStatus !== 429 && primaryStatus !== 403 && primaryStatus !== 401) {
          const fallbackInteraction = await withTimeout(
            textAi.interactions.create(
              {
                model: 'gemini-helium',
                input: [
                  {
                    type: 'audio',
                    data: base64Body,
                    mime_type: resolvedMime,
                  },
                  {
                    type: 'text',
                    text: transcribePrompt,
                  },
                ],
                generation_config: { thinking_level: 'minimal' },
                store: false,
              },
              { ...AUDIO_INTERACTION_OPTS, timeout_ms: remainingMs }
            ),
            remainingMs
          );
          transcript = String(fallbackInteraction.output_text || '').trim();
        } else {
          throw primaryErr;
        }
      }

      if (!transcript) {
        return res.status(422).json({
          success: false,
          message: 'Could not detect clear speech in this voice note. Please try speaking closer to the mic.',
        });
      }

      // If caller asked for a specific target language, ensure accurate translation into that language within remaining budget
      let finalTranscript = transcript.replace(/^["'“”]|["'“”]$/g, '').trim();
      const remainingForTranslate = AI_TIMEOUT_MS - (Date.now() - startedAt);
      if (requestedLang && textAi && req.body?.forceTranslate === true && remainingForTranslate > 3000) {
        try {
          finalTranscript = await runTranslationWithRetry(textAi, finalTranscript, requestedLang, remainingForTranslate);
        } catch {
          // Keep verbatim transcript if secondary translation fails or times out
        }
      }

      return res.json({
        success: true,
        transcript: finalTranscript,
        language: requestedLang || 'auto',
        languageLabel: requestedLang ? NEXUS_LANGUAGE_LABELS[requestedLang] : 'Auto-Detected',
      });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Voice-to-text conversion failed. Please try again.');
      return res.status(mapped.status).json({
        success: false,
        message: mapped.message,
      });
    }
  });

  // 3. REAL Text-to-Voice ("Listen" button) via gemini-3.8-flash-lite-tts
  app.post('/api/nexus/tts', async (req, res) => {
    try {
      const cleanText = String(req.body?.text || '').trim().slice(0, 1500);
      if (!cleanText) {
        return res.status(400).json({ success: false, message: 'Text is required to generate speech.' });
      }
      const lang = normalizeLanguage(req.body?.language);
      const voiceName = String(req.body?.voice || 'Kore');
      const allowedVoices = new Set(['Kore', 'Puck', 'Charon', 'Aoede', 'Fenrir', 'Zephyr']);
      const safeVoice = allowedVoices.has(voiceName) ? voiceName : 'Kore';

      const audioAi = getAudioAi();
      if (!audioAi) {
        return res.status(503).json({
          success: false,
          message: 'Text-to-voice service is not configured yet on this server.',
        });
      }

      const interaction = await withTimeout(
        audioAi.interactions.create(
          {
            model: 'gemini-3.8-flash-lite-tts',
            input: [
              {
                type: 'text',
                text: cleanText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: 'Clear, warm, natural conversational voice',
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: NEXUS_BCP47_MAP[lang] || 'en-US',
                  voice: safeVoice,
                },
              ],
            },
            store: false,
          },
          AUDIO_INTERACTION_OPTS
        ),
        AI_TIMEOUT_MS
      );

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({
          success: false,
          message: 'Could not generate audio for this message.',
        });
      }

      return res.json({
        success: true,
        mimeType: audio.mime_type || 'audio/wav',
        audioBase64: audio.data,
        language: lang,
        languageLabel: NEXUS_LANGUAGE_LABELS[lang],
      });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Text-to-voice failed. Please try again.');
      return res.status(mapped.status).json({
        success: false,
        message: mapped.message,
      });
    }
  });

  // 4. AI Smart Reply (3 real contextual replies)
  app.post('/api/nexus/smart-replies', async (req, res) => {
    try {
      const lastMessage = String(req.body?.lastMessage || req.body?.message || req.body?.prompt || '').trim().slice(0, 1200);
      const userName = String(req.body?.userName || 'Member').trim().slice(0, 60);
      const lang = normalizeLanguage(req.body?.targetLanguage || 'english');
      const forceRetry = Boolean(req.body?.forceRetry);
      if (!lastMessage) {
        return res.status(400).json({ success: false, message: 'Message context is required.' });
      }
      const cacheKey = makeCacheKey(`sr:${lang}`, lastMessage);
      const cachedReplies = getLru(SMART_REPLY_CACHE, cacheKey);
      if (cachedReplies) {
        syncDailyStats();
        dailyStats.cacheHitsToday += 1;
        return res.json({ success: true, suggestions: cachedReplies, language: lang, cached: true });
      }
      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({ success: false, message: 'AI Smart Reply is not configured yet.' });
      }

      const interaction = await enqueueFreeAiCall(
        () =>
          withTimeout(
            ai.interactions.create(
              {
                model: FREE_FLASH_MODEL,
                input: `Last message received by ${userName}: "${lastMessage}"\nGenerate exactly 3 short, natural, helpful chat reply suggestions (max 12 words each) in ${NEXUS_LANGUAGE_INSTRUCTIONS[lang]}.`,
                system_instruction: 'Return JSON with a "suggestions" array containing exactly 3 short reply strings.',
                generation_config: { thinking_level: 'minimal' },
                response_format: {
                  type: 'text',
                  mime_type: 'application/json',
                  schema: {
                    type: 'object',
                    properties: {
                      suggestions: {
                        type: 'array',
                        items: { type: 'string' },
                      },
                    },
                    required: ['suggestions'],
                  },
                },
                store: false,
              },
              TEXT_INTERACTION_OPTS
            ),
            AI_TIMEOUT_MS
          ),
        forceRetry
      );

      const parsed = JSON.parse(interaction.output_text?.trim() || '{"suggestions":[]}');
      const suggestions = Array.isArray(parsed?.suggestions)
        ? parsed.suggestions.map((s: any) => String(s || '').trim()).filter(Boolean).slice(0, 3)
        : [];
      if (suggestions.length === 0) {
        return res.status(502).json({ success: false, message: 'Could not generate smart replies.' });
      }
      setLru(SMART_REPLY_CACHE, cacheKey, suggestions, MAX_SMART_REPLY_CACHE);

      return res.json({ success: true, suggestions, language: lang });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Could not generate smart replies right now.');
      return res.status(mapped.status).json({
        success: false,
        reason: mapped.reason,
        resting: mapped.resting,
        message: mapped.message,
      });
    }
  });

  // 5. AI Summarize Long Chat
  app.post('/api/nexus/summarize-chat', async (req, res) => {
    try {
      const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const roomName = String(req.body?.roomName || 'EFADO Chat').trim().slice(0, 80);
      const lang = normalizeLanguage(req.body?.targetLanguage || 'english');
      const lines = rawMessages
        .slice(-80)
        .map((m: any) => {
          const sender = String(m?.senderName || m?.sender || 'Member').slice(0, 40);
          const content = String(m?.content || m?.text || m?.transcript || '').replace(/\s+/g, ' ').trim().slice(0, 280);
          return content ? `${sender}: ${content}` : '';
        })
        .filter(Boolean);

      if (lines.length === 0) {
        return res.status(400).json({ success: false, message: 'No messages available to summarize yet.' });
      }

      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({ success: false, message: 'AI Chat Summary is not configured yet.' });
      }

      const interaction = await withTimeout(
        ai.interactions.create(
          {
            model: 'gemini-helium',
            input: `Summarize this EFADO Connect chat ("${roomName}") concisely in ${NEXUS_LANGUAGE_INSTRUCTIONS[lang]}.\nFormat as:\n• 3-5 brief bullet points of key info/decisions\n• Next step / action item (if any)\n\nMessages:\n${lines.join('\n')}`,
            system_instruction: 'Be crisp, accurate, friendly, and easy to scan on a mobile screen. Preserve exact dates, times, prices, and EFADO codes.',
            generation_config: { thinking_level: 'low' },
            store: false,
          },
          TEXT_INTERACTION_OPTS
        ),
        AI_TIMEOUT_MS
      );

      const summary = String(interaction.output_text || '').trim();
      if (!summary) {
        return res.status(502).json({ success: false, message: 'Could not summarize chat.' });
      }

      return res.json({
        success: true,
        summary,
        messageCount: lines.length,
        language: lang,
        languageLabel: NEXUS_LANGUAGE_LABELS[lang],
      });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Could not summarize this chat right now.');
      return res.status(mapped.status).json({ success: false, message: mapped.message });
    }
  });

  // 6. Server-side Study Platform AI Assistant (Notes, Quiz, Tutor Chat)
  app.post('/api/nexus/study-assist', async (req, res) => {
    try {
      const mode = String(req.body?.mode || 'chat').trim().toLowerCase();
      const examType = String(req.body?.examType || 'JAMB').trim().slice(0, 30);
      const subject = String(req.body?.subject || 'General').trim().slice(0, 60);
      const topic = String(req.body?.topic || '').trim().slice(0, 120);
      const message = String(req.body?.message || '').trim().slice(0, 1500);
      const studentName = String(req.body?.studentName || 'Candidate').trim().slice(0, 60);

      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({
          success: false,
          message: 'AI study service is not configured yet on this server.',
        });
      }

      if (mode === 'notes') {
        const prompt = `You are a world-class academic tutor preparing Nigerian candidates for ${examType} in ${subject}. Generate structured, detailed, high-yield study notes on "${topic || subject}". Include key formulas/rules, definitions, common examination traps, and 2 quick shortcut tricks. Use bullet points and clean headers.`;
        const interaction = await withTimeout(
          ai.interactions.create(
            {
              model: 'gemini-helium',
              input: prompt,
              generation_config: { thinking_level: 'low' },
              store: false,
            },
            TEXT_INTERACTION_OPTS
          ),
          AI_TIMEOUT_MS
        );
        const text = String(interaction.output_text || '').trim();
        if (!text) return res.status(502).json({ success: false, message: 'Could not generate study notes.' });
        return res.json({ success: true, text });
      }

      if (mode === 'quiz') {
        const prompt = `Generate 3 tactical, syllabus-compliant multiple-choice questions for ${examType} in "${subject}" on "${topic || subject}".`;
        const interaction = await withTimeout(
          ai.interactions.create(
            {
              model: 'gemini-helium',
              input: prompt,
              system_instruction: 'Return JSON with a "questions" array of exactly 3 objects containing "question", "options" (4 strings), "answerIndex" (0-3), and "explanation".',
              generation_config: { thinking_level: 'low' },
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: {
                  type: 'object',
                  properties: {
                    questions: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          question: { type: 'string' },
                          options: { type: 'array', items: { type: 'string' } },
                          answerIndex: { type: 'integer' },
                          explanation: { type: 'string' },
                        },
                        required: ['question', 'options', 'answerIndex', 'explanation'],
                      },
                    },
                  },
                  required: ['questions'],
                },
              },
              store: false,
            },
            TEXT_INTERACTION_OPTS
          ),
          AI_TIMEOUT_MS
        );
        const parsed = JSON.parse(interaction.output_text?.trim() || '{"questions":[]}');
        const questions = Array.isArray(parsed?.questions) ? parsed.questions.slice(0, 3) : [];
        if (questions.length === 0) return res.status(502).json({ success: false, message: 'Could not generate quiz questions.' });
        return res.json({ success: true, questions });
      }

      if (!message) {
        return res.status(400).json({ success: false, message: 'Question is required.' });
      }
      const interaction = await withTimeout(
        ai.interactions.create(
          {
            model: 'gemini-helium',
            input: `You are a helpful AI Academic Advisor for Nigerian entrance exams (JAMB, WAEC, NECO, POST-UTME). Student: ${studentName}. Question: "${message}". Provide an encouraging, clear, syllabus-focused answer under 150 words.`,
            generation_config: { thinking_level: 'minimal' },
            store: false,
          },
          TEXT_INTERACTION_OPTS
        ),
        AI_TIMEOUT_MS
      );
      const text = String(interaction.output_text || '').trim();
      if (!text) return res.status(502).json({ success: false, message: 'Could not generate response.' });
      return res.json({ success: true, text });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Study assistant is unavailable right now.');
      return res.status(mapped.status).json({ success: false, message: mapped.message });
    }
  });

  // 7. AI Grammar Fix & Tone Changer (Formal / Friendly / Pidgin)
  app.post('/api/nexus/rewrite', async (req, res) => {
    try {
      const cleanText = String(req.body?.text || '').trim().slice(0, 2000);
      const mode = String(req.body?.mode || 'grammar').toLowerCase().trim();
      const forceRetry = Boolean(req.body?.forceRetry);
      if (!cleanText) {
        return res.status(400).json({ success: false, message: 'Type a message first before using AI rewrite.' });
      }
      const cacheKey = makeCacheKey(`rw:${mode}`, cleanText);
      const cachedRewrite = getLru(REWRITE_CACHE, cacheKey);
      if (cachedRewrite) {
        syncDailyStats();
        dailyStats.cacheHitsToday += 1;
        return res.json({ success: true, mode, rewrittenText: cachedRewrite, cached: true });
      }
      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({
          success: false,
          message: 'AI writing helper is not configured yet on this server.',
        });
      }

      const modeInstructions: Record<string, string> = {
        grammar: 'Fix spelling, punctuation, and grammar while keeping the exact meaning, names, numbers, and EFADO codes intact.',
        formal: 'Rewrite this message in polite, clear, professional formal English while keeping names, numbers, and codes intact.',
        friendly: 'Rewrite this message in a warm, natural, friendly, encouraging tone while keeping names, numbers, and codes intact.',
        pidgin: 'Rewrite this message in authentic, friendly everyday Nigerian Pidgin English while keeping names, numbers, and codes intact.',
      };
      const instruction = modeInstructions[mode] || modeInstructions.grammar;

      const interaction = await enqueueFreeAiCall(
        () =>
          withTimeout(
            ai.interactions.create(
              {
                model: FREE_FLASH_MODEL,
                input: `${instruction}\n\nMessage:\n${cleanText}`,
                system_instruction: 'Return ONLY the rewritten message text itself — no quotes, no preamble, no labels.',
                generation_config: { thinking_level: 'minimal' },
                store: false,
              },
              TEXT_INTERACTION_OPTS
            ),
            AI_TIMEOUT_MS
          ),
        forceRetry
      );

      const rewrittenText = String(interaction.output_text || '').trim().replace(/^["'“”]|["'“”]$/g, '').trim();
      if (!rewrittenText) {
        return res.status(502).json({ success: false, message: 'Could not rewrite message.' });
      }
      setLru(REWRITE_CACHE, cacheKey, rewrittenText, MAX_REWRITE_CACHE);
      return res.json({ success: true, mode, rewrittenText });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Could not rewrite message right now.');
      return res.status(mapped.status).json({
        success: false,
        reason: mapped.reason,
        resting: mapped.resting,
        message: mapped.message,
      });
    }
  });

  // 8. CREATOR VAULT PROCESSOR — Strictly returns ONLY polished/translated output (NEVER original on failure)
  app.post('/api/nexus/creator-vault/process', async (req, res) => {
    try {
      const mode = String(req.body?.mode || 'translate').toLowerCase().trim();
      const targetLanguage = normalizeLanguage(req.body?.targetLanguage || 'english');
      const rewriteMode = String(req.body?.rewriteMode || 'grammar').toLowerCase().trim();
      const originalText = String(req.body?.originalText || req.body?.text || '').trim().slice(0, 3000);
      const audioBase64Raw = String(req.body?.audioBase64 || '').trim();
      const rawMime = normalizeAudioMimeType(req.body?.mimeType || 'audio/webm');
      const voiceName = String(req.body?.voice || 'Kore');
      const allowedVoices = new Set(['Kore', 'Puck', 'Charon', 'Aoede', 'Fenrir', 'Zephyr']);
      const safeVoice = allowedVoices.has(voiceName) ? voiceName : 'Kore';

      const textAi = getTextAi();
      const audioAi = getAudioAi();

      const sourceLanguage = req.body?.sourceLanguage ? String(req.body.sourceLanguage) : undefined;
      const forceRetry = Boolean(req.body?.forceRetry);
      const userId = String(req.body?.userId || req.body?.ownerId || req.ip || 'anonymous');

      if (mode === 'translate') {
        if (!originalText) {
          return res.status(400).json({
            success: false,
            recipientPlaceholder: 'Sender is preparing message',
            message: 'Message text is required.',
          });
        }
        const result = await executeSmartTranslate({
          text: originalText,
          targetLanguage,
          sourceLanguage,
          userId,
          forceRetry,
        });
        if (result.ok) {
          return res.json({
            success: true,
            mode: 'translate',
            targetLanguage,
            targetLanguageLabel: NEXUS_LANGUAGE_LABELS[targetLanguage],
            translatedText: result.translatedText,
            deliveredText: result.translatedText,
            source: result.source,
            cached: Boolean(result.cached),
            skipped: Boolean(result.skipped),
            matchedPhrase: result.matchedPhrase,
            provider: result.source === 'gemini' ? 'gemini' : result.source,
            model: result.source === 'gemini' ? FREE_FLASH_MODEL : undefined,
            dailyLimit: USER_DAILY_GEMINI_LIMIT,
            usedToday: result.usedToday,
            remainingToday: result.remainingToday,
          });
        }
        const fail = result as Extract<SmartTranslateResult, { ok: false }>;
        return res.status(fail.httpStatus).json({
          success: false,
          translationUnavailable: !fail.limitReached,
          limitReached: Boolean(fail.limitReached),
          fallback: 'original',
          reason: fail.reason,
          resting: Boolean(fail.resting),
          usedToday: fail.usedToday,
          dailyLimit: USER_DAILY_GEMINI_LIMIT,
          recipientPlaceholder: fail.message,
          message: fail.message,
        });
      }

      if (!textAi) {
        return res.status(503).json({
          success: false,
          reason: 'NOT_CONFIGURED',
          recipientPlaceholder: 'Sender is preparing message',
          message: 'GEMINI_API_KEY_NEW is not configured on this server.',
        });
      }

      if (mode === 'rewrite') {
        if (!originalText) {
          return res.status(400).json({
            success: false,
            recipientPlaceholder: 'Sender is preparing message',
            message: 'Message text is required.',
          });
        }
        const modeInstructions: Record<string, string> = {
          grammar: 'Fix spelling, punctuation, and grammar while keeping the exact meaning, names, numbers, and EFADO codes intact.',
          formal: 'Rewrite this message in polite, clear, professional formal English while keeping names, numbers, and codes intact.',
          friendly: 'Rewrite this message in a warm, natural, friendly, encouraging tone while keeping names, numbers, and codes intact.',
          pidgin: 'Rewrite this message in authentic, friendly everyday Nigerian Pidgin English while keeping names, numbers, and codes intact.',
        };
        const instruction = modeInstructions[rewriteMode] || modeInstructions.grammar;
        const interaction = await withTimeout(
          textAi.interactions.create(
            {
              model: 'gemini-helium',
              input: `${instruction}\n\nMessage:\n${originalText}`,
              system_instruction: 'Return ONLY the rewritten message text itself — no quotes, no preamble, no labels.',
              generation_config: { thinking_level: 'minimal' },
              store: false,
            },
            TEXT_INTERACTION_OPTS
          ),
          AI_TIMEOUT_MS
        );
        const rewrittenText = String(interaction.output_text || '').trim().replace(/^["'“”]|["'“”]$/g, '').trim();
        if (!rewrittenText) {
          return res.status(502).json({
            success: false,
            recipientPlaceholder: 'Sender is preparing message',
            message: 'Could not rewrite message. Please retry.',
          });
        }
        return res.json({
          success: true,
          mode: 'rewrite',
          rewriteMode,
          deliveredText: rewrittenText,
        });
      }

      if (mode === 'voice_translate') {
        if (!audioAi) {
          return res.status(503).json({
            success: false,
            reason: 'NOT_CONFIGURED',
            recipientPlaceholder: 'Sender is preparing message',
            message: 'GEMINI_API_KEY_NEW is not configured for voice translation.',
          });
        }
        let textToSpeak = originalText;
        if (!textToSpeak && audioBase64Raw.length > 32) {
          const base64Body = audioBase64Raw.replace(/^data:[^,]+;base64,/i, '').replace(/\s+/g, '').slice(0, 8_000_000);
          const transcribeRes = await withTimeout(
            audioAi.interactions.create(
              {
                model: 'gemini-3.5-transcribe',
                input: [
                  { type: 'audio', data: base64Body, mime_type: rawMime },
                  { type: 'text', text: 'Transcribe this speech verbatim into plain text only.' },
                ],
                store: false,
              },
              AUDIO_INTERACTION_OPTS
            ),
            AI_TIMEOUT_MS
          );
          textToSpeak = String(transcribeRes.output_text || '').trim();
        }
        if (!textToSpeak) {
          return res.status(400).json({
            success: false,
            recipientPlaceholder: 'Sender is preparing message',
            message: 'No clear speech or text found to translate.',
          });
        }
        const translatedText = await runTranslationWithRetry(textAi, textToSpeak, targetLanguage);
        const ttsInteraction = await withTimeout(
          audioAi.interactions.create(
            {
              model: 'gemini-3.8-flash-lite-tts',
              input: [
                {
                  type: 'text',
                  text: translatedText,
                  annotations: [{ type: 'speech_metadata', style: 'Clear, warm, natural conversational voice' }],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [
                  {
                    language: NEXUS_BCP47_MAP[targetLanguage] || 'en-US',
                    voice: safeVoice,
                  },
                ],
              },
              store: false,
            },
            AUDIO_INTERACTION_OPTS
          ),
          AI_TIMEOUT_MS
        );
        const audio = ttsInteraction.output_audio;
        if (!audio?.data) {
          return res.status(502).json({
            success: false,
            recipientPlaceholder: 'Sender is preparing message',
            message: 'Translated voice could not be generated. Please retry.',
          });
        }
        return res.json({
          success: true,
          mode: 'voice_translate',
          targetLanguage,
          targetLanguageLabel: NEXUS_LANGUAGE_LABELS[targetLanguage],
          deliveredText: translatedText,
          deliveredAudioBase64: audio.data,
          deliveredMimeType: audio.mime_type || 'audio/wav',
          note: 'Spoken translation uses Gemini TTS voice; exact sender voice cloning requires ELEVENLABS_API_KEY.',
        });
      }

      return res.status(400).json({
        success: false,
        recipientPlaceholder: 'Sender is preparing message',
        message: 'Unsupported Creator Vault mode.',
      });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Processing failed. Please retry.');
      return res.status(mapped.status).json({
        success: false,
        reason: mapped.reason,
        resting: mapped.resting,
        recipientPlaceholder: 'Sender is preparing message',
        message: mapped.message,
      });
    }
  });

  // ============================================================================
  // EFADO AI ASSISTANT (ONE KEY ONLY: GEMINI_API_KEY_NEW · gemini-3.5-flash-lite)
  // Separate 10/day limit from Smart Translator. Quick local dictionary hits cost 0.
  // ============================================================================
  const EFADO_AI_DAILY_LIMIT = 10;
  const EFADO_AI_LIMIT_MSG =
    'Free AI limit finished for today. Come back tomorrow. You can still chat, post, and use common phrase translation in Nexus Hub.';
  const EFADO_AI_RESTING_MSG =
    'EFADO AI is resting small, try again in few minutes. Your Nexus Hub chat and posts are still working.';
  const EFADO_AI_SYSTEM_PROMPT =
    'You are EFADO AI Assistant, friendly Nigerian assistant inside EFADO Nexus Hub in Bonny, Rivers State. Help users write posts, translate English/Pidgin/Yoruba/Igbo/Hausa, explain school topics simply, give small business ideas, and help use EFADO. Speak simple, warm, clear English, mix small Pidgin only if user uses Pidgin. Keep answers short unless user asks for long explanation. Never claim to be Meta AI, ChatGPT, or Gemini. If asked who you are, say: I am EFADO AI Assistant. Do not give medical diagnosis, do not help with fraud, exam malpractice, or illegal things. Encourage users to post and connect in Nexus Hub.';

  const EFADO_AI_DAILY_LIMIT_MEM = new Map<string, number>();

  function makeEfadoAiLimitDocId(userId: string, dateKey: string): string {
    return `efai_${sanitizeUserId(userId)}_${dateKey}`;
  }

  async function getEfadoAiCallsToday(userId?: string): Promise<number> {
    syncDailyStats();
    const dateKey = dailyStats.dateKey;
    const safeUid = sanitizeUserId(userId);
    const docId = makeEfadoAiLimitDocId(safeUid, dateKey);
    const memCount = EFADO_AI_DAILY_LIMIT_MEM.get(docId) || 0;
    try {
      const db = getServerDb();
      const snap = await db.collection('efado_ai_assistant_limits').doc(docId).get();
      if (snap?.exists) {
        const dbCount = Number(snap.data()?.usedToday || 0);
        const best = Math.max(memCount, dbCount);
        EFADO_AI_DAILY_LIMIT_MEM.set(docId, best);
        return best;
      }
    } catch {
      // Non-blocking fallback to in-memory counter
    }
    return memCount;
  }

  async function incrementEfadoAiCallsToday(userId?: string): Promise<number> {
    syncDailyStats();
    const dateKey = dailyStats.dateKey;
    const safeUid = sanitizeUserId(userId);
    const docId = makeEfadoAiLimitDocId(safeUid, dateKey);
    const nextCount = (EFADO_AI_DAILY_LIMIT_MEM.get(docId) || 0) + 1;
    EFADO_AI_DAILY_LIMIT_MEM.set(docId, nextCount);
    try {
      const db = getServerDb();
      const ref = db.collection('efado_ai_assistant_limits').doc(docId);
      const snap = await ref.get().catch(() => null);
      const dbCount = snap?.exists ? Number(snap.data()?.usedToday || 0) : 0;
      const finalCount = Math.max(nextCount, dbCount + 1);
      EFADO_AI_DAILY_LIMIT_MEM.set(docId, finalCount);
      await ref.set(
        {
          userId: safeUid,
          dateKey,
          usedToday: finalCount,
          dailyLimit: EFADO_AI_DAILY_LIMIT,
          updatedAtIso: new Date().toISOString(),
        },
        { merge: true }
      );
      return finalCount;
    } catch {
      return nextCount;
    }
  }

  function tryQuickLocalDictionaryTranslation(prompt: string): { reply: string; matchedPhrase: string; targetLanguage: string } | null {
    const raw = String(prompt || '').trim();
    if (!raw || raw.length > 120) return null;

    const langMatch = raw.match(
      /^(?:please\s+)?(?:translate|how\s+(?:do\s+you|to)\s+say)\s+["'“”]?(.+?)["'“”]?\s+(?:to|in|into)\s+(english|pidgin|naija(?:\s+pidgin)?|yoruba|yorùbá|igbo|hausa)\??$/i
    );
    if (!langMatch) return null;
    const phrase = langMatch[1].trim();
    const targetRaw = langMatch[2].toLowerCase().trim();
    const targetLang: 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa' =
      targetRaw.includes('pidgin') ? 'pidgin'
      : targetRaw.startsWith('yor') ? 'yoruba'
      : targetRaw === 'igbo' ? 'igbo'
      : targetRaw === 'hausa' ? 'hausa'
      : 'english';

    const hit = lookupEfadoLocalDictionary(phrase, targetLang);
    if (!hit) return null;
    return {
      reply: `In ${NEXUS_LANGUAGE_LABELS[targetLang]}, "${phrase}" is: **${hit.translatedText}**\n\n(Instant from EFADO Dictionary — 0 free questions used!)`,
      matchedPhrase: hit.matchedPhrase,
      targetLanguage: targetLang,
    };
  }

  function isRetryableAiFailure(err: any): boolean {
    const mapped = extractGeminiErrorMessage(err, EFADO_AI_RESTING_MSG);
    if (mapped.status === 429 || mapped.status === 504 || (mapped.status === 503 && mapped.reason !== 'INVALID_KEY')) {
      return true;
    }
    const raw = String(err?.message || err || '');
    return /429|RESOURCE_EXHAUSTED|quota|timeout|ETIMEDOUT|ECONNRESET|ENOTFOUND|fetch failed|network/i.test(raw);
  }

  async function callEfadoAiOnce(
    ai: GoogleGenAI,
    prompt: string,
    systemInstruction: string,
    forceRetry = false
  ): Promise<string> {
    return enqueueFreeAiCall(async () => {
      const interaction = await withTimeout(
        ai.interactions.create(
          {
            model: FREE_FLASH_MODEL,
            input: prompt,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: 'minimal',
            },
            store: false,
          },
          TEXT_INTERACTION_OPTS
        ),
        AI_TIMEOUT_MS
      );
      const out = String(interaction.output_text || '').trim();
      if (out) return out;
      throw new Error('Empty response returned from EFADO AI.');
    }, forceRetry);
  }

  async function callEfadoAiWithSingleRetry(
    ai: GoogleGenAI,
    prompt: string,
    systemInstruction: string
  ): Promise<string> {
    try {
      return await callEfadoAiOnce(ai, prompt, systemInstruction, false);
    } catch (firstErr: any) {
      if (isRetryableAiFailure(firstErr)) {
        await new Promise((r) => setTimeout(r, RETRY_429_DELAY_MS));
        return await callEfadoAiOnce(ai, prompt, systemInstruction, true);
      }
      throw firstErr;
    }
  }

  const handleEfadoAiStatus = async (req: express.Request, res: express.Response) => {
    const userId = String(req.query?.userId || req.ip || 'anonymous');
    const usedToday = await getEfadoAiCallsToday(userId);
    const remainingToday = Math.max(0, EFADO_AI_DAILY_LIMIT - usedToday);
    return res.json({
      success: true,
      configured: Boolean(getGeminiApiKey()),
      model: FREE_FLASH_MODEL,
      oneKeyOnly: true,
      envKeyName: 'GEMINI_API_KEY_NEW',
      dailyLimit: EFADO_AI_DAILY_LIMIT,
      usedToday,
      remainingToday,
      limitReached: usedToday >= EFADO_AI_DAILY_LIMIT,
    });
  };
  app.get('/api/efado-ai/status', handleEfadoAiStatus);
  app.get('/api/efado-ai', handleEfadoAiStatus);

  app.post('/api/efado-ai', async (req, res) => {
    try {
      const rawMode = String(req.body?.mode || 'chat').trim().toLowerCase();

      // Phase 4B: Admin-only balanced standardized answer for Daily Gist (never auto-publishes)
      if (rawMode === 'gist_standardized_answer') {
        const gistAdminEmails = new Set([
          'efado226@gmail.com',
          'efadofestus@gmail.com',
          'festdanemh@gmail.com',
        ]);
        const bossAdmin = await verifyAnyBossAdminRequest(req, false).catch(() => null);
        const bearerUser = bossAdmin ? null : await verifyBearerUser(req).catch(() => null);
        const isAllowedAdmin = Boolean(
          bossAdmin?.email ||
            (bearerUser?.email && gistAdminEmails.has(String(bearerUser.email).trim().toLowerCase()))
        );
        if (!bossAdmin && !bearerUser) {
          return res.status(401).json({
            success: false,
            message: 'Please sign in as an EFADO admin to generate a standardized answer.',
          });
        }
        if (!isAllowedAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Only EFADO admins can generate standardized answers.',
          });
        }

        const ai = getTextAi();
        if (!ai) {
          return res.status(503).json({
            success: false,
            message: 'Existing AI service is not configured (GEMINI_API_KEY_NEW is missing).',
          });
        }

        const question = String(req.body?.question || '').trim().slice(0, 300);
        const optionA = String(req.body?.optionALabel || 'Option A').trim().slice(0, 100);
        const optionB = String(req.body?.optionBLabel || 'Option B').trim().slice(0, 100);
        const countA = Math.max(0, Math.floor(Number(req.body?.countA) || 0));
        const countB = Math.max(0, Math.floor(Number(req.body?.countB) || 0));
        const total = Math.max(0, Math.floor(Number(req.body?.total) || countA + countB));
        const pctA = Math.max(0, Math.min(100, Math.round(Number(req.body?.pctA) || 0)));
        const pctB = Math.max(0, Math.min(100, Math.round(Number(req.body?.pctB) || 0)));
        const rawWinner = String(req.body?.winner || '').trim();
        const winnerLabel =
          rawWinner === 'A'
            ? `Option A (${optionA})`
            : rawWinner === 'B'
              ? `Option B (${optionB})`
              : rawWinner === 'Tie'
                ? 'Tie'
                : 'No winner yet (0 votes)';

        if (!question) {
          return res.status(400).json({
            success: false,
            message: "Yesterday's question is required to generate an answer.",
          });
        }

        const rawReasons = Array.isArray(req.body?.topReasons) ? req.body.topReasons : [];
        const topReasons = rawReasons
          .slice(0, 10)
          .map((item: any, idx: number) => {
            const side = item?.choice === 'B' ? 'B' : 'A';
            const text = String(item?.reason || '').trim().slice(0, 280);
            const likes = Math.max(0, Math.floor(Number(item?.likes) || 0));
            if (!text) return '';
            return `${idx + 1}. [Side ${side}, ${likes} ${likes === 1 ? 'like' : 'likes'}] ${text}`;
          })
          .filter(Boolean);

        const reasonsBlock =
          topReasons.length > 0
            ? topReasons.join('\n')
            : 'No written voter reasons were submitted yesterday.';

        const systemInstruction = [
          'You are the neutral editorial writer for EFADO Nexus Gist World.',
          'Write ONE balanced standardized answer summarizing yesterday’s community debate.',
          'Rules:',
          '- Strictly 120 to 180 words total (aim for ~150 words).',
          '- Respectful, fair, and calm toward both sides.',
          '- If there is a winner, explain clearly why the winning side won based on the votes and reasons, AND highlight the strongest point made by the other side.',
          '- If it is a tie or there were no votes, present the strongest practical points of both sides neutrally.',
          '- No insults, mocking, shaming, or dismissive language.',
          '- No religious preaching, Bible/Quran quotes, or lecturing.',
          '- Output plain, flowing prose (1 or 2 short paragraphs) with NO title, NO markdown symbols, NO bullet points, and NO surrounding quotation marks.',
        ].join('\n');

        const prompt = [
          `Question: ${question}`,
          `Option A: ${optionA} (${pctA}%, ${countA} votes)`,
          `Option B: ${optionB} (${pctB}%, ${countB} votes)`,
          `Total votes: ${total}`,
          `Winner: ${winnerLabel}`,
          '',
          'Top reasons from voters (ranked by likes):',
          reasonsBlock,
          '',
          'Write the balanced 120-180 word standardized answer now.',
        ].join('\n');

        try {
          const rawReply = await callEfadoAiWithSingleRetry(ai, prompt, systemInstruction);
          const cleanedReply = rawReply.replace(/^["'“”]+|["'“”]+$/g, '').trim();
          return res.json({
            success: true,
            mode: 'gist_standardized_answer',
            reply: cleanedReply,
            source: 'gemini',
            model: FREE_FLASH_MODEL,
          });
        } catch (aiErr: any) {
          const mapped = extractGeminiErrorMessage(aiErr, EFADO_AI_RESTING_MSG);
          console.warn('GIST STANDARDIZED ANSWER AI FAILED', {
            status: mapped.status,
            reason: mapped.reason || 'UPSTREAM_ERROR',
            model: FREE_FLASH_MODEL,
          });
          return res.status(mapped.status === 429 ? 429 : 503).json({
            success: false,
            message: mapped.message || EFADO_AI_RESTING_MSG,
          });
        }
      }

      // Phase 5B: Admin-only AI image generation for Daily Gist Option A or B (returns binary base64 for Storage upload)
      if (rawMode === 'gist_generate_image') {
        const gistAdminEmails = new Set([
          'efado226@gmail.com',
          'efadofestus@gmail.com',
          'festdanemh@gmail.com',
        ]);
        const bossAdmin = await verifyAnyBossAdminRequest(req, false).catch(() => null);
        const bearerUser = bossAdmin ? null : await verifyBearerUser(req).catch(() => null);
        const isAllowedAdmin = Boolean(
          bossAdmin?.email ||
            (bearerUser?.email && gistAdminEmails.has(String(bearerUser.email).trim().toLowerCase()))
        );
        if (!bossAdmin && !bearerUser) {
          return res.status(401).json({
            success: false,
            message: 'Please sign in as an EFADO admin to generate images.',
          });
        }
        if (!isAllowedAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Only EFADO admins can generate Daily Gist images.',
          });
        }

        const ai = getImageAi();
        if (!ai) {
          return res.status(503).json({
            success: false,
            message: 'Existing AI service is not configured (GEMINI_API_KEY_NEW is missing).',
          });
        }

        const side = String(req.body?.side || '').trim().toUpperCase() === 'B' ? 'B' : 'A';
        const question = String(req.body?.question || '').trim().slice(0, 260);
        const optionLabel = String(req.body?.optionLabel || '').trim().slice(0, 100);
        const optionDesc = String(req.body?.optionDesc || '').trim().slice(0, 160);

        if (!question || !optionLabel) {
          return res.status(400).json({
            success: false,
            message: `Question and Option ${side} label are required before generating the image.`,
          });
        }

        const sharedStyle =
          'Vibrant modern African editorial illustration style, warm expressive colors, bold clean outlines, rich cultural warmth, crisp studio-quality lighting, cohesive artistic finish, portrait orientation (3:4).';
        const paletteHint =
          side === 'A'
            ? 'Incorporate subtle deep royal purple and warm ambient accents naturally into the scene.'
            : 'Incorporate subtle warm golden amber and sunlit accents naturally into the scene.';
        const sceneDesc = optionDesc ? `${optionLabel} (${optionDesc})` : optionLabel;
        const imagePrompt = [
          sharedStyle,
          `Context debate question: "${question}".`,
          `Depict ONE clear, respectful, evocative scene representing ONLY this side: ${sceneDesc}.`,
          paletteHint,
          'Keep the lower 20% of the frame visually calm and slightly darker for clean bottom label readability.',
          'STRICT: NO text, NO words, NO letters, NO numbers, NO watermarks, NO speech bubbles, NO signs, NO captions anywhere in the image.',
        ].join(' ');

        try {
          const interaction = await withTimeout(
            ai.interactions.create({
              model: DAILY_GIST_IMAGE_MODEL,
              input: imagePrompt,
              response_format: {
                type: 'image',
                aspect_ratio: '3:4',
              },
              store: false,
            }),
            DAILY_GIST_IMAGE_TIMEOUT_MS
          );

          const img = interaction.output_image;
          if (!img?.data) {
            return res.status(502).json({
              success: false,
              message: `No image was returned for Option ${side}. Please try regenerating.`,
            });
          }

          return res.json({
            success: true,
            mode: 'gist_generate_image',
            side,
            model: DAILY_GIST_IMAGE_MODEL,
            mimeType: img.mime_type || 'image/png',
            imageBase64: img.data,
          });
        } catch (aiErr: any) {
          const mapped = extractGeminiErrorMessage(
            aiErr,
            `Could not generate Option ${side} image right now. Please try again.`
          );
          console.warn('GIST IMAGE GENERATION FAILED', {
            side,
            status: mapped.status,
            reason: mapped.reason || 'UPSTREAM_ERROR',
            model: DAILY_GIST_IMAGE_MODEL,
          });
          return res.status(mapped.status === 429 ? 429 : mapped.status === 403 ? 403 : 503).json({
            success: false,
            message: mapped.message || `Could not generate Option ${side} image right now.`,
          });
        }
      }

      const mode = rawMode === 'help_me_write' ? 'help_me_write' : 'chat';
      const userMessage = String(req.body?.message || req.body?.text || '').trim().slice(0, 2500);
      const userId = sanitizeUserId(req.body?.userId || req.body?.ownerId || req.ip || 'anonymous');
      const historyRaw = Array.isArray(req.body?.history) ? req.body.history : [];

      if (!userMessage) {
        return res.status(400).json({
          success: false,
          message: mode === 'help_me_write' ? 'Please type a rough post first.' : 'Please type a message for EFADO AI.',
        });
      }

      // Quick local dictionary translation shortcut (0 Gemini calls, does NOT count toward 10/day limit)
      if (mode === 'chat') {
        const quickDict = tryQuickLocalDictionaryTranslation(userMessage);
        if (quickDict) {
          const usedNow = await getEfadoAiCallsToday(userId);
          return res.json({
            success: true,
            mode,
            reply: quickDict.reply,
            source: 'local_dictionary',
            countsTowardLimit: false,
            geminiCalled: false,
            matchedPhrase: quickDict.matchedPhrase,
            dailyLimit: EFADO_AI_DAILY_LIMIT,
            usedToday: usedNow,
            remainingToday: Math.max(0, EFADO_AI_DAILY_LIMIT - usedNow),
            limitReached: usedNow >= EFADO_AI_DAILY_LIMIT,
          });
        }
      }

      // Separate 10/day free limit check (protects the same single key)
      const usedToday = await getEfadoAiCallsToday(userId);
      if (usedToday >= EFADO_AI_DAILY_LIMIT) {
        return res.status(429).json({
          success: false,
          limitReached: true,
          resting: false,
          geminiCalled: false,
          dailyLimit: EFADO_AI_DAILY_LIMIT,
          usedToday,
          remainingToday: 0,
          reply: EFADO_AI_LIMIT_MSG,
          message: EFADO_AI_LIMIT_MSG,
        });
      }

      // ONE KEY ONLY check (GEMINI_API_KEY_NEW)
      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({
          success: false,
          resting: true,
          geminiCalled: false,
          dailyLimit: EFADO_AI_DAILY_LIMIT,
          usedToday,
          remainingToday: Math.max(0, EFADO_AI_DAILY_LIMIT - usedToday),
          reply: EFADO_AI_RESTING_MSG,
          message: EFADO_AI_RESTING_MSG,
        });
      }

      // Build prompt + system instruction
      const systemInstruction =
        mode === 'help_me_write'
          ? `${EFADO_AI_SYSTEM_PROMPT} Task: Rewrite the user's rough post into a clean, attractive, engaging EFADO Nexus Hub post. Keep natural Nigerian tone and keep the exact original meaning (prices, items, location like Bonny, contacts). Return ONLY the polished post text with no quotes, no intro, and no explanation.`
          : EFADO_AI_SYSTEM_PROMPT;

      let finalPrompt = userMessage;
      if (mode === 'help_me_write') {
        finalPrompt = `Rewrite this rough post cleanly for EFADO Nexus Hub:\n\n${userMessage}`;
      } else if (historyRaw.length > 0) {
        const recent = historyRaw
          .slice(-6)
          .map((m: any) => {
            const role = m?.role === 'assistant' ? 'EFADO AI Assistant' : 'User';
            const txt = String(m?.text || '').trim().slice(0, 500);
            return txt ? `${role}: ${txt}` : '';
          })
          .filter(Boolean)
          .join('\n');
        if (recent) {
          finalPrompt = `Recent conversation:\n${recent}\n\nUser: ${userMessage}`;
        }
      }

      // Count this request toward the separate 10/day EFADO AI limit
      const newUsedToday = await incrementEfadoAiCallsToday(userId);
      const remainingToday = Math.max(0, EFADO_AI_DAILY_LIMIT - newUsedToday);

      try {
        const rawReply = await callEfadoAiWithSingleRetry(ai, finalPrompt, systemInstruction);
        const reply =
          mode === 'help_me_write'
            ? rawReply.replace(/^["'“”]+|["'“”]+$/g, '').trim()
            : rawReply;

        return res.json({
          success: true,
          mode,
          reply,
          source: 'gemini',
          model: FREE_FLASH_MODEL,
          countsTowardLimit: true,
          geminiCalled: true,
          dailyLimit: EFADO_AI_DAILY_LIMIT,
          usedToday: newUsedToday,
          remainingToday,
          limitReached: newUsedToday >= EFADO_AI_DAILY_LIMIT,
        });
      } catch (aiErr: any) {
        const mapped = extractGeminiErrorMessage(aiErr, EFADO_AI_RESTING_MSG);
        console.warn('EFADO AI FAILED - USING RESTING FALLBACK', {
          mode,
          status: mapped.status,
          reason: mapped.reason || 'UPSTREAM_ERROR',
          model: FREE_FLASH_MODEL,
        });
        return res.status(mapped.status === 429 ? 429 : 503).json({
          success: false,
          resting: true,
          limitReached: false,
          geminiCalled: true,
          reason: mapped.reason || 'RESTING',
          dailyLimit: EFADO_AI_DAILY_LIMIT,
          usedToday: newUsedToday,
          remainingToday,
          reply: EFADO_AI_RESTING_MSG,
          message: EFADO_AI_RESTING_MSG,
        });
      }
    } catch {
      return res.status(503).json({
        success: false,
        resting: true,
        reply: EFADO_AI_RESTING_MSG,
        message: EFADO_AI_RESTING_MSG,
      });
    }
  });
}
