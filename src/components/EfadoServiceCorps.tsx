import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  Hammer,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Star,
  UserPlus,
  Wallet
} from 'lucide-react';
import { UserProfile } from '../types';
import type {
  ServiceCorpsSection,
  ServiceCorpsWorker,
  SkillCategoryGroup
} from '../types/serviceCorps';
import {
  fetchMyWorkerProfile,
  fetchServiceCorpsAlerts,
  fetchServiceCorpsSkills,
  formatNaira,
  pingWorkerPresence,
  searchServiceCorpsWorkers,
  verifyServiceCorpsPayment
} from './service-corps/serviceCorpsApi';
import {
  SERVICE_CORPS_LOCATIONS_SUGGESTIONS,
  SERVICE_CORPS_SKILL_GROUPS
} from './service-corps/ServiceCorpsSkillCatalog';
import { ServiceCorpsRegistrationModal } from './service-corps/ServiceCorpsRegistrationModal';
import { ServiceCorpsWorkerDetailAndBooking } from './service-corps/ServiceCorpsWorkerDetailAndBooking';
import { ServiceCorpsJobsSection } from './service-corps/ServiceCorpsJobsSection';
import { ActivityTab, ServiceCorpsActivityHub } from './service-corps/ServiceCorpsActivityHub';

interface EfadoServiceCorpsProps {
  user: UserProfile;
  onClose: () => void;
  onOpenMining?: () => void;
  onNavigate?: (hub: any, subview?: any) => void;
}

type MainSectionTab = 'ARTISAN' | 'FREELANCER' | 'JOBS';

export const EfadoServiceCorps: React.FC<EfadoServiceCorpsProps> = ({
  user,
  onClose,
  onOpenMining
}) => {
  const [activeSection, setActiveSection] = useState<MainSectionTab>('ARTISAN');
  const [viewMode, setViewMode] = useState<'DIRECTORY' | 'WORKER_DETAIL' | 'ACTIVITY'>('DIRECTORY');
  const [activityTab, setActivityTab] = useState<ActivityTab>('CUSTOMER_ORDERS');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  // Workers + Skills Catalog
  const [workers, setWorkers] = useState<ServiceCorpsWorker[]>([]);
  const [loadingWorkers, setLoadingWorkers] = useState(true);
  const [skillGroups, setSkillGroups] = useState<SkillCategoryGroup[]>(SERVICE_CORPS_SKILL_GROUPS);
  const [customSkills, setCustomSkills] = useState<Array<{ skill: string; section: ServiceCorpsSection }>>([]);

  // Filters
  const [searchQ, setSearchQ] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // User Worker Profile, Wallet & Alerts
  const [myWorker, setMyWorker] = useState<ServiceCorpsWorker | null>(null);
  const [walletBalanceNgn, setWalletBalanceNgn] = useState<number>(0);
  const [alertsCount, setAlertsCount] = useState<number>(0);

  // Modals & Selected Worker
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [selectedWorkerPreview, setSelectedWorkerPreview] = useState<ServiceCorpsWorker | null>(null);

  // Toast
  const [toast, setToast] = useState<{ msg: string; tone: 'info' | 'error' } | null>(null);

  const showToast = (msg: string, tone: 'info' | 'error' = 'info') => {
    setToast({ msg, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 5000);
  };

  const refreshWalletBalance = async () => {
    if (!user?.uid) return;
    try {
      const res = await fetch(`/api/wallet/balance/${encodeURIComponent(user.uid)}`);
      if (res.ok) {
        const data = await res.json();
        setWalletBalanceNgn(Number(data?.depositBalanceNgn ?? data?.balanceNgn ?? 0));
      }
    } catch {
      // keep existing
    }
  };

  const loadSkillsCatalog = async () => {
    try {
      const res = await fetchServiceCorpsSkills();
      if (res.groups?.length) setSkillGroups(res.groups);
      setCustomSkills(res.customSkills || []);
    } catch {
      // fallback already set
    }
  };

  const loadWorkers = async (overrides?: {
    section?: ServiceCorpsSection;
    skill?: string;
    location?: string;
    q?: string;
    verified?: boolean;
  }) => {
    const sec = overrides?.section ?? (activeSection === 'FREELANCER' ? 'FREELANCER' : 'ARTISAN');
    setLoadingWorkers(true);
    try {
      const res = await searchServiceCorpsWorkers({
        section: sec,
        skill: overrides?.skill !== undefined ? overrides.skill : selectedSkill,
        location: overrides?.location !== undefined ? overrides.location : locationFilter,
        q: overrides?.q !== undefined ? overrides.q : searchQ,
        verifiedOnly: overrides?.verified !== undefined ? overrides.verified : verifiedOnly
      });
      setWorkers(res.workers || []);
    } catch (err: any) {
      showToast(err?.message || 'Could not search Service Corps workers.', 'error');
    } finally {
      setLoadingWorkers(false);
    }
  };

  const loadUserContext = async () => {
    if (!user?.uid) return;
    try {
      const [meRes, alertsRes] = await Promise.all([
        fetchMyWorkerProfile().catch(() => null),
        fetchServiceCorpsAlerts().catch(() => null)
      ]);
      if (meRes?.worker) {
        setMyWorker(meRes.worker);
        pingWorkerPresence().catch(() => {});
      }
      if (alertsRes?.alerts) {
        setAlertsCount(alertsRes.alerts.filter((a) => !a.read).length || alertsRes.alerts.length);
      }
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadSkillsCatalog();
    refreshWalletBalance();
    loadUserContext();

    // Check URL deep-links: ?scWorker=... or Paystack return ?service_corps_order=...&reference=...
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const deepWorker = params.get('scWorker');
      const payRef = params.get('reference') || params.get('trxref');
      const payOrder = params.get('service_corps_order');

      if (payOrder && payRef) {
        verifyServiceCorpsPayment(payRef)
          .then((res) => {
            showToast('EFADO Escrow Payment confirmed!');
            refreshWalletBalance();
            if (res.order?.workerId) {
              setSelectedWorkerId(res.order.workerId);
              setViewMode('WORKER_DETAIL');
            }
          })
          .catch((err) => showToast(err?.message || 'Payment verification check failed.', 'error'));
      } else if (deepWorker) {
        setSelectedWorkerId(deepWorker);
        setViewMode('WORKER_DETAIL');
      }
    }
  }, [user?.uid]);

  useEffect(() => {
    if (activeSection === 'ARTISAN' || activeSection === 'FREELANCER') {
      loadWorkers({ section: activeSection });
    }
  }, [activeSection]);

  const currentSectionForFilter: ServiceCorpsSection = activeSection === 'FREELANCER' ? 'FREELANCER' : 'ARTISAN';
  const sectionGroups = skillGroups.filter((g) => g.section === currentSectionForFilter);
  const sectionCustomSkills = customSkills.filter((c) => c.section === currentSectionForFilter);

  const openWorkerProfile = (worker: ServiceCorpsWorker) => {
    setSelectedWorkerPreview(worker);
    setSelectedWorkerId(worker.id);
    setViewMode('WORKER_DETAIL');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FDF2F8] via-[#FAF5FF] to-[#FDF2F8] text-black flex flex-col">
      {/* ROYAL BLUE TOP HEADER */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] text-white shadow-md">
        <div className="max-w-[1220px] mx-auto px-3 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white shrink-0"
              aria-label="Back to EFADO Hub"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black tracking-tight">EFADO Service Corps</h1>
                <span className="px-2 py-0.5 rounded-lg bg-[#F59E0B] text-black text-[10px] font-black">
                  ESCROW SHIELD
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-blue-100 font-medium">
                Hire Artisans, Online Freelancers &amp; Find Real Office Jobs · LinkedIn for Hand Work
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-white/15 text-xs font-black flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span className="tabular-nums">{formatNaira(walletBalanceNgn)}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setActivityTab('CUSTOMER_ORDERS');
                setViewMode('ACTIVITY');
              }}
              className="px-3.5 py-2 rounded-xl bg-white text-black text-xs font-black flex items-center gap-1.5 shadow-sm hover:bg-purple-50"
            >
              <Bell className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Activity &amp; Chats</span>
              {alertsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#EC4899] text-white text-[10px] font-black">
                  {alertsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black flex items-center gap-1.5 shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{myWorker ? 'Edit My Profile' : 'Register as Worker'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* TOAST BANNER */}
      {toast && (
        <div className="max-w-[1220px] w-full mx-auto px-3 sm:px-6 pt-3">
          <div
            className={`px-4 py-3 rounded-2xl border text-xs font-black flex items-center justify-between gap-2 shadow-sm ${
              toast.tone === 'error'
                ? 'bg-red-50 border-red-300 text-[#DC2626]'
                : 'bg-green-50 border-green-300 text-[#16A34A]'
            }`}
          >
            <span>{toast.msg}</span>
            <button type="button" onClick={() => setToast(null)} className="text-black/60 font-black">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* VIEW: WORKER DETAIL + CHAT + NEGOTIATION LOCK + ESCROW + FACE/CODE */}
      {viewMode === 'WORKER_DETAIL' && selectedWorkerId ? (
        <ServiceCorpsWorkerDetailAndBooking
          workerId={selectedWorkerId}
          initialWorker={selectedWorkerPreview}
          user={user}
          walletBalanceNgn={walletBalanceNgn}
          onBack={() => {
            setViewMode('DIRECTORY');
            loadWorkers();
          }}
          onRefreshWallet={refreshWalletBalance}
          onOrderUpdated={() => loadUserContext()}
          showToast={showToast}
        />
      ) : viewMode === 'ACTIVITY' ? (
        /* VIEW: ACTIVITY HUB (CUSTOMER HIRES, WORKER JOBS + SECRET CODES, CHATS, ALERTS) */
        <ServiceCorpsActivityHub
          user={user}
          initialTab={activityTab}
          initialThreadId={selectedThreadId}
          onBack={() => {
            setViewMode('DIRECTORY');
            setSelectedThreadId(null);
            loadUserContext();
          }}
          onOpenWorker={(wId) => {
            setSelectedWorkerPreview(null);
            setSelectedWorkerId(wId);
            setViewMode('WORKER_DETAIL');
          }}
          onRefreshWallet={refreshWalletBalance}
          showToast={showToast}
        />
      ) : (
        /* VIEW: MAIN 3-SECTION DIRECTORY */
        <main className="max-w-[1220px] w-full mx-auto px-3 sm:px-6 py-5 space-y-5 flex-1">
          {/* 3 SECTION CARDS SWITCHER */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedSkill('all');
                setActiveSection('ARTISAN');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 shadow-sm ${
                activeSection === 'ARTISAN'
                  ? 'border-[#2563EB] bg-gradient-to-r from-purple-100/90 via-white to-pink-100/90'
                  : 'border-pink-200 bg-white hover:border-[#2563EB]'
              }`}
            >
              <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Hammer className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-black text-[#2563EB] uppercase">Section 1</div>
                <div className="text-xs sm:text-sm font-black text-black">Hire Artisans &amp; Home Services</div>
                <div className="text-[11px] text-black/65">Plumber, Electrician, Mechanic, Farmer, Tailor</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedSkill('all');
                setActiveSection('FREELANCER');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 shadow-sm ${
                activeSection === 'FREELANCER'
                  ? 'border-[#7C3AED] bg-gradient-to-r from-purple-100/90 via-white to-pink-100/90'
                  : 'border-pink-200 bg-white hover:border-[#7C3AED]'
              }`}
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-black text-[#7C3AED] uppercase">Section 2</div>
                <div className="text-xs sm:text-sm font-black text-black">Hire Freelancers Online</div>
                <div className="text-[11px] text-black/65">Web Dev, Designer, Video Editor, Writer</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('JOBS')}
              className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 shadow-sm ${
                activeSection === 'JOBS'
                  ? 'border-[#F59E0B] bg-gradient-to-r from-amber-50 via-white to-pink-100/90'
                  : 'border-pink-200 bg-white hover:border-[#F59E0B]'
              }`}
            >
              <div className="w-11 h-11 rounded-2xl bg-[#F59E0B] text-black flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-black text-[#D97706] uppercase">Section 3</div>
                <div className="text-xs sm:text-sm font-black text-black">Find Office &amp; Company Jobs</div>
                <div className="text-[11px] text-black/65">Verified Vacancies · Auto-Send CV Free</div>
              </div>
            </button>
          </div>

          {activeSection === 'JOBS' ? (
            <ServiceCorpsJobsSection
              user={user}
              myWorkerProfile={myWorker}
              onOpenChatThread={(threadId) => {
                setSelectedThreadId(threadId);
                setActivityTab('CHATS');
                setViewMode('ACTIVITY');
              }}
              showToast={showToast}
            />
          ) : (
            <div className="space-y-5">
              {/* REAL BACKEND SEARCH + LOCATION + CLICKABLE SKILL PICKER */}
              <div className="bg-white rounded-3xl border border-pink-200 p-4 sm:p-5 space-y-4 shadow-sm">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadWorkers();
                  }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
                >
                  <div className="sm:col-span-5 relative">
                    <Search className="w-4 h-4 text-black/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      placeholder={`Search ${activeSection === 'FREELANCER' ? 'freelancer skill or name' : 'artisan skill, trade or name'}...`}
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-pink-200 text-xs sm:text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  <div className="sm:col-span-4 relative">
                    <MapPin className="w-4 h-4 text-[#EC4899] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      list="sc-locations-list"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      placeholder="Location (Warri, Lagos, Village, Remote...)"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-pink-200 text-xs sm:text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                    />
                    <datalist id="sc-locations-list">
                      {SERVICE_CORPS_LOCATIONS_SUGGESTIONS.map((loc) => (
                        <option key={loc} value={loc} />
                      ))}
                    </datalist>
                  </div>

                  <div className="sm:col-span-3 flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black shadow-sm"
                    >
                      Search Workers
                    </button>
                    {(searchQ || locationFilter || selectedSkill !== 'all' || verifiedOnly) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQ('');
                          setLocationFilter('');
                          setSelectedSkill('all');
                          setVerifiedOnly(false);
                          loadWorkers({ q: '', location: '', skill: 'all', verified: false });
                        }}
                        className="px-3 py-2.5 rounded-xl bg-purple-50 border border-pink-200 text-xs font-black"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </form>

                {/* CLICKABLE SKILL FILTER STRIP (URBAN + RURAL + LOCAL + WORLD) */}
                <div className="space-y-2.5 pt-2 border-t border-pink-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-black">
                      Click Skill to Filter Live ({activeSection === 'ARTISAN' ? 'Artisans & Hand Work' : 'Online Freelancers'})
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={verifiedOnly}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setVerifiedOnly(val);
                            loadWorkers({ verified: val });
                          }}
                          className="rounded border-pink-300 text-[#2563EB]"
                        />
                        <span>Verified Only</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowRegisterModal(true)}
                        className="text-xs font-black text-[#7C3AED] hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add My Skill / Profile
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSkill('all');
                        loadWorkers({ skill: 'all' });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-colors ${
                        selectedSkill === 'all'
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-purple-50 text-black border-pink-200'
                      }`}
                    >
                      All {activeSection === 'ARTISAN' ? 'Artisans' : 'Freelancers'}
                    </button>

                    {sectionGroups.flatMap((g) => g.skills).concat(sectionCustomSkills.map((c) => c.skill)).map((sk) => {
                      const active = selectedSkill === sk;
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => {
                            setSelectedSkill(sk);
                            loadWorkers({ skill: sk });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                              : 'bg-gradient-to-r from-purple-50 to-pink-50 text-black border-pink-200 hover:border-[#2563EB]'
                          }`}
                        >
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ESCROW GUARANTEE STRIP */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white rounded-2xl border border-pink-200 p-3.5 flex items-center gap-3">
                  <Lock className="w-5 h-5 text-[#2563EB] shrink-0" />
                  <div className="text-xs">
                    <div className="font-black">Price Lock + Privacy Shield</div>
                    <div className="text-black/65">Phone hidden until Escrow payment; agreed price cannot change.</div>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-pink-200 p-3.5 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <div className="text-xs">
                    <div className="font-black">Face + 6-Digit Arrival Code</div>
                    <div className="text-black/65">Match worker face &amp; code before work starts. After Photo unlocks release.</div>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-pink-200 p-3.5 flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#F59E0B] shrink-0" />
                  <div className="text-xs">
                    <div className="font-black">7-Day Guarantee + SOS + 30/40/30</div>
                    <div className="text-black/65">Pay 100% Escrow or 30/40/30 milestones. Money held safely by EFADO.</div>
                  </div>
                </div>
              </div>

              {/* WORKERS GRID (REAL BACKEND RESULTS ONLY) */}
              {loadingWorkers ? (
                <div className="bg-white rounded-3xl border border-pink-200 p-10 text-center">
                  <Loader2 className="w-7 h-7 animate-spin text-[#2563EB] mx-auto mb-2" />
                  <p className="text-xs font-bold text-black/65">Searching EFADO Service Corps directory...</p>
                </div>
              ) : workers.length === 0 ? (
                <div className="bg-white rounded-3xl border border-pink-200 p-10 text-center space-y-3">
                  <Briefcase className="w-10 h-10 text-[#7C3AED] mx-auto" />
                  <h3 className="text-base font-black text-black">
                    No Registered {activeSection === 'ARTISAN' ? 'Artisans' : 'Freelancers'} Found for This Filter Yet
                  </h3>
                  <p className="text-xs text-black/65 max-w-md mx-auto">
                    EFADO displays only real, registered Service Corps profiles saved in our database — zero fake profiles. Register your skill now to go live!
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black shadow"
                  >
                    Register &amp; Publish My Profile Now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {workers.map((worker) => (
                    <div
                      key={worker.id}
                      className="bg-white rounded-3xl border border-pink-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div>
                        {/* Card Top Purple-Pink Header Strip */}
                        <div className="h-14 bg-gradient-to-r from-[#7C3AED]/15 via-pink-100 to-[#2563EB]/15 px-4 flex items-center justify-between">
                          <span className="text-[11px] font-black text-[#7C3AED]">{worker.efadoId}</span>
                          <div className="flex items-center gap-1.5">
                            {worker.verified && (
                              <span className="px-2 py-0.5 rounded-lg bg-[#F59E0B] text-black text-[10px] font-black inline-flex items-center gap-1">
                                <BadgeCheck className="w-3 h-3" /> Verified
                              </span>
                            )}
                            {worker.online && (
                              <span className="px-2 py-0.5 rounded-lg bg-green-100 text-[#16A34A] text-[10px] font-black">
                                ● Online
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="px-4 pb-4 -mt-6 space-y-3">
                          <div className="flex items-end gap-3">
                            <img
                              src={worker.photoUrl || '/efado_logo_192.jpg'}
                              alt={worker.name}
                              className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow bg-purple-50 shrink-0"
                            />
                            <div className="pt-6 min-w-0">
                              <h3 className="text-sm font-black text-black truncate">{worker.name}</h3>
                              <p className="text-xs font-bold text-[#2563EB] truncate">{worker.primarySkill}</p>
                            </div>
                          </div>

                          <p className="text-xs text-black/80 line-clamp-2 font-medium">{worker.headline || worker.about}</p>

                          <div className="flex flex-wrap gap-1.5">
                            {worker.skills.slice(0, 4).map((sk) => (
                              <span
                                key={sk}
                                className="px-2 py-0.5 rounded-lg bg-purple-50 border border-pink-200 text-[10px] font-bold text-black"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-black/75 pt-1">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#EC4899]" />
                              {worker.location.city}, {worker.location.state}
                            </span>
                            <span className="inline-flex items-center gap-1 font-black text-black">
                              <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                              {Number(worker.rating || 5).toFixed(1)} ({worker.jobsCompleted || 0} jobs)
                            </span>
                          </div>

                          <div className="p-2.5 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-pink-200 flex items-center justify-between">
                            <div>
                              <div className="text-[10px] font-bold text-black/60">
                                {worker.pricingUnit.replace('_', ' ')} · {worker.yearsExperience}+ yrs exp
                              </div>
                              <div className="text-base font-black text-[#1D4ED8] tabular-nums">
                                {formatNaira(worker.rateNgn)}
                              </div>
                            </div>
                            <span className="text-[10px] font-black text-[#16A34A] inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" /> 7-Day Guarantee
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openWorkerProfile(worker)}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat &amp; Negotiate Price</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openWorkerProfile(worker)}
                          className="py-2.5 px-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black"
                        >
                          CV &amp; Profile
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* OPTIONAL FOOTER LINK */}
      {onOpenMining && (
        <footer className="max-w-[1220px] w-full mx-auto px-3 sm:px-6 pb-6">
          <div className="bg-white rounded-2xl border border-pink-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-black/75">
              Protected by EFADO Service Corps Escrow · Warri Headquarters, Delta State
            </span>
            <button
              type="button"
              onClick={onOpenMining}
              className="text-xs font-black text-[#2563EB] hover:underline"
            >
              Visit EFADO Mining &amp; Ads →
            </button>
          </div>
        </footer>
      )}

      {/* WORKER / FREELANCER REGISTRATION MODAL */}
      {showRegisterModal && (
        <ServiceCorpsRegistrationModal
          existingWorker={myWorker}
          defaultSection={activeSection === 'FREELANCER' ? 'FREELANCER' : 'ARTISAN'}
          skillGroups={skillGroups}
          customSkills={customSkills}
          userName={user?.displayName || ''}
          userPhone={user?.phoneNumber || ''}
          onSkillAdded={(skill, section) => {
            setCustomSkills((prev) => (prev.some((s) => s.skill === skill) ? prev : [...prev, { skill, section }]));
          }}
          onSaved={(savedWorker) => {
            setMyWorker(savedWorker);
            setShowRegisterModal(false);
            showToast(`Profile live for ${savedWorker.name}! Share link & receive hires.`);
            if (savedWorker.section === 'ARTISAN' || savedWorker.section === 'FREELANCER') {
              setActiveSection(savedWorker.section);
              loadWorkers({ section: savedWorker.section });
            }
          }}
          onClose={() => setShowRegisterModal(false)}
        />
      )}
    </div>
  );
};
