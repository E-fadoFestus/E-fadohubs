import type express from 'express';
import { GoogleGenAI } from '@google/genai';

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
let cachedAudioAi: GoogleGenAI | null = null;
let cachedAudioAiKey = '';

const AI_TIMEOUT_MS = 15000;

function getGeminiApiKey(): string {
  return String(process.env.GEMINI_API_KEY_NEW || process.env.GEMINI_API_KEY || '').trim();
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

// Fast bounded in-memory translation cache for instant repeat / auto-translate lookups
const TRANSLATION_CACHE = new Map<string, string>();
const MAX_CACHE_ENTRIES = 600;

function getCachedTranslation(lang: NexusLanguageCode, text: string): string | null {
  const key = `${lang}::${text}`;
  const hit = TRANSLATION_CACHE.get(key);
  if (hit) {
    // refresh LRU order
    TRANSLATION_CACHE.delete(key);
    TRANSLATION_CACHE.set(key, hit);
    return hit;
  }
  return null;
}

function setCachedTranslation(lang: NexusLanguageCode, text: string, translated: string) {
  const key = `${lang}::${text}`;
  if (TRANSLATION_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldest = TRANSLATION_CACHE.keys().next().value;
    if (oldest) TRANSLATION_CACHE.delete(oldest);
  }
  TRANSLATION_CACHE.set(key, translated);
}

const TEXT_INTERACTION_OPTS = {
  timeout_ms: AI_TIMEOUT_MS,
  retries: { strategy: 'none' as const },
};

const AUDIO_INTERACTION_OPTS = {
  timeout_ms: AI_TIMEOUT_MS,
  retries: { strategy: 'none' as const },
};

async function runTranslationWithRetry(
  ai: GoogleGenAI,
  text: string,
  lang: NexusLanguageCode,
  timeoutMs = AI_TIMEOUT_MS
): Promise<string> {
  const targetDesc = NEXUS_LANGUAGE_INSTRUCTIONS[lang];
  const systemInstruction =
    'You are an expert multilingual translator for a Nigerian and global messaging app. ' +
    'Translate the user message accurately into the requested target language while keeping names, numbers, dates, years (e.g. 2027), URLs, and codes (e.g. EFADO-30M-8AM-8854, JAMB) intact. ' +
    'Return ONLY the translated text itself — no quotes, no prefixes, no brackets, no explanations.';

  const prompt = `Translate this message into ${targetDesc}:\n\n${text}`;

  const interaction = await withTimeout(
    ai.interactions.create(
      {
        model: 'gemini-helium',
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
}

function extractGeminiErrorMessage(err: any, fallback: string): { status: number; message: string; reason?: string } {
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
      message: 'Please try again in a minute.',
    };
  }
  if (/PERMISSION_DENIED|API_KEY_INVALID|API key not valid|403/i.test(raw) || statusNum === 403) {
    return {
      status: 503,
      reason: 'INVALID_KEY',
      message: 'AI key needs attention. Please check your Gemini key in Settings > Secrets or Vercel Environment Variables.',
    };
  }
  if (/RESOURCE_EXHAUSTED|quota|429/i.test(raw) || statusNum === 429) {
    const quotaZero = /limit:\s*0\b|free_tier|billing/i.test(raw);
    return {
      status: 429,
      reason: quotaZero ? 'QUOTA_EXCEEDED' : 'RATE_LIMITED',
      message: 'Please try again in a minute.',
    };
  }
  if (/NOT_FOUND|404/i.test(raw) || statusNum === 404) {
    return { status: 502, reason: 'MODEL_NOT_FOUND', message: 'The requested AI speech or translation model is currently unavailable.' };
  }
  return { status: 502, reason: 'UPSTREAM_ERROR', message: fallback };
}

export function registerNexusAiRoutes(app: express.Express) {
  // 1. REAL Multilingual Chat Translation (EN, Pidgin, Yoruba, Igbo, Hausa, French, Spanish, Arabic, Portuguese)
  app.post('/api/nexus/translate', async (req, res) => {
    try {
      const cleanText = String(req.body?.text || '').trim().slice(0, 3000);
      if (!cleanText) {
        return res.status(400).json({ success: false, message: 'Text is required for translation.' });
      }
      const lang = normalizeLanguage(req.body?.targetLanguage);
      const cached = getCachedTranslation(lang, cleanText);
      if (cached) {
        return res.json({
          success: true,
          originalText: cleanText,
          targetLanguage: lang,
          targetLanguageLabel: NEXUS_LANGUAGE_LABELS[lang],
          translatedText: cached,
          cached: true,
        });
      }

      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({
          success: false,
          message: 'Translation service is not configured yet on this server.',
        });
      }

      const translatedText = await runTranslationWithRetry(ai, cleanText, lang);
      setCachedTranslation(lang, cleanText, translatedText);

      return res.json({
        success: true,
        originalText: cleanText,
        targetLanguage: lang,
        targetLanguageLabel: NEXUS_LANGUAGE_LABELS[lang],
        translatedText,
      });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Could not translate message right now. Please try again.');
      return res.status(mapped.status).json({
        success: false,
        message: mapped.message,
      });
    }
  });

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
      const allowedVoices = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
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
      if (!lastMessage) {
        return res.status(400).json({ success: false, message: 'Message context is required.' });
      }
      const ai = getTextAi();
      if (!ai) {
        return res.status(503).json({ success: false, message: 'AI Smart Reply is not configured yet.' });
      }

      const interaction = await withTimeout(
        ai.interactions.create(
          {
            model: 'gemini-helium',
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
      );

      const parsed = JSON.parse(interaction.output_text?.trim() || '{"suggestions":[]}');
      const suggestions = Array.isArray(parsed?.suggestions)
        ? parsed.suggestions.map((s: any) => String(s || '').trim()).filter(Boolean).slice(0, 3)
        : [];
      if (suggestions.length === 0) {
        return res.status(502).json({ success: false, message: 'Could not generate smart replies.' });
      }

      return res.json({ success: true, suggestions, language: lang });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Could not generate smart replies right now.');
      return res.status(mapped.status).json({ success: false, message: mapped.message });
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
      if (!cleanText) {
        return res.status(400).json({ success: false, message: 'Type a message first before using AI rewrite.' });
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

      const interaction = await withTimeout(
        ai.interactions.create(
          {
            model: 'gemini-helium',
            input: `${instruction}\n\nMessage:\n${cleanText}`,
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
        return res.status(502).json({ success: false, message: 'Could not rewrite message.' });
      }
      return res.json({ success: true, mode, rewrittenText });
    } catch (err: any) {
      const mapped = extractGeminiErrorMessage(err, 'Could not rewrite message right now.');
      return res.status(mapped.status).json({ success: false, message: mapped.message });
    }
  });
}
