export type NexusReturnExamType =
  | 'JAMB'
  | 'WAEC'
  | 'NECO'
  | 'POST_UTME'
  | 'JOB_CBT'
  | 'EDU_HUB'
  | 'MINIHUB';

export interface RestorableEducationOverlay {
  activeExam?: { type: 'JAMB'; view: 'mode' | 'seminar' | 'results' } | null;
  showWaecHub?: boolean;
  showNecoHub?: boolean;
  showPostUtmeHub?: boolean;
  showJobCbtHub?: boolean;
  postUtmeGroupFilter?: string;
  showStudentScheduleModal?: boolean;
}

export interface RestorableCbtSession {
  examKind: 'JAMB' | 'WAEC' | 'NECO' | 'POST_UTME';
  view: string;
  mode?: string;
  currentSubjectIndex?: number;
  currentQuestionIndex?: number;
  currentIdx?: number;
  timeLeft: number;
  userAnswers?: Record<string, Record<number, number>>;
  answers?: Record<number, number>;
  selectedSubjectIds?: string[];
  currentExamSubjects?: any[];
  postUtmeMeta?: {
    schoolId: string;
    courseId: string;
    customSchool?: any;
    customCourse?: any;
    jambScoreInput?: number;
    cbtModeLabel?: string;
    durationMinutesOverride?: number;
    questionCountOverride?: number;
    schoolScopedPinId?: string;
    schoolScope?: { id: string; shortName: string; fullName: string } | null;
    questions?: any[];
    completedOnFreeTrial?: boolean;
    hasSubmittedSession?: boolean;
  };
}

export interface RestorableSchoolSection {
  activeSchoolId: string | null;
  activeTab: 'faculties' | 'past-questions' | 'admission' | 'payment';
  selectedFacultyId?: string;
  pastYearFilter?: number | 'ALL';
  focusedQuestionId?: string;
}

export interface RestorablePostUtmeHub {
  selectedSchoolId?: string;
  selectedCourseId?: string;
  pastYearFilter?: number | 'ALL';
  focusedQuestionId?: string;
  hadActiveSimulator?: boolean;
}

export interface PrivateNexusReturnContext {
  fromRoute: string;
  examType: NexusReturnExamType;
  schoolId?: string;
  questionId?: string;
  questionIndex?: number;
  subjectIndex?: number;
  pendingRestore?: boolean;
  restoreEducationOverlay?: RestorableEducationOverlay;
  restoreCbtSession?: RestorableCbtSession;
  restoreSchoolSection?: RestorableSchoolSection;
  restorePostUtmeHub?: RestorablePostUtmeHub;
  createdAt: number;
}

const PRIVATE_RETURN_STORAGE_KEY = 'efado_private_nexus_return_v1';
const DISCUSS_PREFILL_STORAGE_KEY = 'efado_nexus_prefill_discuss';

const SCHOOL_ROOM_ALIAS_IDS = new Set([
  'unilag',
  'ui',
  'uniben',
  'oau',
  'uniport',
  'fupre',
  'unn',
  'unical',
  'abu',
  'unilorin',
  'futa',
  'futo',
  'delsu',
  'lasu',
  'rsu',
  'buk',
]);

export function normalizeMainNexusRoomId(rawRoom?: string | null): string {
  const trimmed = String(rawRoom || '').trim();
  if (!trimmed) return 'connect-general';

  const upper = trimmed.toUpperCase();
  if (upper === 'JAMB') return 'JAMB';
  if (upper === 'WAEC') return 'WAEC';
  if (upper === 'NECO') return 'NECO';
  if (upper === 'POST-UTME' || upper === 'POST_UTME' || upper === 'GENERAL-POST-UTME') {
    return 'POST-UTME';
  }
  if (upper === 'JOB-CBT' || upper === 'JOB_CBT') {
    return 'JOB-CBT';
  }
  if (upper === 'GENERAL' || upper === 'CONNECT-GENERAL') {
    return 'connect-general';
  }

  const lower = trimmed.toLowerCase();
  const schoolShort = lower.replace(/^putme-2026-/, '').replace(/-2026$/, '');
  if (SCHOOL_ROOM_ALIAS_IDS.has(schoolShort)) {
    return `putme-2026-${schoolShort}`;
  }

  return trimmed;
}

export function buildMainNexusConnectUrl(params: {
  room?: string;
  question?: string;
  from?: string;
  roomName?: string;
  discuss?: string;
}): string {
  const qs = new URLSearchParams();
  const normalizedRoom = normalizeMainNexusRoomId(params.room);
  qs.set('room', normalizedRoom);
  if (params.question) qs.set('question', String(params.question).trim());
  if (params.from) qs.set('from', String(params.from).trim());
  if (params.roomName) qs.set('roomName', String(params.roomName).trim());
  if (params.discuss) qs.set('discuss', String(params.discuss).trim().slice(0, 600));
  return `/hub/nexus-hub/connect?${qs.toString()}`;
}

export function storeNexusDiscussPrefill(text?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = String(text || '').trim();
    if (clean) {
      sessionStorage.setItem(DISCUSS_PREFILL_STORAGE_KEY, clean);
    }
  } catch {}
}

export function peekNexusDiscussPrefill(): string {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem(DISCUSS_PREFILL_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function clearNexusDiscussPrefill(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(DISCUSS_PREFILL_STORAGE_KEY);
  } catch {}
}

export function savePrivateNexusReturnContext(
  ctx: Omit<PrivateNexusReturnContext, 'createdAt' | 'pendingRestore'>
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PrivateNexusReturnContext = {
      ...ctx,
      pendingRestore: false,
      createdAt: Date.now(),
    };
    sessionStorage.setItem(PRIVATE_RETURN_STORAGE_KEY, JSON.stringify(payload));
  } catch {}
}

export function readPrivateNexusReturnContext(): PrivateNexusReturnContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PRIVATE_RETURN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrivateNexusReturnContext;
    if (!parsed || typeof parsed.fromRoute !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function markPrivateNexusPendingRestore(): PrivateNexusReturnContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const current = readPrivateNexusReturnContext();
    if (!current) return null;
    const next: PrivateNexusReturnContext = {
      ...current,
      pendingRestore: true,
    };
    sessionStorage.setItem(PRIVATE_RETURN_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function clearPrivateNexusReturnContext(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(PRIVATE_RETURN_STORAGE_KEY);
  } catch {}
}

export function consumePendingRestoreSection<
  K extends
    | 'restoreEducationOverlay'
    | 'restoreCbtSession'
    | 'restoreSchoolSection'
    | 'restorePostUtmeHub'
>(
  sectionKey: K,
  matcher?: (ctx: PrivateNexusReturnContext) => boolean
): PrivateNexusReturnContext[K] | null {
  if (typeof window === 'undefined') return null;
  try {
    const ctx = readPrivateNexusReturnContext();
    if (!ctx || !ctx.pendingRestore) return null;
    if (matcher && !matcher(ctx)) return null;
    const value = ctx[sectionKey];
    if (!value) return null;

    const updated: PrivateNexusReturnContext = { ...ctx };
    delete updated[sectionKey];

    const hasMore = Boolean(
      updated.restoreEducationOverlay ||
        updated.restoreCbtSession ||
        updated.restoreSchoolSection ||
        updated.restorePostUtmeHub
    );

    if (!hasMore) {
      sessionStorage.removeItem(PRIVATE_RETURN_STORAGE_KEY);
    } else {
      sessionStorage.setItem(PRIVATE_RETURN_STORAGE_KEY, JSON.stringify(updated));
    }

    return value;
  } catch {
    return null;
  }
}
