import React, { useState } from 'react';
import { 
  Megaphone, 
  ShoppingBag, 
  MessageSquare, 
  Sparkles, 
  Briefcase, 
  Users, 
  DollarSign, 
  Globe, 
  Brain, 
  Mail, 
  Coins, 
  Trophy, 
  Radio, 
  Smartphone, 
  GraduationCap, 
  Tv, 
  Activity, 
  Search, 
  Clock, 
  Filter, 
  Flame, 
  Eye, 
  CheckCircle2, 
  AlertCircle, 
  Package, 
  Send, 
  ExternalLink,
  RefreshCw,
  Award,
  Video,
  ShieldCheck
} from 'lucide-react';
import { ceoApi } from '../lib/ceo-api';

interface CeoHubsManagerProps {
  selectedHubTab: string;
  setSelectedHubTab: (tab: string) => void;
  creatorStatsAggregate: {
    totalAvailable: number;
    totalPending: number;
    totalViews: number;
    totalEarnings: number;
    todayEarnings: number;
    todayViews: number;
    totalBonuses: number;
    topCreators: any[];
    totalCount: number;
  };
  creatorStatsList: any[];
  creatorWalletsList: any[];
  allSiteActivities: any[];
  siteActivityFilter: 'all' | 'creators' | 'finance' | 'market' | 'social' | 'education' | 'services' | 'digital';
  setSiteActivityFilter: (f: any) => void;
  siteActivitySearch: string;
  setSiteActivitySearch: (s: string) => void;
  users: any[];
  liveRooms: any[];
  gistCommunities: any[];
  nexusStats?: { groups: number; invites: number; lives: number; calls: number; errors: number };
  reels: any[];
  socialPosts: any[];
  posts: any[];
  adListings: any[];
  ads: any[];
  marketProducts: any[];
  marketOrders: any[];
  vendors: any[];
  vendingPurchases: any[];
  sourcingRequests: any[];
  cryptoConversions: any[];
  cryptoSwaps?: any[];
  onAdminUpdateCryptoSwap?: (
    swapId: string,
    action: 'HOLD_ESCROW' | 'CONFIRM_AND_CREDIT' | 'MARK_FAILED' | 'REFUND',
    note?: string
  ) => Promise<void>;
  jambCandidates: any[];
  waecCards: any[];
  serviceRequests: any[];
  serviceProviders: any[];
  csccGroups: any[];
  loans: any[];
  loanApplications: any[];
  loanVendors: any[];
  domainOrders: any[];
  domainSellers: any[];
  quizSessions: any[];
  emailAccounts: any[];
  partnerApplications: any[];
  zoomSubscriptions: any[];
  liveBroadcastClasses: any[];
  moneyExchanges?: any[];
  handleUpdateContentStatus: (collectionName: string, id: string, status: string) => Promise<void>;
  handleDeleteContentItem: (collectionName: string, id: string) => Promise<void>;
  onDirectMessageUser: (user: any) => void;
  isProcessing: boolean;
}

export const CeoHubsManager: React.FC<CeoHubsManagerProps> = ({
  selectedHubTab,
  setSelectedHubTab,
  creatorStatsAggregate,
  creatorStatsList,
  creatorWalletsList,
  allSiteActivities,
  siteActivityFilter,
  setSiteActivityFilter,
  siteActivitySearch,
  setSiteActivitySearch,
  users,
  liveRooms,
  gistCommunities,
  nexusStats = { groups: 0, invites: 0, lives: 0, calls: 0, errors: 0 },
  reels,
  socialPosts,
  posts,
  adListings,
  ads,
  marketProducts,
  marketOrders,
  vendors,
  vendingPurchases,
  sourcingRequests,
  cryptoConversions,
  cryptoSwaps = [],
  onAdminUpdateCryptoSwap,
  jambCandidates,
  waecCards,
  serviceRequests,
  serviceProviders,
  csccGroups,
  loans,
  loanApplications,
  loanVendors,
  domainOrders,
  domainSellers,
  quizSessions,
  emailAccounts,
  partnerApplications,
  zoomSubscriptions,
  liveBroadcastClasses,
  moneyExchanges = [],
  handleUpdateContentStatus,
  handleDeleteContentItem,
  onDirectMessageUser,
  isProcessing
}) => {
  const [ecosystemContentTab, setEcosystemContentTab] = useState<'ads' | 'market' | 'social' | 'reels' | 'orders'>('ads');
  const [contentSearchQuery, setContentSearchQuery] = useState('');
  const [creatorSearchQuery, setCreatorSearchQuery] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [processingSwapId, setProcessingSwapId] = useState<string | null>(null);
  const [previewProofSwap, setPreviewProofSwap] = useState<any | null>(null);
  const [confirmingEscrowId, setConfirmingEscrowId] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  // Quick Action for Creator Escrow Release via authenticated CEO backend API
  const handleReleaseCreatorEscrowEarly = async (creatorId: string, pendingAmount: number) => {
    if (confirmingEscrowId !== creatorId) {
      setConfirmingEscrowId(creatorId);
      showFeedback(`Click "Confirm Release" again to release ₦${pendingAmount.toLocaleString()} escrow.`);
      return;
    }
    setConfirmingEscrowId(null);
    try {
      await ceoApi.performHubAction({
        action: 'release_creator_escrow',
        id: creatorId,
        amount: pendingAmount,
      });
      showFeedback(`Successfully matured and released ₦${pendingAmount.toLocaleString()} to Creator ID ${creatorId}.`);
    } catch (e: any) {
      showFeedback(`Failed to release escrow: ${e?.message || 'Request failed'}`);
    }
  };

  // Quick Status update for Digital Sourcing via authenticated CEO backend API
  const handleUpdateSourcingStatus = async (requestId: string, newStatus: string) => {
    try {
      await ceoApi.performHubAction({
        action: 'sourcing_status',
        id: requestId,
        status: newStatus,
      });
      showFeedback(`Sourcing request marked as ${newStatus.toUpperCase()}.`);
    } catch (e: any) {
      showFeedback(`Error updating sourcing status: ${e?.message || 'Request failed'}`);
    }
  };

  // Quick Status update for Crypto OTC via authenticated CEO backend API
  const handleUpdateCryptoStatus = async (conversionId: string, newStatus: string) => {
    try {
      await ceoApi.performHubAction({
        action: 'crypto_conversion_status',
        id: conversionId,
        status: newStatus,
      });
      showFeedback(`Crypto OTC transaction marked as ${newStatus.toUpperCase()}.`);
    } catch (e: any) {
      showFeedback(`Error updating crypto status: ${e?.message || 'Request failed'}`);
    }
  };

  const triggerAdminSwapAction = async (
    swapId: string,
    action: 'HOLD_ESCROW' | 'CONFIRM_AND_CREDIT' | 'MARK_FAILED' | 'REFUND'
  ) => {
    if (!onAdminUpdateCryptoSwap) {
      showFeedback('Admin escrow handler is unavailable.');
      return;
    }
    try {
      setProcessingSwapId(swapId);
      await onAdminUpdateCryptoSwap(swapId, action);
      showFeedback(`Swap ${swapId} updated (${action})`);
    } catch (e: any) {
      showFeedback(`Escrow update failed: ${e.message}`);
    } finally {
      setProcessingSwapId(null);
    }
  };

  // Filtered Site Activities
  const filteredSiteActivities = allSiteActivities.filter(act => {
    if (siteActivityFilter !== 'all' && act.category !== siteActivityFilter) return false;
    if (!siteActivitySearch) return true;
    const q = siteActivitySearch.toLowerCase();
    return act.title.toLowerCase().includes(q) ||
           act.description.toLowerCase().includes(q) ||
           act.hubName.toLowerCase().includes(q) ||
           act.user.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 text-left">
      {/* 1. MASTER HEADER & TELEMETRY STATUS BAR */}
      <div className="bg-emerald-700 border border-emerald-500 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-sm space-y-5 text-white">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 bg-emerald-800 border border-emerald-400/50 rounded-full text-[10px] font-black uppercase text-emerald-100 tracking-widest flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-sky-200" />
                EFADO 14 Digital Hubs Command Engine
              </span>
              <span className="px-3 py-1 bg-emerald-600 border border-emerald-300/60 rounded-full text-[10px] font-black uppercase text-white tracking-widest flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-200 animate-ping"></span>
                All Hubs Real-Time
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <Activity className="w-7 h-7 text-sky-200" />
              Website Hubs & Activity Radar
            </h2>
            <p className="text-xs text-emerald-50 font-medium max-w-3xl leading-relaxed">
              Real-time CEO oversight across all 14 ecosystem hubs: creator monetizations, 7-day escrow maturities, live streaming rooms, digital vending, marketplace turnover, education CBT, and community clusters.
            </p>
          </div>

          {/* Quick Metrics Header Badge */}
          <div className="flex flex-wrap items-center gap-3 bg-emerald-800/90 border border-emerald-500 p-3 rounded-2xl tabular-nums">
            <div className="text-right px-3 border-r border-emerald-600">
              <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-wider">Creator Escrow</p>
              <p className="text-base font-black text-white">
                ₦{(creatorStatsAggregate.totalAvailable + creatorStatsAggregate.totalPending).toLocaleString()}
              </p>
            </div>
            <div className="text-right px-3 border-r border-emerald-600">
              <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-wider">Qualified Views</p>
              <p className="text-base font-black text-sky-100">
                {creatorStatsAggregate.totalViews.toLocaleString()}
              </p>
            </div>
            <div className="text-right px-3">
              <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-wider">Live Signals</p>
              <p className="text-base font-black text-white">
                {allSiteActivities.length}
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Feedback Alert */}
        {actionSuccessMsg && (
          <div className="p-3 bg-white border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            {actionSuccessMsg}
          </div>
        )}

        {/* MASTER INTERACTIVE SUB-NAVIGATION TABS */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-emerald-600 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedHubTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'overview'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Globe className="w-4 h-4" /> 14 Hubs Matrix
          </button>

          <button
            onClick={() => setSelectedHubTab('activity_stream')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'activity_stream'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Activity className="w-4 h-4" />
            Activity Radar ({allSiteActivities.length})
          </button>

          <button
            onClick={() => setSelectedHubTab('creators')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'creators'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Flame className="w-4 h-4" />
            Creators ({creatorStatsList.length})
          </button>

          <button
            onClick={() => setSelectedHubTab('gist_social')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'gist_social'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Radio className="w-4 h-4" />
            Nexus Hub & Live ({liveRooms.length} Live)
          </button>

          <button
            onClick={() => setSelectedHubTab('digital_services')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'digital_services'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            Telecom, FX & Sourcing ({vendingPurchases.length + sourcingRequests.length + cryptoConversions.length + cryptoSwaps.length + moneyExchanges.length})
          </button>

          <button
            onClick={() => setSelectedHubTab('education')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'education'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Education & CBT ({jambCandidates.length + waecCards.length})
          </button>

          <button
            onClick={() => setSelectedHubTab('marketplace_ads')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'marketplace_ads'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Marketplace & Ads ({marketProducts.length + adListings.length})
          </button>

          <button
            onClick={() => setSelectedHubTab('corps_loans_cscc')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'corps_loans_cscc'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Artisans, Loans & CSCC
          </button>

          <button
            onClick={() => setSelectedHubTab('domains_tech')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              selectedHubTab === 'domains_tech'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
            }`}
          >
            <Globe className="w-4 h-4" />
            DomainHub, Zoom & Mining
          </button>
        </div>
      </div>

      {/* 2. SUB-VIEW: OVERVIEW (14 HUBS COMMAND MATRIX) */}
      {selectedHubTab === 'overview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-300 rounded-2xl px-5 py-4">
            <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-700" />
              Ecosystem Hubs Telemetry Grid (14 Operational Nodes)
            </h3>
            <span className="text-xs text-emerald-800 font-bold">Select any hub card to inspect details</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Hub 1: Creator Monetization */}
            <div 
              onClick={() => setSelectedHubTab('creators')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Flame className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300">
                  P0 Monetization
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">1. Creator Monetization</h4>
                <p className="text-xs text-slate-600">₦200/1k + ₦500 bonus, 7d Escrow</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">₦{(creatorStatsAggregate.totalAvailable + creatorStatsAggregate.totalPending).toLocaleString()}</span>
                <span className="text-xs font-bold text-slate-600">{creatorStatsList.length} Creators</span>
              </div>
            </div>

            {/* Hub 2: Gist Hub & Live Video */}
            <div 
              onClick={() => setSelectedHubTab('gist_social')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Radio className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300">
                  Live Streaming
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">2. EFADO Nexus & Live</h4>
                <p className="text-xs text-slate-600">Video reels, audio gists & gifts</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{liveRooms.length + nexusStats.lives} Lives · {nexusStats.calls} Calls</span>
                <span className="text-[11px] font-semibold text-slate-600">
                  {users.length} Users · {socialPosts.length} Posts · {nexusStats.groups + gistCommunities.length} Groups
                </span>
              </div>
            </div>

            {/* Hub 3: Modern & Fairly Used Marketplace */}
            <div 
              onClick={() => setSelectedHubTab('marketplace_ads')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <ShoppingBag className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  Commerce
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">3. Marketplace & Vendors</h4>
                <p className="text-xs text-slate-600">Catalog products, orders & stores</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{marketProducts.length} Products</span>
                <span className="text-xs font-bold text-slate-600">{marketOrders.length} Orders</span>
              </div>
            </div>

            {/* Hub 4: Advertising Campaigns */}
            <div 
              onClick={() => setSelectedHubTab('marketplace_ads')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Megaphone className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300">
                  Promotions
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">4. Advertising Hub</h4>
                <p className="text-xs text-slate-600">Sponsored campaigns & banner ads</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{adListings.length} Active Ads</span>
                <span className="text-xs font-bold text-slate-600">${adListings.reduce((acc, a) => acc + (a.budget || 0), 0).toLocaleString()}</span>
              </div>
            </div>

            {/* Hub 5: Telecom Vending & Airtime */}
            <div 
              onClick={() => setSelectedHubTab('digital_services')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Smartphone className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-blue-800 bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-300">
                  Telecom 120+
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">5. Airtime & Data Vending</h4>
                <p className="text-xs text-slate-600">Global recharge API automation</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{vendingPurchases.length} Recharges</span>
                <span className="text-xs font-bold text-slate-600">Auto Fulfilled</span>
              </div>
            </div>

            {/* Hub 6: China Factory Sourcing */}
            <div 
              onClick={() => setSelectedHubTab('digital_services')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Package className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                  Import/Export
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">6. China Direct Sourcing</h4>
                <p className="text-xs text-slate-600">Factory quotes & freight</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{sourcingRequests.length} Quotes</span>
                <span className="text-xs font-bold text-slate-600">Wholesale</span>
              </div>
            </div>

            {/* Hub 7: Crypto OTC Terminal */}
            <div 
              onClick={() => setSelectedHubTab('digital_services')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <DollarSign className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300">
                  OTC Swaps
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">7. Crypto OTC & FX</h4>
                <p className="text-xs text-slate-600">USDT & multi-currency settlement</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{cryptoSwaps.length + cryptoConversions.length} OTC · {moneyExchanges.length} FX</span>
                <span className="text-xs font-bold text-slate-600">Liquid</span>
              </div>
            </div>

            {/* Hub 8: Education Hub & JAMB CBT */}
            <div 
              onClick={() => setSelectedHubTab('education')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <GraduationCap className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-blue-800 bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-300">
                  Academic CBT
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">8. Education Hub & CBT</h4>
                <p className="text-xs text-slate-600">JAMB mocks, WAEC cards & study</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{jambCandidates.length} Students</span>
                <span className="text-xs font-bold text-slate-600">{waecCards.length} WAEC Cards</span>
              </div>
            </div>

            {/* Hub 9: Service Corps Artisans */}
            <div 
              onClick={() => setSelectedHubTab('corps_loans_cscc')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Briefcase className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  On-Demand
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">9. Service Corps Artisans</h4>
                <p className="text-xs text-slate-600">Plumbers, electricians & mechanics</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{serviceProviders.length} Pros</span>
                <span className="text-xs font-bold text-slate-600">{serviceRequests.length} Jobs</span>
              </div>
            </div>

            {/* Hub 10: CSCC Community Savings */}
            <div 
              onClick={() => setSelectedHubTab('corps_loans_cscc')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Users className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-blue-800 bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-300">
                  Esusu Co-op
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">10. CSCC Savings Clusters</h4>
                <p className="text-xs text-slate-600">Rotating 10-day community savings</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{csccGroups.length} Groups</span>
                <span className="text-xs font-bold text-slate-600">Automated</span>
              </div>
            </div>

            {/* Hub 11: HEPIHANDS Loans */}
            <div 
              onClick={() => setSelectedHubTab('corps_loans_cscc')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <DollarSign className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300">
                  Microcredit
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">11. HEPIHANDS Loans</h4>
                <p className="text-xs text-slate-600">Vendor collateral & micro-financing</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{loans.length} Loans</span>
                <span className="text-xs font-bold text-slate-600">{loanApplications.length} Apps</span>
              </div>
            </div>

            {/* Hub 12: EFADO Zoom & Partners */}
            <div 
              onClick={() => setSelectedHubTab('domains_tech')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Tv className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  Enterprise
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">12. Zoom & Partners</h4>
                <p className="text-xs text-slate-600">Virtual meetings & tier affiliates</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{zoomSubscriptions.length} Licenses</span>
                <span className="text-xs font-bold text-slate-600">{partnerApplications.length} Partners</span>
              </div>
            </div>

            {/* Hub 13: Mining Core & Skill Games */}
            <div 
              onClick={() => setSelectedHubTab('domains_tech')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Coins className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                  Hash & Skill
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">13. Mining & Money Quiz</h4>
                <p className="text-xs text-slate-600">Proof-of-dwell points & trivia</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{users.filter(u => (u.miningWallet || 0) > 0).length} Miners</span>
                <span className="text-xs font-bold text-slate-600">{quizSessions.length} Quizzes</span>
              </div>
            </div>

            {/* Hub 14: DomainHub & Webmail */}
            <div 
              onClick={() => setSelectedHubTab('domains_tech')}
              className="bg-emerald-50 hover:bg-white border border-emerald-300 hover:border-purple-500 p-5 rounded-2xl space-y-3 cursor-pointer transition-all group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Globe className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold text-blue-800 bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-300">
                  Domains & Mail
                </span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 group-hover:text-purple-800 transition-colors">14. DomainHub & Webmail</h4>
                <p className="text-xs text-slate-600">Registrars & corporate inboxes</p>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-emerald-800">{domainOrders.length} Domains</span>
                <span className="text-xs font-bold text-slate-600">{emailAccounts.length} Accounts</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SUB-VIEW: REAL-TIME SITE ACTIVITY RADAR */}
      {selectedHubTab === 'activity_stream' && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-emerald-200">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-700" />
                Live Unified Site Activity Radar
              </h3>
              <p className="text-xs text-slate-600">
                Tracking {allSiteActivities.length} real-time user events across all 14 website hubs
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'creators', 'finance', 'market', 'social', 'education', 'services', 'digital'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setSiteActivityFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    siteActivityFilter === cat
                      ? 'bg-purple-700 text-white shadow-sm'
                      : 'bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-emerald-700" />
            <input
              type="text"
              placeholder="Filter live activities by title, user identity, description, or hub name..."
              value={siteActivitySearch}
              onChange={(e) => setSiteActivitySearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-emerald-300 rounded-xl text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          {/* Activity Cards List */}
          {filteredSiteActivities.length === 0 ? (
            <div className="text-center py-12 bg-white border border-emerald-200 rounded-xl text-slate-500 font-bold text-xs">
              No matching activity events found in radar buffer.
            </div>
          ) : (
            <div className="space-y-3 max-h-[700px] overflow-y-auto no-scrollbar pr-1">
              {filteredSiteActivities.map((act) => {
                const relativeTime = (() => {
                  const diff = Math.floor((Date.now() - act.timestamp) / 1000);
                  if (diff < 60) return `${diff}s ago`;
                  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
                  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
                  return `${Math.floor(diff / 86400)}d ago`;
                })();

                return (
                  <div
                    key={act.id}
                    className="bg-white border border-emerald-200 hover:border-purple-400 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                          {act.hubName}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-emerald-700" />
                          {relativeTime}
                        </span>
                        {act.amount && (
                          <span className="px-2.5 py-0.5 bg-purple-100 text-purple-800 text-[10px] font-bold rounded-full border border-purple-300 tabular-nums">
                            {act.amount}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-black text-slate-900">{act.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">{act.description}</p>
                      <p className="text-[11px] font-mono text-slate-500 pt-1">
                        Participant: <strong className="text-slate-900">{act.user}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          const found = users.find(u => u.uid === act.userId || u.email === act.userEmail);
                          onDirectMessageUser(found || { uid: act.userId || 'user', email: act.userEmail || `${act.user}@efado.net`, accountName: act.user });
                        }}
                        className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Message User
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. SUB-VIEW: CREATOR MONETIZATION & WALLETS */}
      {selectedHubTab === 'creators' && (
        <div className="space-y-5">
          <div className="bg-emerald-700 border border-emerald-500 p-6 rounded-2xl shadow-sm text-white">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-3">
              <div>
                <p className="text-emerald-100 text-xs font-bold tracking-widest uppercase">CEO Creator Monetization Console</p>
                <h2 className="text-white font-black text-3xl md:text-4xl tabular-nums">
                  ₦{(creatorStatsAggregate.totalAvailable + creatorStatsAggregate.totalPending).toLocaleString()}
                </h2>
                <p className="text-emerald-50 text-xs font-bold mt-1 tabular-nums">
                  ₦{creatorStatsAggregate.totalAvailable.toLocaleString()} Available Liquid • ₦{creatorStatsAggregate.totalPending.toLocaleString()} in 7-Day Escrow Pool
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-800 border border-emerald-400/50 px-3.5 py-1.5 rounded-xl font-bold text-xs tabular-nums">
                  {creatorStatsAggregate.totalCount} Enrolled Creators
                </span>
              </div>
            </div>

            <p className="text-emerald-50 text-sm font-medium tabular-nums">
              +₦{creatorStatsAggregate.todayEarnings.toLocaleString()} Today from {creatorStatsAggregate.todayViews.toLocaleString()} Qualified Views (5s dwell time)
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-center">
              <div className="bg-emerald-800/80 p-3 rounded-xl border border-emerald-500">
                <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider">Monetization Rate</p>
                <p className="text-lg font-black text-white">₦200 / 1K</p>
                <p className="text-[10px] text-emerald-100">Per 1,000 5s Qualified Views</p>
              </div>
              <div className="bg-emerald-800/80 p-3 rounded-xl border border-emerald-500">
                <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider">Launch Super Bonus</p>
                <p className="text-lg font-black text-sky-200">₦500 / 1K</p>
                <p className="text-[10px] text-emerald-100">Total ₦700/1K Promotional Payout</p>
              </div>
              <div className="bg-emerald-800/80 p-3 rounded-xl border border-emerald-500">
                <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider">Escrow Maturity</p>
                <p className="text-lg font-black text-white">7 Days</p>
                <p className="text-[10px] text-emerald-100">Automated Anti-Fraud Release</p>
              </div>
            </div>
          </div>

          {/* Search Creators Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-emerald-700" />
            <input
              type="text"
              placeholder="Search creators by user ID, account details or balance threshold..."
              value={creatorSearchQuery}
              onChange={(e) => setCreatorSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-emerald-300 rounded-xl text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          {/* Creators Monetization Ledger Table */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex flex-wrap items-center justify-between gap-2">
              <span>Creator Wallets & Qualified Views Ledger ({creatorStatsList.length} Creators)</span>
              <span className="text-xs font-semibold text-emerald-800">Real-time sync (creator_stats)</span>
            </h4>

            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase tracking-wider text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">Creator / Account</th>
                    <th className="p-3">Qualified Views</th>
                    <th className="p-3">Available Balance</th>
                    <th className="p-3">Pending (7d Escrow)</th>
                    <th className="p-3">Today Earnings</th>
                    <th className="p-3">All-Time Yield</th>
                    <th className="p-3 text-right">Administrative Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {creatorStatsList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-slate-500 font-bold uppercase">
                        No creator statistics initialized in database yet.
                      </td>
                    </tr>
                  ) : (
                    creatorStatsList
                      .filter(c => {
                        if (!creatorSearchQuery) return true;
                        const q = creatorSearchQuery.toLowerCase();
                        return (c.id || '').toLowerCase().includes(q) ||
                               (c.userEmail || '').toLowerCase().includes(q);
                      })
                      .map(creator => {
                        const userMatch = users.find(u => u.uid === creator.id || u.email === creator.userEmail);
                        return (
                          <tr key={creator.id} className="hover:bg-emerald-50/70 transition-colors">
                            <td className="p-3 font-mono">
                              <p className="font-bold text-slate-900">{userMatch?.accountName || creator.userEmail || creator.id}</p>
                              <p className="text-[10px] text-slate-500">ID: {creator.id}</p>
                            </td>
                            <td className="p-3 font-mono font-bold text-blue-700">
                              {(creator.totalViews || 0).toLocaleString()}
                            </td>
                            <td className="p-3 font-mono font-bold text-emerald-700">
                              ₦{(creator.availableBalance || 0).toLocaleString()}
                            </td>
                            <td className="p-3 font-mono font-bold text-amber-700">
                              ₦{(creator.pendingBalance || 0).toLocaleString()}
                            </td>
                            <td className="p-3 font-mono font-bold text-purple-700">
                              +₦{(creator.todayEarnings || 0).toLocaleString()}
                            </td>
                            <td className="p-3 font-mono font-bold text-slate-900">
                              ₦{(creator.totalEarnings || 0).toLocaleString()}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {(creator.pendingBalance || 0) > 0 && (
                                  <button
                                    onClick={() => handleReleaseCreatorEscrowEarly(creator.id, creator.pendingBalance)}
                                    className="px-3 py-1.5 bg-purple-700 hover:bg-purple-600 text-white rounded-lg text-[10px] font-bold transition-all shadow-sm"
                                  >
                                    {confirmingEscrowId === creator.id ? 'Confirm Release' : 'Release Escrow'}
                                  </button>
                                )}
                                <button
                                  onClick={() => onDirectMessageUser(userMatch || { uid: creator.id, email: creator.userEmail || 'creator@efado.net', accountName: 'Creator' })}
                                  className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 rounded-lg text-[10px] font-bold transition-all"
                                >
                                  Message
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. SUB-VIEW: GIST HUB & LIVE VIDEO */}
      {selectedHubTab === 'gist_social' && (
        <div className="space-y-6">
          {/* Nexus Totals Telemetry Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 tabular-nums">
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Total Users</p>
              <p className="text-lg font-black text-slate-900">{users.length}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Social Posts</p>
              <p className="text-lg font-black text-blue-700">{socialPosts.length}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Groups & Channels</p>
              <p className="text-lg font-black text-emerald-700">{nexusStats.groups + gistCommunities.length}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Invites Sent</p>
              <p className="text-lg font-black text-amber-700">{nexusStats.invites}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Live Streams</p>
              <p className="text-lg font-black text-purple-700">{liveRooms.length + nexusStats.lives}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Voice/Video Calls</p>
              <p className="text-lg font-black text-blue-800">{nexusStats.calls}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 shadow-sm">
              <p className="text-[10px] text-emerald-800 font-bold uppercase">Logged Errors</p>
              <p className="text-lg font-black text-slate-800">{nexusStats.errors}</p>
            </div>
          </div>

          {/* Live Streaming Rooms */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    EFADO Nexus Hub Live Video Broadcast Rooms ({liveRooms.length})
                  </h4>
                  <p className="text-xs text-slate-600">Live audience telemetry, gifts & 80/20 creator-house revenue split</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">
                80% Creator / 20% House
              </span>
            </div>

            {liveRooms.length === 0 ? (
              <div className="text-center py-8 bg-white border border-emerald-200 rounded-xl text-slate-500 text-xs font-semibold">
                No live video broadcast rooms active right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {liveRooms.map(room => (
                  <div key={room.id} className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold uppercase rounded-full">
                        LIVE
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1 tabular-nums">
                        <Eye className="w-3.5 h-3.5 text-emerald-700" />
                        {room.viewerCount || 0} Viewers
                      </span>
                    </div>
                    <h5 className="text-sm font-black text-slate-900 truncate">{room.title || 'Interactive Gist Live'}</h5>
                    <p className="text-xs text-slate-600">Host: <strong className="text-slate-900">{room.hostName || room.hostId}</strong></p>
                    <div className="pt-2 border-t border-emerald-100 flex items-center justify-between text-xs tabular-nums">
                      <span className="text-emerald-800 font-black">₦{(room.totalGifts || 0).toLocaleString()} Gifts</span>
                      <button 
                        onClick={() => {
                          const found = users.find(u => u.uid === room.hostId);
                          onDirectMessageUser(found || { uid: room.hostId, accountName: room.hostName || 'Host', email: 'host@efado.net' });
                        }}
                        className="px-2.5 py-1 bg-purple-700 hover:bg-purple-600 text-white rounded-lg text-[10px] font-bold"
                      >
                        Message Host
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video Reels & Gists */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              EFADO Nexus Hub Video Reels & Short Form Content ({reels.length} Published)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {reels.slice(0, 8).map(reel => (
                <div key={reel.id} className="bg-white border border-emerald-200 rounded-2xl p-3 space-y-2 shadow-sm">
                  <div className="aspect-[9/12] bg-slate-900 rounded-xl overflow-hidden relative">
                    <video src={reel.videoUrl} className="w-full h-full object-cover" controls preload="metadata" />
                  </div>
                  <h6 className="text-xs font-bold text-slate-900 line-clamp-1">{reel.caption || 'Video Reel'}</h6>
                  <p className="text-[11px] text-slate-600">{reel.authorName || 'Creator'} • {reel.likes?.length || 0} likes</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. SUB-VIEW: DIGITAL SERVICES, VENDING & CHINA SOURCING */}
      {selectedHubTab === 'digital_services' && (
        <div className="space-y-6">
          {/* Airtime & Data Vending Records */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    Airtime & Data Telecom Vending Records ({vendingPurchases.length})
                  </h4>
                  <p className="text-xs text-slate-600">120+ Countries, automated VTU network delivery</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">Phone / Target</th>
                    <th className="p-3">Network / Country</th>
                    <th className="p-3">Service Type</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {vendingPurchases.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-6 text-slate-500">No vending records yet.</td></tr>
                  ) : (
                    vendingPurchases.map(vp => (
                      <tr key={vp.id} className="hover:bg-emerald-50/60">
                        <td className="p-3 font-mono font-bold text-slate-900">{vp.phoneNumber}</td>
                        <td className="p-3">{vp.network || 'MTN / Airtel'}</td>
                        <td className="p-3 font-bold text-blue-700 uppercase">{vp.serviceType || 'Airtime'}</td>
                        <td className="p-3 font-mono font-bold text-emerald-700">₦{(vp.amount || 0).toLocaleString()}</td>
                        <td className="p-3">
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold rounded-full">
                            {vp.status || 'SUCCESS'}
                          </span>
                        </td>
                        <td className="p-3 text-[11px] font-mono text-slate-500">
                          {vp.createdAt?.toDate ? vp.createdAt.toDate().toLocaleDateString() : 'Today'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* China Direct Factory Sourcing Requests */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    China Direct Factory Sourcing Quotes ({sourcingRequests.length})
                  </h4>
                  <p className="text-xs text-slate-600">Factory direct bulk procurement, shipping & customs clearing</p>
                </div>
              </div>
            </div>

            {sourcingRequests.length === 0 ? (
              <div className="text-center py-8 bg-white border border-emerald-200 rounded-xl text-slate-500 text-xs font-semibold">
                No wholesale sourcing requests logged yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sourcingRequests.map(sr => (
                  <div key={sr.id} className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="text-sm font-black text-slate-900">{sr.productName || 'Wholesale Sourcing Item'}</h5>
                        <p className="text-[11px] text-slate-600">Quantity: {sr.quantity || 1} units • Port: {sr.destinationPort || 'Lagos Airport / Sea'}</p>
                      </div>
                      <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold rounded-full uppercase">
                        {sr.status || 'IN REVIEW'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{sr.specifications || 'Standard manufacturer specifications'}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-emerald-100">
                      <span className="text-[11px] text-slate-600 font-mono">{sr.contactName || sr.userEmail}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateSourcingStatus(sr.id, 'quoted')}
                          className="px-3 py-1 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 rounded-lg text-[10px] font-bold"
                        >
                          Mark Quoted
                        </button>
                        <button
                          onClick={() => handleUpdateSourcingStatus(sr.id, 'delivered')}
                          className="px-3 py-1 bg-purple-700 hover:bg-purple-600 text-white rounded-lg text-[10px] font-bold"
                        >
                          Delivered
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Crypto OTC Escrow Swaps */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                Crypto OTC Live Escrow Swaps ({cryptoSwaps.length})
              </h4>
              <span className="text-[11px] font-bold text-emerald-800 bg-white border border-emerald-300 px-3 py-1 rounded-full">
                Confirms credit Profile Wallet first before Bank Cash Out
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">Swap ID / User</th>
                    <th className="p-3">Asset & TxHash</th>
                    <th className="p-3">Rate & Payout</th>
                    <th className="p-3">Linked Wallet & Bank</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Escrow Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {cryptoSwaps.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-6 text-slate-500">No live crypto escrow swaps recorded yet.</td></tr>
                  ) : (
                    [...cryptoSwaps]
                      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
                      .map((swap) => {
                        const sid = swap.swapId || swap.id;
                        const status = String(swap.status || 'QUOTE_REQUESTED').toUpperCase();
                        const busy = processingSwapId === sid || isProcessing;
                        const canHold = status === 'QUOTE_REQUESTED' || status === 'AWAITING_CRYPTO';
                        const canCredit = !swap.walletCredited && ['QUOTE_REQUESTED', 'AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(status);
                        const canFail = ['QUOTE_REQUESTED', 'AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(status);
                        const canRefund = ['CRYPTO_RECEIVED', 'ESCROW_HELD', 'FAILED'].includes(status);

                        return (
                          <tr key={sid} className="hover:bg-emerald-50/60 align-top">
                            <td className="p-3">
                              <div className="font-mono font-bold text-slate-900">{sid}</div>
                              <div className="text-[11px] text-slate-600">{swap.userEmail || swap.userId}</div>
                              <div className="text-[10px] text-slate-500">
                                {swap.createdAt ? new Date(swap.createdAt).toLocaleString() : ''}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="font-bold text-blue-800">
                                {swap.sendAmount} {swap.sendAsset} ({swap.sendNetwork || swap.sendAsset})
                              </div>
                              {swap.txHash && (
                                <div className="font-mono text-[10px] text-slate-500 break-all max-w-[190px]">
                                  Tx: {swap.txHash}
                                </div>
                              )}
                              {swap.proofScreenshot && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewProofSwap(swap)}
                                  className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 hover:text-purple-900 underline"
                                >
                                  View Screenshot
                                </button>
                              )}
                            </td>
                            <td className="p-3 font-mono">
                              <div className="text-[11px] text-slate-600">
                                1 {swap.sendAsset} = {Number(swap.rate || 0).toLocaleString()} {swap.receiveFiat}
                              </div>
                              <div className="font-bold text-emerald-700">
                                {Number(swap.totalPayout || 0).toLocaleString()} {swap.receiveFiat}
                              </div>
                              {swap.walletCredited && (
                                <div className="text-[10px] text-emerald-700 font-bold uppercase">
                                  Wallet Credited
                                </div>
                              )}
                            </td>
                            <td className="p-3 text-[11px] text-slate-600 space-y-1">
                              <div>Wallet: <span className="font-mono text-slate-900">{swap.walletAddressUsed || 'None'}</span></div>
                              <div>Bank: <span className="font-mono text-slate-900">{swap.payoutBankUsed || 'None'}</span></div>
                            </td>
                            <td className="p-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                status === 'COMPLETED' || status === 'PAYOUT_SENT'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : status === 'FAILED' || status === 'REFUNDED'
                                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                                  : status === 'ESCROW_HELD' || status === 'CRYPTO_RECEIVED'
                                  ? 'bg-sky-100 text-blue-800 border-sky-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300'
                              }`}>
                                {status}
                              </span>
                            </td>
                            <td className="p-3 text-right space-x-1 space-y-1">
                              {canHold && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => triggerAdminSwapAction(sid, 'HOLD_ESCROW')}
                                  className="px-2.5 py-1 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 text-purple-900 border border-purple-300 rounded-lg text-[10px] font-bold"
                                >
                                  Hold Escrow
                                </button>
                              )}
                              {canCredit && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => triggerAdminSwapAction(sid, 'CONFIRM_AND_CREDIT')}
                                  className="px-2.5 py-1 bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white rounded-lg text-[10px] font-bold"
                                >
                                  Confirm & Credit Wallet
                                </button>
                              )}
                              {canFail && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => triggerAdminSwapAction(sid, 'MARK_FAILED')}
                                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-lg text-[10px] font-bold"
                                >
                                  Mark Failed
                                </button>
                              )}
                              {canRefund && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => triggerAdminSwapAction(sid, 'REFUND')}
                                  className="px-2.5 py-1 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 text-purple-900 border border-purple-300 rounded-lg text-[10px] font-bold"
                                >
                                  Refund
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>

            {previewProofSwap && (
              <div className="fixed inset-0 z-50 bg-blue-950/75 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
                  <div className="bg-emerald-700 text-white px-5 py-4 flex items-center justify-between">
                    <h5 className="text-sm font-black uppercase">
                      Swap Proof • {previewProofSwap.swapId || previewProofSwap.id}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setPreviewProofSwap(null)}
                      className="px-3 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 text-xs font-bold text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="p-5 space-y-4">
                    {previewProofSwap.txHash && (
                      <p className="text-xs font-mono text-slate-800 bg-white border border-emerald-200 rounded-xl p-3 break-all">
                        TxHash: {previewProofSwap.txHash}
                      </p>
                    )}
                    {previewProofSwap.proofScreenshot && (
                      <img
                        src={previewProofSwap.proofScreenshot}
                        alt="Crypto transfer proof screenshot"
                        className="w-full max-h-[60vh] object-contain rounded-xl border border-emerald-200 bg-white"
                      />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Crypto OTC Terminal Conversions */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <h4 className="text-base font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-700" />
              Crypto OTC Currency Swaps ({cryptoConversions.length})
            </h4>
            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">User</th>
                    <th className="p-3">Crypto Sold</th>
                    <th className="p-3">Agreed Rate</th>
                    <th className="p-3">Payout Due (NGN)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {cryptoConversions.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-6 text-slate-500">No crypto OTC swaps yet.</td></tr>
                  ) : (
                    cryptoConversions.map(cc => (
                      <tr key={cc.id} className="hover:bg-emerald-50/60">
                        <td className="p-3 font-mono text-slate-900 font-semibold">{cc.userEmail || cc.userId}</td>
                        <td className="p-3 font-bold text-amber-800">{cc.cryptoAmount} {cc.cryptoSymbol || 'USDT'}</td>
                        <td className="p-3 font-mono">₦{(cc.rate || 0).toLocaleString()}</td>
                        <td className="p-3 font-mono font-bold text-emerald-700">₦{(cc.payoutNaira || 0).toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            cc.status === 'completed' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}>
                            {cc.status || 'PENDING'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {cc.status !== 'completed' && (
                            <button
                              onClick={() => handleUpdateCryptoStatus(cc.id, 'completed')}
                              className="px-3 py-1 bg-purple-700 hover:bg-purple-600 text-white rounded-lg text-[10px] font-bold"
                            >
                              Approve Payout
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Money Exchange Conversions */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <h4 className="text-base font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-emerald-700" />
              Money Exchange Conversions ({moneyExchanges.length})
            </h4>
            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">User</th>
                    <th className="p-3">Conversion</th>
                    <th className="p-3">Rate / Fee</th>
                    <th className="p-3">Payout Method</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {moneyExchanges.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-6 text-slate-500">No money exchange conversions logged yet.</td></tr>
                  ) : (
                    moneyExchanges.map(mx => (
                      <tr key={mx.id} className="hover:bg-emerald-50/60">
                        <td className="p-3 font-mono text-slate-900 font-semibold">{mx.userEmail || mx.userId || 'Guest'}</td>
                        <td className="p-3 font-bold text-emerald-700">
                          {Number(mx.sourceAmount || 0).toLocaleString()} {mx.sourceCurrency || 'NGN'} → {Number(mx.targetAmount || 0).toLocaleString()} {mx.targetCurrency || 'USD'}
                        </td>
                        <td className="p-3 font-mono text-slate-700">
                          {mx.rate ? mx.rate : 'Live Spot'}
                        </td>
                        <td className="p-3 uppercase font-bold text-purple-800">{mx.payoutType || 'wallet'}</td>
                        <td className="p-3">
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-[10px] font-bold uppercase">
                            {mx.status || 'completed'}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono text-[11px] text-slate-500">
                          {mx.createdAt?.toDate ? mx.createdAt.toDate().toLocaleDateString() : 'Today'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. SUB-VIEW: EDUCATION HUB & CBT TERMINAL */}
      {selectedHubTab === 'education' && (
        <div className="space-y-6">
          {/* JAMB CBT Mock Candidate Logs */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    JAMB CBT Examination Terminal ({jambCandidates.length} Candidates)
                  </h4>
                  <p className="text-xs text-slate-600">Standardized 400-mark mock practice sessions & analytics</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">CBT Score</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {jambCandidates.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-6 text-slate-500">No mock candidates completed yet.</td></tr>
                  ) : (
                    jambCandidates.map(jc => (
                      <tr key={jc.id} className="hover:bg-emerald-50/60">
                        <td className="p-3 font-bold text-slate-900">{jc.fullName || jc.email}</td>
                        <td className="p-3">{jc.subject || 'All Subjects'}</td>
                        <td className="p-3 font-mono font-black text-blue-700">{jc.score || 0} / 400</td>
                        <td className="p-3">
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold rounded-full">
                            VERIFIED
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono text-slate-500">
                          {jc.createdAt?.toDate ? jc.createdAt.toDate().toLocaleDateString() : 'Today'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* WAEC Scratch Cards Inventory */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-700" />
              WAEC Result Scratch Card Inventory & Sales ({waecCards.length} PINs)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
              <div className="bg-white p-4 rounded-xl border border-emerald-200">
                <p className="text-[10px] text-emerald-800 uppercase font-bold">Total PINs In Vault</p>
                <p className="text-2xl font-black text-slate-900">{waecCards.length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-200">
                <p className="text-[10px] text-emerald-800 uppercase font-bold">Purchased / Dispensed</p>
                <p className="text-2xl font-black text-emerald-700">{waecCards.filter(c => c.status === 'used').length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-200">
                <p className="text-[10px] text-emerald-800 uppercase font-bold">Unit Price</p>
                <p className="text-2xl font-black text-blue-700">₦3,500</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. SUB-VIEW: MARKETPLACE & ADS */}
      {selectedHubTab === 'marketplace_ads' && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-emerald-200">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-emerald-700" />
                Modern & Fairly Used Marketplace & Advertising Console
              </h3>
              <p className="text-xs text-slate-600">
                Oversight over products, advertisements, seller inquiries and order fulfillment
              </p>
            </div>

            {/* Sub-tab pills */}
            <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-emerald-200">
              <button
                onClick={() => setEcosystemContentTab('ads')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  ecosystemContentTab === 'ads' ? 'bg-purple-700 text-white shadow-sm' : 'text-purple-900 hover:bg-purple-100'
                }`}
              >
                Ads ({adListings.length + ads.length})
              </button>
              <button
                onClick={() => setEcosystemContentTab('market')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  ecosystemContentTab === 'market' ? 'bg-purple-700 text-white shadow-sm' : 'text-purple-900 hover:bg-purple-100'
                }`}
              >
                Catalog ({marketProducts.length})
              </button>
              <button
                onClick={() => setEcosystemContentTab('orders')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  ecosystemContentTab === 'orders' ? 'bg-purple-700 text-white shadow-sm' : 'text-purple-900 hover:bg-purple-100'
                }`}
              >
                Orders ({marketOrders.length})
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-emerald-700" />
            <input
              type="text"
              placeholder="Search products or ads by title, seller, category, status..."
              value={contentSearchQuery}
              onChange={(e) => setContentSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-emerald-300 rounded-xl text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          {/* Render Ads */}
          {ecosystemContentTab === 'ads' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...adListings, ...ads]
                .filter(ad => {
                  if (!contentSearchQuery) return true;
                  const q = contentSearchQuery.toLowerCase();
                  return (ad.title || '').toLowerCase().includes(q) ||
                         (ad.sellerEmail || ad.userEmail || '').toLowerCase().includes(q) ||
                         (ad.category || '').toLowerCase().includes(q);
                })
                .map((ad, idx) => (
                  <div key={ad.id || idx} className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="px-2.5 py-0.5 bg-purple-100 text-purple-800 border border-purple-300 text-[10px] font-bold uppercase rounded-full">
                          {ad.category || 'AD CAMPAIGN'}
                        </span>
                        <h5 className="text-sm font-black text-slate-900 mt-1.5">{ad.title || 'Untitled Ad'}</h5>
                      </div>
                      <span className="font-mono font-bold text-emerald-700 text-sm tabular-nums">
                        ${(ad.price || ad.budget || 0).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{ad.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-100">
                      <span className="text-[11px] text-slate-600">{ad.sellerEmail || ad.userEmail || 'System'}</span>
                      <div className="flex items-center gap-2">
                        {ad.status !== 'sold_out' ? (
                          <button
                            onClick={() => handleUpdateContentStatus('ad_listings', ad.id, 'sold_out')}
                            disabled={isProcessing}
                            className="px-3 py-1 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 rounded-lg text-[10px] font-bold"
                          >
                            Mark Sold Out
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateContentStatus('ad_listings', ad.id, 'active')}
                            disabled={isProcessing}
                            className="px-3 py-1 bg-purple-700 hover:bg-purple-600 text-white rounded-lg text-[10px] font-bold"
                          >
                            Reactivate
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteContentItem('ad_listings', ad.id)}
                          disabled={isProcessing}
                          className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[10px] font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Render Products */}
          {ecosystemContentTab === 'market' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {marketProducts
                .filter(p => {
                  if (!contentSearchQuery) return true;
                  const q = contentSearchQuery.toLowerCase();
                  return (p.title || p.name || '').toLowerCase().includes(q) ||
                         (p.vendorEmail || '').toLowerCase().includes(q);
                })
                .map((prod, idx) => (
                  <div key={prod.id || idx} className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold uppercase rounded-full">
                          {prod.category || 'CATALOG'}
                        </span>
                        <h5 className="text-sm font-black text-slate-900 mt-1.5">{prod.title || prod.name}</h5>
                      </div>
                      <span className="font-mono font-bold text-emerald-700 text-sm tabular-nums">
                        ₦{(prod.price || 0).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{prod.description}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-emerald-100">
                      <span className="text-[11px] text-slate-600">Vendor: {prod.vendorName || prod.vendorEmail}</span>
                      <button
                        onClick={() => handleDeleteContentItem('market_products', prod.id)}
                        disabled={isProcessing}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[10px] font-bold"
                      >
                        Delete Product
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Render Orders */}
          {ecosystemContentTab === 'orders' && (
            <div className="overflow-x-auto no-scrollbar bg-white border border-emerald-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700 tabular-nums">
                <thead className="bg-emerald-100 text-[10px] font-black uppercase text-emerald-900 border-b border-emerald-200">
                  <tr>
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Product</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {marketOrders.map(mo => (
                    <tr key={mo.id} className="hover:bg-emerald-50/60">
                      <td className="p-3 font-mono font-bold text-slate-900">{mo.id}</td>
                      <td className="p-3">{mo.buyerEmail || mo.customerName}</td>
                      <td className="p-3">{mo.productTitle || 'Market Goods'}</td>
                      <td className="p-3 font-mono font-bold text-emerald-700">
                        ₦{(mo.totalPrice || mo.amountCharged || 0).toLocaleString()}
                      </td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold rounded-full">
                          {mo.status || 'COMPLETED'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 9. SUB-VIEW: SERVICE CORPS, LOANS & CSCC */}
      {selectedHubTab === 'corps_loans_cscc' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 tabular-nums">
            {/* Service Corps Overview */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase">Service Corps Artisans</h4>
                  <p className="text-xs text-slate-600">{serviceProviders.length} registered artisan pros</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-emerald-200 bg-white rounded-xl p-3 border border-emerald-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Total Client Jobs:</span>
                  <span className="font-bold text-slate-900">{serviceRequests.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Active Requests:</span>
                  <span className="font-bold text-amber-700">{serviceRequests.filter(s => s.status === 'pending').length}</span>
                </div>
              </div>
            </div>

            {/* HEPIHANDS Loans Overview */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase">HEPIHANDS Loans</h4>
                  <p className="text-xs text-slate-600">Microfinance collateral financing</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-emerald-200 bg-white rounded-xl p-3 border border-emerald-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Active Loans:</span>
                  <span className="font-bold text-slate-900">{loans.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Pending Applications:</span>
                  <span className="font-bold text-purple-700">{loanApplications.filter(l => l.status === 'pending').length}</span>
                </div>
              </div>
            </div>

            {/* CSCC Community Savings */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase">CSCC Savings Clusters</h4>
                  <p className="text-xs text-slate-600">Rotating communal thrift cycles</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-emerald-200 bg-white rounded-xl p-3 border border-emerald-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Active Clusters:</span>
                  <span className="font-bold text-slate-900">{csccGroups.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Rotation Cycle:</span>
                  <span className="font-bold text-blue-700">10 Days</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10. SUB-VIEW: DOMAINHUB, ZOOM & MINING */}
      {selectedHubTab === 'domains_tech' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 tabular-nums">
            {/* DomainHub */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase">DomainHub Registrars</h4>
                  <p className="text-xs text-slate-600">{domainOrders.length} domain name orders</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-emerald-200 bg-white rounded-xl p-3 border border-emerald-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Gross Registration:</span>
                  <span className="font-bold text-emerald-700">${domainOrders.reduce((acc, o) => acc + (o.amountCharged || 0), 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Active Sellers:</span>
                  <span className="font-bold text-slate-900">{domainSellers.length}</span>
                </div>
              </div>
            </div>

            {/* EFADO Zoom & Partners */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Tv className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase">Zoom & Affiliates</h4>
                  <p className="text-xs text-slate-600">{zoomSubscriptions.length} enterprise licenses</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-emerald-200 bg-white rounded-xl p-3 border border-emerald-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Partner Applications:</span>
                  <span className="font-bold text-purple-700">{partnerApplications.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Live Encrypted Classes:</span>
                  <span className="font-bold text-slate-900">{liveBroadcastClasses.length}</span>
                </div>
              </div>
            </div>

            {/* Mining Core */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-700 text-white rounded-xl">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase">Mining Core & Quizzes</h4>
                  <p className="text-xs text-slate-600">Proof-of-dwell telemetry & trivia</p>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-emerald-200 bg-white rounded-xl p-3 border border-emerald-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Active Workers:</span>
                  <span className="font-bold text-slate-900">{users.filter(u => (u.miningWallet || 0) > 0).length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Money Quizzes:</span>
                  <span className="font-bold text-amber-700">{quizSessions.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
