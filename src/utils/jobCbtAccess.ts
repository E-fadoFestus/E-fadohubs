import type { JobCbtModeId, JobCbtSectorId } from '../data/jobCbtQuestionBank';

const FREE_CORE_TRIAL_LS_KEY = 'efado_job_cbt_free_core_trial_used_v1';
const JOB_CBT_HISTORY_LS_KEY = 'efado_job_cbt_history_v1';

export interface JobCbtAttemptRecord {
  id: string;
  sector: JobCbtSectorId;
  sectorTitle: string;
  mode: JobCbtModeId;
  modeLabel: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  shortlistReady: boolean;
  timeUsedSeconds: number;
  completedAt: string;
}

export function hasUsedFreeCoreCbtTrial(): boolean {
  try {
    return localStorage.getItem(FREE_CORE_TRIAL_LS_KEY) === '1';
  } catch {
    return false;
  }
}

export function markFreeCoreCbtTrialUsed(): void {
  try {
    localStorage.setItem(FREE_CORE_TRIAL_LS_KEY, '1');
  } catch {
    // ignore storage restriction
  }
}

export function canStartJobCbtSession(
  sector: JobCbtSectorId,
  isPinActive: boolean
): { allowed: boolean; usingFreeTrial: boolean } {
  if (isPinActive) {
    return { allowed: true, usingFreeTrial: false };
  }
  if (sector === 'CORE' && !hasUsedFreeCoreCbtTrial()) {
    return { allowed: true, usingFreeTrial: true };
  }
  return { allowed: false, usingFreeTrial: false };
}

export function readJobCbtHistory(): JobCbtAttemptRecord[] {
  try {
    const raw = localStorage.getItem(JOB_CBT_HISTORY_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JobCbtAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveJobCbtAttempt(record: JobCbtAttemptRecord): JobCbtAttemptRecord[] {
  const existing = readJobCbtHistory();
  const next = [record, ...existing].slice(0, 20);
  try {
    localStorage.setItem(JOB_CBT_HISTORY_LS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage restriction
  }
  return next;
}
