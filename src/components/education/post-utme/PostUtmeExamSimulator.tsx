import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Clock,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Keyboard,
  ShieldCheck,
  Lock,
  ArrowLeft,
  BarChart3,
  Lightbulb,
  Tag,
  CornerUpLeft,
  CornerUpRight,
  KeyRound,
  ShoppingCart,
  Sparkles,
  MessageSquare,
  HelpCircle,
  Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CurrencySelector } from '../../CurrencySelector';
import { UserProfile } from '../../../types';
import { db, auth, collection, doc, setDoc, getDocs, query, where } from '../../../firebase';
import {
  buildExamQuestionsForSchoolCourse,
  type PostUtmeCourse,
  type PostUtmeSchool,
} from '../../../data/postUtmeExamData';
import {
  POST_UTME_QUESTION_BANKS,
  type PostUtmeQuestion,
} from '../../../data/postUtmeQuestionBank';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { loadPostUtmeBanksFromOfflineVault } from '../../../utils/postUtmeOfflineQuestionBank';
import {
  evaluatePostUtmePinLicense,
  evaluatePostUtmePinLicenseForSchool,
  hasUsedFreePostUtmeTest,
  markFreePostUtmeTestUsed,
  type PostUtmeSubSector,
} from '../../../utils/postUtmePinActivation';
import {
  EfadoPostUtmeCornerMenus,
  EfadoPostUtmeResultAdvertBanner,
} from './EfadoPostUtmeCbtShell';
import { PostUtmeEnterPinModal, PostUtmeBuyNewPinModal } from './PostUtmePinModals';

export interface SavedPostUtmeResult {
  id: string;
  examType: 'POST_UTME';
  schoolId: string;
  schoolShortName: string;
  schoolFullName: string;
  courseId: string;
  courseName: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  jambScoreInput?: number;
  date: string;
  usedFreeTrial?: boolean;
}

export interface PostUtmeExamSimulatorProps {
  user: UserProfile;
  selectedSchool: PostUtmeSchool;
  selectedCourse: PostUtmeCourse;
  jambScoreInput?: number;
  initialView?: 'exam' | 'results';
  onClose: () => void;
  onOpenBuyPinPage: (pkgId?: string) => void;
  onOpenMyPinsPage?: () => void;
  onOpenNexusGroup: (school: PostUtmeSchool) => void;
  onPinActivated?: () => void;
  cbtModeLabel?: string;
  durationMinutesOverride?: number;
  questionCountOverride?: number;
  customQuestionPool?: PostUtmeQuestion[];
  schoolScopedPinId?: string;
  onDiscussQuestion?: (
    question: PostUtmeQuestion,
    school: PostUtmeSchool,
    courseName: string
  ) => void;
}

const ALLOWED_CURRENCY_CODES = ['NGN', 'USD', 'GBP', 'EUR', 'GHS', 'ZAR', 'KES', 'CAD', 'AUD'];

const KeyboardShortcutsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.95, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full shadow-2xl relative text-slate-900"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <XCircle className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 bg-emerald-100 text-[#065F46] rounded-xl flex items-center justify-center">
              <Keyboard className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-black text-[#022C22]">CBT Keyboard Shortcuts</h3>
          </div>

          <div className="space-y-3">
            {[
              { keys: 'A, B, C, D', desc: 'Pick an option' },
              { keys: 'N', desc: 'Next question' },
              { keys: 'P', desc: 'Previous question' },
              { keys: 'S', desc: 'Submit CBT exam' },
            ].map((shortcut) => (
              <div
                key={shortcut.keys}
                className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200"
              >
                <span className="text-sm font-semibold text-slate-700">{shortcut.desc}</span>
                <span className="px-3 py-1 bg-emerald-100 rounded-lg text-xs font-extrabold text-[#065F46]">
                  {shortcut.keys}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full mt-6 py-3.5 bg-[#065F46] text-white rounded-xl font-bold text-sm hover:bg-[#064E3B] transition-all cursor-pointer"
          >
            Back to Exam
          </button>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export const PostUtmeExamSimulator: React.FC<PostUtmeExamSimulatorProps> = ({
  user,
  selectedSchool,
  selectedCourse,
  jambScoreInput,
  initialView = 'exam',
  onClose,
  onOpenBuyPinPage,
  onOpenMyPinsPage,
  onOpenNexusGroup,
  onPinActivated,
  cbtModeLabel,
  durationMinutesOverride,
  questionCountOverride,
  customQuestionPool,
  schoolScopedPinId,
  onDiscussQuestion,
}) => {
  const isOnline = useOnlineStatus();
  const resultStorageKey = `efado_post_utme_results_${user?.uid || 'guest'}`;

  const activeSubSector: PostUtmeSubSector =
    selectedSchool.group === 'POLYTECHNIC' ? 'POSTUTME_POLY' : 'POSTUTME_UNI';

  const evaluateActivePin = useCallback(
    () =>
      schoolScopedPinId
        ? evaluatePostUtmePinLicenseForSchool(schoolScopedPinId)
        : evaluatePostUtmePinLicense(activeSubSector),
    [schoolScopedPinId, activeSubSector]
  );

  const resolvedDurationMinutes =
    typeof durationMinutesOverride === 'number' && durationMinutesOverride > 0
      ? durationMinutesOverride
      : selectedSchool.examDurationMinutes;

  const resolvedQuestionCount =
    typeof questionCountOverride === 'number' && questionCountOverride > 0
      ? questionCountOverride
      : 20;

  const [pinEval, setPinEval] = useState(() =>
    schoolScopedPinId
      ? evaluatePostUtmePinLicenseForSchool(schoolScopedPinId)
      : evaluatePostUtmePinLicense(activeSubSector)
  );
  const [trialUsed, setTrialUsed] = useState(() => hasUsedFreePostUtmeTest());
  const [notice, setNotice] = useState<string | null>(null);

  const [view, setView] = useState<'locked' | 'exam' | 'results' | 'corrections'>(() => {
    if (initialView === 'results') return 'results';
    const currentPin = schoolScopedPinId
      ? evaluatePostUtmePinLicenseForSchool(schoolScopedPinId)
      : evaluatePostUtmePinLicense(activeSubSector);
    const used = hasUsedFreePostUtmeTest();
    return currentPin.isActive || !used ? 'exam' : 'locked';
  });

  const [questions, setQuestions] = useState<PostUtmeQuestion[]>(() => {
    if (customQuestionPool && customQuestionPool.length > 0) {
      return customQuestionPool.slice(0, resolvedQuestionCount);
    }
    return buildExamQuestionsForSchoolCourse(
      selectedSchool,
      selectedCourse,
      POST_UTME_QUESTION_BANKS,
      resolvedQuestionCount
    );
  });
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(resolvedDurationMinutes * 60);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [completedOnFreeTrial, setCompletedOnFreeTrial] = useState(false);
  const [resultSavedForRun, setResultSavedForRun] = useState(false);
  const [hasSubmittedSession, setHasSubmittedSession] = useState(false);

  const [showEnterPinModal, setShowEnterPinModal] = useState(false);
  const [showBuyPlansModal, setShowBuyPlansModal] = useState(false);

  const [savedResults, setSavedResults] = useState<SavedPostUtmeResult[]>(() => {
    try {
      const raw = localStorage.getItem(resultStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Refresh question bank from offline vault on mount (unless custom school-specific pool provided)
  useEffect(() => {
    if (customQuestionPool && customQuestionPool.length > 0) {
      setQuestions(customQuestionPool.slice(0, resolvedQuestionCount));
      return;
    }
    let active = true;
    (async () => {
      const banks = await loadPostUtmeBanksFromOfflineVault(POST_UTME_QUESTION_BANKS);
      if (!active) return;
      setQuestions(
        buildExamQuestionsForSchoolCourse(
          selectedSchool,
          selectedCourse,
          banks,
          resolvedQuestionCount
        )
      );
    })();
    return () => {
      active = false;
    };
  }, [selectedSchool, selectedCourse, customQuestionPool, resolvedQuestionCount]);

  // Sync saved Post-UTME results from Firestore when authenticated
  useEffect(() => {
    const uid = user?.uid && user.uid !== 'guest-preview' ? user.uid : auth.currentUser?.uid;
    if (!uid) return;
    let active = true;
    (async () => {
      try {
        const q = query(collection(db, 'post_utme_exam_results'), where('userId', '==', uid));
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const remote = snap.docs
          .map((d) => d.data() as SavedPostUtmeResult)
          .filter((r) => r && typeof r.scorePercent === 'number');
        if (remote.length > 0) {
          setSavedResults((prev) => {
            const map = new Map<string, SavedPostUtmeResult>();
            [...remote, ...prev].forEach((item) => {
              if (item?.id) map.set(item.id, item);
            });
            const merged = Array.from(map.values())
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 20);
            try {
              localStorage.setItem(resultStorageKey, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      } catch {
        // Offline / localStorage fallback stays intact
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid, resultStorageKey]);

  const refreshAccessState = useCallback(() => {
    const nextPin = evaluateActivePin();
    const nextTrialUsed = hasUsedFreePostUtmeTest();
    setPinEval(nextPin);
    setTrialUsed(nextTrialUsed);
    if (onPinActivated) onPinActivated();
    return nextPin;
  }, [evaluateActivePin, onPinActivated]);

  const computeScore = useCallback(() => {
    const total = questions.length;
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) correct += 1;
    });
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, total, pct };
  }, [questions, answers]);

  const submitExamRun = useCallback(() => {
    const latestPin = evaluateActivePin();
    const usedTrialHere = !latestPin.isActive;
    if (usedTrialHere) {
      markFreePostUtmeTestUsed();
      setTrialUsed(true);
      setCompletedOnFreeTrial(true);
    } else {
      setCompletedOnFreeTrial(false);
    }

    if (!resultSavedForRun && questions.length > 0) {
      const { correct, total, pct } = computeScore();
      const entry: SavedPostUtmeResult = {
        id: `putm_res_${Date.now()}`,
        examType: 'POST_UTME',
        schoolId: selectedSchool.id,
        schoolShortName: selectedSchool.shortName,
        schoolFullName: selectedSchool.fullName,
        courseId: selectedCourse.id,
        courseName: selectedCourse.name,
        scorePercent: pct,
        correctCount: correct,
        totalQuestions: total,
        jambScoreInput:
          typeof jambScoreInput === 'number' && jambScoreInput > 0 ? jambScoreInput : undefined,
        date: new Date().toISOString(),
        usedFreeTrial: usedTrialHere,
      };
      setSavedResults((prev) => {
        const updated = [entry, ...prev].slice(0, 20);
        try {
          localStorage.setItem(resultStorageKey, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      if (auth.currentUser && user?.uid !== 'guest-preview') {
        setDoc(doc(db, 'post_utme_exam_results', entry.id), {
          ...entry,
          userId: auth.currentUser.uid,
        }).catch(() => {});
      }
      setResultSavedForRun(true);
    }

    setHasSubmittedSession(true);
    setIsSubmitModalOpen(false);
    setView('results');
  }, [
    resultSavedForRun,
    questions.length,
    computeScore,
    selectedSchool,
    selectedCourse,
    jambScoreInput,
    resultStorageKey,
    user?.uid,
    evaluateActivePin,
  ]);

  // Timer Effect
  useEffect(() => {
    if (view === 'exam' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsAutoSubmitting(true);
            setTimeout(() => {
              setIsAutoSubmitting(false);
              submitExamRun();
            }, 2000);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view, timeLeft, submitExamRun]);

  // Keyboard Shortcuts in Exam Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view !== 'exam') return;
      const key = e.key.toLowerCase();
      if (['a', 'b', 'c', 'd'].includes(key)) {
        const optIdx = { a: 0, b: 1, c: 2, d: 3 }[key];
        if (optIdx !== undefined) {
          setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
        }
      } else if (key === 'n') {
        setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1));
      } else if (key === 'p') {
        setCurrentIdx((prev) => Math.max(0, prev - 1));
      } else if (key === 's') {
        setIsSubmitModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, currentIdx, questions.length]);

  const startFreshExam = () => {
    const latestPin = evaluateActivePin();
    const used = hasUsedFreePostUtmeTest();
    setPinEval(latestPin);
    setTrialUsed(used);
    if (!latestPin.isActive && used) {
      setView('locked');
      return;
    }
    setAnswers({});
    setCurrentIdx(0);
    setTimeLeft(resolvedDurationMinutes * 60);
    setResultSavedForRun(false);
    setHasSubmittedSession(false);
    setView('exam');
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderModals = () => (
    <>
      <PostUtmeEnterPinModal
        isOpen={showEnterPinModal}
        onClose={() => setShowEnterPinModal(false)}
        onActivated={() => {
          const next = refreshAccessState();
          setNotice(
            schoolScopedPinId
              ? `${selectedSchool.shortName} PIN Activated! ${selectedSchool.shortName} timed CBT & past questions unlocked.`
              : 'Post-UTME PIN Activated! Unlimited schools & timed CBT unlocked.'
          );
          if (next.isActive && view === 'locked') {
            setAnswers({});
            setCurrentIdx(0);
            setTimeLeft(resolvedDurationMinutes * 60);
            setResultSavedForRun(false);
            setHasSubmittedSession(false);
            setView('exam');
          }
        }}
        onOpenBuyPin={() => setShowBuyPlansModal(true)}
        defaultName={user?.displayName || ''}
        schoolScope={
          schoolScopedPinId
            ? {
                id: selectedSchool.id,
                shortName: selectedSchool.shortName,
                fullName: selectedSchool.fullName,
              }
            : null
        }
        subSector={activeSubSector}
      />

      <PostUtmeBuyNewPinModal
        isOpen={showBuyPlansModal}
        onClose={() => setShowBuyPlansModal(false)}
        onOpenEnterPin={() => setShowEnterPinModal(true)}
        onOpenPaystackBuyPin={() => onOpenBuyPinPage()}
        subSector={activeSubSector}
      />

      <KeyboardShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </>
  );

  // ============================================================================
  // VIEW: LOCKED (FREE TRIAL ALREADY USED, REQUIRE PIN)
  // ============================================================================
  if (view === 'locked') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
        <div className="max-w-lg mx-auto w-full space-y-5 my-auto py-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-[#022C22] text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Post-UTME</span>
            </button>
            <CurrencySelector allowedCodes={ALLOWED_CURRENCY_CODES} />
          </div>

          <div className="bg-white rounded-[2rem] border-2 border-[#065F46]/30 p-6 sm:p-8 shadow-xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-[#065F46]/10 text-[#065F46] flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black text-[#022C22]">
                {pinEval.isExpired
                  ? 'Your Post-UTME PIN Has Expired'
                  : '1 Free Post-UTME Test Completed — Unlock Full Access'}
              </h1>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                You have used your 1 FREE Post-UTME CBT test. Buy or activate an EFADO Post-UTME PIN
                to unlock unlimited timed exams across all 36 universities &amp; polytechnics
                (including {selectedSchool.shortName} — {selectedCourse.name}).
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFBEB] border border-[#F59E0B] p-4 text-left space-y-2">
              <p className="text-xs font-black text-[#92400E] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#D97706]" />
                <span>Recommended: UTME + Post-UTME Bundle (Save 25%)</span>
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Get 30 Days combined bundle for ₦1,500 instead of ₦2,000, or 12 Months Bundle for
                ₦7,500 instead of ₦10,000.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenBuyPinPage('bundle_30d')}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#022C22] text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>BUY UTME + POST-UTME BUNDLE (₦1,500)</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenBuyPinPage()}
                className="w-full py-3.5 px-4 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-[#FDE047]" />
                <span>
                  {activeSubSector === 'POSTUTME_POLY'
                    ? 'BUY POST UTME POLYTECHNIC PIN'
                    : 'BUY POST UTME UNIVERSITY PIN'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowEnterPinModal(true)}
                className="w-full py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-[#065F46]/40 text-[#064E3B] text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>ENTER PIN TO ACTIVATE</span>
              </button>

              {onOpenMyPinsPage && (
                <button
                  type="button"
                  onClick={onOpenMyPinsPage}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Check My Purchased PINs
                </button>
              )}

              <button
                type="button"
                onClick={() => setView('results')}
                className="w-full py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                View My Instant Result History
              </button>
            </div>
          </div>
        </div>
        {renderModals()}
      </div>
    );
  }

  // ============================================================================
  // VIEW: TIMED EXAM CBT
  // ============================================================================
  if (view === 'exam') {
    const activeQuestion = questions[currentIdx] || questions[0];
    const currentAnswer = answers[currentIdx];
    const totalQuestions = questions.length;
    const answeredCount = Object.keys(answers).length;
    const progressPct = totalQuestions > 0 ? Math.round(((currentIdx + 1) / totalQuestions) * 100) : 0;
    const candidateName =
      pinEval.activation?.name || user?.fullName || user?.displayName || 'Post-UTME Aspirant';

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#DCE2F2] via-[#E4E9F6] to-[#D6DDF0] text-[#0A1D4E] flex flex-col overflow-y-auto">
        <header className="w-full max-w-6xl mx-auto px-2 sm:px-6">
          <div className="bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#047857] text-white rounded-b-[1.75rem] px-4 sm:px-7 py-3.5 sm:py-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-white/90 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Exit</span>
            </button>

            <h1 className="text-base sm:text-xl font-black tracking-tight text-[#FDE68A] text-center">
              {selectedSchool.shortName} POST-UTME CBT • {cbtModeLabel || selectedCourse.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-bold text-white/95">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                <span>{candidateName}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                <span>{pinEval.isActive ? pinEval.activation?.pin : '1 FREE TRIAL TEST'}</span>
              </span>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-grow">
          <div className="lg:col-span-8">
            <div className="bg-white border border-white/80 rounded-[1.75rem] p-5 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-[#059669]">
                    {selectedSchool.fullName}
                  </span>
                  <h2 className="text-lg sm:text-2xl font-black text-[#022C22] tabular-nums">
                    Question {currentIdx + 1} of {totalQuestions}
                  </h2>
                </div>

                <div className="text-right">
                  <p className="text-xs font-extrabold text-[#022C22] leading-none">
                    Time Remaining
                  </p>
                  <div
                    className={`inline-flex items-center gap-1.5 mt-1 text-xl font-black tabular-nums ${
                      timeLeft < 180 ? 'text-rose-600' : 'text-[#065F46]'
                    }`}
                  >
                    <Clock className="w-5 h-5" />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                </div>
              </div>

              <div className="w-full h-3 rounded-full bg-emerald-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#10B981] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {activeQuestion && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-200 text-[#064E3B] text-[11px] font-black">
                      {activeQuestion.subject}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                      Past Question {activeQuestion.year}
                    </span>
                    {activeQuestion.likelyRepeated && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">
                        Likely Repeated
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg sm:text-2xl font-black text-slate-950 leading-snug pt-1">
                    {activeQuestion.question}
                  </h3>

                  <div className="grid grid-cols-1 gap-3">
                    {activeQuestion.options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      const cleanOpt = opt.replace(new RegExp(`^${letter}[.)]\\s*`, 'i'), '');
                      const isSelected = currentAnswer === idx;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))}
                          className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#ECFDF5] border-2 border-[#059669] text-[#022C22] font-bold shadow-sm'
                              : 'bg-white border border-slate-300 text-slate-800 hover:border-[#059669] hover:bg-emerald-50/30'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                              isSelected
                                ? 'bg-[#065F46] text-white'
                                : 'bg-white border border-slate-400 text-slate-600'
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="text-sm sm:text-base font-semibold leading-snug">
                            {letter}. {cleanOpt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                  disabled={currentIdx === 0}
                  className="flex-1 min-w-[110px] min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-emerald-50 disabled:opacity-45 border border-[#065F46]/70 text-[#064E3B] text-sm font-extrabold transition-all cursor-pointer"
                >
                  <CornerUpLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentIdx((p) => Math.min(totalQuestions - 1, p + 1))}
                  disabled={currentIdx >= totalQuestions - 1}
                  className="flex-1 min-w-[110px] min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-45 text-white text-sm font-extrabold shadow-sm transition-all cursor-pointer"
                >
                  <CornerUpRight className="w-4 h-4" />
                  <span>Next</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(true)}
                  className="flex-[1.2] min-w-[140px] min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#022C22] hover:bg-[#064E3B] text-white text-sm font-extrabold shadow-md transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Exam</span>
                </button>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-white/80 rounded-[1.75rem] p-5 sm:p-6 shadow-xl space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] border border-emerald-200 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[#064E3B]">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <h4 className="text-sm font-black">{selectedSchool.shortName} Cut-Off Info</h4>
                </div>
                <p className="text-xs font-bold text-[#022C22]">
                  {selectedCourse.name}: Min UTME {selectedCourse.jambCutOff} •{' '}
                  {selectedCourse.departmentalAggregateNote}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>
                    Question Palette ({answeredCount}/{totalQuestions} answered)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowShortcuts(true)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    aria-label="Keyboard shortcuts"
                  >
                    <Keyboard className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {questions.map((_, qIdx) => {
                    const isAns = answers[qIdx] !== undefined;
                    const isActive = currentIdx === qIdx;
                    return (
                      <button
                        key={qIdx}
                        type="button"
                        onClick={() => setCurrentIdx(qIdx)}
                        className={`h-9 rounded-lg text-xs font-black transition-all cursor-pointer ${
                          isActive
                            ? 'ring-2 ring-[#065F46] bg-[#065F46] text-white'
                            : isAns
                            ? 'bg-emerald-100 text-[#064E3B] border border-emerald-300'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {qIdx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenNexusGroup(selectedSchool)}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#064E3B] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{selectedSchool.nexusGroupName} Chat</span>
              </button>
            </div>
          </aside>
        </main>

        <AnimatePresence>
          {isAutoSubmitting && (
            <motion.div
              key="auto-submit-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md"
            >
              <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl">
                <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
                <h2 className="text-2xl font-black text-[#022C22]">Time Is Up</h2>
                <p className="text-sm font-medium text-slate-600">
                  Calculating your {selectedSchool.shortName} Instant Result...
                </p>
              </div>
            </motion.div>
          )}

          {isSubmitModalOpen && (
            <motion.div
              key="confirm-submit-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl"
              >
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-200">
                  <AlertCircle className="w-8 h-8 text-[#065F46]" />
                </div>
                <h2 className="text-2xl font-black text-[#022C22] mb-2">
                  Submit {selectedSchool.shortName} Post-UTME?
                </h2>
                <p className="text-slate-600 text-sm mb-7 leading-relaxed">
                  You answered {answeredCount} of {totalQuestions} questions. Ready for your Instant
                  Result?
                </p>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-sm transition-all cursor-pointer"
                  >
                    Keep Going
                  </button>
                  <button
                    type="button"
                    onClick={submitExamRun}
                    className="flex-1 py-3.5 bg-[#065F46] hover:bg-[#064E3B] text-white rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer"
                  >
                    Submit Now
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {renderModals()}
      </div>
    );
  }

  // ============================================================================
  // VIEW: INSTANT RESULT OR RESULT HISTORY
  // ============================================================================
  if (view === 'results') {
    if (!hasSubmittedSession) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
          <div className="max-w-lg mx-auto w-full pb-12 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-[#022C22] text-sm font-bold shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <CurrencySelector allowedCodes={ALLOWED_CURRENCY_CODES} />
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-3xl font-black text-[#022C22]">My Post-UTME Results</h1>
              <p className="text-sm font-medium text-slate-600">
                Saved CBT Practice Scores &amp; Screening Readiness
              </p>
            </div>

            {savedResults.length === 0 ? (
              <div className="bg-white border border-emerald-200 rounded-3xl p-8 text-center shadow-md space-y-5">
                <div className="w-16 h-16 bg-emerald-100 text-[#065F46] rounded-2xl flex items-center justify-center mx-auto">
                  <BarChart3 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[#022C22]">No Post-UTME Result Yet</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Write your 1 FREE timed Post-UTME test or activate a PIN to track your scores.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startFreshExam}
                  className="w-full py-3.5 bg-[#065F46] hover:bg-[#064E3B] text-white rounded-2xl font-black text-base shadow-sm cursor-pointer"
                >
                  Start {selectedSchool.shortName} CBT Exam
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {savedResults.map((res) => (
                  <div
                    key={res.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-black text-[#022C22] truncate">
                        {res.schoolShortName} • {res.courseName}
                      </p>
                      <p className="text-xs font-semibold text-slate-500">
                        {res.correctCount}/{res.totalQuestions} correct •{' '}
                        {new Date(res.date).toLocaleDateString('en-NG')}
                      </p>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-[#064E3B] text-lg font-black tabular-nums shrink-0">
                      {res.scorePercent}%
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={startFreshExam}
              className="w-full py-3.5 rounded-2xl bg-[#065F46] hover:bg-[#064E3B] text-white font-black text-base shadow cursor-pointer"
            >
              Write New Post-UTME CBT ({selectedSchool.shortName})
            </button>

            <EfadoPostUtmeResultAdvertBanner isOnline={isOnline} onOpenEfadoHubs={onClose} />
          </div>
          {renderModals()}
        </div>
      );
    }

    const { correct, total, pct } = computeScore();
    const hasValidJamb = typeof jambScoreInput === 'number' && jambScoreInput >= 100 && jambScoreInput <= 400;
    const estAggregate = hasValidJamb
      ? Math.round(((jambScoreInput! / 400) * 50 + pct * 0.5) * 10) / 10
      : null;

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
        <div className="max-w-lg mx-auto w-full pb-12 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-[#022C22] text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Post-UTME</span>
            </button>
            <CurrencySelector allowedCodes={ALLOWED_CURRENCY_CODES} />
          </div>

          <EfadoPostUtmeCornerMenus isOnline={isOnline} onNotice={(m) => setNotice(m)} compact />

          {notice && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-bold">
              {notice}
            </div>
          )}

          <div className="bg-white rounded-[2rem] border border-emerald-200 p-5 sm:p-6 shadow-lg space-y-5">
            <div className="text-center space-y-1">
              <span className="text-xs font-black uppercase tracking-wider text-[#059669]">
                {selectedSchool.shortName} • {selectedCourse.name}
              </span>
              <h1 className="text-3xl font-black text-[#022C22]">Instant CBT Result</h1>
            </div>

            <div className="w-44 h-44 mx-auto rounded-full bg-gradient-to-br from-[#34D399] via-[#10B981] to-[#047857] p-1.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-gradient-to-b from-[#6EE7B7] to-[#10B981] flex flex-col items-center justify-center text-center">
                <span className="text-xs font-extrabold text-[#022C22]">Post-UTME Score</span>
                <span className="text-5xl font-black text-[#022C22] leading-none my-1 tabular-nums">
                  {pct}%
                </span>
                <span className="text-sm font-extrabold text-[#022C22]">
                  {correct} / {total} Correct
                </span>
              </div>
            </div>

            {estAggregate !== null && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
                <p className="text-xs font-black text-[#064E3B] uppercase tracking-wider">
                  Combined Screening Estimate (UTME {jambScoreInput} + Post-UTME {pct}%)
                </p>
                <p className="text-xl font-black text-[#022C22] tabular-nums">
                  Aggregate: {estAggregate}% • Departmental Cut-Off Benchmark:{' '}
                  {selectedCourse.jambCutOff} UTME
                </p>
                <p className="text-xs font-semibold text-slate-600">
                  {selectedCourse.departmentalAggregateNote}
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-[#FFF3CD] border border-[#FDE293] px-4 py-3.5 flex items-center gap-3">
              <Lightbulb className="w-6 h-6 text-[#D97706] shrink-0" />
              <p className="text-xs sm:text-sm font-extrabold text-[#78350F] leading-snug">
                {pct >= 75
                  ? `Strong ${selectedSchool.shortName} merit performance! Keep practising past questions.`
                  : pct >= 55
                  ? 'Good start! Review the 2020-2025 solutions below to push into 75%+ distinction.'
                  : 'Review every explanation below and drill the 2020-2025 past questions to boost speed.'}
              </p>
            </div>

            {/* AFTER 1 FREE TRIAL TEST: ASK STUDENT TO PAY FOR FULL */}
            {!pinEval.isActive && (completedOnFreeTrial || trialUsed) && (
              <div className="rounded-2xl border-2 border-[#F59E0B] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] p-4 sm:p-5 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[#78350F]">
                      Your 1 FREE Post-UTME Test Is Complete — Pay to Unlock Full Practice!
                    </h3>
                    <p className="text-xs font-semibold text-amber-900 mt-0.5">
                      Unlock unlimited CBT tests across all 36 schools, full 2020-2025 past
                      questions &amp; UTME + Post-UTME Bundle savings.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenBuyPinPage('bundle_30d')}
                    className="py-3 px-3 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-[#FDE047] text-xs font-black flex items-center justify-center gap-1.5 shadow cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>GET BUNDLE (₦1,500)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBuyPinPage()}
                    className="py-3 px-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#022C22] text-xs font-black flex items-center justify-center gap-1.5 shadow cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>BUY FULL PIN (₦500+)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="w-full py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-400 text-[#064E3B] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Already have a PIN? Enter PIN Now</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenNexusGroup(selectedSchool)}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#065F46] to-[#047857] hover:from-[#064E3B] hover:to-[#065F46] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#FDE68A]" />
              <span>Get Admission Alert Inside EFADO Nexus Connect</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCurrentIdx(0);
                  setView('corrections');
                }}
                className="py-3 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-black cursor-pointer"
              >
                Review Answers ({questions.length})
              </button>
              <button
                type="button"
                onClick={startFreshExam}
                className="py-3 px-3 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs sm:text-sm font-black cursor-pointer"
              >
                {pinEval.isActive ? 'Retake Timed CBT' : 'Unlock More Tests'}
              </button>
            </div>
          </div>

          <EfadoPostUtmeResultAdvertBanner isOnline={isOnline} onOpenEfadoHubs={onClose} />
        </div>
        {renderModals()}
      </div>
    );
  }

  // ============================================================================
  // VIEW: ANSWER CORRECTIONS & EXPLANATIONS
  // ============================================================================
  const q = questions[currentIdx] || questions[0];
  const userChoice = answers[currentIdx];
  const isRight = q && userChoice === q.correctAnswer;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col overflow-y-auto">
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('results')}
              className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#022C22]">
                {selectedSchool.shortName} Answers &amp; Explanations
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Question {currentIdx + 1} of {questions.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black cursor-pointer"
          >
            Back to Post-UTME
          </button>
        </div>
      </div>

      {q && (
        <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span
              className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
                isRight
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {isRight ? 'Correct Answer' : 'Incorrect / Unanswered'}
            </span>
            <span className="text-xs font-bold text-slate-500">
              {q.subject} • {q.year}
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
            <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] leading-relaxed">
              {q.question}
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              {q.options.map((opt, idx) => {
                const isSelected = userChoice === idx;
                const isCorrectOpt = q.correctAnswer === idx;
                return (
                  <div
                    key={idx}
                    className={`p-3.5 sm:p-4 rounded-2xl border-2 flex items-center justify-between ${
                      isCorrectOpt
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : isSelected && !isRight
                        ? 'bg-rose-50 border-rose-400 text-rose-950'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                          isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : isSelected && !isRight
                            ? 'bg-rose-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm sm:text-base font-medium">{opt}</span>
                    </div>
                    {isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                    {isSelected && !isRight && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#065F46]" />
                  <h4 className="text-sm font-black text-[#022C22]">Verified Solution</h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onDiscussQuestion) {
                      onDiscussQuestion(q, selectedSchool, selectedCourse.name);
                    } else {
                      onOpenNexusGroup(selectedSchool);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#154C9C] hover:bg-[#0F3A7A] text-white text-xs font-black cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#FDE68A]" />
                  <span>Discuss This Question</span>
                </button>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{q.explanation}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
              disabled={currentIdx === 0}
              className="px-5 py-3 bg-white hover:bg-slate-100 disabled:opacity-45 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setCurrentIdx((p) => Math.min(questions.length - 1, p + 1))}
              disabled={currentIdx >= questions.length - 1}
              className="px-7 py-3 bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-45 rounded-xl text-sm font-bold text-white shadow-sm cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
      {renderModals()}
    </div>
  );
};
