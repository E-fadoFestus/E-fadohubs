import React, { useState, useRef } from 'react';
import { InternalScrollController } from './InternalScrollController';
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Play,
  Download,
  CheckCircle2,
  X,
  File,
  Layout,
  Calendar,
  User,
  ArrowLeft,
  Sparkles,
  BookOpen,
  Target,
  BarChart3,
  Puzzle,
  MessageSquare,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../../types';
import { CurrencySelector } from '../CurrencySelector';
import { useCurrency } from '../../lib/CurrencyContext';
import { EfadoZoom } from '../EfadoZoom';
import { JambPaymentPortal, SEMINAR_PASSES_STORAGE_KEY } from './JambPaymentPortal';
import { FacilitatorDashboard } from './FacilitatorDashboard';
import { StudentClassScheduleView } from './StudentClassScheduleView';
import { SeminarSchedulePopup } from './SeminarSchedulePopup';
import { SeminarPostClassModal } from './SeminarPostClassModal';
import {
  JAMB_SUPPORTED_CURRENCIES,
  isReachFacilitator,
  parseClassCode
} from '../../constants/classGrouping';
import { isValidSeminarAccessCode } from '../../constants/seminarManagerConfig';
import { getBackendUrl } from '../../config/backend';
import { db, doc, getDoc, updateDoc } from '../../firebase';
import { ManualVerifyPaymentBar } from '../payments/ManualVerifyPaymentBar';

interface SeminarMaterial {
  id: string;
  name: string;
  size: string;
  type: string;
  uploadDate: string;
}

interface AgendaSlide {
  id: string;
  title: string;
  content: string;
  type: 'bullet' | 'header' | 'quote' | 'image';
}

interface SeminarSession {
  id: string;
  topic: string;
  date: string;
  teacher: string;
  defaultMinutes: number;
  defaultDays: number;
  iconType: 'physics' | 'english' | 'maths';
}

const NEXT_SEMINAR: SeminarSession = {
  id: 'sem_maths',
  topic: 'Maths Speed Tactics',
  date: 'Saturday • 10am',
  teacher: 'EFADO - Facilitator',
  defaultMinutes: 30,
  defaultDays: 5,
  iconType: 'maths',
};

const UPCOMING_SEMINARS: SeminarSession[] = [
  {
    id: 'sem_physics',
    topic: 'Physics Motion Basics',
    date: 'Sun • 4pm',
    teacher: 'Engr. Musa',
    defaultMinutes: 30,
    defaultDays: 5,
    iconType: 'physics',
  },
  {
    id: 'sem_english',
    topic: 'English Comprehension Tips',
    date: 'Mon • 5pm',
    teacher: 'Prof. Ade',
    defaultMinutes: 30,
    defaultDays: 3,
    iconType: 'english',
  },
];

const SEMINAR_CURRENCY_MAP: Record<string, { symbol: string; ngnPerUnit: number }> = {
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

export const SeminarPortal: React.FC<{
  onClose: () => void;
  user: UserProfile;
  onOpenPracticeCBT?: () => void;
  onOpenMyResult?: () => void;
}> = ({ onClose, user, onOpenPracticeCBT, onOpenMyResult }) => {
  const seminarPortalRef = useRef<HTMLDivElement>(null);
  const { selectedCurrency } = useCurrency();
  const curCode = SEMINAR_CURRENCY_MAP[selectedCurrency.code] ? selectedCurrency.code : 'NGN';
  const curMeta = SEMINAR_CURRENCY_MAP[curCode];

  const [portalMode, setPortalMode] = useState<'learn' | 'resources' | 'schedule' | 'chat'>('learn');
  const [activeTab, setActiveTab] = useState<'materials' | 'agenda' | 'preview'>('materials');
  const [showFacilitatorDashboard, setShowFacilitatorDashboard] = useState(false);

  // Student Seminar & Zoom State
  const [selectedSeminar, setSelectedSeminar] = useState<SeminarSession>(NEXT_SEMINAR);
  const [showSeminarPayment, setShowSeminarPayment] = useState(false);
  const [seminarCodeInput, setSeminarCodeInput] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list) && list.length > 0 && list[0]?.code) {
        return list[0].code;
      }
    } catch {}
    return '';
  });
  const [codeMessage, setCodeMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [showSchedulePopup, setShowSchedulePopup] = useState(false);
  const [showPostClassModal, setShowPostClassModal] = useState(false);
  const [postClassInitialTab, setPostClassInitialTab] = useState<'replay' | 'materials' | 'certificate' | 'feedback'>('replay');
  const [waitingRoomInfo, setWaitingRoomInfo] = useState<{
    code: string;
    groupId: string;
    topic: string;
    date: string;
    displayTimeRange: string;
    startAtIso: string;
    studentName: string;
    durationMinutes: number;
    scheduleId: string;
  } | null>(null);
  const [waitingCountdown, setWaitingCountdown] = useState<string>('--:--');
  const [showZoomClass, setShowZoomClass] = useState(false);
  const [activeZoomSession, setActiveZoomSession] = useState<{
    seminarId: string;
    topic: string;
    teacher: string;
    seminarCode?: string;
    studentName?: string;
    durationMinutes?: number;
    groupId?: string;
    deviceSessionId?: string;
  }>({
    seminarId: NEXT_SEMINAR.id,
    topic: NEXT_SEMINAR.topic,
    teacher: NEXT_SEMINAR.teacher,
  });

  const deviceSessionId = React.useMemo(() => {
    try {
      const key = 'efado_seminar_device_session';
      const existing = sessionStorage.getItem(key);
      if (existing) return existing;
      const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, created);
      return created;
    } catch {
      return `dev_${Date.now().toString(36)}`;
    }
  }, []);

  const isTeacher = isReachFacilitator(user);

  // Live countdown tick for EFADO Waiting Room (10 mins before class)
  React.useEffect(() => {
    if (!waitingRoomInfo) return;
    const tick = () => {
      const diff = Math.max(0, Date.parse(waitingRoomInfo.startAtIso) - Date.now());
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setWaitingCountdown(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [waitingRoomInfo]);

  // Existing Teacher Resources & Agenda Persistence (Preserved)
  const [materials, setMaterials] = useState<SeminarMaterial[]>(() => {
    const saved = localStorage.getItem('efado_seminar_materials');
    return saved
      ? JSON.parse(saved)
      : [
          { id: '1', name: 'JAMB_Success_Syllabus.pdf', size: '2.4 MB', type: 'application/pdf', uploadDate: '2025-05-10' },
          { id: '2', name: 'Exam_Time_Guide.docx', size: '1.1 MB', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', uploadDate: '2025-05-12' },
        ];
  });

  const [agenda, setAgenda] = useState<AgendaSlide[]>(() => {
    const saved = localStorage.getItem('efado_seminar_agenda');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: '1',
            title: 'Introduction to JAMB Success',
            content: 'Understand how JAMB questions work. Practice with the CBT screen. Aim for your target score.',
            type: 'header',
          },
          {
            id: '2',
            title: 'Time Management',
            content: 'Managing 2 hours across 180 questions. Spend under 40 seconds per question. Skip hard ones and come back.',
            type: 'bullet',
          },
          {
            id: '3',
            title: 'Subject Tips',
            content: 'English tip: Read the question before the passage. Maths tip: Check options to work faster.',
            type: 'bullet',
          },
        ];
  });

  React.useEffect(() => {
    localStorage.setItem('efado_seminar_materials', JSON.stringify(materials));
  }, [materials]);

  React.useEffect(() => {
    localStorage.setItem('efado_seminar_agenda', JSON.stringify(agenda));
  }, [agenda]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newMaterials: SeminarMaterial[] = Array.from(files).map((f) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: f.name,
        size: (f.size / (1024 * 1024)).toFixed(1) + ' MB',
        type: f.type,
        uploadDate: new Date().toISOString().split('T')[0],
      }));
      setMaterials([...materials, ...newMaterials]);
    }
  };

  const addSlide = () => {
    const newSlide: AgendaSlide = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Lesson Slide',
      content: 'Write your class note here...',
      type: 'bullet',
    };
    setAgenda([...agenda, newSlide]);
    setActiveTab('agenda');
  };

  const updateSlide = (id: string, updates: Partial<AgendaSlide>) => {
    setAgenda(agenda.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const removeSlide = (id: string) => {
    setAgenda(agenda.filter((s) => s.id !== id));
    if (currentSlide >= agenda.length - 1) setCurrentSlide(Math.max(0, agenda.length - 2));
  };

  const removeMaterial = (id: string) => {
    setMaterials(materials.filter((m) => m.id !== id));
  };

  const formatSeminarStartingPrice = (minutes: number, days: number) => {
    const ngnPrice = Math.max(500, Math.round((minutes / 30) * 500 * days));
    const converted =
      curCode === 'NGN' ? ngnPrice : Math.max(1, Math.round((ngnPrice / curMeta.ngnPerUnit) * 100) / 100);
    return `${curMeta.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: curCode === 'NGN' ? 0 : Number.isInteger(converted) ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleEnterClassWithCode = async (overrideCode?: string) => {
    setCodeMessage(null);
    const cleanCode = (typeof overrideCode === 'string' ? overrideCode : seminarCodeInput)
      .trim()
      .toUpperCase();
    if (!cleanCode) {
      setCodeMessage({
        type: 'error',
        text: 'Enter your Seminar Code first, or tap JOIN SEMINAR to pay and get a code.',
      });
      return;
    }

    setCheckingCode(true);
    try {
      // STRICT BACKEND TIME LOCK & SINGLE-DEVICE CHECK (fixes bug where NOT_SCHEDULED let students enter class)
      let verifiedBackendSchedule: any = null;
      let verifiedBackendRecord: any = null;
      if (isValidSeminarAccessCode(cleanCode)) {
        try {
          const semRes = await fetch(getBackendUrl('/api/seminar-manager/verify-code'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              code: cleanCode,
              deviceSessionId,
              isTutor: isTeacher,
            }),
          });
          const semJson = await semRes.json().catch(() => null);

          if (semRes.status === 409 && semJson?.deviceBlocked) {
            setCodeMessage({
              type: 'error',
              text: semJson.message || 'This code is already active on another device. Close the other session first.',
            });
            return;
          }

          if (semRes.status === 403 && semJson?.unactivated) {
            setCodeMessage({
              type: 'error',
              text: semJson.message || 'This seminar code has not been activated yet.',
            });
            return;
          }

          if (semRes.status === 404 && semJson && semJson.found === false) {
            setCodeMessage({
              type: 'error',
              text: semJson.message || 'Seminar Access Code not found or not paid yet.',
            });
            return;
          }

          if (semRes.ok && semJson?.found) {
            verifiedBackendRecord = semJson.record || null;
            verifiedBackendSchedule = semJson.schedule || null;
            const lockState = semJson.timeLock?.state;

            // WAITING ROOM ONLY (10 mins before class start)
            if (lockState === 'WAITING_ROOM' && semJson.schedule && !isTeacher) {
              setWaitingRoomInfo({
                code: cleanCode,
                groupId: verifiedBackendRecord?.groupId || semJson.schedule.groupId,
                topic: semJson.schedule.topic || verifiedBackendRecord?.seminarTopic || 'EFADO Live Seminar',
                date: semJson.schedule.date,
                displayTimeRange: semJson.schedule.displayTimeRange,
                startAtIso: semJson.schedule.startAtIso,
                studentName: verifiedBackendRecord?.studentName || user?.displayName || 'Student',
                durationMinutes: Number(verifiedBackendRecord?.minutesPerDay) || 60,
                scheduleId: semJson.schedule.id || 'sem_scheduled',
              });
              return;
            }

            // STRICT BLOCK: NOT_SCHEDULED, BEFORE, or ENDED
            if (!isTeacher && !semJson.allowed) {
              if (lockState === 'ENDED') {
                setPostClassInitialTab('replay');
                setCodeMessage({
                  type: 'info',
                  text: semJson.message || 'Your class has ended. Watch the 7-day Replay or download Notes below.',
                });
              } else {
                setCodeMessage({
                  type: 'info',
                  text:
                    semJson.message ||
                    semJson.timeLock?.message ||
                    'Wait for Schedule Date. Your group has not been scheduled yet.',
                });
              }
              return;
            }
          } else if (!semRes.ok && !isTeacher) {
            setCodeMessage({
              type: 'error',
              text: semJson?.message || 'Wait for Schedule Date. Could not verify your class time right now.',
            });
            return;
          }
        } catch {
          if (!isTeacher) {
            setCodeMessage({
              type: 'error',
              text: 'Unable to check your schedule time lock right now. Please check your connection and try again.',
            });
            return;
          }
        }
      }

      let matchedPass: any = null;

      try {
        const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        if (Array.isArray(list)) {
          matchedPass = list.find(
            (p: any) => String(p?.code || '').trim().toUpperCase() === cleanCode && p?.paid === true
          );
        }
      } catch {}

      if (!matchedPass) {
        try {
          const snap = await getDoc(doc(db, 'jamb_seminar_passes', cleanCode));
          if (snap.exists()) {
            const data = snap.data();
            if (data?.paid === true) {
              matchedPass = data;
            }
          }
        } catch {}
      }

      if (!matchedPass && (cleanCode === 'EFADO-JAMB-0045' || cleanCode === 'EFADO-1HR-8AM-4821')) {
        matchedPass = {
          code: cleanCode,
          groupId: cleanCode === 'EFADO-1HR-8AM-4821' ? 'CLASS-1HR-8AM' : 'CLASS-30M-8AM',
          classLabel: cleanCode === 'EFADO-1HR-8AM-4821' ? 'Class 1HR-8AM' : 'Class 30M-8AM',
          paid: true,
          seminarTopic: NEXT_SEMINAR.topic,
          minutesPerDay: cleanCode === 'EFADO-1HR-8AM-4821' ? 60 : NEXT_SEMINAR.defaultMinutes,
          days: NEXT_SEMINAR.defaultDays,
          present: true,
        };
      }

      // Check backend /api/class-groups/verify-code for EFADO-[HOURS]-[TIME]-[4DIGIT] passes
      if (!matchedPass) {
        try {
          const verifyRes = await fetch(getBackendUrl('/api/class-groups/verify-code'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: cleanCode }),
          });
          const verifyJson = await verifyRes.json().catch(() => null);
          if (verifyRes.ok && verifyJson?.valid) {
            const parsed = parseClassCode(cleanCode);
            const src = verifyJson.member || verifyJson.pass || {};
            matchedPass = {
              code: cleanCode,
              groupId: verifyJson.groupId || src.groupId || parsed.groupId,
              classLabel: verifyJson.classLabel || src.classLabel || parsed.classLabel,
              name: src.studentName || src.name || user?.displayName || 'Student',
              paid: true,
              seminarTopic: src.seminarTopic || NEXT_SEMINAR.topic,
              minutesPerDay: Number(verifyJson.minutesPerDay || src.minutesPerDay || parsed.minutesPerDay || 60),
              days: Number(src.days || 5),
              expiresAt: src.expiresAt,
              present: true,
            };
          }
        } catch {}
      }

      if (!matchedPass) {
        setCodeMessage({
          type: 'error',
          text: 'Code not found or not paid yet. Please tap JOIN SEMINAR to pay first.',
        });
        return;
      }

      if (matchedPass.expiresAt && new Date(matchedPass.expiresAt).getTime() < Date.now()) {
        setCodeMessage({
          type: 'error',
          text: 'This Seminar Code has expired. Please pay for new days to continue.',
        });
        return;
      }

      const parsedCodeMeta = parseClassCode(cleanCode);
      const resolvedGroupId = matchedPass.groupId || parsedCodeMeta.groupId;

      try {
        const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        const arr = Array.isArray(list) ? list : [];
        const exists = arr.some((item: any) => String(item?.code || '').trim().toUpperCase() === cleanCode);
        const updated = exists
          ? arr.map((item: any) =>
              String(item?.code || '').trim().toUpperCase() === cleanCode
                ? {
                    ...item,
                    ...(resolvedGroupId ? { groupId: resolvedGroupId } : {}),
                    present: true,
                    lastEnteredAt: new Date().toISOString()
                  }
                : item
            )
          : [
              {
                ...matchedPass,
                ...(resolvedGroupId ? { groupId: resolvedGroupId } : {}),
                present: true,
                lastEnteredAt: new Date().toISOString()
              },
              ...arr
            ];
        localStorage.setItem(SEMINAR_PASSES_STORAGE_KEY, JSON.stringify(updated));
      } catch {}

      try {
        await updateDoc(doc(db, 'jamb_seminar_passes', cleanCode), {
          present: true,
          lastEnteredAt: new Date().toISOString(),
        });
      } catch {}

      // TOPIC MUST MATCH: Always prefer Boss-scheduled schedule.topic over hardcoded NEXT_SEMINAR.topic!
      const resolvedTopic =
        verifiedBackendSchedule?.topic ||
        verifiedBackendRecord?.seminarTopic ||
        matchedPass.seminarTopic ||
        selectedSeminar.topic;
      const resolvedSeminarId =
        verifiedBackendSchedule?.groupId ||
        resolvedGroupId ||
        (resolvedTopic.toLowerCase().includes('physics')
          ? 'sem_physics'
          : resolvedTopic.toLowerCase().includes('english')
            ? 'sem_english'
            : selectedSeminar.id || 'sem_maths');

      setWaitingRoomInfo(null);
      setActiveZoomSession({
        seminarId: resolvedSeminarId,
        topic: resolvedTopic,
        teacher: selectedSeminar.teacher,
        seminarCode: cleanCode,
        studentName:
          verifiedBackendRecord?.studentName ||
          matchedPass.name ||
          user?.displayName ||
          user?.email?.split('@')[0] ||
          'Student',
        durationMinutes:
          Number(verifiedBackendRecord?.minutesPerDay || matchedPass.minutesPerDay) ||
          selectedSeminar.defaultMinutes,
        groupId: verifiedBackendRecord?.groupId || resolvedGroupId,
        deviceSessionId,
      });
      setShowZoomClass(true);
    } finally {
      setCheckingCode(false);
    }
  };

  const openSeminarCheckout = (session: SeminarSession) => {
    setSelectedSeminar(session);
    setCodeMessage(null);
    setShowSeminarPayment(true);
  };

  return (
    <motion.div
      ref={seminarPortalRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[#F7F8FC] text-[#0A1D4E] flex flex-col overflow-y-auto pb-24"
    >
      <InternalScrollController containerRef={seminarPortalRef} label="Learn Nav" />

      {portalMode === 'learn' ? (
        <>
          {/* Soft Lavender Header Section matching Picture 4 */}
          <div className="bg-gradient-to-b from-[#BDB2FF] via-[#CBC0FF] to-[#D4CCFF] rounded-b-[2.5rem] shadow-sm">
            <header className="w-full max-w-xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white/85 border border-white text-[#0A1D4E] hover:bg-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
                {isTeacher && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowFacilitatorDashboard(true)}
                      className="px-3 py-2 min-h-[40px] rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] text-white text-xs font-extrabold shadow-sm cursor-pointer inline-flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>REACH Facilitator</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveZoomSession({
                          seminarId: selectedSeminar.id,
                          topic: selectedSeminar.topic,
                          teacher: selectedSeminar.teacher,
                          seminarCode: 'EFADO-JAMB-0045',
                          studentName: user?.displayName || selectedSeminar.teacher,
                          durationMinutes: selectedSeminar.defaultMinutes,
                        });
                        setShowZoomClass(true);
                      }}
                      className="px-3 py-2 min-h-[40px] rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-xs font-extrabold shadow-sm cursor-pointer"
                    >
                      Teacher Class
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setPortalMode('resources')}
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-white/85 hover:bg-white border border-white text-xs font-extrabold text-[#3B0A8C] shadow-sm cursor-pointer"
                >
                  Study Notes
                </button>
                <CurrencySelector allowedCodes={Object.keys(JAMB_SUPPORTED_CURRENCIES)} />
              </div>
            </header>

            <div className="w-full max-w-xl mx-auto px-4 sm:px-6 pt-1 pb-6 space-y-4">
              <h1 className="text-2xl sm:text-3xl font-black text-center text-[#3B0A8C] tracking-tight">
                LEARN - Live Seminar
              </h1>

              {/* White Next Live Seminar Card */}
              <section className="bg-white rounded-[1.75rem] p-5 shadow-md space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#3B0A8C]">
                    <Calendar className="w-4 h-4 text-[#5B21B6]" />
                    <span>Next Live Seminar</span>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#0066F5]">
                    From {formatSeminarStartingPrice(NEXT_SEMINAR.defaultMinutes, 1)}/day
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-[#0A1D4E] leading-snug">
                  Topic: {NEXT_SEMINAR.topic}
                </h2>

                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-2.5 text-sm font-semibold text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Date: {NEXT_SEMINAR.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Teacher: {NEXT_SEMINAR.teacher}</span>
                    </div>
                  </div>

                  <img
                    src="/assets/efado-facilitator.png"
                    alt="EFADO - Facilitator"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-md border border-slate-100 shrink-0 select-none"
                  />
                </div>
              </section>

              {/* Big Blue JOIN SEMINAR Button */}
              <button
                type="button"
                onClick={() => openSeminarCheckout(NEXT_SEMINAR)}
                className="w-full min-h-[56px] py-3.5 px-6 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-xl font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                JOIN SEMINAR
              </button>
            </div>
          </div>

          {/* Lower Light Canvas matching Picture 4 */}
          <main className="w-full max-w-xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
            {/* Quick Student Shortcuts: My Schedule & Group Chat */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPortalMode('schedule')}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0A1D4E] text-xs sm:text-sm font-black shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#0066F5]" />
                <span>My Schedule</span>
              </button>
              <button
                type="button"
                onClick={() => setPortalMode('chat')}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-purple-50 border border-purple-200 text-[#3B0A8C] text-xs sm:text-sm font-black shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#4B00B5]" />
                <span>Group Chat</span>
              </button>
            </div>

            {/* Enter Your Seminar Code */}
            <section className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E]">
                Enter Your Seminar Code
              </h2>

              <div className="flex items-stretch gap-2.5">
                <input
                  type="text"
                  value={seminarCodeInput}
                  onChange={(e) => {
                    setSeminarCodeInput(e.target.value.toUpperCase());
                    setCodeMessage(null);
                  }}
                  placeholder={'Enter Code (e.g. EFADO-30M-8AM-8854)'}
                  className="flex-1 min-w-0 min-h-[54px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-[#0A1D4E] uppercase tracking-wide placeholder:normal-case placeholder:font-medium placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-[#4B00B5]"
                />
                <button
                  type="button"
                  disabled={checkingCode}
                  onClick={() => void handleEnterClassWithCode()}
                  className="min-h-[54px] px-5 py-3 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] disabled:opacity-60 text-white text-sm sm:text-base font-black tracking-wide shadow-sm active:scale-[0.98] transition-all cursor-pointer shrink-0"
                >
                  {checkingCode ? 'Checking...' : 'ENTER CLASS'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowSchedulePopup(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#DCEBFF] hover:bg-sky-200/80 border border-sky-300 text-[#0A1D4E] text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Calendar className="w-4 h-4 text-[#0066F5]" />
                  <span>Click to See Your Schedule</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!seminarCodeInput.trim()) {
                      setCodeMessage({ type: 'error', text: 'Enter your EFADO Seminar Code first to open Replay, Notes, Certificate, or Feedback.' });
                      return;
                    }
                    setPostClassInitialTab('replay');
                    setShowPostClassModal(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-300 text-[#3B0A8C] text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Play className="w-4 h-4 text-[#4B00B5]" />
                  <span>Replay · Notes · Cert · Rate</span>
                </button>
              </div>

              {codeMessage && (
                <div
                  className={`p-3.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 ${
                    codeMessage.type === 'info'
                      ? 'bg-amber-50 border-amber-300 text-amber-950'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  <span>{codeMessage.text}</span>
                  {codeMessage.type === 'info' ? (
                    <button
                      type="button"
                      onClick={() => setShowSchedulePopup(true)}
                      className="px-3 py-1.5 rounded-lg bg-[#0066F5] text-white text-xs font-black shrink-0 cursor-pointer"
                    >
                      See Schedule
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openSeminarCheckout(NEXT_SEMINAR)}
                      className="px-3 py-1.5 rounded-lg bg-[#0066F5] text-white text-xs font-black shrink-0 cursor-pointer"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              )}

              <ManualVerifyPaymentBar
                variant="classes"
                productType="SEMINAR"
                email={user?.email}
                phone={user?.phoneNumber}
                compact
                onVerified={(res) => {
                  const code = String(res?.classCode || res?.pin || '').trim();
                  if (code) {
                    setSeminarCodeInput(code);
                    setCodeMessage(null);
                  }
                }}
              />
            </section>

            {/* Upcoming Seminars */}
            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E]">
                Upcoming Seminars
              </h2>

              <div className="space-y-2.5">
                {UPCOMING_SEMINARS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openSeminarCheckout(item)}
                    className="w-full bg-white hover:bg-sky-50/70 border border-slate-200 rounded-2xl px-4 py-3.5 shadow-sm flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.iconType === 'physics' ? (
                        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                          <Puzzle className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                      <span className="text-sm sm:text-base font-bold text-[#0A1D4E] truncate">
                        {item.topic}
                      </span>
                    </div>

                    <span className="text-xs sm:text-sm font-semibold text-slate-600 shrink-0">
                      {item.date}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </main>
        </>
      ) : portalMode === 'schedule' || portalMode === 'chat' ? (
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setPortalMode('learn')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-slate-200 text-[#0A1D4E] text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Seminar</span>
            </button>
            <CurrencySelector allowedCodes={Object.keys(JAMB_SUPPORTED_CURRENCIES)} />
          </div>

          <StudentClassScheduleView
            user={user}
            initialSection={portalMode === 'chat' ? 'chat' : 'schedule'}
          />
        </main>
      ) : (
        /* Preserved Study Notes & Class Slides View */
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setPortalMode('learn')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-slate-200 text-[#0A1D4E] text-sm font-bold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Seminar</span>
            </button>
            <CurrencySelector allowedCodes={Object.keys(SEMINAR_CURRENCY_MAP)} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#4B00B5]" />
              <span className="text-sm font-black text-[#0A1D4E]">Teacher Study Notes & Slides</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[
                { id: 'materials', label: 'Notes', icon: FileText },
                { id: 'agenda', label: 'Slides', icon: Layout },
                { id: 'preview', label: 'Watch Slides', icon: Play },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#4B00B5] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'materials' && (
              <motion.div
                key="materials"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                  <div>
                    <h3 className="text-2xl font-black text-[#0A1D4E]">Class Notes & Files</h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Upload and share JAMB study guides and past question sheets.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-3.5 bg-[#0066F5] hover:bg-[#0052CC] text-white rounded-xl font-black text-xs shadow-sm active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" /> Upload File
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    onChange={handleFileUpload}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {materials.map((file) => (
                    <div
                      key={file.id}
                      className="p-5 bg-white border border-slate-200 rounded-2xl flex items-center gap-4 shadow-sm"
                    >
                      <div className="w-12 h-12 bg-sky-100 text-[#0066F5] rounded-xl flex items-center justify-center shrink-0">
                        <File className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-black text-[#0A1D4E] truncate">{file.name}</h4>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">
                          {file.size} · {file.uploadDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([`Study note: ${file.name}`], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = file.name;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="p-2.5 bg-slate-100 hover:bg-sky-100 rounded-xl text-slate-600 hover:text-[#0066F5] cursor-pointer"
                          aria-label="Download file"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMaterial(file.id)}
                          className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer"
                          aria-label="Remove file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'agenda' && (
              <motion.div
                key="agenda"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                  <div>
                    <h3 className="text-2xl font-black text-[#0A1D4E]">Class Slides</h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Edit lesson slides shown during live seminar classes.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" /> Watch Slides
                    </button>
                    <button
                      type="button"
                      onClick={addSlide}
                      className="px-4 py-2.5 bg-[#0B8A3E] hover:bg-[#087333] text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Slide
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {agenda.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#4B00B5]">Slide {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeSlide(slide.id)}
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        value={slide.title}
                        onChange={(e) => updateSlide(slide.id, { title: e.target.value })}
                        placeholder="Slide Title"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-lg font-black text-[#0A1D4E] outline-none focus:border-[#4B00B5]"
                      />
                      <textarea
                        value={slide.content}
                        onChange={(e) => updateSlide(slide.id, { content: e.target.value })}
                        placeholder="Write lesson note..."
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 outline-none focus:border-[#4B00B5] resize-none"
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'preview' && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-md text-center space-y-6"
              >
                {agenda.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
                      <span className="inline-flex items-center gap-1.5 text-[#4B00B5]">
                        <Sparkles className="w-4 h-4" /> Class Lesson Slide
                      </span>
                      <span>
                        {currentSlide + 1} / {agenda.length}
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-4xl font-black text-[#0A1D4E]">
                      {agenda[currentSlide].title}
                    </h3>
                    <p className="text-base sm:text-lg font-medium text-slate-700 max-w-2xl mx-auto leading-relaxed">
                      {agenda[currentSlide].content}
                    </p>

                    <div className="flex items-center justify-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
                        disabled={currentSlide === 0}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 disabled:opacity-40 text-slate-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" /> Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentSlide((prev) => Math.min(agenda.length - 1, prev + 1))}
                        disabled={currentSlide === agenda.length - 1}
                        className="px-4 py-2.5 rounded-xl bg-[#4B00B5] disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        Next <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-sm font-bold text-slate-500">No slides added yet.</p>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('agenda')}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-500 hover:text-[#0A1D4E] cursor-pointer"
                >
                  <X className="w-4 h-4" /> Back to Slides
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      )}

      {/* Bottom Bar Matching Picture 4: Learn | Practice CBT | My Result */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2.5 shadow-lg">
        <div className="max-w-xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setPortalMode('learn')}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#D7CCFF] text-[#3B0A8C] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Learn</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenPracticeCBT) {
                onOpenPracticeCBT();
              } else {
                onClose();
              }
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#EDEDED] hover:bg-slate-200 text-[#1E293B] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Practice CBT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenMyResult) {
                onOpenMyResult();
              } else {
                onClose();
              }
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#EDEDED] hover:bg-slate-200 text-[#1E293B] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>My Result</span>
          </button>
        </div>
      </nav>

      {/* Paystack Seminar Payment Modal */}
      <AnimatePresence>
        {showSeminarPayment && (
          <JambPaymentPortal
            user={user}
            initialMode="seminar"
            seminarTopic={selectedSeminar.topic}
            seminarDate={selectedSeminar.date}
            seminarTeacher={selectedSeminar.teacher}
            initialMinutes={selectedSeminar.defaultMinutes}
            initialDays={selectedSeminar.defaultDays}
            onPaymentSuccess={(details) => {
              setSeminarCodeInput(details.code);
            }}
            onClose={() => setShowSeminarPayment(false)}
          />
        )}
      </AnimatePresence>

      {/* Live Zoom Class Modal */}
      <AnimatePresence>
        {showZoomClass && (
          <EfadoZoom
            seminarId={activeZoomSession.seminarId}
            sessionName={activeZoomSession.topic}
            category="JAMB Live Class"
            hostName={activeZoomSession.teacher}
            seminarCode={activeZoomSession.seminarCode}
            studentName={activeZoomSession.studentName}
            durationMinutes={activeZoomSession.durationMinutes}
            groupId={activeZoomSession.groupId}
            deviceSessionId={activeZoomSession.deviceSessionId}
            user={user}
            onClose={() => setShowZoomClass(false)}
          />
        )}
      </AnimatePresence>

      {/* Dedicated EFADO Waiting Room (opens 10 mins before class start) */}
      <AnimatePresence>
        {waitingRoomInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2400] bg-gradient-to-b from-[#0A1D4E] via-[#1E2978] to-[#3B0A8C] text-white flex items-center justify-center p-5"
          >
            <div className="w-full max-w-md bg-white text-[#0A1D4E] rounded-[2rem] p-6 sm:p-8 shadow-2xl text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-purple-100 text-[#4B00B5] flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-[#4B00B5]">
                  EFADO Waiting Room · {waitingRoomInfo.groupId}
                </p>
                <h2 className="text-2xl font-black mt-1">{waitingRoomInfo.topic}</h2>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Code: <span className="font-mono font-black text-[#0A1D4E]">{waitingRoomInfo.code}</span> · {waitingRoomInfo.displayTimeRange}
                </p>
              </div>
              <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 py-5 px-4 space-y-1">
                <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Class Starts In
                </p>
                <p className="text-4xl font-black font-mono text-[#0066F5]">{waitingCountdown}</p>
              </div>
              <p className="text-xs font-semibold text-slate-600">
                You are in the Waiting Room only. Main class unlocks automatically at your scheduled time — all students enter muted.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleEnterClassWithCode()}
                  className="py-3 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-black cursor-pointer"
                >
                  Check Now
                </button>
                <button
                  type="button"
                  onClick={() => setWaitingRoomInfo(null)}
                  className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black cursor-pointer"
                >
                  Leave Room
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REACH Facilitator Dashboard Modal */}
      <AnimatePresence>
        {showFacilitatorDashboard && (
          <FacilitatorDashboard
            user={user}
            onClose={() => setShowFacilitatorDashboard(false)}
          />
        )}
      </AnimatePresence>

      {/* Click to See Your Schedule Pop-up */}
      <SeminarSchedulePopup
        open={showSchedulePopup}
        onClose={() => setShowSchedulePopup(false)}
        lookupCode={seminarCodeInput.trim().toUpperCase() || undefined}
        lookupPhone={user?.phoneNumber || undefined}
        onEnterClass={(rec) => {
          setShowSchedulePopup(false);
          setSeminarCodeInput(rec.code);
          void handleEnterClassWithCode(rec.code);
        }}
      />

      {/* Post-Class: 7-Day Replay, Group Notes, Auto PDF Certificate (QR), 1-5 Star Feedback */}
      <SeminarPostClassModal
        open={showPostClassModal}
        onClose={() => setShowPostClassModal(false)}
        code={seminarCodeInput.trim().toUpperCase()}
        topic={selectedSeminar.topic}
        initialTab={postClassInitialTab}
      />
    </motion.div>
  );
};
