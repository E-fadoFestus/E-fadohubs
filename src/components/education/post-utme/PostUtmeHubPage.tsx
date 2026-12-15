import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  BarChart3,
  KeyRound,
  ShoppingCart,
  ListChecks,
  AlertTriangle,
  Target,
  Calculator,
  Clock,
  ChevronRight,
  Search,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Globe,
  Megaphone,
  Video,
  Camera,
  Quote,
  X,
  Eye,
  EyeOff,
  GraduationCap,
  PlayCircle,
  CreditCard,
  Headphones,
  Landmark,
  TrendingUp,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import briefingInsetImg from '../../../assets/images/post_utme_briefing_inset_1796232479923.jpg';
import { UserProfile } from '../../../types';
import { CurrencySelector } from '../../CurrencySelector';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';
import { getBackendUrl } from '../../../config/backend';
import { openSupportHelpForm } from '../../../utils/helpSupport';
import { SUPPORT_EMAILS } from '../../../constants/businessProfile';
import {
  POST_UTME_SCHOOLS,
  POST_UTME_SUCCESS_STORIES,
  getAllPastQuestionsForSchool,
  type PostUtmeInstitutionGroup,
  type PostUtmeSchool,
  type PostUtmeCourse,
} from '../../../data/postUtmeExamData';
import { POST_UTME_QUESTION_BANKS, type PostUtmeQuestion } from '../../../data/postUtmeQuestionBank';
import { SCHOOL_SPECIFIC_SCHOOLS } from '../../../data/schoolSpecificPostUtmeData';
import {
  POST_UTME_SINGLE_PIN_PACKAGES,
  isPostUtmePinAdmin,
} from '../../../constants/postUtmePinConfig';
import {
  PostUtmeOfflineVaultStatus,
  readPostUtmeOfflineSyncMeta,
  syncAllPostUtmeQuestionsToDevice,
} from '../../../utils/postUtmeOfflineQuestionBank';
import {
  clearLocalPostUtmePinActivation,
  evaluatePostUtmePinLicense,
  getPostUtmeFreeTestsRemaining,
  type PostUtmeSubSector,
} from '../../../utils/postUtmePinActivation';
import { efadoNexusApi } from '../../../services/efadoNexusApi';
import {
  EfadoPostUtmeOfflineStatusBar,
  EfadoPostUtmeCornerMenus,
} from './EfadoPostUtmeCbtShell';
import {
  PostUtmeEnterPinModal,
  PostUtmeBuyNewPinModal,
  PostUtmeCentreOwnerDashboardModal,
  type PostUtmeSchoolScope,
} from './PostUtmePinModals';
import { PostUtmeExamSimulator } from './PostUtmeExamSimulator';
import { SchoolSpecificPostUtmeSection } from './SchoolSpecificPostUtmeSection';

export type NexusSubPageId = 'connect' | 'gist-world' | 'assembly' | 'vibes' | 'moments';

export interface PostUtmeHubPageProps {
  user: UserProfile;
  onClose: () => void;
  initialGroupFilter?: 'ALL' | PostUtmeInstitutionGroup;
  initialSubSector?: PostUtmeSubSector;
  onOpenPostUtmeAdminPinGenerator?: () => void;
  onOpenPostUtmeBuyPinPage?: (
    pkgId?: string,
    schoolScope?: PostUtmeSchoolScope | null,
    subSector?: PostUtmeSubSector
  ) => void;
  onOpenPostUtmeMyPinsPage?: () => void;
  onOpenNexusIntegration?: (
    subpage: NexusSubPageId,
    school?: PostUtmeSchool,
    discussText?: string
  ) => void;
  initialPinAction?: 'ACTIVATE' | 'BUY' | null;
}

type InfoModalTopic = 'privacy' | 'terms' | 'faq' | null;

const PAST_YEARS: Array<'ALL' | 2025 | 2024 | 2023 | 2022 | 2021 | 2020> = [
  'ALL',
  2025,
  2024,
  2023,
  2022,
  2021,
  2020,
];

const FEATURED_FEDERAL_IDS = ['unilag', 'unn', 'abu'];
const FEATURED_STATE_IDS = ['lasu', 'kwasu', 'rsu'];
const FEATURED_POLY_IDS = ['yabatech', 'fpi-ilaro', 'pti'];

function orderWithFeaturedFirst(
  schools: PostUtmeSchool[],
  featuredIds: string[]
): PostUtmeSchool[] {
  const map = new Map(schools.map((s) => [s.id, s]));
  const top = featuredIds.map((id) => map.get(id)).filter((s): s is PostUtmeSchool => Boolean(s));
  const rest = schools.filter((s) => !featuredIds.includes(s.id));
  return [...top, ...rest];
}

export const PostUtmeHubPage: React.FC<PostUtmeHubPageProps> = ({
  user,
  onClose,
  initialGroupFilter = 'ALL',
  initialSubSector,
  onOpenPostUtmeAdminPinGenerator,
  onOpenPostUtmeBuyPinPage,
  onOpenPostUtmeMyPinsPage,
  onOpenNexusIntegration,
  initialPinAction = null,
}) => {
  const isOnline = useOnlineStatus();
  const [notice, setNotice] = useState<string | null>(null);
  const [insetImgFailed, setInsetImgFailed] = useState(false);

  const [vaultStatus, setVaultStatus] = useState<PostUtmeOfflineVaultStatus>(() =>
    readPostUtmeOfflineSyncMeta()
  );
  const [isSyncingVault, setIsSyncingVault] = useState(false);

  const defaultSubSector: PostUtmeSubSector =
    initialSubSector || (initialGroupFilter === 'POLYTECHNIC' ? 'POSTUTME_POLY' : 'POSTUTME_UNI');

  const [pinEval, setPinEval] = useState(() => evaluatePostUtmePinLicense(defaultSubSector));
  const [freeTestsRemaining, setFreeTestsRemaining] = useState(() =>
    getPostUtmeFreeTestsRemaining()
  );

  const [showEnterPinModal, setShowEnterPinModal] = useState(initialPinAction === 'ACTIVATE');
  const [enterPinSchoolScope, setEnterPinSchoolScope] = useState<PostUtmeSchoolScope | null>(null);
  const [showBuyPinModal, setShowBuyPinModal] = useState(initialPinAction === 'BUY');
  const [buyPinModalSchoolScope, setBuyPinModalSchoolScope] =
    useState<PostUtmeSchoolScope | null>(null);
  const [showCentreDashboardModal, setShowCentreDashboardModal] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalTopic>(null);
  const [schoolPinRefreshTick, setSchoolPinRefreshTick] = useState(0);

  // School & Course Selection Flow (General Page)
  const [expandedGroups, setExpandedGroups] = useState<Record<PostUtmeInstitutionGroup, boolean>>({
    FEDERAL: initialGroupFilter === 'FEDERAL',
    STATE: initialGroupFilter === 'STATE',
    POLYTECHNIC: initialGroupFilter === 'POLYTECHNIC',
  });
  const [schoolSearch, setSchoolSearch] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(() => {
    if (initialGroupFilter === 'POLYTECHNIC') {
      return POST_UTME_SCHOOLS.find((s) => s.group === 'POLYTECHNIC')?.id || POST_UTME_SCHOOLS[0].id;
    }
    return POST_UTME_SCHOOLS[0].id;
  });

  const selectedSchool = useMemo(
    () => POST_UTME_SCHOOLS.find((s) => s.id === selectedSchoolId) || POST_UTME_SCHOOLS[0],
    [selectedSchoolId]
  );

  const activeSubSector: PostUtmeSubSector =
    selectedSchool.group === 'POLYTECHNIC' || initialGroupFilter === 'POLYTECHNIC'
      ? 'POSTUTME_POLY'
      : initialSubSector || 'POSTUTME_UNI';
  const buySubSectorPinLabel =
    activeSubSector === 'POSTUTME_POLY'
      ? 'Buy Post UTME Polytechnic PIN'
      : 'Buy Post UTME University PIN';

  const [selectedCourseId, setSelectedCourseId] = useState<string>(selectedSchool.courses[0].id);

  useEffect(() => {
    if (!selectedSchool.courses.some((c) => c.id === selectedCourseId)) {
      setSelectedCourseId(selectedSchool.courses[0].id);
    }
  }, [selectedSchool, selectedCourseId]);

  useEffect(() => {
    setPinEval(evaluatePostUtmePinLicense(activeSubSector));
    try {
      sessionStorage.setItem('efado_post_utme_buy_sub_sector', activeSubSector);
    } catch {}
  }, [activeSubSector]);

  const selectedCourse: PostUtmeCourse = useMemo(
    () =>
      selectedSchool.courses.find((c) => c.id === selectedCourseId) || selectedSchool.courses[0],
    [selectedSchool, selectedCourseId]
  );

  // Cut-Off + JAMB Score Calculator
  const [jambScoreText, setJambScoreText] = useState<string>('235');

  // Past Questions (2020-2025) Viewer inside Selected School
  const [pastYearFilter, setPastYearFilter] = useState<
    'ALL' | 2025 | 2024 | 2023 | 2022 | 2021 | 2020
  >('ALL');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [joiningNexusId, setJoiningNexusId] = useState<string | null>(null);

  // Active Simulator View (supports both General Post-UTME & School-Specific 50Q/40m / 20Q/15m modes)
  const [activeSimulator, setActiveSimulator] = useState<{
    sessionKey?: number;
    view: 'exam' | 'results';
    customSchool?: PostUtmeSchool;
    customCourse?: PostUtmeCourse;
    cbtModeLabel?: string;
    durationMinutesOverride?: number;
    questionCountOverride?: number;
    customQuestionPool?: PostUtmeQuestion[];
    schoolScopedPinId?: string;
    schoolScope?: PostUtmeSchoolScope | null;
    jambScoreInput?: number;
  } | null>(null);

  const openSimulator = useCallback(
    (
      config: Omit<NonNullable<typeof activeSimulator>, 'sessionKey'>
    ) => {
      setActiveSimulator({ ...config, sessionKey: Date.now() });
    },
    []
  );

  const topHeroRef = useRef<HTMLDivElement | null>(null);
  const schoolsSectionRef = useRef<HTMLElement | null>(null);
  const howItWorksRef = useRef<HTMLElement | null>(null);
  const workspaceSectionRef = useRef<HTMLElement | null>(null);
  const pastQuestionsSectionRef = useRef<HTMLDivElement | null>(null);

  const isPostUtmeAdmin = isPostUtmePinAdmin(user);

  const refreshPinState = useCallback(() => {
    setPinEval(evaluatePostUtmePinLicense(activeSubSector));
    setFreeTestsRemaining(getPostUtmeFreeTestsRemaining());
    setSchoolPinRefreshTick((t) => t + 1);
  }, [activeSubSector]);

  const handleOpenBuyPin = useCallback(
    (
      pkgId?: string,
      schoolScope: PostUtmeSchoolScope | null = null,
      subSectorOverride?: PostUtmeSubSector
    ) => {
      const targetSubSector: PostUtmeSubSector = subSectorOverride || activeSubSector;
      try {
        sessionStorage.setItem('efado_post_utme_buy_sub_sector', targetSubSector);
        if (schoolScope) {
          sessionStorage.setItem('efado_post_utme_buy_school_scope', JSON.stringify(schoolScope));
        } else {
          sessionStorage.removeItem('efado_post_utme_buy_school_scope');
        }
      } catch {
        // ignore
      }
      if (onOpenPostUtmeBuyPinPage) {
        onOpenPostUtmeBuyPinPage(pkgId, schoolScope, targetSubSector);
      } else {
        window.history.pushState({}, '', '/post-utme/buy-pin');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    },
    [onOpenPostUtmeBuyPinPage, activeSubSector]
  );

  const handleOpenMyPins = useCallback(() => {
    if (onOpenPostUtmeMyPinsPage) {
      onOpenPostUtmeMyPinsPage();
    } else {
      window.history.pushState({}, '', '/post-utme/my-pins');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenPostUtmeMyPinsPage]);

  const handleOpenAdmin = useCallback(() => {
    if (onOpenPostUtmeAdminPinGenerator) {
      onOpenPostUtmeAdminPinGenerator();
    } else {
      window.history.pushState({}, '', '/post-utme-admin/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [onOpenPostUtmeAdminPinGenerator]);

  useEffect(() => {
    if (!isOnline || !pinEval.hasActivation || !pinEval.activation) return;
    let active = true;
    (async () => {
      try {
        const resp = await fetch(getBackendUrl('/api/post-utme-pins/check-status'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pin: pinEval.activation!.pin,
            deviceId: pinEval.activation!.deviceId,
            subSector: activeSubSector,
          }),
        });
        if (!active) return;
        const data = await resp.json().catch(() => ({}));
        if (resp.status === 403 && !data?.expired) {
          clearLocalPostUtmePinActivation(activeSubSector);
          refreshPinState();
          setNotice(data?.message || 'This Post-UTME PIN is already used on another device.');
        } else if (data?.expired) {
          refreshPinState();
        }
      } catch {
        // Offline / transient network keeps cached activation cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, [isOnline, pinEval.hasActivation, pinEval.activation, refreshPinState, activeSubSector]);

  const handleSyncVaultNow = useCallback(async () => {
    setIsSyncingVault(true);
    try {
      const updated = await syncAllPostUtmeQuestionsToDevice(
        POST_UTME_QUESTION_BANKS,
        POST_UTME_SCHOOLS
      );
      setVaultStatus(updated);
    } finally {
      setIsSyncingVault(false);
    }
  }, []);

  useEffect(() => {
    void handleSyncVaultNow();
  }, [handleSyncVaultNow]);

  // Schools organized across the 3 Blueprint Cards (with search support across all 36)
  const groupedSchools = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase();
    const matches = (s: PostUtmeSchool) =>
      !q ||
      s.shortName.toLowerCase().includes(q) ||
      s.fullName.toLowerCase().includes(q) ||
      s.state.toLowerCase().includes(q);

    const federal = orderWithFeaturedFirst(
      POST_UTME_SCHOOLS.filter((s) => s.group === 'FEDERAL' && matches(s)),
      FEATURED_FEDERAL_IDS
    );
    const state = orderWithFeaturedFirst(
      POST_UTME_SCHOOLS.filter((s) => s.group === 'STATE' && matches(s)),
      FEATURED_STATE_IDS
    );
    const polytechnic = orderWithFeaturedFirst(
      POST_UTME_SCHOOLS.filter((s) => s.group === 'POLYTECHNIC' && matches(s)),
      FEATURED_POLY_IDS
    );

    return { federal, state, polytechnic };
  }, [schoolSearch]);

  const isSearching = schoolSearch.trim().length > 0;

  // Cut-Off Mark + UTME Score Calculator evaluation
  const parsedJambScore = useMemo(() => {
    const num = Number(jambScoreText);
    if (!Number.isFinite(num) || jambScoreText.trim() === '') return null;
    return Math.max(0, Math.min(400, Math.round(num)));
  }, [jambScoreText]);

  const eligibilityEvaluation = useMemo(() => {
    if (parsedJambScore === null) {
      return {
        tone: 'neutral' as const,
        headline: 'Enter your UTME score (0–400) to check eligibility',
        detail: `${selectedSchool.shortName} general cut-off is ${selectedSchool.generalJambCutOff}; ${selectedCourse.name} departmental target is ${selectedCourse.jambCutOff}.`,
      };
    }

    if (parsedJambScore >= selectedCourse.jambCutOff) {
      return {
        tone: 'eligible' as const,
        headline: `You Can Enter! Above ${selectedSchool.shortName} ${selectedCourse.name} Cut-Off (${selectedCourse.jambCutOff})`,
        detail: `Score +${parsedJambScore - selectedCourse.jambCutOff} above course benchmark. Target 65%+ in ${selectedSchool.shortName} CBT/Screening to secure first-batch merit admission.`,
      };
    }

    if (parsedJambScore >= selectedSchool.generalJambCutOff) {
      return {
        tone: 'borderline' as const,
        headline: `Meets General ${selectedSchool.shortName} Cut-Off (${selectedSchool.generalJambCutOff}), Below ${selectedCourse.name} Target (${selectedCourse.jambCutOff})`,
        detail: `You are ${selectedCourse.jambCutOff - parsedJambScore} UTME points shy of this course's typical merit benchmark. Aim for 75%+ in Post-UTME or compare another course in ${selectedSchool.shortName}.`,
      };
    }

    return {
      tone: 'below' as const,
      headline: `Below ${selectedSchool.shortName} Minimum UTME Cut-Off (${selectedSchool.generalJambCutOff})`,
      detail: `You need ${selectedSchool.generalJambCutOff - parsedJambScore} more points for ${selectedSchool.shortName}. Explore State Universities (150–160) or Polytechnics (140–150) above.`,
    };
  }, [parsedJambScore, selectedSchool, selectedCourse]);

  // 2020-2025 Past Questions for Selected School + Course
  const schoolPastQuestions = useMemo(() => {
    const all = getAllPastQuestionsForSchool(selectedSchool, selectedCourse, POST_UTME_QUESTION_BANKS);
    if (pastYearFilter === 'ALL') return all.slice(0, 12);
    return all.filter((q) => q.year === pastYearFilter).slice(0, 12);
  }, [selectedSchool, selectedCourse, pastYearFilter]);

  const bundlePackages = useMemo(
    () => POST_UTME_SINGLE_PIN_PACKAGES.filter((p) => p.isBundle),
    []
  );

  // EFADO Nexus Integration handler (auto-joins school's Post-UTME group and opens Hub)
  const handleOpenNexusAction = useCallback(
    async (
      subpage: NexusSubPageId,
      targetSchool: PostUtmeSchool = selectedSchool,
      discussText?: string
    ) => {
      setJoiningNexusId(`${subpage}:${targetSchool.id}`);
      try {
        if (subpage === 'connect') {
          await efadoNexusApi.feed.ensureAndJoinGroup(user, {
            groupId: targetSchool.nexusGroupId,
            name: targetSchool.nexusGroupName,
            description: `Official e-fado admission alert room for ${targetSchool.fullName} (${targetSchool.shortName}) Post-UTME 2026 aspirants.`,
            category: 'Post-UTME Admissions',
          });
        }
        if (onOpenNexusIntegration) {
          onOpenNexusIntegration(subpage, targetSchool, discussText);
        } else {
          setNotice(
            `Joined ${targetSchool.nexusGroupName}! Open EFADO Nexus Hub from the main navigation.`
          );
        }
      } finally {
        setJoiningNexusId(null);
      }
    },
    [selectedSchool, user, onOpenNexusIntegration]
  );

  const handleSelectSchoolCard = (school: PostUtmeSchool) => {
    setSelectedSchoolId(school.id);
    setSelectedCourseId(school.courses[0].id);
    setPastYearFilter('ALL');
    setTimeout(() => {
      workspaceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const categoryCards: Array<{
    group: PostUtmeInstitutionGroup;
    title: string;
    totalLabel: string;
    headerBg: string;
    icon: React.ReactNode;
    schools: PostUtmeSchool[];
  }> = [
    {
      group: 'FEDERAL',
      title: 'Federal Universities',
      totalLabel: `View all ${groupedSchools.federal.length} Federal Universities`,
      headerBg: 'bg-[#1D6B43]',
      icon: <Landmark className="w-4 h-4 text-white shrink-0" />,
      schools: groupedSchools.federal,
    },
    {
      group: 'STATE',
      title: 'State Universities',
      totalLabel: `View all ${groupedSchools.state.length} State Universities`,
      headerBg: 'bg-[#2C4B8E]',
      icon: <Building2 className="w-4 h-4 text-white shrink-0" />,
      schools: groupedSchools.state,
    },
    {
      group: 'POLYTECHNIC',
      title: 'Polytechnics & Specialized Institutions',
      totalLabel: `View all ${groupedSchools.polytechnic.length} Polytechnics`,
      headerBg: 'bg-[#325158]',
      icon: <GraduationCap className="w-4 h-4 text-white shrink-0" />,
      schools: groupedSchools.polytechnic,
    },
  ];

  return (
    <div className="fixed inset-0 z-[58] overflow-y-auto bg-[#EBF0F5] text-[#1E293B] flex flex-col justify-between pb-24">
      {!activeSimulator && (
      <>
      {/* BLUEPRINT TOP HEADER BAR */}
      <header ref={topHeroRef} className="w-full max-w-6xl mx-auto px-4 pt-3 pb-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#1E3A5F] hover:bg-slate-50 font-bold shadow-xs transition-colors cursor-pointer"
              aria-label="Go Back to Education Hub"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            {isPostUtmeAdmin && (
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162C5B] hover:bg-[#0F1E40] text-[#FDE68A] font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Post-UTME Admin</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <EfadoPostUtmeCornerMenus isOnline={isOnline} onNotice={(msg) => setNotice(msg)} compact />
            <CurrencySelector
              allowedCodes={['NGN', 'USD', 'GBP', 'EUR', 'GHS', 'ZAR', 'KES', 'CAD', 'AUD']}
            />
          </div>
        </div>

        {/* BLUEPRINT BRAND + HORIZONTAL NAV ROW */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D6B43] to-[#118C6E] flex items-center justify-center shadow-sm border border-emerald-700/20 shrink-0">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black tracking-tight text-[#1E3A5F] leading-none">
                e-fado.com
              </div>
              <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
                Nigeria&apos;s Trusted CBT &amp; Post-UTME Exam Portal
              </p>
            </div>
          </div>

          <nav
            aria-label="Post-UTME Portal Navigation"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              onClick={() => topHeroRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="px-3.5 py-2 rounded-lg bg-[#2E7D4F] hover:bg-[#256640] text-white text-xs font-bold shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() =>
                schoolsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="px-3.5 py-2 rounded-lg bg-[#3B4F66] hover:bg-[#2D3E52] text-white text-xs font-bold shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Schools
            </button>
            <button
              type="button"
              onClick={() => openSimulator({ view: 'exam' })}
              className="px-3.5 py-2 rounded-lg bg-[#35535C] hover:bg-[#294148] text-white text-xs font-bold shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() =>
                howItWorksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className="px-3 py-2 rounded-lg bg-[#DDE4EC] hover:bg-[#CFD8E3] text-[#1E3A5F] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('faq')}
              className="px-3 py-2 rounded-lg bg-[#DDE4EC] hover:bg-[#CFD8E3] text-[#1E3A5F] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Help
            </button>
            <button
              type="button"
              onClick={() => openSupportHelpForm({ hub: 'Education Hub', subject: 'Other' })}
              className="px-3 py-2 rounded-lg bg-[#DDE4EC] hover:bg-[#CFD8E3] text-[#1E3A5F] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-2 pb-6 space-y-4">
        {/* MAIN DASHBOARD HERO BANNER WITH TOP-RIGHT CORNER ROUNDED PHOTO INSET */}
        <section className="relative pt-2">
          <div className="w-full rounded-2xl bg-gradient-to-r from-[#154C9C] via-[#0F6E72] to-[#118C6E] text-white px-5 py-5 sm:px-7 sm:py-6 shadow-lg relative overflow-visible">
            <div className="flex flex-col md:flex-row items-start justify-between gap-4">
              <div className="flex-1 space-y-2.5 md:pr-56 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  Post-UTME / Screening Practice
                </h1>

                <p className="text-sm sm:text-base font-medium text-sky-50 leading-snug max-w-2xl">
                  After UTME, schools do Post-UTME exam or screening. Some do CBT, some do screening
                  only. It changes every year.
                </p>
                <p className="text-xs sm:text-sm font-normal text-emerald-100 leading-snug max-w-2xl">
                  Select your institution, buy PIN, practise and get your result instantly.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenBuyPin()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E4ECF4] hover:bg-white text-[#1E3A5F] text-xs sm:text-sm font-extrabold shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-[#1E3A5F]" />
                    <span>{buySubSectorPinLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openSimulator({ view: 'exam' })}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F7660] hover:bg-[#0D624F] border border-white/40 text-white text-xs sm:text-sm font-bold shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-white" />
                    <span>Write CBT Exam</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      pastQuestionsSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/60 text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-white" />
                    <span>View Past Questions</span>
                  </button>
                </div>
              </div>

              {/* TOP RIGHT CORNER ROUNDED PHOTO INSET — SMALL, SECONDARY TO DASHBOARD, SPEAKER + AUDIENCE CLEAR */}
              <div className="self-end md:self-auto md:absolute md:right-4 md:-top-3 shrink-0 z-10">
                <div className="w-44 sm:w-52 h-28 sm:h-32 rounded-xl overflow-hidden border-2 border-white shadow-xl bg-[#0F2744]">
                  {!insetImgFailed ? (
                    <img
                      src={briefingInsetImg}
                      alt="Speaker addressing university aspirants audience on the right"
                      referrerPolicy="no-referrer"
                      onError={() => setInsetImgFailed(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-2 text-center text-[11px] font-bold text-white">
                      Post-UTME Orientation
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 TRUST / METRIC STRIPS DIRECTLY BELOW HERO (MATCHING BLUEPRINT) */}
        <section
          aria-label="Portal Highlights"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div className="rounded-xl bg-[#F5F8FB] border border-slate-300/80 px-3.5 py-3 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-200/80 text-[#1E3A5F] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1E3A5F] leading-tight">
                {POST_UTME_SCHOOLS.length} Institutions
              </p>
              <p className="text-[11px] font-medium text-slate-600 truncate">
                Federal, State &amp; Poly
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F5F8FB] border border-slate-300/80 px-3.5 py-3 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-200/80 text-[#2E4A86] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1E3A5F] leading-tight">
                10,000+ Questions
              </p>
              <p className="text-[11px] font-medium text-slate-600 truncate">
                Updated 2020–2025 Syllabus
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F5F8FB] border border-slate-300/80 px-3.5 py-3 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#1D6B43] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1E3A5F] leading-tight">Instant Result</p>
              <p className="text-[11px] font-medium text-slate-600 truncate">
                Get result immediately after exam
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openSupportHelpForm({ hub: 'Education Hub', subject: 'Other' })}
            className="rounded-xl bg-[#F5F8FB] hover:bg-white border border-slate-300/80 px-3.5 py-3 shadow-xs flex items-center gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#2E4F9E] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#1E3A5F] leading-tight">24/7 Support</p>
              <p className="text-[11px] font-medium text-slate-600 truncate">
                Help desk available
              </p>
            </div>
          </button>
        </section>

        {/* PHASE 1 & 2 SCHOOL-SPECIFIC PORTALS: UNILAG, UI, UNIBEN, OAU */}
        <SchoolSpecificPostUtmeSection
          schools={SCHOOL_SPECIFIC_SCHOOLS}
          pinRefreshTick={schoolPinRefreshTick}
          joiningNexusId={joiningNexusId}
          onLaunchCbt={({
            school,
            faculty,
            mode,
            questionCount,
            durationMinutes,
            questions,
            jambScoreInput: schoolJambInput,
          }) => {
            const customCourse: PostUtmeCourse = {
              id: faculty.id,
              name: `${faculty.facultyCategory} (${faculty.sampleCourses[0]?.name || 'General'})`,
              faculty: faculty.facultyCategory,
              jambCutOff: faculty.sampleCourses[0]?.jambCutOff || school.generalJambCutOff,
              departmentalAggregateNote:
                faculty.sampleCourses[0]?.meritAggregateNote || school.screeningFormatShort,
              cbtSubjects: faculty.postUtmeTestSubjects,
              recommendedBankIds: ['english', 'aptitude'],
            };
            openSimulator({
              view: 'exam',
              customSchool: school.baseSchoolRecord,
              customCourse,
              cbtModeLabel:
                mode === 'full-mock'
                  ? `${school.shortName} Full Mock (50Q · 40m)`
                  : `${school.shortName} Quick Practice (20Q · 15m)`,
              durationMinutesOverride: durationMinutes,
              questionCountOverride: questionCount,
              customQuestionPool: questions,
              schoolScopedPinId: school.id,
              schoolScope: {
                id: school.id,
                shortName: school.shortName,
                fullName: school.fullName,
              },
              jambScoreInput: schoolJambInput,
            });
          }}
          onOpenBuySchoolPin={(scope) => handleOpenBuyPin(undefined, scope)}
          onOpenActivateSchoolPin={(scope) => {
            setEnterPinSchoolScope(scope);
            setShowEnterPinModal(true);
          }}
          onOpenNexusSchoolRoom={(school, discussText) => {
            void handleOpenNexusAction('connect', school.baseSchoolRecord, discussText);
          }}
        />

        {/* STEP 2: SELECT SCHOOL CATEGORY — 3 SIDE-BY-SIDE CARDS MATCHING BLUEPRINT */}
        <section ref={schoolsSectionRef} className="space-y-3 pt-1">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E3A5F] leading-tight">
                Select School Category
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                Choose your preferred institution category to begin. Schools are listed under each
                group for selection.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={schoolSearch}
                onChange={(e) => setSchoolSearch(e.target.value)}
                placeholder="Search UNILAG, LASU, YABATECH..."
                className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#1E293B] shadow-xs"
              />
              {schoolSearch && (
                <button
                  type="button"
                  onClick={() => setSchoolSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear school search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
            {categoryCards.map((card) => {
              const isExpanded = isSearching || expandedGroups[card.group];
              const visibleSchools = isExpanded ? card.schools : card.schools.slice(0, 3);

              return (
                <div
                  key={card.group}
                  className="rounded-xl border border-slate-300 bg-[#F7F9FB] overflow-hidden shadow-sm flex flex-col"
                >
                  <div className={`${card.headerBg} px-4 py-2.5 flex items-center gap-2`}>
                    {card.icon}
                    <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                      {card.title}
                    </h3>
                  </div>

                  <div
                    className={`divide-y divide-slate-200 px-3 py-1 ${
                      isExpanded ? 'max-h-[340px] overflow-y-auto' : ''
                    }`}
                  >
                    {visibleSchools.length === 0 ? (
                      <div className="py-4 text-center text-xs font-semibold text-slate-500">
                        No matching institution in this group.
                      </div>
                    ) : (
                      visibleSchools.map((school) => {
                        const isSelected = school.id === selectedSchool.id;
                        return (
                          <div
                            key={school.id}
                            className="py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex items-start gap-2">
                              <span
                                className={`mt-1 w-3.5 h-3.5 rounded-xs border shrink-0 flex items-center justify-center text-[9px] font-black ${
                                  isSelected
                                    ? 'bg-[#1D6B43] border-[#1D6B43] text-white'
                                    : 'border-slate-400 bg-white text-transparent'
                                }`}
                              >
                                ✓
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-[#1E293B] truncate">
                                  {school.fullName} ({school.shortName})
                                </p>
                                <p className="text-[11px] font-medium text-slate-500">
                                  {school.state} • Cut-Off {school.generalJambCutOff}+ •{' '}
                                  {school.screeningType}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSelectSchoolCard(school)}
                              className={`px-3 py-1 rounded-md border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1D6B43] border-[#1D6B43] text-white'
                                  : 'bg-white hover:bg-slate-100 border-slate-300 text-[#1E3A5F]'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {!isSearching && card.schools.length > 3 && (
                    <div className="px-4 py-2.5 border-t border-slate-200 bg-white/60">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGroups((prev) => ({
                            ...prev,
                            [card.group]: !prev[card.group],
                          }))
                        }
                        className="text-xs font-extrabold text-[#1E3A5F] hover:text-[#1D6B43] cursor-pointer"
                      >
                        {expandedGroups[card.group]
                          ? `Show top 3 ${card.title} ↑`
                          : `${card.totalLabel} →`}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* STEP 6: QUICK ACTIONS (4 COLORED TILES MATCHING BLUEPRINT + PAST QUESTIONS LINK) */}
        <section aria-label="Post-UTME Quick Actions" className="space-y-2.5 pt-1">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#1E3A5F] text-center">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() =>
                schoolsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="rounded-xl bg-[#246A41] hover:bg-[#1C5534] text-white px-4 py-3.5 shadow-sm flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <Building2 className="w-6 h-6 text-emerald-100 shrink-0" />
              <div>
                <p className="text-sm font-extrabold leading-tight">School Selection</p>
                <p className="text-[11px] font-medium text-emerald-100">
                  Choose your school to continue
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenBuyPin()}
              className="rounded-xl bg-[#B8962E] hover:bg-[#9E8025] text-white px-4 py-3.5 shadow-sm flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-6 h-6 text-amber-100 shrink-0" />
              <div>
                <p className="text-sm font-extrabold leading-tight">{buySubSectorPinLabel}</p>
                <p className="text-[11px] font-medium text-amber-50">
                  Purchase CBT exam PIN securely
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => openSimulator({ view: 'exam' })}
              className="rounded-xl bg-[#2E4F9E] hover:bg-[#243E7D] text-white px-4 py-3.5 shadow-sm flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <Target className="w-6 h-6 text-sky-100 shrink-0" />
              <div>
                <p className="text-sm font-extrabold leading-tight">Write CBT Exam</p>
                <p className="text-[11px] font-medium text-sky-100">
                  Login with PIN to start exam
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => openSimulator({ view: 'results' })}
              className="rounded-xl bg-[#1D6A7E] hover:bg-[#165464] text-white px-4 py-3.5 shadow-sm flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <TrendingUp className="w-6 h-6 text-cyan-100 shrink-0" />
              <div>
                <p className="text-sm font-extrabold leading-tight">Instant Result</p>
                <p className="text-[11px] font-medium text-cyan-50">
                  Check &amp; download result
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* BLUEPRINT HOW IT WORKS STRIP */}
        <section
          ref={howItWorksRef}
          className="rounded-xl bg-[#E1E8F0] border border-slate-300/90 px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center shadow-xs"
        >
          <div className="md:col-span-2 text-sm font-extrabold text-[#1E3A5F]">How It Works:</div>
          <div className="md:col-span-10 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <p className="font-extrabold text-[#1E3A5F]">1. Select School</p>
              <p className="text-[11px] font-medium text-slate-600">
                Pick from Federal, State or Polytechnic list
              </p>
            </div>
            <div>
              <p className="font-extrabold text-[#1E3A5F]">2. Buy PIN</p>
              <p className="text-[11px] font-medium text-slate-600">
                Pay securely via card, transfer or bank
              </p>
            </div>
            <div>
              <p className="font-extrabold text-[#1E3A5F]">3. Write CBT Exam</p>
              <p className="text-[11px] font-medium text-slate-600">
                Take the timed CBT exam online or offline
              </p>
            </div>
            <div>
              <p className="font-extrabold text-[#1E3A5F]">4. Get Result</p>
              <p className="text-[11px] font-medium text-slate-600">
                View instant score and performance report
              </p>
            </div>
          </div>
        </section>

        {notice && (
          <div className="w-full px-4 py-3 rounded-xl bg-amber-50 border border-amber-300 text-[#78350F] text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shadow-sm">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="p-1 rounded-lg hover:bg-amber-100 text-amber-800 cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* OFFLINE SYNC STATUS + FREE TRIAL & PIN ACTIVATION BAR */}
        <EfadoPostUtmeOfflineStatusBar
          isOnline={isOnline}
          vaultStatus={vaultStatus}
          onSyncNow={handleSyncVaultNow}
          isSyncing={isSyncingVault}
        />

        <section className="w-full space-y-2.5">
          {pinEval.isActive ? (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-4 py-3.5 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-emerald-950">
                    Welcome {pinEval.activation?.name}. Your Post-UTME PIN is active until{' '}
                    {pinEval.formattedExpiry}. Admission Made Easy!
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800 mt-0.5">
                    {pinEval.activation?.type === 'CENTRE' ? 'CENTRE PIN' : 'SINGLE PIN'} • All{' '}
                    {POST_UTME_SCHOOLS.length} Schools Unlocked ({pinEval.timeRemainingLabel} left)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenBuyPin()}
                    className="px-3.5 py-2 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>{buySubSectorPinLabel.toUpperCase()}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEnterPinSchoolScope(null);
                      setShowEnterPinModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#1D6B43] hover:bg-[#165334] text-white text-xs font-black cursor-pointer"
                  >
                    Change / Renew PIN
                  </button>
                </div>
              </div>
              {pinEval.isExpiringSoon && (
                <div className="rounded-xl bg-amber-100 border border-amber-400 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-amber-950 text-xs font-black">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    Your Post-UTME PIN expires in {pinEval.timeRemainingLabel}. Renew before exam day.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenBuyPin()}
                    className="px-3 py-1 rounded-lg bg-amber-700 text-white text-[11px] font-black cursor-pointer"
                  >
                    RENEW NOW
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-300 px-4 py-3.5 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-black text-[#1E3A5F]">
                    {pinEval.isExpired
                      ? 'Your Post-UTME PIN has expired. Buy or enter a new PIN.'
                      : freeTestsRemaining > 0
                      ? 'FREE TRIAL READY: You have 1 FREE Post-UTME CBT test before PIN is required.'
                      : '1 Free Trial Completed — Buy or Enter a Post-UTME PIN to unlock full practice.'}
                  </p>
                  <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                    Single PIN from ₦500 • UTME + Post-UTME Bundle ₦1,500 • Centre PIN from ₦5,000
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-[#1D6B43] text-xs font-black">
                  {freeTestsRemaining} / 1 Free Test Left
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenBuyPin()}
                  className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#FACC15] hover:brightness-95 text-[#022C22] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{buySubSectorPinLabel.toUpperCase()}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEnterPinSchoolScope(null);
                    setShowEnterPinModal(true);
                  }}
                  className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-[#1D6B43] hover:bg-[#165334] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-[#FDE047]" />
                  <span>ENTER POST-UTME PIN</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBuyPinModalSchoolScope(null);
                    setShowBuyPinModal(true);
                  }}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#1E3A5F] text-xs font-black cursor-pointer"
                >
                  PIN PLANS
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenMyPins}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#1E3A5F] hover:bg-slate-50 text-xs font-extrabold shadow-xs cursor-pointer"
            >
              <ListChecks className="w-3.5 h-3.5 text-[#1D6B43]" />
              <span>MY POST-UTME PINS</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCentreDashboardModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 text-xs font-extrabold shadow-xs cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Tutorial Centre Dashboard</span>
            </button>
          </div>
        </section>

        {/* STEP 3: SELECTED SCHOOL WORKSPACE (SELECT COURSE > BUY PIN > CBT > INSTANT RESULT) */}
        <section
          ref={workspaceSectionRef}
          className="bg-white border border-slate-300 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5"
        >
          {/* Flow Strip */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black text-[#1E3A5F]">
            <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-[#1D6B43]">
              1. {selectedSchool.shortName}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-md bg-slate-100">2. Select Course</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-900">
              3. Buy PIN / 1 Free Test
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-md bg-blue-100 text-[#2E4F9E]">4. Timed CBT</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-md bg-cyan-100 text-[#1D6A7E]">
              5. Instant Result
            </span>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#1D6B43]" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E3A5F]">
                  {selectedSchool.fullName} ({selectedSchool.shortName})
                </h2>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                {selectedSchool.yearlyPolicyNote}
              </p>
              <p className="text-xs font-bold text-[#1D6B43]">
                Screening Format: {selectedSchool.screeningType} • General UTME Cut-Off:{' '}
                {selectedSchool.generalJambCutOff} • Duration: {selectedSchool.examDurationMinutes}{' '}
                Minutes
              </p>
            </div>

            {/* VISIBLE ON EVERY POST-UTME SCHOOL VIEW (STEP 5) */}
            <button
              type="button"
              onClick={() => void handleOpenNexusAction('connect', selectedSchool)}
              disabled={joiningNexusId !== null}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#154C9C] to-[#118C6E] hover:brightness-95 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <MessageSquare className="w-4 h-4 text-[#FDE68A]" />
              <span>Get Admission Alert Inside EFADO Nexus Connect</span>
            </button>
          </div>

          {/* Step 2: Select Course / Department */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#1E3A5F]">
              Select Course / Department in {selectedSchool.shortName}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {selectedSchool.courses.map((course) => {
                const active = course.id === selectedCourse.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => setSelectedCourseId(course.id)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#1D6B43] bg-emerald-50/80 ring-2 ring-[#1D6B43]/15'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-black text-[#1E293B] leading-snug">{course.name}</p>
                    <p className="text-[11px] font-bold text-[#1D6B43] mt-1">
                      UTME Cut-Off: {course.jambCutOff} • {course.faculty}
                    </p>
                    <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                      CBT: {course.cbtSubjects.join(', ')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 4: CUT-OFF MARK + UTME SCORE CALCULATOR */}
          <div className="rounded-xl border border-slate-200 bg-[#F4F7FA] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#2E4F9E]" />
                <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                  Cut-Off Mark &amp; UTME Score Calculator ({selectedSchool.shortName})
                </h3>
              </div>
              <span className="text-xs font-extrabold text-[#1D6B43]">
                Course Cut-Off: {selectedCourse.jambCutOff} / 400
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-4">
                <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1">
                  Enter Your UTME Score (0–400)
                </label>
                <input
                  type="number"
                  min={0}
                  max={400}
                  value={jambScoreText}
                  onChange={(e) => setJambScoreText(e.target.value)}
                  placeholder="e.g. 245"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base font-black text-[#1E293B] tabular-nums"
                />
              </div>

              <div
                className={`sm:col-span-8 rounded-xl border p-3.5 space-y-1 ${
                  eligibilityEvaluation.tone === 'eligible'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : eligibilityEvaluation.tone === 'borderline'
                    ? 'bg-[#FFFBEB] border-amber-400 text-amber-950'
                    : eligibilityEvaluation.tone === 'below'
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <p className="text-xs sm:text-sm font-black">{eligibilityEvaluation.headline}</p>
                <p className="text-xs font-semibold opacity-90">{eligibilityEvaluation.detail}</p>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS FOR THIS SCHOOL */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => openSimulator({ view: 'exam' })}
              className="py-3 px-4 rounded-xl bg-[#1D6B43] hover:bg-[#165334] text-white text-sm font-black flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Clock className="w-4 h-4 text-[#FDE68A]" />
              <span>Write Timed CBT ({selectedSchool.examDurationMinutes}m)</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenBuyPin()}
              className="py-3 px-4 rounded-xl bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-sm font-black flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{buySubSectorPinLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => openSimulator({ view: 'results' })}
              className="py-3 px-4 rounded-xl bg-[#1D6A7E] hover:bg-[#165464] text-white text-sm font-black flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Instant Result History</span>
            </button>
          </div>

          {/* STEP 4: PAST QUESTIONS + ANSWERS (2020 - 2025) */}
          <div ref={pastQuestionsSectionRef} className="pt-3 border-t border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                  {selectedSchool.shortName} Past Questions + Answers (2020–2025)
                </h3>
                <p className="text-xs font-medium text-slate-600">
                  Showing verified {selectedCourse.name} past questions &amp; solutions.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PAST_YEARS.map((yr) => (
                  <button
                    key={String(yr)}
                    type="button"
                    onClick={() => setPastYearFilter(yr)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      pastYearFilter === yr
                        ? 'bg-[#2E4F9E] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {yr === 'ALL' ? '2020–2025' : yr}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {schoolPastQuestions.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600">
                  No past questions matched this year filter. Switch to &ldquo;2020–2025&rdquo; to
                  view all items.
                </div>
              ) : (
                schoolPastQuestions.map((pq, idx) => {
                  const revealed = Boolean(revealedAnswers[pq.id]);
                  return (
                    <div
                      key={pq.id}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-black text-[#2E4F9E]">
                          Q{idx + 1} • {pq.year} • {pq.subject}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedAnswers((prev) => ({ ...prev, [pq.id]: !prev[pq.id] }))
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[#1E3A5F] text-[11px] font-bold cursor-pointer"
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

                      <p className="text-xs sm:text-sm font-bold text-[#1E293B]">{pq.question}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {pq.options.map((opt, optIdx) => {
                          const isAns = optIdx === pq.correctAnswer;
                          return (
                            <div
                              key={optIdx}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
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
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-950">
                          <span className="font-black">Answer &amp; Explanation: </span>
                          {pq.explanation}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* STEP 4: UTME + POST-UTME BUNDLE (CHEAPER THAN BUYING ALONE) */}
        <section className="rounded-2xl border-2 border-[#B8962E]/70 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#78350F] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#B8962E]" />
                <span>UTME + Post-UTME Bundle (Cheaper Than Buying Alone)</span>
              </h2>
              <p className="text-xs font-semibold text-amber-900 mt-0.5">
                Save 25% instantly on POST UTME Screening CBT &amp; all 36 school banks on one
                EFADO POST UTME PIN.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bundlePackages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl bg-white border border-amber-300 p-4 flex flex-col justify-between gap-3 shadow-xs"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#1D6B43] tabular-nums">
                        ₦{pkg.priceNgn.toLocaleString()}
                      </span>
                      {pkg.originalPriceNgn && (
                        <span className="text-xs font-bold line-through text-slate-400">
                          ₦{pkg.originalPriceNgn.toLocaleString()}
                        </span>
                      )}
                    </div>
                    {pkg.savingsBadge && (
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-[#1D6B43] text-[11px] font-black">
                        {pkg.savingsBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-black text-[#1E293B] mt-1">{pkg.label}</p>
                  <p className="text-xs font-medium text-slate-600 mt-0.5">
                    Includes all UTME screening subjects + {POST_UTME_SCHOOLS.length} Post-UTME schools +
                    2020–2025 Past Questions
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenBuyPin(pkg.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#162C5B] hover:bg-[#0F1E40] text-[#FDE68A] text-xs font-black cursor-pointer"
                >
                  Buy Bundle PIN Now
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* STEP 4: 3 STUDENT SUCCESS STORIES */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1E3A5F]">
              Student Success Stories
            </h2>
            <span className="text-xs font-bold text-[#1D6B43]">Verified EFADO Aspirants</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {POST_UTME_SUCCESS_STORIES.map((story) => (
              <div
                key={story.id}
                className="rounded-xl bg-white border border-slate-300 p-4 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Quote className="w-5 h-5 text-[#1D6B43]" />
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-[#1D6B43] text-[11px] font-black">
                      {story.scoreText}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-slate-100 pt-2">
                  <p className="text-xs font-black text-[#1E3A5F]">{story.studentName}</p>
                  <p className="text-[11px] font-bold text-slate-500">
                    {story.school} • {story.course} ({story.year})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* STEP 5: EFADO NEXUS INTEGRATION (5 INTEGRATIONS + ADMISSION ALERT AUTO-JOIN) */}
        <section className="rounded-2xl bg-gradient-to-r from-[#162C5B] via-[#154C9C] to-[#118C6E] text-white p-5 sm:p-6 shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-[#FDE68A] flex items-center gap-2">
                <Globe className="w-5 h-5" />
                <span>EFADO Nexus Community &amp; Admission Alerts</span>
              </h2>
              <p className="text-xs sm:text-sm font-medium text-sky-100 mt-0.5">
                Stay inside e-fado.com for school group chats, official cut-off dates, past gist,
                and admission celebrations.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleOpenNexusAction('connect', selectedSchool)}
              disabled={joiningNexusId !== null}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#022C22] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer disabled:opacity-60"
            >
              <MessageSquare className="w-4 h-4" />
              <span>
                {joiningNexusId?.startsWith('connect:')
                  ? `Joining ${selectedSchool.nexusGroupName}...`
                  : 'Get Admission Alert Inside EFADO Nexus Connect'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {[
              {
                id: 'connect' as NexusSubPageId,
                title: 'EFADO Connect',
                desc: `Direct chat, group chat & voice notes for ${selectedSchool.shortName} aspirants`,
                icon: <MessageSquare className="w-5 h-5 text-[#FDE68A]" />,
              },
              {
                id: 'gist-world' as NexusSubPageId,
                title: 'EFADO Gist World',
                desc: 'Aspirants post, comment & share Post-UTME news',
                icon: <Globe className="w-5 h-5 text-[#FDE68A]" />,
              },
              {
                id: 'assembly' as NexusSubPageId,
                title: 'EFADO Assembly',
                desc: 'Official announcements, cut-off marks & form dates',
                icon: <Megaphone className="w-5 h-5 text-[#FDE68A]" />,
              },
              {
                id: 'vibes' as NexusSubPageId,
                title: 'EFADO Vibes',
                desc: 'Short exam tips videos & aspirant success stories',
                icon: <Video className="w-5 h-5 text-[#FDE68A]" />,
              },
              {
                id: 'moments' as NexusSubPageId,
                title: 'EFADO Moments',
                desc: 'Photos & Post-UTME admission result celebrations',
                icon: <Camera className="w-5 h-5 text-[#FDE68A]" />,
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void handleOpenNexusAction(item.id, selectedSchool)}
                className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 p-3.5 text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  {item.icon}
                  <ChevronRight className="w-4 h-4 text-sky-100" />
                </div>
                <div>
                  <p className="text-sm font-black text-white">{item.title}</p>
                  <p className="text-[11px] font-medium text-sky-100 mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* BLUEPRINT NAVY FOOTER BAR */}
        <footer className="rounded-xl bg-[#162C5B] text-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span>© {new Date().getFullYear()} e-fado.com All rights reserved.</span>
            <span className="text-slate-400">|</span>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-slate-400">|</span>
            <button
              type="button"
              onClick={() => setInfoModal('terms')}
              className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
            >
              Terms of Service
            </button>
            <span className="text-slate-400">|</span>
            <button
              type="button"
              onClick={() => setInfoModal('faq')}
              className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
            >
              FAQ
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-slate-300">
            <button
              type="button"
              onClick={() => openSupportHelpForm({ hub: 'Education Hub', subject: 'Other' })}
              className="hover:text-white cursor-pointer"
            >
              Support: {SUPPORT_EMAILS.EDUCATION}
            </button>
            <span className="text-slate-400">|</span>
            <span className="font-semibold text-white">Powered by e-fado CBT</span>
          </div>
        </footer>
      </main>

      {/* Fixed Bottom Quick-Access Bar (Mobile & Desktop) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-300 px-3 py-2.5 shadow-lg">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => openSimulator({ view: 'exam' })}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#1D6B43] hover:bg-[#165334] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Write CBT</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenBuyPin()}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#FDE047] hover:bg-[#FACC15] text-[#022C22] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>{activeSubSector === 'POSTUTME_POLY' ? 'Buy Poly PIN' : 'Buy Uni PIN'}</span>
          </button>

          <button
            type="button"
            onClick={() => openSimulator({ view: 'results' })}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#162C5B] hover:bg-[#0F1E40] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Instant Result</span>
          </button>
        </div>
      </nav>
      </>
      )}

      {/* Privacy / Terms / FAQ Modal */}
      {infoModal && (
        <div className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="max-w-lg w-full rounded-2xl bg-white border border-slate-300 shadow-2xl p-6 space-y-4 text-[#1E293B]">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <h3 className="text-lg font-extrabold text-[#1E3A5F]">
                {infoModal === 'privacy'
                  ? 'Privacy Policy — e-fado Post-UTME'
                  : infoModal === 'terms'
                  ? 'Terms of Service — e-fado Post-UTME'
                  : 'Frequently Asked Questions (Post-UTME)'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {infoModal === 'faq' ? (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700">
                <div>
                  <p className="font-extrabold text-[#1E3A5F]">
                    Do I get a free trial before paying?
                  </p>
                  <p>
                    Yes! Every student gets 1 FREE Post-UTME CBT exam test with instant score and
                    corrections before buying or activating a PIN.
                  </p>
                </div>
                <div>
                  <p className="font-extrabold text-[#1E3A5F]">
                    Does 1 PIN unlock all 36 institutions?
                  </p>
                  <p>
                    Yes. One activated Post-UTME PIN unlocks timed CBT practice and 2020–2025 past
                    questions across all 15 Federal Universities, 13 State Universities, and 8
                    Polytechnics.
                  </p>
                </div>
                <div>
                  <p className="font-extrabold text-[#1E3A5F]">
                    How do admission alerts work on EFADO Nexus?
                  </p>
                  <p>
                    Clicking &ldquo;Get Admission Alert Inside EFADO Nexus Connect&rdquo; opens
                    EFADO Nexus Hub and automatically joins your selected school&apos;s 2026
                    Post-UTME room.
                  </p>
                </div>
              </div>
            ) : infoModal === 'privacy' ? (
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                e-fado.com stores your Post-UTME PIN activation, offline question cache, and CBT
                practice history securely for your account and device binding. Payment card details
                are processed directly by Paystack and never stored by e-fado.com.
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Each Single Post-UTME PIN is bound to one student device for its active validity
                window. Tutorial Centre PINs allow multi-seat batch use according to the purchased
                slot tier.
              </p>
            )}

            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#162C5B] hover:bg-[#0F1E40] text-white text-sm font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {activeSimulator && (
          <motion.div
            key={activeSimulator.sessionKey || 'sim'}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 80 }}
            className="fixed inset-0 z-[70] bg-[#ECFDF5]"
          >
            <PostUtmeExamSimulator
              user={user}
              selectedSchool={activeSimulator.customSchool || selectedSchool}
              selectedCourse={activeSimulator.customCourse || selectedCourse}
              jambScoreInput={activeSimulator.jambScoreInput ?? parsedJambScore ?? undefined}
              initialView={activeSimulator.view}
              cbtModeLabel={activeSimulator.cbtModeLabel}
              durationMinutesOverride={activeSimulator.durationMinutesOverride}
              questionCountOverride={activeSimulator.questionCountOverride}
              customQuestionPool={activeSimulator.customQuestionPool}
              schoolScopedPinId={activeSimulator.schoolScopedPinId}
              onClose={() => {
                setActiveSimulator(null);
                refreshPinState();
              }}
              onOpenBuyPinPage={(pkgId) => {
                const scope = activeSimulator.schoolScope ?? null;
                setActiveSimulator(null);
                handleOpenBuyPin(pkgId, scope);
              }}
              onOpenMyPinsPage={() => {
                setActiveSimulator(null);
                handleOpenMyPins();
              }}
              onOpenNexusGroup={(school) => {
                setActiveSimulator(null);
                void handleOpenNexusAction('connect', school);
              }}
              onDiscussQuestion={(q, sch, courseName) => {
                const opts = q.options
                  .map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`)
                  .join(' | ');
                const prompt = `[${sch.shortName} ${courseName} · ${q.subject} (${q.year})] ${q.question}\nOptions: ${opts}\nLet's discuss this Post-UTME question!`;
                setActiveSimulator(null);
                void handleOpenNexusAction('connect', sch, prompt);
              }}
              onPinActivated={refreshPinState}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <PostUtmeEnterPinModal
        isOpen={showEnterPinModal}
        onClose={() => {
          setShowEnterPinModal(false);
          setEnterPinSchoolScope(null);
        }}
        onActivated={() => refreshPinState()}
        onOpenBuyPin={() => {
          setBuyPinModalSchoolScope(enterPinSchoolScope);
          setShowBuyPinModal(true);
        }}
        defaultName={user?.displayName || ''}
        schoolScope={enterPinSchoolScope}
        subSector={activeSubSector}
      />

      <PostUtmeBuyNewPinModal
        isOpen={showBuyPinModal}
        onClose={() => {
          setShowBuyPinModal(false);
          setBuyPinModalSchoolScope(null);
        }}
        onOpenEnterPin={() => {
          setEnterPinSchoolScope(buyPinModalSchoolScope);
          setShowEnterPinModal(true);
        }}
        onOpenPaystackBuyPin={() => handleOpenBuyPin(undefined, buyPinModalSchoolScope)}
        subSector={activeSubSector}
      />

      <PostUtmeCentreOwnerDashboardModal
        isOpen={showCentreDashboardModal}
        onClose={() => setShowCentreDashboardModal(false)}
        subSector={activeSubSector}
      />
    </div>
  );
};
