import React, { useState, useMemo, useRef } from 'react';
import { InternalScrollController } from './education/InternalScrollController';
import { openSupportHelpForm } from '../utils/helpSupport';
import { applyHubManifestMeta, detectActiveHubPwaId } from '../utils/hubPwaInstall';
import { 
  GraduationCap, 
  Search, 
  BookOpen, 
  BookMarked, 
  Calendar, 
  FileText, 
  FileCheck, 
  Video, 
  ClipboardList, 
  Backpack, 
  Shapes, 
  Gamepad2, 
  UserPlus, 
  Users, 
  HelpCircle, 
  Building2, 
  PlayCircle, 
  ChevronDown, 
  Award, 
  Library, 
  Calculator, 
  Briefcase, 
  Compass, 
  Scroll, 
  SearchCode, 
  Microscope, 
  FileSearch, 
  Target, 
  Database, 
  Users2,
  ExternalLink,
  Star,
  Zap,
  Sparkles,
  Clock,
  LayoutGrid,
  Search as SearchIcon,
  ChevronRight,
  Globe,
  X,
  Info,
  Cpu,
  Store,
  ArrowRight,
  Pickaxe,
  Mail,
  Brain,
  CreditCard,
  TrendingUp,
  Mic,
  MicOff,
  Send,
  Volume2,
  ArrowLeft,
  BarChart3,
  FileCheck2,
  Pencil,
  Cog,
  Bell,
  ShieldCheck,
  KeyRound,
  AlertTriangle,
  ShoppingCart,
  ListChecks
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SUPPORT_EMAILS } from '../constants/businessProfile';
import { useAI } from '../hooks/useAI';
import { useClassGroupNotifications } from '../hooks/useClassGroupNotifications';
import { ExamSimulator } from './education/ExamSimulator';
import { VendorMarketplace } from './VendorMarketplace';
import { EfadoMining, AdvertisingMiniCard, MiningMiniCard } from './EfadoMining';
import { SeminarPortal } from './education/SeminarPortal';
import { JambDetailedGuide } from './education/JambDetailedGuide';
import { JambPaymentPortal } from './education/JambPaymentPortal';
import { FacilitatorDashboard } from './education/FacilitatorDashboard';
import { StudentClassScheduleView } from './education/StudentClassScheduleView';
import { isReachFacilitator } from '../constants/classGrouping';
import { EfadoIntelligenceFeed } from './EfadoIntelligenceFeed';
import { CurrencySelector } from './CurrencySelector';
import { ExamCategory, EXAM_DATA } from '../data/examData';
import { UserProfile } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  OfflineVaultStatus,
  readOfflineSyncMeta,
  syncAllJambQuestionsToDevice,
} from '../utils/offlineQuestionBank';
import { Capacitor } from '@capacitor/core';
import { EfadoCbtWelcomePage } from './education/EfadoCbtWelcomePage';
import {
  EfadoJambSplashScreen,
  EfadoOfflineStatusBar,
  EfadoJambTopAdvertBanner,
  EfadoJambCornerMenus,
} from './education/EfadoJambCbtShell';
import {
  EnterPinModal,
  BuyNewPinModal,
  CentreOwnerDashboardModal,
} from './education/JambPinModals';
import {
  JobEnterPinModal,
  JobBuyNewPinModal,
  JobCentreOwnerDashboardModal,
} from './education/job-cbt/JobPinModals';
import { isJambPinAdmin } from '../constants/jambPinConfig';
import {
  DEMO_FREE_QUESTION_LIMIT,
  clearLocalPinActivation,
  evaluatePinLicense,
  getDemoRemainingCount,
} from '../utils/jambPinActivation';
import { evaluateJobPinLicense } from '../utils/jobPinActivation';
import { getBackendUrl } from '../config/backend';
import { AiStudyPlatform } from './education/AiStudyPlatform';
import { WaecScratchCardPortal } from './education/WaecScratchCardPortal';
import { WaecHubPage } from './education/waec/WaecHubPage';
import { NecoHubPage } from './education/neco/NecoHubPage';
import { PostUtmeHubPage } from './education/post-utme/PostUtmeHubPage';
import { JobCbtHubPage } from './education/job-cbt/JobCbtHubPage';
import {
  GeneralBuyPinSelectorModal,
  type GeneralPinSectorCode,
} from './education/GeneralBuyPinSelectorModal';
import type { PostUtmeSubSector } from '../constants/postUtmePinConfig';
import type { PostUtmeInstitutionGroup } from '../data/postUtmeExamData';
import { efadoNexusApi } from '../services/efadoNexusApi';
import { buildMainNexusConnectUrl, storeNexusDiscussPrefill } from '../utils/nexusReturnFlow';
import { AdSenseBanner } from './AdSenseBanner';
import { HubGuideNote } from './HubGuideNote';
import { HUB_GUIDES } from '../data/hubGuides';
import { 
  CgpaCalculator, 
  SiwesLogbook, 
  MilestoneTracker, 
  AdmissionCutOffs, 
  PrimarySchoolGame,
  ThesisPlanner,
  VivaSimulator,
  PolytechnicPathway,
  ScreeningRequirementsChecker
} from './education/EducationInteractiveTools';

interface SubCategory {
  title: string;
  icon: any;
  description: string;
  tags?: ('Most Visited' | 'Recently Updated')[];
  examType?: ExamCategory;
  serviceType?: 'CBT' | 'SEMINAR' | 'PORTAL' | 'GUIDE' | 'PAYMENT' | 'WAEC_CARD' | 'THESIS_PLANNER' | 'VIVA_SIMULATOR' | 'POLY_PATHWAY' | 'SCREENING_CHECKER' | 'SIWES' | 'CGPA';
}

interface EducationSection {
  id: string;
  title: string;
  icon: any;
  description: string;
  subCategories: SubCategory[];
}

const educationData: EducationSection[] = [
  {
    id: 'jamb',
    title: "JAMB UTME Hub",
    icon: Target,
    description: "CBT simulated examinations, strategy seminars, profile guidelines, and e-PIN purchase portals.",
    subCategories: [
      {
        title: "JAMB UTME CBT Simulator",
        icon: ClipboardList,
        description: "Practice simulated full-load JAMB CBT exams with the exact 400-point national ranking algorithm.",
        tags: ["Most Visited"],
        examType: "JAMB",
        serviceType: "CBT"
      },
      {
        title: "JAMB Strategy Seminar",
        icon: Video,
        description: "Access our exclusive webinar recording and tactical materials for academic success.",
        tags: ["Recently Updated"],
        examType: "JAMB",
        serviceType: "SEMINAR"
      },
      {
        title: "JAMB Profile & Syllabus Guide",
        icon: FileSearch,
        description: "Verify registration requirements, brochure options, and syllabus lists.",
        tags: ["Most Visited"],
        serviceType: "GUIDE"
      },
      {
        title: "JAMB Admissions Lifecycle Suite",
        icon: CreditCard,
        description: "Interactive hub for all 18 official JAMB phases: NIN validation, e-PINs, CAPS, course changes, and document printing.",
        tags: ["Recently Updated"],
        serviceType: "PAYMENT"
      }
    ]
  },
  {
    id: 'o_level',
    title: "O'Level Hub",
    icon: BookOpen,
    description: "Syllabi, past questions, and portals for WAEC, NECO, and GCE.",
    subCategories: [
      {
        title: "Buy WAEC Scratch Card",
        icon: CreditCard,
        description: "Official WAEC result checking serial PIN (₦3,500 flat fee). Instant PIN and Serial Number delivery.",
        tags: ["Most Visited", "Recently Updated"],
        serviceType: "WAEC_CARD"
      },
      {
        title: "WAEC Core Prep & Syllabus",
        icon: FileText,
        description: "Practice questions, step-by-step solutions, and official subject outlines.",
        tags: ["Most Visited"],
        examType: "WAEC"
      },
      {
        title: "NECO Practice Suite",
        icon: FileCheck,
        description: "National secondary curriculum preparation with simulated CBT practice tests.",
        tags: ["Recently Updated"],
        examType: "NECO"
      },
      {
        title: "SIWES Logbook Planner",
        icon: Briefcase,
        description: "Organize weekly report logs, departmental codes, and training summaries.",
        tags: ["Recently Updated"]
      }
    ]
  },
  {
    id: 'primary',
    title: "Primary Academic Hub",
    icon: Backpack,
    description: "Easy study guides, tutorials, and interactive learning games for primary students.",
    subCategories: [
      {
        title: "National Common Entrance Guide",
        icon: ClipboardList,
        description: "Practice CBT questions for secondary school entrance exams.",
        tags: ["Most Visited"]
      },
      {
        title: "Primary Hub Speed-Math Challenge",
        icon: Gamepad2,
        description: "Fun interactive game testing quick mental arithmetic skills.",
        tags: ["Recently Updated"]
      }
    ]
  },
  {
    id: 'nursery',
    title: "Nursery / Preschool Hub",
    icon: Shapes,
    description: "Phonics syllables, child development checklists, and parent learning logs.",
    subCategories: [
      {
        title: "Early Cognitive Milestone Tracker",
        icon: Brain,
        description: "Interactive developmental checklists for tracking preschool progress.",
        tags: ["Most Visited"]
      },
      {
        title: "Phonics Core Workbook",
        icon: BookMarked,
        description: "Early pronunciation and reading guides for young learners.",
        tags: ["Recently Updated"]
      }
    ]
  },
  {
    id: 'higher_ed',
    title: "University & Advanced Hub",
    icon: GraduationCap,
    description: "CAPS admission parameters, cut-off archives, and GPA/CGPA computation.",
    subCategories: [
      {
        title: "CAPS Cut-offs & Admission Checker",
        icon: Database,
        description: "Check university catchment scores and admission status info.",
        tags: ["Most Visited"]
      },
      {
        title: "CGPA & Grade Calculator",
        icon: Calculator,
        description: "Calculate semester GPA and cumulative academic standing easily.",
        tags: ["Recently Updated"]
      },
      {
        title: "Viva Voce Oral Defense Simulator",
        icon: Users2,
        description: "Mock panels and frequent defense question database."
      }
    ]
  },
  {
    id: 'post_utme',
    title: "Post-UTME Academic Hub",
    icon: Award,
    description: "Practice university-specific screening CBTs, check official aggregate parameters, and track admission cut-offs.",
    subCategories: [
      {
        title: "Post-UTME CBT Simulator",
        icon: ClipboardList,
        description: "Practice timed, university-specific Post-UTME computer-based screening tests.",
        tags: ["Most Visited"],
        examType: "POST_UTME",
        serviceType: "CBT"
      },
      {
        title: "Screening Requirements Checker",
        icon: FileText,
        description: "Audit physical screening dossiers, calculate weighted scoring metrics, and verify qualifications.",
        tags: ["Recently Updated"],
        serviceType: "SCREENING_CHECKER"
      },
      {
        title: "University Cut-off Matrix",
        icon: TrendingUp,
        description: "Check admissions cut-offs for top universities, polytechnics, and colleges.",
        serviceType: "SCREENING_CHECKER"
      }
    ]
  },
  {
    id: 'polytechnic',
    title: "Polytechnic & Technical Hub",
    icon: Cpu,
    description: "National Diploma (ND), Higher National Diploma (HND) curriculums, and direct transfer matrices.",
    subCategories: [
      {
        title: "ND to HND / B.Sc. Pathway Guide",
        icon: Compass,
        description: "Calculate transfer grade point equivalents and plan direct-entry pathways.",
        tags: ["Most Visited"],
        serviceType: "POLY_PATHWAY"
      },
      {
        title: "Polytechnic SIWES Placement",
        icon: Briefcase,
        description: "Plan SIWES logbook parameters and search industrial placement opportunities.",
        tags: ["Recently Updated"],
        serviceType: "SIWES"
      },
      {
        title: "Direct Entry Syllabus Tracker",
        icon: FileSearch,
        description: "Track direct entry and transition syllabus lists for polytechnic transfers.",
        serviceType: "GUIDE"
      }
    ]
  },
  {
    id: 'postgraduate',
    title: "Postgraduate & Research Hub",
    icon: Brain,
    description: "Ph.D. & Master's dissertation planning tools, citation builders, and live oral viva-voce mock panels.",
    subCategories: [
      {
        title: "Thesis Research Roadmap Planner",
        icon: BookMarked,
        description: "Interactive timeline mapping, academic title polishing, and literature citation vault.",
        tags: ["Most Visited"],
        serviceType: "THESIS_PLANNER"
      },
      {
        title: "Oral Viva-Voce Mock Panel",
        icon: Users2,
        description: "Simulate doctoral defense boards with supportive, standard, or hostile committees.",
        tags: ["Recently Updated"],
        serviceType: "VIVA_SIMULATOR"
      },
      {
        title: "Postgraduate CGPA Calculator",
        icon: Calculator,
        description: "Evaluate postgraduate grade point thresholds and dissertation credits.",
        serviceType: "CGPA"
      }
    ]
  }
];

export const EfadoEducationHub: React.FC<{ onClose: () => void; user: UserProfile; onUpdateMining?: (amount: number) => void; onNavigate?: (hub: any, subview?: any, extraProps?: any) => void; onOpenMining?: () => void; onOpenIntention?: (initialText?: string, contextHint?: 'general' | 'education' | 'nexus') => void; initialSectionId?: string; initialSubHub?: 'JOB_CBT'; isStandaloneCbtMode?: boolean; onOpenLogin?: () => void; onOpenSuperApp?: () => void; onOpenNexusHub?: () => void; onOpenAdminPinGenerator?: () => void; onOpenBuyPinPage?: () => void; onOpenMyPinsPage?: () => void; onOpenWaecAdminPinGenerator?: () => void; onOpenWaecBuyPinPage?: () => void; onOpenWaecMyPinsPage?: () => void; onOpenNecoAdminPinGenerator?: () => void; onOpenNecoBuyPinPage?: () => void; onOpenNecoMyPinsPage?: () => void; onOpenPostUtmeAdminPinGenerator?: () => void; onOpenPostUtmeBuyPinPage?: (pkgId?: string, schoolScope?: { id: string; shortName: string; fullName: string } | null, subSector?: PostUtmeSubSector) => void; onOpenPostUtmeMyPinsPage?: () => void; onOpenJobBuyPinPage?: () => void; onOpenJobMyPinsPage?: () => void }> = ({ onClose, user, onUpdateMining, onNavigate, onOpenMining, onOpenIntention, initialSectionId, initialSubHub, isStandaloneCbtMode = false, onOpenLogin, onOpenSuperApp, onOpenNexusHub, onOpenAdminPinGenerator, onOpenBuyPinPage, onOpenMyPinsPage, onOpenWaecAdminPinGenerator, onOpenWaecBuyPinPage, onOpenWaecMyPinsPage, onOpenNecoAdminPinGenerator, onOpenNecoBuyPinPage, onOpenNecoMyPinsPage, onOpenPostUtmeAdminPinGenerator, onOpenPostUtmeBuyPinPage, onOpenPostUtmeMyPinsPage, onOpenJobBuyPinPage, onOpenJobMyPinsPage }) => {
  const [showGuide, setShowGuide] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeExam, setActiveExam] = useState<{ type: ExamCategory, view: 'mode' | 'seminar' | 'results' } | null>(null);
  const [showSeminarPortal, setShowSeminarPortal] = useState(false);
  const [showJambGuide, setShowJambGuide] = useState(false);
  const [showJambPaymentModal, setShowJambPaymentModal] = useState(false);
  const [showMarketplace, setShowMarketplace] = useState(false);
  const [showMining, setShowMining] = useState(false);
  const [showAiTutor, setShowAiTutor] = useState(false);
  const { startVoiceChat, dailyUsage } = useAI();
  const [aiTutorMessages, setAiTutorMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: `Greetings! I am your EFADO AI Academic & Strategic Tutor. Ask me any concept, exam question, or career pathway!` }
  ]);
  const [aiTutorInput, setAiTutorInput] = useState('');
  const [aiTutorSpeaking, setAiTutorSpeaking] = useState(false);
  const [aiTutorListening, setAiTutorListening] = useState(false);
  const [aiTutorLoading, setAiTutorLoading] = useState(false);
  const voiceSessionRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);

  React.useEffect(() => {
    voiceSessionRef.current = startVoiceChat({
      onSpeakingChange: (speaking) => setAiTutorSpeaking(speaking)
    });

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendAiTutorMessage(transcript);
        }
      };

      rec.onerror = () => setAiTutorListening(false);
      rec.onend = () => setAiTutorListening(false);
      recognitionRef.current = rec;
    }

    return () => {
      voiceSessionRef.current?.stopAudio();
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, [startVoiceChat]);

  const toggleAiTutorListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please type your message below.');
      return;
    }

    if (aiTutorListening) {
      recognitionRef.current.stop();
      setAiTutorListening(false);
    } else {
      voiceSessionRef.current?.stopAudio();
      try {
        recognitionRef.current.start();
        setAiTutorListening(true);
      } catch (e) {
        console.warn('Speech recognition warning:', e);
      }
    }
  };

  const handleSendAiTutorMessage = async (textToSend?: string) => {
    const text = (textToSend || aiTutorInput).trim();
    if (!text) return;

    setAiTutorMessages(prev => [...prev, { role: 'user', text }]);
    setAiTutorInput('');
    setAiTutorLoading(true);

    try {
      const res = await voiceSessionRef.current.sendMessage(text);
      setAiTutorMessages(prev => [...prev, { role: 'assistant', text: res.reply }]);
    } catch (e) {
      console.error('AI Tutor send error:', e);
    } finally {
      setAiTutorLoading(false);
    }
  };

  // New AI-powered study states & dynamic modals
  const [showAiStudyPortal, setShowAiStudyPortal] = useState(false);
  const [showWaecCardPortal, setShowWaecCardPortal] = useState(false);
  const [showWaecHub, setShowWaecHub] = useState(false);
  const [showNecoHub, setShowNecoHub] = useState(false);
  const [showPostUtmeHub, setShowPostUtmeHub] = useState(false);
  const [showJobCbtHub, setShowJobCbtHub] = useState(false);
  const [postUtmeGroupFilter, setPostUtmeGroupFilter] = useState<'ALL' | PostUtmeInstitutionGroup>('ALL');
  const [postUtmeSubSector, setPostUtmeSubSector] = useState<PostUtmeSubSector>('POSTUTME_UNI');
  const [showGeneralBuyPinSelector, setShowGeneralBuyPinSelector] = useState(false);
  const [activeHubDetails, setActiveHubDetails] = useState<any | null>(null);
  const [activeInteractiveTool, setActiveInteractiveTool] = useState<{ type: string; title: string } | null>(null);

  const clearEduSubViews = React.useCallback(() => {
    setActiveExam(null);
    setShowSeminarPortal(false);
    setShowJambGuide(false);
    setShowJambPaymentModal(false);
    setShowAiStudyPortal(false);
    setShowWaecCardPortal(false);
    setShowWaecHub(false);
    setShowNecoHub(false);
    setShowPostUtmeHub(false);
    setShowJobCbtHub(false);
    setActiveHubDetails(null);
    setActiveInteractiveTool(null);
    setShowMarketplace(false);
    setShowMining(false);
  }, []);

  React.useEffect(() => {
    applyHubManifestMeta(showJobCbtHub ? 'job-cbt' : 'efado-cbt');
    return () => {
      applyHubManifestMeta(detectActiveHubPwaId());
    };
  }, [showJobCbtHub]);

  React.useEffect(() => {
    if (initialSectionId) {
      const found = educationData.find(sec => sec.id === initialSectionId);
      if (found) {
        clearEduSubViews();
        setActiveHubDetails(found);
      }
    }
  }, [initialSectionId, clearEduSubViews]);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return educationData;
    
    const query = searchQuery.toLowerCase();
    return educationData.map(section => ({
      ...section,
      subCategories: section.subCategories.filter(
        sub => 
          sub.title.toLowerCase().includes(query) || 
          sub.description.toLowerCase().includes(query)
      )
    })).filter(section => section.subCategories.length > 0);
  }, [searchQuery]);

  React.useEffect(() => {
    if (initialSubHub === 'JOB_CBT') {
      setShowJobCbtHub(true);
    }
  }, [initialSubHub]);

  const [comingSoonNotice, setComingSoonNotice] = useState<string | null>(null);
  const [showStudentScheduleModal, setShowStudentScheduleModal] = useState(false);
  const [showFacilitatorModal, setShowFacilitatorModal] = useState(false);
  const { latestAlert, dismissAlert } = useClassGroupNotifications(user?.uid, user?.email);
  const isFacilitator = isReachFacilitator(user);
  const isOnline = useOnlineStatus();
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('efado_jamb_cbt_splash_shown') !== '1';
    } catch {
      return false;
    }
  });
  const [showWelcomePage, setShowWelcomePage] = useState<boolean>(() => {
    if (initialSubHub === 'JOB_CBT') return false;
    try {
      const shouldShow = Capacitor.isNativePlatform() || isStandaloneCbtMode;
      if (!shouldShow) return false;
      const dismissedThisSession = sessionStorage.getItem('efado_cbt_welcome_dismissed') === '1';
      if (dismissedThisSession) return false;
      const completedFirstSetup = localStorage.getItem('efado_cbt_welcome_completed') === '1';
      // Never block offline practice once first setup is completed
      if (typeof navigator !== 'undefined' && !navigator.onLine && completedFirstSetup) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  });
  const [vaultStatus, setVaultStatus] = useState<OfflineVaultStatus>(() => readOfflineSyncMeta());
  const [isSyncingVault, setIsSyncingVault] = useState(false);

  const [pinEval, setPinEval] = useState(() => evaluatePinLicense());
  const [jobPinEval, setJobPinEval] = useState(() => evaluateJobPinLicense());
  const [demoRemaining, setDemoRemaining] = useState(() => getDemoRemainingCount());
  const [showEnterPinModal, setShowEnterPinModal] = useState(false);
  const [showBuyPinModal, setShowBuyPinModal] = useState(false);
  const [showCentreDashboardModal, setShowCentreDashboardModal] = useState(false);
  const [showJobEnterPinModal, setShowJobEnterPinModal] = useState(false);
  const [showJobBuyPinModal, setShowJobBuyPinModal] = useState(false);
  const [showJobCentreDashboardModal, setShowJobCentreDashboardModal] = useState(false);
  const isPinAdmin = isJambPinAdmin(user);

  const refreshPinState = React.useCallback(() => {
    setPinEval(evaluatePinLicense());
    setJobPinEval(evaluateJobPinLicense());
    setDemoRemaining(getDemoRemainingCount());
  }, []);

  const handleOpenBuyPinPage = React.useCallback(() => {
    if (onOpenBuyPinPage) {
      onOpenBuyPinPage();
    } else {
      window.history.pushState({}, '', '/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenBuyPinPage]);

  const handleOpenMyPinsPage = React.useCallback(() => {
    if (onOpenMyPinsPage) {
      onOpenMyPinsPage();
    } else {
      window.history.pushState({}, '', '/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenMyPinsPage]);

  const handleOpenWaecBuyPinPage = React.useCallback(() => {
    if (onOpenWaecBuyPinPage) {
      onOpenWaecBuyPinPage();
    } else {
      window.history.pushState({}, '', '/waec/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenWaecBuyPinPage]);

  const handleOpenWaecMyPinsPage = React.useCallback(() => {
    if (onOpenWaecMyPinsPage) {
      onOpenWaecMyPinsPage();
    } else {
      window.history.pushState({}, '', '/waec/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenWaecMyPinsPage]);

  const handleOpenWaecAdminPage = React.useCallback(() => {
    if (onOpenWaecAdminPinGenerator) {
      onOpenWaecAdminPinGenerator();
    } else {
      window.history.pushState({}, '', '/waec-admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenWaecAdminPinGenerator]);

  const handleOpenNecoBuyPinPage = React.useCallback(() => {
    if (onOpenNecoBuyPinPage) {
      onOpenNecoBuyPinPage();
    } else {
      window.history.pushState({}, '', '/neco/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenNecoBuyPinPage]);

  const handleOpenNecoMyPinsPage = React.useCallback(() => {
    if (onOpenNecoMyPinsPage) {
      onOpenNecoMyPinsPage();
    } else {
      window.history.pushState({}, '', '/neco/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenNecoMyPinsPage]);

  const handleOpenNecoAdminPage = React.useCallback(() => {
    if (onOpenNecoAdminPinGenerator) {
      onOpenNecoAdminPinGenerator();
    } else {
      window.history.pushState({}, '', '/neco-admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenNecoAdminPinGenerator]);

  const handleOpenPostUtmeBuyPinPage = React.useCallback(
    (
      pkgId?: string,
      schoolScope?: { id: string; shortName: string; fullName: string } | null,
      subSectorArg?: PostUtmeSubSector
    ) => {
      const resolvedSubSector: PostUtmeSubSector =
        subSectorArg || (postUtmeGroupFilter === 'POLYTECHNIC' ? 'POSTUTME_POLY' : postUtmeSubSector);
      try {
        sessionStorage.setItem('efado_post_utme_buy_sub_sector', resolvedSubSector);
        if (schoolScope) {
          sessionStorage.setItem('efado_post_utme_buy_school_scope', JSON.stringify(schoolScope));
        } else {
          sessionStorage.removeItem('efado_post_utme_buy_school_scope');
        }
      } catch {}
      if (onOpenPostUtmeBuyPinPage) {
        onOpenPostUtmeBuyPinPage(pkgId, schoolScope, resolvedSubSector);
      } else {
        window.history.pushState({}, '', '/post-utme/buy-pin');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    },
    [onOpenPostUtmeBuyPinPage, postUtmeGroupFilter, postUtmeSubSector]
  );

  const handleOpenPostUtmeMyPinsPage = React.useCallback(() => {
    if (onOpenPostUtmeMyPinsPage) {
      onOpenPostUtmeMyPinsPage();
    } else {
      window.history.pushState({}, '', '/post-utme/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenPostUtmeMyPinsPage]);

  const handleOpenPostUtmeAdminPage = React.useCallback(() => {
    if (onOpenPostUtmeAdminPinGenerator) {
      onOpenPostUtmeAdminPinGenerator();
    } else {
      window.history.pushState({}, '', '/post-utme-admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenPostUtmeAdminPinGenerator]);

  const handleOpenJobBuyPinPage = React.useCallback(() => {
    if (onOpenJobBuyPinPage) {
      onOpenJobBuyPinPage();
    } else {
      window.history.pushState({}, '', '/job-cbt/buy-pin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenJobBuyPinPage]);

  const handleOpenJobMyPinsPage = React.useCallback(() => {
    if (onOpenJobMyPinsPage) {
      onOpenJobMyPinsPage();
    } else {
      window.history.pushState({}, '', '/job-cbt/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenJobMyPinsPage]);

  const handleGeneralBuyPinSelect = React.useCallback(
    (sector: GeneralPinSectorCode, packageId?: string) => {
      setShowGeneralBuyPinSelector(false);
      try {
        if (packageId) {
          sessionStorage.setItem('efado_selected_buy_package_id', packageId);
        } else {
          sessionStorage.removeItem('efado_selected_buy_package_id');
        }
      } catch {}

      if (sector === 'JAMB') {
        handleOpenBuyPinPage();
        return;
      }
      if (sector === 'WAEC') {
        handleOpenWaecBuyPinPage();
        return;
      }
      if (sector === 'NECO') {
        handleOpenNecoBuyPinPage();
        return;
      }
      if (sector === 'POSTUTME_POLY') {
        setPostUtmeSubSector('POSTUTME_POLY');
        handleOpenPostUtmeBuyPinPage(packageId, null, 'POSTUTME_POLY');
        return;
      }
      if (sector === 'POSTUTME_UNI') {
        setPostUtmeSubSector('POSTUTME_UNI');
        handleOpenPostUtmeBuyPinPage(packageId, null, 'POSTUTME_UNI');
        return;
      }
      if (sector === 'JOB') {
        handleOpenJobBuyPinPage();
      }
    },
    [
      handleOpenBuyPinPage,
      handleOpenWaecBuyPinPage,
      handleOpenNecoBuyPinPage,
      handleOpenPostUtmeBuyPinPage,
      handleOpenJobBuyPinPage,
    ]
  );

  React.useEffect(() => {
    if (!isOnline || !pinEval.hasActivation || !pinEval.activation) return;
    let active = true;
    (async () => {
      try {
        const resp = await fetch(getBackendUrl('/api/jamb-pins/check-status'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pin: pinEval.activation!.pin,
            deviceId: pinEval.activation!.deviceId,
          }),
        });
        if (!active) return;
        const data = await resp.json().catch(() => ({}));
        if (resp.status === 403 && !data?.expired) {
          // Device mismatch or revoked server-side
          clearLocalPinActivation();
          refreshPinState();
          setComingSoonNotice(data?.message || 'This PIN is already used on another device.');
        } else if (data?.expired) {
          refreshPinState();
        }
      } catch {
        // Offline / transient network error preserves offline cached activation cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, [isOnline, pinEval.hasActivation, pinEval.activation, refreshPinState]);

  const handleSyncVaultNow = React.useCallback(async () => {
    setIsSyncingVault(true);
    try {
      const updated = await syncAllJambQuestionsToDevice(EXAM_DATA.JAMB.subjects);
      setVaultStatus(updated);
    } finally {
      setIsSyncingVault(false);
    }
  }, []);

  React.useEffect(() => {
    void handleSyncVaultNow();
  }, [handleSyncVaultNow]);

  const markWelcomeHandled = React.useCallback(() => {
    setShowWelcomePage(false);
    try {
      localStorage.setItem('efado_cbt_welcome_completed', '1');
      sessionStorage.setItem('efado_cbt_welcome_dismissed', '1');
    } catch {}
  }, []);

  const handleOpenSuperAppLink = React.useCallback(() => {
    if (onOpenSuperApp) {
      onOpenSuperApp();
      return;
    }
    if (Capacitor.isNativePlatform()) {
      window.open('https://e-fado.com', '_blank', 'noopener,noreferrer');
      return;
    }
    if (onNavigate) {
      onClose();
      return;
    }
    window.open('https://e-fado.com', '_blank', 'noopener,noreferrer');
  }, [onOpenSuperApp, onNavigate, onClose]);

  const handleOpenNexusHubLink = React.useCallback(() => {
    if (onOpenNexusHub) {
      onOpenNexusHub();
      return;
    }
    if (Capacitor.isNativePlatform()) {
      window.open('https://e-fado.com/hub/nexus-hub', '_blank', 'noopener,noreferrer');
      return;
    }
    if (onNavigate) {
      onClose();
      onNavigate('nexus-hub');
      return;
    }
    window.history.pushState({}, '', '/hub/nexus-hub');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, [onOpenNexusHub, onNavigate, onClose]);

  const handleDismissSplash = React.useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('efado_jamb_cbt_splash_shown', '1');
    } catch {}
  }, []);

  const stageOneCards = [
    {
      id: 'jamb',
      title: 'JAMB',
      status: 'Active Now',
      active: true,
      cardClass: 'bg-[#89D0FF] hover:bg-[#77C6FC] border-[#6BC0FA] text-[#0A2558]',
      iconWrapClass: 'text-[#0B4EA2]',
      badgeClass: 'bg-[#BEE79E] text-[#285E16]',
      pattern: 'none' as const,
      Icon: FileCheck2,
      onSelect: () => {
        setComingSoonNotice(null);
        clearEduSubViews();
        setShowJambGuide(true);
      }
    },
    {
      id: 'post_utme_uni',
      title: 'Post-UTME University',
      status: 'Active Now',
      active: true,
      cardClass: 'bg-[#FFB971] hover:bg-[#FCA958] border-[#F6A556] text-[#582008]',
      iconWrapClass: 'text-[#7C2D12]',
      badgeClass: 'bg-[#065F46] text-white',
      pattern: 'none' as const,
      Icon: GraduationCap,
      onSelect: () => {
        setComingSoonNotice(null);
        clearEduSubViews();
        setPostUtmeGroupFilter('ALL');
        setPostUtmeSubSector('POSTUTME_UNI');
        try {
          sessionStorage.setItem('efado_post_utme_buy_sub_sector', 'POSTUTME_UNI');
        } catch {}
        setShowPostUtmeHub(true);
      }
    },
    {
      id: 'post_utme_poly',
      title: 'Post-UTME Polytechnic',
      status: 'Active Now',
      active: true,
      cardClass: 'bg-white hover:bg-slate-50 border-slate-200 text-[#334155]',
      iconWrapClass: 'text-[#334155]',
      badgeClass: 'bg-[#065F46] text-white',
      pattern: 'waves' as const,
      Icon: Building2,
      onSelect: () => {
        setComingSoonNotice(null);
        clearEduSubViews();
        setPostUtmeGroupFilter('POLYTECHNIC');
        setPostUtmeSubSector('POSTUTME_POLY');
        try {
          sessionStorage.setItem('efado_post_utme_buy_sub_sector', 'POSTUTME_POLY');
        } catch {}
        setShowPostUtmeHub(true);
      }
    },
    {
      id: 'waec',
      title: 'WAEC',
      status: 'Active Now',
      active: true,
      cardClass: 'bg-[#A7F3D0] hover:bg-[#86EFAC] border-[#6EE7B7] text-[#022C22]',
      iconWrapClass: 'text-[#065F46]',
      badgeClass: 'bg-[#065F46] text-white',
      pattern: 'stripes' as const,
      Icon: BookOpen,
      onSelect: () => {
        setComingSoonNotice(null);
        clearEduSubViews();
        setShowWaecHub(true);
      }
    },
    {
      id: 'neco',
      title: 'NECO',
      status: 'Active Now',
      active: true,
      cardClass: 'bg-[#DDD6FE] hover:bg-[#C4B5FD] border-[#A78BFA] text-[#2E1065]',
      iconWrapClass: 'text-[#4C1D95]',
      badgeClass: 'bg-[#4C1D95] text-white',
      pattern: 'none' as const,
      Icon: Pencil,
      onSelect: () => {
        setComingSoonNotice(null);
        clearEduSubViews();
        setShowNecoHub(true);
      }
    },
    {
      id: 'job_cbt',
      title: 'EFADO JOB CBT HUB',
      caption: 'Practice Real Job CBTs - Banking, Oil & Gas, Civil Service, Tech + Interview Prep. Get Hired Faster.',
      slogan: 'From Classroom To Paycheck.',
      status: 'Active Now',
      active: true,
      cardClass: 'bg-[#674CF3] hover:bg-[#5A3EEB] border-[#593CE7] text-white',
      iconWrapClass: 'text-[#FDE047]',
      badgeClass: 'bg-[#FDE047] text-[#1E1B4B]',
      pattern: 'circles' as const,
      Icon: Briefcase,
      onSelect: () => {
        setComingSoonNotice(null);
        clearEduSubViews();
        setShowJobCbtHub(true);
      }
    }
  ];

  const hasActiveSubScreen = Boolean(
    showMarketplace ||
    showMining ||
    activeExam ||
    showSeminarPortal ||
    showJambGuide ||
    showJambPaymentModal ||
    showAiStudyPortal ||
    showWaecCardPortal ||
    showWaecHub ||
    showNecoHub ||
    showPostUtmeHub ||
    showJobCbtHub ||
    activeHubDetails ||
    activeInteractiveTool
  );

  return (
    <div className="fixed inset-0 z-[55] overflow-y-auto bg-[#F3F6FA] text-[#0A1D4E] flex flex-col justify-between pb-24">
      {showSplash && <EfadoJambSplashScreen onDone={handleDismissSplash} />}
      {!showSplash && showWelcomePage && (
        <EfadoCbtWelcomePage
          user={user}
          isOnline={isOnline}
          onContinue={markWelcomeHandled}
          onBuyPin={() => {
            markWelcomeHandled();
            setShowGeneralBuyPinSelector(true);
          }}
          onLogin={() => {
            if (onOpenLogin) {
              onOpenLogin();
            } else {
              markWelcomeHandled();
            }
          }}
          onOpenSuperApp={handleOpenSuperAppLink}
          onOpenNexusHub={handleOpenNexusHubLink}
        />
      )}

      {!showSplash && !showWelcomePage && !hasActiveSubScreen && (
      <>
      {/* Minimal Clean Top Bar + Top-Right EFADO SUPER APP Menu */}
      <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (Capacitor.isNativePlatform()) {
                  setShowWelcomePage(true);
                } else {
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold shadow-sm transition-colors cursor-pointer"
              aria-label="Go Back"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{Capacitor.isNativePlatform() ? 'Home' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowWelcomePage(true)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[#065F46] hover:bg-emerald-100 text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              <span>Welcome</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStudentScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-sky-200 text-[#0066F5] hover:bg-sky-50 text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>My Schedule</span>
            </button>

            {isFacilitator && (
              <button
                type="button"
                onClick={() => setShowFacilitatorModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Facilitator</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <CurrencySelector allowedCodes={['NGN', 'USD', 'GBP', 'EUR', 'GHS', 'ZAR', 'KES', 'CAD', 'AUD']} />
          </div>
        </div>

        {/* Small visible Top-Right Corner Menu: Install CBT, PLAY GAMES (Web only), EFADO SUPER APP */}
        <EfadoJambCornerMenus
          isOnline={isOnline}
          onNotice={(msg) => setComingSoonNotice(msg)}
        />
      </header>

      {/* Group-Scoped Real-Time Phone Alert Banner */}
      {latestAlert && (
        <div className="w-full max-w-2xl mx-auto px-4 pt-1">
          <div className="rounded-2xl bg-[#0066F5] text-white px-4 py-3 shadow-md flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-5 h-5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-black">
                  {latestAlert.groupId}: {latestAlert.topic}
                </div>
                <div className="text-[11px] text-sky-100 font-semibold truncate">
                  {latestAlert.date} · {latestAlert.startTime} - {latestAlert.endTime}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowStudentScheduleModal(true)}
                className="px-3 py-1.5 rounded-xl bg-white text-[#0066F5] text-xs font-black cursor-pointer"
              >
                Open Schedule
              </button>
              <button
                type="button"
                onClick={dismissAlert}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
                aria-label="Dismiss schedule alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 1 - HUB PAGE */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-2 pb-6 flex flex-col items-center gap-4">
        {/* Offline / IndexedDB Vault Bar */}
        <EfadoOfflineStatusBar
          isOnline={isOnline}
          vaultStatus={vaultStatus}
          onSyncNow={handleSyncVaultNow}
          isSyncing={isSyncingVault}
        />

        {/* Top Advert Banner (Always visible, green + gold EFADO colours, exact verbatim caption) */}
        <EfadoJambTopAdvertBanner
          onStartPracticing={() => {
            setComingSoonNotice(null);
            clearEduSubViews();
            setActiveExam({ type: 'JAMB', view: 'mode' });
          }}
        />

        {/* EFADO Intention for Students & Parents */}
        <section className="w-full rounded-2xl bg-gradient-to-br from-indigo-700 via-blue-700 to-emerald-600 p-4 sm:p-5 text-white shadow-lg border border-indigo-300/40 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black leading-snug">
                ✨ EFADO Intention for Students - Tell EFADO Your Exam Goal
              </h2>
              <p className="text-xs text-indigo-100 font-medium mt-0.5">
                Type or speak in English or Pidgin to get your study plan &amp; exam steps
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onOpenIntention) {
                  onOpenIntention('', 'education');
                } else if (onNavigate) {
                  onNavigate('INTENTION', undefined, { contextHint: 'education' });
                } else {
                  window.location.assign('/efado/intention?context=education');
                }
              }}
              className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open Intention</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              'I wan pass WAEC this year',
              'I wan pass JAMB, I get 2 months',
              'Help me plan my study timetable',
              'My pikin dey weak for Maths and English',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  if (onOpenIntention) {
                    onOpenIntention(chip, 'education');
                  } else if (onNavigate) {
                    onNavigate('INTENTION', undefined, { initialText: chip, contextHint: 'education' });
                  } else {
                    window.location.assign(
                      `/efado/intention?context=education&goal=${encodeURIComponent(chip)}`
                    );
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold text-left transition-colors cursor-pointer"
              >
                “{chip}”
              </button>
            ))}
          </div>
        </section>

        {/* PIN Activation, Expiry Reminder, Free Demo & Centre/Admin Controls */}
        <section className="w-full space-y-2.5">
          {pinEval.isActive ? (
            <div className="w-full rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-4 py-3.5 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-emerald-950">
                    Welcome {pinEval.activation?.name}. Your PIN is active until {pinEval.formattedExpiry}. Jamb Made Easy!
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800 mt-0.5">
                    {pinEval.activation?.type === 'CENTRE' ? 'CENTRE PIN' : 'SINGLE PIN'} • Offline Practice Unlocked ({pinEval.timeRemainingLabel} left)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGeneralBuyPinSelector(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#0A4D2E] text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>BUY PIN NOW</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnterPinModal(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs font-black cursor-pointer shrink-0"
                  >
                    Change / Renew PIN
                  </button>
                </div>
              </div>
              {pinEval.isExpiringSoon && (
                <div className="rounded-xl bg-amber-100 border border-amber-400 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-950 text-xs font-black">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Your PIN expires in {pinEval.timeRemainingLabel}. Renew to continue practicing.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGeneralBuyPinSelector(true)}
                    className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-black cursor-pointer"
                  >
                    BUY PIN NOW
                  </button>
                </div>
              )}
            </div>
          ) : pinEval.isExpired ? (
            <div className="w-full rounded-2xl bg-rose-50 border-2 border-rose-300 px-4 py-3.5 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-rose-900">
                    This PIN has expired. Buy new PIN.
                  </p>
                  <p className="text-[11px] font-bold text-rose-700 mt-0.5">
                    Demo Available: {demoRemaining} / {DEMO_FREE_QUESTION_LIMIT} questions free • Select your exam sector to buy a new PIN.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowGeneralBuyPinSelector(true)}
                  className="flex-1 min-w-[180px] py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#0A4D2E] text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>BUY PIN NOW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="flex-1 min-w-[180px] py-3.5 px-4 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-[#FDE047]" />
                  <span>ENTER PIN TO ACTIVATE</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowGeneralBuyPinSelector(true)}
                  className="py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black cursor-pointer"
                >
                  PIN PLANS
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full rounded-2xl bg-white border-2 border-[#0A4D2E]/30 px-4 py-3.5 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-[#0A1D4E]">
                    Select a CBT Exam Card below, or click Buy PIN to choose which PIN you want to buy.
                  </p>
                  <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                    Free Demo: {demoRemaining} / {DEMO_FREE_QUESTION_LIMIT} questions free • Click BUY PIN NOW to choose your exam sector &amp; Admin price
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowGeneralBuyPinSelector(true)}
                  className="flex-1 min-w-[190px] py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#0A4D2E] text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>BUY PIN NOW</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnterPinModal(true)}
                  className="flex-1 min-w-[200px] py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0A4D2E] to-[#116941] hover:from-[#083D24] hover:to-[#0C5232] text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <KeyRound className="w-5 h-5 text-[#FDE047]" />
                  <span>ENTER PIN TO ACTIVATE</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowGeneralBuyPinSelector(true)}
                  className="py-3.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-[#0A4D2E]/30 text-[#0A4D2E] text-sm font-black shadow-sm cursor-pointer"
                >
                  PIN PLANS
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenMyPinsPage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-[#0A4D2E] hover:bg-emerald-100 text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>MY PINS</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCentreDashboardModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Centre Owner Dashboard</span>
              </button>
            </div>
          </div>
        </section>

        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A1D4E]">
            EFADO CBT - JAMB, Post-UTME
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-600">
            JAMB, Post-UTME, Job CBT &amp; Interview Practice
          </p>
        </div>

        {/* Play Store App Quick Actions: 3 Exam Buttons + 2 Ecosystem Links */}
        <section
          aria-label="CBT Quick Modes and EFADO Ecosystem Links"
          className="w-full rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-3"
        >
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setComingSoonNotice(null);
                clearEduSubViews();
                setActiveExam({ type: 'JAMB', view: 'mode' });
              }}
              className="min-h-[46px] px-2.5 py-2.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs sm:text-sm font-black shadow-sm flex items-center justify-center text-center cursor-pointer transition-colors"
            >
              JAMB CBT
            </button>
            <button
              type="button"
              onClick={() => {
                setComingSoonNotice(null);
                clearEduSubViews();
                setPostUtmeGroupFilter('ALL');
                setPostUtmeSubSector('POSTUTME_UNI');
                try {
                  sessionStorage.setItem('efado_post_utme_buy_sub_sector', 'POSTUTME_UNI');
                } catch {}
                setShowPostUtmeHub(true);
              }}
              className="min-h-[46px] px-2.5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-black shadow-sm flex items-center justify-center text-center cursor-pointer transition-colors"
            >
              Post-UTME CBT
            </button>
            <button
              type="button"
              onClick={() => {
                setComingSoonNotice(null);
                clearEduSubViews();
                setShowJobCbtHub(true);
              }}
              className="min-h-[46px] px-2.5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-black shadow-sm flex items-center justify-center text-center cursor-pointer transition-colors"
            >
              Job Interview CBT
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={handleOpenSuperAppLink}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#064E3B] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#059669] shrink-0" />
              <span>Open Full &ldquo;EFADO Super App&rdquo;</span>
            </button>
            <button
              type="button"
              onClick={handleOpenNexusHubLink}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#312E81] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
              <span>Open Nexus Hub</span>
            </button>
          </div>
        </section>

        {comingSoonNotice && (
          <div className="w-full px-4 py-3 rounded-2xl bg-amber-50 border border-amber-300 text-[#78350F] text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shadow-sm">
            <span>{comingSoonNotice}</span>
            <button
              type="button"
              onClick={() => setComingSoonNotice(null)}
              className="p-1 rounded-lg hover:bg-amber-100 text-amber-800 cursor-pointer"
              aria-label="Close message"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 6 Exam Hub Cards */}
        <div className="w-full grid grid-cols-2 gap-3.5 sm:gap-5">
          {stageOneCards.map((card) => {
            const Icon = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onSelect}
                className={`relative overflow-hidden rounded-[1.75rem] border p-4 sm:p-6 min-h-[175px] sm:min-h-[210px] flex flex-col items-center justify-between text-center shadow-sm active:scale-[0.98] transition-all cursor-pointer ${card.cardClass}`}
              >
                {/* Background texture patterns matching Picture 1 */}
                {card.pattern === 'waves' && (
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 opacity-45"
                    style={{
                      backgroundImage:
                        'repeating-radial-gradient(circle at 50% 120%, transparent 0, transparent 10px, rgba(148,163,184,0.22) 11px, transparent 12px)'
                    }}
                  />
                )}
                {card.pattern === 'stripes' && (
                  <div
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(135deg, rgba(126,34,206,0.16) 0px, rgba(126,34,206,0.16) 2px, transparent 2px, transparent 14px)'
                    }}
                  />
                )}
                {card.pattern === 'circles' && (
                  <>
                    <div className="pointer-events-none absolute -top-5 -left-4 w-20 h-20 rounded-full bg-white/15" />
                    <div className="pointer-events-none absolute bottom-5 left-3 w-10 h-10 rounded-full bg-white/15" />
                    <div className="pointer-events-none absolute top-14 -right-4 w-12 h-12 rounded-full bg-white/15" />
                    <div className="pointer-events-none absolute -bottom-5 right-3 w-16 h-16 rounded-full bg-white/15" />
                  </>
                )}

                <div className={`relative z-10 mt-1 flex items-center justify-center ${card.iconWrapClass}`}>
                  {card.id === 'post_utme_poly' ? (
                    <div className="relative flex items-center justify-center">
                      <Building2 className="w-11 h-11 sm:w-12 sm:h-12 stroke-[1.8]" />
                      <Cog className="w-5 h-5 sm:w-6 sm:h-6 -ml-2 mt-4 bg-white rounded-full p-0.5 stroke-[2.2]" />
                    </div>
                  ) : card.id === 'job_cbt' ? (
                    <div className="relative flex items-center justify-center">
                      <Briefcase className="w-9 h-9 sm:w-10 sm:h-10 stroke-[1.9]" />
                    </div>
                  ) : (
                    <Icon className="w-11 h-11 sm:w-12 sm:h-12 stroke-[1.8]" />
                  )}
                </div>

                <div className="relative z-10 my-1.5 space-y-1">
                  <span className="block text-sm sm:text-lg font-black leading-tight tracking-tight">
                    {card.title}
                  </span>
                  {'caption' in card && card.caption && (
                    <span className="block text-[10px] sm:text-[11px] font-medium leading-snug text-white/90">
                      {card.caption}
                    </span>
                  )}
                  {'slogan' in card && card.slogan && (
                    <span className="block text-[10px] sm:text-xs font-extrabold text-[#FDE047]">
                      {card.slogan}
                    </span>
                  )}
                </div>

                <span
                  className={`relative z-10 inline-block px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-extrabold ${card.badgeClass}`}
                >
                  {card.status}
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom Bar Matching Picture 1: Learn | Practice CBT | My Result */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2.5 shadow-lg">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              clearEduSubViews();
              setShowSeminarPortal(true);
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#D0E2FF] hover:bg-[#BED6FF] text-[#1D4ED8] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Learn</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearEduSubViews();
              setActiveExam({ type: 'JAMB', view: 'mode' });
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#E5E7EB] hover:bg-[#D1D5DB] text-[#1E293B] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Practice CBT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearEduSubViews();
              setActiveExam({ type: 'JAMB', view: 'results' });
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#E5E7EB] hover:bg-[#D1D5DB] text-[#1E293B] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>My Result</span>
          </button>
        </div>
      </nav>
      </>
      )}

      {!showSplash && !showWelcomePage && (
      <>
        {showMarketplace && (
          <VendorMarketplace
            key="edu-marketplace"
            user={user} 
            onClose={() => setShowMarketplace(false)} 
          />
        )}

        {showMining && (
          <EfadoMining
            key="edu-mining"
            user={user}
            onClose={() => setShowMining(false)}
            onUpdateBalance={onUpdateMining}
          />
        )}
        
        {activeExam && (
          <motion.div
            key="edu-active-exam"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed inset-0 z-[60] bg-[#E8F4FF] overflow-y-auto overscroll-contain"
          >
             <ExamSimulator 
                onClose={() => {
                  setActiveExam(null);
                  refreshPinState();
                }} 
                initialView={activeExam.view}
                user={user}
                examType={activeExam.type}
                onOpenSeminar={() => {
                  setActiveExam(null);
                  refreshPinState();
                  setShowSeminarPortal(true);
                }}
                onOpenBuyPin={() => {
                  setActiveExam(null);
                  refreshPinState();
                  handleOpenBuyPinPage();
                }}
             />
          </motion.div>
        )}

        {showSeminarPortal && (
          <SeminarPortal
            key="edu-seminar-portal"
            user={user}
            onClose={() => setShowSeminarPortal(false)}
            onOpenPracticeCBT={() => {
              setShowSeminarPortal(false);
              setActiveExam({ type: 'JAMB', view: 'mode' });
            }}
            onOpenMyResult={() => {
              setShowSeminarPortal(false);
              setActiveExam({ type: 'JAMB', view: 'results' });
            }}
          />
        )}

        {showJambGuide && (
          <JambDetailedGuide
            key="edu-jamb-guide"
            onClose={() => setShowJambGuide(false)}
            onOpenLearn={() => {
              setShowJambGuide(false);
              setShowSeminarPortal(true);
            }}
            onOpenPractice={() => {
              setShowJambGuide(false);
              setActiveExam({ type: 'JAMB', view: 'mode' });
            }}
            onOpenResult={() => {
              setShowJambGuide(false);
              setActiveExam({ type: 'JAMB', view: 'results' });
            }}
          />
        )}

        {showJambPaymentModal && (
          <JambPaymentPortal
            key="edu-jamb-payment"
            onClose={() => setShowJambPaymentModal(false)}
            user={user}
            initialMode="agent"
          />
        )}

        {showAiStudyPortal && (
          <AiStudyPlatform
            key="edu-ai-study"
            user={user}
            onClose={() => setShowAiStudyPortal(false)}
          />
        )}

        {showWaecCardPortal && (
          <WaecScratchCardPortal
            key="edu-waec-card"
            user={user}
            onClose={() => setShowWaecCardPortal(false)}
          />
        )}

        {showWaecHub && (
          <WaecHubPage
            key="edu-waec-hub"
            user={user}
            onClose={() => setShowWaecHub(false)}
            onOpenBuyPinPage={handleOpenWaecBuyPinPage}
            onOpenMyPinsPage={handleOpenWaecMyPinsPage}
            onOpenWaecAdmin={handleOpenWaecAdminPage}
            onOpenWaecScratchCard={() => {
              setShowWaecHub(false);
              setShowWaecCardPortal(true);
            }}
          />
        )}

        {showNecoHub && (
          <NecoHubPage
            key="edu-neco-hub"
            user={user}
            onClose={() => setShowNecoHub(false)}
            onOpenBuyPinPage={handleOpenNecoBuyPinPage}
            onOpenMyPinsPage={handleOpenNecoMyPinsPage}
            onOpenNecoAdmin={handleOpenNecoAdminPage}
          />
        )}

        {showPostUtmeHub && (
          <PostUtmeHubPage
            key="edu-post-utme-hub"
            user={user}
            initialGroupFilter={postUtmeGroupFilter}
            initialSubSector={postUtmeSubSector}
            onClose={() => setShowPostUtmeHub(false)}
            onOpenPostUtmeBuyPinPage={handleOpenPostUtmeBuyPinPage}
            onOpenPostUtmeMyPinsPage={handleOpenPostUtmeMyPinsPage}
            onOpenPostUtmeAdminPinGenerator={handleOpenPostUtmeAdminPage}
            onOpenNexusIntegration={(subpage, school, discussText) => {
              setShowPostUtmeHub(false);
              if (onNavigate) {
                onNavigate(
                  'nexus-hub',
                  subpage,
                  school
                    ? {
                        roomId: school.nexusGroupId,
                        roomName: school.nexusGroupName,
                        discussText,
                      }
                    : undefined
                );
              }
            }}
          />
        )}

        {showJobCbtHub && (
          <JobCbtHubPage
            key="edu-job-cbt-hub"
            user={user}
            onClose={() => {
              setShowJobCbtHub(false);
              refreshPinState();
            }}
            pinEval={jobPinEval}
            onRefreshPinState={refreshPinState}
            onOpenBuyPinPage={handleOpenJobBuyPinPage}
            onOpenMyPinsPage={handleOpenJobMyPinsPage}
            onOpenEnterPinModal={() => setShowJobEnterPinModal(true)}
            onOpenBuyPinModal={handleOpenJobBuyPinPage}
            onOpenCentreDashboardModal={() => setShowJobCentreDashboardModal(true)}
            onOpenNexusDiscuss={(discussText, questionId) => {
              storeNexusDiscussPrefill(discussText);
              void efadoNexusApi.feed
                .ensureAndJoinGroup(user, {
                  groupId: 'JOB-CBT',
                  name: 'Job Interview & CBT Prep Room',
                  description:
                    'Official EFADO Job Interview & CBT room for Dragnet, Banking, Oil & Gas, and Civil Service aptitude prep.',
                  category: 'Career & Aptitude',
                })
                .catch(() => {});
              setShowJobCbtHub(false);
              if (onNavigate) {
                onNavigate('nexus-hub', 'connect', {
                  roomId: 'JOB-CBT',
                  roomName: 'Job Interview & CBT Prep Room',
                  questionId,
                  fromSource: 'job-cbt',
                  discussText,
                });
              } else {
                const url = buildMainNexusConnectUrl({
                  room: 'JOB-CBT',
                  roomName: 'Job Interview & CBT Prep Room',
                  question: questionId,
                  from: 'job-cbt',
                  discuss: discussText,
                });
                window.history.pushState({}, '', url);
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
          />
        )}

        {/* Academic Hub Detail Overlay */}
        {activeHubDetails && (
          <div key="edu-hub-details" className="fixed inset-0 z-[60] overflow-y-auto bg-slate-950/95 backdrop-blur-md p-4 md:p-8 flex items-center justify-center">
            <div className="w-full max-w-4xl bg-slate-900 border border-white/5 rounded-[2.5rem] shadow-2xl overflow-hidden relative p-8 md:p-10 max-h-[85vh] flex flex-col justify-between bg-slate-900">
              
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none -mr-32 -mt-32" />
              
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center">
                    <activeHubDetails.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">{activeHubDetails.title}</h2>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">{activeHubDetails.description}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveHubDetails(null)}
                  className="p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sub categories grid */}
              <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pr-2 mb-6 relative z-10">
                {activeHubDetails.subCategories.map((sub: any, idx: number) => (
                  <motion.div 
                    key={`${sub.title}-${idx}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => {
                      clearEduSubViews();
                      if (sub.serviceType === 'PORTAL') {
                        setShowSeminarPortal(true);
                        return;
                      }
                      if (sub.serviceType === 'GUIDE') {
                        setShowJambGuide(true);
                        return;
                      }
                      if (sub.serviceType === 'PAYMENT') {
                        setShowJambPaymentModal(true);
                        return;
                      }
                      if (sub.serviceType === 'WAEC_CARD' || sub.title.toLowerCase().includes('waec scratch card') || sub.title.toLowerCase().includes('buy waec')) {
                        setShowWaecCardPortal(true);
                        return;
                      }
                      if (sub.serviceType === 'THESIS_PLANNER') {
                        setActiveInteractiveTool({ type: 'THESIS_PLANNER', title: sub.title });
                        return;
                      }
                      if (sub.serviceType === 'VIVA_SIMULATOR') {
                        setActiveInteractiveTool({ type: 'VIVA_SIMULATOR', title: sub.title });
                        return;
                      }
                      if (sub.serviceType === 'POLY_PATHWAY') {
                        setActiveInteractiveTool({ type: 'POLY_PATHWAY', title: sub.title });
                        return;
                      }
                      if (sub.serviceType === 'SCREENING_CHECKER') {
                        setActiveInteractiveTool({ type: 'SCREENING_CHECKER', title: sub.title });
                        return;
                      }
                      if (sub.serviceType === 'SIWES') {
                        setActiveInteractiveTool({ type: 'SIWES', title: sub.title });
                        return;
                      }
                      if (sub.serviceType === 'CGPA') {
                        setActiveInteractiveTool({ type: 'CGPA', title: sub.title });
                        return;
                      }
                      if (sub.examType === 'WAEC') {
                        setShowWaecHub(true);
                        return;
                      }
                      if (sub.examType === 'NECO') {
                        setShowNecoHub(true);
                        return;
                      }
                      if (sub.examType === 'POST_UTME') {
                        setPostUtmeGroupFilter('ALL');
                        setShowPostUtmeHub(true);
                        return;
                      }
                      if (sub.examType) {
                        setActiveExam({
                          type: sub.examType,
                          view: sub.serviceType === 'SEMINAR' ? 'seminar' : 'mode'
                        });
                        return;
                      }

                      // Launch interactive tools based on titles
                      const titleLower = sub.title.toLowerCase();
                      if (titleLower.includes('cgpa') || titleLower.includes('fees') || titleLower.includes('finder')) {
                        setActiveInteractiveTool({ type: 'CGPA', title: sub.title });
                      } else if (titleLower.includes('siwes') || titleLower.includes('logbook')) {
                        setActiveInteractiveTool({ type: 'SIWES', title: sub.title });
                      } else if (titleLower.includes('game') || titleLower.includes('speed-math') || titleLower.includes('challenge')) {
                        setActiveInteractiveTool({ type: 'GAME', title: sub.title });
                      } else if (titleLower.includes('milestone') || titleLower.includes('cognitive') || titleLower.includes('tracker')) {
                        setActiveInteractiveTool({ type: 'MILESTONES', title: sub.title });
                      } else {
                        setActiveInteractiveTool({ type: 'CUTOFFS', title: sub.title });
                      }
                    }}
                    className="bg-slate-800/60 p-6 rounded-[2rem] border border-white/5 hover:bg-indigo-600 transition-all group cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-white/10 transition-colors">
                          <sub.icon className="w-6 h-6 text-indigo-400 group-hover:text-white" />
                        </div>
                        {sub.tags && (
                          <div className="flex flex-col gap-1.5 items-end">
                            {sub.tags.map((tag: any, tagIdx: number) => (
                              <span 
                                key={`${tag}-${tagIdx}`} 
                                className={`px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                                  tag === 'Most Visited' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 
                                  'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <h3 className="text-sm font-black text-white uppercase tracking-tight group-hover:text-white transition-colors mb-2">{sub.title}</h3>
                      <p className="text-slate-300 text-xs font-bold leading-relaxed group-hover:text-white transition-colors mb-4 uppercase tracking-tight italic">
                        {sub.description}
                      </p>
                    </div>
                    
                    <div className="mt-4 flex items-center gap-2 text-indigo-400 font-black text-[9px] uppercase tracking-widest group-hover:text-white transition-all transform group-hover:translate-x-2">
                      Access Module <ExternalLink className="w-3.5 h-3.5" />
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-end pt-4 border-t border-white/5 relative z-10">
                <button 
                  onClick={() => setActiveHubDetails(null)}
                  className="px-6 py-3 bg-slate-800 text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-all"
                >
                  Close Hub Node
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Dynamic Interactive Tool Modal */}
        {activeInteractiveTool && (
          <div key="edu-interactive-tool" className="fixed inset-0 z-[60] overflow-y-auto bg-slate-950/95 backdrop-blur-md p-4 md:p-8 flex items-center justify-center">
            <div className="w-full max-w-4xl bg-slate-900 border border-white/5 rounded-[2.5rem] shadow-2xl overflow-hidden relative">
              <button 
                onClick={() => setActiveInteractiveTool(null)}
                className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all z-20"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="p-1">
                {activeInteractiveTool.type === 'CGPA' && <CgpaCalculator />}
                {activeInteractiveTool.type === 'SIWES' && <SiwesLogbook />}
                {activeInteractiveTool.type === 'GAME' && <PrimarySchoolGame />}
                {activeInteractiveTool.type === 'MILESTONES' && <MilestoneTracker />}
                {activeInteractiveTool.type === 'CUTOFFS' && <AdmissionCutOffs />}
                {activeInteractiveTool.type === 'THESIS_PLANNER' && <ThesisPlanner />}
                {activeInteractiveTool.type === 'VIVA_SIMULATOR' && <VivaSimulator />}
                {activeInteractiveTool.type === 'POLY_PATHWAY' && <PolytechnicPathway />}
                {activeInteractiveTool.type === 'SCREENING_CHECKER' && <ScreeningRequirementsChecker />}
              </div>
            </div>
          </div>
        )}

        {/* 🎙️ Talk to AI Tutor Voice Conversation Modal */}
        {showAiTutor && (
          <div key="edu-ai-tutor" className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-xl w-full bg-slate-900 border border-purple-500/40 rounded-3xl p-6 sm:p-8 space-y-5 text-white shadow-2xl relative flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600/20 border border-purple-400/40 flex items-center justify-center text-purple-400">
                    <Brain className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm uppercase text-white flex items-center gap-2">
                      EFADO AI Academic Tutor
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40">
                        AI Powered
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-400">{dailyUsage.usageText}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    voiceSessionRef.current?.stopAudio();
                    setShowAiTutor(false);
                  }}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status / Speaking wave indicator */}
              <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/5">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${aiTutorSpeaking ? 'bg-purple-400 animate-ping' : aiTutorListening ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'}`} />
                  <span className="text-[11px] font-bold uppercase text-slate-300">
                    {aiTutorSpeaking ? 'AI Tutor is speaking...' : aiTutorListening ? 'Listening to your microphone...' : 'Ready for questions'}
                  </span>
                </div>
                {aiTutorSpeaking && (
                  <button
                    onClick={() => voiceSessionRef.current?.stopAudio()}
                    className="text-[10px] text-purple-300 font-bold hover:underline"
                  >
                    Mute Audio
                  </button>
                )}
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto space-y-3 min-h-[220px] max-h-[340px] pr-1 custom-scrollbar">
                {aiTutorMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-purple-600 text-white rounded-tr-none'
                          : 'bg-slate-800 text-slate-200 border border-white/10 rounded-tl-none'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                ))}
                {aiTutorLoading && (
                  <div className="flex items-center gap-2 text-xs text-purple-400 animate-pulse p-2">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Tutor is preparing response...</span>
                  </div>
                )}
              </div>

              {/* Voice & Text Input Controls */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleAiTutorListening}
                    className={`p-3.5 rounded-2xl transition-all flex items-center justify-center shrink-0 ${
                      aiTutorListening
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/40 animate-pulse'
                        : 'bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 border border-purple-500/40'
                    }`}
                    title={aiTutorListening ? 'Tap to stop recording' : 'Tap to speak via microphone'}
                  >
                    {aiTutorListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <input
                    type="text"
                    value={aiTutorInput}
                    onChange={(e) => setAiTutorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendAiTutorMessage();
                    }}
                    placeholder="Ask syllabus question, formula, or exam concept..."
                    className="flex-1 bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-purple-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendAiTutorMessage()}
                    disabled={!aiTutorInput.trim() || aiTutorLoading}
                    className="p-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-2xl transition-all shadow-md shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                  <span>Press mic or enter text to talk. Speaks response with audio.</span>
                  <span className="text-purple-400 font-mono">Gemini Live API</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Student My Schedule & Group Chat Modal */}
        {showStudentScheduleModal && (
          <div key="edu-student-schedule" className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
            <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden relative">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-sky-50">
                <span className="text-sm font-black text-[#0A1D4E]">Student My Schedule &amp; Group Chat</span>
                <button
                  type="button"
                  onClick={() => setShowStudentScheduleModal(false)}
                  className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                  aria-label="Close My Schedule"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 max-h-[82vh] overflow-y-auto">
                <StudentClassScheduleView user={user} initialSection="schedule" compact />
              </div>
            </div>
          </div>
        )}

        {/* REACH Facilitator Dashboard Modal */}
        {showFacilitatorModal && (
          <FacilitatorDashboard
            key="edu-facilitator-dashboard"
            user={user}
            onClose={() => setShowFacilitatorModal(false)}
          />
        )}
      </>
      )}

      <EnterPinModal
        isOpen={showEnterPinModal}
        onClose={() => setShowEnterPinModal(false)}
        onActivated={() => refreshPinState()}
        onOpenBuyPin={handleOpenBuyPinPage}
        defaultName={user?.displayName && user.displayName !== 'JAMB Student' ? user.displayName : ''}
      />

      <BuyNewPinModal
        isOpen={showBuyPinModal}
        onClose={() => setShowBuyPinModal(false)}
        onOpenEnterPin={() => setShowEnterPinModal(true)}
        onOpenPaystackBuyPin={handleOpenBuyPinPage}
      />

      <CentreOwnerDashboardModal
        isOpen={showCentreDashboardModal}
        onClose={() => setShowCentreDashboardModal(false)}
      />

      <JobEnterPinModal
        isOpen={showJobEnterPinModal}
        onClose={() => setShowJobEnterPinModal(false)}
        onActivated={() => refreshPinState()}
        onOpenBuyPin={handleOpenJobBuyPinPage}
        defaultName={user?.displayName && user.displayName !== 'JAMB Student' ? user.displayName : ''}
      />

      <JobBuyNewPinModal
        isOpen={showJobBuyPinModal}
        onClose={() => setShowJobBuyPinModal(false)}
        onOpenEnterPin={() => setShowJobEnterPinModal(true)}
        onOpenPaystackBuyPin={handleOpenJobBuyPinPage}
      />

      <JobCentreOwnerDashboardModal
        isOpen={showJobCentreDashboardModal}
        onClose={() => setShowJobCentreDashboardModal(false)}
      />

      <GeneralBuyPinSelectorModal
        isOpen={showGeneralBuyPinSelector}
        onClose={() => setShowGeneralBuyPinSelector(false)}
        onSelectSectorCheckout={handleGeneralBuyPinSelect}
      />
    </div>
  );
};
