export type CbtInstitutionId = 'JAMB' | 'WAEC' | 'NECO' | 'POST_UTME' | 'JOB';

export const EFADO_HOME_BANK_NAME = 'EFADO Home Bank';

export const YEAR_2027_PRACTICE_LABEL =
  '2027 Practice — Based on JAMB Syllabus & Past Pattern';

export const CBT_INSTITUTIONS: { id: CbtInstitutionId; label: string; shortLabel: string }[] = [
  { id: 'JAMB', label: 'JAMB (UTME)', shortLabel: 'JAMB' },
  { id: 'WAEC', label: 'WAEC (WASSCE)', shortLabel: 'WAEC' },
  { id: 'NECO', label: 'NECO (SSCE)', shortLabel: 'NECO' },
  { id: 'POST_UTME', label: 'Post-UTME', shortLabel: 'Post-UTME' },
  { id: 'JOB', label: 'EFADO Job CBT', shortLabel: 'Job CBT' },
];

export const CBT_CORE_YEARS = [
  '2016',
  '2017',
  '2018',
  '2019',
  '2020',
  '2021',
  '2022',
  '2023',
  '2024',
  '2025',
  '2026',
] as const;

export const CBT_ARCHIVE_YEARS: string[] = Array.from(
  { length: 38 },
  (_, idx) => String(1978 + idx)
); // 1978 to 2015

export const CBT_BASELINE_YEARS = CBT_CORE_YEARS;

export const CBT_SUBJECT_CATALOG: { id: string; name: string; aliases: string[] }[] = [
  { id: 'english', name: 'Use of English', aliases: ['english', 'use of english', 'english language', 'eng'] },
  { id: 'mathematics', name: 'Mathematics', aliases: ['mathematics', 'maths', 'math', 'general mathematics'] },
  { id: 'biology', name: 'Biology', aliases: ['biology', 'bio'] },
  { id: 'chemistry', name: 'Chemistry', aliases: ['chemistry', 'chem'] },
  { id: 'physics', name: 'Physics', aliases: ['physics', 'phy'] },
  { id: 'economics', name: 'Economics', aliases: ['economics', 'econ'] },
  { id: 'government', name: 'Government', aliases: ['government', 'govt', 'gov'] },
  { id: 'geography', name: 'Geography', aliases: ['geography', 'geo'] },
  { id: 'history', name: 'History', aliases: ['history', 'hist'] },
  { id: 'computer', name: 'Computer Studies', aliases: ['computer', 'computer studies', 'ict', 'data processing'] },
  { id: 'furthermaths', name: 'Further Mathematics', aliases: ['furthermaths', 'further mathematics', 'further maths'] },
  { id: 'homeeconomics', name: 'Home Economics', aliases: ['homeeconomics', 'home economics'] },
  { id: 'agric', name: 'Agricultural Science', aliases: ['agric', 'agricultural science', 'agriculture'] },
  { id: 'arabic', name: 'Arabic', aliases: ['arabic'] },
  { id: 'art', name: 'Art (Fine Arts)', aliases: ['art', 'fine arts', 'fine art', 'visual art'] },
  { id: 'crk', name: 'Christian Religious Knowledge (CRK)', aliases: ['crk', 'crs', 'christian religious studies', 'christian religious knowledge'] },
  { id: 'french', name: 'French', aliases: ['french'] },
  { id: 'hausa', name: 'Hausa', aliases: ['hausa'] },
  { id: 'igbo', name: 'Igbo', aliases: ['igbo'] },
  { id: 'irk', name: 'Islamic Religious Knowledge (IRK)', aliases: ['irk', 'irs', 'islamic religious studies', 'islamic religious knowledge'] },
  { id: 'literature', name: 'Literature in English', aliases: ['literature', 'literature in english', 'lit', 'englishlit'] },
  { id: 'music', name: 'Music', aliases: ['music'] },
  { id: 'yoruba', name: 'Yoruba', aliases: ['yoruba'] },
  { id: 'commerce', name: 'Commerce', aliases: ['commerce', 'comm'] },
  { id: 'accounting', name: 'Principles of Accounts (Accounting)', aliases: ['accounting', 'accounts', 'principles of accounts', 'financial accounting'] },
];

export interface CbtSyncQuestion {
  id: number;
  hash: string;
  institution: CbtInstitutionId;
  year: string;
  subjectId: string;
  subjectName: string;
  text: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
  topic?: string;
  bankName?: string;
  syncedAt?: string;
}

export interface CbtSubjectPackMeta {
  subjectId: string;
  subjectName: string;
  count: number;
  updatedAt: string;
  updatedAtMs: number;
  bankName?: string;
}

export interface CbtInstitutionYearIndex {
  institution: CbtInstitutionId;
  publishedYears: string[];
  latestYear: string;
  subjectsByYear: Record<string, Record<string, CbtSubjectPackMeta>>;
  updatedAt: string;
}

export interface CbtStagingBatch {
  id: string;
  institution: CbtInstitutionId;
  year: string;
  bankName: string;
  trigger: 'AUTO_2AM' | 'MANUAL' | 'FILE_UPLOAD';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  questionCount: number;
  subjectCounts: Record<string, number>;
  subjectNames: Record<string, string>;
  questionsBySubject: Record<string, CbtSyncQuestion[]>;
  sampleQuestions: CbtSyncQuestion[];
  createdAt: string;
  reviewedAt?: string | null;
  reviewedByEmail?: string | null;
  sourceFileName?: string | null;
}

export interface CbtAdminNotification {
  id: string;
  batchId: string;
  institution: CbtInstitutionId;
  year: string;
  bankName: string;
  questionCount: number;
  message: string;
  status: 'UNREAD' | 'APPROVED' | 'DISMISSED';
  createdAt: string;
  updatedAt: string;
}

export interface CbtSyncLogEntry {
  id: string;
  dateIso: string;
  bankName: string;
  institution: CbtInstitutionId;
  year: string;
  subjectsSummary?: string;
  questionsFound: number;
  questionsAdded: number;
  trigger: 'AUTO_2AM' | 'MANUAL' | 'FILE_UPLOAD';
  status: 'PENDING_APPROVAL' | 'NO_NEW_QUESTIONS' | 'APPROVED' | 'REJECTED' | 'UNCONFIGURED' | 'ERROR';
  message: string;
  batchId?: string | null;
  approvedBy?: string | null;
}

export interface CbtBankPublicConfig {
  bankName: string;
  bankMode: 'EFADO_HOME_BANK';
  coreYears: string[];
  archiveYearsRange: string;
  autoSyncEnabled: boolean;
  autoSyncHour: number;
  targetYears: string[];
  lastAutoRunDate: string | null;
  nextScheduledRunIso: string | null;
  updatedAt: string | null;
}

export function normalizeSubjectId(raw: string): { subjectId: string; subjectName: string } {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return { subjectId: 'english', subjectName: 'Use of English' };
  for (const subj of CBT_SUBJECT_CATALOG) {
    if (subj.id === clean || subj.name.toLowerCase() === clean || subj.aliases.includes(clean)) {
      return { subjectId: subj.id, subjectName: subj.name };
    }
  }
  for (const subj of CBT_SUBJECT_CATALOG) {
    if (subj.aliases.some((alias) => clean.includes(alias))) {
      return { subjectId: subj.id, subjectName: subj.name };
    }
  }
  const slug = clean.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'general';
  const titleCase = clean.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 80);
  return { subjectId: slug, subjectName: titleCase || 'General' };
}

export function normalizeQuestionYear(raw: unknown): string | null {
  const str = String(raw || '').trim();
  const match = str.match(/^((?:19|20)\d{2})$/);
  if (!match) return null;
  const num = Number(match[1]);
  if (num < 1978 || num > 2099) return null;
  return match[1];
}

export function getCandidateFutureYears(nowDate = new Date()): string[] {
  const currentYear = Math.max(2026, nowDate.getUTCFullYear());
  const years = new Set<string>(['2027', '2028']);
  if (currentYear >= 2027) {
    years.add(String(currentYear));
    years.add(String(currentYear + 1));
  }
  return Array.from(years).sort();
}

export function isRecentlyUpdatedTimestamp(updatedAtMs?: number | null, windowDays = 7): boolean {
  if (!updatedAtMs || !Number.isFinite(updatedAtMs)) return false;
  return Date.now() - updatedAtMs <= windowDays * 86_400_000;
}
