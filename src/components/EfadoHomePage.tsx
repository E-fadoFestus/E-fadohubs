import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  ShoppingBag,
  MessageSquare,
  HardHat,
  Users,
  HandCoins,
  ArrowRight,
  ShieldCheck,
  Globe,
  Gamepad2,
  GraduationCap,
  Video,
  Megaphone,
  Search,
  Package,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Coins,
  Compass,
  Wallet,
  Check,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Building2,
  CreditCard,
  WifiOff,
  Radio,
  KeyRound,
  Bookmark,
  HelpCircle,
  Plus,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { db, collection, query, onSnapshot } from '../firebase';
import { EfadoLogo } from './EfadoLogo';
import { UniversalSearch } from './UniversalSearch';
import { EfadoIntelligenceFeed } from './EfadoIntelligenceFeed';
import { AdListing, UserProfile } from '../types';
import { OFFICE_ADDRESSES, PHONE_NUMBERS, SUPPORT_EMAILS } from '../constants/businessProfile';
import { AmlPolicyModal } from './AmlPolicyModal';
import { AdSenseBanner } from './AdSenseBanner';
import { AdvertCard } from './AdvertCard';
import { Capacitor } from '@capacitor/core';
import { HubPwaInstallButton } from './HubPwaInstallButton';
import { INSTALLABLE_MINI_HUBS } from '../utils/hubPwaInstall';
import { openSupportHelpForm } from '../utils/helpSupport';

import heroEcosystemImg from '../assets/images/home_hero_ecosystem_1796495229351.jpg';
import bentoEducationImg from '../assets/images/home_bento_education_1796495229261.jpg';
import bentoCommerceImg from '../assets/images/shops_business_group_1795528310576.jpg';
import bentoCommunityImg from '../assets/images/home_bento_community_1796495230472.jpg';

interface EfadoHomePageProps {
  user: UserProfile;
  onNavigate: (hub: any, subview?: string, extraProps?: any) => void;
  onOpenMining: () => void;
  onOpenIntention?: (initialText?: string, contextHint?: 'general' | 'education' | 'nexus') => void;
}

type HubCategoryFilter =
  | 'ALL'
  | 'Money & Bills'
  | 'Shopping & Trade'
  | 'Learning & Community'
  | 'Business & Partners';

interface HomeHubItem {
  id: string;
  subview?: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  cardGradient: string;
  iconBg: string;
  category: Exclude<HubCategoryFilter, 'ALL'>;
  tag: string;
}

const HUB_CATEGORY_FILTERS: HubCategoryFilter[] = [
  'ALL',
  'Money & Bills',
  'Shopping & Trade',
  'Learning & Community',
  'Business & Partners',
];

const HUBS_DATA: HomeHubItem[] = [
  {
    id: 'EDUCATION',
    title: 'Education & Job CBT Hub',
    description:
      'Practice JAMB, WAEC, NECO, 16 Post-UTME portals, and real Job Aptitude CBTs for Banking, Oil & Gas, and Civil Service.',
    icon: GraduationCap,
    cardGradient: 'from-[#0369A1] via-[#1D4ED8] to-[#1E3A8A]',
    iconBg: 'bg-white/20',
    category: 'Learning & Community',
    tag: 'Exams & Careers',
  },
  {
    id: 'MARKET',
    title: 'Market Hubs',
    description:
      'Buy and sell verified new or fairly used electronics, phones, fashion, and home essentials with buyer protection.',
    icon: ShoppingBag,
    cardGradient: 'from-[#047857] via-[#059669] to-[#0D9488]',
    iconBg: 'bg-white/20',
    category: 'Shopping & Trade',
    tag: 'Marketplace',
  },
  {
    id: 'GAMES',
    title: 'Game Arena',
    description:
      'Play 6 fast, transparent interactive games from your Deposit Pocket with instant payouts to your Winning Wallet.',
    icon: Gamepad2,
    cardGradient: 'from-[#EA580C] via-[#DC2626] to-[#BE123C]',
    iconBg: 'bg-white/20',
    category: 'Learning & Community',
    tag: 'Interactive Play',
  },
  {
    id: 'DIGITAL_SERVICES_HUB',
    subview: 'vending',
    title: 'Airtime & Data Bundles',
    description:
      'Recharge airtime and mobile data bundles across major networks directly from your central EFADO wallet.',
    icon: Zap,
    cardGradient: 'from-[#D97706] via-[#EA580C] to-[#B45309]',
    iconBg: 'bg-white/20',
    category: 'Money & Bills',
    tag: 'Utility Bills',
  },
  {
    id: 'GIST',
    title: 'EFADO Nexus & Reels',
    description:
      'Discuss exam and job CBT questions in real study rooms, watch short product reels, and chat directly with sellers.',
    icon: MessageSquare,
    cardGradient: 'from-[#4F46E5] via-[#6D28D9] to-[#4C1D95]',
    iconBg: 'bg-white/20',
    category: 'Learning & Community',
    tag: 'Community & Chat',
  },
  {
    id: 'DIGITAL_SERVICES_HUB',
    subview: 'crypto',
    title: 'Crypto OTC & Exchange',
    description:
      'Convert currencies and exchange supported digital assets with clear live rates and straightforward settlement.',
    icon: Coins,
    cardGradient: 'from-[#0F766E] via-[#0E7490] to-[#155E75]',
    iconBg: 'bg-white/20',
    category: 'Money & Bills',
    tag: 'Digital Exchange',
  },
  {
    id: 'ADVERTISING',
    title: 'Advertising & Sales',
    description:
      'Promote properties, hotels, farm produce, vehicles, and services to thousands of active buyers across Nigeria.',
    icon: Megaphone,
    cardGradient: 'from-[#E11D48] via-[#DB2777] to-[#9D174D]',
    iconBg: 'bg-white/20',
    category: 'Business & Partners',
    tag: 'Promotions',
  },
  {
    id: 'COMMUNITY_HUBS',
    title: 'Community Savings',
    description:
      'Join structured UnityHub group savings cycles with clear payout schedules, transparent records, and accountability.',
    icon: Users,
    cardGradient: 'from-[#7C3AED] via-[#9333EA] to-[#6B21A8]',
    iconBg: 'bg-white/20',
    category: 'Money & Bills',
    tag: 'Group Savings',
  },
  {
    id: 'HEPIHANDS_LOAN',
    title: 'HEPIHANDS Loan',
    description:
      'Apply for transparent member loans with clear terms, predictable schedules, and direct wallet disbursement.',
    icon: HandCoins,
    cardGradient: 'from-[#15803D] via-[#166534] to-[#064E3B]',
    iconBg: 'bg-white/20',
    category: 'Money & Bills',
    tag: 'Member Credit',
  },
  {
    id: 'DOMAIN_HUB',
    subview: 'sourcing',
    title: 'China Sourcing Hub',
    description:
      'Connect with vetted factory suppliers, request wholesale quotes, and coordinate direct international shipping.',
    icon: Package,
    cardGradient: 'from-[#BE123C] via-[#9F1239] to-[#881337]',
    iconBg: 'bg-white/20',
    category: 'Shopping & Trade',
    tag: 'Global Wholesale',
  },
  {
    id: 'SERVICE_CORPS',
    title: 'Service Corps',
    description:
      'Hire vetted artisans, technicians, engineers, builders, and professional tradespeople for residential or business projects.',
    icon: HardHat,
    cardGradient: 'from-[#334155] via-[#1E293B] to-[#0F172A]',
    iconBg: 'bg-white/20',
    category: 'Business & Partners',
    tag: 'Trusted Pros',
  },
  {
    id: 'DOMAIN_HUB',
    title: 'Domains & Business Mail',
    description:
      'Search and register custom domain names and set up branded company email addresses in minutes.',
    icon: Globe,
    cardGradient: 'from-[#0284C7] via-[#0891B2] to-[#0E7490]',
    iconBg: 'bg-white/20',
    category: 'Business & Partners',
    tag: 'Web & Mail',
  },
  {
    id: 'PARTNER_HUB',
    title: 'Partner & Affiliate Hub',
    description:
      'Invite friends, tutors, and businesses to EFADO and earn ongoing commissions across ecosystem transactions.',
    icon: UserPlus,
    cardGradient: 'from-[#B45309] via-[#92400E] to-[#78350F]',
    iconBg: 'bg-white/20',
    category: 'Business & Partners',
    tag: 'Referral Rewards',
  },
  {
    id: 'DASHBOARD',
    title: 'My Wallet & Account',
    description:
      'Fund your Deposit Pocket, track Winning Wallet payouts, review transaction receipts, and withdraw anytime.',
    icon: Wallet,
    cardGradient: 'from-[#312E81] via-[#3730A3] to-[#1E1B4B]',
    iconBg: 'bg-white/20',
    category: 'Money & Bills',
    tag: 'Central Vault',
  },
];

interface HeroSpotlightSlide {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  ctaLabel: string;
  hubAction: string;
  subview?: string;
  image: string;
  imageAlt: string;
  accentCardClass: string;
}

const HERO_SPOTLIGHTS: HeroSpotlightSlide[] = [
  {
    id: 'ecosystem',
    kicker: 'Central Wallet · Instant Payments',
    title: 'One EFADO Account for Daily Living, Trade & Study',
    summary:
      'Manage your wallet, pay bills, shop verified sellers, and prepare for exams or job tests from one secure place.',
    ctaLabel: 'Open My Wallet',
    hubAction: 'DASHBOARD',
    image: heroEcosystemImg,
    imageAlt: 'EFADO member using smartphone in sunlit modern workspace',
    accentCardClass: 'from-[#0F172A] via-[#1E3A8A] to-[#0F172A]',
  },
  {
    id: 'education',
    kicker: 'JAMB · WAEC · NECO · Post-UTME · Job CBT',
    title: 'Pass Your Exams & Corporate Aptitude CBTs Faster',
    summary:
      'Prepare across 16 Post-UTME portals plus real Banking, Oil & Gas, and Civil Service job aptitude simulations.',
    ctaLabel: 'Open Education Hub',
    hubAction: 'EDUCATION',
    image: bentoEducationImg,
    imageAlt: 'Candidate studying on laptop and tablet at oak desk',
    accentCardClass: 'from-[#0C4A6E] via-[#1D4ED8] to-[#0F172A]',
  },
  {
    id: 'commerce',
    kicker: 'Verified Sellers · China Factory Direct',
    title: 'Shop Protected Deals & Wholesale Inventory',
    summary:
      'Order electronics, fashion, and retail stock locally or source direct from verified overseas manufacturers.',
    ctaLabel: 'Visit Market Hubs',
    hubAction: 'MARKET',
    image: bentoCommerceImg,
    imageAlt: 'Curated modern electronics and packaged retail goods on showroom table',
    accentCardClass: 'from-[#064E3B] via-[#047857] to-[#0F172A]',
  },
  {
    id: 'community',
    kicker: 'Nexus Study Rooms · Live Classes',
    title: 'Learn Live & Discuss Tricky Questions Together',
    summary:
      'Join active EFADO Nexus communities, share insights with peers, or host live classes on EFADO Zoom.',
    ctaLabel: 'Open Nexus Hub',
    hubAction: 'GIST',
    image: bentoCommunityImg,
    imageAlt: 'Team collaborating in a bright live stream and discussion studio',
    accentCardClass: 'from-[#3B0764] via-[#4F46E5] to-[#0F172A]',
  },
];

const getHubRoute = (hubId: string, subview?: string) => {
  switch (hubId) {
    case 'GAMES':
      return 'arena';
    case 'MARKET':
      return 'marketplace';
    case 'ADVERTISING':
      return 'advertisement';
    case 'GIST':
      return 'gist';
    case 'SERVICE_CORPS':
      return 'service';
    case 'COMMUNITY_HUBS':
      return 'community';
    case 'HEPIHANDS_LOAN':
      return 'loan';
    case 'DOMAIN_HUB':
      return subview === 'sourcing' ? 'china' : 'tech';
    case 'DIGITAL_SERVICES_HUB':
      if (subview === 'vending') return 'data-vending';
      if (subview === 'crypto') return 'crypto';
      return 'service';
    case 'PARTNER_HUB':
      return 'partners';
    case 'EDUCATION':
      return 'education';
    case 'ZOOM':
      return 'tech';
    case 'DASHBOARD':
      return 'dashboard';
    default:
      return hubId.toLowerCase();
  }
};

export const EfadoHomePage: React.FC<EfadoHomePageProps> = ({ user, onNavigate }) => {
  const [showUniversalSearch, setShowUniversalSearch] = useState(false);
  const [showAmlModal, setShowAmlModal] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [freshAdverts, setFreshAdverts] = useState<AdListing[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<HubCategoryFilter>('ALL');
  const [showAllShortcuts, setShowAllShortcuts] = useState(false);

  const handleOpenMyPins = () => {
    window.history.pushState({}, '', '/my-pins');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, 'ad_listings')),
      (snap) => {
        const now = Date.now();
        const items = snap.docs
          .map((d) => ({ ...d.data(), id: d.id } as AdListing))
          .filter(
            (ad) =>
              ad.status !== 'deleted' &&
              ad.status !== 'finished' &&
              ad.status !== 'expired' &&
              ad.status !== 'pending' &&
              (!ad.expiryDate || ad.expiryDate >= now)
          );
        items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setFreshAdverts(items.slice(0, 6));
      },
      () => {}
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SPOTLIGHTS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const filteredHubs = useMemo(() => {
    if (selectedCategory === 'ALL') return HUBS_DATA;
    return HUBS_DATA.filter((h) => h.category === selectedCategory);
  }, [selectedCategory]);

  const activeSpotlight = HERO_SPOTLIGHTS[heroIndex] || HERO_SPOTLIGHTS[0];

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(SUPPORT_EMAILS.DEFAULT).catch(() => {});
    }
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 3000);
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-24 sm:pb-28">
      {/* 1. Platform Updates Ticker */}
      <EfadoIntelligenceFeed mode="ticker-only" />

      {/* 2. Split Visual Hero Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className={`rounded-3xl bg-gradient-to-br ${activeSpotlight.accentCardClass} border border-white/15 overflow-hidden shadow-2xl transition-colors duration-500`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Hero Copy & Quick Tasks */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-semibold text-amber-300 tracking-wide">
                  {activeSpotlight.kicker}
                </p>

                <h1
                  className="font-black text-white tracking-tight leading-[1.12] max-w-2xl"
                  style={{
                    fontSize: 'clamp(1.85rem, 3.6vw, 3.15rem)',
                    textWrap: 'balance',
                  }}
                >
                  {activeSpotlight.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                  {activeSpotlight.summary}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(activeSpotlight.hubAction, activeSpotlight.subview)}
                    className="min-h-[44px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm inline-flex items-center gap-2 shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{activeSpotlight.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUniversalSearch(true)}
                    className="min-h-[44px] px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-sky-300" />
                    <span>Search All Hubs</span>
                  </button>
                </div>
              </div>

              {/* Clean Quick-Launch Action Strip */}
              <div className="pt-6 border-t border-white/15 space-y-3">
                <p className="text-xs font-semibold text-slate-300">
                  Direct Quick Shortcuts
                </p>
                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('EDUCATION')}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-left transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-sky-300 shrink-0" />
                    <span className="text-xs font-bold text-white whitespace-nowrap">
                      My Exams
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenMyPins}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-left transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span className="text-xs font-bold text-white whitespace-nowrap">
                      My PINs
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('DASHBOARD')}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-left transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-indigo-300 shrink-0" />
                    <span className="text-xs font-bold text-white whitespace-nowrap">
                      Wallet
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('PARTNER_HUB')}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-left transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="text-xs font-bold text-white whitespace-nowrap">
                      Refer &amp; Earn
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAllShortcuts((prev) => !prev)}
                    aria-expanded={showAllShortcuts}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-left transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    {showAllShortcuts ? (
                      <ChevronUp className="w-4 h-4 text-amber-300 shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-amber-300 shrink-0" />
                    )}
                    <span className="text-xs font-bold text-white whitespace-nowrap">
                      {showAllShortcuts ? 'See Less' : 'See All'}
                    </span>
                  </button>
                </div>

                {showAllShortcuts && (
                  <div className="rounded-2xl bg-slate-950/70 border border-white/15 divide-y divide-white/10 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onNavigate('OFFLINE_CONNECT', 'offline')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <Bookmark className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>Bookmarks</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openSupportHelpForm({ hub: 'EFADO Home', subject: 'Other' })}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <HelpCircle className="w-4 h-4 text-cyan-300 shrink-0" />
                        <span>Support</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('EDUCATION')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <GraduationCap className="w-4 h-4 text-sky-300 shrink-0" />
                        <span>Study &amp; Job CBT</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('DIGITAL_SERVICES_HUB', 'vending')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <Zap className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>Airtime &amp; Data</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('GAMES')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <Gamepad2 className="w-4 h-4 text-rose-300 shrink-0" />
                        <span>Play &amp; Win</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('ADVERTISING', 'ADVERT')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <Megaphone className="w-4 h-4 text-emerald-300 shrink-0" />
                        <span>Post an Advert</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('ZOOM')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <Video className="w-4 h-4 text-violet-300 shrink-0" />
                        <span>Live Classes</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('GIST')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <MessageSquare className="w-4 h-4 text-indigo-300 shrink-0" />
                        <span>EFADO Nexus &amp; Chat</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('USER_GUIDE')}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-white">
                        <Compass className="w-4 h-4 text-teal-300 shrink-0" />
                        <span>User Guide</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Visual Stage Column */}
            <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full bg-slate-900 overflow-hidden">
              <img
                src={activeSpotlight.image}
                alt={activeSpotlight.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

              {/* Clean Slide Controls at Bottom of Photo */}
              <div className="absolute bottom-5 inset-x-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {HERO_SPOTLIGHTS.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`View spotlight ${idx + 1}: ${slide.title}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === heroIndex
                          ? 'w-8 bg-amber-400'
                          : 'w-2.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex(
                        (prev) => (prev - 1 + HERO_SPOTLIGHTS.length) % HERO_SPOTLIGHTS.length
                      )
                    }
                    aria-label="Previous spotlight"
                    className="w-9 h-9 rounded-xl bg-slate-950/75 hover:bg-slate-950 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIndex((prev) => (prev + 1) % HERO_SPOTLIGHTS.length)
                    }
                    aria-label="Next spotlight"
                    className="w-9 h-9 rounded-xl bg-slate-950/75 hover:bg-slate-950 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2b. EFADO Intention Entry Card — Direct Access from Home */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => {
            if (typeof (onNavigate as any) === 'function') {
              onNavigate('INTENTION', undefined, { contextHint: 'general' });
            }
          }}
          className="w-full text-left rounded-2xl bg-gradient-to-r from-indigo-700 via-violet-700 to-emerald-600 hover:from-indigo-600 hover:via-violet-600 hover:to-emerald-500 border border-white/25 px-5 py-4 sm:px-7 sm:py-5 shadow-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group"
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-white leading-snug">
                ✨ EFADO Intention - Speak Your Goal, EFADO Will Do The Rest
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 font-medium mt-0.5">
                Type or speak in English or Pidgin
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 group-hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow transition-colors whitespace-nowrap">
            <span>Open Intention</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>

      {/* 3. Trust & Platform Capabilities Strip (Open Whitespace, Zero Clustering) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl bg-slate-900/85 border border-white/10 px-6 py-6 sm:px-8 sm:py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-white/10">
            <div className="lg:pr-6 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">One Central Wallet</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Deposit once and spend across bills, games, market orders, and study PINs.
                </p>
              </div>
            </div>

            <div className="lg:px-6 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Buyer-Protected Orders</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Verified sellers, transparent receipts, and active mediation across purchases.
                </p>
              </div>
            </div>

            <div className="lg:px-6 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Instant Pay &amp; Bank PINs</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Checkout smoothly via Paystack, Flutterwave, bank transfer, or scratch vouchers.
                </p>
              </div>
            </div>

            <div className="lg:pl-6 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Real Offices &amp; Desk</h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Backed by physical head and branch offices plus responsive support lines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3A. Install Standalone Mini-Hubs (Web PWA Only — Hidden inside Play Store App) */}
      {!Capacitor.isNativePlatform() && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/50 to-slate-900 border border-emerald-500/25 px-5 py-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300 uppercase tracking-wider">
                <span>EFADO Super App • Installable Hubs</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 font-medium">
                Install individual hubs directly to your phone or laptop home screen for one-tap access (Android Chrome, Chrome/Edge &amp; iPhone Safari).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {INSTALLABLE_MINI_HUBS.map((hub) => (
                <HubPwaInstallButton key={hub.id} hubId={hub.id} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3B. EFADO CONNECT — NORMAL MODE + OFFLINE CONNECT MODE FOR EFADO HUB */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-[#FFFDF7] text-[#0A1D4E] border-2 border-[#0A4D2E]/25 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#0A1D4E] via-[#0F2C73] to-[#0A4D2E] px-6 sm:px-8 py-5 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                <WifiOff className="w-4 h-4 text-[#FDE047]" />
                <span>EFADO Connect · Dual-Mode Hub Communication</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Connect Everyone Inside EFADO HUB — Online &amp; Offline
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                Chat 1-to-1, run groups, send voice notes, stream videos, call friends, share files &amp; broadcast anywhere — nearby via Bluetooth/Wi-Fi Direct/Mesh OR far away from Lagos to Abuja to Abroad.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('CONNECT', 'normal')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#0A1D4E] font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#0A1D4E]" />
                <span>Mode A: Normal Mode</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('OFFLINE_CONNECT', 'offline')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FDE047] hover:bg-amber-300 text-[#0A1D4E] font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <Radio className="w-4 h-4 text-[#0A4D2E]" />
                <span>Mode B: Offline Connect Mode</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 bg-[#FAF7F0]">
            {/* Mode A Card */}
            <div className="rounded-2xl bg-white border border-[#0A1D4E]/15 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-lg bg-[#0A1D4E] text-white text-[11px] font-black uppercase tracking-wide">
                    Mode A · Normal Mode
                  </span>
                  <span className="text-xs font-extrabold text-[#0A4D2E]">
                    Low-Data Mode ON
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#0A1D4E]">
                  Lagos to Abuja to Abroad — Full Cloud Chat &amp; Calls
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  1-to-1 chats, community groups, voice notes, pictures, videos, voice &amp; video calls, file sharing, group calls, 24h status, and stories with minimal mobile data.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-600">
                  Switch anytime between Mode A &amp; Mode B
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('CONNECT', 'normal')}
                  className="px-4 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#132F75] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Open Normal Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Mode B Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#0A4D2E] to-[#083B23] text-white border border-[#0A4D2E] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-md">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-lg bg-[#FDE047] text-[#0A1D4E] text-[11px] font-black uppercase tracking-wide">
                    Mode B · Offline Connect — Limitless
                  </span>
                  <span className="text-xs font-extrabold text-emerald-200">
                    No Data, No Wahala
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Nearby Mesh + Nationwide &amp; Global Auto-Routing
                </h3>
                <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
                  Works nearby (Bluetooth, Wi-Fi Direct, Local Mesh) AND far away (Low-Data, SMS Fallback, GPS/Location &amp; Satellite-Ready relay). Create/join groups by code, save offline, download media once, screen share, polls, stickers &amp; auto-queued delivery.
                </p>
                <div className="flex flex-wrap gap-2 text-[11px] font-black text-[#FDE047]">
                  <span className="px-2.5 py-1 rounded-lg bg-white/10">₦100 / 7d</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10">₦500 / 14d</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10">₦1,000 / 30d</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10">₦1,500 / 60d</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10">₦2,000 / 90d</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/15">
                <span className="text-xs font-bold text-emerald-200">
                  1 PIN unlocks BOTH Mode A &amp; Mode B on 1 Device
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('OFFLINE_CONNECT', 'offline')}
                  className="px-4 py-2 rounded-xl bg-[#FDE047] hover:bg-amber-300 text-[#0A1D4E] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Enter Offline Mode</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Flagship Bento Spotlight (4 Distinctly Coloured Showcase Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-cyan-300 mb-1">
              Featured Destinations
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Start with Our Flagship Hubs
            </h2>
          </div>
          <p className="text-sm text-slate-300 max-w-md">
            Jump straight into EFADO’s most visited learning, commerce, entertainment, and live community spaces.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Flagship 1: Education & Job CBT (Cobalt / Navy) */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#0284C7] via-[#1D4ED8] to-[#1E3A8A] border border-white/15 overflow-hidden shadow-xl grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-sky-100">
                  JAMB · WAEC · NECO · 16 Post-UTME · Job CBT
                </p>
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  Education &amp; Job Interview CBT Hub
                </h3>
                <p className="text-sm text-sky-50/90 leading-relaxed">
                  Study past questions, sit realistic mock exams, and prepare for Banking, Oil &amp; Gas, and Civil Service job tests.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('EDUCATION')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-sky-50 text-[#0A1D4E] font-black text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 text-[#1D4ED8]" />
                  <span>Open Education &amp; Job CBT</span>
                </button>
                <HubPwaInstallButton hubId="efado-cbt" compact />
                <HubPwaInstallButton hubId="job-cbt" compact />
              </div>
            </div>

            <div className="sm:col-span-5 min-h-[210px] sm:min-h-full relative overflow-hidden">
              <img
                src={bentoEducationImg}
                alt="Student preparing with laptop and notebook"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Flagship 2: Marketplace & China Sourcing (Emerald / Teal) */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#047857] via-[#059669] to-[#0F766E] border border-white/15 overflow-hidden shadow-xl flex flex-col justify-between">
            <div className="h-44 sm:h-48 w-full relative overflow-hidden">
              <img
                src={bentoCommerceImg}
                alt="Curated marketplace products on display counter"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#047857] via-transparent to-transparent" />
            </div>

            <div className="p-6 sm:p-7 pt-4 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-emerald-100">
                  Retail · Fairly Used · Factory Sourcing
                </p>
                <h3 className="text-xl font-black text-white leading-snug">
                  Market Hubs &amp; Global Sourcing
                </h3>
                <p className="text-sm text-emerald-50/90 leading-relaxed">
                  Shop trusted vendors locally or order wholesale batches directly from verified overseas suppliers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('MARKET')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#064E3B] font-black text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Shop Market</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('DOMAIN_HUB', 'sourcing')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-black/25 hover:bg-black/35 border border-white/25 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>China Sourcing</span>
                </button>
              </div>
            </div>
          </div>

          {/* Flagship 3: Game Arena & Instant Payouts (Sunset Coral / Crimson) */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#EA580C] via-[#DC2626] to-[#9F1239] border border-white/15 p-6 sm:p-8 shadow-xl flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white">
                <Gamepad2 className="w-6 h-6" />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-orange-100">
                  6 Live Games · Instant Winning Wallet Credit
                </p>
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  EFADO Game Arena
                </h3>
                <p className="text-sm text-orange-50/90 leading-relaxed">
                  Compete across interactive arcade, spin, and tactical prediction games with transparent rules and instant cash-out readiness.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('GAMES')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Enter Game Arena</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <HubPwaInstallButton hubId="game-arena" compact />
            </div>
          </div>

          {/* Flagship 4: Nexus Community & Live Classes (Royal Violet / Indigo) */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#5B21B6] via-[#4338CA] to-[#312E81] border border-white/15 overflow-hidden shadow-xl grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-violet-100">
                  Study Rooms · Product Reels · EFADO Live Classes
                </p>
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  EFADO Nexus Hub &amp; Live Sessions
                </h3>
                <p className="text-sm text-violet-50/90 leading-relaxed">
                  Connect with peers in dedicated exam and job prep chat rooms, watch short reels, message vendors, or launch live video meetings.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('GIST')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-violet-50 text-[#312E81] font-black text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open Nexus Hub</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('ZOOM')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-black/25 hover:bg-black/35 border border-white/25 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Video className="w-4 h-4 text-amber-300" />
                  <span>Live Classes</span>
                </button>
                <HubPwaInstallButton hubId="nexus-hub" compact />
              </div>
            </div>

            <div className="sm:col-span-5 min-h-[210px] sm:min-h-full relative overflow-hidden">
              <img
                src={bentoCommunityImg}
                alt="Professionals collaborating in studio live session"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Distinctly Coloured Full Hubs Directory + Clean Category Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1">
              Complete Ecosystem · 14 Active Services
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Explore Every EFADO Hub
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Every hub is colour-coded and organized for quick access—select a category or open any service directly.
            </p>
          </div>

          <a
            href="/hubs"
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', '/hubs');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>View Full Directory</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {HUB_CATEGORY_FILTERS.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-950 shadow-md'
                    : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-white/15'
                }`}
              >
                {cat === 'ALL' ? `All Hubs (${HUBS_DATA.length})` : cat}
              </button>
            );
          })}
        </div>

        {/* Generously Spaced 3-Column Colourful Cards (No Clustering) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredHubs.map((hub, i) => {
            const routeSlug = getHubRoute(hub.id, hub.subview);
            const targetUrl = `/hub/${routeSlug}`;
            const Icon = hub.icon;
            return (
              <a
                key={`${hub.id}-${hub.subview || i}`}
                href={targetUrl}
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate(routeSlug);
                  }
                }}
                className={`group rounded-2xl bg-gradient-to-br ${hub.cardGradient} border border-white/20 p-6 flex flex-col justify-between min-h-[215px] shadow-lg hover:-translate-y-1 hover:shadow-2xl transition-all duration-200 no-underline text-white`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl ${hub.iconBg} backdrop-blur-sm flex items-center justify-center text-white shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-white/85 truncate">
                      {hub.category} · {hub.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-white leading-snug mb-1.5">
                      {hub.title}
                    </h3>
                    <p className="text-sm text-white/90 leading-relaxed line-clamp-2">
                      {hub.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-5 border-t border-white/20">
                  <span className="text-xs font-extrabold text-white">
                    Open {hub.title.split(' ')[0]}
                  </span>
                  <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 6. Business Growth & Live Teaching Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Clean Light Architectural Card */}
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200 flex flex-col justify-between gap-7 shadow-lg">
            <div className="space-y-3">
              <p className="text-xs font-bold text-indigo-700">
                For Sellers, Landlords &amp; Businesses
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Advertise or Sell on EFADO
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                List hotels, farm produce, land, vehicles, electronics, or services in minutes and receive inquiries directly from verified shoppers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('ADVERTISING', 'ADVERT')}
                className="min-h-[46px] py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Megaphone className="w-4 h-4" />
                <span>Post an Ad</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ADVERTISING', 'SELL')}
                className="min-h-[46px] py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span>Sell an Item</span>
              </button>
            </div>
          </div>

          {/* Card 2: Deep Teal & Emerald Card */}
          <div className="bg-gradient-to-br from-[#064E3B] via-[#0F172A] to-[#1E1B4B] rounded-3xl p-7 sm:p-9 border border-emerald-400/25 flex flex-col justify-between gap-7 shadow-lg">
            <div className="space-y-3">
              <p className="text-xs font-bold text-emerald-300">
                Live Video Classes &amp; Referral Partnerships
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Host Live Classes or Partner With Us
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Run online tutorials and group workshops on EFADO Live, or join our Partner Hub to onboard businesses and earn commissions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('ZOOM')}
                className="min-h-[46px] py-3 px-4 bg-emerald-400 hover:bg-emerald-300 text-slate-950 rounded-xl font-black text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Video className="w-4 h-4" />
                <span>Open Live Classes</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('PARTNER_HUB')}
                className="min-h-[46px] py-3 px-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-amber-300" />
                <span>Partner Hub</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Live Promoted Adverts & Items for Sale */}
      {freshAdverts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <p className="text-xs font-semibold text-emerald-300 mb-1">
                Verified Seller Listings
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Fresh Adverts &amp; Items for Sale
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Explore real offers posted directly by EFADO sellers and local businesses.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ADVERTISING', 'ADVERT')}
              className="min-h-[44px] px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Megaphone className="w-4 h-4" />
              <span>Promote or Sell Yours</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {freshAdverts.map((ad, adIdx) => (
              <AdvertCard
                key={`${ad.id || 'ad'}-${adIdx}`}
                ad={ad}
                user={user}
                onOpenDetail={(target) => {
                  const targetPath = `/advert/${target.slug || target.id}`;
                  window.history.pushState({}, '', targetPath);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* 8. Sponsored Placement */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <AdSenseBanner label="Sponsored Partners" />
      </div>

      {/* Floating Search Button */}
      <button
        type="button"
        onClick={() => setShowUniversalSearch(true)}
        aria-label="Search EFADO Super App"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-2xl flex items-center justify-center border border-white/20 transition-colors cursor-pointer"
        title="Search EFADO Super App"
      >
        <Search className="w-6 h-6" />
      </button>

      {/* 9. Clean Contact & Legal Footer */}
      <footer className="bg-slate-950 pt-14 pb-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            {/* Brand & Quick Contact */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <EfadoLogo size="sm" />
                <h3 className="text-lg font-bold text-white">EFADO Super App</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                One connected platform for shopping, games, bill payments, education, job CBTs, and business services.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {PHONE_NUMBERS.CONTACT_1 && (
                  <a
                    href={`tel:${PHONE_NUMBERS.CONTACT_1}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-200 border border-white/10 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>Call Support</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-200 border border-white/10 transition-colors cursor-pointer"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 text-indigo-400" />
                      <span>{SUPPORT_EMAILS.DEFAULT}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Office Addresses */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Office Locations</h4>
              <div className="space-y-3 text-sm text-slate-400">
                <div>
                  <div className="flex items-center gap-2 text-white font-semibold text-xs mb-1">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Head Office</span>
                  </div>
                  <p className="text-xs leading-relaxed">{OFFICE_ADDRESSES.HEAD_OFFICE}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-white font-semibold text-xs mb-1">
                    <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Branch Office</span>
                  </div>
                  <p className="text-xs leading-relaxed">{OFFICE_ADDRESSES.BRANCH_OFFICE}</p>
                </div>
              </div>
            </div>

            {/* Support Numbers */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Customer Support Lines</h4>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between gap-2">
                  <span className="text-slate-400">CEO Desk</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {PHONE_NUMBERS.CONSULTANCY_CEO}
                  </span>
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between gap-2">
                  <span className="text-slate-400">Support Line 1</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {PHONE_NUMBERS.CONTACT_2}
                  </span>
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between gap-2">
                  <span className="text-slate-400">Support Line 2</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {PHONE_NUMBERS.CONTACT_3}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} EFADO Super App. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => setShowAmlModal(true)}
                className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
              >
                AML Policy
              </button>
              <button
                type="button"
                onClick={() => onNavigate('GIST')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onNavigate('GIST')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms of Use
              </button>
              <button
                type="button"
                onClick={() => onNavigate('GIST')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Buyer Protection
              </button>
            </div>
          </div>
        </div>
      </footer>

      {showUniversalSearch && <UniversalSearch onClose={() => setShowUniversalSearch(false)} />}
      {showAmlModal && <AmlPolicyModal onClose={() => setShowAmlModal(false)} />}
    </div>
  );
};
