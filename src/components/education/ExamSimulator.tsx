import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { InternalScrollController } from './InternalScrollController';
import { 
  Trophy, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  Settings, 
  HelpCircle,
  Play,
  RotateCcw,
  Keyboard,
  Info,
  Timer,
  Award,
  Book,
  ArrowRight,
  PlayCircle,
  FileText,
  Target,
  Zap,
  Infinity as InfinityIcon,
  FlaskConical,
  PenTool,
  Video,
  ShieldAlert,
  DollarSign,
  Mic,
  Camera,
  Coins,
  ShieldCheck,
  Users,
  Plus,
  Lock,
  Unlock,
  Share2,
  Send,
  Calendar,
  UserCheck,
  LogOut,
  MessageSquare,
  ArrowLeft,
  BarChart3,
  Check,
  Lightbulb,
  ClipboardList,
  Tag,
  CornerUpLeft,
  CornerUpRight,
  KeyRound,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { JambPaymentPortal } from './JambPaymentPortal';
import { EfadoZoom } from '../EfadoZoom';
import { CurrencySelector } from '../CurrencySelector';
import { useCurrency } from '../../lib/CurrencyContext';
import { UserProfile } from '../../types';
import {
  db,
  auth,
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  query,
  where,
  writeBatch,
  handleFirestoreError,
  FirestoreOperationType,
} from '../../firebase';

import {
  EXAM_DATA,
  ExamCategory,
  Subject,
  Question,
  LIKELY_REPEATED_TAG,
  WOUNDS_TO_WINGS_SECTION_TITLE,
  woundsToWingsQuestions,
} from '../../data/examData';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  loadSubjectsFromOfflineVault,
  syncAllJambQuestionsToDevice,
} from '../../utils/offlineQuestionBank';
import {
  EfadoJambCornerMenus,
  EfadoJambResultAdvertBanner,
} from './EfadoJambCbtShell';
import { EnterPinModal, BuyNewPinModal } from './JambPinModals';
import {
  DEMO_FREE_QUESTION_LIMIT,
  evaluatePinLicense,
  getDemoRemainingCount,
  incrementDemoUsedCount,
} from '../../utils/jambPinActivation';
import { getBackendUrl } from '../../config/backend';
import {
  CBT_ARCHIVE_YEARS,
  CBT_BASELINE_YEARS,
  YEAR_2027_PRACTICE_LABEL,
  isRecentlyUpdatedTimestamp,
  type CbtSubjectPackMeta,
} from '../../constants/cbtManagerConfig';

// --- Types ---
interface UserAnswers {
  [subjectId: string]: {
    [questionIndex: number]: number; // option index
  };
}

interface SavedExamResult {
  id: string;
  examType: string;
  mode: Mode | 'beginner';
  totalScore: number;
  correctCount: number;
  totalQuestions: number;
  date: string;
  subjectScores: { [name: string]: { correct: number; total: number; score: number } };
}

type Mode = 'practice' | 'master' | 'likely_repeated';

const JAMB_CURRENCY_RATES: Record<string, { symbol: string; ngnPerUnit: number }> = {
  NGN: { symbol: '₦', ngnPerUnit: 1 },
  USD: { symbol: '$', ngnPerUnit: 1500 },
  GBP: { symbol: '£', ngnPerUnit: 1900 },
  EUR: { symbol: '€', ngnPerUnit: 1650 },
  GHS: { symbol: '₵', ngnPerUnit: 100 },
  ZAR: { symbol: 'R', ngnPerUnit: 85 },
  KES: { symbol: 'KSh', ngnPerUnit: 12 },
  CAD: { symbol: 'C$', ngnPerUnit: 1100 },
  AUD: { symbol: 'A$', ngnPerUnit: 1000 },
};

const ALLOWED_JAMB_CURRENCY_CODES = Object.keys(JAMB_CURRENCY_RATES);

const ADMIN_EMAILS_SET = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

function shuffleQuestionOptions(question: Question): Question {
  const count = question.options.length;
  if (count <= 1) return question;
  const indices = Array.from({ length: count }, (_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const shuffledOptions = indices.map((origIdx) => question.options[origIdx]);
  const newCorrectAnswer = indices.indexOf(question.correctAnswer);
  return {
    ...question,
    options: shuffledOptions,
    correctAnswer: newCorrectAnswer >= 0 ? newCorrectAnswer : 0,
  };
}

// --- Sub-components ---

const KeyboardShortcutsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => (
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
          <button onClick={onClose} className="absolute top-5 right-5 text-slate-400 hover:text-slate-700">
            <XCircle className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 bg-sky-100 text-sky-700 rounded-xl flex items-center justify-center">
              <Keyboard className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-black text-[#0A1D4E]">Keyboard Shortcuts</h3>
          </div>

          <div className="space-y-3">
            {[
              { keys: "A, B, C, D", desc: "Pick an answer" },
              { keys: "N", desc: "Next question" },
              { keys: "P", desc: "Previous question" },
              { keys: "S", desc: "Submit exam" },
              { keys: "1, 2, 3, 4", desc: "Switch subject" }
            ].map((shortcut, i) => (
              <div key={i} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-sm font-semibold text-slate-700">{shortcut.desc}</span>
                <span className="px-3 py-1 bg-sky-100 rounded-lg text-xs font-extrabold text-sky-800">{shortcut.keys}</span>
              </div>
            ))}
          </div>

          <button 
            onClick={onClose}
            className="w-full mt-6 py-3.5 bg-[#0A49C6] text-white rounded-xl font-bold text-sm hover:bg-[#083BA3] transition-all cursor-pointer"
          >
            Back to Exam
          </button>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export const ExamSimulator: React.FC<{ 
  onClose: () => void; 
  initialView?: 'mode' | 'seminar' | 'results'; 
  user?: UserProfile;
  examType?: ExamCategory;
  onOpenSeminar?: () => void;
  onOpenBuyPin?: () => void;
}> = ({ onClose, initialView = 'mode', user, examType = 'JAMB', onOpenSeminar, onOpenBuyPin }) => {
  const handleOpenBuyPin = () => {
    if (onOpenBuyPin) {
      onOpenBuyPin();
    } else {
      window.history.pushState({}, '', '/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };
  const currentExamConfig = EXAM_DATA[examType];
  const { selectedCurrency } = useCurrency();
  const isOnline = useOnlineStatus();
  const [subjectsPool, setSubjectsPool] = useState<Subject[]>(currentExamConfig.subjects);
  const [availableYears, setAvailableYears] = useState<string[]>([...CBT_BASELINE_YEARS]);
  const [latestApprovedYear, setLatestApprovedYear] = useState<string>('2026');
  const [selectedCbtYear, setSelectedCbtYear] = useState<string>('2026');
  const [showOlderYearsArchive, setShowOlderYearsArchive] = useState<boolean>(false);
  const [subjectMetaByYear, setSubjectMetaByYear] = useState<Record<string, Record<string, CbtSubjectPackMeta>>>({});
  const [yearSyncedQuestions, setYearSyncedQuestions] = useState<Record<string, Question[]>>({});

  useEffect(() => {
    let active = true;
    (async () => {
      const cached = await loadSubjectsFromOfflineVault(currentExamConfig.subjects);
      if (active) {
        setSubjectsPool(cached);
      }
      if (examType === 'JAMB') {
        void syncAllJambQuestionsToDevice(currentExamConfig.subjects);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentExamConfig.subjects, examType]);

  // Load approved dynamic CBT years & latest subject update badges (non-blocking)
  useEffect(() => {
    let active = true;
    const cacheKey = `efado_cbt_years_idx_${examType}`;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.publishedYears) && parsed.publishedYears.length > 0) {
          setAvailableYears(parsed.publishedYears);
          const latest = String(parsed.latestYear || parsed.publishedYears[parsed.publishedYears.length - 1] || '2026');
          setLatestApprovedYear(latest);
          setSelectedCbtYear(latest);
          if (parsed.subjectsByYear) setSubjectMetaByYear(parsed.subjectsByYear);
        }
      }
    } catch {}

    (async () => {
      try {
        const resp = await fetch(getBackendUrl(`/api/cbt/published-years?institution=${encodeURIComponent(examType)}`));
        if (resp.ok) {
          const json = await resp.json();
          if (active && json?.success && Array.isArray(json.publishedYears)) {
            const yearsList = Array.from(new Set<string>([...CBT_BASELINE_YEARS, ...json.publishedYears])).sort();
            const latest = String(json.latestYear || yearsList[yearsList.length - 1] || '2026');
            setAvailableYears(yearsList);
            setLatestApprovedYear(latest);
            setSelectedCbtYear(latest);
            setSubjectMetaByYear(json.subjectsByYear || {});
            try {
              localStorage.setItem(cacheKey, JSON.stringify({
                publishedYears: yearsList,
                latestYear: latest,
                subjectsByYear: json.subjectsByYear || {},
              }));
            } catch {}
            return;
          }
        }
      } catch {
        // Fallback to Firestore cbt_questions/{examType} when backend unreachable
      }

      try {
        const snap = await getDoc(doc(db, 'cbt_questions', examType));
        if (active && snap.exists()) {
          const d = snap.data() as any;
          if (Array.isArray(d?.publishedYears)) {
            const yearsList = Array.from(new Set<string>([...CBT_BASELINE_YEARS, ...d.publishedYears])).sort();
            const latest = String(d.latestYear || yearsList[yearsList.length - 1] || '2026');
            setAvailableYears(yearsList);
            setLatestApprovedYear(latest);
            setSelectedCbtYear(latest);
            setSubjectMetaByYear(d.subjectsByYear || {});
          }
        }
      } catch {}
    })();

    return () => {
      active = false;
    };
  }, [examType]);

  // Load approved questions for the selected year (when published packs exist)
  useEffect(() => {
    let active = true;
    const yearPackCacheKey = `efado_cbt_year_packs_${examType}_${selectedCbtYear}`;
    try {
      const raw = localStorage.getItem(yearPackCacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setYearSyncedQuestions(parsed);
        } else {
          setYearSyncedQuestions({});
        }
      } else {
        setYearSyncedQuestions({});
      }
    } catch {
      setYearSyncedQuestions({});
    }

    (async () => {
      const nextBySubj: Record<string, Question[]> = {};
      try {
        const resp = await fetch(
          getBackendUrl(`/api/cbt/questions?institution=${encodeURIComponent(examType)}&year=${encodeURIComponent(selectedCbtYear)}`)
        );
        if (resp.ok) {
          const json = await resp.json();
          if (json?.success && json.subjects && typeof json.subjects === 'object') {
            for (const [subjId, pack] of Object.entries<any>(json.subjects)) {
              if (Array.isArray(pack?.questions) && pack.questions.length > 0) {
                nextBySubj[subjId] = pack.questions.map((q: any, idx: number) => ({
                  id: Number(q.id || Date.now() + idx),
                  text: String(q.text || ''),
                  options: Array.isArray(q.options) ? q.options : ['', '', '', ''],
                  correctAnswer: Number(q.correctAnswer ?? 0),
                  explanation: String(q.explanation || ''),
                  topic: q.topic ? String(q.topic) : `${selectedCbtYear} Question Bank`,
                }));
              }
            }
          }
        }
      } catch {}

      if (Object.keys(nextBySubj).length === 0) {
        try {
          const colSnap = await getDocs(collection(db, 'cbt_questions', examType, selectedCbtYear));
          colSnap.docs.forEach((docSnap) => {
            const d = docSnap.data() as any;
            if (Array.isArray(d?.questions) && d.questions.length > 0) {
              nextBySubj[docSnap.id] = d.questions.map((q: any, idx: number) => ({
                id: Number(q.id || Date.now() + idx),
                text: String(q.text || ''),
                options: Array.isArray(q.options) ? q.options : ['', '', '', ''],
                correctAnswer: Number(q.correctAnswer ?? 0),
                explanation: String(q.explanation || ''),
                topic: q.topic ? String(q.topic) : `${selectedCbtYear} Question Bank`,
              }));
            }
          });
        } catch {}
      }

      if (active && Object.keys(nextBySubj).length > 0) {
        setYearSyncedQuestions(nextBySubj);
        try {
          localStorage.setItem(yearPackCacheKey, JSON.stringify(nextBySubj));
        } catch {}
      }
    })();

    return () => {
      active = false;
    };
  }, [examType, selectedCbtYear]);

  const effectiveSubjectsPool = useMemo<Subject[]>(() => {
    const keys = Object.keys(yearSyncedQuestions);
    if (keys.length === 0) return subjectsPool;
    return subjectsPool.map((subj) => {
      const synced = yearSyncedQuestions[subj.id];
      if (!synced || synced.length === 0) return subj;
      // Put approved year-synced questions first while keeping existing question bank intact
      const seenTexts = new Set(synced.map((q) => q.text.trim().toLowerCase()));
      const olderRemaining = subj.questions.filter(
        (q) => !seenTexts.has(q.text.trim().toLowerCase())
      );
      return {
        ...subj,
        questions: [...synced, ...olderRemaining],
      };
    });
  }, [subjectsPool, yearSyncedQuestions]);

  const activeYearSubjectMeta = subjectMetaByYear[selectedCbtYear] || {};
  const hasAnyUpdatedNowSubject = useMemo(() => {
    return Object.values(activeYearSubjectMeta).some((meta) =>
      isRecentlyUpdatedTimestamp(meta?.updatedAtMs)
    );
  }, [activeYearSubjectMeta]);
  const activeCurrencyCode = JAMB_CURRENCY_RATES[selectedCurrency.code] ? selectedCurrency.code : 'NGN';
  const curMeta = JAMB_CURRENCY_RATES[activeCurrencyCode];
  const masterPriceNum =
    activeCurrencyCode === 'NGN'
      ? 4000
      : Math.max(1, Math.round((4000 / curMeta.ngnPerUnit) * 100) / 100);
  const masterPriceDisplay = `${curMeta.symbol}${masterPriceNum.toLocaleString(undefined, {
    minimumFractionDigits: activeCurrencyCode === 'NGN' ? 0 : Number.isInteger(masterPriceNum) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;

  const resultStorageKey = `efado_jamb_results_${user?.uid || 'guest'}`;
  const masterPaidStorageKey = `efado_jamb_master_paid_${user?.uid || 'guest'}`;
  
  const [startTime, setStartTime] = useState<number | null>(null);
  const [view, setView] = useState<'mode' | 'seminar' | 'subjects' | 'instructions' | 'exam' | 'results' | 'corrections'>(initialView);
  const [savedResults, setSavedResults] = useState<SavedExamResult[]>(() => {
    try {
      const raw = localStorage.getItem(`efado_jamb_results_${user?.uid || 'guest'}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [resultSavedForCurrentRun, setResultSavedForCurrentRun] = useState(false);

  // Sync saved JAMB exam results from Firestore when signed in
  useEffect(() => {
    const uid = user?.uid || auth.currentUser?.uid;
    if (!uid) return;
    let active = true;
    (async () => {
      try {
        const q = query(collection(db, 'jamb_exam_results'), where('userId', '==', uid));
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const remote = snap.docs
          .map((d) => d.data() as SavedExamResult)
          .filter((item) => item && typeof item.totalScore === 'number');
        if (remote.length > 0) {
          setSavedResults((prev) => {
            const mergedMap = new Map<string, SavedExamResult>();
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
        // Offline or guest fallback uses localStorage cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid, resultStorageKey]);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [seminarSubView, setSeminarSubView] = useState<'PRESENTATION' | 'MATERIALS' | 'AGENDA'>('PRESENTATION');
  const [agendaText, setAgendaText] = useState('');
  const [uploadedMaterials, setUploadedMaterials] = useState<{name: string, type: string, size: string}[]>(() => {
    const saved = localStorage.getItem('efado_uploaded_materials');
    return saved ? JSON.parse(saved) : [
      { name: `EFADO_${examType}_Study_Package.pdf`, type: 'PDF', size: '4.8 MB' },
      { name: `${examType}_Speed_Methods.pptx`, type: 'PPTX', size: '12.4 MB' },
      { name: 'CBT_Shortcut_Guide.xlsx', type: 'Excel', size: '1.2 MB' },
    ];
  });
  const [isRegisteredForWebinar, setIsRegisteredForWebinar] = useState(() => {
    return localStorage.getItem(`efado_webinar_registered_${examType}`) === 'true';
  });
  const [isUserVerified, setIsUserVerified] = useState(() => {
    return localStorage.getItem('efado_user_verified') !== 'false'; // defaults to true for login but can toggle
  });
  const [isWebinarLive, setIsWebinarLive] = useState(false);
  const [webinarCountdown, setWebinarCountdown] = useState(124); // 2 mins warning
  const [referralCode, setReferralCode] = useState(() => {
    return 'EFADO-' + Math.random().toString(36).substr(2, 5).toUpperCase();
  });
  const [referralsCount, setReferralsCount] = useState(() => {
    return Math.floor(Math.random() * 4);
  });
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showGuestWarning, setShowGuestWarning] = useState(false);
  const [credentialsCode, setCredentialsCode] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('efado_uploaded_materials', JSON.stringify(uploadedMaterials));
  }, [uploadedMaterials]);

  useEffect(() => {
    localStorage.setItem(`efado_webinar_registered_${examType}`, isRegisteredForWebinar ? 'true' : 'false');
  }, [isRegisteredForWebinar, examType]);

  useEffect(() => {
    localStorage.setItem('efado_user_verified', isUserVerified ? 'true' : 'false');
  }, [isUserVerified]);

  // Countdown ticking effect
  useEffect(() => {
    const timer = setInterval(() => {
      setWebinarCountdown(prev => {
        if (prev <= 1) {
          setIsWebinarLive(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (sec: number) => {
    if (sec <= 0) return "Webinar is active & streaming!";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleVerifyCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) {
      setVerificationError("Connect to internet to Activate PIN");
      setAuthNotice("Connect to internet to Activate PIN");
      return;
    }
    if (!credentialsCode.trim()) {
      setVerificationError("Verification code or email cannot be empty.");
      return;
    }
    setIsUserVerified(true);
    setVerificationError('');
    setDownloadSuccessToast("Credentials verified successfully! Access status updated to VERIFIED.");
    setTimeout(() => setDownloadSuccessToast(null), 3500);
  };

  const handleSimulatedDownload = (fileName: string) => {
    if (!isUserVerified) {
      setShowGuestWarning(true);
      return;
    }
    if (!isRegisteredForWebinar) {
      alert("Please upgrade to custom strategic duration plan to unlock study materials.");
      return;
    }
    setDownloadSuccessToast(`Secure Link Generated: Downloading ${fileName}...`);
    setTimeout(() => {
      setDownloadSuccessToast(null);
    }, 4000);
  };

  const [showBooking, setShowBooking] = useState(false);
  const [selectedTier, setSelectedTier] = useState<any>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showZoomHub, setShowZoomHub] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newMaterials = Array.from(files).map(file => ({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        type: file.type.split('/')[1].toUpperCase() || 'FILE'
      }));
      setUploadedMaterials(prev => [...prev, ...newMaterials]);
    }
  };

  const handleLockAgenda = () => {
    setAuthNotice("Class lesson list saved!");
  };

  const pricingTiers = [
    { duration: "30 Minutes", price: 1000, color: "bg-emerald-600", light: "bg-emerald-500/10", border: "border-emerald-500/30", text: "text-emerald-400" },
    { duration: "60 Minutes", price: 2000, color: "bg-indigo-600", light: "bg-indigo-500/10", border: "border-indigo-500/30", text: "text-indigo-400" },
    { duration: "1.5 Hours", price: 3000, color: "bg-blue-600", light: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-400" },
    { duration: "2 Hours", price: 4000, color: "bg-purple-600", light: "bg-purple-500/10", border: "border-purple-500/30", text: "text-purple-400" },
    { duration: "3 Hours", price: 5000, color: "bg-rose-600", light: "bg-rose-500/10", border: "border-rose-500/30", text: "text-rose-400" },
  ];

  const handleJoinWebinar = () => {
    setShowZoomHub(true);
  };

  const handleSelectTier = (tier: any) => {
    setSelectedTier(tier);
    setShowPayment(true);
  };
  const [mode, setMode] = useState<Mode>('practice');
  const [isMasterPaid, setIsMasterPaid] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`efado_jamb_master_paid_${user?.uid || 'guest'}`) === 'true';
    } catch {
      return false;
    }
  });
  const [showMasterPayment, setShowMasterPayment] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastAnswerStatus, setLastAnswerStatus] = useState<{
    isCorrect: boolean;
    explanation: string;
    speedTactic?: string;
  } | null>(null);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>(['english']); // English is compulsory
  const [englishSectionFilter, setEnglishSectionFilter] = useState<'all' | 'wounds_to_wings'>('all');
  const [isWoundsNovelOnlyRun, setIsWoundsNovelOnlyRun] = useState(false);
  const [currentExamSubjects, setCurrentExamSubjects] = useState<Subject[]>([]);
  const [currentSubjectIndex, setCurrentSubjectIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [timeLeft, setTimeLeft] = useState(7200); // 2 hours for 4 subjects
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);

  const [pinEval, setPinEval] = useState(() => evaluatePinLicense());
  const [demoRemaining, setDemoRemaining] = useState(() => getDemoRemainingCount());
  const [showEnterPinModal, setShowEnterPinModal] = useState(false);
  const [showBuyPinModal, setShowBuyPinModal] = useState(false);
  const [showPinGateModal, setShowPinGateModal] = useState(false);

  // Sync the 150 Wounds to Wings questions into jamb_english_wounds_to_wings when signed in as Admin
  useEffect(() => {
    if (examType !== 'JAMB' || !isOnline) return;
    const currentEmail = (auth.currentUser?.email || user?.email || '').toLowerCase();
    const isAdminUser = ADMIN_EMAILS_SET.has(currentEmail) || user?.role === 'admin';
    if (!auth.currentUser || !isAdminUser) return;

    let active = true;
    (async () => {
      try {
        const sentinelRef = doc(db, 'jamb_english_wounds_to_wings', 'wtw_q_1150');
        const sentinelSnap = await getDoc(sentinelRef);
        if (!active || sentinelSnap.exists()) return;

        const batch = writeBatch(db);
        const nowIso = new Date().toISOString();
        woundsToWingsQuestions.forEach((q) => {
          const docId = `wtw_q_${q.id}`;
          batch.set(doc(db, 'jamb_english_wounds_to_wings', docId), {
            id: docId,
            docType: 'question',
            exam: 'JAMB',
            subjectId: 'english',
            section: WOUNDS_TO_WINGS_SECTION_TITLE,
            questionNumber: q.id,
            text: q.text,
            options: q.options.slice(0, 4),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            topic: q.topic || WOUNDS_TO_WINGS_SECTION_TITLE,
            updatedAt: nowIso,
          });
        });
        await batch.commit();
      } catch (error) {
        if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
          handleFirestoreError(error, FirestoreOperationType.WRITE, 'jamb_english_wounds_to_wings');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [examType, isOnline, user?.email, user?.role]);

  const refreshPinState = useCallback(() => {
    setPinEval(evaluatePinLicense());
    setDemoRemaining(getDemoRemainingCount());
  }, []);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const renderSimulatorHeader = (currentView: string) => {
    const handleGoBack = () => {
      if (currentView === 'mode') {
        onClose();
      } else if (currentView === 'seminar') {
        setView('mode');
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
      <div className="w-full bg-white/95 backdrop-blur-md border border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 mb-5 rounded-2xl shadow-sm z-40 relative">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={handleGoBack}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-sky-700" />
            <span>Back</span>
          </button>
          
          <span className="text-xs sm:text-sm font-extrabold text-[#0A1D4E]">
            {currentView === 'mode' && 'Choose Your Mode'}
            {currentView === 'seminar' && 'Learn'}
            {currentView === 'subjects' && 'Pick 4 Subjects'}
            {currentView === 'instructions' && 'Start Exam'}
            {currentView === 'exam' && `${examType} Exam`}
            {currentView === 'results' && 'My Result'}
            {currentView === 'corrections' && 'Exam Answers'}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <CurrencySelector allowedCodes={ALLOWED_JAMB_CURRENCY_CODES} />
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

  // --- Handlers ---

  const handleStartExam = (novelOnlyOverride?: boolean) => {
    const runNovelOnly = typeof novelOnlyOverride === 'boolean' ? novelOnlyOverride : isWoundsNovelOnlyRun;
    const latestPin = evaluatePinLicense();
    const latestDemoRemaining = getDemoRemainingCount();
    setPinEval(latestPin);
    setDemoRemaining(latestDemoRemaining);

    if (!latestPin.isActive) {
      if (mode !== 'practice' && !(mode === 'master' && isMasterPaid)) {
        setShowPinGateModal(true);
        return;
      }
      if (mode === 'practice' && latestDemoRemaining <= 0) {
        setShowPinGateModal(true);
        return;
      }
    }

    const pickedSubjects = runNovelOnly
      ? effectiveSubjectsPool.filter((s) => s.id === 'english')
      : effectiveSubjectsPool.filter((s) => selectedSubjectIds.includes(s.id));
    const demoCapTotal = !latestPin.isActive && mode === 'practice' ? latestDemoRemaining : null;

    const subjects = pickedSubjects.map((s, idx) => {
      // Practice (active PIN): 5 per 4 subjects = 20 questions total (No timer, instant explanation + speed tactic)
      // Free Demo (no active PIN): capped strictly across picked subjects up to demoRemaining (max 10 questions free)
      // Likely Repeated: 10 per 4 subjects = 40 questions total (30 mins, prioritizes likelyRepeated topics)
      // CBT Mock (master): Real JAMB structure (60 for English, 40 for others = 180 total, 2 hours)
      // Wounds to Wings Novel-only run (English ONLY): all 150 Wounds to Wings questions
      let targetCount =
        runNovelOnly && s.id === 'english'
          ? woundsToWingsQuestions.length
          : mode === 'practice'
          ? 5
          : mode === 'likely_repeated'
          ? 10
          : s.id === 'english'
          ? 60
          : 40;

      if (demoCapTotal !== null) {
        const baseShare = Math.floor(demoCapTotal / pickedSubjects.length);
        const extra = idx < (demoCapTotal % pickedSubjects.length) ? 1 : 0;
        targetCount = baseShare + extra;
      }

      let pool = [...s.questions];
      const useWoundsOnlyFilter =
        examType === 'JAMB' && s.id === 'english' && (runNovelOnly || englishSectionFilter === 'wounds_to_wings');

      if (useWoundsOnlyFilter) {
        const novelPool = pool.filter((q) => q.topic === WOUNDS_TO_WINGS_SECTION_TITLE);
        pool = (novelPool.length > 0 ? novelPool : woundsToWingsQuestions).sort(() => Math.random() - 0.5);
      } else if (examType === 'JAMB' && s.id === 'english' && mode === 'master') {
        // Real JAMB English mock combines standard English topics + Wounds to Wings novel questions
        const novelSubset = pool
          .filter((q) => q.topic === WOUNDS_TO_WINGS_SECTION_TITLE)
          .sort(() => Math.random() - 0.5)
          .slice(0, 12);
        const standardSubset = pool
          .filter((q) => q.topic !== WOUNDS_TO_WINGS_SECTION_TITLE)
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.max(0, targetCount - novelSubset.length));
        pool = [...standardSubset, ...novelSubset].sort(() => Math.random() - 0.5);
      } else if (mode === 'likely_repeated') {
        const tagged = pool.filter(q => q.likelyRepeated).sort(() => Math.random() - 0.5);
        const others = pool.filter(q => !q.likelyRepeated).sort(() => Math.random() - 0.5);
        pool = [...tagged, ...others];
      } else {
        pool = pool.sort(() => Math.random() - 0.5);
      }

      const rawSelected = pool.slice(0, Math.min(targetCount, pool.length));
      // Shuffle options A-D in JAMB English CBT while remapping correctAnswer accurately
      const selectedQuestions =
        examType === 'JAMB' && s.id === 'english'
          ? rawSelected.map((q) => shuffleQuestionOptions(q))
          : rawSelected;

      return {
        ...s,
        questions: selectedQuestions
      };
    }).filter((s) => s.questions.length > 0);

    if (subjects.length === 0) {
      setShowPinGateModal(true);
      return;
    }

    setIsWoundsNovelOnlyRun(runNovelOnly);
    setCurrentExamSubjects(subjects);
    setCurrentSubjectIndex(0);
    setCurrentQuestionIndex(0);
    setResultSavedForCurrentRun(false);
    setView('exam');
    setStartTime(Date.now());
    // Timer for English remains the same (40 mins for solo English CBT Mock, 2 hrs for full 4-subject Mock, 30 mins Likely Repeated, 0 Practice)
    const nextTimerSeconds =
      mode === 'practice'
        ? 0
        : mode === 'likely_repeated'
        ? 1800
        : runNovelOnly
        ? 2400
        : 7200;
    setTimeLeft(nextTimerSeconds);
    setIsAutoSubmitting(false);
    setShowFeedback(false);
    setLastAnswerStatus(null);

    const initialAnswers: UserAnswers = {};
    subjects.forEach(s => {
      initialAnswers[s.id] = {};
    });
    setUserAnswers(initialAnswers);
  };

  const handleModeSelect = (m: Mode) => {
    setAuthNotice(null);
    const latestPin = evaluatePinLicense();
    const latestDemo = getDemoRemainingCount();
    setPinEval(latestPin);
    setDemoRemaining(latestDemo);
    setMode(m);

    if (latestPin.isActive) {
      // Verified PIN unlocks all modes OFFLINE until expiration
      setView('subjects');
      return;
    }

    if (m === 'practice') {
      if (latestDemo <= 0) {
        setAuthNotice('To unlock all 4,800 Questions, Enter PIN.');
        setShowPinGateModal(true);
        return;
      }
      setView('subjects');
      return;
    }

    if (m === 'likely_repeated') {
      setAuthNotice('To unlock all 4,800 Questions, Enter PIN.');
      setShowPinGateModal(true);
      return;
    }

    if (m === 'master' && !isMasterPaid) {
      if (!isOnline) {
        setAuthNotice('Connect to internet to Activate PIN');
        setShowPinGateModal(true);
        return;
      }
      setAuthNotice('To unlock all 4,800 Questions, Enter PIN.');
      setShowPinGateModal(true);
      return;
    } else {
      setView('subjects');
    }
  };

  const toggleSubject = (sid: string) => {
    if (sid === 'english') return; // Cannot deselect english
    if (selectedSubjectIds.includes(sid)) {
      setSelectedSubjectIds(prev => prev.filter(id => id !== sid));
    } else if (selectedSubjectIds.length < 4) {
      setSelectedSubjectIds(prev => [...prev, sid]);
    }
  };

  const handleAnswer = (optionIdx: number) => {
    if (showFeedback) return; // Prevent double answering in feedback mode

    const activeSubject = currentExamSubjects[currentSubjectIndex];
    const activeQuestion = activeSubject.questions[currentQuestionIndex];
    const activeSubjectId = activeSubject.id;
    const alreadyAnswered = userAnswers[activeSubjectId]?.[currentQuestionIndex] !== undefined;

    setUserAnswers(prev => ({
      ...prev,
      [activeSubjectId]: {
        ...prev[activeSubjectId],
        [currentQuestionIndex]: optionIdx
      }
    }));

    if (!pinEval.isActive && !alreadyAnswered) {
      const nextUsed = incrementDemoUsedCount(1);
      setDemoRemaining(Math.max(0, DEMO_FREE_QUESTION_LIMIT - nextUsed));
    }

    if (mode === 'practice') {
      setLastAnswerStatus({
        isCorrect: optionIdx === activeQuestion.correctAnswer,
        explanation: activeQuestion.explanation || "Detailed analysis not available for this unit.",
        speedTactic: activeQuestion.speedTactic
      });
      setShowFeedback(true);
    }
  };

  const nextQuestion = useCallback(() => {
    const activeSubject = currentExamSubjects[currentSubjectIndex];
    if (currentQuestionIndex < activeSubject.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (currentSubjectIndex < currentExamSubjects.length - 1) {
      setCurrentSubjectIndex(prev => prev + 1);
      setCurrentQuestionIndex(0);
    }
  }, [currentExamSubjects, currentSubjectIndex, currentQuestionIndex]);

  const prevQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else if (currentSubjectIndex > 0) {
      setCurrentSubjectIndex(prev => prev - 1);
      const prevSubject = currentExamSubjects[currentSubjectIndex - 1];
      setCurrentQuestionIndex(prevSubject.questions.length - 1);
    }
  }, [currentExamSubjects, currentSubjectIndex, currentQuestionIndex]);

  // --- Timer Effect ---
  useEffect(() => {
    if (view === 'exam' && mode !== 'practice' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsAutoSubmitting(true);
            setTimeout(() => {
              setView('results');
              setIsAutoSubmitting(false);
            }, 3000);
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

  // --- Keyboard Shortcuts ---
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
        const idx = parseInt(key) - 1;
        if (idx < currentExamSubjects.length) {
          setCurrentSubjectIndex(idx);
          setCurrentQuestionIndex(0);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, handleAnswer, nextQuestion, prevQuestion, currentExamSubjects.length]);

  // --- Render Helpers ---

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h.toString().padStart(2, '0') + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const calculateScore = () => {
    const maxScore = 400; // JAMB standard max
    let correctCount = 0;
    let totalQuestions = 0;
    const subjectScores: { [name: string]: { correct: number; total: number; score: number } } = {};

    currentExamSubjects.forEach(subject => {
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
      
      // JAMB sub-score (scale to 100 for each subject)
      const subPercentage = subTotal > 0 ? subCorrect / subTotal : 0;
      subjectScores[subject.name] = { 
        correct: subCorrect, 
        total: subTotal,
        score: Math.round(subPercentage * 100)
      };
    });

    const totalScore = Object.values(subjectScores).reduce((acc, curr) => acc + curr.score, 0);
    return { totalScore, correctCount, totalQuestions, subjectScores };
  };

  // --- Views ---

  const saveCurrentExamResult = useCallback(() => {
    if (resultSavedForCurrentRun || currentExamSubjects.length === 0) return;
    const computed = calculateScore();
    const entry: SavedExamResult = {
      id: `res_${Date.now()}`,
      examType,
      mode,
      totalScore: computed.totalScore,
      correctCount: computed.correctCount,
      totalQuestions: computed.totalQuestions,
      date: new Date().toISOString(),
      subjectScores: computed.subjectScores
    };
    setSavedResults(prev => {
      const updated = [entry, ...prev].slice(0, 15);
      try {
        localStorage.setItem(resultStorageKey, JSON.stringify(updated));
      } catch {
        // Ignore storage quota issues
      }
      return updated;
    });
    if (auth.currentUser) {
      setDoc(doc(db, 'jamb_exam_results', entry.id), {
        ...entry,
        userId: auth.currentUser.uid
      }).catch(() => {});

      if (examType === 'JAMB') {
        const englishRun = currentExamSubjects.find((s) => s.id === 'english');
        if (englishRun) {
          const engAnswers = userAnswers[englishRun.id] || {};
          let woundsTotal = 0;
          let woundsCorrect = 0;
          englishRun.questions.forEach((q, idx) => {
            if (q.topic === WOUNDS_TO_WINGS_SECTION_TITLE) {
              woundsTotal++;
              if (engAnswers[idx] === q.correctAnswer) {
                woundsCorrect++;
              }
            }
          });
          if (woundsTotal > 0 && isOnline) {
            const uid = auth.currentUser.uid;
            const wtwId = `wtw_att_${Date.now()}_${uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8)}`;
            const englishScore = computed.subjectScores[englishRun.name]?.score ?? 0;
            setDoc(doc(db, 'jamb_english_wounds_to_wings', wtwId), {
              id: wtwId,
              docType: 'attempt',
              exam: 'JAMB',
              subjectId: 'english',
              section: WOUNDS_TO_WINGS_SECTION_TITLE,
              userId: uid,
              mode,
              woundsCorrect,
              woundsTotal,
              englishScore,
              totalScore: computed.totalScore,
              date: entry.date,
            }).catch((error) => {
              if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
                handleFirestoreError(error, FirestoreOperationType.CREATE, 'jamb_english_wounds_to_wings');
              }
            });
          }
        }
      }
    }
    setResultSavedForCurrentRun(true);
  }, [resultSavedForCurrentRun, currentExamSubjects, examType, isOnline, mode, resultStorageKey, userAnswers]);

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
        className="min-h-screen bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] flex flex-col overflow-y-auto"
      >
        <div
          className="pointer-events-none fixed inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, rgba(255,255,255,0.85) 0%, transparent 45%), radial-gradient(circle at 85% 75%, rgba(186,230,253,0.75) 0%, transparent 50%)'
          }}
        />

        {/* Top Bar + Offline Mode Indicator + Corner Menus */}
        <header className="relative z-10 w-full max-w-2xl mx-auto px-4 pt-4 pb-2 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/90 border border-sky-200 text-[#0A1D4E] hover:bg-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2">
              {!isOnline && (
                <span className="px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#78350F] text-xs font-black">
                  You are OFFLINE - Practice Mode
                </span>
              )}
              <CurrencySelector allowedCodes={ALLOWED_JAMB_CURRENCY_CODES} />
            </div>
          </div>

          <EfadoJambCornerMenus
            isOnline={isOnline}
            onNotice={(msg) => setAuthNotice(msg)}
            compact
          />
        </header>

        {/* Main Content: Choose Your Mode (Picture 2 Right Screen) */}
        <main className="relative z-10 flex-1 w-full max-w-md mx-auto px-5 pt-3 pb-10 flex flex-col justify-center">
          <div className="text-center mb-4 space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#0A1D4E]">
              Choose Your Mode
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-600">
              {isOnline ? 'Pick how you want to practice' : 'You are OFFLINE - Practice Mode (4,800 Questions Ready)'}
            </p>
          </div>

          {/* CBT Exam Year Selector: Core Bank (2016-2026 + 2027 LATEST) + Hidden Archive Bank (1978-2015) */}
          <div className="mb-4 rounded-2xl bg-white/95 border border-sky-200 px-3.5 py-3 shadow-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#0A1D4E] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0A49C6]" />
                <span>Exam Year</span>
              </span>
              {hasAnyUpdatedNowSubject && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-black">
                  {selectedCbtYear} — Updated Just Now
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {availableYears.map((yr) => {
                const isSelected = selectedCbtYear === yr;
                const isLatestNew = yr === latestApprovedYear && Number(yr) >= 2027;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedCbtYear(yr)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0A1D4E] text-white shadow-sm'
                        : 'bg-sky-50 text-[#0A1D4E] border border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    <span>{yr}</span>
                    {isLatestNew && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FDE047] text-[#0A4D2E] text-[9px] font-black">
                        LATEST
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedCbtYear === '2027' && (
              <p className="text-[11px] font-extrabold text-[#0A4D2E] bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
                {YEAR_2027_PRACTICE_LABEL}
              </p>
            )}

            <div className="pt-1 border-t border-sky-100">
              <button
                type="button"
                onClick={() => setShowOlderYearsArchive((v) => !v)}
                className="text-[11px] font-black text-[#0A49C6] hover:text-[#083BA3] underline-offset-2 hover:underline cursor-pointer"
              >
                {showOlderYearsArchive
                  ? 'Hide Older Years (1978–2015)'
                  : 'Practice Older Years (1978–2015)'}
              </button>

              {showOlderYearsArchive && (
                <div className="mt-2 flex flex-wrap gap-1 max-h-28 overflow-y-auto p-2 rounded-xl bg-sky-50/80 border border-sky-200">
                  {CBT_ARCHIVE_YEARS.map((yr) => {
                    const isSelected = selectedCbtYear === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setSelectedCbtYear(yr)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0A1D4E] text-white shadow-sm'
                            : 'bg-white text-[#0A1D4E] border border-sky-200 hover:bg-sky-100'
                        }`}
                      >
                        {yr}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {authNotice && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
              <span>{authNotice}</span>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="text-amber-700 hover:text-amber-900 font-black"
              >
                ×
              </button>
            </div>
          )}

          {/* PIN Access / Expiry Warning / Free Demo Card */}
          <div className="mb-4">
            {pinEval.isActive ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 space-y-2">
                <p className="text-xs font-black text-emerald-950">
                  Welcome {pinEval.activation?.name}. Your PIN is active until {pinEval.formattedExpiry}. Jamb Made Easy!
                </p>
                {pinEval.isExpiringSoon && (
                  <div className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-amber-950 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      Your PIN expires in {pinEval.timeRemainingLabel}. Renew to continue practicing.
                    </span>
                    <button
                      type="button"
                      onClick={handleOpenBuyPin}
                      className="px-2.5 py-1 rounded-lg bg-amber-700 text-white text-[11px] font-black cursor-pointer"
                    >
                      BUY JAMB PIN
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-white border-2 border-[#0A4D2E]/30 px-4 py-3.5 shadow-sm space-y-2.5">
                <p className="text-xs font-black text-[#0A1D4E]">
                  {pinEval.isExpired
                    ? 'This PIN has expired. Buy new PIN.'
                    : `Free Demo: ${demoRemaining} / ${DEMO_FREE_QUESTION_LIMIT} questions free — To unlock all 4,800 Questions, Enter PIN.`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEnterPinModal(true)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#FDE047]" />
                    <span>ENTER PIN TO ACTIVATE</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenBuyPin}
                    className="py-2.5 px-3 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] text-xs font-black cursor-pointer"
                  >
                    BUY JAMB PIN
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 sm:space-y-5">
            {/* Mode 1: PRACTICE MODE - FREE */}
            <div className="rounded-[1.75rem] bg-[#BEF4B8] border border-[#9CEB94] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#0D3B26] tracking-tight">
                  {pinEval.isActive ? 'PRACTICE MODE' : 'PRACTICE MODE - DEMO'}
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-white/80 text-[#0D3B26] text-[11px] font-black shrink-0">
                  NO TIMER
                </span>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  pinEval.isActive ? '20 Questions (5 per subject)' : `Free Demo: ${demoRemaining} questions left (10 free total)`,
                  'No Timer — learn at your own pace',
                  'Full Explanation & Speed Tactic after every answer'
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#11422C]">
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
                {pinEval.isActive ? 'START PRACTICE' : demoRemaining > 0 ? `START FREE DEMO (${demoRemaining} LEFT)` : 'ENTER PIN TO UNLOCK'}
              </button>
            </div>

            {/* Mode 2: LIKELY REPEATED MODE */}
            <div className="rounded-[1.75rem] bg-[#FDE68A] border border-[#F59E0B]/50 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#78350F] tracking-tight">
                  🔥 LIKELY REPEATED
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-[#B45309] text-white text-[10px] font-black shrink-0">
                  {pinEval.isActive ? 'HIGH CHANCE' : 'PIN REQUIRED'}
                </span>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  '40 Questions (10 per subject)',
                  '30 Minutes Timed',
                  `Only high-repeat topics ${examType} asks every year`
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#78350F]">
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
                {pinEval.isActive ? 'START LIKELY REPEATED' : 'ENTER PIN TO UNLOCK'}
              </button>
            </div>

            {/* Mode 3: CBT MOCK MODE - MASTER */}
            <div className="rounded-[1.75rem] bg-[#AFCBFF] border border-[#8EB4FB] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#0A1D4E] tracking-tight">
                  CBT MOCK (180 Qs)
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-white/80 text-[#0A1D4E] text-[11px] font-black shrink-0">
                  {pinEval.isActive ? 'PIN ACTIVE' : `REAL ${examType}`}
                </span>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  '180 Questions (English 60, Others 40 each)',
                  '2 Hours Timed',
                  'Result & full review at the end'
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#13295E]">
                    <CheckCircle2 className="w-5 h-5 text-[#223E80] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleModeSelect('master')}
                className="w-full min-h-[50px] py-3 px-5 rounded-xl bg-[#0A49C6] hover:bg-[#083BA3] text-white text-base font-black tracking-wide shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                {pinEval.isActive || isMasterPaid ? 'START CBT MOCK' : 'ENTER PIN TO ACTIVATE'}
              </button>
            </div>
          </div>
        </main>

        <AnimatePresence>
          {showMasterPayment && user && (
            <JambPaymentPortal
              user={user}
              initialMode="master"
              onPaymentSuccess={() => {
                setIsMasterPaid(true);
                try {
                  localStorage.setItem(masterPaidStorageKey, 'true');
                } catch {}
                setShowMasterPayment(false);
                setView('subjects');
              }}
              onClose={() => setShowMasterPayment(false)}
            />
          )}
        </AnimatePresence>

        {showPinGateModal && (
          <div className="fixed inset-0 z-[125] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center">
            <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#0A4D2E]/10 text-[#0A4D2E] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-[#0A1D4E]">
                {pinEval.isExpired ? 'This PIN has expired. Buy new PIN.' : 'To unlock all 4,800 Questions, Enter PIN.'}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                {!isOnline
                  ? 'Connect to internet to Activate PIN. After PIN is verified once, you can practice offline until it expires.'
                  : 'Activate your Single PIN or Centre PIN once online to unlock all 4,800 questions across Practice, Likely Repeated, and 180-question CBT Mock.'}
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    setShowEnterPinModal(true);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white font-black text-sm cursor-pointer"
                >
                  ENTER PIN TO ACTIVATE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    handleOpenBuyPin();
                  }}
                  className="w-full py-3 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] font-black text-sm cursor-pointer"
                >
                  BUY JAMB PIN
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

        <EnterPinModal
          isOpen={showEnterPinModal}
          onClose={() => setShowEnterPinModal(false)}
          onActivated={() => {
            refreshPinState();
            setAuthNotice(null);
          }}
          onOpenBuyPin={handleOpenBuyPin}
          defaultName={user?.displayName && user.displayName !== 'JAMB Student' ? user.displayName : ''}
        />

        <BuyNewPinModal
          isOpen={showBuyPinModal}
          onClose={() => setShowBuyPinModal(false)}
          onOpenEnterPin={() => setShowEnterPinModal(true)}
          onOpenPaystackBuyPin={handleOpenBuyPin}
        />
      </motion.div>
    );
  }

  if (view === 'seminar') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-[#0F172A] p-4 md:p-8 flex flex-col items-center overflow-y-auto no-scrollbar relative">
        
        {/* Toast Notification */}
        <AnimatePresence>
          {downloadSuccessToast && (
            <motion.div 
              initial={{ opacity: 0, y: -50 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -50 }}
              className="fixed top-6 z-[1000] px-6 py-4 bg-emerald-600 text-white rounded-2xl shadow-2xl border border-emerald-400/30 text-xs font-black uppercase tracking-widest flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-white" />
              {downloadSuccessToast}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-5xl w-full">
          {renderSimulatorHeader('seminar')}
          
          {/* Top Banner: Verification Status & Access Level Control */}
          <div className="mb-8 p-4 rounded-3xl bg-slate-900/40 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isUserVerified ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-bounce'}`} />
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Access Authenticator: </span>
                <span className={`text-[10px] font-black uppercase tracking-widest ${isUserVerified ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isUserVerified ? `VERIFIED STUDENT (${user?.email || 'EFADO-CANDIDATE'})` : 'GUEST STATUS (LIMITED TRIAL)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowGuideModal(true)}
                className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
              >
                Candidate Operational Guide
              </button>
              
              {isUserVerified ? (
                <button 
                  onClick={() => setIsUserVerified(false)}
                  className="px-4 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  Continue As Guest
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-white/5">
                  <input 
                    type="text" 
                    placeholder="Enter Student PIN or Email..." 
                    value={credentialsCode}
                    onChange={(e) => setCredentialsCode(e.target.value)}
                    className="bg-transparent border-none text-[10px] font-black text-white uppercase placeholder:text-slate-700 w-44 tracking-widest focus:ring-0 p-1"
                  />
                  <button 
                    onClick={() => {
                      if (!isOnline) {
                        setVerificationError('Connect to internet to Activate PIN');
                        setDownloadSuccessToast('Connect to internet to Activate PIN');
                        setTimeout(() => setDownloadSuccessToast(null), 4000);
                        return;
                      }
                      setIsUserVerified(true);
                      setDownloadSuccessToast("Webinar Student Credentials Authorized! Full access granted.");
                      setTimeout(() => setDownloadSuccessToast(null), 3500);
                    }}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                  >
                    Verify PIN
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Countdown & Live Status Block */}
          <div className="mb-10 w-full p-8 bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/20 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-indigo-600/20 rounded-2xl flex items-center justify-center border border-indigo-500/30">
                <Clock className="w-7 h-7 text-indigo-400 animate-spin" style={{ animationDuration: '60s' }} />
              </div>
              <div>
                <span className="text-[10px] font-black tracking-widest text-[#a5b4fc] uppercase">EFADO LIVE WEBINAR POOL</span>
                <h3 className="text-xl font-black text-white uppercase tracking-tighter mt-1">
                  {isWebinarLive ? 'STATION STREAM IS ONLINE' : 'Strategic Broadcast Briefing Pending'}
                </h3>
              </div>
            </div>

            <div className="text-center md:text-right">
              {isWebinarLive ? (
                <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 px-5 py-3 rounded-2xl text-emerald-400 uppercase text-[10px] font-black tracking-widest">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" /> Live Streaming Active!
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Countdown to Live Segment</p>
                  <p className="text-3xl font-mono font-black text-indigo-300 tracking-wider">
                    {formatCountdown(webinarCountdown)}
                  </p>
                  <button 
                    onClick={() => {
                      setIsWebinarLive(true);
                      setWebinarCountdown(0);
                    }}
                    className="text-[8px] font-black text-emerald-400 hover:text-emerald-300 uppercase underline tracking-widest block text-right w-full"
                  >
                    (Simulate Countdown Trigger Done)
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setView('mode')}
                className="p-3 bg-white/5 border border-white/5 rounded-2xl text-slate-400 hover:text-white transition-all shadow-xl"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase">{currentExamConfig.seminarTitle}</h2>
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] flex items-center gap-2">
                  <ShieldAlert className="w-3 h-3" /> Strategic Success Protocols Active
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-white/5 p-1.5 rounded-2xl">
              <button 
                onClick={() => setSeminarSubView('PRESENTATION')}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${seminarSubView === 'PRESENTATION' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white'}`}
              >
                Presentation
              </button>
              <button 
                onClick={() => setSeminarSubView('AGENDA')}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${seminarSubView === 'AGENDA' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white'}`}
              >
                Agenda
              </button>
              <button 
                onClick={() => setSeminarSubView('MATERIALS')}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${seminarSubView === 'MATERIALS' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white'}`}
              >
                Materials
              </button>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              <AnimatePresence>
                {isRegisteredForWebinar ? (
                  <motion.button
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={handleJoinWebinar}
                    className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
                  >
                    <Video className="w-4 h-4" /> Join Live EFADO Zoom Class
                  </motion.button>
                ) : (
                  <div className="hidden md:flex items-center gap-3 px-6 py-3 bg-rose-600/10 border border-rose-500/25 rounded-2xl">
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse shadow-lg shadow-rose-500/50" />
                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest italic">Duration Selection Required</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2 space-y-12">
              {seminarSubView === 'PRESENTATION' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  {/* Slide 1 */}
                  <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                          <Target className="w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">01. Study Goals</h3>
                      </div>
                      <div className="space-y-6">
                        <p className="text-lg text-slate-300 leading-relaxed font-medium">
                          Success in {examType} takes smart preparation, calm focus, and knowing how to use the CBT screen well.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="p-6 bg-slate-950 rounded-2xl border border-white/5 shadow-2xl">
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Key Targets</h4>
                            {[
                              { l: "Question Speed", v: "40s / Question" },
                              { l: "Accuracy", v: "90% Target" },
                              { l: "Focus", v: "Stay Calm" }
                            ].map((idx, i) => (
                              <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-xl mb-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">{idx.l}</span>
                                <span className="text-[10px] font-black text-white">{idx.v}</span>
                              </div>
                            ))}
                          </div>
                          <div className="p-6 bg-indigo-600/10 rounded-2xl border border-indigo-500/20 flex flex-col justify-center text-center">
                            <p className="text-sm text-indigo-200 font-bold italic mb-2">"Practice daily to build speed and confidence."</p>
                            <div className="h-1 w-12 bg-indigo-500 mx-auto rounded-full" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Slide 2 */}
                  <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
                          <Clock className="w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">02. Time Plan</h3>
                      </div>
                      <div className="space-y-8">
                        <p className="text-lg text-slate-300 leading-relaxed font-medium">
                          Manage your {examType} clock wisely so you answer all 180 questions before time runs out.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { t: "English", d: "40 Mins", p: "33%" },
                            { t: "Other 3", d: "25 Mins ea.", p: "20%" },
                            { t: "Review", d: "5 Mins", p: "4%" }
                          ].map((box, i) => (
                            <div key={i} className="p-6 bg-slate-950 border border-white/5 rounded-3xl text-center hover:border-emerald-500/30 transition-all">
                              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{box.t}</h4>
                              <p className="text-2xl font-black text-white tracking-tighter italic mb-1">{box.d}</p>
                              <div className="text-[8px] font-black text-emerald-500 uppercase tracking-wider">Time Share: {box.p}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Slide 3 */}
                  <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-xl shadow-amber-500/20">
                          <Keyboard className="w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">03. Easy Controls</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                          <p className="text-slate-300 font-medium leading-relaxed">
                            Use simple buttons or keyboard keys to move fast between questions.
                          </p>
                          <div className="space-y-2">
                            {[
                              { k: "A, B, C, D", v: "Pick Answer" },
                              { k: "N & P", v: "Next / Previous" },
                              { k: "S", v: "Submit Exam" }
                            ].map((kb, i) => (
                              <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                                <span className="text-[10px] font-black text-indigo-400 tracking-widest">{kb.k}</span>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">{kb.v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden shadow-2xl">
                          <h4 className="text-[10px] font-black uppercase tracking-widest mb-6 border-b border-white/20 pb-4">Skip & Come Back</h4>
                          <p className="text-xs font-medium leading-relaxed italic mb-8 relative z-10">
                            "Never spend too long on one hard question. Tap Next, finish easier questions first, then tap the question number to come back."
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}

              {seminarSubView === 'AGENDA' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12">
                    <div className="flex items-center gap-4 mb-8">
                       <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                         <Settings className="w-6 h-6" />
                       </div>
                       <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Seminar Notes</h3>
                    </div>
                    <div className="space-y-6">
                      <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Type your class plan for the {examType} seminar here.</p>
                      <textarea 
                        value={agendaText}
                        onChange={(e) => setAgendaText(e.target.value)}
                        placeholder="1. Introduction to EFADO CBT&#10;2. Beginner vs Master Mode&#10;3. Subject Tips&#10;4. Q&A..."
                        className="w-full h-80 bg-slate-950 border border-white/10 rounded-3xl p-8 text-white font-mono text-sm focus:ring-2 focus:ring-indigo-600 transition-all placeholder:opacity-30"
                      />
                      <div className="flex justify-end">
                        <button 
                          onClick={handleLockAgenda}
                          className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all"
                        >
                          Save Notes
                        </button>
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}

              {seminarSubView === 'MATERIALS' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12">
                    <div className="flex items-center gap-4 mb-8">
                       <div className="w-12 h-12 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-rose-500/20">
                         <FileText className="w-6 h-6" />
                       </div>
                       <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Strategic Materials Hub</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        multiple 
                        className="hidden" 
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-10 bg-slate-950 border-2 border-dashed border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center group hover:border-indigo-600/50 transition-all"
                      >
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <Plus className="w-8 h-8 text-slate-500 group-hover:text-indigo-400" />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Study Files</span>
                      </button>
                      
                      <div className="p-8 bg-indigo-600/5 border border-indigo-500/20 rounded-[2.5rem] flex flex-col justify-center">
                        <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Supported Protocals</h4>
                        <ul className="space-y-3">
                          {['PDF Study Guides', 'Slide Decks (PPTX)', 'Video Briefings (MP4)', 'Excel Trackers'].map((type, i) => (
                            <li key={i} className="flex items-center gap-3 text-[10px] font-black text-white uppercase tracking-tighter">
                              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" /> {type}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4">
                       <div className="flex items-center justify-between px-1">
                          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Deployed Materials</h4>
                          <span className={`text-[9px] font-black uppercase tracking-widest ${isRegisteredForWebinar ? 'text-emerald-400' : 'text-amber-500'}`}>
                            {isRegisteredForWebinar ? '✓ All Resources Unlocked' : '🔒 Registered Duration Access Only'}
                          </span>
                       </div>
                       {uploadedMaterials.length === 0 ? (
                         <div className="py-20 text-center bg-slate-950 rounded-[2.5rem] border border-white/5">
                            <BookOpen className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">No materials deployed yet.</p>
                         </div>
                       ) : (
                         <div className="space-y-3">
                            {uploadedMaterials.map((mat, i) => (
                              <div key={i} className="p-6 bg-slate-950 border border-white/5 rounded-3xl flex items-center justify-between group hover:border-indigo-500/30 transition-all">
                                <div className="flex items-center gap-6">
                                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-[10px]">
                                    {mat.type}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-black text-white italic tracking-tighter mb-1">{mat.name}</p>
                                      {!isRegisteredForWebinar && <Lock className="w-3.5 h-3.5 text-rose-500" />}
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{mat.size}</p>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => setUploadedMaterials(prev => prev.filter((_, idx) => idx !== i))}
                                  className="p-3 text-slate-600 hover:text-rose-500 transition-colors"
                                >
                                  <XCircle className="w-5 h-5" />
                                </button>
                              </div>
                            ))}
                         </div>
                       )}
                    </div>
                  </section>
                </motion.div>
              )}
            </div>

            {/* Live Webinar Booking Sidebar */}
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-900/80 border-2 border-indigo-500/20 rounded-[3rem] p-8 sticky top-6 shadow-2xl backdrop-blur-xl"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                    <Video className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white italic uppercase tracking-tighter">Live Session</h3>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Connect to Zoom Hub</p>
                  </div>
                </div>

                {!isRegisteredForWebinar ? (
                  <div className="space-y-6">
                    <p className="text-xs text-slate-400 font-bold leading-relaxed uppercase tracking-wider italic">
                      Join a live interactive class with our teachers to practice and ask questions.
                    </p>
                    
                    <div className="space-y-3">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Class Duration Plans</p>
                      {pricingTiers.map((tier, i) => (
                        <motion.button
                          key={i}
                          whileHover={{ x: 5 }}
                          onClick={() => handleSelectTier(tier)}
                          className={`w-full p-4 rounded-2xl flex items-center justify-between border-2 transition-all group ${tier.light} ${tier.border} hover:border-indigo-500/50`}
                        >
                          <div className="text-left">
                            <p className="text-[10px] font-black text-white uppercase tracking-tighter">{tier.duration}</p>
                            <p className={`text-[8px] font-black uppercase tracking-widest opacity-60 ${tier.text}`}>Live Class Access</p>
                          </div>
                          <div className="text-right">
                             <p className="text-sm font-black text-white italic">₦{tier.price.toLocaleString()}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-3 mb-3">
                         <ShieldCheck className="w-4 h-4 text-emerald-400" />
                         <span className="text-[10px] font-black text-white uppercase tracking-widest">EFADO Verified</span>
                      </div>
                      <p className="text-[8px] text-slate-500 font-bold leading-relaxed uppercase italic">
                        Access codes are saved to your account right after Paystack payment.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 py-4">
                    <div className="text-center p-8 bg-emerald-600/10 border-2 border-emerald-500/20 rounded-[2.5rem] relative overflow-hidden">
                       <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                       <h4 className="text-lg font-black text-white italic uppercase tracking-tighter">Status: Active</h4>
                       <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-1">Live Class Ready</p>
                    </div>

                    <button 
                      onClick={handleJoinWebinar}
                      className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:scale-[1.02] transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4" /> Join EFADO Zoom Hub
                    </button>

                    <div className="flex items-center gap-2 justify-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                       <Users className="w-4 h-4" /> 124 Patrons In Hub
                    </div>
                  </div>
                )}
              </motion.div>

              <div className="p-8 bg-slate-900/50 border border-indigo-500/15 rounded-[2.5rem] space-y-6">
                 <div className="flex items-center gap-3">
                    <Share2 className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Share & Invite Tracker</span>
                 </div>
                 
                 <div className="space-y-4">
                    <div>
                      <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider block mb-1">Your Personal Invitation Link</span>
                      <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-white/5">
                        <span className="text-[10px] font-mono text-indigo-300 select-all overflow-hidden text-ellipsis truncate w-full">
                          https://efado.com/seminar?ref={referralCode}
                        </span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(`https://efado.com/seminar?ref=${referralCode}`);
                            alert("Copied custom candidate registration link with reference code: " + referralCode + "!");
                          }}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[8px] uppercase tracking-widest rounded-lg transition-colors"
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 text-center">
                        <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Candidates Joined</span>
                        <div className="flex items-center justify-center gap-1.5 mt-1">
                          <Users className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-sm font-black text-white">{referralsCount}</span>
                        </div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 text-center">
                        <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Discount Gained</span>
                        <div className="flex items-center justify-center gap-1 mt-1">
                          <Coins className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-sm font-black text-emerald-400">₦{(referralsCount * 1000).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <a 
                        href={`https://wa.me/?text=Hi%2C%20I%20am%20preparing%20for%20the%20upcoming%20JAMB%2FWAEC%20Webinar%20Class%20on%20EFADO%20Education%20Hub.%20Join%20using%20my%20link%20to%20get%20access%3A%20https%3A%2F%2Fefado.com%2Fseminar%3Fref%3D${referralCode}`}
                        target="_blank" 
                        rel="noreferrer"
                        className="flex-1 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 text-[8px] font-black uppercase tracking-widest text-center transition-all"
                      >
                        WhatsApp
                      </a>
                      <a 
                        href={`https://t.me/share/url?url=https%3A%2F%2Fefado.com%2Fseminar%3Fref%3D${referralCode}&text=Join%20the%20upcoming%20EFADO%20strategic%20CBT%20seminar!`}
                        target="_blank" 
                        rel="noreferrer"
                        className="flex-1 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-indigo-500/20 text-[8px] font-black uppercase tracking-widest text-center transition-all"
                      >
                        Telegram
                      </a>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <div className="space-y-12 mb-32">
            {/* Slide 4 */}
            <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-20" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-rose-500/20">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">04. Subject Study Tips</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { t: "Logic & Math", d: "Check key formulas and test answer options quickly.", i: <InfinityIcon className="w-5 h-5" /> },
                    { t: "Sciences", d: "Focus on core ideas and simple unit conversions.", i: <FlaskConical className="w-5 h-5" /> },
                    { t: "Humanities", d: "Read questions first before reading long passages.", i: <PenTool className="w-5 h-5" /> }
                  ].map((item, i) => (
                    <div key={i} className="p-8 bg-slate-950 border border-white/5 rounded-[2rem] group-hover:border-indigo-500/20 transition-all hover:bg-slate-900">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 text-slate-400 group-hover:text-indigo-400 transition-colors">
                        {item.i}
                      </div>
                      <h4 className="text-sm font-black text-white uppercase tracking-widest mb-3 italic">{item.t}</h4>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed uppercase">{item.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

             {/* Slide 5 */}
             <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 relative overflow-hidden group">
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">05. Example Question</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-8 bg-slate-950 rounded-[2.5rem] border border-white/5 relative group/case">
                    <div className="absolute top-6 right-6 text-[8px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full">Physics Example</div>
                    <p className="text-slate-400 text-sm mb-6 italic font-medium leading-relaxed">"A car travels 100m in 5s. What is its average speed?"</p>
                    <div className="space-y-4">
                      {[
                        { s: "Find Numbers", d: "d=100m, t=5s" },
                        { s: "Use Formula", d: "v = d / t" },
                        { s: "Answer", d: "20 m/s" }
                      ].map((step, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/5 group-hover/case:border-indigo-500/20 transition-all">
                          <div className="w-6 h-6 bg-indigo-600 rounded-lg flex items-center justify-center text-[10px] font-black text-white">{idx+1}</div>
                          <div>
                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{step.s}</p>
                            <p className="text-xs font-black text-white">{step.d}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-8 bg-slate-950 rounded-[2.5rem] border border-white/5 relative">
                    <div className="absolute top-6 right-6 text-[8px] font-black text-rose-500 uppercase tracking-widest bg-rose-500/10 px-3 py-1 rounded-full">Watch Out</div>
                    <p className="text-slate-400 text-sm mb-4 font-bold italic tracking-tight uppercase">Check Your Units</p>
                    <p className="text-xs text-slate-500 leading-relaxed font-bold uppercase tracking-wide">
                      Always check if the question uses <span className="text-white">meters</span> or <span className="text-white">kilometers</span> before solving.
                    </p>
                    <div className="mt-8 p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-rose-400" />
                        <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Quick Tip</span>
                      </div>
                      <p className="text-[10px] font-black text-white uppercase tracking-widest leading-relaxed">
                        Look at the units in options A, B, C, D before solving.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

             <section className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-12">
               <div className="text-center max-w-2xl mx-auto space-y-8">
                  <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20">
                    <CheckCircle2 className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Ready to Practice!</h3>
                  <p className="text-slate-400 font-medium leading-relaxed italic">
                    You have reviewed the study guide. Go back now, pick your 4 subjects, and start your practice exam.
                  </p>
                  <button 
                    onClick={() => setView('mode')}
                    className="px-12 py-5 bg-white text-slate-950 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:scale-105 transition-all shadow-2xl active:scale-95"
                  >
                    Initiate Final Protocol
                  </button>
               </div>
             </section>
          </div>
        </div>

        <AnimatePresence>
          {showMasterPayment && user && (
            <JambPaymentPortal
              user={user}
              initialMode="master"
              onPaymentSuccess={() => {
                setIsMasterPaid(true);
                try {
                  localStorage.setItem(masterPaidStorageKey, 'true');
                } catch {}
                setShowMasterPayment(false);
                setView('subjects');
              }}
              onClose={() => setShowMasterPayment(false)}
            />
          )}

          {showPayment && user && (
            <JambPaymentPortal
              user={user}
              initialMode="seminar"
              seminarTopic={`${examType} Live Class`}
              onPaymentSuccess={() => {
                setIsRegisteredForWebinar(true);
                setShowPayment(false);
              }}
              onClose={() => setShowPayment(false)}
            />
          )}

          {showZoomHub && (
            <EfadoZoom
              seminarId="sem_maths"
              sessionName={`${examType} Success Seminar`}
              category="Educational Excellence"
              hostName="EFADO Strategic Faculty"
              user={user}
              onClose={() => setShowZoomHub(false)}
              mode="STAGE"
            />
          )}

          {/* Candidate Operational Guide Modal */}
          {showGuideModal && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 30 }} 
                animate={{ scale: 1, y: 0 }} 
                className="bg-slate-900 border-2 border-indigo-500/20 rounded-[2.5rem] p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl relative"
              >
                <button 
                  onClick={() => setShowGuideModal(false)}
                  className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-all"
                >
                  <XCircle className="w-6 h-6" />
                </button>

                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/30">
                     <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Candidate Operational Guide</h3>
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">How to Operate & Deploy Webinar Protocols</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <p className="text-xs text-slate-400 uppercase leading-relaxed font-bold">
                    Follow these steps to join the live class, get your seminar code, and download study files.
                  </p>

                  <div className="space-y-4">
                    {[
                      {
                        step: "Step 1: Student Verification",
                        desc: "Sign in with your account so we can save your Seminar Code and exam scores.",
                        ico: <UserCheck className="w-4 h-4 text-indigo-400" />
                      },
                      {
                        step: "Step 2: Pick Time & Days",
                        desc: "Choose how many minutes per day and how many days you want to attend class.",
                        ico: <Coins className="w-4 h-4 text-emerald-400" />
                      },
                      {
                        step: "Step 3: Pay With Paystack",
                        desc: "Tap Pay Now and complete your payment safely using Paystack Card or Transfer.",
                        ico: <DollarSign className="w-4 h-4 text-indigo-400" />
                      },
                      {
                        step: "Step 4: Save Your Seminar Code",
                        desc: "Copy your Seminar Code right after payment to unlock study notes and enter class.",
                        ico: <Unlock className="w-4 h-4 text-amber-400" />
                      },
                      {
                        step: "Step 5: Enter Live Class",
                        desc: "Enter your Seminar Code to join the teacher's live video class and ask questions.",
                        ico: <Video className="w-4 h-4 text-rose-400" />
                      }
                    ].map((road, idx) => (
                      <div key={idx} className="p-5 bg-slate-950 border border-white/5 rounded-2xl flex items-start gap-4">
                        <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center border border-white/10 shrink-0 mt-0.5">
                          {road.ico}
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">{road.step}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed mt-1">{road.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => setShowGuideModal(false)}
                  className="w-full mt-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-600/20"
                >
                  Understood Strategic Manual
                </button>
              </motion.div>
            </motion.div>
          )}

          {/* Guest Warning Modal */}
          {showGuestWarning && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 30 }} 
                animate={{ scale: 1, y: 0 }} 
                className="bg-slate-900 border-2 border-rose-500/20 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative"
              >
                <button 
                  onClick={() => setShowGuestWarning(false)}
                  className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-all"
                >
                  <XCircle className="w-6 h-6" />
                </button>

                <div className="text-center p-2">
                   <Lock className="w-14 h-14 text-rose-500 mx-auto mb-4 animate-bounce" />
                   <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Guest Access Blocked</h3>
                   <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest block mt-1">Full Student Credentials Required</span>
                   
                   <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed mt-4">
                     You are viewing as a guest. Connecting to live Zoom streams, asking host questions, and downloading study packages require verification or upgrading.
                   </p>

                   <div className="mt-6 bg-slate-950 p-4 rounded-2xl border border-white/5 text-left">
                     <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Authorize Now</span>
                     <form onSubmit={handleVerifyCredentials} className="mt-2 flex gap-2">
                       <input 
                         type="text" 
                         placeholder="Enter Student PIN..." 
                         value={credentialsCode}
                         onChange={(e) => setCredentialsCode(e.target.value)}
                         className="flex-grow bg-slate-900 border border-white/10 rounded-xl text-xs font-black p-2 text-white placeholder:opacity-40 uppercase"
                       />
                       <button
                         type="submit"
                         className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest"
                       >
                         Verify
                       </button>
                     </form>
                     {verificationError && <span className="text-[9px] text-rose-500 font-bold block mt-2 uppercase">{verificationError}</span>}
                   </div>

                   <div className="mt-4 flex gap-4">
                     <button 
                       onClick={() => {
                         setShowGuestWarning(false);
                         alert("Proceeding to select custom plans in the sidebar.");
                       }}
                       className="flex-1 py-3 bg-white text-slate-950 rounded-xl text-[9px] font-black uppercase tracking-widest"
                     >
                       Choose Plan
                     </button>
                     <button 
                       onClick={() => setShowGuestWarning(false)}
                       className="flex-1 py-3 bg-slate-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/5"
                     >
                       Stay Guest
                     </button>
                   </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  if (view === 'subjects') {
    const englishSubject = effectiveSubjectsPool.find((s) => s.id === 'english') || effectiveSubjectsPool[0];
    const otherSubjects = effectiveSubjectsPool.filter((s) => s.id !== englishSubject?.id);
    const hasPickedAllFour = selectedSubjectIds.length >= 4;
    const englishRecentlyUpdated = isRecentlyUpdatedTimestamp(
      englishSubject ? activeYearSubjectMeta[englishSubject.id]?.updatedAtMs : undefined
    );

    return (
      <div className="min-h-full bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] flex flex-col">
        <div
          className={`max-w-md mx-auto w-full px-3 pt-3 sm:px-6 sm:pt-5 flex flex-col gap-3 ${
            hasPickedAllFour ? 'pb-4' : 'pb-6'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setView('mode')}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white/90 border border-sky-200 text-[#0A1D4E] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <CurrencySelector allowedCodes={ALLOWED_JAMB_CURRENCY_CODES} />
          </div>

          <div className="text-center space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A1D4E] leading-tight">
              Choose Your 4 Subjects
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Pick 4 subjects to practice ({selectedCbtYear}). Use of English is compulsory.
            </p>
          </div>

          {/* Year Selector Pills + Practice Older Years Toggle */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {availableYears.map((yr) => {
                const isSelected = selectedCbtYear === yr;
                const isLatestNew = yr === latestApprovedYear && Number(yr) >= 2027;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedCbtYear(yr)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0A1D4E] text-white shadow-sm'
                        : 'bg-white/90 text-[#0A1D4E] border border-sky-200 hover:bg-white'
                    }`}
                  >
                    <span>{yr}</span>
                    {isLatestNew && (
                      <span className="px-1 py-0.5 rounded bg-[#FDE047] text-[#0A4D2E] text-[9px] font-black">
                        LATEST
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedCbtYear === '2027' && (
              <p className="text-center text-[11px] font-extrabold text-[#0A4D2E]">
                {YEAR_2027_PRACTICE_LABEL}
              </p>
            )}

            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowOlderYearsArchive((v) => !v)}
                className="text-[11px] font-black text-[#0A49C6] hover:text-[#083BA3] hover:underline cursor-pointer"
              >
                {showOlderYearsArchive
                  ? 'Hide Older Years (1978–2015)'
                  : 'Practice Older Years (1978–2015)'}
              </button>
              {showOlderYearsArchive && (
                <div className="mt-1.5 flex flex-wrap justify-center gap-1 max-h-24 overflow-y-auto p-2 rounded-xl bg-white/90 border border-sky-200">
                  {CBT_ARCHIVE_YEARS.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedCbtYear(yr)}
                      className={`px-2 py-0.5 rounded text-[10px] font-black transition-all cursor-pointer ${
                        selectedCbtYear === yr
                          ? 'bg-[#0A1D4E] text-white'
                          : 'bg-sky-50 text-[#0A1D4E] border border-sky-200 hover:bg-sky-100'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* White Checklist Card */}
          <div className="bg-white rounded-[1.5rem] sm:rounded-[1.75rem] border border-sky-100 shadow-md overflow-hidden">
            {/* Locked Use of English row + JAMB Novel Section Selector (English ONLY) */}
            {englishSubject && (
              <div className="px-4 py-3 sm:px-5 sm:py-4 bg-slate-50/80 border-b border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-[#0A1D4E] shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm sm:text-lg font-black text-[#0A1D4E] truncate">
                          {englishSubject.name}
                        </span>
                        {englishRecentlyUpdated && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-black shrink-0">
                            {selectedCbtYear} — Updated Just Now
                          </span>
                        )}
                      </div>
                      {examType === 'JAMB' && (
                        <span className="block text-[11px] font-bold text-slate-600 leading-tight">
                          {englishSubject.questions.length} Questions (incl. Wounds to Wings Novel)
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-200 text-slate-700 text-[10px] sm:text-[11px] font-extrabold shrink-0">
                    <Lock className="w-3 h-3" />
                    Compulsory
                  </span>
                </div>

                {examType === 'JAMB' && (
                  <div className="rounded-xl bg-white border border-sky-200 p-2 space-y-1.5">
                    <p className="text-[11px] font-extrabold text-[#0A1D4E]">
                      Use of English Sections:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEnglishSectionFilter('all');
                          setIsWoundsNovelOnlyRun(false);
                        }}
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-black text-left transition-all cursor-pointer border ${
                          englishSectionFilter === 'all'
                            ? 'bg-[#0066F5] text-white border-[#0066F5] shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                        }`}
                      >
                        All English + Novel ({englishSubject.questions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnglishSectionFilter('wounds_to_wings')}
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-black text-left transition-all cursor-pointer border ${
                          englishSectionFilter === 'wounds_to_wings'
                            ? 'bg-[#0A4D2E] text-white border-[#0A4D2E] shadow-sm'
                            : 'bg-emerald-50/70 text-[#0A4D2E] border-emerald-200 hover:bg-emerald-100/70'
                        }`}
                      >
                        {WOUNDS_TO_WINGS_SECTION_TITLE}
                      </button>
                    </div>

                    {englishSectionFilter === 'wounds_to_wings' && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsWoundsNovelOnlyRun(true);
                          setView('instructions');
                        }}
                        className="w-full py-2 px-3 rounded-lg bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs font-black tracking-wide transition-all cursor-pointer"
                      >
                        Practice Wounds to Wings (150 Qs) — English Only →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Scrollable Subject Checkboxes */}
            <div className="max-h-[38vh] sm:max-h-[44vh] overflow-y-auto divide-y divide-slate-100">
              {otherSubjects.map((s) => {
                const isSelected = selectedSubjectIds.includes(s.id);
                const isFull = selectedSubjectIds.length >= 4 && !isSelected;
                const isUpdatedJustNow = isRecentlyUpdatedTimestamp(
                  activeYearSubjectMeta[s.id]?.updatedAtMs
                );
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={isFull}
                    onClick={() => toggleSubject(s.id)}
                    className={`w-full px-4 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2 text-left transition-colors ${
                      isFull ? 'opacity-45 cursor-not-allowed' : 'hover:bg-sky-50/60 cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? 'bg-[#0066F5] border-[#0066F5] text-white'
                            : 'bg-white border-slate-400 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                      </span>
                      <span
                        className={`text-sm sm:text-lg font-extrabold truncate ${
                          isSelected ? 'text-[#0A1D4E]' : 'text-slate-700'
                        }`}
                      >
                        {s.name}
                      </span>
                    </span>
                    {isUpdatedJustNow && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-black shrink-0">
                        {selectedCbtYear} — Updated Just Now
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Counter & START EXAM Button directly below the subject list */}
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-[#DCEBFF] px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between">
              <p className="text-xs sm:text-sm font-bold text-[#0A1D4E]">You have picked</p>
              <p className="text-xl sm:text-2xl font-black text-[#0A1D4E] tabular-nums">
                {selectedSubjectIds.length} / 4
              </p>
            </div>

            <button
              type="button"
              disabled={!hasPickedAllFour}
              onClick={() => {
                setIsWoundsNovelOnlyRun(false);
                setView('instructions');
              }}
              className={`w-full min-h-[52px] py-3 px-6 rounded-2xl text-base sm:text-lg font-black tracking-wide transition-all ${
                !hasPickedAllFour
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#0066F5] hover:bg-[#0052CC] text-white shadow-md active:scale-[0.98] cursor-pointer'
              }`}
            >
              START EXAM
            </button>
          </div>
        </div>

        {/* Sticky Bottom Bar on Phone when 4 Subjects are Selected */}
        {hasPickedAllFour && (
          <div className="sticky bottom-0 left-0 right-0 z-50 mt-auto bg-white/95 backdrop-blur-md border-t-2 border-sky-200 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 shadow-[0_-8px_24px_rgba(10,29,78,0.14)]">
            <div className="max-w-md mx-auto flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-[#0A1D4E] leading-tight">
                  4 Subjects Selected
                </p>
                <p className="text-[11px] font-bold text-[#0066F5] leading-tight">
                  Ready to begin
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsWoundsNovelOnlyRun(false);
                  setView('instructions');
                }}
                className="shrink-0 min-h-[48px] px-5 py-3 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-sm sm:text-base font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                START EXAM NOW
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'instructions') {
    const isDemoPractice = !pinEval.isActive && mode === 'practice';
    const totalQuestionsCount = isDemoPractice
      ? demoRemaining
      : isWoundsNovelOnlyRun
      ? woundsToWingsQuestions.length
      : mode === 'practice'
      ? 20
      : mode === 'likely_repeated'
      ? 40
      : 180;
    const englishQuestionsCount = isDemoPractice
      ? isWoundsNovelOnlyRun
        ? demoRemaining
        : Math.ceil(demoRemaining / 4)
      : isWoundsNovelOnlyRun
      ? woundsToWingsQuestions.length
      : mode === 'practice'
      ? 5
      : mode === 'likely_repeated'
      ? 10
      : 60;
    const othersQuestionsCount = isDemoPractice
      ? Math.floor(demoRemaining / 4)
      : mode === 'practice'
      ? 5
      : mode === 'likely_repeated'
      ? 10
      : 40;
    const timeSummary =
      mode === 'practice'
        ? 'No Timer — instant Explanation & Speed Tactic per answer'
        : mode === 'likely_repeated'
        ? '30 Minutes — 🔥 Likely Repeated High-Chance Topics'
        : isWoundsNovelOnlyRun
        ? '40 Minutes (Use of English CBT Timer) — Result shown after Submit'
        : '2 Hours (CBT Mock) — Result shown after Submit';

    return (
      <div className="min-h-full bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] p-3 sm:p-6 flex flex-col">
        <div className="max-w-md mx-auto w-full flex flex-col gap-4 pb-6">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <button
                type="button"
                onClick={() => {
                  setIsWoundsNovelOnlyRun(false);
                  setView('subjects');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/90 border border-sky-200 text-[#0A1D4E] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <CurrencySelector allowedCodes={ALLOWED_JAMB_CURRENCY_CODES} />
            </div>

            <div className="bg-white rounded-[2rem] border border-sky-100 p-6 shadow-md space-y-5">
              <h1 className="text-3xl font-black tracking-tight text-[#0A1D4E] text-center leading-tight">
                Before
                <br />
                You Start
              </h1>

              <div className="rounded-xl bg-[#DCEBFF] px-4 py-3 flex items-center gap-2.5 text-[#0A1D4E]">
                <ClipboardList className="w-5 h-5 text-[#0066F5] shrink-0" />
                <span className="text-sm font-black">
                  {isWoundsNovelOnlyRun ? WOUNDS_TO_WINGS_SECTION_TITLE : 'Before the exam starts:'}
                </span>
              </div>

              <ul className="space-y-3.5 text-sm sm:text-base font-semibold text-slate-700">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>You have {totalQuestionsCount} Questions (Options Shuffled)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    English{englishSectionFilter === 'wounds_to_wings' || isWoundsNovelOnlyRun ? ' (Wounds to Wings Novel)' : ''} • {englishQuestionsCount} Questions
                  </span>
                </li>
                {!isWoundsNovelOnlyRun && (
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                    <span>Others • {othersQuestionsCount} Questions each</span>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>Time • {timeSummary}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>Tap A • B • C • D to answer</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <span>Do not leave page until you click Submit</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-1">
            <button
              type="button"
              onClick={() => handleStartExam()}
              className="w-full min-h-[54px] py-3.5 px-6 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-lg font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
            >
              START EXAM NOW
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
    const progressPct = totalQuestionsInExam > 0 ? Math.min(100, Math.round((globalQuestionNumber / totalQuestionsInExam) * 100)) : 0;
    const totalAnsweredCount = currentExamSubjects.reduce(
      (sum, s) => sum + Object.keys(userAnswers[s.id] || {}).length,
      0
    );

    const getShortSubjectLabel = (name: string) => {
      const lower = name.toLowerCase();
      if (lower.includes('english')) return 'English';
      if (lower.includes('mathematics') && !lower.includes('further')) return 'Maths';
      return name;
    };

    let activeClassLabel = '1HR-8AM';
    let activeClassCode = 'EFADO-1HR-8AM-4821';
    try {
      const rawPasses = localStorage.getItem('efado_jamb_seminar_passes_v1');
      const parsedPasses = rawPasses ? JSON.parse(rawPasses) : [];
      if (Array.isArray(parsedPasses) && parsedPasses.length > 0 && parsedPasses[0]?.code) {
        activeClassCode = String(parsedPasses[0].code).trim().toUpperCase();
        const rawLabel = String(parsedPasses[0].classLabel || parsedPasses[0].groupId || '').trim();
        if (rawLabel) {
          activeClassLabel = rawLabel.replace(/^Class\s+/i, '').replace(/^CLASS-/i, '');
        }
      }
    } catch {}

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#DCE2F2] via-[#E4E9F6] to-[#D6DDF0] text-[#0A1D4E] flex flex-col overflow-y-auto">
        {/* Top Deep-Purple Header Matching Phase 3 CBT Exam Design */}
        <header className="w-full max-w-6xl mx-auto px-2 sm:px-6">
          <div className="bg-gradient-to-r from-[#521ACE] via-[#4615B9] to-[#340E92] text-white rounded-b-[1.75rem] px-4 sm:px-7 py-3.5 sm:py-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-white/90 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white">
              EFADO CBT Exam
            </h1>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm font-bold text-white/95">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-purple-200 shrink-0" />
                <span>Class: {activeClassLabel}</span>
              </span>
              <span className="hidden sm:inline text-purple-200/60">—</span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-purple-200 shrink-0" />
                <span>Code: {activeClassCode}</span>
              </span>
            </div>
          </div>
        </header>

        {/* Main 2-Column Content Grid */}
        <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-grow">
          {/* Left Column: CBT Question Card */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-white/80 rounded-[1.75rem] p-5 sm:p-8 shadow-xl space-y-5">
              <h2 className="text-2xl sm:text-3xl font-black text-[#1A1363] tracking-tight leading-tight">
                {activeSubject.name} — CBT Exam
              </h2>

              {/* Question X of Y + Time Remaining */}
              <div className="flex items-end justify-between gap-3">
                <span className="text-base sm:text-lg font-black text-[#1A1363] tabular-nums">
                  Question {globalQuestionNumber} of {totalQuestionsInExam}
                </span>

                <div className="text-right">
                  <p className="text-xs font-extrabold text-[#1A1363] leading-none">
                    {mode === 'practice' ? 'Practice Pace' : 'Time Remaining'}
                  </p>
                  <div
                    className={`inline-flex items-center gap-1.5 mt-1 text-lg sm:text-xl font-black tabular-nums ${
                      mode === 'practice'
                        ? 'text-emerald-700'
                        : timeLeft < 300
                        ? 'text-rose-600'
                        : 'text-[#5B21B6]'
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

              {/* Purple Gradient Progress Bar */}
              <div className="w-full h-3 rounded-full bg-[#C6CBE0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#A78BFA] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Topic, Difficulty & Likely Repeated Tags */}
              {(activeQuestion.likelyRepeated || activeQuestion.topic || activeQuestion.difficulty) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activeQuestion.likelyRepeated && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">
                      {activeQuestion.likelyRepeatedTag || LIKELY_REPEATED_TAG}
                    </span>
                  )}
                  {activeQuestion.topic && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-purple-100 border border-purple-200 text-[#4C1D95] text-[11px] font-extrabold">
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

              {/* Question Text */}
              <h3 className="text-lg sm:text-2xl font-black text-slate-950 leading-snug pt-1">
                {activeQuestion.text}
              </h3>

              {/* Options A, B, C, D */}
              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const cleanOptionText = opt.replace(new RegExp(`^${letter}[.)]\\s*`, 'i'), '');
                  const isCorrectAnswer = activeQuestion.correctAnswer === idx;
                  const isSelected = currentAnswer === idx;

                  let rowStyle = 'bg-white border border-slate-300 text-slate-800 hover:border-[#7C3AED] hover:bg-purple-50/30';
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
                      rowStyle = 'bg-[#EFE9FC] border border-[#8B5CF6] text-[#1A1363] font-bold shadow-sm';
                      badgeStyle = 'bg-[#6D28D9] border-[#6D28D9] text-white';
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
                      <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${badgeStyle}`}>
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base font-semibold leading-snug">
                        {letter}. {cleanOptionText}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation + Speed Tactic in Practice Mode */}
              <AnimatePresence>
                {showFeedback && lastAnswerStatus && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                      lastAnswerStatus.isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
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
                      className="px-5 py-2 bg-[#6D28D9] text-white rounded-xl font-bold text-sm hover:bg-[#5B21B6] transition-all cursor-pointer"
                    >
                      Continue
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom 3 Action Buttons: Previous, Next, Submit Exam */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={prevQuestion}
                  className="flex-1 min-w-[110px] min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-purple-50 border border-[#6D28D9]/70 text-[#4C1D95] text-sm font-extrabold transition-all cursor-pointer"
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
                  className="flex-1 min-w-[110px] min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-extrabold shadow-sm transition-all cursor-pointer"
                >
                  <CornerUpRight className="w-4 h-4" />
                  <span>Next</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(true)}
                  className="flex-[1.2] min-w-[140px] min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3B0A8C] hover:bg-[#2E076E] text-white text-sm font-extrabold shadow-md transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Exam</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Facilitator Card & Instructions */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-white/80 rounded-[1.75rem] p-6 shadow-xl space-y-5">
              {/* CEO Facilitator Circular Portrait */}
              <div className="flex flex-col items-center text-center space-y-2.5">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-[#EDE9FE] shadow-md bg-slate-100">
                  <img
                    src="/assets/efado-facilitator.png"
                    alt="EFADO - Facilitator"
                    className="w-full h-full object-cover object-top select-none"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#4C1D95] leading-tight">
                  EFADO - Facilitator
                </h3>
              </div>

              {/* Instructions Box */}
              <div className="rounded-2xl bg-gradient-to-br from-[#EFE9FC] to-[#E2D6FA] border border-[#DDD6FE] p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-[#3B0A8C]">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <h4 className="text-sm sm:text-base font-black">Instructions:</h4>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-[#1E1B4B] pl-1">
                  <li>• Answer all questions</li>
                  <li>• No cheating</li>
                </ul>
              </div>

              {/* Subject Switcher & Answered Progress */}
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Subjects ({totalAnsweredCount}/{totalQuestionsInExam} answered)</span>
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
                          ? 'bg-[#6D28D9] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {getShortSubjectLabel(s.name)} ({Object.keys(userAnswers[s.id] || {}).length}/{s.questions.length})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </main>

        {/* Submit / Time Up Modals */}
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
                <h2 className="text-2xl font-black text-[#1A1363]">Time Is Up</h2>
                <p className="text-sm font-medium text-slate-600">Submitting your answers now...</p>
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
                <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-purple-200">
                  <AlertCircle className="w-8 h-8 text-[#6D28D9]" />
                </div>
                <h2 className="text-2xl font-black text-[#1A1363] mb-2">Submit Exam?</h2>
                <p className="text-slate-600 text-sm mb-7 leading-relaxed">
                  Are you ready to submit your answers and see your Result?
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
                    className="flex-1 py-3.5 bg-[#3B0A8C] hover:bg-[#2E076E] text-white rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer"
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
              <div className="w-14 h-14 rounded-2xl bg-[#0A4D2E]/10 text-[#0A4D2E] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-[#0A1D4E]">
                {pinEval.isExpired ? 'This PIN has expired. Buy new PIN.' : 'To unlock all 4,800 Questions, Enter PIN.'}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                You have completed your 10 free demo questions. Enter a Single PIN or Centre PIN to unlock all 4,800 questions offline!
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    setShowEnterPinModal(true);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white font-black text-sm cursor-pointer"
                >
                  ENTER PIN TO ACTIVATE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    handleOpenBuyPin();
                  }}
                  className="w-full py-3 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] font-black text-sm cursor-pointer"
                >
                  BUY JAMB PIN
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinGateModal(false);
                    setView('results');
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  View Demo Result
                </button>
              </div>
            </div>
          </div>
        )}

        <EnterPinModal
          isOpen={showEnterPinModal}
          onClose={() => setShowEnterPinModal(false)}
          onActivated={() => refreshPinState()}
          onOpenBuyPin={handleOpenBuyPin}
          defaultName={user?.displayName && user.displayName !== 'JAMB Student' ? user.displayName : ''}
        />

        <BuyNewPinModal
          isOpen={showBuyPinModal}
          onClose={() => setShowBuyPinModal(false)}
          onOpenEnterPin={() => setShowEnterPinModal(true)}
          onOpenPaystackBuyPin={handleOpenBuyPin}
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
              { x: padX, y: chartHeight - padY - ((chronological[0].totalScore / 400) * (chartHeight - padY * 2)) },
              { x: chartWidth - padX, y: chartHeight - padY - ((chronological[0].totalScore / 400) * (chartHeight - padY * 2)) },
            ]
          : chronological.map((item, idx) => {
              const x = padX + (idx / Math.max(1, chronological.length - 1)) * (chartWidth - padX * 2);
              const y = chartHeight - padY - ((Math.min(400, Math.max(0, item.totalScore)) / 400) * (chartHeight - padY * 2));
              return { x, y };
            });
      const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const trendingUp =
        chronological.length >= 2
          ? chronological[chronological.length - 1].totalScore >= chronological[0].totalScore
          : true;

      return (
        <div className="min-h-screen bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] p-4 sm:p-6 flex flex-col overflow-y-auto">
          <div className="max-w-md mx-auto w-full pb-10 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/90 border border-sky-200 text-[#0A1D4E] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <CurrencySelector allowedCodes={ALLOWED_JAMB_CURRENCY_CODES} />
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-3xl font-black text-[#0A1D4E] leading-tight">
                My Result
                <br />
                History
              </h1>
              <p className="text-sm font-medium text-slate-600">
                Your past exam scores
              </p>
            </div>

            {savedResults.length === 0 ? (
              <div className="bg-white border border-sky-100 rounded-3xl p-8 text-center shadow-md space-y-5">
                <div className="w-16 h-16 bg-sky-100 text-[#0066F5] rounded-2xl flex items-center justify-center mx-auto">
                  <BarChart3 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[#0A1D4E]">No Result Yet</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Take a practice exam to see your past scores and progress chart here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('mode')}
                  className="w-full py-3.5 bg-[#0066F5] hover:bg-[#0052CC] text-white rounded-2xl font-black text-base shadow-sm cursor-pointer"
                >
                  Practice CBT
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
                    const scoreColor =
                      idx === 0 ? 'text-[#16A34A]' : idx === 1 ? 'text-[#0066F5]' : 'text-slate-600';

                    return (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className={`text-3xl font-black leading-none tabular-nums ${scoreColor}`}>
                            {item.totalScore}
                          </p>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1.5">
                            {item.examType} • {formattedDate}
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
                              ? 'CBT Mock'
                              : item.mode === 'likely_repeated'
                              ? 'Likely Repeated'
                              : 'Practice'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Progress Trend Card matching Picture 6 Phone 5 */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-md space-y-3">
                  <h2 className="text-lg font-black text-[#0A1D4E]">Progress Trend</h2>

                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full h-24 overflow-visible"
                    aria-label="Exam score progress chart"
                  >
                    <line x1={padX} y1={chartHeight - padY} x2={chartWidth - padX} y2={chartHeight - padY} stroke="#E2E8F0" strokeWidth="1.5" />
                    <polyline
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                    {points.map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="4.5" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.5" />
                    ))}
                  </svg>

                  <p className="text-xs sm:text-sm font-extrabold text-center text-[#166534]">
                    {trendingUp
                      ? 'Your scores are improving! Keep it up 🎉'
                      : 'Keep practicing! Your next score can beat your best 💪'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setView('mode')}
                  className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-base font-black shadow-md cursor-pointer"
                >
                  Practice Again
                </button>
              </>
            )}

            <EfadoJambResultAdvertBanner
              isOnline={isOnline}
              onOpenEfadoHubs={onClose}
            />
          </div>
        </div>
      );
    }

    const { totalScore, correctCount, totalQuestions, subjectScores } = calculateScore();
    const maxTotalScore = Math.max(100, currentExamSubjects.length * 100);
    const englishSub = currentExamSubjects.find((s) => s.id === 'english');
    const woundsSessionStats = englishSub
      ? englishSub.questions.reduce(
          (acc, q, idx) => {
            if (q.topic === WOUNDS_TO_WINGS_SECTION_TITLE) {
              acc.total += 1;
              if (userAnswers[englishSub.id]?.[idx] === q.correctAnswer) {
                acc.correct += 1;
              }
            }
            return acc;
          },
          { correct: 0, total: 0 }
        )
      : { correct: 0, total: 0 };

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] p-4 sm:p-6 flex flex-col overflow-y-auto">
        <div className="max-w-md mx-auto w-full pb-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/90 border border-sky-200 text-[#0A1D4E] hover:bg-white text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <CurrencySelector allowedCodes={ALLOWED_JAMB_CURRENCY_CODES} />
          </div>

          <div className="bg-white rounded-[2rem] border border-sky-100 p-5 sm:p-6 shadow-lg space-y-5">
            <h1 className="text-3xl font-black text-center text-[#0A1D4E]">Your Result</h1>

            {/* Big Green-to-Blue Gradient Score Circle */}
            <div className="w-48 h-48 mx-auto rounded-full bg-gradient-to-br from-[#5CE1A6] via-[#4BBDE0] to-[#3490E6] p-1.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-gradient-to-b from-[#6BE6AD] to-[#3EA5E8] flex flex-col items-center justify-center text-center">
                <span className="text-sm font-extrabold text-[#0A1D4E]">Your Score</span>
                <span className="text-6xl font-black text-[#0A1D4E] leading-none my-1 tabular-nums">
                  {totalScore}
                </span>
                <span className="text-lg font-extrabold text-[#0A1D4E]">/ {maxTotalScore}</span>
              </div>
            </div>

            {woundsSessionStats.total > 0 && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-center">
                <p className="text-[11px] font-black text-[#0A4D2E] uppercase tracking-wide">
                  {WOUNDS_TO_WINGS_SECTION_TITLE}
                </p>
                <p className="text-sm font-extrabold text-emerald-900 mt-0.5 tabular-nums">
                  Novel Score: {woundsSessionStats.correct} / {woundsSessionStats.total} correct ({correctCount}/{totalQuestions} overall)
                </p>
              </div>
            )}

            {/* Subject Breakdown Card */}
            <div className="space-y-2.5">
              <h2 className="text-lg font-black text-[#0A1D4E]">Subject Breakdown</h2>
              <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-slate-50/40">
                {Object.entries(subjectScores).map(([name, data]) => {
                  const pct = Math.max(4, Math.min(100, data.score));
                  return (
                    <div key={name} className="px-4 py-3 flex items-center gap-3">
                      <span className="w-24 text-sm font-bold text-[#0A1D4E] truncate shrink-0">
                        {shortName(name)}
                      </span>
                      <svg
                        viewBox="0 0 100 10"
                        className="flex-1 h-2.5 rounded-full overflow-hidden"
                        aria-hidden="true"
                      >
                        <rect x="0" y="0" width="100" height="10" rx="5" fill="#E2E8F0" />
                        <rect x="0" y="0" width={pct} height="10" rx="5" fill="#0EA5E9" />
                      </svg>
                      <span className="w-16 text-right text-sm font-extrabold text-[#0A1D4E] tabular-nums shrink-0">
                        {data.score}/100
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Warm Yellow Encouragement Callout */}
            <div className="rounded-2xl bg-[#FFF3CD] border border-[#FDE293] px-4 py-3.5 flex items-center gap-3">
              <Lightbulb className="w-6 h-6 text-[#D97706] shrink-0" />
              <p className="text-xs sm:text-sm font-extrabold text-[#78350F] leading-snug">
                {totalScore / maxTotalScore >= 0.75
                  ? `Great! Keep practicing to stay above ${Math.round(maxTotalScore * 0.75)}+ 💪`
                  : `Good! Practice again to reach ${Math.round(maxTotalScore * 0.75)}+ 💪`}
              </p>
            </div>

            {/* Likely Repeated Topics Banner */}
            {(mode === 'likely_repeated' || currentExamSubjects.some(s => s.questions.some(q => q.likelyRepeated))) && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-black text-amber-950 leading-snug">
                  🔥 {mode === 'likely_repeated'
                    ? `You practiced 20 Likely Repeated Topics that ${examType} asks every year`
                    : `Includes ${new Set(currentExamSubjects.flatMap(s => s.questions.filter(q => q.likelyRepeated && q.topic).map(q => q.topic))).size} Likely Repeated ${examType} Topics`}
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
            )}

            {/* Exact 3 Requested Action Buttons */}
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
                  className="min-h-[48px] px-3 py-3 rounded-xl border-2 border-[#0A1D4E]/30 bg-white hover:bg-slate-50 text-[#0A1D4E] text-xs sm:text-sm font-black transition-all cursor-pointer"
                >
                  Practice Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenSeminar) {
                      onOpenSeminar();
                    } else {
                      setView('seminar');
                    }
                  }}
                  className="min-h-[48px] px-3 py-3 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer"
                >
                  Join Seminar To Improve
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[48px] py-3 px-5 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] text-sm font-black transition-all cursor-pointer"
              >
                Go Home
              </button>
            </div>
          </div>

          {/* Second Advert Banner shown after EVERY Mock / Practice / Likely Repeated exam result */}
          <EfadoJambResultAdvertBanner
            isOnline={isOnline}
            onOpenEfadoHubs={onClose}
          />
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
              <button onClick={() => setView('results')} className="p-2.5 bg-slate-100 rounded-xl text-slate-700 hover:bg-slate-200 cursor-pointer">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-black text-[#0A1D4E]">Exam Answers</h2>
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
                    currentSubjectIndex === idx ? 'bg-[#2F80ED] text-white border-[#2F80ED]' : 'bg-slate-50 text-slate-700 border-slate-200'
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
              <span className={`px-3.5 py-1 rounded-lg text-xs font-extrabold border ${
                isCorrect ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                {isCorrect ? 'Correct' : 'Wrong'}
              </span>
              <span className="text-xs font-bold text-slate-500">Question {currentQuestionIndex + 1}</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-relaxed">{activeQuestion.text}</h2>
              
              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = userAnswer === idx;
                  const isCorrectOption = activeQuestion.correctAnswer === idx;
                  return (
                    <div 
                      key={idx}
                      className={`p-4 sm:p-5 rounded-2xl border-2 flex items-center justify-between ${
                        isCorrectOption ? 'bg-emerald-50 border-emerald-400 text-emerald-950' :
                        (isSelected && !isCorrect) ? 'bg-rose-50 border-rose-400 text-rose-950' :
                        'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                          isCorrectOption ? 'bg-emerald-600 text-white' :
                          (isSelected && !isCorrect) ? 'bg-rose-600 text-white' :
                          'bg-white border border-slate-200 text-slate-600'
                        }`}>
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

              <div className="p-6 bg-sky-50 border border-sky-200 rounded-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-sky-700" />
                  <h4 className="text-sm font-black text-[#0A1D4E]">Explanation</h4>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeQuestion.explanation}
                </p>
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
                className="px-8 py-3 bg-[#2F80ED] hover:bg-[#1D6AD6] rounded-xl text-sm font-bold text-white shadow-sm cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          <div className="hidden lg:block border-l border-slate-200 bg-white p-6 overflow-y-auto max-h-[calc(100vh-140px)]">
            <h3 className="text-sm font-black text-[#0A1D4E] mb-4">Questions</h3>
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
                            active ? 'ring-2 ring-[#2F80ED] bg-sky-50 text-[#0A1D4E]' :
                            correctAns ? 'bg-emerald-100 text-emerald-800' : 
                            ans !== undefined ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-500'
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

const StatBlock: React.FC<{ label: string; value: string; icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="p-4 bg-white border border-slate-200 rounded-2xl text-center shadow-sm">
    <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-2 border border-slate-100">
      {icon}
    </div>
    <p className="text-xs font-bold text-slate-500 mb-0.5">{label}</p>
    <p className="text-lg font-black text-[#0A1D4E] tabular-nums">{value}</p>
  </div>
);
