import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Clock,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Keyboard,
  Zap,
  Infinity as InfinityIcon,
  ShieldCheck,
  Lock,
  ArrowLeft,
  BarChart3,
  Check,
  Lightbulb,
  ClipboardList,
  Tag,
  CornerUpLeft,
  CornerUpRight,
  KeyRound,
  AlertTriangle,
  HelpCircle,
  Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CurrencySelector } from '../../CurrencySelector';
import { UserProfile } from '../../../types';
import { db, auth, collection, doc, setDoc, getDocs, query, where } from '../../../firebase';
import {
  WAEC_SUBJECTS,
  WAEC_LIKELY_REPEATED_TAG,
  getWaecGrade,
  type WaecSubject,
  type WaecSubjectCategory,
} from '../../../data/waecExamData';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import {
  loadWaecSubjectsFromOfflineVault,
  syncAllWaecQuestionsToDevice,
} from '../../../utils/waecOfflineQuestionBank';
import {
  EfadoWaecCornerMenus,
  EfadoWaecResultAdvertBanner,
} from './EfadoWaecCbtShell';
import { WaecEnterPinModal, WaecBuyNewPinModal } from './WaecPinModals';
import {
  WAEC_DEMO_FREE_QUESTION_LIMIT,
  evaluateWaecPinLicense,
  getWaecDemoRemainingCount,
  incrementWaecDemoUsedCount,
} from '../../../utils/waecPinActivation';

interface UserAnswers {
  [subjectId: string]: {
    [questionIndex: number]: number;
  };
}

interface SavedWaecExamResult {
  id: string;
  examType: 'WAEC';
  mode: Mode;
  totalScore: number;
  averagePercentage: number;
  waecGrade: string;
  correctCount: number;
  totalQuestions: number;
  date: string;
  subjectScores: {
    [name: string]: {
      correct: number;
      total: number;
      score: number;
      grade: string;
    };
  };
}

type Mode = 'practice' | 'master' | 'likely_repeated';

const ALLOWED_WAEC_CURRENCY_CODES = ['NGN', 'USD', 'GBP', 'EUR', 'GHS', 'ZAR', 'KES', 'CAD', 'AUD'];

const WAEC_CATEGORIES: Array<'All' | WaecSubjectCategory> = [
  'All',
  'Core',
  'Science',
  'Commercial',
  'Arts',
  'Vocational & Tech',
];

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
            <h3 className="text-xl font-black text-[#022C22]">Keyboard Shortcuts</h3>
          </div>

          <div className="space-y-3">
            {[
              { keys: 'A, B, C, D', desc: 'Pick an answer' },
              { keys: 'N', desc: 'Next question' },
              { keys: 'P', desc: 'Previous question' },
              { keys: 'S', desc: 'Submit exam' },
              { keys: '1, 2, 3, 4', desc: 'Switch subject' },
            ].map((shortcut, i) => (
              <div
                key={i}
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

export const WaecExamSimulator: React.FC<{
  onClose: () => void;
  initialView?: 'mode' | 'results';
  user?: UserProfile;
  onOpenBuyPin?: () => void;
}> = ({ onClose, initialView = 'mode', user, onOpenBuyPin }) => {
  const isOnline = useOnlineStatus();
  const [subjectsPool, setSubjectsPool] = useState<WaecSubject[]>(WAEC_SUBJECTS);

  useEffect(() => {
    let active = true;
    (async () => {
      const cached = await loadWaecSubjectsFromOfflineVault(WAEC_SUBJECTS);
      if (active) {
        setSubjectsPool(cached);
      }
      void syncAllWaecQuestionsToDevice(WAEC_SUBJECTS);
    })();
    return () => {
      active = false;
    };
  }, []);

  const totalWaecBankCount = subjectsPool.reduce((sum, s) => sum + (s.questions?.length || 0), 0);
  const resultStorageKey = `efado_waec_results_${user?.uid || 'guest'}`;

  const [view, setView] = useState<
    'mode' | 'subjects' | 'instructions' | 'exam' | 'results' | 'corrections'
  >(initialView);
  const [savedResults, setSavedResults] = useState<SavedWaecExamResult[]>(() => {
    try {
      const raw = localStorage.getItem(`efado_waec_results_${user?.uid || 'guest'}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [resultSavedForCurrentRun, setResultSavedForCurrentRun] = useState(false);

  // Sync saved WAEC exam results from Firestore when signed in
  useEffect(() => {
    const uid = user?.uid || auth.currentUser?.uid;
    if (!uid) return;
    let active = true;
    (async () => {
      try {
        const q = query(collection(db, 'waec_exam_results'), where('userId', '==', uid));
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const remote = snap.docs
          .map((d) => d.data() as SavedWaecExamResult)
          .filter((item) => item && typeof item.totalScore === 'number');
        if (remote.length > 0) {
          setSavedResults((prev) => {
            const mergedMap = new Map<string, SavedWaecExamResult>();
            [...remote, ...prev].forEach((item) => {
              if (item?.id) mergedMap.set(item.id, item);
            });
            const merged = Array.from(mergedMap.values())
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 15);
            try {
              localStorage.setItem(resultStorageKey, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      } catch {
        // Offline / guest uses localStorage cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid, resultStorageKey]);

  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('practice');
  const [categoryFilter, setCategoryFilter] = useState<'All' | WaecSubjectCategory>('All');
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastAnswerStatus, setLastAnswerStatus] = useState<{
    isCorrect: boolean;
    explanation: string;
    speedTactic?: string;
  } | null>(null);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>(['english']); // English is compulsory
  const [currentExamSubjects, setCurrentExamSubjects] = useState<WaecSubject[]>([]);
  const [currentSubjectIndex, setCurrentSubjectIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [timeLeft, setTimeLeft] = useState(7200);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);

  const [pinEval, setPinEval] = useState(() => evaluateWaecPinLicense());
  const [demoRemaining, setDemoRemaining] = useState(() => getWaecDemoRemainingCount());
  const [showEnterPinModal, setShowEnterPinModal] = useState(false);
  const [showBuyPinModal, setShowBuyPinModal] = useState(false);
  const [showPinGateModal, setShowPinGateModal] = useState(false);

  const refreshPinState = useCallback(() => {
    setPinEval(evaluateWaecPinLicense());
    setDemoRemaining(getWaecDemoRemainingCount());
  }, []);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const renderSimulatorHeader = (currentView: string) => {
    const handleGoBack = () => {
      if (currentView === 'mode') {
        onClose();
      } else if (currentView === 'subjects') {
        setView('mode');
      } else if (currentView === 'instructions') {
        setView('subjects');
      } else if (currentView === 'exam') {
        setIsSubmitModalOpen(true);
      } else if (currentView === 'results') {
        if (currentExamSubjects.length > 0) {
          setView('mode');
        } else {
          onClose();
        }
      } else if (currentView === 'corrections') {
        setView('results');
      }
    };

    return (
      <div className="w-full bg-white/95 backdrop-blur-md border border-emerald-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 mb-5 rounded-2xl shadow-sm z-40 relative">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleGoBack}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-emerald-50 text-[#064E3B] hover:bg-emerald-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#065F46]" />
            <span>Back</span>
          </button>

          <span className="text-xs sm:text-sm font-extrabold text-[#022C22]">
            {currentView === 'mode' && 'Choose WAEC Mode'}
            {currentView === 'subjects' && 'Pick 4 WAEC Subjects'}
            {currentView === 'instructions' && 'Start WAEC Exam'}
            {currentView === 'exam' && 'WAEC (WASSCE) CBT Exam'}
            {currentView === 'results' && 'My WAEC Result'}
            {currentView === 'corrections' && 'WAEC Exam Answers'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <CurrencySelector allowedCodes={ALLOWED_WAEC_CURRENCY_CODES} />
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold border border-rose-200 transition-all cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>
    );
  };

  const handleStartExam = () => {
    const latestPin = evaluateWaecPinLicense();
    const latestDemoRemaining = getWaecDemoRemainingCount();
    setPinEval(latestPin);
    setDemoRemaining(latestDemoRemaining);

    if (!latestPin.isActive) {
      if (mode !== 'practice') {
        setShowPinGateModal(true);
        return;
      }
      if (mode === 'practice' && latestDemoRemaining <= 0) {
        setShowPinGateModal(true);
        return;
      }
    }

    const pickedSubjects = subjectsPool.filter((s) => selectedSubjectIds.includes(s.id));
    const demoCapTotal = !latestPin.isActive && mode === 'practice' ? latestDemoRemaining : null;

    const subjects = pickedSubjects
      .map((s, idx) => {
        let targetCount =
          mode === 'practice'
            ? 5
            : mode === 'likely_repeated'
            ? 10
            : s.id === 'english'
            ? 60
            : 40;

        if (demoCapTotal !== null) {
          const baseShare = Math.floor(demoCapTotal / pickedSubjects.length);
          const extra = idx < demoCapTotal % pickedSubjects.length ? 1 : 0;
          targetCount = baseShare + extra;
        }

        let pool = [...s.questions];
        if (mode === 'likely_repeated') {
          const tagged = pool.filter((q) => q.likelyRepeated).sort(() => Math.random() - 0.5);
          const others = pool.filter((q) => !q.likelyRepeated).sort(() => Math.random() - 0.5);
          pool = [...tagged, ...others];
        } else {
          pool = pool.sort(() => Math.random() - 0.5);
        }

        const selectedQuestions = pool.slice(0, Math.min(targetCount, pool.length));

        return {
          ...s,
          questions: selectedQuestions,
        };
      })
      .filter((s) => s.questions.length > 0);

    if (subjects.length === 0) {
      setShowPinGateModal(true);
      return;
    }

    setCurrentExamSubjects(subjects);
    setCurrentSubjectIndex(0);
    setCurrentQuestionIndex(0);
    setResultSavedForCurrentRun(false);
    setView('exam');
    setTimeLeft(mode === 'practice' ? 0 : mode === 'likely_repeated' ? 1800 : 7200);
    setIsAutoSubmitting(false);
    setShowFeedback(false);
    setLastAnswerStatus(null);

    const initialAnswers: UserAnswers = {};
    subjects.forEach((s) => {
      initialAnswers[s.id] = {};
    });
    setUserAnswers(initialAnswers);
  };

  const handleModeSelect = (m: Mode) => {
    setAuthNotice(null);
    const latestPin = evaluateWaecPinLicense();
    const latestDemo = getWaecDemoRemainingCount();
    setPinEval(latestPin);
    setDemoRemaining(latestDemo);
    setMode(m);

    if (latestPin.isActive) {
      setView('subjects');
      return;
    }

    if (m === 'practice') {
      if (latestDemo <= 0) {
        setAuthNotice(
          `To unlock all ${totalWaecBankCount.toLocaleString()} WAEC Questions, Enter WAEC PIN.`
        );
        setShowPinGateModal(true);
        return;
      }
      setView('subjects');
      return;
    }

    if (!isOnline) {
      setAuthNotice('Connect to internet to Activate WAEC PIN');
      setShowPinGateModal(true);
      return;
    }

    setAuthNotice(
      `To unlock all ${totalWaecBankCount.toLocaleString()} WAEC Questions, Enter WAEC PIN.`
    );
    setShowPinGateModal(true);
  };

  const toggleSubject = (sid: string) => {
    if (sid === 'english') return;
    if (selectedSubjectIds.includes(sid)) {
      setSelectedSubjectIds((prev) => prev.filter((id) => id !== sid));
    } else if (selectedSubjectIds.length < 4) {
      setSelectedSubjectIds((prev) => [...prev, sid]);
    }
  };

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (showFeedback) return;
      const activeSubject = currentExamSubjects[currentSubjectIndex];
      if (!activeSubject) return;
      const activeQuestion = activeSubject.questions[currentQuestionIndex];
      if (!activeQuestion) return;
      const activeSubjectId = activeSubject.id;
      const alreadyAnswered = userAnswers[activeSubjectId]?.[currentQuestionIndex] !== undefined;

      setUserAnswers((prev) => ({
        ...prev,
        [activeSubjectId]: {
          ...prev[activeSubjectId],
          [currentQuestionIndex]: optionIdx,
        },
      }));

      if (!pinEval.isActive && !alreadyAnswered) {
        const nextUsed = incrementWaecDemoUsedCount(1);
        setDemoRemaining(Math.max(0, WAEC_DEMO_FREE_QUESTION_LIMIT - nextUsed));
      }

      if (mode === 'practice') {
        setLastAnswerStatus({
          isCorrect: optionIdx === activeQuestion.correctAnswer,
          explanation:
            activeQuestion.explanation || 'Detailed WASSCE explanation not available for this item.',
          speedTactic: activeQuestion.speedTactic,
        });
        setShowFeedback(true);
      }
    },
    [showFeedback, currentExamSubjects, currentSubjectIndex, currentQuestionIndex, userAnswers, pinEval.isActive, mode]
  );

  const nextQuestion = useCallback(() => {
    const activeSubject = currentExamSubjects[currentSubjectIndex];
    if (!activeSubject) return;
    if (currentQuestionIndex < activeSubject.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else if (currentSubjectIndex < currentExamSubjects.length - 1) {
      setCurrentSubjectIndex((prev) => prev + 1);
      setCurrentQuestionIndex(0);
    }
  }, [currentExamSubjects, currentSubjectIndex, currentQuestionIndex]);

  const prevQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    } else if (currentSubjectIndex > 0) {
      setCurrentSubjectIndex((prev) => prev - 1);
      const prevSubject = currentExamSubjects[currentSubjectIndex - 1];
      setCurrentQuestionIndex(prevSubject.questions.length - 1);
    }
  }, [currentExamSubjects, currentSubjectIndex, currentQuestionIndex]);

  useEffect(() => {
    if (view === 'exam' && mode !== 'practice' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsAutoSubmitting(true);
            setTimeout(() => {
              setView('results');
              setIsAutoSubmitting(false);
            }, 2500);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view, mode, timeLeft]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (showFeedback && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        setShowFeedback(false);
        nextQuestion();
        return;
      }

      if (view !== 'exam' || showFeedback) return;
      if (['a', 'b', 'c', 'd'].includes(key)) {
        const optionMap: { [key: string]: number } = { a: 0, b: 1, c: 2, d: 3 };
        handleAnswer(optionMap[key]);
      } else if (key === 'n') {
        nextQuestion();
      } else if (key === 'p') {
        prevQuestion();
      } else if (key === 's') {
        setIsSubmitModalOpen(true);
      } else if (['1', '2', '3', '4'].includes(key)) {
        const idx = parseInt(key, 10) - 1;
        if (idx < currentExamSubjects.length) {
          setCurrentSubjectIndex(idx);
          setCurrentQuestionIndex(0);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, showFeedback, handleAnswer, nextQuestion, prevQuestion, currentExamSubjects.length]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h.toString().padStart(2, '0') + ':' : ''}${m
      .toString()
      .padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const calculateScore = useCallback(() => {
    let correctCount = 0;
    let totalQuestions = 0;
    const subjectScores: {
      [name: string]: { correct: number; total: number; score: number; grade: string };
    } = {};

    currentExamSubjects.forEach((subject) => {
      const answers = userAnswers[subject.id] || {};
      let subCorrect = 0;
      const subTotal = subject.questions.length;

      subject.questions.forEach((q, idx) => {
        totalQuestions++;
        if (answers[idx] === q.correctAnswer) {
          correctCount++;
          subCorrect++;
        }
      });

      const subPercentage = subTotal > 0 ? Math.round((subCorrect / subTotal) * 100) : 0;
      const gradeMeta = getWaecGrade(subPercentage);
      subjectScores[subject.name] = {
        correct: subCorrect,
        total: subTotal,
        score: subPercentage,
        grade: gradeMeta.grade,
      };
    });

    const totalScore = Object.values(subjectScores).reduce((acc, curr) => acc + curr.score, 0);
    const averagePercentage =
      currentExamSubjects.length > 0
        ? Math.round(totalScore / currentExamSubjects.length)
        : 0;
    const overallGrade = getWaecGrade(averagePercentage);
    return {
      totalScore,
      averagePercentage,
      overallGrade,
      correctCount,
      totalQuestions,
      subjectScores,
    };
  }, [currentExamSubjects, userAnswers]);

  const saveCurrentExamResult = useCallback(() => {
    if (resultSavedForCurrentRun || currentExamSubjects.length === 0) return;
    const computed = calculateScore();
    const entry: SavedWaecExamResult = {
      id: `waec_res_${Date.now()}`,
      examType: 'WAEC',
      mode,
      totalScore: computed.totalScore,
      averagePercentage: computed.averagePercentage,
      waecGrade: computed.overallGrade.grade,
      correctCount: computed.correctCount,
      totalQuestions: computed.totalQuestions,
      date: new Date().toISOString(),
      subjectScores: computed.subjectScores,
    };
    setSavedResults((prev) => {
      const updated = [entry, ...prev].slice(0, 15);
      try {
        localStorage.setItem(resultStorageKey, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    if (auth.currentUser) {
      setDoc(doc(db, 'waec_exam_results', entry.id), {
        ...entry,
        userId: auth.currentUser.uid,
      }).catch(() => {});
    }
    setResultSavedForCurrentRun(true);
  }, [resultSavedForCurrentRun, currentExamSubjects.length, calculateScore, mode, resultStorageKey]);

  useEffect(() => {
    if (view === 'results' && currentExamSubjects.length > 0 && !resultSavedForCurrentRun) {
      saveCurrentExamResult();
    }
  }, [view, currentExamSubjects.length, resultSavedForCurrentRun, saveCurrentExamResult]);

  if (view === 'mode') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] flex flex-col overflow-y-auto"
      >
        <header className="relative z-10 w-full max-w-2xl mx-auto px-4 pt-4 pb-2 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/95 border border-emerald-200 text-[#022C22] hover:bg-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2">
              {!isOnline && (
                <span className="px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#78350F] text-xs font-black">
                  You are OFFLINE - WAEC Practice Mode
                </span>
              )}
              <CurrencySelector allowedCodes={ALLOWED_WAEC_CURRENCY_CODES} />
            </div>
          </div>

          <EfadoWaecCornerMenus
            isOnline={isOnline}
            onNotice={(msg) => setAuthNotice(msg)}
            compact
          />
        </header>

        <main className="relative z-10 flex-1 w-full max-w-md mx-auto px-5 pt-3 pb-10 flex flex-col justify-center">
          <div className="text-center mb-6 space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#022C22]">
              Choose WAEC Mode
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-600">
              {isOnline
                ? `Pick how you want to practice (${WAEC_SUBJECTS.length} WASSCE Subjects)`
                : `You are OFFLINE - WAEC Practice Mode (${totalWaecBankCount.toLocaleString()} Questions Ready)`}
            </p>
          </div>

          {authNotice && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
              <span>{authNotice}</span>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="text-amber-700 hover:text-amber-900 font-black cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {/* WAEC PIN Access / Expiry Warning / Free Demo Card */}
          <div className="mb-4">
            {pinEval.isActive ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 space-y-2">
                <p className="text-xs font-black text-emerald-950">
                  Welcome {pinEval.activation?.name}. Your WAEC PIN is active until{' '}
                  {pinEval.formattedExpiry}. WASSCE Made Easy!
                </p>
                {pinEval.isExpiringSoon && (
                  <div className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-amber-950 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      Your WAEC PIN expires in {pinEval.timeRemainingLabel}. Renew to continue practicing.
                    </span>
                    <button
                      type="button"
                      onClick={() => (onOpenBuyPin ? onOpenBuyPin() : setShowBuyPinModal(true))}
                      className="px-2.5 py-1 rounded-lg bg-amber-700 text-white text-[11px] font-black cursor-pointer"
                    >
                      BUY NEW PIN
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-white border-2 border-[#065F46]/30 px-4 py-3.5 shadow-sm space-y-2.5">
                <p className="text-xs font-black text-[#022C22]">
                  {pinEval.isExpired
                    ? 'This WAEC PIN has expired. Buy new PIN.'
                    : `Free Demo: ${demoRemaining} / ${WAEC_DEMO_FREE_QUESTION_LIMIT} questions free — To unlock all ${totalWaecBankCount.toLocaleString()} WAEC Questions, Enter PIN.`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEnterPinModal(true)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#FDE68A]" />
                    <span>ENTER PIN TO ACTIVATE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => (onOpenBuyPin ? onOpenBuyPin() : setShowBuyPinModal(true))}
                    className="py-2.5 px-3 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-xs font-black cursor-pointer"
                  >
                    BUY NEW PIN
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 sm:space-y-5">
            {/* Mode 1: PRACTICE MODE */}
            <div className="rounded-[1.75rem] bg-[#BEF4B8] border border-[#9CEB94] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#0D3B26] tracking-tight">
                  {pinEval.isActive ? 'WAEC PRACTICE MODE' : 'PRACTICE MODE - DEMO'}
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-white/80 text-[#0D3B26] text-[11px] font-black shrink-0">
                  NO TIMER
                </span>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  pinEval.isActive
                    ? '20 Questions (5 per WAEC subject)'
                    : `Free Demo: ${demoRemaining} questions left (10 free total)`,
                  'No Timer — learn at your own pace',
                  'Full WASSCE Explanation & Speed Tactic after every answer',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#11422C]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#175B3A] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleModeSelect('practice')}
                className="w-full min-h-[50px] py-3 px-5 rounded-xl bg-[#0B8A3E] hover:bg-[#087333] text-white text-base font-black tracking-wide shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                {pinEval.isActive
                  ? 'START WAEC PRACTICE'
                  : demoRemaining > 0
                  ? `START FREE DEMO (${demoRemaining} LEFT)`
                  : 'ENTER PIN TO UNLOCK'}
              </button>
            </div>

            {/* Mode 2: LIKELY REPEATED */}
            <div className="rounded-[1.75rem] bg-[#FDE68A] border border-[#F59E0B]/50 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#78350F] tracking-tight">
                  🔥 LIKELY REPEATED WAEC
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-[#B45309] text-white text-[10px] font-black shrink-0">
                  {pinEval.isActive ? 'HIGH CHANCE' : 'PIN REQUIRED'}
                </span>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  'Up to 40 Questions (10 per WAEC subject)',
                  '30 Minutes Timed',
                  'High-repeat WASSCE topics WAEC sets every year',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#78350F]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#B45309] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleModeSelect('likely_repeated')}
                className="w-full min-h-[50px] py-3 px-5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-base font-black tracking-wide shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                {pinEval.isActive ? 'START LIKELY REPEATED WAEC' : 'ENTER PIN TO UNLOCK'}
              </button>
            </div>

            {/* Mode 3: WAEC CBT MOCK */}
            <div className="rounded-[1.75rem] bg-[#D1FAE5] border border-[#6EE7B7] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#022C22] tracking-tight">
                  WAEC CBT MOCK
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-white/80 text-[#022C22] text-[11px] font-black shrink-0">
                  {pinEval.isActive ? 'PIN ACTIVE' : 'WASSCE MOCK'}
                </span>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  'Full Available Question Pool per 4 WAEC Subjects',
                  '2 Hours Timed with A1–F9 WASSCE Grading',
                  'Detailed Result & Complete Answer Corrections',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#064E3B]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#065F46] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleModeSelect('master')}
                className="w-full min-h-[50px] py-3 px-5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-base font-black tracking-wide shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                {pinEval.isActive ? 'START WAEC CBT MOCK' : 'ENTER PIN TO ACTIVATE'}
              </button>
            </div>
          </div>
        </main>

        {showPinGateModal && (
          <div className="fixed inset-0 z-[125] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center">
            <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#065F46]/10 text-[#065F46] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-[#022C22]">
                {pinEval.isExpired
                  ? 'This WAEC PIN has expired. Buy new PIN.'
                  : `To unlock all ${totalWaecBankCount.toLocaleString()} WAEC Questions, Enter PIN.`}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                {!isOnline
                  ? 'Connect to internet to Activate WAEC PIN. After your PIN is verified once, you can practice offline until it expires.'
                  : `Activate your Single PIN or Centre PIN once online to unlock all ${WAEC_SUBJECTS.length} WASSCE subjects across Practice, Likely Repeated, and WAEC CBT Mock.`}
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    setShowEnterPinModal(true);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-black text-sm cursor-pointer"
                >
                  ENTER WAEC PIN TO ACTIVATE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    if (onOpenBuyPin) {
                      onOpenBuyPin();
                    } else {
                      setShowBuyPinModal(true);
                    }
                  }}
                  className="w-full py-3 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] font-black text-sm cursor-pointer"
                >
                  BUY NEW WAEC PIN
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinGateModal(false)}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <WaecEnterPinModal
          isOpen={showEnterPinModal}
          onClose={() => setShowEnterPinModal(false)}
          onActivated={() => {
            refreshPinState();
            setAuthNotice(null);
          }}
          onOpenBuyPin={() => {
            if (onOpenBuyPin) {
              onOpenBuyPin();
            } else {
              setShowBuyPinModal(true);
            }
          }}
          defaultName={user?.displayName && user.displayName !== 'WAEC Student' ? user.displayName : ''}
        />

        <WaecBuyNewPinModal
          isOpen={showBuyPinModal}
          onClose={() => setShowBuyPinModal(false)}
          onOpenEnterPin={() => setShowEnterPinModal(true)}
          onOpenPaystackBuyPin={onOpenBuyPin}
        />
      </motion.div>
    );
  }

  if (view === 'subjects') {
    const englishSubject = subjectsPool.find((s) => s.id === 'english') || subjectsPool[0];
    const otherSubjects = subjectsPool
      .filter((s) => s.id !== englishSubject?.id)
      .filter((s) => categoryFilter === 'All' || s.category === categoryFilter);

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
        <div className="max-w-md mx-auto w-full flex-grow flex flex-col justify-between pb-6">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <button
                type="button"
                onClick={() => setView('mode')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/95 border border-emerald-200 text-[#022C22] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <CurrencySelector allowedCodes={ALLOWED_WAEC_CURRENCY_CODES} />
            </div>

            <div className="text-center mb-4 space-y-1.5">
              <h1 className="text-3xl font-black tracking-tight text-[#022C22] leading-tight">
                Choose Your 4
                <br />
                WAEC Subjects
              </h1>
              <p className="text-sm font-medium text-slate-600">
                Pick 4 WASSCE subjects. English Language is compulsory.
              </p>
            </div>

            {/* Category Filter Row */}
            <div className="flex flex-wrap gap-1.5 justify-center mb-3">
              {WAEC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#065F46] text-white'
                      : 'bg-white border border-emerald-200 text-[#064E3B] hover:bg-emerald-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-[1.75rem] border border-emerald-200 shadow-md overflow-hidden">
              {englishSubject && (
                <div className="px-5 py-4 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Lock className="w-5 h-5 text-[#065F46] shrink-0" />
                    <span className="text-base sm:text-lg font-black text-[#022C22] truncate">
                      {englishSubject.name}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-200/80 text-[#064E3B] text-[11px] font-extrabold shrink-0">
                    <Lock className="w-3 h-3" />
                    Compulsory
                  </span>
                </div>
              )}

              <div className="max-h-[44vh] overflow-y-auto divide-y divide-slate-100">
                {otherSubjects.map((s) => {
                  const isSelected = selectedSubjectIds.includes(s.id);
                  const isFull = selectedSubjectIds.length >= 4 && !isSelected;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isFull}
                      onClick={() => toggleSubject(s.id)}
                      className={`w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                        isFull ? 'opacity-45 cursor-not-allowed' : 'hover:bg-emerald-50/60 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? 'bg-[#065F46] border-[#065F46] text-white'
                              : 'bg-white border-slate-400 text-transparent'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                        </span>
                        <span
                          className={`text-sm sm:text-base font-extrabold truncate ${
                            isSelected ? 'text-[#022C22]' : 'text-slate-700'
                          }`}
                        >
                          {s.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                        {s.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl bg-[#D1FAE5] px-5 py-3.5 text-center">
              <p className="text-xs sm:text-sm font-bold text-[#064E3B]">You have picked</p>
              <p className="text-2xl font-black text-[#022C22] tabular-nums">
                {selectedSubjectIds.length} / 4
              </p>
            </div>

            <button
              type="button"
              disabled={selectedSubjectIds.length < 4}
              onClick={() => setView('instructions')}
              className={`w-full min-h-[54px] py-3.5 px-6 rounded-2xl text-lg font-black tracking-wide transition-all ${
                selectedSubjectIds.length < 4
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#065F46] hover:bg-[#064E3B] text-white shadow-md active:scale-[0.98] cursor-pointer'
              }`}
            >
              START WAEC EXAM
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'instructions') {
    const picked = subjectsPool.filter((s) => selectedSubjectIds.includes(s.id));
    const isDemoPractice = !pinEval.isActive && mode === 'practice';
    const previewCounts = picked.map((s, idx) => {
      let target =
        mode === 'practice'
          ? 5
          : mode === 'likely_repeated'
          ? 10
          : s.id === 'english'
          ? 60
          : 40;
      if (isDemoPractice) {
        const base = Math.floor(demoRemaining / picked.length);
        const extra = idx < demoRemaining % picked.length ? 1 : 0;
        target = base + extra;
      }
      return {
        name: s.name,
        count: Math.min(target, s.questions.length),
      };
    });
    const totalQuestionsCount = previewCounts.reduce((acc, x) => acc + x.count, 0);
    const timeSummary =
      mode === 'practice'
        ? 'No Timer — instant WASSCE Explanation & Speed Tactic per answer'
        : mode === 'likely_repeated'
        ? '30 Minutes — 🔥 Likely Repeated WAEC High-Chance Topics'
        : '2 Hours (WAEC CBT Mock) — WASSCE A1–F9 Result after Submit';

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
        <div className="max-w-md mx-auto w-full flex-grow flex flex-col justify-between pb-6">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <button
                type="button"
                onClick={() => setView('subjects')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/95 border border-emerald-200 text-[#022C22] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <CurrencySelector allowedCodes={ALLOWED_WAEC_CURRENCY_CODES} />
            </div>

            <div className="bg-white rounded-[2rem] border border-emerald-200 p-6 shadow-md space-y-5">
              <h1 className="text-3xl font-black tracking-tight text-[#022C22] text-center leading-tight">
                Before
                <br />
                You Start
              </h1>

              <div className="rounded-xl bg-[#D1FAE5] px-4 py-3 flex items-center gap-2.5 text-[#022C22]">
                <ClipboardList className="w-5 h-5 text-[#065F46] shrink-0" />
                <span className="text-sm font-black">WASSCE CBT Instructions:</span>
              </div>

              <ul className="space-y-3 text-sm sm:text-base font-semibold text-slate-700">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#065F46] shrink-0 mt-0.5" />
                  <span>You have {totalQuestionsCount} WAEC Questions total</span>
                </li>
                {previewCounts.map((item) => (
                  <li key={item.name} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                    <span>
                      {item.name} • {item.count} Questions
                    </span>
                  </li>
                ))}
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>Time • {timeSummary}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>Tap A • B • C • D to answer</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleStartExam}
              className="w-full min-h-[54px] py-3.5 px-6 rounded-2xl bg-[#065F46] hover:bg-[#064E3B] text-white text-lg font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
            >
              START WAEC EXAM NOW
            </button>
          </div>
        </div>
        <KeyboardShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      </div>
    );
  }

  if (view === 'exam') {
    const activeSubject = currentExamSubjects[currentSubjectIndex];
    const activeQuestion = activeSubject.questions[currentQuestionIndex];
    const currentAnswer = userAnswers[activeSubject.id]?.[currentQuestionIndex];

    const totalQuestionsInExam = currentExamSubjects.reduce((sum, s) => sum + s.questions.length, 0);
    const questionsBeforeActiveSubject = currentExamSubjects
      .slice(0, currentSubjectIndex)
      .reduce((sum, s) => sum + s.questions.length, 0);
    const globalQuestionNumber = questionsBeforeActiveSubject + currentQuestionIndex + 1;
    const progressPct =
      totalQuestionsInExam > 0
        ? Math.min(100, Math.round((globalQuestionNumber / totalQuestionsInExam) * 100))
        : 0;
    const totalAnsweredCount = currentExamSubjects.reduce(
      (sum, s) => sum + Object.keys(userAnswers[s.id] || {}).length,
      0
    );

    const getShortSubjectLabel = (name: string) => {
      const lower = name.toLowerCase();
      if (lower.includes('english')) return 'English';
      if (lower.includes('mathematics') && !lower.includes('further')) return 'Maths';
      if (lower.includes('further')) return 'F.Maths';
      if (lower.includes('civic')) return 'Civic';
      if (lower.includes('agricultural')) return 'Agric';
      if (lower.includes('financial')) return 'Account';
      if (lower.includes('christian')) return 'CRS';
      if (lower.includes('islamic')) return 'IRS';
      return name;
    };

    const candidateName =
      pinEval.activation?.name || user?.fullName || user?.displayName || 'WAEC Candidate';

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
              <span>Back</span>
            </button>

            <h1 className="text-lg sm:text-2xl font-black tracking-tight text-[#FDE68A]">
              EFADO WAEC CBT Exam
            </h1>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm font-bold text-white/95">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-200 shrink-0" />
                <span>Candidate: {candidateName}</span>
              </span>
              <span className="hidden sm:inline text-emerald-200/60">—</span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-emerald-200 shrink-0" />
                <span>{pinEval.isActive ? pinEval.activation?.pin : 'DEMO SESSION'}</span>
              </span>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-grow">
          <div className="lg:col-span-8">
            <div className="bg-white border border-white/80 rounded-[1.75rem] p-5 sm:p-8 shadow-xl space-y-5">
              <h2 className="text-2xl sm:text-3xl font-black text-[#022C22] tracking-tight leading-tight">
                {activeSubject.name} — WAEC CBT
              </h2>

              <div className="flex items-end justify-between gap-3">
                <span className="text-base sm:text-lg font-black text-[#022C22] tabular-nums">
                  Question {globalQuestionNumber} of {totalQuestionsInExam}
                </span>

                <div className="text-right">
                  <p className="text-xs font-extrabold text-[#022C22] leading-none">
                    {mode === 'practice' ? 'Practice Pace' : 'Time Remaining'}
                  </p>
                  <div
                    className={`inline-flex items-center gap-1.5 mt-1 text-lg sm:text-xl font-black tabular-nums ${
                      mode === 'practice'
                        ? 'text-emerald-700'
                        : timeLeft < 300
                        ? 'text-rose-600'
                        : 'text-[#065F46]'
                    }`}
                  >
                    {mode === 'practice' ? (
                      <>
                        <InfinityIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>No Timer</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>{formatTime(timeLeft)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-full h-3 rounded-full bg-emerald-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#10B981] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {(activeQuestion.likelyRepeated || activeQuestion.topic || activeQuestion.difficulty) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activeQuestion.likelyRepeated && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">
                      {activeQuestion.likelyRepeatedTag || WAEC_LIKELY_REPEATED_TAG}
                    </span>
                  )}
                  {activeQuestion.topic && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-200 text-[#064E3B] text-[11px] font-extrabold">
                      Topic: {activeQuestion.topic}
                    </span>
                  )}
                  {activeQuestion.difficulty && (
                    <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                      {activeQuestion.difficulty}
                    </span>
                  )}
                </div>
              )}

              <h3 className="text-lg sm:text-2xl font-black text-slate-950 leading-snug pt-1">
                {activeQuestion.text}
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const cleanOptionText = opt.replace(new RegExp(`^${letter}[.)]\\s*`, 'i'), '');
                  const isCorrectAnswer = activeQuestion.correctAnswer === idx;
                  const isSelected = currentAnswer === idx;

                  let rowStyle =
                    'bg-white border border-slate-300 text-slate-800 hover:border-[#059669] hover:bg-emerald-50/30';
                  let badgeStyle = 'bg-white border border-slate-400 text-slate-500';

                  if (isSelected) {
                    if (showFeedback) {
                      rowStyle = isCorrectAnswer
                        ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950 font-bold'
                        : 'bg-rose-50 border-2 border-rose-500 text-rose-950 font-bold';
                      badgeStyle = isCorrectAnswer
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-rose-600 border-rose-600 text-white';
                    } else {
                      rowStyle =
                        'bg-[#ECFDF5] border border-[#059669] text-[#022C22] font-bold shadow-sm';
                      badgeStyle = 'bg-[#065F46] border-[#065F46] text-white';
                    }
                  } else if (showFeedback && isCorrectAnswer) {
                    rowStyle = 'bg-emerald-50 border-2 border-emerald-400 text-emerald-950 font-bold';
                    badgeStyle = 'bg-emerald-600 border-emerald-600 text-white';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      disabled={showFeedback}
                      className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all cursor-pointer ${rowStyle}`}
                    >
                      <span
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${badgeStyle}`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base font-semibold leading-snug">
                        {letter}. {cleanOptionText}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {showFeedback && lastAnswerStatus && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                      lastAnswerStatus.isCorrect
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {lastAnswerStatus.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600" />
                      )}
                      <h4
                        className={`text-sm font-black ${
                          lastAnswerStatus.isCorrect ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {lastAnswerStatus.isCorrect ? 'Correct!' : 'Not quite right'}
                      </h4>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {lastAnswerStatus.explanation}
                    </p>
                    {lastAnswerStatus.speedTactic && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2">
                        <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm font-bold text-amber-950 leading-snug">
                          Speed Tactic: {lastAnswerStatus.speedTactic}
                        </p>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowFeedback(false);
                        const isLastGlobal =
                          currentSubjectIndex === currentExamSubjects.length - 1 &&
                          currentQuestionIndex === activeSubject.questions.length - 1;
                        if (!pinEval.isActive && (demoRemaining <= 0 || isLastGlobal)) {
                          setShowPinGateModal(true);
                          return;
                        }
                        nextQuestion();
                      }}
                      className="px-5 py-2 bg-[#065F46] text-white rounded-xl font-bold text-sm hover:bg-[#064E3B] transition-all cursor-pointer"
                    >
                      Continue
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={prevQuestion}
                  className="flex-1 min-w-[110px] min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-emerald-50 border border-[#065F46]/70 text-[#064E3B] text-sm font-extrabold transition-all cursor-pointer"
                >
                  <CornerUpLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const isLastGlobal =
                      currentSubjectIndex === currentExamSubjects.length - 1 &&
                      currentQuestionIndex === activeSubject.questions.length - 1;
                    if (!pinEval.isActive && isLastGlobal) {
                      setShowPinGateModal(true);
                      return;
                    }
                    nextQuestion();
                  }}
                  className="flex-1 min-w-[110px] min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-extrabold shadow-sm transition-all cursor-pointer"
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
            <div className="bg-white border border-white/80 rounded-[1.75rem] p-6 shadow-xl space-y-5">
              <div className="flex flex-col items-center text-center space-y-2.5">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-emerald-100 shadow-md bg-slate-100">
                  <img
                    src="/assets/efado-facilitator.png"
                    alt="EFADO - Facilitator"
                    className="w-full h-full object-cover object-top select-none"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#064E3B] leading-tight">
                  EFADO - WAEC Coach
                </h3>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] border border-emerald-200 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-[#064E3B]">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <h4 className="text-sm sm:text-base font-black">WASSCE Rules:</h4>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-[#022C22] pl-1">
                  <li>• Answer all questions</li>
                  <li>• Aim for 75%+ (A1 Distinction)</li>
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    Subjects ({totalAnsweredCount}/{totalQuestionsInExam} answered)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowShortcuts(true)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    aria-label="Keyboard shortcuts"
                  >
                    <Keyboard className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {currentExamSubjects.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setCurrentSubjectIndex(idx);
                        setCurrentQuestionIndex(0);
                      }}
                      className={`px-2.5 py-2 rounded-xl text-xs font-extrabold truncate transition-all cursor-pointer ${
                        currentSubjectIndex === idx
                          ? 'bg-[#065F46] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {getShortSubjectLabel(s.name)} (
                      {Object.keys(userAnswers[s.id] || {}).length}/{s.questions.length})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </main>

        <AnimatePresence>
          {isAutoSubmitting && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md"
            >
              <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl">
                <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
                <h2 className="text-2xl font-black text-[#022C22]">Time Is Up</h2>
                <p className="text-sm font-medium text-slate-600">
                  Submitting your WAEC answers now...
                </p>
              </div>
            </motion.div>
          )}

          {isSubmitModalOpen && (
            <motion.div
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
                <h2 className="text-2xl font-black text-[#022C22] mb-2">Submit WAEC Exam?</h2>
                <p className="text-slate-600 text-sm mb-7 leading-relaxed">
                  Are you ready to submit your answers and see your WASSCE Grade &amp; Result?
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
                    onClick={() => {
                      setView('results');
                      setIsSubmitModalOpen(false);
                    }}
                    className="flex-1 py-3.5 bg-[#065F46] hover:bg-[#064E3B] text-white rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer"
                  >
                    Submit Exam
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <KeyboardShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />

        {showPinGateModal && (
          <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center">
            <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#065F46]/10 text-[#065F46] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-[#022C22]">
                {pinEval.isExpired
                  ? 'This WAEC PIN has expired. Buy new PIN.'
                  : `To unlock all ${totalWaecBankCount.toLocaleString()} WAEC Questions, Enter PIN.`}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                You have completed your 10 free demo questions. Enter a Single PIN or Centre PIN to
                unlock all WAEC subjects offline!
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    setShowEnterPinModal(true);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-black text-sm cursor-pointer"
                >
                  ENTER WAEC PIN TO ACTIVATE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    if (onOpenBuyPin) {
                      onOpenBuyPin();
                    } else {
                      setShowBuyPinModal(true);
                    }
                  }}
                  className="w-full py-3 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] font-black text-sm cursor-pointer"
                >
                  BUY NEW WAEC PIN
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    setView('results');
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  View Demo Result
                </button>
              </div>
            </div>
          </div>
        )}

        <WaecEnterPinModal
          isOpen={showEnterPinModal}
          onClose={() => setShowEnterPinModal(false)}
          onActivated={() => refreshPinState()}
          onOpenBuyPin={() => {
            if (onOpenBuyPin) {
              onOpenBuyPin();
            } else {
              setShowBuyPinModal(true);
            }
          }}
          defaultName={user?.displayName && user.displayName !== 'WAEC Student' ? user.displayName : ''}
        />

        <WaecBuyNewPinModal
          isOpen={showBuyPinModal}
          onClose={() => setShowBuyPinModal(false)}
          onOpenEnterPin={() => setShowEnterPinModal(true)}
          onOpenPaystackBuyPin={onOpenBuyPin}
        />
      </div>
    );
  }

  if (view === 'results') {
    const hasCurrentSession = currentExamSubjects.length > 0;
    const shortName = (name: string) => {
      const lower = name.toLowerCase();
      if (lower.includes('english')) return 'English';
      if (lower.includes('mathematics') && !lower.includes('further')) return 'Maths';
      if (lower.includes('further')) return 'F.Maths';
      if (lower.includes('civic')) return 'Civic';
      if (lower.includes('agricultural')) return 'Agric';
      if (lower.includes('financial')) return 'Account';
      if (lower.includes('christian')) return 'CRS';
      if (lower.includes('islamic')) return 'IRS';
      return name;
    };

    if (!hasCurrentSession) {
      const chronological = [...savedResults].reverse();
      const chartWidth = 280;
      const chartHeight = 96;
      const padX = 18;
      const padY = 14;
      const points =
        chronological.length === 1
          ? [
              {
                x: padX,
                y:
                  chartHeight -
                  padY -
                  (chronological[0].totalScore / 400) * (chartHeight - padY * 2),
              },
              {
                x: chartWidth - padX,
                y:
                  chartHeight -
                  padY -
                  (chronological[0].totalScore / 400) * (chartHeight - padY * 2),
              },
            ]
          : chronological.map((item, idx) => {
              const x = padX + (idx / Math.max(1, chronological.length - 1)) * (chartWidth - padX * 2);
              const y =
                chartHeight -
                padY -
                (Math.min(400, Math.max(0, item.totalScore)) / 400) * (chartHeight - padY * 2);
              return { x, y };
            });
      const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const trendingUp =
        chronological.length >= 2
          ? chronological[chronological.length - 1].totalScore >= chronological[0].totalScore
          : true;

      return (
        <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
          <div className="max-w-md mx-auto w-full pb-10 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/95 border border-emerald-200 text-[#022C22] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <CurrencySelector allowedCodes={ALLOWED_WAEC_CURRENCY_CODES} />
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-3xl font-black text-[#022C22] leading-tight">
                My WAEC
                <br />
                Result History
              </h1>
              <p className="text-sm font-medium text-slate-600">
                Your past WASSCE scores &amp; grades
              </p>
            </div>

            {savedResults.length === 0 ? (
              <div className="bg-white border border-emerald-200 rounded-3xl p-8 text-center shadow-md space-y-5">
                <div className="w-16 h-16 bg-emerald-100 text-[#065F46] rounded-2xl flex items-center justify-center mx-auto">
                  <BarChart3 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[#022C22]">No WAEC Result Yet</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Take a WAEC CBT practice exam to see your A1–F9 grades and progress chart here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('mode')}
                  className="w-full py-3.5 bg-[#065F46] hover:bg-[#064E3B] text-white rounded-2xl font-black text-base shadow-sm cursor-pointer"
                >
                  Practice WAEC CBT
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {savedResults.map((item, idx) => {
                    const prevItem = savedResults[idx + 1];
                    const delta = prevItem ? item.totalScore - prevItem.totalScore : null;
                    const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    const gradeInfo = getWaecGrade(item.averagePercentage ?? (item.totalScore / 4));

                    return (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-3xl font-black leading-none tabular-nums text-[#065F46]">
                              {item.totalScore}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-md text-xs font-black ${gradeInfo.badgeClass}`}
                            >
                              {item.waecGrade || gradeInfo.grade}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1.5">
                            WAEC • {formattedDate}
                          </p>
                        </div>

                        {delta !== null ? (
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-extrabold tabular-nums ${
                              delta >= 0
                                ? 'bg-emerald-50 text-[#16A34A]'
                                : 'bg-rose-50 text-rose-600'
                            }`}
                          >
                            {delta >= 0 ? `+${delta}` : delta}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-100 text-slate-600">
                            {item.mode === 'master'
                              ? 'WAEC Mock'
                              : item.mode === 'likely_repeated'
                              ? 'Likely Repeated'
                              : 'Practice'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-md space-y-3">
                  <h2 className="text-lg font-black text-[#022C22]">Progress Trend</h2>

                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full h-24 overflow-visible"
                    aria-label="WAEC exam score progress chart"
                  >
                    <line
                      x1={padX}
                      y1={chartHeight - padY}
                      x2={chartWidth - padX}
                      y2={chartHeight - padY}
                      stroke="#E2E8F0"
                      strokeWidth="1.5"
                    />
                    <polyline
                      fill="none"
                      stroke="#059669"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                    {points.map((pt, i) => (
                      <circle
                        key={i}
                        cx={pt.x}
                        cy={pt.y}
                        r="4.5"
                        fill="#065F46"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    ))}
                  </svg>

                  <p className="text-xs sm:text-sm font-extrabold text-center text-[#064E3B]">
                    {trendingUp
                      ? 'Your WAEC scores are climbing! Aim for A1s across all papers!'
                      : 'Keep practicing! Consistency builds WASSCE distinctions.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setView('mode')}
                  className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#065F46] hover:bg-[#064E3B] text-white text-base font-black shadow-md cursor-pointer"
                >
                  Practice Again
                </button>
              </>
            )}

            <EfadoWaecResultAdvertBanner isOnline={isOnline} onOpenEfadoHubs={onClose} />
          </div>
        </div>
      );
    }

    const { totalScore, averagePercentage, overallGrade, subjectScores } = calculateScore();

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#ECFDF5] via-[#F4FBF8] to-[#E6F7F0] text-[#022C22] p-4 sm:p-6 flex flex-col overflow-y-auto">
        <div className="max-w-md mx-auto w-full pb-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/95 border border-emerald-200 text-[#022C22] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <CurrencySelector allowedCodes={ALLOWED_WAEC_CURRENCY_CODES} />
          </div>

          <div className="bg-white rounded-[2rem] border border-emerald-200 p-5 sm:p-6 shadow-lg space-y-5">
            <div className="text-center space-y-1">
              <h1 className="text-3xl font-black text-[#022C22]">Your WAEC Result</h1>
              <div className="flex items-center justify-center gap-2">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-black ${overallGrade.badgeClass}`}
                >
                  Grade: {overallGrade.grade} ({overallGrade.remark})
                </span>
                <span className="text-xs font-extrabold text-slate-600">
                  Avg {averagePercentage}%
                </span>
              </div>
            </div>

            <div className="w-48 h-48 mx-auto rounded-full bg-gradient-to-br from-[#34D399] via-[#10B981] to-[#047857] p-1.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-gradient-to-b from-[#6EE7B7] to-[#10B981] flex flex-col items-center justify-center text-center">
                <span className="text-sm font-extrabold text-[#022C22]">Your Score</span>
                <span className="text-6xl font-black text-[#022C22] leading-none my-1 tabular-nums">
                  {totalScore}
                </span>
                <span className="text-lg font-extrabold text-[#022C22]">/ 400</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-lg font-black text-[#022C22]">Subject Breakdown (WASSCE)</h2>
              <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-slate-50/40">
                {Object.entries(subjectScores).map(([name, data]) => {
                  const pct = Math.max(4, Math.min(100, data.score));
                  const gradeObj = getWaecGrade(data.score);
                  return (
                    <div key={name} className="px-4 py-3 flex items-center gap-3">
                      <span className="w-24 text-sm font-bold text-[#022C22] truncate shrink-0">
                        {shortName(name)}
                      </span>
                      <svg
                        viewBox="0 0 100 10"
                        className="flex-1 h-2.5 rounded-full overflow-hidden"
                        aria-hidden="true"
                      >
                        <rect x="0" y="0" width="100" height="10" rx="5" fill="#E2E8F0" />
                        <rect x="0" y="0" width={pct} height="10" rx="5" fill="#059669" />
                      </svg>
                      <span className="w-12 text-right text-sm font-extrabold text-[#022C22] tabular-nums shrink-0">
                        {data.score}%
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-black shrink-0 ${gradeObj.badgeClass}`}
                      >
                        {data.grade}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF3CD] border border-[#FDE293] px-4 py-3.5 flex items-center gap-3">
              <Lightbulb className="w-6 h-6 text-[#D97706] shrink-0" />
              <p className="text-xs sm:text-sm font-extrabold text-[#78350F] leading-snug">
                {averagePercentage >= 75
                  ? 'Distinction performance (A1)! Keep your WASSCE accuracy sharp!'
                  : averagePercentage >= 50
                  ? 'Credit level pass! Review corrections below to reach A1 Distinction.'
                  : 'Keep practicing! Review answers and tactics below to improve your grade.'}
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-black text-amber-950 leading-snug">
                Review detailed solutions and WASSCE Speed Tactics for every question.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCurrentSubjectIndex(0);
                  setCurrentQuestionIndex(0);
                  setView('corrections');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black shrink-0 cursor-pointer"
              >
                Review Answers
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setView('mode');
                    setCurrentExamSubjects([]);
                    setCurrentSubjectIndex(0);
                    setCurrentQuestionIndex(0);
                    setUserAnswers({});
                  }}
                  className="min-h-[48px] px-3 py-3 rounded-xl border-2 border-[#065F46]/30 bg-white hover:bg-emerald-50 text-[#022C22] text-xs sm:text-sm font-black transition-all cursor-pointer"
                >
                  Practice Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentExamSubjects([]);
                    setView('results');
                  }}
                  className="min-h-[48px] px-3 py-3 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer"
                >
                  Result History
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[48px] py-3 px-5 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-[#022C22] text-sm font-black transition-all cursor-pointer"
              >
                Go Home
              </button>
            </div>
          </div>

          <EfadoWaecResultAdvertBanner isOnline={isOnline} onOpenEfadoHubs={onClose} />
        </div>
      </div>
    );
  }

  if (view === 'corrections') {
    const activeSubject = currentExamSubjects[currentSubjectIndex];
    const activeQuestion = activeSubject.questions[currentQuestionIndex];
    const userAnswer = userAnswers[activeSubject.id]?.[currentQuestionIndex];
    const isCorrect = userAnswer === activeQuestion.correctAnswer;

    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col overflow-y-auto">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
          {renderSimulatorHeader('corrections')}
        </div>
        <div className="sticky top-0 z-30 bg-white border-y border-slate-200 px-4 sm:px-6 py-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setView('results')}
                className="p-2.5 bg-slate-100 rounded-xl text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-black text-[#022C22]">WAEC Exam Answers</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentExamSubjects.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setCurrentSubjectIndex(idx);
                    setCurrentQuestionIndex(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    currentSubjectIndex === idx
                      ? 'bg-[#065F46] text-white border-[#065F46]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 flex-grow">
          <div className="lg:col-span-3 p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span
                className={`px-3.5 py-1 rounded-lg text-xs font-extrabold border ${
                  isCorrect
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {isCorrect ? 'Correct' : 'Wrong'}
              </span>
              <span className="text-xs font-bold text-slate-500">
                Question {currentQuestionIndex + 1}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-relaxed">
                {activeQuestion.text}
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = userAnswer === idx;
                  const isCorrectOption = activeQuestion.correctAnswer === idx;
                  return (
                    <div
                      key={idx}
                      className={`p-4 sm:p-5 rounded-2xl border-2 flex items-center justify-between ${
                        isCorrectOption
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                          : isSelected && !isCorrect
                          ? 'bg-rose-50 border-rose-400 text-rose-950'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                            isCorrectOption
                              ? 'bg-emerald-600 text-white'
                              : isSelected && !isCorrect
                              ? 'bg-rose-600 text-white'
                              : 'bg-white border border-slate-200 text-slate-600'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className="text-base font-medium">{opt}</span>
                      </div>
                      {isCorrectOption && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                      {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600" />}
                    </div>
                  );
                })}
              </div>

              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#065F46]" />
                  <h4 className="text-sm font-black text-[#022C22]">Explanation</h4>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{activeQuestion.explanation}</p>
                {activeQuestion.speedTactic && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2">
                    <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm font-bold text-amber-950 leading-snug">
                      Speed Tactic: {activeQuestion.speedTactic}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={prevQuestion}
                className="px-5 py-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={nextQuestion}
                className="px-8 py-3 bg-[#065F46] hover:bg-[#064E3B] rounded-xl text-sm font-bold text-white shadow-sm cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          <div className="hidden lg:block border-l border-slate-200 bg-white p-6 overflow-y-auto max-h-[calc(100vh-140px)]">
            <h3 className="text-sm font-black text-[#022C22] mb-4">Questions</h3>
            <div className="space-y-6">
              {currentExamSubjects.map((s, sIdx) => (
                <div key={s.id}>
                  <h4 className="text-xs font-bold text-slate-700 mb-2.5">{s.name}</h4>
                  <div className="grid grid-cols-5 gap-1.5">
                    {s.questions.map((_, qIdx) => {
                      const ans = userAnswers[s.id]?.[qIdx];
                      const correct = s.questions[qIdx].correctAnswer;
                      const correctAns = ans === correct;
                      const active = currentSubjectIndex === sIdx && currentQuestionIndex === qIdx;
                      return (
                        <button
                          key={qIdx}
                          type="button"
                          onClick={() => {
                            setCurrentSubjectIndex(sIdx);
                            setCurrentQuestionIndex(qIdx);
                          }}
                          className={`h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'ring-2 ring-[#065F46] bg-emerald-50 text-[#022C22]'
                              : correctAns
                              ? 'bg-emerald-100 text-emerald-800'
                              : ans !== undefined
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {qIdx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
