import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { getServerDb } from './server-firestore.js';
import { isMasterApiEnabled } from './efado-feature-flags.js';
import { normalizeLagosDateKey } from './efado-intention-rules.js';

export type MasterTaskComplexity = 'fast' | 'complex';

export interface MasterGatewayRequest {
  userId: string;
  hub: string;
  taskType: 'classify' | 'intention_plan' | 'short_reply' | 'complex_reasoning' | 'route_query';
  prompt: string;
  systemInstruction?: string;
  language?: string;
  complexity?: MasterTaskComplexity;
  cacheable?: boolean;
  cacheTtlMs?: number;
  jsonMode?: boolean;
  localFallback?: () => string | Record<string, any>;
}

export interface MasterGatewayResponse {
  ok: boolean;
  disabled?: boolean;
  rateLimited?: boolean;
  outputText: string;
  providerUsed: string;
  modelUsed: string;
  fallbackUsed: boolean;
  cacheHit: boolean;
  latencyMs: number;
  dateLagos: string;
  error?: string;
}

const FAST_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const COMPLEX_GEMINI_MODEL = 'gemini-helium';
const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours for non-sensitive public answers
const AI_CALL_TIMEOUT_MS = 12_000;

// Fair per-user rate limiter (generous for real users, blocks abuse/quota draining)
const RATE_LIMIT_PER_MIN = 60;
const RATE_LIMIT_AI_PER_DAY = 150;
const userMinuteBuckets = new Map<string, number[]>();
const userDayCounts = new Map<string, { dateKey: string; count: number }>();

let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiKey = '';

function getGeminiClient(): GoogleGenAI | null {
  const key = String(process.env.GEMINI_API_KEY_NEW || process.env.GEMINI_API_KEY || '').trim();
  if (!key) return null;
  if (!cachedGeminiClient || cachedGeminiKey !== key) {
    cachedGeminiKey = key;
    cachedGeminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
        timeout: AI_CALL_TIMEOUT_MS,
        retryOptions: { attempts: 1 },
      },
    });
  }
  return cachedGeminiClient;
}

/**
 * Strictly blocks caching any personal, wallet, PIN, payment, or auth content.
 */
export function isSensitiveMasterPayload(hub: string, prompt: string): boolean {
  const hubUpper = String(hub || '').toUpperCase();
  if (
    hubUpper === 'WALLET' ||
    hubUpper === 'PAYMENT' ||
    hubUpper === 'PAYSTACK' ||
    hubUpper === 'FLUTTERWAVE' ||
    hubUpper === 'AUTH' ||
    hubUpper === 'SECURITY' ||
    hubUpper === 'ADMIN'
  ) {
    return true;
  }
  const lower = String(prompt || '').toLowerCase();
  const sensitiveTerms = [
    'pin', 'otp', 'password', 'bvn', 'nin', 'account number', 'acct no',
    'card number', 'cvv', 'wallet balance', 'my balance', 'withdraw',
    'transfer to', 'paystack', 'flutterwave', 'secret', 'api key', 'token',
    'bank account', 'private', 'my phone', 'email address',
  ];
  return sensitiveTerms.some((t) => lower.includes(t));
}

export function buildMasterCacheKey(params: {
  hub: string;
  taskType: string;
  language?: string;
  prompt: string;
}): string {
  const normalized = [
    String(params.hub || 'GENERAL').trim().toUpperCase(),
    String(params.taskType || 'short_reply').trim().toLowerCase(),
    String(params.language || 'en').trim().toLowerCase(),
    String(params.prompt || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 600),
  ].join('|');
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function checkUserMasterRateLimit(userId: string): { allowed: boolean; reason?: string } {
  const uid = String(userId || 'anon').trim().slice(0, 80);
  const now = Date.now();
  const minAgo = now - 60_000;

  const recent = (userMinuteBuckets.get(uid) || []).filter((ts) => ts > minAgo);
  if (recent.length >= RATE_LIMIT_PER_MIN) {
    return { allowed: false, reason: 'RATE_LIMIT_MINUTE' };
  }
  recent.push(now);
  userMinuteBuckets.set(uid, recent);

  const dateKey = normalizeLagosDateKey(now);
  const dayEntry = userDayCounts.get(uid);
  if (!dayEntry || dayEntry.dateKey !== dateKey) {
    userDayCounts.set(uid, { dateKey, count: 1 });
  } else {
    if (dayEntry.count >= RATE_LIMIT_AI_PER_DAY) {
      return { allowed: false, reason: 'RATE_LIMIT_DAILY' };
    }
    dayEntry.count += 1;
  }

  return { allowed: true };
}

export function resetMasterRateLimitsForTest(): void {
  userMinuteBuckets.clear();
  userDayCounts.clear();
}

async function callWithTimeout<T>(promise: Promise<T>, ms = AI_CALL_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('MASTER_AI_TIMEOUT')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

interface SecondaryProviderConfig {
  name: string;
  endpoint: string;
  apiKey: string;
  model: string;
}

function getSecondaryProviders(): SecondaryProviderConfig[] {
  const list: SecondaryProviderConfig[] = [];
  const groqKey = String(process.env.GROQ_API_KEY || '').trim();
  if (groqKey) {
    list.push({
      name: 'groq',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: groqKey,
      model: 'llama-3.3-70b-versatile',
    });
  }
  const openAiKey = String(process.env.OPENAI_API_KEY || '').trim();
  if (openAiKey) {
    list.push({
      name: 'openai',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      apiKey: openAiKey,
      model: 'gpt-4o-mini',
    });
  }
  const deepSeekKey = String(process.env.DEEPSEEK_API_KEY || '').trim();
  if (deepSeekKey) {
    list.push({
      name: 'deepseek',
      endpoint: 'https://api.deepseek.com/chat/completions',
      apiKey: deepSeekKey,
      model: 'deepseek-chat',
    });
  }
  const openRouterKey = String(process.env.OPENROUTER_API_KEY || '').trim();
  if (openRouterKey) {
    list.push({
      name: 'openrouter',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: openRouterKey,
      model: 'meta-llama/llama-3.3-70b-instruct',
    });
  }
  return list;
}

async function callOpenAiCompatibleProvider(
  cfg: SecondaryProviderConfig,
  prompt: string,
  systemInstruction?: string
): Promise<string> {
  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
  messages.push({ role: 'user', content: prompt });

  const resp = await callWithTimeout(
    fetch(cfg.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages,
        max_tokens: 900,
      }),
    }),
    AI_CALL_TIMEOUT_MS
  );
  if (!resp.ok) {
    throw new Error(`${cfg.name.toUpperCase()}_HTTP_${resp.status}`);
  }
  const data = (await resp.json()) as any;
  const text = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error(`${cfg.name.toUpperCase()}_EMPTY_RESPONSE`);
  return text;
}

async function logMasterApiCall(entry: {
  userId: string;
  hub: string;
  taskType: string;
  providerUsed: string;
  modelUsed: string;
  success: boolean;
  fallbackUsed: boolean;
  cacheHit: boolean;
  latencyMs: number;
  error?: string;
}): Promise<void> {
  try {
    const db = getServerDb();
    const nowMs = Date.now();
    await db.collection('efado_master_logs').add({
      userId: String(entry.userId || 'anon').slice(0, 80),
      hub: String(entry.hub || 'GENERAL').toUpperCase().slice(0, 40),
      taskType: String(entry.taskType || 'short_reply').slice(0, 40),
      providerUsed: String(entry.providerUsed || 'none').slice(0, 40),
      modelUsed: String(entry.modelUsed || 'none').slice(0, 60),
      success: Boolean(entry.success),
      fallbackUsed: Boolean(entry.fallbackUsed),
      cacheHit: Boolean(entry.cacheHit),
      latencyMs: Math.max(0, Math.round(entry.latencyMs || 0)),
      error: entry.error ? String(entry.error).slice(0, 200) : '',
      dateLagos: normalizeLagosDateKey(nowMs),
      timestampMs: nowMs,
      timestampIso: new Date(nowMs).toISOString(),
    });
  } catch {
    // Logging must never crash user requests
  }
}

export function selectGeminiModelsForTask(taskType: MasterGatewayRequest['taskType'], complexity?: MasterTaskComplexity): [string, string] {
  const isComplex = complexity === 'complex' || taskType === 'complex_reasoning' || taskType === 'intention_plan';
  return isComplex
    ? [COMPLEX_GEMINI_MODEL, FAST_GEMINI_MODEL]
    : [FAST_GEMINI_MODEL, COMPLEX_GEMINI_MODEL];
}

export interface ExecuteMasterOptions {
  forceDisablePrimaryGemini?: boolean;
  skipFirestoreSideEffects?: boolean;
}

/**
 * Central EFADO Master API Gateway execution function.
 * Routes with: feature flag -> per-user rate limit -> privacy-safe cache ->
 * model-tier selection -> automatic multi-provider fallback -> audit logging.
 */
export async function executeMasterGateway(
  req: MasterGatewayRequest,
  opts?: ExecuteMasterOptions
): Promise<MasterGatewayResponse> {
  const startedAt = Date.now();
  const dateLagos = normalizeLagosDateKey(startedAt);

  if (!isMasterApiEnabled()) {
    return {
      ok: false,
      disabled: true,
      outputText: '',
      providerUsed: 'disabled',
      modelUsed: 'none',
      fallbackUsed: false,
      cacheHit: false,
      latencyMs: 0,
      dateLagos,
      error: 'EFADO Master API Gateway is currently disabled by feature flag.',
    };
  }

  const rate = checkUserMasterRateLimit(req.userId);
  if (!rate.allowed) {
    const res: MasterGatewayResponse = {
      ok: false,
      rateLimited: true,
      outputText: 'You have sent many requests quickly. Please pause for a moment and try again.',
      providerUsed: 'rate_limiter',
      modelUsed: 'none',
      fallbackUsed: false,
      cacheHit: false,
      latencyMs: Date.now() - startedAt,
      dateLagos,
      error: rate.reason,
    };
    if (!opts?.skipFirestoreSideEffects) {
      void logMasterApiCall({
        userId: req.userId,
        hub: req.hub,
        taskType: req.taskType,
        providerUsed: res.providerUsed,
        modelUsed: res.modelUsed,
        success: false,
        fallbackUsed: false,
        cacheHit: false,
        latencyMs: res.latencyMs,
        error: rate.reason,
      });
    }
    return res;
  }

  // 1. Privacy-safe smart cache check (NEVER cache wallet, PIN, payment, or personal data)
  const canCache = req.cacheable !== false && !isSensitiveMasterPayload(req.hub, req.prompt);
  const cacheKey = canCache
    ? buildMasterCacheKey({
        hub: req.hub,
        taskType: req.taskType,
        language: req.language,
        prompt: req.prompt,
      })
    : '';

  if (canCache && cacheKey && !opts?.skipFirestoreSideEffects) {
    try {
      const db = getServerDb();
      const cacheSnap = await db.collection('efado_master_cache').doc(cacheKey).get();
      if (cacheSnap?.exists) {
        const cached = cacheSnap.data() || {};
        const expiresAtMs = Number(cached.expiresAtMs || 0);
        if (cached.outputText && (expiresAtMs === 0 || expiresAtMs > Date.now())) {
          const latencyMs = Date.now() - startedAt;
          void logMasterApiCall({
            userId: req.userId,
            hub: req.hub,
            taskType: req.taskType,
            providerUsed: 'smart_cache',
            modelUsed: String(cached.modelUsed || 'cache'),
            success: true,
            fallbackUsed: false,
            cacheHit: true,
            latencyMs,
          });
          return {
            ok: true,
            outputText: String(cached.outputText),
            providerUsed: 'smart_cache',
            modelUsed: String(cached.modelUsed || 'cache'),
            fallbackUsed: false,
            cacheHit: true,
            latencyMs,
            dateLagos,
          };
        }
      }
    } catch {
      // Cache miss/read error is non-fatal
    }
  }

  // 2. Right model for right task + automatic fallback chain
  const [primaryModel, backupGeminiModel] = selectGeminiModelsForTask(req.taskType, req.complexity);
  const geminiClient = opts?.forceDisablePrimaryGemini ? null : getGeminiClient();

  let outputText = '';
  let providerUsed = '';
  let modelUsed = '';
  let fallbackUsed = false;
  let lastError = '';

  const tryGeminiModel = async (model: string): Promise<string> => {
    if (!geminiClient) throw new Error('GEMINI_UNAVAILABLE');
    const interaction = await callWithTimeout(
      geminiClient.interactions.create({
        model,
        input: String(req.prompt || '').slice(0, 6000),
        ...(req.systemInstruction ? { system_instruction: req.systemInstruction } : {}),
        ...(req.jsonMode
          ? { response_format: { type: 'text', mime_type: 'application/json' } }
          : {}),
        store: false,
      }),
      AI_CALL_TIMEOUT_MS
    );
    const txt = String(interaction?.output_text || '').trim();
    if (!txt) throw new Error('GEMINI_EMPTY_OUTPUT');
    return txt;
  };

  // Attempt A: Primary Gemini model
  if (geminiClient) {
    try {
      outputText = await tryGeminiModel(primaryModel);
      providerUsed = 'gemini';
      modelUsed = primaryModel;
    } catch (err: any) {
      lastError = String(err?.message || err || 'PRIMARY_GEMINI_FAILED');
      // Attempt B: Secondary Gemini model fallback
      try {
        outputText = await tryGeminiModel(backupGeminiModel);
        providerUsed = 'gemini_fallback';
        modelUsed = backupGeminiModel;
        fallbackUsed = true;
      } catch (err2: any) {
        lastError = String(err2?.message || err2 || lastError);
      }
    }
  } else {
    lastError = opts?.forceDisablePrimaryGemini ? 'SIMULATED_PRIMARY_FAILURE' : 'GEMINI_KEY_NOT_CONFIGURED';
  }

  // Attempt C: Optional external secondary providers configured in env vars (zero hardcoded keys!)
  if (!outputText) {
    const secondaries = getSecondaryProviders();
    for (const cfg of secondaries) {
      try {
        outputText = await callOpenAiCompatibleProvider(cfg, req.prompt, req.systemInstruction);
        providerUsed = cfg.name;
        modelUsed = cfg.model;
        fallbackUsed = true;
        break;
      } catch (secErr: any) {
        lastError = String(secErr?.message || secErr || lastError);
      }
    }
  }

  // Attempt D: Deterministic local EFADO fallback so user never gets stranded
  if (!outputText && req.localFallback) {
    try {
      const fb = req.localFallback();
      outputText = typeof fb === 'string' ? fb : JSON.stringify(fb);
      providerUsed = 'efado_rule_engine';
      modelUsed = 'deterministic-v1';
      fallbackUsed = true;
    } catch (fbErr: any) {
      lastError = String(fbErr?.message || fbErr || lastError);
    }
  }

  const success = Boolean(outputText);
  const latencyMs = Date.now() - startedAt;

  // Save valid public response to smart cache
  if (success && canCache && cacheKey && providerUsed !== 'efado_rule_engine' && !opts?.skipFirestoreSideEffects) {
    try {
      const db = getServerDb();
      const ttl = Math.max(60_000, Number(req.cacheTtlMs || DEFAULT_CACHE_TTL_MS));
      await db.collection('efado_master_cache').doc(cacheKey).set({
        cacheKey,
        hub: String(req.hub || 'GENERAL').toUpperCase(),
        taskType: req.taskType,
        language: String(req.language || 'en'),
        providerUsed,
        modelUsed,
        outputText: outputText.slice(0, 12_000),
        createdAtMs: Date.now(),
        expiresAtMs: Date.now() + ttl,
      });
    } catch {
      // Cache write errors are non-fatal
    }
  }

  if (!opts?.skipFirestoreSideEffects) {
    void logMasterApiCall({
      userId: req.userId,
      hub: req.hub,
      taskType: req.taskType,
      providerUsed: providerUsed || 'failed',
      modelUsed: modelUsed || primaryModel,
      success,
      fallbackUsed,
      cacheHit: false,
      latencyMs,
      error: success ? undefined : lastError,
    });
  }

  return {
    ok: success,
    outputText,
    providerUsed: providerUsed || 'failed',
    modelUsed: modelUsed || primaryModel,
    fallbackUsed,
    cacheHit: false,
    latencyMs,
    dateLagos,
    ...(success ? {} : { error: lastError || 'All AI providers unavailable.' }),
  };
}

export interface MasterGatewayAdminStatsToday {
  dateLagos: string;
  masterApiEnabled: boolean;
  totalCallsToday: number;
  successCallsToday: number;
  failuresToday: number;
  fallbackCountToday: number;
  cacheHitsToday: number;
  providersBreakdown: Record<string, number>;
  configuredSecondaryProviders: string[];
}

export async function getMasterGatewayStatsToday(): Promise<MasterGatewayAdminStatsToday> {
  const dateLagos = normalizeLagosDateKey();
  const db = getServerDb();
  const snap = await db.collection('efado_master_logs').where('dateLagos', '==', dateLagos).get();

  let totalCallsToday = 0;
  let successCallsToday = 0;
  let failuresToday = 0;
  let fallbackCountToday = 0;
  let cacheHitsToday = 0;
  const providersBreakdown: Record<string, number> = {};

  for (const d of snap?.docs || []) {
    const row = d.data ? d.data() : {};
    totalCallsToday += 1;
    if (row.success) successCallsToday += 1;
    else failuresToday += 1;
    if (row.fallbackUsed) fallbackCountToday += 1;
    if (row.cacheHit) cacheHitsToday += 1;
    const p = String(row.providerUsed || 'unknown');
    providersBreakdown[p] = (providersBreakdown[p] || 0) + 1;
  }

  return {
    dateLagos,
    masterApiEnabled: isMasterApiEnabled(),
    totalCallsToday,
    successCallsToday,
    failuresToday,
    fallbackCountToday,
    cacheHitsToday,
    providersBreakdown,
    configuredSecondaryProviders: getSecondaryProviders().map((p) => p.name),
  };
}
