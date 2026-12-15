import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Flag,
  Flame,
  HelpCircle,
  KeyRound,
  Landmark,
  Layers,
  ListChecks,
  Lock,
  MessageSquare,
  RotateCcw,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { UserProfile } from '../../../types';
import { HubPwaInstallButton } from '../../HubPwaInstallButton';
import { applyHubManifestMeta, detectActiveHubPwaId } from '../../../utils/hubPwaInstall';
import {
  CORE_CBT_TOPICS,
  JOB_CBT_MODES,
  JOB_CBT_SECTORS,
  buildJobCbtQuestions,
  type JobCbtModeId,
  type JobCbtQuestion,
  type JobCbtSectorId,
  type JobCbtSectorInfo,
  type JobCbtTopicCategory,
} from '../../../data/jobCbtQuestionBank';
import type { JobPinLicenseEvaluation } from '../../../utils/jobPinActivation';
import {
  canStartJobCbtSession,
  hasUsedFreeCoreCbtTrial,
  markFreeCoreCbtTrialUsed,
  readJobCbtHistory,
  saveJobCbtAttempt,
  type JobCbtAttemptRecord,
} from '../../../utils/jobCbtAccess';

export interface JobCbtHubPageProps {
  user: UserProfile;
  onClose: () => void;
  pinEval: JobPinLicenseEvaluation;
  onRefreshPinState: () => void;
  onOpenBuyPinPage: () => void;
  onOpenMyPinsPage: () => void;
  onOpenEnterPinModal: () => void;
  onOpenBuyPinModal: () => void;
  onOpenCentreDashboardModal: () => void;
  onOpenNexusDiscuss: (discussText: string, questionId?: string) => void;
}

type HubView = 'overview' | 'exam' | 'results';
type ReviewFilter = 'ALL' | 'WRONG_OR_SKIPPED' | 'CORRECT';

interface ActiveSession {
  sector: JobCbtSectorInfo;
  mode: JobCbtModeId;
  modeLabel: string;
  coreTopicFilter: JobCbtTopicCategory | 'ALL';
  questions: JobCbtQuestion[];
  durationSeconds: number;
  usedFreeTrial: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getSectorIcon(sectorId: JobCbtSectorId) {
  switch (sectorId) {
    case 'CORE':
      return Layers;
    case 'BANKING':
      return Landmark;
    case 'OIL_GAS':
      return Flame;
    case 'CIVIL_SERVICE':
      return Shield;
  }
}

export const JobCbtHubPage: React.FC<JobCbtHubPageProps> = ({
  onClose,
  pinEval,
  onRefreshPinState,
  onOpenBuyPinPage,
  onOpenMyPinsPage,
  onOpenEnterPinModal,
  onOpenBuyPinModal,
  onOpenCentreDashboardModal,
  onOpenNexusDiscuss,
}) => {
  const [view, setView] = useState<HubView>('overview');
  const [selectedSectorId, setSelectedSectorId] = useState<JobCbtSectorId>('CORE');

  useEffect(() => {
    applyHubManifestMeta('job-cbt');
    return () => {
      applyHubManifestMeta(detectActiveHubPwaId());
    };
  }, []);
  const [coreTopicFilter, setCoreTopicFilter] = useState<JobCbtTopicCategory | 'ALL'>('ALL');
  const [freeTrialUsed, setFreeTrialUsed] = useState<boolean>(() => hasUsedFreeCoreCbtTrial());
  const [history, setHistory] = useState<JobCbtAttemptRecord[]>(() => readJobCbtHistory());
  const [showPinGateModal, setShowPinGateModal] = useState<{
    sector: JobCbtSectorInfo;
    mode: JobCbtModeId;
  } | null>(null);

  // Active CBT State
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [skippedSet, setSkippedSet] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  // Results State
  const [lastRecord, setLastRecord] = useState<JobCbtAttemptRecord | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('ALL');

  const selectedSector = useMemo(
    () => JOB_CBT_SECTORS.find((s) => s.id === selectedSectorId) || JOB_CBT_SECTORS[0],
    [selectedSectorId]
  );

  // Re-sync local PIN & trial flags whenever modals return
  useEffect(() => {
    setFreeTrialUsed(hasUsedFreeCoreCbtTrial());
  }, [pinEval.isActive]);

  const finishAndGradeExam = React.useCallback(() => {
    if (!session) return;
    const total = session.questions.length;
    let correctCount = 0;

    session.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const timeUsedSeconds = Math.max(1, session.durationSeconds - timeLeft);

    const record: JobCbtAttemptRecord = {
      id: `jobcbt-${Date.now()}`,
      sector: session.sector.id,
      sectorTitle: session.sector.shortTitle,
      mode: session.mode,
      modeLabel: JOB_CBT_MODES[session.mode].label,
      score: correctCount,
      total,
      percent,
      passed: percent >= 60,
      shortlistReady: percent >= 70,
      timeUsedSeconds,
      completedAt: new Date().toISOString(),
    };

    const updatedHistory = saveJobCbtAttempt(record);
    setHistory(updatedHistory);
    setLastRecord(record);
    setShowSubmitConfirm(false);
    setReviewFilter('ALL');
    setView('results');
  }, [session, answers, timeLeft]);

  // Countdown timer
  useEffect(() => {
    if (view !== 'exam' || !session) return;
    if (timeLeft <= 0) {
      finishAndGradeExam();
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, session, timeLeft, finishAndGradeExam]);

  const handleStartTest = (sector: JobCbtSectorInfo, modeId: JobCbtModeId) => {
    onRefreshPinState();
    const access = canStartJobCbtSession(sector.id, pinEval.isActive);
    if (!access.allowed) {
      setShowPinGateModal({ sector, mode: modeId });
      return;
    }

    const modeCfg = JOB_CBT_MODES[modeId];
    const pickedQuestions = buildJobCbtQuestions(
      sector.id,
      modeCfg.questionCount,
      sector.id === 'CORE' ? coreTopicFilter : 'ALL'
    );

    if (access.usingFreeTrial) {
      markFreeCoreCbtTrialUsed();
      setFreeTrialUsed(true);
    }

    const durationSec = modeCfg.durationMinutes * 60;
    setSession({
      sector,
      mode: modeId,
      modeLabel: modeCfg.label,
      coreTopicFilter: sector.id === 'CORE' ? coreTopicFilter : 'ALL',
      questions: pickedQuestions,
      durationSeconds: durationSec,
      usedFreeTrial: access.usingFreeTrial,
    });
    setCurrentIndex(0);
    setAnswers({});
    setSkippedSet({});
    setTimeLeft(durationSec);
    setShowSubmitConfirm(false);
    setView('exam');
  };

  const handleSelectOption = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: optIdx }));
    setSkippedSet((prev) => {
      if (!prev[currentIndex]) return prev;
      const next = { ...prev };
      delete next[currentIndex];
      return next;
    });
  };

  const handleSkipAndReturn = () => {
    if (!session) return;
    setSkippedSet((prev) => ({ ...prev, [currentIndex]: true }));
    // Jump to next unanswered/skipped question, or wrap cleanly
    const total = session.questions.length;
    for (let offset = 1; offset <= total; offset += 1) {
      const candidate = (currentIndex + offset) % total;
      if (answers[candidate] === undefined) {
        setCurrentIndex(candidate);
        return;
      }
    }
    setCurrentIndex((prev) => (prev + 1 < total ? prev + 1 : 0));
  };

  const handleBuildNexusDiscussPrompt = (q: JobCbtQuestion, idx: number, userChoice?: number) => {
    const sectorName = session?.sector.shortTitle || 'Job CBT';
    const userPickedText =
      userChoice !== undefined ? `${OPTION_LETTERS[userChoice]}. ${q.options[userChoice]}` : 'Skipped / Unanswered';
    const correctText = `${OPTION_LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`;

    return [
      `[EFADO JOB CBT HUB · ${sectorName} · ${q.category}]`,
      `Q${idx + 1} (${q.sourcePattern}): ${q.question}`,
      `Options: A) ${q.options[0]} | B) ${q.options[1]} | C) ${q.options[2]} | D) ${q.options[3]}`,
      `My Choice: ${userPickedText} | Correct Answer: ${correctText}`,
      `Please walk through how to solve this faster under 1 minute per question!`,
    ].join('\n');
  };

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const skippedCount = useMemo(() => {
    if (!session) return 0;
    return session.questions.filter((_, i) => skippedSet[i] && answers[i] === undefined).length;
  }, [session, skippedSet, answers]);

  const categoryBreakdown = useMemo(() => {
    if (!session || view !== 'results') return [];
    const map = new Map<JobCbtTopicCategory, { total: number; correct: number }>();
    session.questions.forEach((q, idx) => {
      const entry = map.get(q.category) || { total: 0, correct: 0 };
      entry.total += 1;
      if (answers[idx] === q.correctIndex) entry.correct += 1;
      map.set(q.category, entry);
    });
    return Array.from(map.entries()).map(([category, stats]) => ({
      category,
      total: stats.total,
      correct: stats.correct,
      percent: Math.round((stats.correct / stats.total) * 100),
    }));
  }, [session, view, answers]);

  const filteredReviewItems = useMemo(() => {
    if (!session || view !== 'results') return [];
    return session.questions
      .map((q, idx) => ({
        q,
        idx,
        userChoice: answers[idx],
        isCorrect: answers[idx] === q.correctIndex,
      }))
      .filter((item) => {
        if (reviewFilter === 'CORRECT') return item.isCorrect;
        if (reviewFilter === 'WRONG_OR_SKIPPED') return !item.isCorrect;
        return true;
      });
  }, [session, view, answers, reviewFilter]);

  // ===========================================================================
  // VIEW 1: EXAM SIMULATOR
  // ===========================================================================
  if (view === 'exam' && session) {
    const q = session.questions[currentIndex];
    const selectedOpt = answers[currentIndex];
    const modeCfg = JOB_CBT_MODES[session.mode];
    const isLowTime = timeLeft <= 120;

    return (
      <div className="fixed inset-0 z-[65] bg-[#F3F6FA] text-slate-900 overflow-y-auto">
        {/* Top Exam Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Exit / Finish</span>
              </button>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-[#0A1D4E] truncate">
                  {session.sector.title} — {session.modeLabel}
                </p>
                <p className="text-[11px] font-medium text-slate-600 truncate">
                  {q.category} · {q.sourcePattern} · Target &lt; 1 min/question ({modeCfg.secondsPerQuestion}s pace)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-black tabular-nums whitespace-nowrap shrink-0 ${
                  isLowTime
                    ? 'bg-rose-50 border-rose-300 text-rose-800'
                    : 'bg-slate-900 border-slate-900 text-white'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatClock(timeLeft)}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="px-4 py-2 rounded-xl bg-[#065F46] hover:bg-[#054A37] text-white text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer"
              >
                Submit CBT
              </button>
            </div>
          </div>
        </header>

        {/* Exam Body */}
        <main className="max-w-5xl mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Active Question */}
          <section className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-xs sm:text-sm font-black text-[#0A1D4E] tabular-nums">
                  Question {currentIndex + 1} of {session.questions.length}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  {q.category} · {q.sourcePattern}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                {q.question}
              </h2>

              <div className="space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selectedOpt === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(optIdx)}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isChosen
                          ? 'bg-[#EFF6FF] border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20 text-[#0A1D4E]'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                          isChosen
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug pt-0.5">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Navigation Controls */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-800 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkipAndReturn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Skip &amp; Return Later</span>
                </button>

                {currentIndex < session.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((p) => p + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1D4E] hover:bg-[#142D6E] text-white text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#065F46] hover:bg-[#054A37] text-white text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Review &amp; Submit</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Right: Question Navigator (Skip & Return Grid) */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Question Navigator
                </h3>
                <span className="text-xs font-bold text-slate-600 tabular-nums">
                  {answeredCount}/{session.questions.length} Done
                </span>
              </div>

              <div className="text-[11px] font-semibold text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                <span>Blue = Current</span>
                <span>Green = Answered ({answeredCount})</span>
                <span>Amber = Skipped ({skippedCount})</span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[320px] overflow-y-auto pr-0.5">
                {session.questions.map((_, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = answers[idx] !== undefined;
                  const isSkipped = Boolean(skippedSet[idx]) && !isAnswered;

                  let cellClass =
                    'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
                  if (isCurrent) {
                    cellClass = 'bg-[#1D4ED8] text-white border-[#1D4ED8] ring-2 ring-[#1D4ED8]/30';
                  } else if (isAnswered) {
                    cellClass = 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]';
                  } else if (isSkipped) {
                    cellClass = 'bg-amber-100 text-amber-900 border-amber-400';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-lg border text-xs font-black tabular-nums transition-colors cursor-pointer ${cellClass}`}
                      title={
                        isAnswered
                          ? `Question ${idx + 1}: Answered`
                          : isSkipped
                            ? `Question ${idx + 1}: Skipped (tap to return)`
                            : `Question ${idx + 1}: Unanswered`
                      }
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </main>

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center">
            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-4">
              <h3 className="text-lg font-black text-[#0A1D4E]">Submit Your Job CBT?</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Answered <strong className="text-slate-900">{answeredCount}</strong> of{' '}
                <strong className="text-slate-900">{session.questions.length}</strong> questions
                {skippedCount > 0
                  ? ` (${skippedCount} marked skipped for return).`
                  : '.'}{' '}
                Time remaining: <strong className="tabular-nums">{formatClock(timeLeft)}</strong>.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
                >
                  Continue Answering
                </button>
                <button
                  type="button"
                  onClick={finishAndGradeExam}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#065F46] hover:bg-[#054A37] text-white text-sm font-black cursor-pointer"
                >
                  Grade &amp; View Solutions
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===========================================================================
  // VIEW 2: RESULTS & EXPLANATION REVIEW + NEXUS DISCUSSION
  // ===========================================================================
  if (view === 'results' && session && lastRecord) {
    const statusBanner = lastRecord.shortlistReady
      ? {
          title: 'Shortlist Ready (70%+ Target Met)',
          desc: 'Strong job-test performance. You cleared the upper Dragnet / corporate shortlist benchmark.',
          boxClass: 'bg-emerald-50 border-emerald-300 text-emerald-950',
          Icon: Award,
          iconColor: 'text-emerald-700',
        }
      : lastRecord.passed
        ? {
            title: 'Pass Mark Achieved (60% – 69%)',
            desc: 'You crossed the 60% minimum pass threshold. Review missed timing traps to push past 70%.',
            boxClass: 'bg-sky-50 border-sky-300 text-sky-950',
            Icon: CheckCircle2,
            iconColor: 'text-sky-700',
          }
        : {
            title: 'Below 60% Pass Mark — Keep Drilling',
            desc: 'Most employers screen out candidates below 60%–70%. Review every explanation below and discuss tricky items in Nexus Hub.',
            boxClass: 'bg-rose-50 border-rose-300 text-rose-950',
            Icon: XCircle,
            iconColor: 'text-rose-700',
          };

    const StatusIcon = statusBanner.Icon;

    return (
      <div className="fixed inset-0 z-[65] bg-[#F3F6FA] text-slate-900 overflow-y-auto pb-16">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setView('overview')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Job CBT Hub</span>
              </button>
              <span className="text-sm font-black text-[#0A1D4E]">
                Score Report &amp; Explanations
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartTest(session.sector, session.mode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#142D6E] text-white text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake {session.modeLabel}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
          {/* Score Card */}
          <section className={`rounded-2xl border p-5 sm:p-6 shadow-sm space-y-4 ${statusBanner.boxClass}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <StatusIcon className={`w-7 h-7 shrink-0 mt-0.5 ${statusBanner.iconColor}`} />
                <div>
                  <h2 className="text-lg sm:text-xl font-black">{statusBanner.title}</h2>
                  <p className="text-xs sm:text-sm font-medium mt-1 opacity-90">{statusBanner.desc}</p>
                </div>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-3xl sm:text-4xl font-black">{lastRecord.percent}%</p>
                <p className="text-xs font-bold opacity-85">
                  {lastRecord.score} / {lastRecord.total} Correct · Time {formatClock(lastRecord.timeUsedSeconds)}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-black/10 grid grid-cols-2 sm:grid-cols-5 gap-2">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="bg-white/90 rounded-xl border border-black/10 p-2.5">
                  <p className="text-[11px] font-bold text-slate-600 truncate">{item.category}</p>
                  <p className="text-sm font-black text-slate-900 tabular-nums mt-0.5">
                    {item.correct}/{item.total} ({item.percent}%)
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-[#0A1D4E]">
              Answer Key &amp; Step-by-Step Explanations
            </h3>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: `All (${session.questions.length})` },
                  {
                    id: 'WRONG_OR_SKIPPED',
                    label: `Missed (${session.questions.length - lastRecord.score})`,
                  },
                  { id: 'CORRECT', label: `Correct (${lastRecord.score})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-[#0A1D4E] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Solutions */}
          <div className="space-y-4">
            {filteredReviewItems.map(({ q, idx, userChoice, isCorrect }) => (
              <article
                key={q.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#0A1D4E] tabular-nums">
                    Q{idx + 1} · {q.category} · {q.sourcePattern}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>{userChoice === undefined ? 'Skipped' : 'Incorrect'}</span>
                      </>
                    )}
                  </span>
                </div>

                <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isAnswerKey = optIdx === q.correctIndex;
                    const isUserPick = optIdx === userChoice;

                    let optStyle = 'bg-slate-50 border-slate-200 text-slate-700';
                    if (isAnswerKey) {
                      optStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                    } else if (isUserPick && !isAnswerKey) {
                      optStyle = 'bg-rose-50 border-rose-300 text-rose-900';
                    }

                    return (
                      <div key={optIdx} className={`p-2.5 rounded-xl border text-xs sm:text-sm ${optStyle}`}>
                        <span className="font-black mr-1.5">{OPTION_LETTERS[optIdx]}.</span>
                        <span>{opt}</span>
                        {isAnswerKey && (
                          <span className="ml-2 text-[11px] font-black text-emerald-800">
                            [Correct]
                          </span>
                        )}
                        {isUserPick && !isAnswerKey && (
                          <span className="ml-2 text-[11px] font-black text-rose-700">
                            [Your Pick]
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-800">
                      <HelpCircle className="w-4 h-4 text-[#065F46]" />
                      <span>Explanation</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {q.explanation}
                    </p>
                  </div>

                  {/* Direct bridge OUT to the real existing EFADO Nexus Hub Connect */}
                  <button
                    type="button"
                    onClick={() =>
                      onOpenNexusDiscuss(
                        handleBuildNexusDiscussPrompt(q, idx, userChoice),
                        q.id
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#154C9C] hover:bg-[#0F3A7A] text-white text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#FDE68A]" />
                    <span>Discuss This Question</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 3: JOB INTERVIEW & CBT HUB OVERVIEW (CORE + 3 SECTORS ONLY)
  // ===========================================================================
  const freeCoreTrialAvailable = !pinEval.isActive && !freeTrialUsed;

  return (
    <div className="fixed inset-0 z-[65] bg-[#F3F6FA] text-slate-900 overflow-y-auto pb-20">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Education Hub</span>
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-black text-[#0A1D4E]">EFADO JOB CBT HUB</p>
              <p className="text-[11px] font-semibold text-slate-600">From Classroom To Paycheck.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <HubPwaInstallButton hubId="job-cbt" compact />
            <button
              type="button"
              onClick={onOpenMyPinsPage}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[#0A4D2E] text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>MY PINS</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenNexusDiscuss(
                  'Hello EFADO Job Prep Room! Sharing aptitude and interview prep tips for Banking, Oil & Gas, and Civil Service CBTs.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#154C9C] hover:bg-[#0F3A7A] text-white text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>Nexus Job Room</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-6">
        {/* Hero Banner */}
        <section className="rounded-2xl bg-[#0A1D4E] text-white p-5 sm:p-7 shadow-md space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-[#FDE047]" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                  EFADO JOB CBT HUB
                </h1>
                <p className="text-xs sm:text-sm font-bold text-[#FDE047]">
                  From Classroom To Paycheck.
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-slate-200">
              Dragnet · SHL · Real Employer CBT Standard
            </span>
          </div>

          <p className="text-sm text-slate-100 leading-relaxed max-w-2xl">
            Practice Real Job CBTs - Banking, Oil &amp; Gas, Civil Service, Tech + Interview Prep.
            Get Hired Faster.
          </p>

          <p className="text-xs text-slate-300 font-medium">
            Format: Multiple Choice · Timed (&lt; 1 Min / Question) · Skip &amp; Return · Pass Mark 60% – 70%
          </p>
        </section>

        {/* Payment & Trial Status Bar (Dedicated JOB Paystack / Bank Transfer / Voucher PIN System) */}
        <section
          className={`rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3 ${
            pinEval.isActive
              ? 'bg-emerald-50 border-emerald-300'
              : 'bg-white border-slate-200'
          }`}
        >
          {pinEval.isActive && pinEval.activation ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-black text-emerald-950">
                    Active PIN Unlocked: Core CBT + All 3 Phase-1 Job Sectors
                  </p>
                  <p className="text-xs font-medium text-emerald-800 mt-0.5 tabular-nums">
                    PIN {pinEval.activation.pin} · Expires {pinEval.formattedExpiry} ({pinEval.timeRemainingLabel} left)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenCentreDashboardModal}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Centre Dashboard</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-black text-[#0A1D4E]">
                    {freeCoreTrialAvailable
                      ? 'Free Trial Ready: 1 Free Core Job CBT Included'
                      : 'Free Core CBT Trial Completed — Activate PIN for Full Access'}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    EFADO Job CBT PIN (EFADO-JOB INTERVIEW-XXXX-XXXX): Paystack Instant Checkout, Access Bank Transfer Manual PIN, or Voucher / Scratch Card.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenBuyPinPage}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0A4D2E] text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Buy Job Interview &amp; CBT PIN</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenEnterPinModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-[#FDE047]" />
                  <span>Enter PIN to Activate</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenBuyPinModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>PIN Plans</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Track Selector: CORE CBT + 3 SECTORS ONLY */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-black text-[#0A1D4E]">
              Phase 1 Tracks: Core Aptitude + 3 Priority Sectors
            </h2>
            <span className="text-xs font-semibold text-slate-600">
              Select a track to choose Quick Practice (20Q) or Full Mock (50Q)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {JOB_CBT_SECTORS.map((sector) => {
              const Icon = getSectorIcon(sector.id);
              const isSelected = selectedSectorId === sector.id;
              const isUnlocked =
                pinEval.isActive || (sector.id === 'CORE' && !freeTrialUsed);

              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => setSelectedSectorId(sector.id)}
                  className={`text-left rounded-2xl border p-4 transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-white border-[#0A1D4E] ring-2 ring-[#0A1D4E]/15 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#0A1D4E] text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{sector.title}</p>
                        <p className="text-[11px] font-semibold text-slate-600">
                          {sector.id === 'CORE' && freeCoreTrialAvailable
                            ? '1 Free Trial Available'
                            : isUnlocked
                              ? 'PIN Active · Full Access'
                              : 'Requires Active PIN'}
                        </p>
                      </div>
                    </div>
                    {!isUnlocked && <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{sector.subtitle}</p>
                  <p className="text-[11px] font-semibold text-slate-500">{sector.organizations}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Track Launch Panel */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
                {selectedSector.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {selectedSector.organizations} · Pass Mark {selectedSector.passMarkRange}
              </p>
            </div>
            <span className="text-xs font-bold text-slate-700">
              50 Real Exam Questions Banked
            </span>
          </div>

          {/* Core CBT Optional Category Focus */}
          {selectedSector.id === 'CORE' && (
            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-slate-700">
                Core CBT Focus Area
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCoreTopicFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    coreTopicFilter === 'ALL'
                      ? 'bg-[#0A1D4E] text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  All 5 Core Areas (Balanced)
                </button>
                {CORE_CBT_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setCoreTopicFilter(topic)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      coreTopicFilter === topic
                        ? 'bg-[#0A1D4E] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mode Cards: Quick Practice (20Q / 15m) & Full Mock (50Q / 40m) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(['QUICK_20', 'FULL_50'] as JobCbtModeId[]).map((modeId) => {
              const cfg = JOB_CBT_MODES[modeId];
              const isFull = modeId === 'FULL_50';
              return (
                <div
                  key={modeId}
                  className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                    isFull
                      ? 'bg-[#F8FAFC] border-slate-300'
                      : 'bg-[#F0FDF4] border-emerald-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-black text-slate-900">
                        {cfg.label}
                      </span>
                      <Target
                        className={`w-4 h-4 shrink-0 ${
                          isFull ? 'text-[#0A1D4E]' : 'text-[#065F46]'
                        }`}
                      />
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
                      {cfg.questionCount} Questions · {cfg.durationMinutes} Mins · {cfg.secondsPerQuestion}s/question
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isFull
                        ? 'Full employer-length timed drill across all 5 aptitude sections with Skip & Return and full post-submit breakdown.'
                        : 'Rapid under-1-minute-per-question sprint ideal for daily warmups and timed accuracy drills.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartTest(selectedSector, modeId)}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer ${
                      isFull
                        ? 'bg-[#0A1D4E] hover:bg-[#142D6E] text-white'
                        : 'bg-[#065F46] hover:bg-[#054A37] text-white'
                    }`}
                  >
                    <span>
                      Start {cfg.label} ({cfg.questionCount}Q)
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Attempts */}
        {history.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0A1D4E]" />
              <h3 className="text-sm font-black text-[#0A1D4E]">Recent Job CBT Attempts</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {history.slice(0, 5).map((rec) => (
                <div
                  key={rec.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-bold text-slate-900">{rec.sectorTitle}</span>
                    <span className="text-slate-600">
                      {' '}· {rec.modeLabel} · {new Date(rec.completedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-black text-slate-900">
                      {rec.score}/{rec.total} ({rec.percent}%)
                    </span>
                    <span
                      className={`font-extrabold ${
                        rec.shortlistReady
                          ? 'text-emerald-700'
                          : rec.passed
                            ? 'text-sky-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {rec.shortlistReady
                        ? 'Shortlist Ready'
                        : rec.passed
                          ? 'Passed'
                          : 'Below 60%'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Payment / PIN Gate Modal */}
      {showPinGateModal && (
        <div className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0A1D4E]">
                    Activate PIN to Unlock {showPinGateModal.sector.shortTitle}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {freeTrialUsed
                      ? 'Your 1 Free Core CBT trial has been used.'
                      : 'Free trial applies to 1 Core CBT only.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPinGateModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="Close PIN Gate"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Activate an official EFADO Job Interview CBT PIN (<span className="font-mono font-bold">EFADO-JOB-XXXX-XXXX</span>), or unlock immediately with{' '}
              <strong>Paystack</strong>, <strong>Access Bank Transfer Manual PIN</strong>, or{' '}
              <strong>Voucher / Scratch Card</strong>.
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowPinGateModal(null);
                  onOpenEnterPinModal();
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-[#FDE047]" />
                <span>Enter Activation PIN</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPinGateModal(null);
                  onOpenBuyPinPage();
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0A4D2E] text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Buy Job Interview &amp; CBT PIN</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPinGateModal(null);
                  onOpenBuyPinModal();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer"
              >
                Compare Single &amp; Centre PIN Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
