import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Trophy, 
  Timer, 
  Brain, 
  Wallet, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Coins,
  Play,
  History,
  ArrowLeft,
  Zap,
  ShieldCheck,
  Star,
  BookOpen,
  HelpCircle,
  RefreshCcw,
  CreditCard,
  ArrowUpRight,
  Smartphone,
  Building2,
  QrCode,
  Hash,
  Copy,
  Fingerprint,
  Globe,
  Bitcoin,
  Search,
  ChevronDown,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Transaction } from '../types';
import { useCurrency } from '../lib/CurrencyContext';
import { CurrencySelector } from './CurrencySelector';
import { arenaGameApi } from '../services/arenaGameApi';

interface PublicQuizQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
}

interface QuizResultItem {
  questionId: string;
  subject: string;
  answerIndex: number;
  isCorrect: boolean;
  timedOut?: boolean;
}

interface EfadoMoneyQuizProps {
  user: UserProfile;
  onUpdateBalance?: (amount: number, type: 'deposit' | 'withdrawal' | 'game_bet' | 'game_win') => Promise<void>;
  onAddTransaction?: (transaction: Omit<Transaction, 'id' | 'timestamp'>) => Promise<void>;
  onBalanceRefresh?: () => void;
  onClose?: () => void;
  onOpenWallet?: (tab: 'deposit' | 'withdraw') => void;
}

const SUBJECTS = [
  'English', 'Christian Religion', 'Islamic Religion', 'Chemistry', 'Physics', 
  'Biology', 'Computer', 'Geography', 'Agric Science', 'Logistics', 
  'Sports', 'Medical', 'Road Traffic', 'Sea', 'Air Travel',
  'Cars and Airplanes', 'Jets', 'Organic Chemistry', 'Mathematics',
  'Money and Banks', 'Markets and Trading', 'Farming and Production',
  'Info Systems', 'Music', 'Video', 'Petroleum', 'Hotels and Travel',
  'Administration', 'Security', 'Cybersecurity', 'Safety', 'Politics',
  'Law Suit', 'General Current Affairs', 'Literature', 'Popular Novels',
  'Animal Kingdom', 'Space Travel', 'Internet', 'Quantum Physics'
];

const STAGES = [
  { name: 'Starter', stake: 10, prize: 20 },
  { name: 'Stage 1', stake: 20, prize: 40 },
  { name: 'Stage 2', stake: 40, prize: 80 },
  { name: 'Stage 3', stake: 80, prize: 160 },
  { name: 'Stage 4', stake: 160, prize: 320 },
  { name: 'Stage 5', stake: 320, prize: 640 },
  { name: 'Stage 6', stake: 640, prize: 1280 },
  { name: 'Stage 7', stake: 1280, prize: 2560 },
  { name: 'Stage 8', stake: 2560, prize: 5120 },
  { name: 'Stage 9', stake: 5120, prize: 10240 },
  { name: 'Stage 10', stake: 10240, prize: 20480 },
  { name: 'Stage 11', stake: 20480, prize: 40960 },
  { name: 'Stage 12', stake: 40960, prize: 81920 },
  { name: 'Stage 13', stake: 81920, prize: 163840 },
  { name: 'Stage 14', stake: 163840, prize: 327680 },
  { name: 'Stage 15', stake: 327680, prize: 655360 },
  { name: 'Stage 16', stake: 655360, prize: 1310720 },
  { name: 'Stage 17', stake: 1310720, prize: 2621440 },
  { name: 'Stage 18', stake: 2621440, prize: 5242880 },
  { name: 'Stage 19', stake: 5242880, prize: 10485760 },
  { name: 'Stage 20', stake: 10485760, prize: 20971520 },
];

export const EfadoMoneyQuiz: React.FC<EfadoMoneyQuizProps> = ({ user, onBalanceRefresh, onClose, onOpenWallet }) => {
  const { formatPrice, selectedCurrency } = useCurrency();
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [subjectsList, setSubjectsList] = useState<string[]>(SUBJECTS);
  const [stagesList, setStagesList] = useState<{ name: string; stake: number; prize: number }[]>(STAGES);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<PublicQuizQuestion | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResultItem[]>([]);
  const [verifiedCorrectCount, setVerifiedCorrectCount] = useState(0);
  const [totalTimeLeft, setTotalTimeLeft] = useState(60);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(10);
  const [currentGain, setCurrentGain] = useState(0);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedStageIndex, setSelectedStageIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const answerBusyRef = useRef(false);
  const handleAnswerRef = useRef<(answerIndex: number) => void>(() => {});
  const endGameRef = useRef<(isTimeout?: boolean) => void>(() => {});

  useEffect(() => {
    let cancelled = false;
    arenaGameApi.quizConfig()
      .then((cfg) => {
        if (cancelled) return;
        if (Array.isArray(cfg?.subjects) && cfg.subjects.length > 0) setSubjectsList(cfg.subjects);
        if (Array.isArray(cfg?.stages) && cfg.stages.length > 0) setStagesList(cfg.stages);
      })
      .catch(() => { /* keep static fallback labels only — never answers */ });
    return () => { cancelled = true; };
  }, []);

  const openShadowWallet = (tab: 'deposit' | 'withdraw') => {
    if (onOpenWallet) {
      onOpenWallet(tab);
    }
  };

  const paymentCategories = [
    {
      id: 'mobile_money',
      title: 'Mobile Money',
      icon: <Smartphone className="w-5 h-5 text-emerald-400" />,
      options: [
        { id: 'opay', name: 'OPay' },
        { id: 'palmpay', name: 'PalmPay' },
        { id: 'kuda', name: 'Kuda' }
      ]
    },
    {
      id: 'bank_transfer',
      title: 'Bank Transfer',
      icon: <Building2 className="w-5 h-5 text-blue-400" />,
      options: [
        { id: 'zenith', name: 'Zenith' },
        { id: 'gtbank', name: 'GTBank' },
        { id: 'access', name: 'Access' },
        { id: 'uba', name: 'UBA' }
      ]
    },
    {
      id: 'cards',
      title: 'Cards',
      icon: <CreditCard className="w-5 h-5 text-purple-400" />,
      options: [
        { id: 'visa', name: 'Visa' },
        { id: 'mastercard', name: 'Mastercard' },
        { id: 'verve', name: 'Verve' }
      ]
    },
    {
      id: 'ussd',
      title: 'USSD Code',
      icon: <Hash className="w-5 h-5 text-orange-400" />,
      options: [
        { id: 'efado_pay', name: '*EFADO*PAY#' },
        { id: 'ussd_894', name: '*894#' },
        { id: 'ussd_737', name: '*737#' }
      ]
    },
    {
      id: 'crypto',
      title: 'Crypto',
      icon: <Bitcoin className="w-5 h-5 text-yellow-500" />,
      options: [
        { id: 'btc', name: 'Bitcoin (BTC)' },
        { id: 'eth', name: 'Ethereum (ETH)' },
        { id: 'usdt', name: 'USDT (TRC20)' }
      ]
    }
  ];

  const [notifications, setNotifications] = useState<{id: string, message: string, type: 'success' | 'error' | 'info'}[]>([]);
  const [winType, setWinType] = useState<'none' | 'small' | 'big'>('none');
  const [animatedPrize, setAnimatedPrize] = useState(0);

  const currentStage = stagesList[selectedStageIndex] || STAGES[0];
  const stakeAmount = currentStage.stake;
  const potentialWin = currentStage.prize;
  const gainPerQuestion = stakeAmount / 6;

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleSubject = (subject: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subject) 
        ? prev.filter(s => s !== subject) 
        : [...prev, subject]
    );
  };

  const addNotification = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const endGame = useCallback(async (isTimeout: boolean = false) => {
    const activeSid = sessionId;
    if (!activeSid) return;

    setGameState('result');
    setIsAnswering(false);
    answerBusyRef.current = false;

    try {
      const res = await arenaGameApi.quizComplete(activeSid);
      const correctCount = Number(res.correctCount || 0);
      const finalWin = Number(res.finalWin || 0);
      const isPerfect = Boolean(res.isPerfect);

      setVerifiedCorrectCount(correctCount);
      setQuizResults(Array.isArray(res.results) ? res.results : []);
      onBalanceRefresh?.();

      if (isPerfect) {
        setWinType('big');
        speak(`Congratulations! You are a champion! You answered all questions correctly and won the jackpot of ${formatPrice(finalWin)} ${selectedCurrency.name}!`);
      } else if (finalWin > 0) {
        setWinType('small');
        speak(`Well done! You won ${formatPrice(finalWin)} ${selectedCurrency.name}. You answered ${correctCount} questions correctly.`);
      } else {
        setWinType('none');
        speak("Game over. You didn't win anything this time. Better luck next time!");
      }

      let start = 0;
      const duration = 1500;
      const inc = finalWin / (duration / 16);
      const timer = setInterval(() => {
        start += inc;
        if (start >= finalWin) {
          setAnimatedPrize(finalWin);
          clearInterval(timer);
        } else {
          setAnimatedPrize(start);
        }
      }, 16);

      if (finalWin > 0) {
        addNotification(`Congratulations! You won ${formatPrice(finalWin)}!`, 'success');
      } else {
        addNotification(isTimeout ? 'Time up! Game over.' : 'Game over. Better luck next time!', 'info');
      }
    } catch (err: any) {
      addNotification(err?.message || 'Unable to finalize quiz session.', 'error');
    }
  }, [sessionId, formatPrice, selectedCurrency.name, onBalanceRefresh]);

  const startGame = async () => {
    if (user.depositWallet + (user.playerWallet || 0) < stakeAmount) {
      addNotification('Insufficient Funds / Balance — Opening Account Profile Wallet', 'error');
      openShadowWallet('deposit');
      return;
    }

    setIsProcessing(true);
    try {
      // Server deducts stake atomically, picks 6 CSPRNG questions, and sends Q1 WITHOUT correctAnswer
      const res = await arenaGameApi.quizStart({
        subjects: selectedSubjects,
        stageIndex: selectedStageIndex
      });

      setSessionId(res.sessionId);
      setCurrentQuestionIndex(0);
      setCurrentQuestion(res.currentQuestion || null);
      setQuizResults([]);
      setVerifiedCorrectCount(0);
      setCurrentGain(0);
      setTotalTimeLeft(Number(res.totalTimeSeconds || 60));
      setQuestionTimeLeft(Number(res.questionTimeSeconds || 10));
      setAnimatedPrize(0);
      setWinType('none');
      setGameState('playing');
      answerBusyRef.current = false;
      onBalanceRefresh?.();
      addNotification('Game started! Good luck.', 'info');
      speak("Game started! You have sixty seconds to answer six questions. Good luck!");
    } catch (error: any) {
      console.error('Failed to start game', error);
      addNotification(error?.message || 'Failed to start game. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnswer = useCallback(async (answerIndex: number) => {
    if (!sessionId || !currentQuestion || answerBusyRef.current) return;
    answerBusyRef.current = true;
    setIsAnswering(true);

    try {
      // Server validates answer against server-only question bank & enforces per-question timer
      const res = await arenaGameApi.quizAnswer(sessionId, currentQuestion.id, answerIndex);
      setCurrentGain(Number(res.currentGain || 0));

      if (res.finished || !res.nextQuestion) {
        await endGame(Boolean(res.timedOut));
      } else {
        setCurrentQuestionIndex(Number(res.currentIndex || currentQuestionIndex + 1));
        setCurrentQuestion(res.nextQuestion);
        setQuestionTimeLeft(Number(res.questionTimeSeconds || 10));
      }
    } catch (err: any) {
      addNotification(err?.message || 'Failed to submit answer.', 'error');
    } finally {
      answerBusyRef.current = false;
      setIsAnswering(false);
    }
  }, [sessionId, currentQuestion, currentQuestionIndex, endGame]);

  handleAnswerRef.current = (idx: number) => { void handleAnswer(idx); };
  endGameRef.current = (isTimeout?: boolean) => { void endGame(Boolean(isTimeout)); };

  // Total Game Timer
  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setTotalTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(() => endGameRef.current(true), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  // Question Timer (uses ref to avoid stale closure bugs)
  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setQuestionTimeLeft((prev) => {
        if (prev <= 1) {
          setTimeout(() => handleAnswerRef.current(-1), 0);
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState, currentQuestionIndex]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 border ${
                n.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                n.type === 'error' ? 'bg-red-50 border-red-100 text-red-700' :
                'bg-indigo-50 border-indigo-100 text-indigo-700'
              }`}
            >
              {n.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
               n.type === 'error' ? <AlertCircle className="w-5 h-5" /> :
               <Zap className="w-5 h-5" />}
              <span className="text-sm font-bold">{n.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deposit Wallet</p>
            <h3 className="text-xl font-black text-slate-900">₦{(user.depositWallet || 0).toLocaleString()}</h3>
          </div>
          <button 
            type="button"
            onClick={() => openShadowWallet('deposit')}
            title="Fund via Account Profile Wallet"
            className="ml-auto px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-md"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Fund</span>
          </button>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-emerald-600" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Win Wallet</p>
            <h3 className="text-xl font-black text-slate-900">₦{(user.playerWallet || 0).toLocaleString()}</h3>
          </div>
          <button 
            type="button"
            onClick={() => openShadowWallet('withdraw')}
            title="Cash Out Winnings via Account Profile Wallet"
            className="ml-auto px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-md"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Cash Out</span>
          </button>
        </div>
        <div className="bg-slate-900 p-6 rounded-[2.5rem] shadow-xl flex items-center gap-4 text-white">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
            <Star className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Stake</p>
            <h3 className="text-xl font-black">₦{stakeAmount}</h3>
          </div>
          <div className="ml-auto text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Potential Win</p>
            <h3 className="text-xl font-black text-emerald-400">₦{potentialWin}</h3>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'lobby' && (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-12 space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                      <Zap className="w-3 h-3" /> New Game Mode
                    </div>
                    <div className="flex items-center gap-2">
                      <CurrencySelector />
                      {onClose && (
                        <button 
                          onClick={onClose}
                          className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
                          title="Exit Arena"
                        >
                          <ArrowLeft className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h1 className="text-5xl font-black text-slate-900 tracking-tighter">
                    EFADO <span className="text-indigo-600">Money Quiz</span>
                  </h1>
                  <p className="text-slate-500 text-lg leading-relaxed">
                    Test your knowledge across 15 subjects and 20 challenging stages. Answer 6 questions correctly in 60 seconds to double your stake!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <Timer className="w-5 h-5 text-indigo-600 mb-2" />
                    <p className="text-xs font-black text-slate-900">60 Seconds</p>
                    <p className="text-[10px] text-slate-400">Total game time</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <HelpCircle className="w-5 h-5 text-indigo-600 mb-2" />
                    <p className="text-xs font-black text-slate-900">6 Questions</p>
                    <p className="text-[10px] text-slate-400">10s per question</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" /> Select Game Stage
                  </h3>
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-50 rounded-2xl border border-slate-100">
                    {stagesList.map((stage, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedStageIndex(idx)}
                        className={`p-3 rounded-xl border transition-all text-center flex flex-col gap-1 ${
                          selectedStageIndex === idx
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                        }`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-tighter">{stage.name}</span>
                        <span className="text-xs font-bold">₦{stage.stake.toLocaleString()}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-12 border-l border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-600" /> Select Subjects
                    </h3>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${
                      selectedSubjects.length >= 4 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      {selectedSubjects.length}/4 Selected
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-h-[32rem] overflow-y-auto p-4 bg-white/50 rounded-2xl border border-slate-200">
                    {subjectsList.map(s => (
                      <button
                        key={s}
                        onClick={() => toggleSubject(s)}
                        className={`flex items-center gap-2 p-3 rounded-xl border transition-all text-left ${
                          selectedSubjects.includes(s)
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                        }`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${selectedSubjects.includes(s) ? 'bg-white' : 'bg-indigo-400'}`} />
                        <span className="text-xs font-bold">{s}</span>
                      </button>
                    ))}
                  </div>
                  {selectedSubjects.length < 4 && (
                    <p className="mt-4 text-[10px] text-amber-600 font-bold uppercase tracking-widest flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Select at least 4 subjects to start
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-center">
              <button 
                onClick={startGame}
                disabled={isProcessing || selectedSubjects.length < 4}
                className="w-full max-w-md py-6 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-lg shadow-2xl shadow-indigo-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale disabled:hover:scale-100"
              >
                {isProcessing ? (
                  <RefreshCcw className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    <Play className="w-6 h-6 fill-current" />
                    Stake ₦{stakeAmount} & Start
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-3xl mx-auto space-y-8"
          >
            {/* Game HUD */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="px-4 py-2 bg-white rounded-2xl border border-slate-100 shadow-xl flex flex-col items-center justify-center">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{currentStage.name}</span>
                  <span className="text-xs font-black text-indigo-600">₦{stakeAmount.toLocaleString()}</span>
                </div>
                <div className="w-16 h-16 bg-white rounded-2xl border border-slate-100 shadow-xl flex flex-col items-center justify-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</span>
                  <span className="text-xl font-black text-slate-900">{totalTimeLeft}s</span>
                </div>
                <div className="w-16 h-16 bg-indigo-600 rounded-2xl shadow-xl flex flex-col items-center justify-center text-white">
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Q</span>
                  <span className="text-xl font-black">{questionTimeLeft}s</span>
                </div>
              </div>

              <div className="flex gap-2">
                {[...Array(6)].map((_, i) => (
                  <div 
                    key={i}
                    className={`w-3 h-3 rounded-full border-2 transition-all ${
                      i < currentQuestionIndex ? 'bg-emerald-500 border-emerald-500' :
                      i === currentQuestionIndex ? 'bg-indigo-500 border-indigo-500 animate-pulse' :
                      'bg-slate-100 border-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-2xl space-y-8">
              <div className="space-y-2">
                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {currentQuestion?.subject || 'Quiz'}
                </span>
                <h2 className="text-3xl font-black text-slate-900 leading-tight">
                  {currentQuestion?.question || 'Loading question...'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(currentQuestion?.options || []).map((opt, idx) => (
                  <button
                    key={idx}
                    disabled={isAnswering}
                    onClick={() => handleAnswer(idx)}
                    className="group flex items-center gap-4 p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 disabled:opacity-60 transition-all text-left"
                  >
                    <div className="w-10 h-10 bg-white rounded-xl border border-slate-200 flex items-center justify-center font-black text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-200 transition-all">
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="font-bold text-slate-700 group-hover:text-indigo-900">{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {gameState === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto text-center space-y-8 relative"
          >
            {/* Confetti-like particles for Big Win */}
            {winType === 'big' && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      top: "50%", 
                      left: "50%", 
                      scale: 0,
                      rotate: 0 
                    }}
                    animate={{ 
                      top: `${Math.random() * 100}%`, 
                      left: `${Math.random() * 100}%`,
                      scale: [0, 1, 0],
                      rotate: 360,
                      opacity: [0, 1, 0]
                    }}
                    transition={{ 
                      duration: 2 + Math.random() * 2,
                      repeat: Infinity,
                      delay: Math.random() * 2
                    }}
                    className={`absolute w-4 h-4 rounded-sm ${
                      ['bg-yellow-400', 'bg-indigo-400', 'bg-emerald-400', 'bg-pink-400'][i % 4]
                    }`}
                  />
                ))}
              </div>
            )}

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`w-40 h-40 mx-auto rounded-full flex items-center justify-center shadow-2xl relative ${
                winType === 'big' ? 'bg-yellow-100 text-yellow-600 ring-8 ring-yellow-50' :
                winType === 'small' ? 'bg-emerald-100 text-emerald-600' :
                'bg-slate-100 text-slate-400'
              }`}
            >
              {winType === 'big' ? (
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Trophy className="w-20 h-20" />
                </motion.div>
              ) : winType === 'small' ? (
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <CheckCircle2 className="w-20 h-20" />
                </motion.div>
              ) : (
                <Brain className="w-20 h-20" />
              )}

              {winType === 'big' && (
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="absolute -top-4 -right-4 bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-xl"
                >
                  Champion!
                </motion.div>
              )}
            </motion.div>

            <div className="space-y-2">
              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-5xl font-black text-slate-900 tracking-tighter"
              >
                {winType === 'big' ? 'CHAMPION WIN!' : 
                 winType === 'small' ? 'GREAT JOB!' : 'GAME OVER'}
              </motion.h2>
              <p className="text-slate-500 font-medium">
                {currentStage.name} Result: You answered {verifiedCorrectCount} of 6 questions correctly.
              </p>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stake</p>
                  <p className="text-xl font-black text-slate-900">₦{stakeAmount}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl text-left overflow-hidden">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Winnings</p>
                  <motion.p 
                    key={animatedPrize}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className={`text-2xl font-black ${
                      winType !== 'none' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {winType !== 'none' ? `+${formatPrice(animatedPrize)}` : `-${formatPrice(stakeAmount)}`}
                  </motion.p>
                </div>
              </div>

              <div className="space-y-3">
                {quizResults.map((r, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        r.isCorrect ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                      }`}>
                        {r.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      </div>
                      <span className="text-xs font-bold text-slate-600">{r.subject}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {r.isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setGameState('lobby')}
                className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Back to Lobby
              </button>
              <button 
                onClick={startGame}
                className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Play Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
