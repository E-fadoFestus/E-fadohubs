import type express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import net from 'net';
import { getServerDb } from './server-firestore.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';
import { pullQuestionsFromEfadoHomeBank } from './efado-home-bank.js';
import {
  CBT_ARCHIVE_YEARS,
  CBT_BASELINE_YEARS,
  CBT_CORE_YEARS,
  CBT_INSTITUTIONS,
  EFADO_HOME_BANK_NAME,
  getCandidateFutureYears,
  normalizeQuestionYear,
  normalizeSubjectId,
  type CbtAdminNotification,
  type CbtBankPublicConfig,
  type CbtInstitutionId,
  type CbtInstitutionYearIndex,
  type CbtStagingBatch,
  type CbtSubjectPackMeta,
  type CbtSyncLogEntry,
  type CbtSyncQuestion,
} from '../constants/cbtManagerConfig.js';

interface CbtBankInternalConfig {
  bankName: string;
  apiUrl: string;
  apiKey: string;
  authMode: 'auto' | 'bearer' | 'accesstoken' | 'x-api-key' | 'query';
  autoSyncEnabled: boolean;
  autoSyncHour: number;
  targetYears: string[];
  lastAutoRunDate: string | null;
  updatedAt: string | null;
}

interface CbtPublishedSubjectDoc {
  institution: CbtInstitutionId;
  year: string;
  subjectId: string;
  subjectName: string;
  count: number;
  bankName: string;
  updatedAt: string;
  updatedAtMs: number;
  questions: CbtSyncQuestion[];
}

interface CbtSyncStateStore {
  bankConfig: CbtBankInternalConfig;
  stagingBatches: CbtStagingBatch[];
  notifications: CbtAdminNotification[];
  syncLogs: CbtSyncLogEntry[];
  publishedIndexByInstitution: Partial<Record<CbtInstitutionId, CbtInstitutionYearIndex>>;
  publishedPacks: Record<string, CbtPublishedSubjectDoc>;
}

const VALID_INSTITUTIONS = new Set<CbtInstitutionId>(
  CBT_INSTITUTIONS.map((item) => item.id)
);

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_LOGS_RETAINED = 120;
const MAX_BATCHES_RETAINED = 40;
const MAX_NOTIFICATIONS_RETAINED = 50;

let stateCache: CbtSyncStateStore | null = null;
let syncJobRunning = false;
let schedulerStarted = false;

function resolveCacheFilePath(): string {
  const candidates = [
    path.resolve(process.cwd(), '.efado-cbt-cache'),
    path.join(os.tmpdir(), 'efado-cbt-cache'),
  ];
  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const testPath = path.join(dir, 'cbt-sync-state.json');
      return testPath;
    } catch {
      // try fallback
    }
  }
  return path.join(os.tmpdir(), 'efado-cbt-sync-state.json');
}

function getDefaultBankConfig(): CbtBankInternalConfig {
  return {
    bankName: EFADO_HOME_BANK_NAME,
    apiUrl: '',
    apiKey: '',
    authMode: 'auto',
    autoSyncEnabled: true,
    autoSyncHour: 2,
    targetYears: getCandidateFutureYears(),
    lastAutoRunDate: null,
    updatedAt: null,
  };
}

function loadState(): CbtSyncStateStore {
  if (stateCache) return stateCache;
  const filePath = resolveCacheFilePath();
  const defaultCfg = getDefaultBankConfig();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CbtSyncStateStore>;
      const storedCfg = parsed.bankConfig || ({} as Partial<CbtBankInternalConfig>);
      stateCache = {
        bankConfig: {
          bankName: EFADO_HOME_BANK_NAME,
          apiUrl: '',
          apiKey: '',
          authMode: 'auto',
          autoSyncEnabled: storedCfg.autoSyncEnabled !== false,
          autoSyncHour:
            typeof storedCfg.autoSyncHour === 'number' && storedCfg.autoSyncHour >= 0 && storedCfg.autoSyncHour <= 23
              ? Math.floor(storedCfg.autoSyncHour)
              : 2,
          targetYears:
            Array.isArray(storedCfg.targetYears) && storedCfg.targetYears.length > 0
              ? storedCfg.targetYears.map((y) => normalizeQuestionYear(y)).filter((y): y is string => Boolean(y))
              : getCandidateFutureYears(),
          lastAutoRunDate: storedCfg.lastAutoRunDate ? String(storedCfg.lastAutoRunDate) : null,
          updatedAt: storedCfg.updatedAt ? String(storedCfg.updatedAt) : null,
        },
        stagingBatches: Array.isArray(parsed.stagingBatches) ? parsed.stagingBatches : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        syncLogs: Array.isArray(parsed.syncLogs) ? parsed.syncLogs : [],
        publishedIndexByInstitution: parsed.publishedIndexByInstitution || {},
        publishedPacks: parsed.publishedPacks || {},
      };
      return stateCache;
    }
  } catch (err: any) {
    console.warn('[CBT Sync] Failed to load cache file, initializing clean store:', err?.message || err);
  }
  stateCache = {
    bankConfig: defaultCfg,
    stagingBatches: [],
    notifications: [],
    syncLogs: [],
    publishedIndexByInstitution: {},
    publishedPacks: {},
  };
  return stateCache;
}

function persistState(state: CbtSyncStateStore): void {
  stateCache = state;
  try {
    const filePath = resolveCacheFilePath();
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('[CBT Sync] Failed to persist cache file:', err?.message || err);
  }
}

function getEffectiveBankConfig(state: CbtSyncStateStore): {
  config: CbtBankInternalConfig;
} {
  return {
    config: {
      ...state.bankConfig,
      bankName: EFADO_HOME_BANK_NAME,
      apiUrl: '',
      apiKey: '',
    },
  };
}

function computeNext2AmIso(hour = 2): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, 0, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return next.toISOString();
}

function toPublicBankConfig(state: CbtSyncStateStore): CbtBankPublicConfig {
  const { config } = getEffectiveBankConfig(state);
  return {
    bankName: EFADO_HOME_BANK_NAME,
    bankMode: 'EFADO_HOME_BANK',
    coreYears: [...CBT_CORE_YEARS],
    archiveYearsRange: '1978–2015',
    autoSyncEnabled: config.autoSyncEnabled,
    autoSyncHour: config.autoSyncHour,
    targetYears: config.targetYears.length > 0 ? config.targetYears : getCandidateFutureYears(),
    lastAutoRunDate: config.lastAutoRunDate,
    nextScheduledRunIso: computeNext2AmIso(config.autoSyncHour),
    updatedAt: config.updatedAt,
  };
}

function normalizeInstitution(raw: unknown): CbtInstitutionId {
  const upper = String(raw || 'JAMB').trim().toUpperCase().replace(/[\s-]+/g, '_') as CbtInstitutionId;
  return VALID_INSTITUTIONS.has(upper) ? upper : 'JAMB';
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return true;
  if (
    lower === 'localhost' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost') ||
    lower === 'metadata.google.internal'
  ) {
    return true;
  }
  const ipVer = net.isIP(lower);
  if (ipVer === 4) {
    const octets = lower.split('.').map(Number);
    if (octets.length !== 4 || octets.some((n) => Number.isNaN(n))) return true;
    const [a, b] = octets;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
  } else if (ipVer === 6) {
    if (
      lower === '::1' ||
      lower === '::' ||
      lower.startsWith('fe80:') ||
      lower.startsWith('fc') ||
      lower.startsWith('fd')
    ) {
      return true;
    }
  }
  return false;
}

export function validateExternalBankUrl(rawUrl: string): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return { ok: false, error: 'Question Bank API URL is empty.' };
  // Strip template placeholders temporarily so URL parses cleanly
  const sanitizedForCheck = trimmed
    .replace(/\{year\}/gi, '2027')
    .replace(/\{subject\}/gi, 'english')
    .replace(/\{institution\}/gi, 'jamb')
    .replace(/\{exam\}/gi, 'utme');
  let parsed: URL;
  try {
    parsed = new URL(sanitizedForCheck);
  } catch {
    return { ok: false, error: 'Invalid Question Bank API URL format.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Only HTTPS or HTTP URLs are allowed for Question Bank API.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs with embedded credentials are not allowed.' };
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return { ok: false, error: 'Local or private network URLs are blocked for security.' };
  }
  return { ok: true, url: parsed };
}

function buildQuestionHash(institution: CbtInstitutionId, year: string, subjectId: string, text: string): string {
  const normalized = String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
  return crypto
    .createHash('sha256')
    .update(`${institution}|${year}|${subjectId}|${normalized}`)
    .digest('hex')
    .slice(0, 24);
}

function normalizeCorrectAnswerIndex(rawAnswer: unknown, options: string[]): number {
  if (typeof rawAnswer === 'number' && Number.isFinite(rawAnswer)) {
    if (rawAnswer >= 0 && rawAnswer <= 3) return Math.floor(rawAnswer);
    if (rawAnswer >= 1 && rawAnswer <= 4) return Math.floor(rawAnswer) - 1;
  }
  const str = String(rawAnswer ?? '').trim();
  if (!str) return 0;
  const upper = str.toUpperCase();
  if (upper === 'A' || upper === 'OPTION A' || upper === '0' || upper === '1') return upper === '1' ? 0 : 0;
  if (upper === 'B' || upper === 'OPTION B' || upper === '2') return 1;
  if (upper === 'C' || upper === 'OPTION C' || upper === '3') return 2;
  if (upper === 'D' || upper === 'OPTION D' || upper === '4') return 3;
  const letterMatch = upper.match(/^([A-D])[.):\s]/);
  if (letterMatch) {
    return ['A', 'B', 'C', 'D'].indexOf(letterMatch[1]);
  }
  const exactOptionIdx = options.findIndex(
    (opt) => opt.trim().toLowerCase() === str.toLowerCase()
  );
  return exactOptionIdx >= 0 ? exactOptionIdx : 0;
}

function extractOptionsTuple(raw: any): [string, string, string, string] | null {
  let candidates: string[] = [];
  if (Array.isArray(raw?.options)) {
    candidates = raw.options.map((v: unknown) => String(v ?? '').trim());
  } else if (raw?.option && typeof raw.option === 'object') {
    const o = raw.option;
    candidates = [
      String(o.a ?? o.A ?? o['0'] ?? '').trim(),
      String(o.b ?? o.B ?? o['1'] ?? '').trim(),
      String(o.c ?? o.C ?? o['2'] ?? '').trim(),
      String(o.d ?? o.D ?? o['3'] ?? '').trim(),
    ];
  } else {
    candidates = [
      String(raw?.optionA ?? raw?.option_a ?? raw?.a ?? raw?.A ?? '').trim(),
      String(raw?.optionB ?? raw?.option_b ?? raw?.b ?? raw?.B ?? '').trim(),
      String(raw?.optionC ?? raw?.option_c ?? raw?.c ?? raw?.C ?? '').trim(),
      String(raw?.optionD ?? raw?.option_d ?? raw?.d ?? raw?.D ?? '').trim(),
    ];
  }
  const clean = candidates.slice(0, 4).filter((v) => v.length > 0);
  if (clean.length < 4) return null;
  return [clean[0], clean[1], clean[2], clean[3]];
}

function normalizeRawQuestionItem(
  raw: any,
  defaults: {
    institution: CbtInstitutionId;
    year: string;
    subjectId: string;
    subjectName: string;
    bankName: string;
    indexSeed: number;
  }
): CbtSyncQuestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const text = String(
    raw.question ?? raw.text ?? raw.question_text ?? raw.prompt ?? raw.stem ?? ''
  )
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length < 6) return null;

  const options = extractOptionsTuple(raw);
  if (!options) return null;

  const rawSubject = String(raw.subject ?? raw.subjectName ?? raw.subject_id ?? '').trim();
  const resolvedSubj = rawSubject
    ? normalizeSubjectId(rawSubject)
    : { subjectId: defaults.subjectId, subjectName: defaults.subjectName };

  const resolvedYear =
    normalizeQuestionYear(raw.examyear ?? raw.examYear ?? raw.year ?? defaults.year) ||
    defaults.year;

  const correctAnswer = normalizeCorrectAnswerIndex(
    raw.answer ?? raw.correctAnswer ?? raw.correct_answer ?? raw.correctOption ?? raw.correct,
    options
  );

  const explanation = String(
    raw.solution ?? raw.explanation ?? raw.reason ?? raw.note ?? ''
  )
    .replace(/\s+/g, ' ')
    .trim() || `Correct option is ${['A', 'B', 'C', 'D'][correctAnswer] || 'A'}.`;

  const hash = buildQuestionHash(
    defaults.institution,
    resolvedYear,
    resolvedSubj.subjectId,
    text
  );

  const numericId = Number.isFinite(Number(raw.id))
    ? Number(raw.id)
    : Math.abs(parseInt(hash.slice(0, 8), 16)) || defaults.indexSeed;

  return {
    id: numericId,
    hash,
    institution: defaults.institution,
    year: resolvedYear,
    subjectId: resolvedSubj.subjectId,
    subjectName: resolvedSubj.subjectName,
    text: text.slice(0, 2000),
    options: [
      options[0].slice(0, 500),
      options[1].slice(0, 500),
      options[2].slice(0, 500),
      options[3].slice(0, 500),
    ],
    correctAnswer,
    explanation: explanation.slice(0, 2000),
    topic: raw.topic ? String(raw.topic).slice(0, 120) : undefined,
    bankName: defaults.bankName,
    syncedAt: new Date().toISOString(),
  };
}

function collectExistingHashes(
  state: CbtSyncStateStore,
  institution: CbtInstitutionId,
  year: string
): Set<string> {
  const existing = new Set<string>();
  for (const pack of Object.values(state.publishedPacks)) {
    if (pack && pack.institution === institution && pack.year === year) {
      for (const q of pack.questions || []) {
        if (q?.hash) existing.add(q.hash);
      }
    }
  }
  for (const batch of state.stagingBatches) {
    if (batch.status === 'PENDING' && batch.institution === institution && batch.year === year) {
      for (const list of Object.values(batch.questionsBySubject || {})) {
        for (const q of list || []) {
          if (q?.hash) existing.add(q.hash);
        }
      }
    }
  }
  return existing;
}

function buildRequestUrlForSubjectYear(
  templateUrl: string,
  institution: CbtInstitutionId,
  year: string,
  subjectId: string,
  bankConfig: CbtBankInternalConfig
): { url: string; headers: Record<string, string> } {
  const instParam = institution === 'POST_UTME' ? 'post-utme' : institution === 'JAMB' ? 'utme' : institution.toLowerCase();
  const hasPlaceholders =
    /\{year\}|\{subject\}|\{institution\}|\{exam\}/i.test(templateUrl);

  let finalUrlStr = templateUrl
    .replace(/\{year\}/gi, encodeURIComponent(year))
    .replace(/\{subject\}/gi, encodeURIComponent(subjectId))
    .replace(/\{institution\}/gi, encodeURIComponent(instParam))
    .replace(/\{exam\}/gi, encodeURIComponent(instParam));

  const parsed = new URL(finalUrlStr);
  if (!hasPlaceholders) {
    if (!parsed.searchParams.has('subject')) parsed.searchParams.set('subject', subjectId);
    if (!parsed.searchParams.has('year')) parsed.searchParams.set('year', year);
    if (!parsed.searchParams.has('type')) parsed.searchParams.set('type', instParam);
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'User-Agent': 'EFADO-CBT-Sync/1.0',
  };

  if (bankConfig.apiKey) {
    if (bankConfig.authMode === 'query') {
      parsed.searchParams.set('apiKey', bankConfig.apiKey);
    } else if (bankConfig.authMode === 'bearer') {
      headers.Authorization = `Bearer ${bankConfig.apiKey}`;
    } else if (bankConfig.authMode === 'accesstoken') {
      headers.AccessToken = bankConfig.apiKey;
    } else if (bankConfig.authMode === 'x-api-key') {
      headers['x-api-key'] = bankConfig.apiKey;
    } else {
      // 'auto' mode sends standard auth headers cleanly
      headers.AccessToken = bankConfig.apiKey;
      headers.Authorization = `Bearer ${bankConfig.apiKey}`;
      headers['x-api-key'] = bankConfig.apiKey;
    }
  }

  return { url: parsed.toString(), headers };
}

function extractQuestionArrayFromApiPayload(payload: any): any[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.data && typeof payload.data === 'object' && Array.isArray(payload.data.questions)) {
    return payload.data.questions;
  }
  if (payload.data && typeof payload.data === 'object' && payload.data.question) {
    return [payload.data];
  }
  if (Array.isArray(payload.questions)) return payload.questions;
  if (Array.isArray(payload.results)) return payload.results;
  if (Array.isArray(payload.items)) return payload.items;
  if (payload.question) return [payload];
  return [];
}

function recordSyncLog(state: CbtSyncStateStore, entry: CbtSyncLogEntry): void {
  state.syncLogs = [entry, ...state.syncLogs].slice(0, MAX_LOGS_RETAINED);
}

function createStagingBatchAndNotification(
  state: CbtSyncStateStore,
  params: {
    institution: CbtInstitutionId;
    year: string;
    bankName: string;
    trigger: 'AUTO_2AM' | 'MANUAL' | 'FILE_UPLOAD';
    questions: CbtSyncQuestion[];
    sourceFileName?: string | null;
  }
): { batch: CbtStagingBatch; notification: CbtAdminNotification; log: CbtSyncLogEntry } {
  const nowIso = new Date().toISOString();
  const batchId = `cbtbatch_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const notifId = `cbtnotif_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const logId = `cbtlog_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const questionsBySubject: Record<string, CbtSyncQuestion[]> = {};
  const subjectCounts: Record<string, number> = {};
  const subjectNames: Record<string, string> = {};

  for (const q of params.questions) {
    if (!questionsBySubject[q.subjectId]) {
      questionsBySubject[q.subjectId] = [];
      subjectNames[q.subjectId] = q.subjectName;
    }
    questionsBySubject[q.subjectId].push(q);
    subjectCounts[q.subjectId] = (subjectCounts[q.subjectId] || 0) + 1;
  }

  const batch: CbtStagingBatch = {
    id: batchId,
    institution: params.institution,
    year: params.year,
    bankName: params.bankName,
    trigger: params.trigger,
    status: 'PENDING',
    questionCount: params.questions.length,
    subjectCounts,
    subjectNames,
    questionsBySubject,
    sampleQuestions: params.questions.slice(0, 6),
    createdAt: nowIso,
    reviewedAt: null,
    reviewedByEmail: null,
    sourceFileName: params.sourceFileName || null,
  };

  const message = `New ${params.year} questions found — ${params.questions.length} question${params.questions.length === 1 ? '' : 's'} from ${params.bankName}. Tap APPROVE to publish.`;

  const notification: CbtAdminNotification = {
    id: notifId,
    batchId,
    institution: params.institution,
    year: params.year,
    bankName: params.bankName,
    questionCount: params.questions.length,
    message,
    status: 'UNREAD',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const subjectsSummary = Object.keys(subjectNames)
    .map((id) => `${subjectNames[id]} (${subjectCounts[id]})`)
    .slice(0, 6)
    .join(', ');

  const log: CbtSyncLogEntry = {
    id: logId,
    dateIso: nowIso,
    bankName: params.bankName,
    institution: params.institution,
    year: params.year,
    subjectsSummary: subjectsSummary || 'Multiple Subjects',
    questionsFound: params.questions.length,
    questionsAdded: 0,
    trigger: params.trigger,
    status: 'PENDING_APPROVAL',
    message,
    batchId,
    approvedBy: null,
  };

  state.stagingBatches = [batch, ...state.stagingBatches].slice(0, MAX_BATCHES_RETAINED);
  state.notifications = [notification, ...state.notifications].slice(0, MAX_NOTIFICATIONS_RETAINED);
  recordSyncLog(state, log);

  return { batch, notification, log };
}

export async function runCbtQuestionBankSync(options: {
  institution?: CbtInstitutionId;
  years?: string[];
  trigger: 'AUTO_2AM' | 'MANUAL';
}): Promise<{
  ok: boolean;
  status: string;
  message: string;
  totalFound: number;
  createdBatches: { batchId: string; year: string; questionCount: number; message: string }[];
  logs: CbtSyncLogEntry[];
}> {
  if (syncJobRunning) {
    return {
      ok: false,
      status: 'BUSY',
      message: 'An EFADO Home Bank sync check is already running in the background.',
      totalFound: 0,
      createdBatches: [],
      logs: [],
    };
  }

  syncJobRunning = true;
  const state = loadState();
  const institution = normalizeInstitution(options.institution || 'JAMB');
  const { config } = getEffectiveBankConfig(state);
  const targetYears =
    options.years && options.years.length > 0
      ? options.years.map((y) => normalizeQuestionYear(y)).filter((y): y is string => Boolean(y))
      : config.targetYears.length > 0
      ? config.targetYears
      : getCandidateFutureYears();

  const createdBatches: { batchId: string; year: string; questionCount: number; message: string }[] = [];
  const createdLogs: CbtSyncLogEntry[] = [];

  try {
    let grandTotalFound = 0;

    for (const year of targetYears) {
      const existingHashes = collectExistingHashes(state, institution, year);
      const yearNewQuestions = await pullQuestionsFromEfadoHomeBank({
        institution,
        year,
        existingHashes,
      });

      if (yearNewQuestions.length > 0) {
        grandTotalFound += yearNewQuestions.length;
        const created = createStagingBatchAndNotification(state, {
          institution,
          year,
          bankName: EFADO_HOME_BANK_NAME,
          trigger: options.trigger,
          questions: yearNewQuestions,
        });
        createdBatches.push({
          batchId: created.batch.id,
          year,
          questionCount: created.batch.questionCount,
          message: created.notification.message,
        });
        createdLogs.push(created.log);
      } else {
        const logEntry: CbtSyncLogEntry = {
          id: `cbtlog_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          dateIso: new Date().toISOString(),
          bankName: EFADO_HOME_BANK_NAME,
          institution,
          year,
          subjectsSummary: 'All checked subjects',
          questionsFound: 0,
          questionsAdded: 0,
          trigger: options.trigger,
          status: 'NO_NEW_QUESTIONS',
          message: `Checked ${EFADO_HOME_BANK_NAME} for ${institution} ${year} — no new unapproved questions found.`,
          approvedBy: null,
        };
        recordSyncLog(state, logEntry);
        createdLogs.push(logEntry);
      }
    }

    if (options.trigger === 'AUTO_2AM') {
      state.bankConfig.lastAutoRunDate = new Date().toISOString().slice(0, 10);
    }
    persistState(state);

    // Best-effort Firestore mirror for logs/notifications if SA exists
    void mirrorMetaDocsToFirestore(state);

    return {
      ok: true,
      status: grandTotalFound > 0 ? 'PENDING_APPROVAL' : 'NO_NEW_QUESTIONS',
      message:
        grandTotalFound > 0
          ? `New ${createdBatches.map((b) => b.year).join(', ')} questions found — ${grandTotalFound} questions from ${EFADO_HOME_BANK_NAME}. Tap APPROVE to publish.`
          : `Checked ${EFADO_HOME_BANK_NAME} for ${targetYears.join(', ')} — already up to date.`,
      totalFound: grandTotalFound,
      createdBatches,
      logs: createdLogs,
    };
  } finally {
    syncJobRunning = false;
  }
}

async function mirrorMetaDocsToFirestore(state: CbtSyncStateStore): Promise<void> {
  try {
    const db = getServerDb();
    const recentLogs = state.syncLogs.slice(0, 20);
    for (const log of recentLogs.slice(0, 5)) {
      await db.doc(`cbt_sync_logs/${log.id}`).set(log, { merge: true }).catch(() => {});
    }
    for (const notif of state.notifications.slice(0, 5)) {
      await db.doc(`cbt_admin_notifications/${notif.id}`).set(notif, { merge: true }).catch(() => {});
    }
  } catch {
    // Expected on Starter Tier without Service Account — server cache handles it cleanly
  }
}

function buildOrUpdateInstitutionIndex(
  state: CbtSyncStateStore,
  institution: CbtInstitutionId,
  year: string,
  subjectPack: CbtPublishedSubjectDoc
): CbtInstitutionYearIndex {
  const existing = state.publishedIndexByInstitution[institution];
  const yearsSet = new Set<string>([
    ...CBT_BASELINE_YEARS,
    ...(existing?.publishedYears || []),
    year,
  ]);
  const publishedYears = Array.from(yearsSet).sort();
  const latestYear = publishedYears[publishedYears.length - 1] || '2026';
  const subjectsByYear: Record<string, Record<string, CbtSubjectPackMeta>> = {
    ...(existing?.subjectsByYear || {}),
  };
  subjectsByYear[year] = {
    ...(subjectsByYear[year] || {}),
    [subjectPack.subjectId]: {
      subjectId: subjectPack.subjectId,
      subjectName: subjectPack.subjectName,
      count: subjectPack.count,
      updatedAt: subjectPack.updatedAt,
      updatedAtMs: subjectPack.updatedAtMs,
      bankName: subjectPack.bankName,
    },
  };

  const nextIndex: CbtInstitutionYearIndex = {
    institution,
    publishedYears,
    latestYear,
    subjectsByYear,
    updatedAt: new Date().toISOString(),
  };
  state.publishedIndexByInstitution[institution] = nextIndex;
  return nextIndex;
}

function parseCsvRows(rawText: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < rawText.length; i++) {
    const ch = rawText[i];
    const next = rawText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(current.trim());
      current = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(current.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      current = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(current.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      current = '';
    } else {
      current += ch;
    }
  }
  row.push(current.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

function parseStructuredRowsToQuestions(
  rows: string[][],
  defaults: {
    institution: CbtInstitutionId;
    year: string;
    subjectId: string;
    subjectName: string;
    bankName: string;
  }
): CbtSyncQuestion[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const findCol = (candidates: string[], fallback: number): number => {
    for (const c of candidates) {
      const idx = header.findIndex((h) => h === c || h.includes(c));
      if (idx >= 0) return idx;
    }
    return fallback;
  };

  const hasHeader =
    header.some((h) => h.includes('question') || h.includes('text') || h.includes('optiona'));

  const qIdx = hasHeader ? findCol(['question', 'questiontext', 'text', 'stem'], 0) : 0;
  const aIdx = hasHeader ? findCol(['optiona', 'opta', 'a'], 1) : 1;
  const bIdx = hasHeader ? findCol(['optionb', 'optb', 'b'], 2) : 2;
  const cIdx = hasHeader ? findCol(['optionc', 'optc', 'c'], 3) : 3;
  const dIdx = hasHeader ? findCol(['optiond', 'optd', 'd'], 4) : 4;
  const ansIdx = hasHeader ? findCol(['correctanswer', 'answer', 'correct', 'ans'], 5) : 5;
  const expIdx = hasHeader ? findCol(['explanation', 'solution', 'note', 'reason'], 6) : 6;
  const subjIdx = hasHeader ? findCol(['subject', 'subjectid', 'course'], -1) : -1;
  const yearIdx = hasHeader ? findCol(['year', 'examyear'], -1) : -1;

  const startRow = hasHeader ? 1 : 0;
  const out: CbtSyncQuestion[] = [];

  for (let r = startRow; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length < 6) continue;
    const item = normalizeRawQuestionItem(
      {
        question: row[qIdx],
        optionA: row[aIdx],
        optionB: row[bIdx],
        optionC: row[cIdx],
        optionD: row[dIdx],
        answer: row[ansIdx],
        explanation: row[expIdx] || '',
        subject: subjIdx >= 0 ? row[subjIdx] : undefined,
        year: yearIdx >= 0 ? row[yearIdx] : undefined,
      },
      {
        ...defaults,
        indexSeed: Date.now() + r,
      }
    );
    if (item) out.push(item);
  }
  return out;
}

function parsePlainTextQuestions(
  rawText: string,
  defaults: {
    institution: CbtInstitutionId;
    year: string;
    subjectId: string;
    subjectName: string;
    bankName: string;
  }
): CbtSyncQuestion[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: string[][] = [];
  let currentBlock: string[] = [];

  for (const line of lines) {
    if (/^(?:Q\s*)?\d+[.)]\s+\S+/i.test(line) && currentBlock.length > 0) {
      blocks.push(currentBlock);
      currentBlock = [line];
    } else {
      currentBlock.push(line);
    }
  }
  if (currentBlock.length > 0) blocks.push(currentBlock);

  const out: CbtSyncQuestion[] = [];
  blocks.forEach((block, idx) => {
    const joined = block.join('\n');
    const optAMatch = joined.match(/(?:^|\n)\(?A\)?[.):]\s*(.+)/i);
    const optBMatch = joined.match(/(?:^|\n)\(?B\)?[.):]\s*(.+)/i);
    const optCMatch = joined.match(/(?:^|\n)\(?C\)?[.):]\s*(.+)/i);
    const optDMatch = joined.match(/(?:^|\n)\(?D\)?[.):]\s*(.+)/i);
    if (!optAMatch || !optBMatch || !optCMatch || !optDMatch) return;

    const firstOptPos = joined.search(/(?:^|\n)\(?A\)?[.):]\s*/i);
    const stem = (firstOptPos > 0 ? joined.slice(0, firstOptPos) : block[0])
      .replace(/^(?:Q\s*)?\d+[.)]\s*/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    const ansMatch = joined.match(/(?:Answer|Correct\s*Answer|Ans)\s*[:=-]\s*([A-D1-4])/i);
    const expMatch = joined.match(/(?:Explanation|Solution|Note)\s*[:=-]\s*([\s\S]+)$/i);

    const item = normalizeRawQuestionItem(
      {
        question: stem,
        optionA: optAMatch[1].trim(),
        optionB: optBMatch[1].trim(),
        optionC: optCMatch[1].trim(),
        optionD: optDMatch[1].trim(),
        answer: ansMatch ? ansMatch[1].trim() : 'A',
        explanation: expMatch ? expMatch[1].replace(/\s+/g, ' ').trim() : '',
      },
      {
        ...defaults,
        indexSeed: Date.now() + idx,
      }
    );
    if (item) out.push(item);
  });

  return out;
}

async function parseUploadedQuestionsFile(params: {
  fileName: string;
  buffer: Buffer;
  institution: CbtInstitutionId;
  year: string;
  subjectId: string;
  subjectName: string;
  bankName: string;
}): Promise<CbtSyncQuestion[]> {
  const lowerName = params.fileName.toLowerCase();
  const defaults = {
    institution: params.institution,
    year: params.year,
    subjectId: params.subjectId,
    subjectName: params.subjectName,
    bankName: params.bankName,
  };

  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
    const excelMod: any = await import('exceljs');
    const WorkbookCtor = excelMod.Workbook || excelMod.default?.Workbook;
    if (!WorkbookCtor) throw new Error('Excel parser unavailable on server.');
    const workbook = new WorkbookCtor();
    await workbook.xlsx.load(params.buffer);
    const allRows: string[][] = [];
    const sheet = workbook.worksheets[0];
    if (sheet) {
      sheet.eachRow((row: any) => {
        const values: string[] = [];
        const rawVals = Array.isArray(row.values) ? row.values.slice(1) : [];
        for (const cell of rawVals) {
          if (cell && typeof cell === 'object' && 'text' in cell) {
            values.push(String(cell.text || '').trim());
          } else {
            values.push(String(cell ?? '').trim());
          }
        }
        if (values.some((v) => v.length > 0)) allRows.push(values);
      });
    }
    return parseStructuredRowsToQuestions(allRows, defaults);
  }

  if (lowerName.endsWith('.pdf')) {
    const unpdfMod = await import('unpdf');
    const extracted = await unpdfMod.extractText(new Uint8Array(params.buffer), {
      mergePages: true,
    });
    const text = typeof extracted?.text === 'string' ? extracted.text : '';
    return parsePlainTextQuestions(text, defaults);
  }

  // CSV, TSV, TXT
  const text = params.buffer.toString('utf8');
  if (lowerName.endsWith('.tsv')) {
    return parseStructuredRowsToQuestions(parseCsvRows(text, '\t'), defaults);
  }
  const csvParsed = parseStructuredRowsToQuestions(parseCsvRows(text, ','), defaults);
  if (csvParsed.length > 0) return csvParsed;
  return parsePlainTextQuestions(text, defaults);
}

export function startCbtDailyAutoSyncScheduler(): void {
  if (schedulerStarted) return;
  schedulerStarted = true;

  // Check once every 60 seconds without blocking main event loop
  setInterval(() => {
    try {
      const state = loadState();
      const { config } = getEffectiveBankConfig(state);
      if (!config.autoSyncEnabled) return;

      const now = new Date();
      const targetHour = typeof config.autoSyncHour === 'number' ? config.autoSyncHour : 2;
      if (now.getHours() !== targetHour) return;

      const todayKey = now.toISOString().slice(0, 10);
      if (config.lastAutoRunDate === todayKey) return;

      console.log(`[CBT Auto-Sync] Triggering scheduled ${targetHour}:00 daily EFADO Home Bank check (${todayKey})...`);
      void runCbtQuestionBankSync({
        institution: 'JAMB',
        years: config.targetYears.length > 0 ? config.targetYears : getCandidateFutureYears(now),
        trigger: 'AUTO_2AM',
      }).catch((err) => {
        console.warn('[CBT Auto-Sync] Scheduled background job error:', err?.message || err);
      });
    } catch (err: any) {
      console.warn('[CBT Auto-Sync] Scheduler tick warning:', err?.message || err);
    }
  }, 60_000);
}

export function registerCbtSyncRoutes(app: express.Express): void {
  // --------------------------------------------------------------------------
  // PUBLIC CBT ENDPOINTS (Read-only published years & questions for CBT Home)
  // --------------------------------------------------------------------------
  app.get('/api/cbt/published-years', async (req, res) => {
    try {
      const institution = normalizeInstitution(req.query.institution || 'JAMB');
      const state = loadState();
      let index = state.publishedIndexByInstitution[institution];

      // Also check Firestore for published index so client-synced Starter Tier approvals appear too
      try {
        const db = getServerDb();
        const snap = await db.doc(`cbt_questions/${institution}`).get();
        if (snap.exists) {
          const remote = snap.data() as Partial<CbtInstitutionYearIndex>;
          const mergedYears = Array.from(
            new Set<string>([
              ...CBT_BASELINE_YEARS,
              ...(index?.publishedYears || []),
              ...(Array.isArray(remote?.publishedYears) ? remote.publishedYears : []),
            ])
          ).sort();
          index = {
            institution,
            publishedYears: mergedYears,
            latestYear: mergedYears[mergedYears.length - 1] || '2026',
            subjectsByYear: {
              ...(remote?.subjectsByYear || {}),
              ...(index?.subjectsByYear || {}),
            },
            updatedAt: String(remote?.updatedAt || index?.updatedAt || new Date().toISOString()),
          };
        }
      } catch {
        // Fallback to server cache cleanly
      }

      const publishedYears = Array.from(
        new Set<string>([...CBT_BASELINE_YEARS, ...(index?.publishedYears || [])])
      ).sort();
      const coreYears = publishedYears.filter((y) => Number(y) >= 2016);
      const latestYear = coreYears[coreYears.length - 1] || '2026';

      return res.json({
        success: true,
        institution,
        coreYears,
        archiveYears: CBT_ARCHIVE_YEARS,
        publishedYears: coreYears,
        latestYear,
        subjectsByYear: index?.subjectsByYear || {},
        updatedAt: index?.updatedAt || null,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to load published CBT years.',
      });
    }
  });

  app.get('/api/cbt/questions', async (req, res) => {
    try {
      const institution = normalizeInstitution(req.query.institution || 'JAMB');
      const year = normalizeQuestionYear(req.query.year) || '2026';
      const requestedSubject = req.query.subject
        ? normalizeSubjectId(String(req.query.subject)).subjectId
        : null;

      const state = loadState();
      const subjectsOut: Record<
        string,
        {
          subjectId: string;
          subjectName: string;
          updatedAt: string;
          updatedAtMs: number;
          bankName: string;
          questions: CbtSyncQuestion[];
        }
      > = {};

      for (const pack of Object.values(state.publishedPacks)) {
        if (!pack || pack.institution !== institution || pack.year !== year) continue;
        if (requestedSubject && pack.subjectId !== requestedSubject) continue;
        subjectsOut[pack.subjectId] = {
          subjectId: pack.subjectId,
          subjectName: pack.subjectName,
          updatedAt: pack.updatedAt,
          updatedAtMs: pack.updatedAtMs,
          bankName: pack.bankName,
          questions: pack.questions || [],
        };
      }

      // Check Firestore subcollection `cbt_questions/{institution}/{year}` as backup/merge
      if (Object.keys(subjectsOut).length === 0) {
        try {
          const db = getServerDb();
          if (requestedSubject) {
            const snap = await db.doc(`cbt_questions/${institution}/${year}/${requestedSubject}`).get();
            if (snap.exists) {
              const d = snap.data() as any;
              if (Array.isArray(d?.questions)) {
                subjectsOut[requestedSubject] = {
                  subjectId: requestedSubject,
                  subjectName: String(d.subjectName || requestedSubject),
                  updatedAt: String(d.updatedAt || ''),
                  updatedAtMs: Number(d.updatedAtMs || 0),
                  bankName: String(d.bankName || EFADO_HOME_BANK_NAME),
                  questions: d.questions,
                };
              }
            }
          } else {
            const colSnap = await db.collection(`cbt_questions/${institution}/${year}`).get();
            colSnap.docs.forEach((docSnap: any) => {
              const d = docSnap.data() as any;
              if (Array.isArray(d?.questions)) {
                subjectsOut[docSnap.id] = {
                  subjectId: docSnap.id,
                  subjectName: String(d.subjectName || docSnap.id),
                  updatedAt: String(d.updatedAt || ''),
                  updatedAtMs: Number(d.updatedAtMs || 0),
                  bankName: String(d.bankName || EFADO_HOME_BANK_NAME),
                  questions: d.questions,
                };
              }
            });
          }
        } catch {
          // Serve from EFADO Home Bank fallback for <= 2026
        }
      }

      // For Core Bank (2016-2026) and Archive Bank (1978-2015), serve directly from built-in EFADO Home Bank
      // if no custom override exists yet. Note: 2027+ ONLY serves after Admin clicks APPROVE & PUBLISH.
      const numericYear = Number(year);
      if (Object.keys(subjectsOut).length === 0 && numericYear >= 1978 && numericYear <= 2026) {
        const builtInQuestions = await pullQuestionsFromEfadoHomeBank({
          institution,
          year,
          existingHashes: new Set<string>(),
          subjectIdFilter: requestedSubject,
        });
        for (const q of builtInQuestions) {
          if (!subjectsOut[q.subjectId]) {
            subjectsOut[q.subjectId] = {
              subjectId: q.subjectId,
              subjectName: q.subjectName,
              updatedAt: q.syncedAt || new Date().toISOString(),
              updatedAtMs: 0,
              bankName: EFADO_HOME_BANK_NAME,
              questions: [],
            };
          }
          subjectsOut[q.subjectId].questions.push(q);
        }
      }

      return res.json({
        success: true,
        institution,
        year,
        bankName: EFADO_HOME_BANK_NAME,
        subjects: subjectsOut,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to load published CBT questions.',
      });
    }
  });

  // --------------------------------------------------------------------------
  // BOSS ADMIN CBT MANAGER ENDPOINTS (Same Boss Control Session & Security)
  // --------------------------------------------------------------------------
  app.get('/api/jamb-admin/cbt/overview', async (req, res) => {
    const admin = await verifyAnyBossAdminRequest(req, false);
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
    }

    const institution = normalizeInstitution(req.query.institution || 'JAMB');
    const state = loadState();
    const index = state.publishedIndexByInstitution[institution];
    const publishedYears = Array.from(
      new Set<string>([...CBT_BASELINE_YEARS, ...(index?.publishedYears || [])])
    ).sort();

    // Strip heavy full question lists from batch list view to keep payload fast
    const pendingBatches = state.stagingBatches
      .filter((b) => b.status === 'PENDING')
      .map((b) => ({
        ...b,
        questionsBySubject: {}, // omit full arrays from overview list
      }));

    const publishedPacksSummary = Object.values(state.publishedPacks)
      .filter((p) => p && p.institution === institution)
      .map((p) => ({
        institution: p.institution,
        year: p.year,
        subjectId: p.subjectId,
        subjectName: p.subjectName,
        count: p.count,
        bankName: p.bankName,
        updatedAt: p.updatedAt,
        updatedAtMs: p.updatedAtMs,
      }));

    return res.json({
      success: true,
      institution,
      bankConfig: toPublicBankConfig(state),
      publishedYears,
      latestYear: publishedYears[publishedYears.length - 1] || '2026',
      subjectsByYear: index?.subjectsByYear || {},
      publishedPacksSummary,
      pendingBatches,
      notifications: state.notifications.slice(0, 30),
      syncLogs: state.syncLogs.slice(0, 50),
    });
  });

  app.post('/api/jamb-admin/cbt/config', async (req, res) => {
    const admin = await verifyAnyBossAdminRequest(req, true);
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
    }

    try {
      const state = loadState();
      const body = req.body || {};
      const autoSyncEnabled = body.autoSyncEnabled !== undefined ? Boolean(body.autoSyncEnabled) : state.bankConfig.autoSyncEnabled;

      const rawYears: unknown[] = Array.isArray(body.targetYears) ? body.targetYears : state.bankConfig.targetYears;
      const cleanedYears = rawYears
        .map((y) => normalizeQuestionYear(y))
        .filter((y): y is string => Boolean(y));

      state.bankConfig = {
        ...state.bankConfig,
        bankName: EFADO_HOME_BANK_NAME,
        apiUrl: '',
        apiKey: '',
        authMode: 'auto',
        autoSyncEnabled,
        targetYears: cleanedYears.length > 0 ? Array.from(new Set(cleanedYears)).sort() : getCandidateFutureYears(),
        updatedAt: new Date().toISOString(),
      };

      persistState(state);
      return res.json({
        success: true,
        bankConfig: toPublicBankConfig(state),
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to save Question Bank configuration.',
      });
    }
  });

  app.post('/api/jamb-admin/cbt/sync-now', async (req, res) => {
    const admin = await verifyAnyBossAdminRequest(req, true);
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
    }

    try {
      const institution = normalizeInstitution(req.body?.institution || 'JAMB');
      const requestedYear = normalizeQuestionYear(req.body?.year);
      const years = requestedYear
        ? [requestedYear]
        : Array.isArray(req.body?.years)
        ? req.body.years
            .map((y: unknown) => normalizeQuestionYear(y))
            .filter((y: string | null): y is string => Boolean(y))
        : undefined;

      const result = await runCbtQuestionBankSync({
        institution,
        years,
        trigger: 'MANUAL',
      });

      return res.json({
        success: true,
        ...result,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Manual CBT sync check failed.',
      });
    }
  });

  app.post('/api/jamb-admin/cbt/upload', async (req, res) => {
    const admin = await verifyAnyBossAdminRequest(req, true);
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
    }

    try {
      const institution = normalizeInstitution(req.body?.institution || 'JAMB');
      const year = normalizeQuestionYear(req.body?.year) || '2027';
      const subjectInput = String(req.body?.subjectId || 'english').trim();
      const { subjectId, subjectName } = normalizeSubjectId(subjectInput);
      const fileName = String(req.body?.fileName || '').trim();
      const fileBase64 = String(req.body?.fileBase64 || '').trim();

      if (!fileName || !fileBase64) {
        return res.status(400).json({ success: false, error: 'File name and file contents are required.' });
      }
      const allowedExt = /\.(csv|tsv|txt|xlsx|xls|pdf)$/i;
      if (!allowedExt.test(fileName)) {
        return res.status(400).json({
          success: false,
          error: 'Unsupported file format. Please upload CSV, Excel (.xlsx), TSV, TXT, or PDF.',
        });
      }

      const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',').pop() || '' : fileBase64;
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (!buffer.length || buffer.length > MAX_UPLOAD_BYTES) {
        return res.status(400).json({
          success: false,
          error: 'Uploaded file is empty or exceeds the 8MB size limit.',
        });
      }

      const state = loadState();
      const { config } = getEffectiveBankConfig(state);
      const bankLabel = `${config.bankName} (Upload)`;
      const parsed = await parseUploadedQuestionsFile({
        fileName,
        buffer,
        institution,
        year,
        subjectId,
        subjectName,
        bankName: bankLabel,
      });

      const existingHashes = collectExistingHashes(state, institution, year);
      const deduped: CbtSyncQuestion[] = [];
      for (const q of parsed) {
        if (!existingHashes.has(q.hash)) {
          existingHashes.add(q.hash);
          deduped.push(q);
        }
      }

      if (deduped.length === 0) {
        const logEntry: CbtSyncLogEntry = {
          id: `cbtlog_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          dateIso: new Date().toISOString(),
          bankName: bankLabel,
          institution,
          year,
          questionsFound: 0,
          questionsAdded: 0,
          trigger: 'FILE_UPLOAD',
          status: 'NO_NEW_QUESTIONS',
          message:
            parsed.length > 0
              ? `All ${parsed.length} questions from "${fileName}" already exist for ${institution} ${year}.`
              : `No valid multiple-choice questions (with Question + A/B/C/D options) were found in "${fileName}".`,
        };
        recordSyncLog(state, logEntry);
        persistState(state);
        return res.status(400).json({
          success: false,
          error: logEntry.message,
        });
      }

      const created = createStagingBatchAndNotification(state, {
        institution,
        year,
        bankName: bankLabel,
        trigger: 'FILE_UPLOAD',
        questions: deduped,
        sourceFileName: fileName.slice(0, 120),
      });
      persistState(state);

      return res.json({
        success: true,
        message: `Parsed ${deduped.length} unique questions from ${fileName}. Tap APPROVE to publish.`,
        batch: {
          ...created.batch,
          questionsBySubject: {},
        },
        notification: created.notification,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to parse uploaded question file.',
      });
    }
  });

  app.post('/api/jamb-admin/cbt/approve', async (req, res) => {
    const admin = await verifyAnyBossAdminRequest(req, true);
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
    }

    try {
      const batchId = String(req.body?.batchId || '').trim();
      if (!batchId) {
        return res.status(400).json({ success: false, error: 'Missing batchId.' });
      }

      const state = loadState();
      const batch = state.stagingBatches.find((b) => b.id === batchId);
      if (!batch) {
        return res.status(404).json({ success: false, error: 'Pending question batch not found.' });
      }
      if (batch.status === 'APPROVED') {
        return res.json({
          success: true,
          alreadyApproved: true,
          message: `Batch ${batch.id} was already approved.`,
        });
      }

      const nowIso = new Date().toISOString();
      const nowMs = Date.now();
      let totalAdded = 0;
      const clientSyncSubjectDocs: Array<{
        path: string;
        data: CbtPublishedSubjectDoc;
      }> = [];

      let latestIndex: CbtInstitutionYearIndex | null = null;

      for (const [subjId, newList] of Object.entries(batch.questionsBySubject || {})) {
        if (!Array.isArray(newList) || newList.length === 0) continue;
        const packKey = `${batch.institution}__${batch.year}__${subjId}`;
        const existingPack = state.publishedPacks[packKey];
        const existingHashSet = new Set((existingPack?.questions || []).map((q) => q.hash));
        const mergedQuestions = [...(existingPack?.questions || [])];

        let addedForSubj = 0;
        for (const q of newList) {
          if (!existingHashSet.has(q.hash)) {
            existingHashSet.add(q.hash);
            mergedQuestions.push(q);
            addedForSubj++;
          }
        }
        totalAdded += addedForSubj;

        const nextPack: CbtPublishedSubjectDoc = {
          institution: batch.institution,
          year: batch.year,
          subjectId: subjId,
          subjectName: batch.subjectNames?.[subjId] || existingPack?.subjectName || subjId,
          count: mergedQuestions.length,
          bankName: batch.bankName,
          updatedAt: nowIso,
          updatedAtMs: nowMs,
          questions: mergedQuestions,
        };
        state.publishedPacks[packKey] = nextPack;
        latestIndex = buildOrUpdateInstitutionIndex(state, batch.institution, batch.year, nextPack);
        clientSyncSubjectDocs.push({
          path: `cbt_questions/${batch.institution}/${batch.year}/${subjId}`,
          data: nextPack,
        });
      }

      batch.status = 'APPROVED';
      batch.reviewedAt = nowIso;
      batch.reviewedByEmail = admin.email;

      state.notifications = state.notifications.map((n) =>
        n.batchId === batch.id
          ? { ...n, status: 'APPROVED', updatedAt: nowIso }
          : n
      );

      const subjectsSummary = Object.keys(batch.subjectNames || {})
        .map((id) => `${batch.subjectNames[id]} (${batch.subjectCounts?.[id] || 0})`)
        .slice(0, 6)
        .join(', ');

      const matchingLog = state.syncLogs.find((l) => l.batchId === batch.id);
      if (matchingLog) {
        matchingLog.status = 'APPROVED';
        matchingLog.questionsAdded = totalAdded;
        matchingLog.subjectsSummary = subjectsSummary || matchingLog.subjectsSummary;
        matchingLog.approvedBy = admin.email;
        matchingLog.message = `Approved & published ${totalAdded} ${batch.institution} ${batch.year} questions from ${batch.bankName} by ${admin.email}.`;
      } else {
        recordSyncLog(state, {
          id: `cbtlog_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          dateIso: nowIso,
          bankName: batch.bankName,
          institution: batch.institution,
          year: batch.year,
          subjectsSummary,
          questionsFound: batch.questionCount,
          questionsAdded: totalAdded,
          trigger: batch.trigger,
          status: 'APPROVED',
          message: `Approved & published ${totalAdded} ${batch.institution} ${batch.year} questions by ${admin.email}.`,
          batchId: batch.id,
          approvedBy: admin.email,
        });
      }

      persistState(state);

      // Persist published documents to Firestore cbt_questions/{institution}/{year}/{subject}
      let needsClientFirestoreSync = false;
      try {
        const db = getServerDb();
        if (latestIndex) {
          await db.doc(`cbt_questions/${batch.institution}`).set(latestIndex, { merge: true });
        }
        for (const item of clientSyncSubjectDocs) {
          await db.doc(item.path).set(item.data, { merge: true });
        }
      } catch {
        needsClientFirestoreSync = true;
      }

      return res.json({
        success: true,
        message: `Published ${totalAdded} ${batch.institution} ${batch.year} questions! CBT Home now defaults to ${latestIndex?.latestYear || batch.year}.`,
        totalAdded,
        institution: batch.institution,
        year: batch.year,
        publishedYears: latestIndex?.publishedYears || [],
        latestYear: latestIndex?.latestYear || batch.year,
        needsClientFirestoreSync,
        clientSyncPayload: needsClientFirestoreSync
          ? {
              indexPath: `cbt_questions/${batch.institution}`,
              indexData: latestIndex,
              subjectDocs: clientSyncSubjectDocs,
            }
          : null,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to approve and publish question batch.',
      });
    }
  });

  app.post('/api/jamb-admin/cbt/reject', async (req, res) => {
    const admin = await verifyAnyBossAdminRequest(req, true);
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Unauthorized Boss Admin session.' });
    }

    const batchId = String(req.body?.batchId || '').trim();
    if (!batchId) {
      return res.status(400).json({ success: false, error: 'Missing batchId.' });
    }

    const state = loadState();
    const batch = state.stagingBatches.find((b) => b.id === batchId);
    if (!batch) {
      return res.status(404).json({ success: false, error: 'Pending batch not found.' });
    }

    const nowIso = new Date().toISOString();
    batch.status = 'REJECTED';
    batch.reviewedAt = nowIso;
    batch.reviewedByEmail = admin.email;

    state.notifications = state.notifications.map((n) =>
      n.batchId === batch.id
        ? { ...n, status: 'DISMISSED', updatedAt: nowIso }
        : n
    );

    const matchingLog = state.syncLogs.find((l) => l.batchId === batch.id);
    if (matchingLog) {
      matchingLog.status = 'REJECTED';
      matchingLog.message = `Rejected staged ${batch.institution} ${batch.year} batch (${batch.questionCount} questions).`;
    }

    persistState(state);
    return res.json({
      success: true,
      message: 'Staged batch discarded without publishing.',
    });
  });
}
