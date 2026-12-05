import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  CheckSquare,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  KeyRound,
  Landmark,
  Lock,
  MapPin,
  MessageSquare,
  PlayCircle,
  Search,
  ShieldCheck,
  Square,
  AlertTriangle,
} from 'lucide-react';
import {
  SCHOOL_SPECIFIC_SCHOOLS,
  buildSchoolSpecificCbtQuestions,
  type SchoolFacultyCategory,
  type SchoolFacultyCombination,
  type SchoolSpecificProfile,
  type SchoolSpecificQuestion,
} from '../../../data/schoolSpecificPostUtmeData';
import type { PostUtmeQuestion } from '../../../data/postUtmeQuestionBank';
import {
  clearSchoolPostUtmePinActivation,
  evaluatePostUtmePinLicenseForSchool,
  type PostUtmePinLicenseEvaluation,
} from '../../../utils/postUtmePinActivation';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { getBackendUrl } from '../../../config/backend';
import { SchoolCrestLogo } from './SchoolCrestLogo';
import type { PostUtmeSchoolScope } from './PostUtmePinModals';

export interface SchoolSpecificPostUtmeSectionProps {
  schools?: SchoolSpecificProfile[];
  pinRefreshTick?: number;
  joiningNexusId?: string | null;
  onLaunchCbt: (params: {
    school: SchoolSpecificProfile;
    faculty: SchoolFacultyCombination;
    mode: 'full-mock' | 'quick-practice';
    questionCount: number;
    durationMinutes: number;
    questions: PostUtmeQuestion[];
    jambScoreInput?: number;
  }) => void;
  onOpenBuySchoolPin: (schoolScope: PostUtmeSchoolScope) => void;
  onOpenActivateSchoolPin: (schoolScope: PostUtmeSchoolScope) => void;
  onOpenNexusSchoolRoom: (school: SchoolSpecificProfile, discussText?: string) => void;
}

type InsideSchoolTab = 'faculties' | 'past-questions' | 'admission' | 'payment';

const OLEVEL_GRADE_POINTS: Array<{ grade: string; points: number }> = [
  { grade: 'A1', points: 4.0 },
  { grade: 'B2', points: 3.6 },
  { grade: 'B3', points: 3.2 },
  { grade: 'C4', points: 2.8 },
  { grade: 'C5', points: 2.4 },
  { grade: 'C6', points: 2.0 },
];

const FREE_PREVIEW_QUESTION_COUNT = 10;

export const SchoolSpecificPostUtmeSection: React.FC<SchoolSpecificPostUtmeSectionProps> = ({
  schools = SCHOOL_SPECIFIC_SCHOOLS,
  pinRefreshTick = 0,
  joiningNexusId = null,
  onLaunchCbt,
  onOpenBuySchoolPin,
  onOpenActivateSchoolPin,
  onOpenNexusSchoolRoom,
}) => {
  const isOnline = useOnlineStatus();

  // Null = showing School Cards Grid; set = inside that school's portal
  const [activeSchoolId, setActiveSchoolId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<InsideSchoolTab>('faculties');

  const activeSchool = useMemo(
    () => schools.find((s) => s.id === activeSchoolId) || null,
    [schools, activeSchoolId]
  );

  // Per-school PIN evaluations keyed by school.id
  const [schoolPinMap, setSchoolPinMap] = useState<Record<string, PostUtmePinLicenseEvaluation>>(
    {}
  );

  const refreshAllSchoolPins = useCallback(() => {
    const next: Record<string, PostUtmePinLicenseEvaluation> = {};
    for (const sch of schools) {
      next[sch.id] = evaluatePostUtmePinLicenseForSchool(sch.id);
    }
    setSchoolPinMap(next);
  }, [schools]);

  useEffect(() => {
    refreshAllSchoolPins();
  }, [refreshAllSchoolPins, pinRefreshTick]);

  // Verify active school PIN status online so device-sharing / school-locking stays authoritative
  useEffect(() => {
    if (!isOnline || !activeSchool) return;
    const evalState = schoolPinMap[activeSchool.id];
    if (!evalState?.hasActivation || !evalState.activation) return;

    let mounted = true;
    (async () => {
      try {
        const resp = await fetch(getBackendUrl('/api/post-utme-pins/check-status'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pin: evalState.activation!.pin,
            deviceId: evalState.activation!.deviceId,
            schoolId: activeSchool.id,
          }),
        });
        if (!mounted) return;
        const data = await resp.json().catch(() => ({}));
        if (resp.status === 403 && !data?.expired) {
          clearSchoolPostUtmePinActivation(activeSchool.id);
          refreshAllSchoolPins();
        } else if (data?.expired) {
          refreshAllSchoolPins();
        }
      } catch {
        // Offline / transient network errors keep cached activation intact
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isOnline, activeSchool, schoolPinMap, refreshAllSchoolPins]);

  // Inside-School: Selected Faculty / Course Combination
  const [selectedFacultyCategory, setSelectedFacultyCategory] = useState<
    'ALL' | SchoolFacultyCategory
  >('ALL');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('');

  useEffect(() => {
    if (!activeSchool) return;
    setSelectedFacultyCategory('ALL');
    setSelectedFacultyId(activeSchool.facultyCombinations[0]?.id || '');
    setPastSubjectFilter('ALL');
    setPastSearch('');
  }, [activeSchool?.id]);

  const activeFaculty: SchoolFacultyCombination | null = useMemo(() => {
    if (!activeSchool) return null;
    return (
      activeSchool.facultyCombinations.find((f) => f.id === selectedFacultyId) ||
      activeSchool.facultyCombinations[0] ||
      null
    );
  }, [activeSchool, selectedFacultyId]);

  const visibleFaculties = useMemo(() => {
    if (!activeSchool) return [];
    if (selectedFacultyCategory === 'ALL') return activeSchool.facultyCombinations;
    return activeSchool.facultyCombinations.filter(
      (f) => f.facultyCategory === selectedFacultyCategory
    );
  }, [activeSchool, selectedFacultyCategory]);

  // Past Questions filters & answers toggle
  const [pastSubjectFilter, setPastSubjectFilter] = useState<string>('ALL');
  const [pastSearch, setPastSearch] = useState<string>('');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const availablePastSubjects = useMemo(() => {
    if (!activeSchool) return ['ALL'];
    const set = new Set(activeSchool.questions.map((q) => q.subject));
    return ['ALL', ...Array.from(set)];
  }, [activeSchool]);

  const filteredPastQuestions = useMemo(() => {
    if (!activeSchool) return [];
    const term = pastSearch.trim().toLowerCase();
    return activeSchool.questions.filter((q) => {
      const subOk = pastSubjectFilter === 'ALL' || q.subject === pastSubjectFilter;
      const textOk =
        !term ||
        q.question.toLowerCase().includes(term) ||
        q.subject.toLowerCase().includes(term) ||
        q.styleTag.toLowerCase().includes(term);
      return subOk && textOk;
    });
  }, [activeSchool, pastSubjectFilter, pastSearch]);

  // Aggregate Calculator State
  const [calcJambScore, setCalcJambScore] = useState<string>('268');
  const [calcUnilagCbtScore, setCalcUnilagCbtScore] = useState<string>('22');
  const [calcUiCbtPercent, setCalcUiCbtPercent] = useState<string>('74');
  const [calcOLevelGrades, setCalcOLevelGrades] = useState<string[]>([
    'A1',
    'B2',
    'B2',
    'B3',
    'B3',
  ]);

  const aggregateCalculation = useMemo(() => {
    if (!activeSchool) return null;
    const rawJamb = Number(calcJambScore);
    const jambClamped = Number.isFinite(rawJamb) ? Math.max(0, Math.min(400, rawJamb)) : 0;
    const utmeContribution = Number((jambClamped / 8).toFixed(2));

    const aggMode = activeSchool.admissionInfo.aggregate.mode;
    if (aggMode === 'UNILAG_50_30_20' || aggMode === 'COMPOSITE_50_30_20') {
      const rawCbt = Number(calcUnilagCbtScore);
      const cbtClamped = Number.isFinite(rawCbt) ? Math.max(0, Math.min(30, rawCbt)) : 0;
      const postUtmeContribution = Number(cbtClamped.toFixed(2));
      const oLevelContribution = Number(
        calcOLevelGrades
          .reduce((sum, g) => {
            const match = OLEVEL_GRADE_POINTS.find((item) => item.grade === g);
            return sum + (match ? match.points : 0);
          }, 0)
          .toFixed(2)
      );
      const total = Number(
        (utmeContribution + postUtmeContribution + oLevelContribution).toFixed(2)
      );

      return {
        jambClamped,
        utmeContribution,
        postUtmeContribution,
        oLevelContribution,
        total,
        meetsMinimumThreshold: jambClamped >= activeSchool.generalJambCutOff,
        thresholdNote:
          jambClamped >= activeSchool.generalJambCutOff
            ? `Meets ${activeSchool.shortName} ${activeSchool.generalJambCutOff}+ UTME minimum. Compare your score with your chosen faculty aggregate band above.`
            : `Below ${activeSchool.shortName} ${activeSchool.generalJambCutOff} minimum UTME cut-off for screening eligibility.`,
      };
    }

    // SCORE_60_40 (e.g., UNN: 60% UTME + 40% Screening/O-Level)
    if (aggMode === 'SCORE_60_40') {
      const utme60 = Number((jambClamped * 0.15).toFixed(2));
      const rawPct = Number(calcUiCbtPercent);
      const pctClamped = Number.isFinite(rawPct) ? Math.max(0, Math.min(100, rawPct)) : 0;
      const screening40 = Number((pctClamped * 0.4).toFixed(2));
      const total = Number((utme60 + screening40).toFixed(2));
      const meets6040Pass = jambClamped >= activeSchool.generalJambCutOff && pctClamped >= 50;

      return {
        jambClamped,
        utmeContribution: utme60,
        postUtmeContribution: screening40,
        oLevelContribution: 0,
        total,
        meetsMinimumThreshold: meets6040Pass,
        thresholdNote:
          pctClamped < 50
            ? `Below 50% screening/O-Level equivalent; strong O-Level/CBT scores are needed for ${activeSchool.shortName} merit lists.`
            : jambClamped < activeSchool.generalJambCutOff
            ? `Below ${activeSchool.shortName} ${activeSchool.generalJambCutOff} minimum UTME cut-off.`
            : `Meets ${activeSchool.shortName} ${activeSchool.generalJambCutOff}+ UTME threshold (${total.toFixed(2)}% = ${(total * 4).toFixed(1)} / 400 scale). Compare against your faculty cut-off.`,
      };
    }

    // UI_50_50 / SCORE_50_50
    const rawUiPercent = Number(calcUiCbtPercent);
    const uiPercentClamped = Number.isFinite(rawUiPercent)
      ? Math.max(0, Math.min(100, rawUiPercent))
      : 0;
    const postUtmeContribution = Number((uiPercentClamped / 2).toFixed(2));
    const total = Number((utmeContribution + postUtmeContribution).toFixed(2));
    const meetsUiPass = jambClamped >= activeSchool.generalJambCutOff && uiPercentClamped >= 50;

    return {
      jambClamped,
      utmeContribution,
      postUtmeContribution,
      oLevelContribution: 0,
      total,
      meetsMinimumThreshold: meetsUiPass,
      thresholdNote:
        uiPercentClamped < 50
          ? `Below ${activeSchool.shortName} 50% minimum Post-UTME CBT pass mark required for merit admission.`
          : jambClamped < activeSchool.generalJambCutOff
          ? `Below ${activeSchool.shortName} ${activeSchool.generalJambCutOff} minimum UTME cut-off.`
          : `Meets both ${activeSchool.shortName} ${activeSchool.generalJambCutOff}+ UTME and 50%+ Post-UTME merit screening thresholds.`,
    };
  }, [activeSchool, calcJambScore, calcUnilagCbtScore, calcUiCbtPercent, calcOLevelGrades]);

  // Documents Checklist State (persisted locally per school)
  const [checkedDocsBySchool, setCheckedDocsBySchool] = useState<
    Record<string, Record<string, boolean>>
  >({});

  useEffect(() => {
    if (!activeSchool) return;
    try {
      const raw = localStorage.getItem(`efado_school_docs_${activeSchool.id}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setCheckedDocsBySchool((prev) => ({ ...prev, [activeSchool.id]: parsed }));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [activeSchool?.id]);

  const toggleDocumentCheck = (schoolId: string, docLabel: string) => {
    setCheckedDocsBySchool((prev) => {
      const nextSchoolDocs = {
        ...(prev[schoolId] || {}),
        [docLabel]: !prev[schoolId]?.[docLabel],
      };
      try {
        localStorage.setItem(`efado_school_docs_${schoolId}`, JSON.stringify(nextSchoolDocs));
      } catch {
        // ignore storage errors
      }
      return { ...prev, [schoolId]: nextSchoolDocs };
    });
  };

  const handleOpenSchool = (school: SchoolSpecificProfile, targetTab: InsideSchoolTab = 'faculties') => {
    setActiveSchoolId(school.id);
    setActiveTab(targetTab);
    setSelectedFacultyCategory('ALL');
    setSelectedFacultyId(school.facultyCombinations[0]?.id || '');
  };

  const handleTriggerSchoolCbt = (mode: 'full-mock' | 'quick-practice') => {
    if (!activeSchool || !activeFaculty) return;
    const questionCount = mode === 'full-mock' ? 50 : 20;
    const durationMinutes = mode === 'full-mock' ? 40 : 15;
    const questions = buildSchoolSpecificCbtQuestions(
      activeSchool,
      activeFaculty.facultyCategory,
      activeFaculty.postUtmeTestSubjects,
      questionCount
    );
    const parsedJamb = Number(calcJambScore);

    onLaunchCbt({
      school: activeSchool,
      faculty: activeFaculty,
      mode,
      questionCount,
      durationMinutes,
      questions,
      jambScoreInput: Number.isFinite(parsedJamb) ? parsedJamb : undefined,
    });
  };

  const handleDiscussQuestion = (q: SchoolSpecificQuestion) => {
    if (!activeSchool) return;
    const optionLetters = q.options
      .map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`)
      .join(' | ');
    const prompt = `[${activeSchool.shortName} Post-UTME · ${q.subject} (${q.year})] ${q.question}\nOptions: ${optionLetters}\nLet's solve & discuss the correct approach!`;
    onOpenNexusSchoolRoom(activeSchool, prompt);
  };

  // ============================================================================
  // RENDER 1: SCHOOL CARDS VIEW (PHASE 1: UNILAG + UI)
  // ============================================================================
  if (!activeSchool) {
    return (
      <section
        aria-label="School-Specific Post-UTME Portals"
        className="rounded-2xl border border-slate-300 bg-white p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1D6B43] uppercase tracking-wider">
              <Landmark className="w-4 h-4" />
              <span>School-Specific Post-UTME Portals</span>
              <span className="text-slate-400">·</span>
              <span className="text-[#154C9C]">
                UNILAG, UI, UNIBEN, OAU, UNIPORT, FUPRE, UNN, UNICAL, ABU, UNILORIN, FUTA, FUTO,
                DELSU, LASU, RSU &amp; BUK
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E3A5F] leading-tight">
              Dedicated University Portals (Faculty Combinations, CBT &amp; Aggregate)
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600 max-w-3xl">
              Select an institution below for faculty subject combinations, timed CBT mocks (50Q /
              40m Full Mock &amp; 20Q / 15m Quick Practice), original school-style past questions,
              live aggregate calculator, and dedicated 1-PIN access.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schools.map((school) => {
            const pinState = schoolPinMap[school.id];
            const isUnlocked = Boolean(pinState?.isActive);
            const scope: PostUtmeSchoolScope = {
              id: school.id,
              shortName: school.shortName,
              fullName: school.fullName,
            };

            return (
              <article
                key={school.id}
                className="rounded-xl border border-slate-300 bg-[#F8FAFC] hover:bg-white transition-colors shadow-xs flex flex-col justify-between overflow-hidden"
              >
                <div className="p-4 sm:p-5 space-y-4">
                  {/* School Card Header: Logo + Name + Location + Cut-Off */}
                  <div className="flex items-start gap-3.5">
                    <SchoolCrestLogo schoolId={school.id} size="md" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-md text-white tabular-nums"
                          style={{ backgroundColor: school.accentHex }}
                        >
                          {school.shortName}
                        </span>
                        <span className="text-xs font-extrabold text-[#1D6B43] tabular-nums">
                          Cut-Off: {school.generalJambCutOff}+ UTME
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-[#1E3A5F] leading-snug">
                        {school.fullName}
                      </h3>

                      <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{school.location}</span>
                      </p>
                    </div>
                  </div>

                  {/* Faculties + Screening Format */}
                  <div className="space-y-2 border-t border-slate-200 pt-3 text-xs">
                    <div>
                      <span className="font-extrabold text-[#1E3A5F]">Faculties: </span>
                      <span className="font-semibold text-slate-700">
                        {school.facultiesSummary.join(' · ')}
                      </span>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-slate-700">
                      <span className="font-extrabold text-[#1E3A5F]">Screening Format: </span>
                      <span className="font-medium">{school.screeningFormatShort}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] font-bold">
                      <span className="text-slate-600 tabular-nums">
                        Full Mock: 50Q / 40m · Quick: 20Q / 15m · {school.questions.length} Past Qs
                      </span>
                      {isUnlocked ? (
                        <span className="text-[#1D6B43] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{school.shortName} PIN Active ({pinState.daysRemaining}d)</span>
                        </span>
                      ) : (
                        <span className="text-amber-700 flex items-center gap-1">
                          <KeyRound className="w-3.5 h-3.5 shrink-0" />
                          <span>1 PIN = Access to {school.shortName}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-4 sm:px-5 py-3 bg-[#EFF4F9] border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenSchool(school, 'faculties')}
                    className="flex-1 min-w-[170px] py-2.5 px-4 rounded-lg text-white text-xs sm:text-sm font-extrabold shadow-xs whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-95"
                    style={{ backgroundColor: school.accentHex }}
                  >
                    Enter {school.shortName} Portal
                  </button>

                  {!isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onOpenBuySchoolPin(scope)}
                      className="py-2.5 px-3.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-[#1E3A5F] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Buy {school.shortName} PIN
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenSchool(school, 'past-questions')}
                      className="py-2.5 px-3.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-[#1D6B43] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Past Q&amp;A
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // ============================================================================
  // RENDER 2: INSIDE SELECTED SCHOOL PORTAL
  // ============================================================================
  const activePinState = schoolPinMap[activeSchool.id];
  const isSchoolUnlocked = Boolean(activePinState?.isActive);
  const activeSchoolScope: PostUtmeSchoolScope = {
    id: activeSchool.id,
    shortName: activeSchool.shortName,
    fullName: activeSchool.fullName,
  };
  const schoolDocsChecked = checkedDocsBySchool[activeSchool.id] || {};
  const docsCompletedCount = activeSchool.admissionInfo.documentsNeeded.filter(
    (d) => schoolDocsChecked[d]
  ).length;

  return (
    <section
      aria-label={`${activeSchool.fullName} Post-UTME Portal`}
      className="rounded-2xl border border-slate-300 bg-white shadow-sm overflow-hidden"
    >
      {/* Top Breadcrumb + Quick Switcher */}
      <div className="px-4 sm:px-6 py-3 bg-[#F1F5F9] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveSchoolId(null)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-extrabold text-[#1E3A5F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All School Portals</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 mr-1">Switch School:</span>
          {schools.map((sch) => {
            const current = sch.id === activeSchool.id;
            return (
              <button
                key={sch.id}
                type="button"
                onClick={() => handleOpenSchool(sch, activeTab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  current
                    ? 'text-white shadow-xs'
                    : 'bg-white border border-slate-300 text-[#1E3A5F] hover:bg-slate-50'
                }`}
                style={current ? { backgroundColor: sch.accentHex } : undefined}
              >
                {sch.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* School Hero Summary */}
      <div className="p-4 sm:p-6 border-b border-slate-200 bg-gradient-to-r from-[#F8FAFC] to-white space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <SchoolCrestLogo schoolId={activeSchool.id} size="lg" />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span
                  className="px-2 py-0.5 rounded-md text-white uppercase tracking-wider"
                  style={{ backgroundColor: activeSchool.accentHex }}
                >
                  {activeSchool.shortName}
                </span>
                <span className="text-slate-600 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeSchool.location}</span>
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-[#1D6B43] tabular-nums">
                  Min UTME Cut-Off: {activeSchool.generalJambCutOff}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E3A5F] leading-tight">
                {activeSchool.fullName}
              </h2>

              <p className="text-xs font-semibold text-slate-600">
                Motto: &ldquo;{activeSchool.motto}&rdquo; · Faculties:{' '}
                {activeSchool.facultiesSummary.join(', ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={joiningNexusId === `connect:${activeSchool.id}`}
              onClick={() => onOpenNexusSchoolRoom(activeSchool)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#154C9C] hover:bg-[#0F3A7A] text-white text-xs font-extrabold shadow-xs whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <MessageSquare className="w-4 h-4 text-[#FDE68A]" />
              <span>
                {joiningNexusId === `connect:${activeSchool.id}`
                  ? 'Opening Nexus Hub...'
                  : `${activeSchool.shortName} Nexus Room`}
              </span>
            </button>

            {isSchoolUnlocked ? (
              <div className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-300 text-[#1D6B43] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {activeSchool.shortName} PIN Active ({activePinState.daysRemaining}d left)
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenActivateSchoolPin(activeSchoolScope)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-xs font-black shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Enter {activeSchool.shortName} PIN</span>
              </button>
            )}
          </div>
        </div>

        {/* Highlighted School-Specific Screening Difference */}
        <div className="rounded-xl border border-amber-300 bg-[#FFFBEB] p-3.5 text-xs text-amber-950 space-y-1">
          <div className="flex items-center gap-2 font-extrabold">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{activeSchool.shortName} Screening Format &amp; O-Level Rule</span>
          </div>
          <p className="font-semibold leading-relaxed">{activeSchool.screeningFormatHighlight}</p>
          <p className="font-bold text-amber-900">O-Level Rule: {activeSchool.oLevelSittingRule}</p>
        </div>

        {/* Sub-Tabs */}
        <nav
          aria-label={`${activeSchool.shortName} sections`}
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          {(
            [
              { id: 'faculties', label: 'Faculties & Timed CBT', icon: PlayCircle },
              { id: 'past-questions', label: `Past Questions (${activeSchool.questions.length})`, icon: BookOpen },
              { id: 'admission', label: 'Admission Info & Aggregate', icon: Calculator },
              { id: 'payment', label: `Payment (1 PIN = ${activeSchool.shortName})`, icon: CreditCard },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1E3A5F] text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-[#1E3A5F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* TAB BODY */}
      <div className="p-4 sm:p-6 space-y-5">
        {/* TAB 1: FACULTIES & TIMED CBT */}
        {activeTab === 'faculties' && activeFaculty && (
          <div className="space-y-5">
            {/* Timed CBT Launch Panel (Same CBT Engine) */}
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#022C22]">
                    {activeSchool.shortName} Timed CBT Exam Engine — {activeFaculty.facultyCategory}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-900 mt-0.5">
                    Test Subjects: {activeFaculty.postUtmeTestSubjects.join(' · ')}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#1D6B43] tabular-nums">
                  Course Pool: {activeFaculty.sampleCourses.map((c) => c.name).join(' / ')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white border border-emerald-200 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-[#1E3A5F]">Full Mock CBT</span>
                      <span className="text-xs font-black text-[#1D6B43] tabular-nums">
                        50 Questions · 40 Mins
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      Full-length timed simulation with calculator, flagged questions review, instant
                      score, and Nexus discussion.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTriggerSchoolCbt('full-mock')}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#1D6B43] hover:bg-[#165334] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Clock className="w-4 h-4 text-[#FDE68A]" />
                    <span>Start Full Mock (50Q · 40 Mins)</span>
                  </button>
                </div>

                <div className="rounded-xl bg-white border border-sky-200 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-[#1E3A5F]">Quick Practice CBT</span>
                      <span className="text-xs font-black text-[#154C9C] tabular-nums">
                        20 Questions · 15 Mins
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      Rapid speed drill focused on {activeSchool.shortName}{' '}
                      {activeFaculty.facultyCategory} screening style with full corrections.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTriggerSchoolCbt('quick-practice')}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#154C9C] hover:bg-[#0F3A7A] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <PlayCircle className="w-4 h-4 text-[#FDE68A]" />
                    <span>Start Quick Practice (20Q · 15 Mins)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Subject Combinations Filter & Cards */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                    Subject Combinations per Faculty &amp; Course
                  </h3>
                  <p className="text-xs font-medium text-slate-600">
                    Choose your target faculty to tailor CBT questions and review departmental cut-offs.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', ...activeSchool.facultiesSummary] as const).map((cat) => {
                    const active = selectedFacultyCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedFacultyCategory(cat)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#1E3A5F] text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {cat === 'ALL' ? 'All 6 Faculties' : cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {visibleFaculties.map((fac) => {
                  const isTarget = fac.id === activeFaculty.id;
                  return (
                    <div
                      key={fac.id}
                      className={`rounded-xl border p-4 space-y-3 transition-colors ${
                        isTarget
                          ? 'border-[#1D6B43] bg-emerald-50/40 ring-1 ring-[#1D6B43]/30'
                          : 'border-slate-200 bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-black uppercase tracking-wider text-[#154C9C]">
                            {fac.facultyCategory}
                          </span>
                          <h4 className="text-sm sm:text-base font-extrabold text-[#1E3A5F] leading-snug">
                            {fac.facultyTitle}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedFacultyId(fac.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
                            isTarget
                              ? 'bg-[#1D6B43] text-white'
                              : 'bg-white border border-slate-300 text-[#1E3A5F] hover:bg-slate-50'
                          }`}
                        >
                          {isTarget ? 'Selected for CBT' : 'Target Faculty'}
                        </button>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div>
                          <span className="font-extrabold text-[#1E3A5F]">JAMB UTME Subjects: </span>
                          <span className="font-semibold text-slate-700">
                            {fac.utmeSubjects.join(' · ')}
                          </span>
                        </div>
                        <div>
                          <span className="font-extrabold text-[#1D6B43]">
                            {activeSchool.shortName} Screening Subjects:{' '}
                          </span>
                          <span className="font-bold text-slate-800">
                            {fac.postUtmeTestSubjects.join(' · ')}
                          </span>
                        </div>
                        <div>
                          <span className="font-extrabold text-[#1E3A5F]">O-Level Requirement: </span>
                          <span className="text-slate-700">{fac.oLevelRequirements}</span>
                        </div>
                      </div>

                      <div className="rounded-lg bg-white border border-slate-200 divide-y divide-slate-100">
                        {fac.sampleCourses.map((course) => (
                          <div
                            key={course.name}
                            className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-bold text-[#1E293B]">{course.name}</span>
                            <span className="font-extrabold text-[#1D6B43] tabular-nums">
                              UTME {course.jambCutOff}+ · {course.meritAggregateNote}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PAST QUESTIONS + ANSWERS + EXPLANATIONS */}
        {activeTab === 'past-questions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                  {activeSchool.shortName} Original Style Past Questions + Explanations
                </h3>
                <p className="text-xs font-medium text-slate-600">
                  Original practice questions modeled after {activeSchool.fullName}&apos;s screening
                  standard. Click &ldquo;Discuss This Question&rdquo; to debate live inside EFADO
                  Nexus Hub.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pastSearch}
                  onChange={(e) => setPastSearch(e.target.value)}
                  placeholder={`Search ${activeSchool.shortName} questions...`}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#1E293B]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {availablePastSubjects.map((subj) => {
                const active = pastSubjectFilter === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setPastSubjectFilter(subj)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#154C9C] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {subj === 'ALL' ? `All Subjects (${activeSchool.questions.length})` : subj}
                  </button>
                );
              })}
            </div>

            {!isSchoolUnlocked && (
              <div className="rounded-xl border border-amber-300 bg-[#FFFBEB] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 text-amber-950">
                  <p className="font-extrabold">
                    Free Preview: {FREE_PREVIEW_QUESTION_COUNT} of {activeSchool.questions.length}{' '}
                    {activeSchool.shortName} Questions &amp; Explanations Unlocked
                  </p>
                  <p className="font-medium">
                    Activate 1 PIN for {activeSchool.shortName} (Paystack, Access Bank Manual PIN,
                    or Voucher) to unlock all {activeSchool.questions.length} questions and unlimited
                    timed CBT exams.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenActivateSchoolPin(activeSchoolScope)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-amber-400 text-amber-950 font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Enter PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBuySchoolPin(activeSchoolScope)}
                    className="px-3 py-1.5 rounded-lg bg-[#1D6B43] hover:bg-[#165334] text-white font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Buy {activeSchool.shortName} PIN
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {filteredPastQuestions.map((pq, idx) => {
                const locked = !isSchoolUnlocked && idx >= FREE_PREVIEW_QUESTION_COUNT;
                const revealed = Boolean(revealedAnswers[pq.id]);

                if (locked && idx === FREE_PREVIEW_QUESTION_COUNT) {
                  return (
                    <div
                      key="school-pq-lock-gate"
                      className="rounded-xl border border-slate-300 bg-[#F8FAFC] p-5 text-center space-y-3"
                    >
                      <Lock className="w-7 h-7 text-[#1E3A5F] mx-auto" />
                      <div className="space-y-1">
                        <h4 className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                          {filteredPastQuestions.length - FREE_PREVIEW_QUESTION_COUNT} More{' '}
                          {activeSchool.shortName} Past Questions Locked
                        </h4>
                        <p className="text-xs font-medium text-slate-600 max-w-lg mx-auto">
                          1 PIN = Full Access to {activeSchool.fullName} ({activeSchool.shortName}
                          ). Pay with Paystack, Access Bank Manual Transfer, or Scratch Card Voucher.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenBuySchoolPin(activeSchoolScope)}
                          className="px-4 py-2 rounded-lg bg-[#1D6B43] hover:bg-[#165334] text-white text-xs font-extrabold cursor-pointer"
                        >
                          Buy {activeSchool.shortName} PIN
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenActivateSchoolPin(activeSchoolScope)}
                          className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-[#1E3A5F] text-xs font-extrabold cursor-pointer"
                        >
                          Activate PIN
                        </button>
                      </div>
                    </div>
                  );
                }

                if (locked) return null;

                return (
                  <div
                    key={pq.id}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#154C9C] tabular-nums">
                        Q{idx + 1} · {pq.subject} · {pq.year} · {pq.styleTag}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDiscussQuestion(pq)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#154C9C] hover:bg-[#0F3A7A] text-white text-[11px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#FDE68A]" />
                          <span>Discuss This Question</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setRevealedAnswers((prev) => ({ ...prev, [pq.id]: !prev[pq.id] }))
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[#1E3A5F] text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {revealed ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hide Answer</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Show Answer</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-bold text-[#1E293B] leading-relaxed">
                      {pq.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pq.options.map((opt, optIdx) => {
                        const isAns = optIdx === pq.correctAnswer;
                        return (
                          <div
                            key={optIdx}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold border ${
                              revealed && isAns
                                ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-black'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}. {opt}
                          </div>
                        );
                      })}
                    </div>

                    {revealed && (
                      <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-950 space-y-1">
                        <p className="font-extrabold">
                          Correct Answer: {String.fromCharCode(65 + pq.correctAnswer)}
                        </p>
                        <p className="font-medium leading-relaxed">{pq.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredPastQuestions.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-bold text-slate-600 text-center">
                  No questions matched your search filter. Clear search or choose All Subjects.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ADMISSION INFO + INTERACTIVE AGGREGATE CALCULATOR + DOCUMENTS */}
        {activeTab === 'admission' && aggregateCalculation && (
          <div className="space-y-5">
            {/* Cut-Off & Screening Format Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F] flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#1D6B43]" />
                  <span>Cut-Off &amp; Merit Summary ({activeSchool.shortName})</span>
                </h3>
                <p className="text-xs font-medium text-slate-700 leading-relaxed">
                  {activeSchool.admissionInfo.departmentalCutOffSummary}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#154C9C]" />
                  <span>Screening Format &amp; Exam Rules</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {activeSchool.admissionInfo.screeningScheduleAndRules.map((rule) => (
                    <li key={rule} className="font-medium leading-relaxed">
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Aggregate Calculator */}
            <div className="rounded-xl border border-slate-300 bg-[#F4F8FB] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F] flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#154C9C]" />
                    <span>{activeSchool.admissionInfo.aggregate.formulaTitle}</span>
                  </h3>
                  <p className="text-xs font-bold text-[#1D6B43] mt-0.5 tabular-nums">
                    Formula: {activeSchool.admissionInfo.aggregate.formulaExpression}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[11px] font-bold text-slate-500 uppercase">
                    Your Calculated Aggregate
                  </p>
                  <p className="text-2xl font-black text-[#1E3A5F] tabular-nums">
                    {aggregateCalculation.total.toFixed(2)}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1">
                    JAMB UTME Score (0–400)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={400}
                    value={calcJambScore}
                    onChange={(e) => setCalcJambScore(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-black text-[#1E293B] tabular-nums"
                  />
                  <p className="text-[11px] font-bold text-[#1D6B43] mt-1 tabular-nums">
                    UTME Points ({activeSchool.admissionInfo.aggregate.utmeWeightPct}%):{' '}
                    {aggregateCalculation.utmeContribution.toFixed(2)} /{' '}
                    {activeSchool.admissionInfo.aggregate.utmeWeightPct}
                  </p>
                </div>

                {activeSchool.admissionInfo.aggregate.mode === 'UNILAG_50_30_20' ||
                activeSchool.admissionInfo.aggregate.mode === 'COMPOSITE_50_30_20' ? (
                  <>
                    <div>
                      <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1">
                        {activeSchool.shortName} CBT Score (0–30)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={calcUnilagCbtScore}
                        onChange={(e) => setCalcUnilagCbtScore(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-black text-[#1E293B] tabular-nums"
                      />
                      <p className="text-[11px] font-bold text-[#1D6B43] mt-1 tabular-nums">
                        Post-UTME Points (30%):{' '}
                        {aggregateCalculation.postUtmeContribution.toFixed(2)} / 30
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1">
                        5 Core O-Level Grades ({activeSchool.id === 'unilag' ? '1 Sitting' : '20-Pt Scale'})
                      </label>
                      <div className="grid grid-cols-5 gap-1">
                        {calcOLevelGrades.map((gradeVal, slotIdx) => (
                          <select
                            key={slotIdx}
                            aria-label={`O-Level Subject ${slotIdx + 1}`}
                            value={gradeVal}
                            onChange={(e) => {
                              const next = [...calcOLevelGrades];
                              next[slotIdx] = e.target.value;
                              setCalcOLevelGrades(next);
                            }}
                            className="px-1.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-[#1E293B]"
                          >
                            {OLEVEL_GRADE_POINTS.map((g) => (
                              <option key={g.grade} value={g.grade}>
                                {g.grade}
                              </option>
                            ))}
                          </select>
                        ))}
                      </div>
                      <p className="text-[11px] font-bold text-[#1D6B43] mt-1 tabular-nums">
                        O-Level Points (20%): {aggregateCalculation.oLevelContribution.toFixed(2)} /
                        20
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1">
                        {activeSchool.baseSchoolRecord.screeningType !== 'CBT'
                          ? `${activeSchool.shortName} Screening / O-Level Score (0–100%)`
                          : `${activeSchool.shortName} Post-UTME CBT Score (0–100%)`}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={calcUiCbtPercent}
                        onChange={(e) => setCalcUiCbtPercent(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-black text-[#1E293B] tabular-nums"
                      />
                      <p className="text-[11px] font-bold text-[#1D6B43] mt-1 tabular-nums">
                        {activeSchool.baseSchoolRecord.screeningType !== 'CBT'
                          ? `Screening Points (${activeSchool.admissionInfo.aggregate.postUtmeWeightPct}%): `
                          : `Post-UTME Points (${activeSchool.admissionInfo.aggregate.postUtmeWeightPct}%): `}
                        {aggregateCalculation.postUtmeContribution.toFixed(2)} /{' '}
                        {activeSchool.admissionInfo.aggregate.postUtmeWeightPct}
                      </p>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-3 flex flex-col justify-center">
                      <p className="text-xs font-extrabold text-[#1E3A5F]">O-Level Weighting</p>
                      <p className="text-xs font-medium text-slate-600 mt-0.5">
                        {activeSchool.admissionInfo.aggregate.oLevelRuleNote}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div
                className={`rounded-lg border px-3.5 py-2.5 text-xs font-bold ${
                  aggregateCalculation.meetsMinimumThreshold
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                {aggregateCalculation.thresholdNote}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                {activeSchool.admissionInfo.aggregate.steps.map((step) => (
                  <div
                    key={step}
                    className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700 font-medium"
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>

            {/* Documents Needed Checklist */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                    Documents Needed for {activeSchool.shortName} Screening &amp; Clearance
                  </h3>
                  <p className="text-xs font-medium text-slate-600">
                    Tick off documents you have already arranged before screening closes.
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#1D6B43] tabular-nums">
                  {docsCompletedCount} / {activeSchool.admissionInfo.documentsNeeded.length} Ready
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {activeSchool.admissionInfo.documentsNeeded.map((docLabel) => {
                  const checked = Boolean(schoolDocsChecked[docLabel]);
                  return (
                    <button
                      key={docLabel}
                      type="button"
                      onClick={() => toggleDocumentCheck(activeSchool.id, docLabel)}
                      className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        checked
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#1D6B43] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span>{docLabel}</span>
                    </button>
                  );
                })}
              </div>

              {docsCompletedCount === activeSchool.admissionInfo.documentsNeeded.length && (
                <p className="text-xs font-extrabold text-[#1D6B43]">
                  All listed {activeSchool.shortName} clearance documents are checked ready!
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SCHOOL-SCOPED PAYMENT & PIN ACCESS */}
        {activeTab === 'payment' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-300 bg-[#F8FAFC] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-black uppercase tracking-wider text-[#1D6B43]">
                    1 PIN = Access to {activeSchool.shortName}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#1E3A5F]">
                    Unlock {activeSchool.fullName} ({activeSchool.shortName}) Full Portal
                  </h3>
                  <p className="text-xs font-medium text-slate-600 max-w-2xl">
                    Your {activeSchool.shortName} PIN uses EFADO&apos;s existing verified payment
                    channels and binds exclusively to {activeSchool.shortName} timed CBT mocks
                    (50Q/40m &amp; 20Q/15m) plus all {activeSchool.questions.length} past questions
                    and explanations.
                  </p>
                </div>

                {isSchoolUnlocked ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-xs text-emerald-950 space-y-0.5 tabular-nums">
                    <p className="font-black text-[#1D6B43]">
                      {activeSchool.shortName} PIN Activated
                    </p>
                    <p className="font-bold">PIN: {activePinState.activation?.pin}</p>
                    <p className="font-medium">
                      Valid until {activePinState.formattedExpiry} ({activePinState.daysRemaining}{' '}
                      days left)
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs text-amber-950">
                    <p className="font-black">No Active {activeSchool.shortName} PIN Yet</p>
                    <p className="font-medium mt-0.5">
                      Purchase or enter your {activeSchool.shortName} PIN below.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1">
                  <p className="font-extrabold text-[#1E3A5F]">1. Paystack Instant PIN</p>
                  <p className="text-slate-600 font-medium">
                    Pay with card, bank transfer, or USSD and receive your {activeSchool.shortName}{' '}
                    PIN immediately.
                  </p>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1">
                  <p className="font-extrabold text-[#1E3A5F]">2. Access Bank Transfer PIN</p>
                  <p className="text-slate-600 font-medium">
                    Transfer directly to EFADO&apos;s Access Bank account and receive admin-approved
                    PIN activation.
                  </p>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1">
                  <p className="font-extrabold text-[#1E3A5F]">3. Voucher / Scratch Card</p>
                  <p className="text-slate-600 font-medium">
                    Redeem a printed or agent voucher code scoped straight to{' '}
                    {activeSchool.shortName}.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenBuySchoolPin(activeSchoolScope)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D6B43] hover:bg-[#165334] text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 text-[#FDE68A]" />
                  <span>
                    Buy {activeSchool.shortName} PIN (Paystack / Access Bank / Voucher)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenActivateSchoolPin(activeSchoolScope)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-[#1E3A5F] text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Enter / Activate {activeSchool.shortName} PIN</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
