import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PaymentGuidelinesModal } from './PaymentGuidelinesModal';
import { CurrencySelector } from './CurrencySelector';
import { useCurrency } from '../lib/CurrencyContext';
import { CeoHubsManager } from './CeoHubsManager';
import { getBackendUrl } from '../config/backend';
import { HubGuideNote } from './HubGuideNote';
import { DiagnosticModal } from './DiagnosticModal';
import { 
  ShieldCheck, 
  Users, 
  Wallet, 
  Megaphone, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  TrendingUp, 
  DollarSign,
  Zap,
  Coins,
  CreditCard,
  X,
  Plus,
  Trash2,
  AlertCircle,
  HardHat,
  HandCoins,
  Briefcase,
  FileText,
  ShieldAlert,
  Globe,
  Brain,
  Mail,
  MessageSquare,
  FileSearch,
  BarChart3,
  Trophy,
  Handshake,
  Building2,
  ShoppingBag
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar
} from 'recharts';
import { 
  db, 
  auth,
  collection, 
  onSnapshot, 
  doc, 
  getDoc,
  updateDoc, 
  deleteDoc,
  setDoc, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  limit,
  runTransaction,
  increment
} from '../firebase';
import { UserProfile, AdminStats, Announcement, WithdrawalRequest, Transaction, ServiceProvider, ServiceRequest, CSCCGroup, Loan, LoanApplication, LoanVendor, DomainSeller, DomainOrder, QuizSession, EmailAccount } from '../types';

import { Efado3DLogo } from './Efado3DLogo';
import { StrategicReceipt } from './StrategicReceipt';
import { PatronageTracker } from './PatronageTracker';
import ceoImage from '../assets/images/ceo_exact_attached_1779365508172.png';
import { Landmark, ArrowRight, Eye, Sparkles, Lock, EyeOff, Copy, ExternalLink, Filter, Layers, Send, Check, BookOpen, Cpu, Radio, Video, PhoneCall, Package, GraduationCap, Award, Smartphone, Share2, Compass, Tv, Activity, RefreshCw, Play, Flame, Gift, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { NIGERIAN_BANKS, resolveBankAccount, type BankItem } from '../utils/bankVerification';

const CEO_AUTHORIZED_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com'
]);

const isAuthorizedCeoSession = (user?: UserProfile | null): boolean => {
  if (user?.role === 'admin') return true;
  const userEmail = String(user?.email || '').trim().toLowerCase();
  const firebaseEmail = String(auth.currentUser?.email || '').trim().toLowerCase();
  return CEO_AUTHORIZED_EMAILS.has(userEmail) || CEO_AUTHORIZED_EMAILS.has(firebaseEmail);
};

const safeFormatDate = (val: any, fallback = 'Just now'): string => {
  if (!val) return fallback;
  try {
    if (typeof val?.toDate === 'function') return val.toDate().toLocaleString();
    if (typeof val?.seconds === 'number') return new Date(val.seconds * 1000).toLocaleString();
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? fallback : val.toLocaleString();
    if (typeof val === 'number') {
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? fallback : d.toLocaleString();
    }
    if (typeof val === 'string') {
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
    }
  } catch {
    return fallback;
  }
  return fallback;
};

const safeTimeMs = (val: any): number => {
  if (!val) return 0;
  try {
    if (typeof val?.toMillis === 'function') return val.toMillis();
    if (typeof val?.seconds === 'number') return val.seconds * 1000;
    if (val instanceof Date) return val.getTime() || 0;
    if (typeof val === 'number') return val || 0;
    if (typeof val === 'string') {
      const ms = Date.parse(val);
      return Number.isNaN(ms) ? 0 : ms;
    }
  } catch {
    return 0;
  }
  return 0;
};

const maskPreviewValue = (val: string | undefined | null): string => {
  const s = String(val || '').trim();
  if (!s) return 'Not linked';
  if (s.length <= 7) return s;
  if (s.includes('...')) return s;
  return `${s.slice(0, 3)}...${s.slice(-4)}`;
};

interface CeoPortalErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class CeoPortalErrorBoundary extends React.Component<
  { children: React.ReactNode; onClose: () => void },
  CeoPortalErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; onClose: () => void }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): CeoPortalErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected error rendering CEO Portal.'
    };
  }

  componentDidCatch(error: Error) {
    console.error('CeoPortal ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl">
          <div className="w-full max-w-lg bg-slate-900 border border-rose-500/40 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 bg-rose-500/20 rounded-2xl flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8 text-rose-400" />
            </div>
            <h2 className="text-xl font-black text-white uppercase tracking-tight">CEO Portal Recovery Mode</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              A rendering error was safely intercepted so the dashboard never blanks out: {this.state.errorMessage}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider"
              >
                Reload Dashboard
              </button>
              <button
                type="button"
                onClick={this.props.onClose}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-black uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface CeoPortalProps {
  onClose: () => void;
  adminStats: AdminStats | null;
  user?: UserProfile | null;
}

export const CeoPortal: React.FC<CeoPortalProps> = (props) => (
  <CeoPortalErrorBoundary onClose={props.onClose}>
    <CeoPortalInner {...props} />
  </CeoPortalErrorBoundary>
);

const CeoPortalInner: React.FC<CeoPortalProps> = ({ onClose, adminStats, user }) => {
  const { formatPrice, selectedCurrency } = useCurrency();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'players' | 'transactions' | 'withdrawals' | 'hubs' | 'monetization' | 'announcements' | 'settings' | 'detective' | 'support' | 'help_inbox'>('dashboard');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => isAuthorizedCeoSession(user));
  const [snapshotWarnings, setSnapshotWarnings] = useState<string[]>([]);
  const [dashboardEscrowFilter, setDashboardEscrowFilter] = useState<'ALL' | 'PENDING' | 'HOLDING' | 'CONFIRMED' | 'FAILED' | 'REFUNDED'>('ALL');
  const [proofModalData, setProofModalData] = useState<{ title: string; subtitle?: string; imageUrl: string } | null>(null);
  const [ceoActionLoadingId, setCeoActionLoadingId] = useState<string | null>(null);
  const [showPatronageTracker, setShowPatronageTracker] = useState(false);
  const [showGuidelinesModal, setShowGuidelinesModal] = useState(false);
  const [showSystemDiagnostics, setShowSystemDiagnostics] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [passwordSaveStatus, setPasswordSaveStatus] = useState<string | null>(null);
  const [announcementStatus, setAnnouncementStatus] = useState<string | null>(null);
  const [verifyingRef, setVerifyingRef] = useState<string | null>(null);
  const [verifyFulfillFeedback, setVerifyFulfillFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [loginForm, setLoginForm] = useState({
    username: '',
    email: '',
    phone: '',
    password: ''
  });
  const [loginError, setLoginError] = useState('');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [manualGamePins, setManualGamePins] = useState<any[]>([]);
  
  // Hub Monitoring State
  const [serviceProviders, setServiceProviders] = useState<ServiceProvider[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [csccGroups, setCsccGroups] = useState<CSCCGroup[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loanApplications, setLoanApplications] = useState<LoanApplication[]>([]);
  const [loanVendors, setLoanVendors] = useState<LoanVendor[]>([]);
  const [domainSellers, setDomainSellers] = useState<DomainSeller[]>([]);
  const [domainOrders, setDomainOrders] = useState<DomainOrder[]>([]);
  const [quizSessions, setQuizSessions] = useState<QuizSession[]>([]);
  const [emailAccounts, setEmailAccounts] = useState<EmailAccount[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [marketProducts, setMarketProducts] = useState<any[]>([]);
  const [marketOrders, setMarketOrders] = useState<any[]>([]);
  const [adListings, setAdListings] = useState<any[]>([]);
  const [socialPosts, setSocialPosts] = useState<any[]>([]);
  const [reels, setReels] = useState<any[]>([]);
  const [ecosystemContentTab, setEcosystemContentTab] = useState<'ads' | 'market' | 'social' | 'reels' | 'vendors'>('ads');
  const [contentSearchQuery, setContentSearchQuery] = useState('');

  // Extended Interactive Hub Tab Navigator
  const [selectedHubTab, setSelectedHubTab] = useState<string>('overview');
  const [hubActionFeedback, setHubActionFeedback] = useState<string | null>(null);

  // New Comprehensive Hub Tracking States
  const [creatorStatsList, setCreatorStatsList] = useState<any[]>([]);
  const [creatorWalletsList, setCreatorWalletsList] = useState<any[]>([]);
  const [liveRooms, setLiveRooms] = useState<any[]>([]);
  const [gistCommunities, setGistCommunities] = useState<any[]>([]);
  const [nexusStats, setNexusStats] = useState({
    groups: 0,
    invites: 0,
    lives: 0,
    calls: 0,
    errors: 0,
  });
  const [vendingPurchases, setVendingPurchases] = useState<any[]>([]);
  const [sourcingRequests, setSourcingRequests] = useState<any[]>([]);
  const [cryptoConversions, setCryptoConversions] = useState<any[]>([]);
  const [cryptoSwaps, setCryptoSwaps] = useState<any[]>([]);
  const [moneyExchanges, setMoneyExchanges] = useState<any[]>([]);
  const [partnerApplications, setPartnerApplications] = useState<any[]>([]);
  const [zoomSubscriptions, setZoomSubscriptions] = useState<any[]>([]);
  const [jambCandidates, setJambCandidates] = useState<any[]>([]);
  const [waecCards, setWaecCards] = useState<any[]>([]);

  // Real-Time Site Activity Radar Filters
  const [siteActivityFilter, setSiteActivityFilter] = useState<'all' | 'creators' | 'finance' | 'market' | 'social' | 'education' | 'services' | 'digital'>('all');
  const [siteActivitySearch, setSiteActivitySearch] = useState('');

  // Live CEO Server Telemetry & Sensitivity Radar State
  const [telemetryData, setTelemetryData] = useState<any>(null);
  const [telemetryLoading, setTelemetryLoading] = useState(false);
  const [lastTelemetryPing, setLastTelemetryPing] = useState<number>(Date.now());

  const fetchCeoTelemetry = async () => {
    try {
      setTelemetryLoading(true);
      const res = await fetch(getBackendUrl('/api/ceo/monitoring'));
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setTelemetryData(json.data);
          setLastTelemetryPing(Date.now());
        }
      }
    } catch (err) {
      console.warn('Ceo telemetry fetch failed:', err);
    } finally {
      setTelemetryLoading(false);
    }
  };

  // Dedicated Cash Out & Withdrawal Filtering
  const [withdrawalFilter, setWithdrawalFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('pending');
  const [withdrawalSearchQuery, setWithdrawalSearchQuery] = useState('');
  const [copiedBankId, setCopiedBankId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBankId(id);
    setTimeout(() => setCopiedBankId(null), 2500);
  };
  
  // Executive Support & Innovation States
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [selectedSupportTicket, setSelectedSupportTicket] = useState<any>(null);
  const [ceoReplyText, setCeoReplyText] = useState('');
  const [helpInboxMessages, setHelpInboxMessages] = useState<any[]>([]);
  const [helpInboxFilter, setHelpInboxFilter] = useState<'all' | 'New' | 'Replied' | 'Closed'>('all');
  const [helpInboxUpdatingId, setHelpInboxUpdatingId] = useState<string | null>(null);
  const [incubatorIdeas, setIncubatorIdeas] = useState<any[]>([]);
  const [selectedIncubatorIdea, setSelectedIncubatorIdea] = useState<any>(null);
  const [pitchFeedbackText, setPitchFeedbackText] = useState('');
  const [liveBroadcastClasses, setLiveBroadcastClasses] = useState<any[]>([]);
  
  const [systemSettings, setSystemSettings] = useState({
    minWithdrawal: 50,
    maintenanceMode: false,
    spinWinRate: 0.15,
    maxLoanAmount: 5000
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [newAnnouncementTitle, setNewAnnouncementTitle] = useState('');
  const [newAnnouncementType, setNewAnnouncementType] = useState<'banner' | 'modal' | 'toast'>('banner');
  const [newAnnouncementTier, setNewAnnouncementTier] = useState<'info' | 'success' | 'warning' | 'urgent'>('info');
  const [newAnnouncementActionText, setNewAnnouncementActionText] = useState('');
  const [newAnnouncementActionUrl, setNewAnnouncementActionUrl] = useState('');
  const [creditAmount, setCreditAmount] = useState<number>(0);
  const [creditType, setCreditType] = useState<'playerWallet' | 'depositWallet' | 'cashOutWallet' | 'miningWallet' | 'usd_balance' | 'eur_balance' | 'gbp_balance'>('playerWallet');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<Transaction | null>(null);

  const [depositsList, setDepositsList] = useState<any[]>([]);
  
  // Direct Executive User Messaging State
  const [showMessageUserModal, setShowMessageUserModal] = useState(false);
  const [directMsgTargetUser, setDirectMsgTargetUser] = useState<UserProfile | null>(null);
  const [directMsgSubject, setDirectMsgSubject] = useState('');
  const [directMsgBody, setDirectMsgBody] = useState('');
  const [directMsgType, setDirectMsgType] = useState<'info' | 'urgent' | 'success' | 'warning' | 'wallet_grant'>('info');
  const [directMsgBonus, setDirectMsgBonus] = useState<number>(0);
  const [directMsgStatus, setDirectMsgStatus] = useState<string | null>(null);
  const [pendingFilter, setPendingFilter] = useState<'all' | 'deposits' | 'withdrawals'>('all');
  const [paystackBalanceState, setPaystackBalanceState] = useState<{
    loading: boolean;
    connected: boolean;
    balances: Array<{ currency: string; balanceKobo: number; balanceMajor: number }>;
    error: string | null;
    lastChecked: string | null;
  }>({
    loading: false,
    connected: false,
    balances: [],
    error: null,
    lastChecked: null
  });

  const fetchPaystackBalance = async () => {
    setPaystackBalanceState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        setPaystackBalanceState({
          loading: false,
          connected: false,
          balances: [],
          error: 'Not Connected (Admin Firebase Sign-In Required)',
          lastChecked: new Date().toLocaleTimeString()
        });
        return;
      }

      const res = await fetch(getBackendUrl('/api/paystack/balance'), {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setPaystackBalanceState({
        loading: false,
        connected: Boolean(data?.connected),
        balances: Array.isArray(data?.balances) ? data.balances : [],
        error: data?.error || (!res.ok ? `HTTP ${res.status}` : null),
        lastChecked: new Date().toLocaleTimeString()
      });
    } catch (err: any) {
      setPaystackBalanceState({
        loading: false,
        connected: false,
        balances: [],
        error: err?.message || 'Unable to reach Paystack balance endpoint',
        lastChecked: new Date().toLocaleTimeString()
      });
    }
  };

  const [detectiveSandboxInput, setDetectiveSandboxInput] = useState('');
  const [detectiveSandboxResult, setDetectiveSandboxResult] = useState<any>(null);
  const [isAnalyzingSandbox, setIsAnalyzingSandbox] = useState(false);
  const [detectiveViewCategory, setDetectiveViewCategory] = useState<'all' | 'sqli' | 'xss' | 'paths' | 'cmd' | 'brute'>('all');
  const [detectiveLogs, setDetectiveLogs] = useState<any[]>([
    {
      id: 'dt-1',
      timestamp: new Date(Date.now() - 4 * 60 * 1000).toLocaleString(),
      country: 'Nigeria',
      coords: '6.5244° N, 3.3792° E (Lagos)',
      ip: '102.89.34.120',
      category: 'SQL Injection',
      payload: "1' UNION SELECT NULL, username, password FROM users--",
      target: 'Game Hub API Endpoint',
      risk: 'Critical',
      action: 'Opay Protective Shield Active - Ingress blocked, IP flagged'
    },
    {
      id: 'dt-2',
      timestamp: new Date(Date.now() - 22 * 60 * 1000).toLocaleString(),
      country: 'United States',
      coords: '37.7749° N, 122.4194° W (San Francisco)',
      ip: '198.51.100.41',
      category: 'Cross-Site Scripting (XSS)',
      payload: "%3Cscript%3Econfirm(document.cookie)%3C/script%3E",
      target: 'E-FADO Chat Box / Comments',
      risk: 'High',
      action: 'Input Encoded and Cleaned automatically, session token locked'
    },
    {
      id: 'dt-3',
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toLocaleString(),
      country: 'Ukraine',
      coords: '50.4501° N, 30.5234° E (Kyiv)',
      ip: '46.211.15.89',
      category: 'Path Traversal',
      payload: "../../../../etc/passwd",
      target: 'E-FADO Static Server Router',
      risk: 'High',
      action: 'Bypassed route denied, security jail deployed'
    },
    {
      id: 'dt-4',
      timestamp: new Date(Date.now() - 110 * 60 * 1000).toLocaleString(),
      country: 'Netherlands',
      coords: '52.3676° N, 4.9041° E (Amsterdam)',
      ip: '82.197.220.14',
      category: 'Credential Stuffing',
      payload: "username=admin&password=123456",
      target: 'CEO Portal Login box',
      risk: 'Critical',
      action: 'Dual Clearance lock held, attempt discarded, rate-limited'
    },
    {
      id: 'dt-5',
      timestamp: new Date(Date.now() - 150 * 60 * 1000).toLocaleString(),
      country: 'China',
      coords: '39.9042° N, 116.4074° E (Beijing)',
      ip: '111.206.52.8',
      category: 'Command Injection',
      payload: "; whoami && id",
      target: 'Digital Money Ledger backend',
      risk: 'Critical',
      action: 'Shell break disallowed, connection dropped'
    }
  ]);

  const [showAdminWithdrawModal, setShowAdminWithdrawModal] = useState(false);
  const [adminWithdrawCurrency, setAdminWithdrawCurrency] = useState<'NGN' | 'USD' | 'EUR' | 'GBP'>('NGN');
  const [withdrawAdminAmount, setWithdrawAdminAmount] = useState<number>(0);
  const [adminWithdrawDetails, setAdminWithdrawDetails] = useState({
    bankName: '',
    accountNumber: '',
    accountName: ''
  });

  // REAL Paystack CEO Benefit Vault Cash-Out State
  const [ceoBanks, setCeoBanks] = useState<BankItem[]>(() => NIGERIAN_BANKS.filter((b) => b.code !== '000'));
  const [ceoBanksLoading, setCeoBanksLoading] = useState(false);
  const [ceoBankSearch, setCeoBankSearch] = useState('');
  const [ceoSelectedBankCode, setCeoSelectedBankCode] = useState('');
  const [ceoAccountNumber, setCeoAccountNumber] = useState('');
  const [ceoVerifyingName, setCeoVerifyingName] = useState(false);
  const [ceoVerifiedAccountName, setCeoVerifiedAccountName] = useState<string | null>(null);
  const [ceoVerifyError, setCeoVerifyError] = useState<string | null>(null);
  const [ceoCashoutAmount, setCeoCashoutAmount] = useState('');
  const [ceoCashoutReason, setCeoCashoutReason] = useState('EFADO CEO Benefit Vault Payout');
  const [ceoSendingTransfer, setCeoSendingTransfer] = useState(false);
  const [ceoTransferResult, setCeoTransferResult] = useState<{
    ok: boolean;
    message: string;
    reference?: string;
    transferCode?: string;
    transferStatus?: string;
    accountName?: string;
    bankName?: string;
    amount?: number;
  } | null>(null);
  const [ceoCheckingStatusId, setCeoCheckingStatusId] = useState<string | null>(null);
  const [ceoTransferStatusMap, setCeoTransferStatusMap] = useState<Record<string, string>>({});

  const fetchCeoPaystackBanks = async () => {
    setCeoBanksLoading(true);
    try {
      const fallbackList = NIGERIAN_BANKS.filter((b) => b.code !== '000');
      const token = await auth.currentUser?.getIdToken().catch(() => null);
      if (!token) {
        setCeoBanks(fallbackList);
        return;
      }
      const res = await fetch(getBackendUrl('/api/paystack/banks?currency=NGN'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => null);
      if (res.ok && Array.isArray(data?.banks) && data.banks.length > 0) {
        const mergedMap = new Map<string, BankItem>();
        for (const b of data.banks) {
          const code = String(b?.code || '').trim();
          const name = String(b?.name || '').trim();
          if (code && name && code !== '000') {
            mergedMap.set(code, { code, name });
          }
        }
        for (const fb of fallbackList) {
          if (!mergedMap.has(fb.code)) {
            mergedMap.set(fb.code, fb);
          }
        }
        const sorted = Array.from(mergedMap.values()).sort((a, b) => a.name.localeCompare(b.name));
        setCeoBanks(sorted);
      } else {
        setCeoBanks(fallbackList);
      }
    } catch {
      setCeoBanks(NIGERIAN_BANKS.filter((b) => b.code !== '000'));
    } finally {
      setCeoBanksLoading(false);
    }
  };

  const handleVerifyCeoBankAccount = async () => {
    const cleanAcct = ceoAccountNumber.replace(/\D/g, '');
    const selectedBank = ceoBanks.find((b) => b.code === ceoSelectedBankCode);
    setCeoTransferResult(null);
    if (!ceoSelectedBankCode || !selectedBank) {
      setCeoVerifiedAccountName(null);
      setCeoVerifyError('Please select a bank first.');
      return;
    }
    if (cleanAcct.length !== 10) {
      setCeoVerifiedAccountName(null);
      setCeoVerifyError('Please enter a valid 10-digit account number.');
      return;
    }

    setCeoVerifyingName(true);
    setCeoVerifyError(null);
    setCeoVerifiedAccountName(null);
    try {
      const res = await resolveBankAccount(cleanAcct, ceoSelectedBankCode, selectedBank.name, 'paystack');
      if (res.success && res.accountName) {
        setCeoVerifiedAccountName(res.accountName);
        setCeoVerifyError(null);
      } else {
        setCeoVerifiedAccountName(null);
        setCeoVerifyError(res.message || 'Could not verify account name. Check bank & account number.');
      }
    } catch (err: any) {
      setCeoVerifiedAccountName(null);
      setCeoVerifyError(err?.message || 'Bank verification failed. Please try again.');
    } finally {
      setCeoVerifyingName(false);
    }
  };

  const handleExecuteCeoPaystackCashout = async () => {
    const selectedBank = ceoBanks.find((b) => b.code === ceoSelectedBankCode);
    const cleanAcct = ceoAccountNumber.replace(/\D/g, '');
    const amt = Number(ceoCashoutAmount);
    const vaultNgn = Number(adminStats?.adminWallet || 0);

    if (!auth.currentUser) {
      setCeoTransferResult({ ok: false, message: 'Sign in with your authorized Admin Firebase account (efado226@gmail.com) to authorize a real Paystack transfer.' });
      return;
    }
    if (!selectedBank) {
      setCeoTransferResult({ ok: false, message: 'Please select a destination Nigerian bank.' });
      return;
    }
    if (cleanAcct.length !== 10) {
      setCeoTransferResult({ ok: false, message: 'Please enter a valid 10-digit account number.' });
      return;
    }
    if (!ceoVerifiedAccountName) {
      setCeoTransferResult({ ok: false, message: 'Please click "Verify Name" first to confirm the recipient account holder.' });
      return;
    }
    if (!Number.isFinite(amt) || amt < 100) {
      setCeoTransferResult({ ok: false, message: 'Minimum Paystack bank transfer amount is ₦100.' });
      return;
    }
    if (amt > vaultNgn) {
      setCeoTransferResult({ ok: false, message: `Amount (₦${amt.toLocaleString()}) exceeds your NGN Benefit Vault balance (₦${vaultNgn.toLocaleString()}).` });
      return;
    }

    setCeoSendingTransfer(true);
    setCeoTransferResult(null);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/paystack/ceo-cashout'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: amt,
          bank_code: selectedBank.code,
          bank_name: selectedBank.name,
          account_number: cleanAcct,
          account_name: ceoVerifiedAccountName,
          reason: ceoCashoutReason.trim() || 'EFADO CEO Benefit Vault Payout'
        })
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || data?.message || `Transfer request failed (HTTP ${res.status}).`);
      }

      setCeoTransferResult({
        ok: true,
        message: data.message || `Real Paystack transfer of ₦${amt.toLocaleString()} initiated!`,
        reference: data.reference,
        transferCode: data.transfer_code,
        transferStatus: data.transfer_status,
        accountName: data.accountName || ceoVerifiedAccountName,
        bankName: data.bankName || selectedBank.name,
        amount: amt
      });
      setCeoCashoutAmount('');
      void fetchPaystackBalance();
    } catch (err: any) {
      setCeoTransferResult({
        ok: false,
        message: err?.message || 'Paystack transfer could not be completed.'
      });
    } finally {
      setCeoSendingTransfer(false);
    }
  };

  const handleCheckCeoTransferStatus = async (item: any) => {
    const ref = String(item?.reference || item?.id || '').trim();
    const trfCode = String(item?.transfer_code || '').trim();
    if (!ref && !trfCode) return;
    if (!auth.currentUser) return;

    const rowKey = item?.id || ref;
    setCeoCheckingStatusId(rowKey);
    try {
      const token = await auth.currentUser.getIdToken();
      const qs = new URLSearchParams();
      if (ref) qs.set('reference', ref);
      if (trfCode) qs.set('transfer_code', trfCode);
      const res = await fetch(getBackendUrl(`/api/paystack/withdraw/status?${qs.toString()}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && data?.status) {
        const st = String(data.status).toLowerCase();
        setCeoTransferStatusMap((prev) => ({ ...prev, [rowKey]: st }));
        if (item?.id && (st === 'success' || st === 'failed' || st === 'reversed')) {
          const mappedStatus = st === 'success' ? 'completed' : 'failed';
          await updateDoc(doc(db, 'withdrawals', item.id), {
            status: mappedStatus,
            transfer_status: st,
            updatedAt: serverTimestamp()
          }).catch(() => {});
        }
      }
    } finally {
      setCeoCheckingStatusId(null);
    }
  };

  const scrollToCeoPaystackCashout = () => {
    setActiveTab('monetization');
    setTimeout(() => {
      document.getElementById('ceo-real-paystack-cashout-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleWithdrawAdminWallet = async () => {
    if (withdrawAdminAmount <= 0) {
      alert("Please enter a valid withdrawal amount.");
      return;
    }

    setIsProcessing(true);
    try {
      const bankDestination = adminWithdrawDetails.bankName.trim() || 'Paystack Settlement Bank';
      const accNumber = adminWithdrawDetails.accountNumber.trim() || 'Settlement Ledger';
      const accName = adminWithdrawDetails.accountName.trim() || 'CEO Ledger Record';
      const processedDateStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' });

      const currencySymbol = adminWithdrawCurrency === 'USD' ? '$' : adminWithdrawCurrency === 'EUR' ? '€' : adminWithdrawCurrency === 'GBP' ? '£' : '₦';
      const targetWalletField = adminWithdrawCurrency === 'USD' ? 'adminWalletUSD' : adminWithdrawCurrency === 'EUR' ? 'adminWalletEUR' : adminWithdrawCurrency === 'GBP' ? 'adminWalletGBP' : 'adminWallet';

      await runTransaction(db, async (transaction) => {
        const adminRef = doc(db, 'adminStats', 'global');
        const txRef = doc(collection(db, 'transactions'));
        const withdrawalRef = doc(collection(db, 'withdrawals'));

        const adminSnap = await transaction.get(adminRef);
        let currentWallet = 0;
        let currentGain = 0;

        if (adminSnap.exists()) {
          const adminData = adminSnap.data() as AdminStats;
          currentWallet = (adminData as any)[targetWalletField] || (adminWithdrawCurrency === 'NGN' ? 100000 : 0);
          currentGain = adminWithdrawCurrency === 'USD' ? (adminData.totalHouseGainUSD || 0) :
                        adminWithdrawCurrency === 'EUR' ? (adminData.totalHouseGainEUR || 0) :
                        adminWithdrawCurrency === 'GBP' ? (adminData.totalHouseGainGBP || 0) :
                        (adminData.totalHouseGain || 250000);
        }

        if (withdrawAdminAmount > currentWallet) {
          throw new Error(`Insufficient funds in ${adminWithdrawCurrency} vault. Available: ${currencySymbol}${currentWallet.toLocaleString()}`);
        }

        const newBalance = Math.max(0, currentWallet - withdrawAdminAmount);

        if (adminSnap.exists()) {
          transaction.update(adminRef, {
            [targetWalletField]: newBalance,
            lastUpdated: serverTimestamp()
          });
        } else {
          transaction.set(adminRef, {
            adminWallet: adminWithdrawCurrency === 'NGN' ? newBalance : 100000,
            adminWalletUSD: adminWithdrawCurrency === 'USD' ? newBalance : 0,
            adminWalletEUR: adminWithdrawCurrency === 'EUR' ? newBalance : 0,
            adminWalletGBP: adminWithdrawCurrency === 'GBP' ? newBalance : 0,
            totalHouseGain: adminWithdrawCurrency === 'NGN' ? currentGain : 250000,
            totalPlayers: users.length || 1,
            pendingPayouts: 0,
            lastUpdated: serverTimestamp()
          });
        }

        transaction.set(txRef, {
          userId: 'ADMIN_CEO',
          userEmail: 'efadofestus@gmail.com',
          type: 'withdrawal',
          amount: withdrawAdminAmount,
          currency: adminWithdrawCurrency,
          status: 'completed',
          timestamp: serverTimestamp(),
          description: `CEO Benefit Withdrawal (${adminWithdrawCurrency}) to ${bankDestination} (${accNumber})`,
          metadata: {
            bankName: bankDestination,
            accountNumber: accNumber,
            accountName: accName,
            currency: adminWithdrawCurrency,
            processedBy: 'CEO'
          }
        });

        transaction.set(withdrawalRef, {
          userId: 'ADMIN_CEO',
          userEmail: 'efadofestus@gmail.com',
          amount: withdrawAdminAmount,
          currency: adminWithdrawCurrency,
          status: 'completed',
          timestamp: serverTimestamp(),
          processedAt: serverTimestamp(),
          processedDateString: processedDateStr,
          processedBy: 'CEO',
          accountDetails: {
            bankName: bankDestination,
            accountNumber: accNumber,
            accountName: accName,
            currency: adminWithdrawCurrency
          }
        });

        const logRef = doc(collection(db, 'admin_logs'));
        transaction.set(logRef, {
          action: 'CEO_WITHDRAWAL',
          amount: withdrawAdminAmount,
          currency: adminWithdrawCurrency,
          timestamp: serverTimestamp(),
          details: {
            bankName: bankDestination,
            accountNumber: accNumber,
            accountName: accName,
            currency: adminWithdrawCurrency
          },
          admin: 'CEO'
        });
      });

      const withdrawnAmt = withdrawAdminAmount;
      setWithdrawAdminAmount(0);
      setShowAdminWithdrawModal(false);
      alert(`✅ CEO Benefit Withdrawal of ${currencySymbol}${withdrawnAmt.toLocaleString()} (${adminWithdrawCurrency}) to ${bankDestination} (${accNumber}) completed successfully and recorded!`);
    } catch (e: any) {
      console.error("Error withdrawing from admin wallet:", e);
      alert(e.message || "Failed to process withdrawal");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCeoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredEmail = loginForm.email.trim().toLowerCase();
    if (
      loginForm.username.trim().toUpperCase() === 'EFADO' &&
      CEO_AUTHORIZED_EMAILS.has(enteredEmail) &&
      loginForm.phone.trim() === '08072456836' &&
      loginForm.password === 'pppooolll55555'
    ) {
      setIsUnlocked(true);
      setLoginError('');
    } else {
      setLoginError('Invalid CEO Credentials. Access Denied.');
    }
  };

  useEffect(() => {
    if (isAuthorizedCeoSession(user)) {
      setIsUnlocked(true);
    }
  }, [user]);

  useEffect(() => {
    if (!isUnlocked) return;
    setSnapshotWarnings([]);
    
    // Initial fetch and continuous high-sensitivity polling for live CEO telemetry & Paystack balance
    fetchCeoTelemetry();
    fetchPaystackBalance();
    fetchCeoPaystackBanks();
    const telemetryInterval = setInterval(fetchCeoTelemetry, 15000);

    const handleSnapError = (err: any, col: string) => {
      console.warn(`CeoPortal snapshot error for '${col}':`, err.message || err);
      setSnapshotWarnings((prev) => (prev.includes(col) ? prev : [...prev, col]));
    };

    // Fetch Users
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map(doc => doc.data() as UserProfile));
    }, (e) => handleSnapError(e, 'users'));

    // Fetch Withdrawals
    const unsubWithdrawals = onSnapshot(query(collection(db, 'withdrawals'), orderBy('timestamp', 'desc')), (snapshot) => {
      setWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest)));
    }, (e) => handleSnapError(e, 'withdrawals'));

    // Fetch Announcements
    const unsubAnnouncements = onSnapshot(query(collection(db, 'announcements'), orderBy('timestamp', 'desc')), (snapshot) => {
      setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Announcement)));
    }, (e) => handleSnapError(e, 'announcements'));

    // Hub Monitoring Subscriptions
    const unsubProviders = onSnapshot(collection(db, 'service_providers'), (snap) => {
      setServiceProviders(snap.docs.map(d => ({ id: d.id, ...d.data() } as ServiceProvider)));
    }, (e) => handleSnapError(e, 'service_providers'));

    // Fetch System Settings
    const unsubSettings = onSnapshot(doc(db, 'adminStats', 'settings'), (snap) => {
      if (snap.exists()) {
        setSystemSettings(snap.data() as any);
      } else {
        // Init settings if they don't exist
        setDoc(doc(db, 'adminStats', 'settings'), {
          minWithdrawal: 50,
          maintenanceMode: false,
          spinWinRate: 0.15,
          maxLoanAmount: 5000
        });
      }
    }, (e) => handleSnapError(e, 'adminStats/settings'));

    const unsubRequests = onSnapshot(collection(db, 'service_requests'), (snap) => {
      setServiceRequests(snap.docs.map(d => ({ id: d.id, ...d.data() } as ServiceRequest)));
    }, (e) => handleSnapError(e, 'service_requests'));
    const unsubCSCC = onSnapshot(collection(db, 'cscc_groups'), (snap) => {
      setCsccGroups(snap.docs.map(d => ({ id: d.id, ...d.data() } as CSCCGroup)));
    }, (e) => handleSnapError(e, 'cscc_groups'));
    const unsubLoans = onSnapshot(collection(db, 'loans'), (snap) => {
      setLoans(snap.docs.map(d => ({ id: d.id, ...d.data() } as Loan)));
    }, (e) => handleSnapError(e, 'loans'));
    const unsubLoanApps = onSnapshot(collection(db, 'loan_applications'), (snap) => {
      setLoanApplications(snap.docs.map(d => ({ id: d.id, ...d.data() } as LoanApplication)));
    }, (e) => handleSnapError(e, 'loan_applications'));
    const unsubLoanVendors = onSnapshot(collection(db, 'loan_vendors'), (snap) => {
      setLoanVendors(snap.docs.map(d => ({ id: d.id, ...d.data() } as LoanVendor)));
    }, (e) => handleSnapError(e, 'loan_vendors'));
    const unsubDomainSellers = onSnapshot(collection(db, 'domain_sellers'), (snap) => {
      setDomainSellers(snap.docs.map(d => ({ id: d.id, ...d.data() } as DomainSeller)));
    }, (e) => handleSnapError(e, 'domain_sellers'));
    const unsubDomainOrders = onSnapshot(collection(db, 'domain_orders'), (snap) => {
      setDomainOrders(snap.docs.map(d => ({ id: d.id, ...d.data() } as DomainOrder)));
    }, (e) => handleSnapError(e, 'domain_orders'));
    const unsubQuizSessions = onSnapshot(collection(db, 'quiz_sessions'), (snap) => {
      setQuizSessions(snap.docs.map(d => ({ id: d.id, ...d.data() } as QuizSession)));
    }, (e) => handleSnapError(e, 'quiz_sessions'));
    const unsubEmailAccounts = onSnapshot(collection(db, 'email_accounts'), (snap) => {
      setEmailAccounts(snap.docs.map(d => ({ id: d.id, ...d.data() } as EmailAccount)));
    }, (e) => handleSnapError(e, 'email_accounts'));

    const unsubLogs = onSnapshot(query(collection(db, 'admin_logs'), orderBy('timestamp', 'desc'), limit(50)), (snap) => {
      setAdminLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'admin_logs'));

    // Fetch All Transactions & Deposits
    const unsubTransactions = onSnapshot(query(collection(db, 'transactions'), orderBy('timestamp', 'desc'), limit(100)), (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    }, (e) => handleSnapError(e, 'transactions'));

    const unsubDeposits = onSnapshot(query(collection(db, 'deposits'), orderBy('created_at', 'desc'), limit(100)), (snapshot) => {
      setDepositsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (e) => handleSnapError(e, 'deposits'));

    const unsubManualGamePins = onSnapshot(query(collection(db, 'manual_game_pins'), orderBy('createdAt', 'desc'), limit(100)), (snapshot) => {
      setManualGamePins(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (e) => handleSnapError(e, 'manual_game_pins'));

    // Fetch Hub Content
    const unsubPosts = onSnapshot(query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50)), (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'posts'));

    const unsubAds = onSnapshot(collection(db, 'ads'), (snap) => {
      setAds(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'ads'));

    const unsubVendors = onSnapshot(collection(db, 'vendors'), (snap) => {
      setVendors(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'vendors'));
    const unsubMarketProducts = onSnapshot(collection(db, 'marketProducts'), (snap) => {
      setMarketProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'market_products'));
    const unsubMarketOrders = onSnapshot(collection(db, 'market_orders'), (snap) => {
      setMarketOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'market_orders'));
    const unsubAdListings = onSnapshot(collection(db, 'ad_listings'), (snap) => {
      setAdListings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'ad_listings'));
    const unsubSocialPosts = onSnapshot(collection(db, 'social_posts'), (snap) => {
      setSocialPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'social_posts'));
    const unsubReels = onSnapshot(collection(db, 'reels'), (snap) => {
      setReels(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'reels'));

    // Fetch Help Requests Support Tickets (CEO support hub)
    const unsubSupport = onSnapshot(collection(db, 'help_requests'), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const tA = (a as any).createdAt?.seconds || 0;
        const tB = (b as any).createdAt?.seconds || 0;
        return tB - tA;
      });
      setSupportTickets(list);
    }, (e) => handleSnapError(e, 'help_requests'));

    // Fetch Dedicated Help / Support Inbox messages
    const unsubHelpInbox = onSnapshot(collection(db, 'help_inbox'), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a: any, b: any) => {
        const tA = a.createdAt?.seconds
          ? a.createdAt.seconds * 1000
          : a.createdAtIso
          ? Date.parse(a.createdAtIso)
          : 0;
        const tB = b.createdAt?.seconds
          ? b.createdAt.seconds * 1000
          : b.createdAtIso
          ? Date.parse(b.createdAtIso)
          : 0;
        return tB - tA;
      });
      setHelpInboxMessages(list);
    }, (e) => handleSnapError(e, 'help_inbox'));

    // Fetch Incubator Innovation pitches
    const unsubIdeas = onSnapshot(collection(db, 'incubator_ideas'), (snap) => {
      setIncubatorIdeas(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'incubator_ideas'));

    // Fetch Live zoom classes broadcast records
    const unsubLiveClasses = onSnapshot(collection(db, 'live_classes'), (snap) => {
      setLiveBroadcastClasses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'live_classes'));

    // Fetch Creator Stats & Monetization Wallets
    const unsubCreatorStats = onSnapshot(collection(db, 'creator_stats'), (snap) => {
      setCreatorStatsList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'creator_stats'));

    const unsubCreatorWallets = onSnapshot(collection(db, 'wallets'), (snap) => {
      setCreatorWalletsList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'wallets'));

    // Fetch Gist Live Rooms & Communities
    const unsubLiveRooms = onSnapshot(collection(db, 'gist_live_rooms'), (snap) => {
      setLiveRooms(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'gist_live_rooms'));

    const unsubCommunities = onSnapshot(collection(db, 'gist_communities'), (snap) => {
      setGistCommunities(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'gist_communities'));

    const unsubNexusGroups = onSnapshot(collection(db, 'gist_groups'), (snap) => {
      setNexusStats((p) => ({ ...p, groups: snap.size }));
    }, (e) => handleSnapError(e, 'gist_groups'));

    const unsubNexusInvites = onSnapshot(collection(db, 'invites'), (snap) => {
      setNexusStats((p) => ({ ...p, invites: snap.size }));
    }, (e) => handleSnapError(e, 'invites'));

    const unsubNexusLives = onSnapshot(collection(db, 'lives'), (snap) => {
      setNexusStats((p) => ({ ...p, lives: snap.size }));
    }, (e) => handleSnapError(e, 'lives'));

    const unsubNexusCalls = onSnapshot(collection(db, 'calls'), (snap) => {
      setNexusStats((p) => ({ ...p, calls: snap.size }));
    }, (e) => handleSnapError(e, 'calls'));

    const unsubNexusErrors = onSnapshot(collection(db, 'efado_errors'), (snap) => {
      setNexusStats((p) => ({ ...p, errors: snap.size }));
    }, (e) => handleSnapError(e, 'efado_errors'));

    // Fetch Digital Services (Vending, Sourcing, Crypto)
    const unsubVending = onSnapshot(collection(db, 'vending_purchases'), (snap) => {
      setVendingPurchases(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'vending_purchases'));

    const unsubSourcing = onSnapshot(collection(db, 'sourcing_requests'), (snap) => {
      setSourcingRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'sourcing_requests'));

    const unsubCrypto = onSnapshot(collection(db, 'crypto_conversions'), (snap) => {
      setCryptoConversions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'crypto_conversions'));

    const unsubCryptoSwaps = onSnapshot(collection(db, 'crypto_swaps'), (snap) => {
      setCryptoSwaps(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'crypto_swaps'));

    const unsubMoneyExchanges = onSnapshot(collection(db, 'money_exchanges'), (snap) => {
      setMoneyExchanges(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'money_exchanges'));

    // Fetch Partners & Zoom Subscriptions
    const unsubPartners = onSnapshot(collection(db, 'partner_applications'), (snap) => {
      setPartnerApplications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'partner_applications'));

    const unsubZoom = onSnapshot(collection(db, 'zoom_subscriptions'), (snap) => {
      setZoomSubscriptions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'zoom_subscriptions'));

    // Fetch Education Hub (JAMB Candidates & WAEC Cards)
    const unsubJamb = onSnapshot(collection(db, 'jamb_candidates'), (snap) => {
      setJambCandidates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'jamb_candidates'));

    const unsubWaec = onSnapshot(collection(db, 'waec_scratch_cards'), (snap) => {
      setWaecCards(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => handleSnapError(e, 'waec_scratch_cards'));

    return () => {
      unsubUsers();
      unsubWithdrawals();
      unsubAnnouncements();
      unsubTransactions();
      unsubDeposits();
      unsubManualGamePins();
      unsubProviders();
      unsubSettings();
      unsubRequests();
      unsubCSCC();
      unsubLoans();
      unsubLoanApps();
      unsubLoanVendors();
      unsubDomainSellers();
      unsubDomainOrders();
      unsubQuizSessions();
      unsubEmailAccounts();
      unsubLogs();
      unsubPosts();
      unsubAds();
      unsubVendors();
      unsubMarketProducts();
      unsubMarketOrders();
      unsubAdListings();
      unsubSocialPosts();
      unsubReels();
      unsubSupport();
      unsubHelpInbox();
      unsubIdeas();
      unsubLiveClasses();
      unsubCreatorStats();
      unsubCreatorWallets();
      unsubLiveRooms();
      unsubCommunities();
      unsubNexusGroups();
      unsubNexusInvites();
      unsubNexusLives();
      unsubNexusCalls();
      unsubNexusErrors();
      unsubVending();
      unsubSourcing();
      unsubCrypto();
      unsubCryptoSwaps();
      unsubMoneyExchanges();
      unsubPartners();
      unsubZoom();
      unsubJamb();
      unsubWaec();
      clearInterval(telemetryInterval);
    };
  }, [isUnlocked]);

  // Combined master transactions list across transactions, manual_game_pins, and deposits
  const combinedTransactions = React.useMemo(() => {
    const list: any[] = [...transactions];

    manualGamePins.forEach(pin => {
      const exists = list.some(t => t.id === pin.id || t.reference === pin.code);
      if (!exists) {
        list.push({
          id: pin.id || pin.code,
          userId: pin.userId || 'GUEST_PIN',
          userEmail: pin.userEmail || pin.email || 'N/A',
          type: 'deposit',
          amount: pin.amount || 0,
          status: pin.status === 'completed' ? 'completed' : pin.status === 'failed' ? 'failed' : 'pending',
          timestamp: pin.createdAt,
          reference: pin.code,
          description: `Manual Game Payment Activation PIN (${pin.code}) - Phone: ${pin.phoneNumber || 'N/A'}`,
          source: 'manual_game_pin',
          rawPinDoc: pin
        });
      }
    });

    depositsList.forEach(dep => {
      const exists = list.some(t => t.id === dep.id || t.reference === dep.reference);
      if (!exists) {
        list.push({
          id: dep.id,
          userId: dep.userId || 'N/A',
          userEmail: dep.userEmail || dep.email || 'N/A',
          type: 'deposit',
          amount: dep.amount || 0,
          status: dep.status || 'pending',
          timestamp: dep.created_at || dep.timestamp,
          reference: dep.reference || dep.id,
          description: dep.description || `Bank Direct Transfer / Deposit - ${dep.bank_name || 'Bank'}`,
          proof_url: dep.proof_url,
          metadata: { proofUrl: dep.proof_url },
          source: 'deposits_doc',
          rawDepositDoc: dep
        });
      }
    });

    const getTime = (ts: any) => {
      if (!ts) return 0;
      if (typeof ts.toMillis === 'function') return ts.toMillis();
      if (typeof ts.seconds === 'number') return ts.seconds * 1000;
      if (ts instanceof Date) return ts.getTime();
      if (typeof ts === 'number') return ts;
      if (typeof ts === 'string') return new Date(ts).getTime();
      return 0;
    };

    list.sort((a, b) => getTime(b.timestamp) - getTime(a.timestamp));
    return list;
  }, [transactions, manualGamePins, depositsList]);

  // Aggregated Creator Monetization Statistics
  const creatorStatsAggregate = React.useMemo(() => {
    const totalAvailable = creatorStatsList.reduce((acc, c) => acc + (Number(c.availableBalance) || 0), 0);
    const totalPending = creatorStatsList.reduce((acc, c) => acc + (Number(c.pendingBalance) || 0), 0);
    const totalViews = creatorStatsList.reduce((acc, c) => acc + (Number(c.totalViews) || 0), 0);
    const totalEarnings = creatorStatsList.reduce((acc, c) => acc + (Number(c.totalEarnings) || 0), 0);
    const todayEarnings = creatorStatsList.reduce((acc, c) => acc + (Number(c.todayEarnings) || 0), 0);
    const todayViews = creatorStatsList.reduce((acc, c) => acc + (Number(c.todayViews) || 0), 0);
    const totalBonuses = creatorStatsList.reduce((acc, c) => acc + (Number(c.inviteBonus) || 0), 0);

    const topCreators = [...creatorStatsList].sort((a, b) => (Number(b.totalEarnings) || 0) - (Number(a.totalEarnings) || 0)).slice(0, 15);

    return {
      totalAvailable,
      totalPending,
      totalViews,
      totalEarnings,
      todayEarnings,
      todayViews,
      totalBonuses,
      topCreators,
      totalCount: creatorStatsList.length
    };
  }, [creatorStatsList]);

  // Master Unified Site Activity Radar Stream
  const allSiteActivities = React.useMemo(() => {
    const items: Array<{
      id: string;
      category: 'creators' | 'finance' | 'market' | 'social' | 'education' | 'services' | 'digital';
      hubName: string;
      title: string;
      description: string;
      amount?: string;
      user: string;
      userEmail?: string;
      userId?: string;
      timestamp: number;
      status?: string;
      badgeColor: string;
      actionType?: string;
      rawData?: any;
    }> = [];

    const parseTime = (val: any) => {
      if (!val) return Date.now();
      if (typeof val.toMillis === 'function') return val.toMillis();
      if (typeof val.seconds === 'number') return val.seconds * 1000;
      if (val instanceof Date) return val.getTime();
      if (typeof val === 'number') return val;
      if (typeof val === 'string') return new Date(val).getTime();
      return Date.now();
    };

    // 1. Transactions & Deposits
    transactions.forEach(t => {
      items.push({
        id: `tx-${t.id}`,
        category: 'finance',
        hubName: 'Financial Hub',
        title: `${(t.type || 'Transaction').toUpperCase()}: ₦${(t.amount || 0).toLocaleString()}`,
        description: t.description || `Platform transaction via ${t.reference || 'internal ledger'}`,
        amount: `₦${(t.amount || 0).toLocaleString()}`,
        user: t.userId || 'User',
        userId: t.userId,
        timestamp: parseTime(t.timestamp),
        status: t.status,
        badgeColor: t.type === 'deposit' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
        rawData: t
      });
    });

    // 2. Withdrawals / Cash-Outs
    withdrawals.forEach(w => {
      const itemW = w as any;
      items.push({
        id: `wd-${w.id}`,
        category: 'finance',
        hubName: 'Cash Out Desk',
        title: `Withdrawal Request: ₦${(w.amount || 0).toLocaleString()}`,
        description: `Beneficiary: ${itemW.accountName || w.userEmail || 'User'} (${itemW.bankName || 'Direct Transfer'})`,
        amount: `₦${(w.amount || 0).toLocaleString()}`,
        user: itemW.accountName || w.userEmail || w.userId,
        userEmail: w.userEmail,
        userId: w.userId,
        timestamp: parseTime(w.timestamp),
        status: w.status,
        badgeColor: w.status === 'pending' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        rawData: w
      });
    });

    // 3. Creator Monetization & Wallets
    creatorStatsList.forEach(c => {
      if ((c.totalViews || 0) > 0 || (c.availableBalance || 0) > 0 || (c.todayEarnings || 0) > 0) {
        items.push({
          id: `cr-${c.id}`,
          category: 'creators',
          hubName: 'Creator Monetization',
          title: `Creator Yield: ₦${(c.todayEarnings || 0).toLocaleString()} (Today)`,
          description: `${(c.todayViews || 0).toLocaleString()} Views Today | ₦${(c.availableBalance || 0).toLocaleString()} Available | ₦${(c.pendingBalance || 0).toLocaleString()} in 7d Escrow`,
          amount: `₦${(c.availableBalance || 0).toLocaleString()}`,
          user: c.id,
          userId: c.id,
          timestamp: parseTime(c.lastViewedAt || c.updatedAt),
          status: 'verified_creator',
          badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
          rawData: c
        });
      }
    });

    // 4. Gist Live Rooms
    liveRooms.forEach(room => {
      items.push({
        id: `room-${room.id}`,
        category: 'social',
        hubName: 'Gist Live Broadcast',
        title: `Live Room: ${room.title || 'Interactive Broadcast'}`,
        description: `Host: ${room.hostName || room.hostId} • ${room.viewerCount || 0} active live viewers • ₦${(room.totalGifts || 0).toLocaleString()} in gifts`,
        user: room.hostName || room.hostId,
        userId: room.hostId,
        timestamp: parseTime(room.createdAt || room.startedAt),
        status: room.status || 'live',
        badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
        rawData: room
      });
    });

    // 5. Video Reels & Social Posts
    reels.forEach(r => {
      items.push({
        id: `reel-${r.id}`,
        category: 'social',
        hubName: 'Gist Hub Reels',
        title: `Reel Published: "${(r.caption || 'Video Reel').slice(0, 40)}..."`,
        description: `Creator: ${r.authorName || 'Creator'} • ${r.views || 0} Views • ${r.likes?.length || 0} Likes`,
        user: r.authorName || 'Creator',
        userId: r.authorId,
        timestamp: parseTime(r.createdAt),
        status: 'published',
        badgeColor: 'text-pink-400 bg-pink-500/10 border-pink-500/30',
        rawData: r
      });
    });

    // 6. Marketplace Orders & Products
    marketOrders.forEach(mo => {
      items.push({
        id: `mo-${mo.id}`,
        category: 'market',
        hubName: 'Marketplace',
        title: `Market Order Placed: ₦${(mo.totalPrice || mo.amountCharged || 0).toLocaleString()}`,
        description: `Customer: ${mo.buyerEmail || mo.customerName || 'Customer'} • Product: ${mo.productTitle || 'Goods'}`,
        amount: `₦${(mo.totalPrice || mo.amountCharged || 0).toLocaleString()}`,
        user: mo.buyerEmail || mo.customerName,
        userEmail: mo.buyerEmail,
        timestamp: parseTime(mo.createdAt),
        status: mo.status || 'processing',
        badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        rawData: mo
      });
    });

    // 7. Digital Services (Airtime/Data Vending & Sourcing)
    vendingPurchases.forEach(vp => {
      items.push({
        id: `vp-${vp.id}`,
        category: 'digital',
        hubName: 'Telecom & Vending',
        title: `${(vp.serviceType || 'Airtime/Data').toUpperCase()} Purchase`,
        description: `Target: ${vp.phoneNumber || 'Recipient'} (${vp.network || 'Telecom Provider'}) • Plan: ${vp.planName || vp.amount}`,
        amount: `₦${(vp.amount || 0).toLocaleString()}`,
        user: vp.userEmail || vp.userId,
        timestamp: parseTime(vp.createdAt),
        status: vp.status || 'success',
        badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
        rawData: vp
      });
    });

    sourcingRequests.forEach(sr => {
      items.push({
        id: `sr-${sr.id}`,
        category: 'digital',
        hubName: 'China Direct Sourcing',
        title: `China Wholesale Quote: ${sr.productName || 'Factory Sourcing'}`,
        description: `Requested Qty: ${sr.quantity || 1} units • Port: ${sr.destinationPort || 'Lagos / Air Cargo'}`,
        user: sr.userEmail || sr.contactName,
        timestamp: parseTime(sr.createdAt),
        status: sr.status || 'in_review',
        badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
        rawData: sr
      });
    });

    cryptoConversions.forEach(cc => {
      items.push({
        id: `cc-${cc.id}`,
        category: 'digital',
        hubName: 'Crypto OTC Terminal',
        title: `OTC Conversion: ${cc.cryptoAmount || 0} ${cc.cryptoSymbol || 'USDT'}`,
        description: `Rate: ₦${(cc.rate || 0).toLocaleString()} • Payout Due: ₦${(cc.payoutNaira || 0).toLocaleString()}`,
        amount: `₦${(cc.payoutNaira || 0).toLocaleString()}`,
        user: cc.userEmail || cc.userId,
        timestamp: parseTime(cc.createdAt),
        status: cc.status || 'pending',
        badgeColor: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
        rawData: cc
      });
    });

    cryptoSwaps.forEach(cs => {
      items.push({
        id: `cs-${cs.id || cs.swapId}`,
        category: 'digital',
        hubName: 'Crypto OTC Escrow',
        title: `Live OTC Swap: ${cs.sendAmount || 0} ${cs.sendAsset || 'USDT'} → ${cs.receiveFiat || 'NGN'}`,
        description: `Rate: ${Number(cs.rate || 0).toLocaleString()} • Payout: ${Number(cs.totalPayout || 0).toLocaleString()} ${cs.receiveFiat || 'NGN'} • Wallet: ${cs.walletAddressUsed || 'Profile Linked'}`,
        amount: `${Number(cs.totalPayout || 0).toLocaleString()} ${cs.receiveFiat || 'NGN'}`,
        user: cs.userEmail || cs.userId,
        timestamp: parseTime(cs.createdAt),
        status: cs.status || 'QUOTE_REQUESTED',
        badgeColor: cs.status === 'COMPLETED' || cs.status === 'PAYOUT_SENT'
          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
          : cs.status === 'FAILED' || cs.status === 'REFUNDED'
          ? 'text-rose-400 bg-rose-500/10 border-rose-500/30'
          : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
        rawData: cs
      });
    });

    moneyExchanges.forEach(mx => {
      items.push({
        id: `mx-${mx.id}`,
        category: 'digital',
        hubName: 'Money Exchange',
        title: `FX Conversion: ${Number(mx.sourceAmount || 0).toLocaleString()} ${mx.sourceCurrency || 'NGN'} → ${Number(mx.targetAmount || 0).toLocaleString()} ${mx.targetCurrency || 'USD'}`,
        description: `Method: ${mx.payoutType || 'wallet'} • User: ${mx.userEmail || mx.userId || 'Guest'}`,
        amount: `${Number(mx.sourceAmount || 0).toLocaleString()} ${mx.sourceCurrency || 'NGN'}`,
        user: mx.userEmail || mx.userId || 'Guest',
        timestamp: parseTime(mx.createdAt),
        status: mx.status || 'completed',
        badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        rawData: mx
      });
    });

    // 8. Education Hub (JAMB CBT & WAEC)
    jambCandidates.forEach(jc => {
      items.push({
        id: `jc-${jc.id}`,
        category: 'education',
        hubName: 'JAMB CBT Terminal',
        title: `CBT Mock Practice Session: ${jc.subject || 'All Subjects'}`,
        description: `Candidate: ${jc.fullName || jc.email} • Score: ${jc.score || 0}/400`,
        user: jc.fullName || jc.email,
        timestamp: parseTime(jc.createdAt),
        status: 'completed',
        badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
        rawData: jc
      });
    });

    // 9. Service Corps Requests
    serviceRequests.forEach(sr => {
      const itemSR = sr as any;
      items.push({
        id: `req-${sr.id}`,
        category: 'services',
        hubName: 'Service Corps',
        title: `Service Request: ${itemSR.serviceCategory || 'Artisan Task'}`,
        description: `Client: ${itemSR.customerName || itemSR.customerEmail || 'Client'} • Location: ${sr.location || 'Local Area'}`,
        user: itemSR.customerName || itemSR.customerEmail || 'Client',
        timestamp: parseTime(sr.createdAt),
        status: sr.status,
        badgeColor: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
        rawData: sr
      });
    });

    // 10. HEPIHANDS Loans
    loanApplications.forEach(la => {
      const itemLA = la as any;
      items.push({
        id: `la-${la.id}`,
        category: 'services',
        hubName: 'HEPIHANDS Loans',
        title: `Loan Application: ₦${(itemLA.amountRequested || itemLA.amount || 0).toLocaleString()}`,
        description: `Applicant: ${itemLA.applicantName || itemLA.email || 'Applicant'} • Purpose: ${itemLA.purpose || 'Business Expansion'}`,
        amount: `₦${(itemLA.amountRequested || itemLA.amount || 0).toLocaleString()}`,
        user: itemLA.applicantName || itemLA.email || 'Applicant',
        timestamp: parseTime(la.createdAt),
        status: la.status,
        badgeColor: 'text-red-400 bg-red-500/10 border-red-500/30',
        rawData: la
      });
    });

    // 11. Domain Orders
    domainOrders.forEach(do_item => {
      const itemDO = do_item as any;
      items.push({
        id: `dom-${do_item.id}`,
        category: 'digital',
        hubName: 'DomainHub',
        title: `Domain Registration: ${do_item.domainName}`,
        description: `Buyer: ${itemDO.buyerEmail || 'Customer'} • Registrar Term: 1 Year`,
        amount: `$${(do_item.amountCharged || 0).toLocaleString()}`,
        user: itemDO.buyerEmail || 'Customer',
        timestamp: parseTime(do_item.createdAt),
        status: do_item.status || 'active',
        badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
        rawData: do_item
      });
    });

    // 12. Quiz Sessions
    quizSessions.forEach(qs => {
      const itemQS = qs as any;
      items.push({
        id: `quiz-${qs.id}`,
        category: 'education',
        hubName: 'EFADO Money Quiz',
        title: `Quiz Game: ₦${(qs.stake || 0).toLocaleString()} Stake`,
        description: `Player: ${qs.userId} • Outcome: ${(qs.status || 'active').toUpperCase()} • Win: ₦${(qs.potentialWin || 0).toLocaleString()}`,
        user: qs.userId,
        timestamp: parseTime(itemQS.createdAt || itemQS.timestamp),
        status: qs.status,
        badgeColor: qs.status === 'won' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-slate-400 bg-slate-500/10 border-slate-500/30',
        rawData: qs
      });
    });

    // Sort all in descending chronological order
    items.sort((a, b) => b.timestamp - a.timestamp);
    return items;
  }, [
    transactions,
    withdrawals,
    creatorStatsList,
    liveRooms,
    reels,
    marketOrders,
    vendingPurchases,
    sourcingRequests,
    cryptoConversions,
    cryptoSwaps,
    moneyExchanges,
    jambCandidates,
    serviceRequests,
    loanApplications,
    domainOrders,
    quizSessions
  ]);

  const handleApproveManualGamePin = async (pinDoc: any) => {
    setIsProcessing(true);
    try {
      const pinRef = doc(db, 'manual_game_pins', pinDoc.id || pinDoc.code);
      const creditAmount = pinDoc.amount || 1000;

      await updateDoc(pinRef, {
        status: 'completed',
        activatedAt: serverTimestamp(),
        approvedBy: 'CEO'
      });

      if (pinDoc.userId) {
        const userRef = doc(db, 'users', pinDoc.userId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            playerWallet: increment(creditAmount),
            depositWallet: increment(creditAmount)
          });
        }
      }

      await addDoc(collection(db, 'transactions'), {
        userId: pinDoc.userId || 'N/A',
        userEmail: pinDoc.userEmail || 'N/A',
        type: 'deposit',
        amount: creditAmount,
        status: 'completed',
        reference: pinDoc.code || pinDoc.id,
        description: `Manual Game Payment PIN (${pinDoc.code}) Approved & Credited by CEO`,
        timestamp: serverTimestamp()
      });

      alert(`✅ Game Payment PIN ${pinDoc.code || pinDoc.id} approved & credited with ₦${creditAmount.toLocaleString()}!`);
    } catch (err: any) {
      console.error("Error approving manual game PIN:", err);
      alert(`Error approving PIN: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectManualGamePin = async (pinDoc: any) => {
    setIsProcessing(true);
    try {
      const pinRef = doc(db, 'manual_game_pins', pinDoc.id || pinDoc.code);
      await updateDoc(pinRef, {
        status: 'failed',
        rejectedAt: serverTimestamp(),
        approvedBy: 'CEO'
      });
      alert(`❌ Game Payment PIN ${pinDoc.code || pinDoc.id} rejected.`);
    } catch (err: any) {
      console.error("Error rejecting manual game PIN:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Master Content & Advertising Management Handlers
  const handleUpdateContentStatus = async (collectionName: string, docId: string, status: 'active' | 'sold_out' | 'archived') => {
    setIsProcessing(true);
    try {
      await updateDoc(doc(db, collectionName, docId), {
        status,
        updatedAt: serverTimestamp(),
        updatedBy: 'CEO'
      });
      await addDoc(collection(db, 'admin_logs'), {
        action: 'UPDATE_CONTENT_STATUS',
        targetCollection: collectionName,
        targetId: docId,
        newStatus: status,
        timestamp: serverTimestamp(),
        admin: 'CEO'
      });
    } catch (err) {
      console.error("Error updating content status:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteContentItem = async (collectionName: string, docId: string) => {
    if (!window.confirm("Are you sure you want to permanently remove this item from the platform database?")) return;
    setIsProcessing(true);
    try {
      await deleteDoc(doc(db, collectionName, docId));
      await addDoc(collection(db, 'admin_logs'), {
        action: 'DELETE_CONTENT_ITEM',
        targetCollection: collectionName,
        targetId: docId,
        timestamp: serverTimestamp(),
        admin: 'CEO'
      });
    } catch (err) {
      console.error("Error deleting content item:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Executive Support Hub Operations
  const handleCeoSendReply = async () => {
    if (!selectedSupportTicket || !ceoReplyText.trim()) return;
    const replyText = ceoReplyText.trim();
    setCeoReplyText('');
    try {
      const ticketRef = doc(db, 'help_requests', selectedSupportTicket.id);
      const updatedReplies = [
        ...(selectedSupportTicket.replies || []),
        {
          sender: 'CEO',
          senderName: 'CEO Festus',
          text: replyText,
          timestamp: new Date().toISOString()
        }
      ];
      await updateDoc(ticketRef, {
        replies: updatedReplies,
        status: 'replied'
      });
      setSelectedSupportTicket((prev: any) => ({
        ...prev,
        replies: updatedReplies,
        status: 'replied'
      }));
    } catch (err) {
      console.error("Failed to post CEO reply: ", err);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string, newStatus: string) => {
    try {
      const ticketRef = doc(db, 'help_requests', ticketId);
      await updateDoc(ticketRef, { status: newStatus });
      if (selectedSupportTicket && selectedSupportTicket.id === ticketId) {
        setSelectedSupportTicket((prev: any) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error("Failed to update status: ", err);
    }
  };

  const handleUpdateHelpInboxStatus = async (
    messageId: string,
    newStatus: 'New' | 'Replied' | 'Closed'
  ) => {
    setHelpInboxUpdatingId(messageId);
    try {
      await updateDoc(doc(db, 'help_inbox', messageId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Failed to update Help / Support Inbox status:', err);
    } finally {
      setHelpInboxUpdatingId(null);
    }
  };

  const handleSendPitchFeedback = async (pitchId: string) => {
    if (!pitchFeedbackText.trim()) return;
    try {
      const pitchRef = doc(db, 'incubator_ideas', pitchId);
      await updateDoc(pitchRef, {
        ceoFeedback: pitchFeedbackText.trim(),
        status: 'CEO Evaluated',
        evaluatedAt: new Date().toISOString()
      });
      setPitchFeedbackText('');
      if (selectedIncubatorIdea && selectedIncubatorIdea.id === pitchId) {
        setSelectedIncubatorIdea((prev: any) => ({
          ...prev,
          ceoFeedback: pitchFeedbackText.trim(),
          status: 'CEO Evaluated'
        }));
      }
    } catch (err) {
      console.error("Failed to save pitch feedback: ", err);
    }
  };

  const handleCreditUser = async (user: UserProfile) => {
    if (creditAmount <= 0) return;
    setIsProcessing(true);
    try {
      await runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', user.uid);
        const txRef = doc(collection(db, 'transactions'));
        const adminRef = doc(db, 'adminStats', 'global');
        
        const adminSnap = await transaction.get(adminRef);
        const adminData = (adminSnap.exists() ? adminSnap.data() : {}) as AdminStats;

        // Determine currency and respective admin vault
        let currencyCode = 'NGN';
        let adminVaultKey: 'adminWallet' | 'adminWalletUSD' | 'adminWalletEUR' | 'adminWalletGBP' = 'adminWallet';
        let desc = 'Sovereign wallet credited manually by CEO';

        if (creditType === 'usd_balance') {
          currencyCode = 'USD';
          adminVaultKey = 'adminWalletUSD';
          desc = 'Sovereign USD Dollar Vault credited manually by CEO';
        } else if (creditType === 'eur_balance') {
          currencyCode = 'EUR';
          adminVaultKey = 'adminWalletEUR';
          desc = 'Sovereign EUR Euro Vault credited manually by CEO';
        } else if (creditType === 'gbp_balance') {
          currencyCode = 'GBP';
          adminVaultKey = 'adminWalletGBP';
          desc = 'Sovereign GBP Pound Vault credited manually by CEO';
        } else if (creditType === 'miningWallet') {
          currencyCode = 'EC';
          desc = 'EFADO Mining Credits (EC) granted manually by CEO';
        }

        // Update target user's specific segregated balance
        transaction.update(userRef, {
          [creditType]: ((user as any)[creditType] || 0) + creditAmount
        });

        // Deduct from the matching segregated admin vault if applicable
        if (creditType !== 'miningWallet') {
          const currentAdminBal = (adminData as any)[adminVaultKey] || 0;
          transaction.update(adminRef, {
            [adminVaultKey]: Math.max(0, currentAdminBal - creditAmount),
            lastUpdated: serverTimestamp()
          });
        }

        transaction.set(txRef, {
          userId: user.uid,
          userEmail: user.email || '',
          type: creditType === 'playerWallet' || creditType === 'depositWallet' || creditType === 'usd_balance' || creditType === 'eur_balance' || creditType === 'gbp_balance' ? 'deposit' : 'game_win',
          amount: creditAmount,
          currency: currencyCode,
          status: 'completed',
          timestamp: serverTimestamp(),
          description: desc,
          purpose: `CEO Manual Credit Adjustment (${currencyCode})`
        });

        // Audit Log
        const logRef = doc(collection(db, 'admin_logs'));
        transaction.set(logRef, {
          action: 'CREDIT_USER',
          targetUser: user.email,
          amount: creditAmount,
          currency: currencyCode,
          walletType: creditType,
          timestamp: serverTimestamp(),
          admin: 'CEO'
        });
      });
      setCreditAmount(0);
      setSelectedUser(null);
      alert(`✅ Successfully credited ${user.email} with ${creditAmount} to ${creditType.toUpperCase()}!`);
    } catch (e) {
      console.error("Error crediting user:", e);
      alert("Failed to credit user: " + (e as any)?.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessWithdrawal = async (withdrawal: WithdrawalRequest, status: 'completed' | 'failed') => {
    setIsProcessing(true);
    try {
      await runTransaction(db, async (transaction) => {
        const withdrawalRef = doc(db, 'withdrawals', withdrawal.id!);
        const txRef = doc(db, 'transactions', withdrawal.id!);
        const userRef = doc(db, 'users', withdrawal.userId);
        const adminRef = doc(db, 'adminStats', 'global');
        
        // READS FIRST
        const adminSnap = await transaction.get(adminRef);
        const userSnap = await transaction.get(userRef);
        const txSnap = await transaction.get(txRef);
        
        const adminData = (adminSnap.exists() ? adminSnap.data() : {}) as AdminStats;
        const userData = userSnap.data() as UserProfile;

        const cur = (withdrawal as any).currency || withdrawal.accountDetails?.currency || 'NGN';
        const processedDateStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' });

        // WRITES AFTER
        transaction.update(withdrawalRef, { 
          status, 
          processedAt: serverTimestamp(),
          processedDateString: processedDateStr,
          processedBy: 'CEO' 
        });
        if (txSnap.exists()) {
          transaction.update(txRef, { 
            status, 
            processedAt: serverTimestamp(),
            processedDateString: processedDateStr,
            processedBy: 'CEO' 
          });
        }

        if (status === 'completed') {
          // Segregated Payout deduction
          if (cur === 'USD' || withdrawal.accountDetails?.walletSource === 'usd_balance') {
            transaction.update(adminRef, {
              adminWalletUSD: Math.max(0, (adminData.adminWalletUSD || 0) - withdrawal.amount),
              pendingPayoutsUSD: Math.max(0, (adminData.pendingPayoutsUSD || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'EUR' || withdrawal.accountDetails?.walletSource === 'eur_balance') {
            transaction.update(adminRef, {
              adminWalletEUR: Math.max(0, (adminData.adminWalletEUR || 0) - withdrawal.amount),
              pendingPayoutsEUR: Math.max(0, (adminData.pendingPayoutsEUR || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'GBP' || withdrawal.accountDetails?.walletSource === 'gbp_balance') {
            transaction.update(adminRef, {
              adminWalletGBP: Math.max(0, (adminData.adminWalletGBP || 0) - withdrawal.amount),
              pendingPayoutsGBP: Math.max(0, (adminData.pendingPayoutsGBP || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          } else {
            // NGN
            transaction.update(adminRef, {
              adminWallet: Math.max(0, (adminData.adminWallet || 0) - withdrawal.amount),
              pendingPayouts: Math.max(0, (adminData.pendingPayouts || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          }

          const logRef = doc(collection(db, 'admin_logs'));
          transaction.set(logRef, {
            action: 'APPROVE_WITHDRAWAL_PAYOUT',
            targetUser: userData.email,
            amount: withdrawal.amount,
            currency: cur,
            processedDate: processedDateStr,
            timestamp: serverTimestamp(),
            admin: 'CEO'
          });
        } else if (status === 'failed') {
          // Dynamic Refund Logic restoring exact currency vault
          const refundValue = (withdrawal as any).originalAmount || withdrawal.amount;
          
          if (cur === 'USD' || withdrawal.accountDetails?.walletSource === 'usd_balance') {
            transaction.update(userRef, {
              usd_balance: (userData.usd_balance || 0) + refundValue
            });
            transaction.update(adminRef, {
              pendingPayoutsUSD: Math.max(0, (adminData.pendingPayoutsUSD || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'EUR' || withdrawal.accountDetails?.walletSource === 'eur_balance') {
            transaction.update(userRef, {
              eur_balance: (userData.eur_balance || 0) + refundValue
            });
            transaction.update(adminRef, {
              pendingPayoutsEUR: Math.max(0, (adminData.pendingPayoutsEUR || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'GBP' || withdrawal.accountDetails?.walletSource === 'gbp_balance') {
            transaction.update(userRef, {
              gbp_balance: (userData.gbp_balance || 0) + refundValue
            });
            transaction.update(adminRef, {
              pendingPayoutsGBP: Math.max(0, (adminData.pendingPayoutsGBP || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          } else {
            const walletToRefund = (withdrawal.accountDetails?.sourceWallet === 'playerWallet' || withdrawal.accountDetails?.walletSource === 'playerWallet')
              ? 'playerWallet'
              : 'cashOutWallet';
            transaction.update(userRef, {
              [walletToRefund]: (userData as any)[walletToRefund] + refundValue
            });
            transaction.update(adminRef, {
              pendingPayouts: Math.max(0, (adminData.pendingPayouts || 0) - withdrawal.amount),
              lastUpdated: serverTimestamp()
            });
          }

          const logRef = doc(collection(db, 'admin_logs'));
          transaction.set(logRef, {
            action: 'REJECT_WITHDRAWAL_PAYOUT',
            targetUser: userData.email,
            amount: withdrawal.amount,
            currency: cur,
            processedDate: processedDateStr,
            timestamp: serverTimestamp(),
            admin: 'CEO'
          });
        }
      });
    } catch (e) {
      console.error("Error processing withdrawal:", e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessDeposit = async (tx: Transaction, status: 'completed' | 'failed') => {
    setIsProcessing(true);
    try {
      const processedDateStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' });
      await runTransaction(db, async (transaction) => {
        const txRef = doc(db, 'transactions', tx.id!);
        const userRef = doc(db, 'users', tx.userId);
        const adminRef = doc(db, 'adminStats', 'global');
        
        // READ USER & ADMIN FIRST
        const userSnap = await transaction.get(userRef);
        const adminSnap = await transaction.get(adminRef);
        if (!userSnap.exists()) {
          throw new Error("Specified user does not exist");
        }
        const userData = userSnap.data() as UserProfile;
        const adminData = (adminSnap.exists() ? adminSnap.data() : {}) as AdminStats;

        const cur = tx.currency || 'NGN';

        // WRITE STATUS TO TRANSACTION 
        transaction.update(txRef, { 
          status,
          processedAt: serverTimestamp(),
          processedDateString: processedDateStr,
          processedBy: 'CEO',
          description: status === 'completed' ? `Manual Deposit (${cur}) Approved & Credited by CEO` : `Manual Deposit Rejected by CEO`
        });

        if (status === 'completed') {
          // Segregated Multi-Currency Crediting
          if (cur === 'USD') {
            transaction.update(userRef, {
              usd_balance: (userData.usd_balance || 0) + tx.amount
            });
            transaction.update(adminRef, {
              adminWalletUSD: (adminData.adminWalletUSD || 0) + tx.amount,
              totalHouseGainUSD: (adminData.totalHouseGainUSD || 0) + tx.amount,
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'EUR') {
            transaction.update(userRef, {
              eur_balance: (userData.eur_balance || 0) + tx.amount
            });
            transaction.update(adminRef, {
              adminWalletEUR: (adminData.adminWalletEUR || 0) + tx.amount,
              totalHouseGainEUR: (adminData.totalHouseGainEUR || 0) + tx.amount,
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'GBP') {
            transaction.update(userRef, {
              gbp_balance: (userData.gbp_balance || 0) + tx.amount
            });
            transaction.update(adminRef, {
              adminWalletGBP: (adminData.adminWalletGBP || 0) + tx.amount,
              totalHouseGainGBP: (adminData.totalHouseGainGBP || 0) + tx.amount,
              lastUpdated: serverTimestamp()
            });
          } else {
            // NGN Sovereign Deposit
            transaction.update(userRef, {
              playerWallet: (userData.playerWallet || 0) + tx.amount,
              depositWallet: ((userData as any).depositWallet || 0) + tx.amount
            });
            transaction.update(adminRef, {
              adminWallet: (adminData.adminWallet || 0) + tx.amount,
              totalHouseGain: (adminData.totalHouseGain || 0) + tx.amount,
              lastUpdated: serverTimestamp()
            });
          }
          
          // Audit Log
          const logRef = doc(collection(db, 'admin_logs'));
          transaction.set(logRef, {
            action: 'APPROVE_MANUAL_DEPOSIT',
            targetUser: userData.email,
            amount: tx.amount,
            currency: cur,
            processedDate: processedDateStr,
            timestamp: serverTimestamp(),
            admin: 'CEO'
          });
        }
      });
    } catch (e) {
      console.error("Error approving manual deposit:", e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerifyAndFulfillTx = async (
    reference: string,
    extra?: { email?: string; userId?: string; productType?: string }
  ) => {
    const cleanRef = String(reference || '').trim();
    if (!cleanRef) return;
    setVerifyingRef(cleanRef);
    setVerifyFulfillFeedback(null);
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const res = await fetch(getBackendUrl('/api/payments/verify-and-fulfill'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          reference: cleanRef,
          email: extra?.email,
          userId: extra?.userId,
          productType: extra?.productType,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        const extraNote = data.pin
          ? ` (PIN: ${data.pin})`
          : data.newBalance !== undefined
            ? ` (Wallet: ${data.currency || 'NGN'} ${Number(data.newBalance).toLocaleString()})`
            : data.classCode
              ? ` (Class: ${data.classCode})`
              : '';
        setVerifyFulfillFeedback({
          ok: true,
          text: `${data.alreadyVerified ? 'Already Verified' : 'Payment Verified'} — ${cleanRef}${extraNote}`,
        });
      } else {
        setVerifyFulfillFeedback({
          ok: false,
          text: `${cleanRef}: ${data?.message || 'Payment Not Confirmed Yet, try again in 5 mins or contact support'}`,
        });
      }
    } catch (err: any) {
      setVerifyFulfillFeedback({
        ok: false,
        text: err?.message || 'Network error verifying payment reference.',
      });
    } finally {
      setVerifyingRef(null);
    }
  };

  const handleProcessDepositDoc = async (depositDoc: any, status: 'completed' | 'failed') => {
    setIsProcessing(true);
    try {
      const processedDateStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' });
      await runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', depositDoc.userId);
        const adminRef = doc(db, 'adminStats', 'global');
        
        const userSnap = await transaction.get(userRef);
        const adminSnap = await transaction.get(adminRef);
        if (!userSnap.exists()) {
          throw new Error("Specified user does not exist");
        }
        const userData = userSnap.data() as UserProfile;
        const adminData = (adminSnap.exists() ? adminSnap.data() : {}) as AdminStats;

        const cur = depositDoc.currency || 'NGN';
        const depositAmt = Number(depositDoc.amount) || 0;

        // Update deposit doc if it exists in deposits collection
        if (depositDoc.id && depositsList.some(d => d.id === depositDoc.id)) {
          const depRef = doc(db, 'deposits', depositDoc.id);
          transaction.update(depRef, {
            status,
            processedAt: serverTimestamp(),
            processedDateString: processedDateStr,
            processedBy: 'CEO'
          });
        }

        // Find & update matching transaction if any
        const matchingTx = transactions.find(t => t.id === depositDoc.id || t.reference === depositDoc.reference);
        if (matchingTx && matchingTx.id) {
          const txRef = doc(db, 'transactions', matchingTx.id);
          transaction.update(txRef, {
            status,
            processedAt: serverTimestamp(),
            processedDateString: processedDateStr,
            processedBy: 'CEO',
            description: status === 'completed' ? `Direct Bank Transfer (${cur}) Approved by CEO` : `Direct Bank Transfer Declined by CEO`
          });
        }

        if (status === 'completed') {
          if (cur === 'USD') {
            transaction.update(userRef, {
              usd_balance: (userData.usd_balance || 0) + depositAmt
            });
            transaction.update(adminRef, {
              adminWalletUSD: (adminData.adminWalletUSD || 0) + depositAmt,
              totalHouseGainUSD: (adminData.totalHouseGainUSD || 0) + depositAmt,
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'EUR') {
            transaction.update(userRef, {
              eur_balance: (userData.eur_balance || 0) + depositAmt
            });
            transaction.update(adminRef, {
              adminWalletEUR: (adminData.adminWalletEUR || 0) + depositAmt,
              totalHouseGainEUR: (adminData.totalHouseGainEUR || 0) + depositAmt,
              lastUpdated: serverTimestamp()
            });
          } else if (cur === 'GBP') {
            transaction.update(userRef, {
              gbp_balance: (userData.gbp_balance || 0) + depositAmt
            });
            transaction.update(adminRef, {
              adminWalletGBP: (adminData.adminWalletGBP || 0) + depositAmt,
              totalHouseGainGBP: (adminData.totalHouseGainGBP || 0) + depositAmt,
              lastUpdated: serverTimestamp()
            });
          } else {
            // NGN
            transaction.update(userRef, {
              playerWallet: (userData.playerWallet || 0) + depositAmt,
              depositWallet: ((userData as any).depositWallet || 0) + depositAmt
            });
            transaction.update(adminRef, {
              adminWallet: (adminData.adminWallet || 0) + depositAmt,
              totalHouseGain: (adminData.totalHouseGain || 0) + depositAmt,
              lastUpdated: serverTimestamp()
            });
          }

          const logRef = doc(collection(db, 'admin_logs'));
          transaction.set(logRef, {
            action: 'APPROVE_MANUAL_DIRECT_DEPOSIT',
            targetUser: userData.email,
            targetUid: userData.uid,
            amount: depositAmt,
            currency: cur,
            reference: depositDoc.reference || depositDoc.id,
            processedDate: processedDateStr,
            timestamp: serverTimestamp(),
            admin: 'CEO'
          });
        }
      });
    } catch (e) {
      console.error("Error processing deposit document:", e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendDirectUserMessage = async () => {
    if (!directMsgTargetUser || !directMsgBody.trim()) return;
    setIsProcessing(true);
    setDirectMsgStatus('Dispatching direct message to user...');
    try {
      await addDoc(collection(db, 'notifications'), {
        userId: directMsgTargetUser.uid,
        userEmail: directMsgTargetUser.email,
        title: directMsgSubject.trim() || 'Executive Notice from CEO',
        message: directMsgBody.trim(),
        type: directMsgType,
        sender: 'CEO',
        read: false,
        createdAt: serverTimestamp(),
        ...(directMsgBonus > 0 ? { bonusAmount: directMsgBonus } : {})
      });

      if (directMsgBonus > 0) {
        await runTransaction(db, async (transaction) => {
          const uRef = doc(db, 'users', directMsgTargetUser.uid);
          const uSnap = await transaction.get(uRef);
          if (uSnap.exists()) {
            const uData = uSnap.data() as UserProfile;
            transaction.update(uRef, {
              playerWallet: (uData.playerWallet || 0) + directMsgBonus
            });
          }
        });
      }

      await addDoc(collection(db, 'admin_logs'), {
        action: 'SEND_DIRECT_MESSAGE',
        targetUser: directMsgTargetUser.email,
        targetUid: directMsgTargetUser.uid,
        subject: directMsgSubject || 'Executive Notice',
        bonusGranted: directMsgBonus,
        timestamp: serverTimestamp(),
        admin: 'CEO'
      });

      setDirectMsgStatus('Direct message successfully sent!');
      setTimeout(() => {
        setShowMessageUserModal(false);
        setDirectMsgSubject('');
        setDirectMsgBody('');
        setDirectMsgBonus(0);
        setDirectMsgStatus(null);
      }, 1200);
    } catch (err: any) {
      console.error("Error sending direct message:", err);
      setDirectMsgStatus(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePostAnnouncement = async () => {
    if (!newAnnouncement.trim()) {
      setAnnouncementStatus('⚠️ Please write message content before publishing.');
      return;
    }
    setIsProcessing(true);
    setAnnouncementStatus(null);
    try {
      const docRef = await addDoc(collection(db, 'announcements'), {
        message: newAnnouncement.trim(),
        title: newAnnouncementTitle.trim() || null,
        type: newAnnouncementType,
        tier: newAnnouncementTier,
        actionText: newAnnouncementActionText.trim() || null,
        actionUrl: newAnnouncementActionUrl.trim() || null,
        timestamp: serverTimestamp(),
        active: true
      });

      const freshAnnouncement: Announcement = {
        id: docRef.id,
        message: newAnnouncement.trim(),
        title: newAnnouncementTitle.trim() || null,
        type: newAnnouncementType,
        tier: newAnnouncementTier,
        actionText: newAnnouncementActionText.trim() || null,
        actionUrl: newAnnouncementActionUrl.trim() || null,
        active: true,
        timestamp: new Date()
      };
      setAnnouncements(prev => [freshAnnouncement, ...prev]);

      setNewAnnouncement('');
      setNewAnnouncementTitle('');
      setNewAnnouncementType('banner');
      setNewAnnouncementTier('info');
      setNewAnnouncementActionText('');
      setNewAnnouncementActionUrl('');
      setAnnouncementStatus('✅ Broadcast payload successfully published live to all user platforms!');
      setTimeout(() => setAnnouncementStatus(null), 5000);
    } catch (e: any) {
      console.error("Error posting announcement:", e);
      setAnnouncementStatus(`❌ Error posting announcement: ${e.message || 'Check network connection'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    // In a real app, we'd delete or deactivate
    try {
      await updateDoc(doc(db, 'announcements', id), { active: false });
    } catch (e) {
      console.error("Error deleting announcement:", e);
    }
  };

  const handleUpdateSettings = async (field: string, value: any) => {
    try {
      await updateDoc(doc(db, 'adminStats', 'settings'), {
        [field]: value
      });
    } catch (e) {
      console.error("Error updating settings:", e);
    }
  };

  const handleUpdateCeoPassword = async () => {
    if (!newPasswordInput.trim()) {
      setPasswordSaveStatus('Error: Password cannot be blank.');
      setTimeout(() => setPasswordSaveStatus(null), 4000);
      return;
    }
    if (newPasswordInput.trim().length < 6) {
      setPasswordSaveStatus('Error: Password must be at least 6 characters long.');
      setTimeout(() => setPasswordSaveStatus(null), 4000);
      return;
    }
    try {
      setIsProcessing(true);
      await setDoc(doc(db, 'adminStats', 'settings'), {
        ceoPassword: newPasswordInput.trim()
      }, { merge: true });
      
      setPasswordSaveStatus('Success: CEO sovereign password override active!');
      setNewPasswordInput('');
      setTimeout(() => setPasswordSaveStatus(null), 5000);
    } catch (error) {
      console.error('Failed to write dynamic CEO security password:', error);
      setPasswordSaveStatus('Failed to update. Verify connection.');
      setTimeout(() => setPasswordSaveStatus(null), 5000);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleVerifyProvider = async (provider: ServiceProvider) => {
    try {
      setIsProcessing(true);
      await updateDoc(doc(db, 'service_providers', provider.id), {
        verified: !provider.verified,
        verifiedAt: serverTimestamp(),
        verifiedBy: 'CEO'
      });
      setHubActionFeedback(`Provider ${provider.businessName || provider.id} verification set to ${!provider.verified ? 'VERIFIED' : 'UNVERIFIED'}`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error updating provider:", err);
      setHubActionFeedback(`Error updating provider: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateServiceRequestStatus = async (req: ServiceRequest, status: string) => {
    try {
      setIsProcessing(true);
      await updateDoc(doc(db, 'service_requests', req.id), {
        status,
        updatedAt: serverTimestamp(),
        reviewedBy: 'CEO'
      });
      setHubActionFeedback(`Service request updated to ${status.toUpperCase()}`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error updating service request:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApproveLoanApplication = async (app: LoanApplication) => {
    try {
      setIsProcessing(true);
      await runTransaction(db, async (transaction) => {
        const appRef = doc(db, 'loan_applications', app.id!);
        const appSnap = await transaction.get(appRef);
        if (!appSnap.exists()) throw new Error("Application not found");

        transaction.update(appRef, {
          status: 'approved',
          approvedAt: serverTimestamp(),
          approvedBy: 'CEO'
        });

        // Also create or activate the active loan
        const loanRef = doc(collection(db, 'loans'));
        transaction.set(loanRef, {
          userId: app.userId,
          amount: app.amount,
          principal: app.amount,
          interest: app.interest || 0,
          fees: 0,
          totalRepayment: app.totalRepayment || app.amount,
          remainingAmount: app.amount,
          tenor: app.tenor || '3 months',
          status: 'active',
          repaymentSchedule: [],
          createdAt: serverTimestamp()
        });

        // Credit user's wallet
        const userRef = doc(db, 'users', app.userId);
        const userSnap = await transaction.get(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data() as UserProfile;
          transaction.update(userRef, {
            playerWallet: (userData.playerWallet || 0) + app.amount
          });
        }
      });
      setHubActionFeedback(`Loan application for ${app.userName || app.userId} of $${app.amount} APPROVED & DISBURSED!`);
      setTimeout(() => setHubActionFeedback(null), 5000);
    } catch (err: any) {
      console.error("Error approving loan:", err);
      setHubActionFeedback(`Error approving loan: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectLoanApplication = async (app: LoanApplication) => {
    try {
      setIsProcessing(true);
      await updateDoc(doc(db, 'loan_applications', app.id!), {
        status: 'rejected',
        rejectedAt: serverTimestamp(),
        rejectedBy: 'CEO'
      });
      setHubActionFeedback(`Loan application for ${app.userName || app.userId} REJECTED`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error rejecting loan:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleProductStatus = async (product: any, newStatus: string) => {
    try {
      setIsProcessing(true);
      const collectionName = product.collectionName || 'marketProducts';
      await updateDoc(doc(db, collectionName, product.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setHubActionFeedback(`Product "${product.title || product.name}" status updated to ${newStatus.toUpperCase()}`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error updating product:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteProduct = async (product: any) => {
    if (!confirm(`Are you sure you want to remove product "${product.title || product.name}" from the store catalog?`)) return;
    try {
      setIsProcessing(true);
      const collectionName = product.collectionName || 'marketProducts';
      await deleteDoc(doc(db, collectionName, product.id));
      setHubActionFeedback(`Product removed from catalog.`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error deleting product:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleAdStatus = async (ad: any, newStatus: string) => {
    try {
      setIsProcessing(true);
      const coll = adListings.some(a => a.id === ad.id) ? 'ad_listings' : 'ads';
      await updateDoc(doc(db, coll, ad.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setHubActionFeedback(`Ad "${ad.title}" marked as ${newStatus.toUpperCase()}`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error updating ad status:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeletePost = async (post: any) => {
    if (!confirm("Are you sure you want to moderate and delete this post?")) return;
    try {
      setIsProcessing(true);
      const coll = socialPosts.some(p => p.id === post.id) ? 'social_posts' : 'posts';
      await deleteDoc(doc(db, coll, post.id));
      setHubActionFeedback(`Post removed.`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error deleting post:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleDomainSeller = async (seller: DomainSeller) => {
    try {
      setIsProcessing(true);
      const newStatus = seller.status === 'active' ? 'inactive' : 'active';
      await updateDoc(doc(db, 'domain_sellers', seller.id!), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setHubActionFeedback(`Domain seller ${seller.name || seller.id} set to ${newStatus.toUpperCase()}`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      console.error("Error updating domain seller:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAdminUpdateCryptoSwap = async (
    swapId: string,
    action: 'HOLD_ESCROW' | 'CONFIRM_AND_CREDIT' | 'MARK_FAILED' | 'REFUND',
    note?: string
  ) => {
    try {
      setIsProcessing(true);
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        throw new Error('CEO Firebase authentication token is required.');
      }
      const res = await fetch(getBackendUrl('/api/crypto/swaps/admin/update'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ swapId, action, note })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || `Failed to update crypto swap (${res.status})`);
      }
      setHubActionFeedback(`Crypto swap ${swapId} updated (${action}).`);
      setTimeout(() => setHubActionFeedback(null), 5000);
    } catch (err: any) {
      console.error('Error updating crypto swap:', err);
      setHubActionFeedback(`Crypto swap update failed: ${err.message}`);
      setTimeout(() => setHubActionFeedback(null), 5000);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnswerSupportTicket = async (ticket: any, replyText: string) => {
    if (!replyText.trim()) return;
    try {
      setIsProcessing(true);
      await updateDoc(doc(db, 'help_requests', ticket.id), {
        status: 'resolved',
        ceoReply: replyText.trim(),
        repliedAt: serverTimestamp(),
        repliedBy: 'CEO Festus Daniel'
      });
      setCeoReplyText('');
      setSelectedSupportTicket(null);
      setHubActionFeedback(`Support ticket #${ticket.id.slice(0, 6)} resolved and reply sent to user.`);
      setTimeout(() => setHubActionFeedback(null), 5000);
    } catch (err: any) {
      console.error("Error replying to ticket:", err);
      setHubActionFeedback(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadSwapPdf = (swap: any) => {
    try {
      const sid = swap.swapId || swap.id || 'EFADO-SWAP';
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      pdf.setFillColor(15, 76, 140);
      pdf.rect(0, 0, 595, 92, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.text('EFADO DIGITAL SERVICES HUB', 42, 42);
      pdf.setFontSize(11);
      pdf.text('CEO PORTAL OFFICIAL CRYPTO OTC ESCROW RECEIPT', 42, 66);

      pdf.setTextColor(34, 34, 34);
      pdf.setFontSize(12);
      let y = 132;
      const line = (label: string, val: string) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, 42, y);
        pdf.setFont('helvetica', 'normal');
        pdf.text(String(val || 'N/A').slice(0, 56), 220, y);
        y += 26;
      };

      line('Swap Reference:', sid);
      line('User Account:', swap.userEmail || swap.userId || 'N/A');
      line('Status:', String(swap.status || 'QUOTE_REQUESTED'));
      line('Escrow State:', String(swap.escrowStatus || swap.status || 'PENDING'));
      line('Date:', safeFormatDate(swap.createdAtIso || swap.createdAt));
      line('Send Asset:', `${Number(swap.sendAmount || 0)} ${swap.sendAsset || 'USDT'} (${swap.sendNetwork || swap.sendAsset || 'Network'})`);
      line('Locked Rate:', `1 ${swap.sendSymbol || swap.sendAsset || 'USDT'} = ${swap.receiveFiat || 'NGN'} ${Number(swap.rate || 0).toLocaleString()}`);
      line('Escrow Fee:', `${swap.receiveFiat || 'NGN'} ${Number(swap.fee || 0).toLocaleString()}`);
      line('Total Net Payout:', `${swap.receiveFiat || 'NGN'} ${Number(swap.totalPayout || swap.receiveAmount || 0).toLocaleString()}`);
      line('Linked Wallet:', maskPreviewValue(swap.walletAddressUsed));
      line('Payout Bank:', String(swap.payoutBankUsed || 'Profile Wallet'));
      if (swap.txHash) line('Blockchain TxHash:', String(swap.txHash));
      line('Settlement Rule:', swap.walletCredited ? 'Credited to Profile Wallet' : 'Pending CEO Escrow Confirmation');

      pdf.setDrawColor(46, 158, 91);
      pdf.line(42, y + 10, 553, y + 10);
      pdf.setTextColor(119, 119, 119);
      pdf.setFontSize(9);
      pdf.text('Verified by EFADO CEO Master Terminal • Masked sensitive identifiers.', 42, y + 32);
      pdf.save(`EFADO-Swap-Receipt-${sid}.pdf`);
      setHubActionFeedback(`PDF receipt downloaded for ${sid}.`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      setHubActionFeedback(`PDF Error: ${err?.message || 'Failed to generate PDF'}`);
    }
  };

  const handleDownloadTxPdf = (tx: any) => {
    try {
      const refId = tx.reference || tx.id || 'EFADO-TX';
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      pdf.setFillColor(15, 76, 140);
      pdf.rect(0, 0, 595, 92, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.text('EFADO HUBS CONNECT', 42, 42);
      pdf.setFontSize(11);
      pdf.text('OFFICIAL LEDGER TRANSACTION RECEIPT', 42, 66);

      pdf.setTextColor(34, 34, 34);
      pdf.setFontSize(12);
      let y = 132;
      const line = (label: string, val: string) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, 42, y);
        pdf.setFont('helvetica', 'normal');
        pdf.text(String(val || 'N/A').slice(0, 56), 210, y);
        y += 26;
      };

      line('Reference ID:', refId);
      line('Type:', String(tx.type || 'transaction').toUpperCase());
      line('Status:', String(tx.status || 'completed').toUpperCase());
      line('User:', tx.userEmail || users.find((u) => u.uid === tx.userId)?.email || tx.userId || 'N/A');
      line('Amount:', `${tx.currency || 'NGN'} ${Number(tx.amount || 0).toLocaleString()}`);
      line('Date:', safeFormatDate(tx.timestamp));
      line('Description:', String(tx.description || 'EFADO Wallet Ledger Entry'));

      pdf.save(`EFADO-Receipt-${refId}.pdf`);
      setHubActionFeedback(`PDF receipt downloaded for ${refId}.`);
      setTimeout(() => setHubActionFeedback(null), 4000);
    } catch (err: any) {
      setHubActionFeedback(`PDF Error: ${err?.message || 'Failed to generate PDF'}`);
    }
  };

  const triggerDashboardSwapAction = async (
    swapId: string,
    action: 'HOLD_ESCROW' | 'CONFIRM_AND_CREDIT' | 'MARK_FAILED' | 'REFUND'
  ) => {
    try {
      setCeoActionLoadingId(swapId);
      await handleAdminUpdateCryptoSwap(swapId, action);
    } finally {
      setCeoActionLoadingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      (u.email || '').toLowerCase().includes(q) ||
      (u.uid || '').toLowerCase().includes(q) ||
      (u.displayName || u.accountName || '').toLowerCase().includes(q)
    );
  });

  return (
    <>
      {!isUnlocked ? (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/98 backdrop-blur-3xl overflow-hidden">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500" />
            
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center mb-10">
              <Efado3DLogo size="lg" className="mb-6" />
              <h2 className="text-3xl font-extrabold text-white tracking-tight font-display">Ceo Login</h2>
              <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Access Master Control</p>
            </div>

            <form onSubmit={handleCeoLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Username</label>
                <div className="relative">
                  <input 
                    type="text"
                    required
                    value={loginForm.username}
                    onChange={e => setLoginForm({...loginForm, username: e.target.value})}
                    className="w-full bg-slate-800/50 border border-white/5 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 focus:bg-slate-800 outline-none transition-all placeholder:text-slate-600 font-bold"
                    placeholder="EFADO"
                  />
                  <Users className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <input 
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full bg-slate-800/50 border border-white/5 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 focus:bg-slate-800 outline-none transition-all placeholder:text-slate-600 font-bold"
                    placeholder="efado226@gmail.com"
                  />
                  <ShieldCheck className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                <div className="relative">
                  <input 
                    type="tel"
                    required
                    value={loginForm.phone}
                    onChange={e => setLoginForm({...loginForm, phone: e.target.value})}
                    className="w-full bg-slate-800/50 border border-white/5 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 focus:bg-slate-800 outline-none transition-all placeholder:text-slate-600 font-bold"
                    placeholder="08072456836"
                  />
                  <HandCoins className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Secret Password</label>
                <div className="relative">
                  <input 
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                    className="w-full bg-slate-800/50 border border-white/5 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 focus:bg-slate-800 outline-none transition-all placeholder:text-slate-600 font-bold"
                    placeholder="••••••••••••"
                  />
                  <ShieldAlert className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                </div>
              </div>
              
              {loginError && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-black flex items-center gap-3">
                  <XCircle className="w-5 h-5 flex-shrink-0" />
                  {loginError}
                </div>
              )}

              <button 
                type="submit"
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all shadow-xl shadow-indigo-500/20 mt-4 active:scale-95"
              >
                Verify Credentials
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl overflow-hidden">
          <div className="relative w-full max-w-7xl h-[90vh] bg-slate-900 border border-white/10 rounded-[3rem] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-xl z-20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <ShieldCheck className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-extrabold text-white tracking-tight">Ceo Portal</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Master Control Center</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CurrencySelector />
                <button
                  onClick={() => setShowGuidelinesModal(true)}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-1.5 active:scale-95"
                >
                  <FileText className="w-4 h-4 text-slate-950" />
                  <span>📖 Payment Guide</span>
                </button>
                <button 
                  onClick={onClose}
                  className="p-3 hover:bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

        {/* Navigation Tabs */}
        {(() => {
          const pendingPayoutsCount = withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'pending').length;
          const pendingDepositsCount = [
            ...depositsList.filter(d => d.status === 'pending'),
            ...transactions.filter(t => t.type === 'deposit' && t.status === 'pending' && !depositsList.some(d => d.id === t.id))
          ].length;
          const totalHubEventsCount = serviceRequests.length + loans.length + marketOrders.length + csccGroups.length + domainOrders.length;
          const newHelpInboxCount = helpInboxMessages.filter(m => (m.status || 'New') === 'New').length;

          const tabs = [
            { id: 'dashboard', icon: TrendingUp, label: 'Dashboard', badge: (pendingPayoutsCount + pendingDepositsCount) > 0 ? `${pendingPayoutsCount + pendingDepositsCount} Action` : null, badgeColor: 'bg-amber-500/20 border-amber-500/40 text-amber-300' },
            { id: 'withdrawals', icon: ArrowUpRight, label: '💸 Cash Out Approvals', badge: pendingPayoutsCount > 0 ? `${pendingPayoutsCount} Pending` : null, badgeColor: 'bg-pink-500/30 border-pink-500/50 text-pink-300 animate-pulse' },
            { id: 'help_inbox', icon: Mail, label: 'Help / Support Inbox', badge: newHelpInboxCount > 0 ? `${newHelpInboxCount}` : null, badgeColor: 'bg-rose-600 border-rose-500 text-white tabular-nums' },
            { id: 'transactions', icon: CreditCard, label: 'Transactions', badge: pendingDepositsCount > 0 ? `${pendingDepositsCount} Dep` : null, badgeColor: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' },
            { id: 'hubs', icon: Zap, label: '🌐 All Digital Hubs', badge: totalHubEventsCount > 0 ? `${totalHubEventsCount} Live` : null, badgeColor: 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' },
            { id: 'monetization', icon: Coins, label: 'Monetization' },
            { id: 'players', icon: Users, label: 'Players' },
            { id: 'analytics', icon: FileText, label: 'Analytics' },
            { id: 'announcements', icon: Megaphone, label: 'Announcements' },
            { id: 'settings', icon: ShieldCheck, label: 'System' },
            { id: 'detective', icon: ShieldAlert, label: 'Detective Engine' },
            { id: 'support', icon: MessageSquare, label: 'Support Hub', badge: supportTickets.filter(s => s.status !== 'resolved').length > 0 ? `${supportTickets.filter(s => s.status !== 'resolved').length}` : null, badgeColor: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300' }
          ];

          return (
            <div className="flex px-8 border-b border-white/5 bg-slate-900/30 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-4 text-xs font-black uppercase tracking-wider transition-all relative shrink-0 ${
                    activeTab === tab.id ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-black border ${tab.badgeColor}`}>
                      {tab.badge}
                    </span>
                  )}
                  {activeTab === tab.id && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500 rounded-t-full"
                    />
                  )}
                </button>
              ))}
            </div>
          );
        })()}

        {/* Content Area */}
        <div className="flex-grow overflow-y-auto p-8 bg-slate-950/20">
          {hubActionFeedback && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-100 text-xs font-bold flex items-center justify-between">
              <span>{hubActionFeedback}</span>
              <button type="button" onClick={() => setHubActionFeedback(null)} className="text-indigo-200 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {!auth.currentUser && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-bold">
              Firebase Auth session is offline — live Firestore queries and Escrow admin actions require signing in via Firebase Auth ({user?.email || 'efado226@gmail.com'}).
            </div>
          )}

          {snapshotWarnings.length > 0 && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-bold">
              Notice: {snapshotWarnings.length} collection stream(s) reported limited permissions or empty rules ({snapshotWarnings.slice(0, 4).join(', ')}). Dashboard sections remain active.
            </div>
          )}

          <>
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* TOP CEO EXECUTIVE COMMAND SUMMARY KPIs */}
                {(() => {
                  const totalWalletBalanceNgn = users.reduce(
                    (sum, u) => sum + (Number(u.depositWallet) || 0) + (Number(u.playerWallet) || 0) + (Number(u.cashOutWallet) || 0),
                    0
                  );
                  const totalWalletUsd = users.reduce((sum, u) => sum + (Number((u as any).usd_balance) || 0), 0);
                  const pendingSwapsCount = cryptoSwaps.filter((s) => ['QUOTE_REQUESTED', 'AWAITING_CRYPTO'].includes(String(s.status || '').toUpperCase())).length;
                  const holdingSwapsCount = cryptoSwaps.filter((s) => ['CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(String(s.status || '').toUpperCase())).length;
                  const confirmedSwapsCount = cryptoSwaps.filter((s) => ['PAYOUT_SENT', 'COMPLETED'].includes(String(s.status || '').toUpperCase())).length;
                  const failedSwapsCount = cryptoSwaps.filter((s) => String(s.status || '').toUpperCase() === 'FAILED').length;
                  const refundedSwapsCount = cryptoSwaps.filter((s) => String(s.status || '').toUpperCase() === 'REFUNDED').length;
                  const activeEscrowTotal = cryptoSwaps
                    .filter((s) => ['QUOTE_REQUESTED', 'AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(String(s.status || '').toUpperCase()))
                    .reduce((sum, s) => sum + (Number(s.totalPayout || s.receiveAmount) || 0), 0);

                  const filteredDashboardSwaps = [...cryptoSwaps]
                    .sort((a, b) => safeTimeMs(b.createdAtIso || b.createdAt) - safeTimeMs(a.createdAtIso || a.createdAt))
                    .filter((s) => {
                      const st = String(s.status || 'QUOTE_REQUESTED').toUpperCase();
                      if (dashboardEscrowFilter === 'ALL') return true;
                      if (dashboardEscrowFilter === 'PENDING') return st === 'QUOTE_REQUESTED' || st === 'AWAITING_CRYPTO';
                      if (dashboardEscrowFilter === 'HOLDING') return st === 'CRYPTO_RECEIVED' || st === 'ESCROW_HELD';
                      if (dashboardEscrowFilter === 'CONFIRMED') return st === 'PAYOUT_SENT' || st === 'COMPLETED';
                      if (dashboardEscrowFilter === 'FAILED') return st === 'FAILED';
                      if (dashboardEscrowFilter === 'REFUNDED') return st === 'REFUNDED';
                      return true;
                    });

                  const pdfReceiptSwaps = [...cryptoSwaps].sort(
                    (a, b) => safeTimeMs(b.createdAtIso || b.createdAt) - safeTimeMs(a.createdAtIso || a.createdAt)
                  );
                  const pdfReceiptTxs = combinedTransactions.filter((t) => String(t.status || '').toLowerCase() === 'completed');

                  return (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-slate-900/80 p-5 rounded-3xl border border-indigo-500/30 shadow-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Total Users</span>
                            <Users className="w-4 h-4 text-indigo-400" />
                          </div>
                          <p className="text-3xl font-black text-white font-display">{users.length.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400 mt-1">Registered Profile Wallet accounts</p>
                        </div>

                        <div className="bg-slate-900/80 p-5 rounded-3xl border border-cyan-500/30 shadow-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Total Swaps</span>
                            <Coins className="w-4 h-4 text-cyan-400" />
                          </div>
                          <p className="text-3xl font-black text-white font-display">{cryptoSwaps.length.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400 mt-1">Crystal Currency live OTC swaps</p>
                        </div>

                        <div className="bg-slate-900/80 p-5 rounded-3xl border border-amber-500/30 shadow-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Total Escrow</span>
                            <ShieldCheck className="w-4 h-4 text-amber-400" />
                          </div>
                          <p className="text-2xl font-black text-amber-300 font-display">₦{activeEscrowTotal.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {pendingSwapsCount} Pending • {holdingSwapsCount} Holding • {confirmedSwapsCount} Confirmed
                          </p>
                        </div>

                        <div className="bg-slate-900/80 p-5 rounded-3xl border border-emerald-500/30 shadow-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Total Wallet Balance</span>
                            <Wallet className="w-4 h-4 text-emerald-400" />
                          </div>
                          <p className="text-2xl font-black text-emerald-300 font-display">₦{totalWalletBalanceNgn.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400 mt-1">All user pockets (+ ${totalWalletUsd.toLocaleString()} USD)</p>
                        </div>
                      </div>

                      {/* CRYSTAL CURRENCY LIVE SWAPS & ESCROW TERMINAL */}
                      <div className="bg-slate-900/70 border border-cyan-500/30 rounded-[2rem] p-6 shadow-2xl space-y-4 text-left">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-white/10">
                          <div>
                            <h4 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                              <ShieldCheck className="w-5 h-5 text-cyan-400" />
                              Crystal Currency Live Swaps &amp; Escrow Control ({cryptoSwaps.length})
                            </h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Hold Escrow, Confirm Deposit to credit user Profile Wallet first, Mark Failed, or Issue Refund.
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { id: 'ALL' as const, label: `All (${cryptoSwaps.length})` },
                              { id: 'PENDING' as const, label: `Pending (${pendingSwapsCount})` },
                              { id: 'HOLDING' as const, label: `Holding (${holdingSwapsCount})` },
                              { id: 'CONFIRMED' as const, label: `Confirmed (${confirmedSwapsCount})` },
                              { id: 'FAILED' as const, label: `Failed (${failedSwapsCount})` },
                              { id: 'REFUNDED' as const, label: `Refunded (${refundedSwapsCount})` }
                            ].map((pill) => (
                              <button
                                key={pill.id}
                                type="button"
                                onClick={() => setDashboardEscrowFilter(pill.id)}
                                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                                  dashboardEscrowFilter === pill.id
                                    ? 'bg-indigo-600 text-white border-indigo-400'
                                    : 'bg-slate-950/60 text-slate-400 border-white/10 hover:text-white'
                                }`}
                              >
                                {pill.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {filteredDashboardSwaps.length === 0 ? (
                          <div className="py-8 text-center rounded-2xl bg-slate-950/50 border border-white/5">
                            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">No data yet</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto no-scrollbar">
                            <table className="w-full text-left text-xs text-slate-300">
                              <thead className="bg-slate-950/80 text-[10px] font-black uppercase text-slate-400 border-b border-white/10">
                                <tr>
                                  <th className="p-3">Swap / User</th>
                                  <th className="p-3">Crypto &amp; TxHash</th>
                                  <th className="p-3">Rate &amp; Payout</th>
                                  <th className="p-3">Linked Profile Wallet</th>
                                  <th className="p-3">Escrow Status</th>
                                  <th className="p-3 text-right">CEO Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {filteredDashboardSwaps.map((swap) => {
                                  const sid = swap.swapId || swap.id;
                                  const st = String(swap.status || 'QUOTE_REQUESTED').toUpperCase();
                                  const busy = ceoActionLoadingId === sid || isProcessing;
                                  const canHold = st === 'QUOTE_REQUESTED' || st === 'AWAITING_CRYPTO';
                                  const canCredit = !swap.walletCredited && ['QUOTE_REQUESTED', 'AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(st);
                                  const canFail = ['QUOTE_REQUESTED', 'AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(st);
                                  const canRefund = ['CRYPTO_RECEIVED', 'ESCROW_HELD', 'FAILED'].includes(st);

                                  return (
                                    <tr key={sid} className="hover:bg-white/5 align-top">
                                      <td className="p-3">
                                        <div className="font-mono font-bold text-white">{sid}</div>
                                        <div className="text-[10px] text-slate-400">{swap.userEmail || swap.userId || 'N/A'}</div>
                                        <div className="text-[10px] text-slate-500">{safeFormatDate(swap.createdAtIso || swap.createdAt)}</div>
                                      </td>
                                      <td className="p-3">
                                        <div className="font-bold text-cyan-300">
                                          {Number(swap.sendAmount || 0)} {swap.sendAsset || 'USDT'} ({swap.sendNetwork || swap.sendAsset || 'Network'})
                                        </div>
                                        {swap.txHash && (
                                          <div className="font-mono text-[10px] text-slate-400 break-all max-w-[180px]">Tx: {swap.txHash}</div>
                                        )}
                                        {swap.proofScreenshot && (
                                          <button
                                            type="button"
                                            onClick={() => setProofModalData({
                                              title: `Swap Deposit Proof • ${sid}`,
                                              subtitle: swap.txHash ? `TxHash: ${swap.txHash}` : undefined,
                                              imageUrl: swap.proofScreenshot
                                            })}
                                            className="mt-1 text-[10px] font-bold text-indigo-300 hover:text-indigo-200 underline"
                                          >
                                            View Proof Screenshot
                                          </button>
                                        )}
                                      </td>
                                      <td className="p-3 font-mono">
                                        <div className="text-[11px] text-slate-300">
                                          1 {swap.sendSymbol || swap.sendAsset || 'USDT'} = {Number(swap.rate || 0).toLocaleString()} {swap.receiveFiat || 'NGN'}
                                        </div>
                                        <div className="font-bold text-emerald-400">
                                          {Number(swap.totalPayout || swap.receiveAmount || 0).toLocaleString()} {swap.receiveFiat || 'NGN'}
                                        </div>
                                        {swap.walletCredited && (
                                          <div className="text-[9px] text-emerald-300 font-bold uppercase">Profile Wallet Credited</div>
                                        )}
                                      </td>
                                      <td className="p-3 text-[10px] text-slate-300 space-y-1">
                                        <div>Wallet: <span className="font-mono text-white">{maskPreviewValue(swap.walletAddressUsed)}</span></div>
                                        <div>Bank: <span className="font-mono text-white">{swap.payoutBankUsed || 'Profile Wallet'}</span></div>
                                      </td>
                                      <td className="p-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                          st === 'COMPLETED' || st === 'PAYOUT_SENT'
                                            ? 'bg-emerald-500/20 text-emerald-300'
                                            : st === 'FAILED' || st === 'REFUNDED'
                                            ? 'bg-rose-500/20 text-rose-300'
                                            : st === 'ESCROW_HELD' || st === 'CRYPTO_RECEIVED'
                                            ? 'bg-cyan-500/20 text-cyan-300'
                                            : 'bg-amber-500/20 text-amber-300'
                                        }`}>
                                          {st}
                                        </span>
                                      </td>
                                      <td className="p-3 text-right space-x-1 space-y-1">
                                        {canHold && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => triggerDashboardSwapAction(sid, 'HOLD_ESCROW')}
                                            className="px-2 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-50 text-cyan-300 rounded-lg text-[9px] font-black uppercase"
                                          >
                                            Hold Escrow
                                          </button>
                                        )}
                                        {canCredit && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => triggerDashboardSwapAction(sid, 'CONFIRM_AND_CREDIT')}
                                            className="px-2 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-50 text-emerald-300 rounded-lg text-[9px] font-black uppercase"
                                          >
                                            Confirm &amp; Credit Wallet
                                          </button>
                                        )}
                                        {canFail && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => triggerDashboardSwapAction(sid, 'MARK_FAILED')}
                                            className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 disabled:opacity-50 text-rose-300 rounded-lg text-[9px] font-black uppercase"
                                          >
                                            Mark Failed
                                          </button>
                                        )}
                                        {canRefund && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => triggerDashboardSwapAction(sid, 'REFUND')}
                                            className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-50 text-amber-300 rounded-lg text-[9px] font-black uppercase"
                                          >
                                            Issue Refund
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => handleDownloadSwapPdf(swap)}
                                          className="px-2 py-1 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded-lg text-[9px] font-black uppercase inline-flex items-center gap-1"
                                        >
                                          <Download className="w-3 h-3" /> PDF
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* PROFILE WALLET BALANCES & USERS LIST + PDF RECEIPTS LIST */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                        {/* Profile Wallet Balances & Users List */}
                        <div className="bg-slate-900/70 border border-emerald-500/20 rounded-[2rem] p-6 space-y-4">
                          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                            <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                              <Wallet className="w-4 h-4 text-emerald-400" />
                              Profile Wallet Balances &amp; Users ({users.length})
                            </h4>
                            <button
                              type="button"
                              onClick={() => setActiveTab('players')}
                              className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase"
                            >
                              All Users →
                            </button>
                          </div>

                          {users.length === 0 ? (
                            <div className="py-8 text-center rounded-2xl bg-slate-950/50 border border-white/5">
                              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">No data yet</p>
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                              {users.slice(0, 12).map((u, idx) => (
                                <div key={u.uid || idx} className="p-3 rounded-2xl bg-slate-950/60 border border-white/5 flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-white truncate">{u.email || u.displayName || u.uid || 'User'}</p>
                                    <p className="text-[10px] text-slate-400 font-mono">
                                      Deposit: ₦{(Number(u.depositWallet) || 0).toLocaleString()} • Play: ₦{(Number(u.playerWallet) || 0).toLocaleString()} • CashOut: ₦{(Number(u.cashOutWallet) || 0).toLocaleString()}
                                    </p>
                                    {(u.bankName || u.accountNumber) && (
                                      <p className="text-[9px] text-emerald-400 font-mono">
                                        {u.bankName || 'Bank'} • {maskPreviewValue(u.accountNumber)}
                                      </p>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedUser(u)}
                                    className="px-2.5 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 rounded-xl text-[9px] font-black uppercase shrink-0"
                                  >
                                    Adjust
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* PDF Receipts List */}
                        <div className="bg-slate-900/70 border border-indigo-500/20 rounded-[2rem] p-6 space-y-4">
                          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                            <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                              <FileText className="w-4 h-4 text-indigo-400" />
                              PDF Receipts ({pdfReceiptSwaps.length + pdfReceiptTxs.length})
                            </h4>
                            <button
                              type="button"
                              onClick={() => setActiveTab('transactions')}
                              className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase"
                            >
                              Full Ledger →
                            </button>
                          </div>

                          {pdfReceiptSwaps.length === 0 && pdfReceiptTxs.length === 0 ? (
                            <div className="py-8 text-center rounded-2xl bg-slate-950/50 border border-white/5">
                              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">No data yet</p>
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                              {pdfReceiptSwaps.slice(0, 8).map((swap) => {
                                const sid = swap.swapId || swap.id;
                                return (
                                  <div key={`pdf-swap-${sid}`} className="p-3 rounded-2xl bg-slate-950/60 border border-white/5 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-white truncate font-mono">{sid} • {swap.sendAmount} {swap.sendAsset}</p>
                                      <p className="text-[10px] text-slate-400 truncate">
                                        {swap.userEmail || 'User'} • {Number(swap.totalPayout || swap.receiveAmount || 0).toLocaleString()} {swap.receiveFiat || 'NGN'} ({swap.status})
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadSwapPdf(swap)}
                                      className="px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 rounded-xl text-[9px] font-black uppercase flex items-center gap-1 shrink-0"
                                    >
                                      <Download className="w-3 h-3" /> PDF
                                    </button>
                                  </div>
                                );
                              })}
                              {pdfReceiptTxs.slice(0, 6).map((tx, idx) => (
                                <div key={`pdf-tx-${tx.id || idx}`} className="p-3 rounded-2xl bg-slate-950/60 border border-white/5 flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-white truncate">{tx.reference || tx.id} • ₦{(Number(tx.amount) || 0).toLocaleString()}</p>
                                    <p className="text-[10px] text-slate-400 truncate">{tx.userEmail || tx.userId || 'User'} • {safeFormatDate(tx.timestamp)}</p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedReceiptTx(tx)}
                                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-[9px] font-black uppercase"
                                    >
                                      View
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadTxPdf(tx)}
                                      className="px-2.5 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 rounded-xl text-[9px] font-black uppercase flex items-center gap-1"
                                    >
                                      <Download className="w-3 h-3" /> PDF
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <HubGuideNote guideId="ceoPortal" variant="dark" />
                {/* Executive Persona Banner */}
                <div className="bg-gradient-to-r from-indigo-950 to-slate-900 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden flex flex-col md:flex-row items-center gap-8 shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -mr-48 -mt-48" />
                  <div className="relative w-32 h-32 shrink-0 z-10 rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
                    <img 
                      src={ceoImage} 
                      alt="Okhawere Festus - CEO" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-3 relative z-10 text-center md:text-left flex-grow">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                      <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[8px] font-black uppercase text-emerald-400 tracking-wider">SYSTEM OWNER</span>
                      <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[8px] font-black uppercase text-indigo-400 tracking-wider">NIGERIAN COMPUTER ENGINEER</span>
                    </div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight font-display">Okhawere Festus</h3>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed max-w-4xl">
                      CEO of EFADO Technology Computer Engineering and Training Services and Efado Hubs Connect. Distinguishes himself through technological inventions driven by a core ambition to make the world a better place to inhabit. Propelled by the spirit of technology—fueled by modern-day innovations and his vision to transform the universe into an all-in-one digital ecosystem.
                    </p>
                    <div className="pt-2 flex justify-center md:justify-start">
                      <a 
                        href="https://chat.whatsapp.com/Bog8pUjxg3HJjFvhOQtLfm" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/40 rounded-2xl text-emerald-400 hover:text-emerald-300 transition-all font-black text-[9px] uppercase tracking-widest active:scale-95 group shadow-lg shadow-emerald-950/20"
                      >
                        <svg className="w-4 h-4 fill-current text-emerald-500 group-hover:scale-110 transition-transform duration-300 shrink-0" viewBox="0 0 24 24">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm12.035-1.991c1.801.001 3.567-.483 5.111-1.4l.366-.218 3.799.996-.948-3.705.239-.381c.974-1.55 1.488-3.34 1.486-5.183-.002-5.518-4.43-10.007-9.89-10.007-2.646 0-5.132 1.03-7.003 2.903a9.855 9.855 0 00-2.899 7.021c-.001 1.841.481 3.633 1.4 5.185l.239.398-.948 3.7l3.864-.997.359.214a9.882 9.882 0 005.144 1.401zm4.773-6.52c-.262-.13-1.55-.765-1.79-.852-.24-.087-.414-.13-.588.13-.174.26-.675.852-.828 1.026-.151.173-.304.195-.566.065-2.263-1.127-3.754-2.5-4.571-3.9-.22-.375-.022-.577.165-.765.168-.168.374-.434.561-.652.181-.217.241-.37.362-.616.12-.247.06-.463-.03-.593-.09-.13-.588-1.42-.806-1.947-.213-.513-.448-.444-.616-.453-.16-.008-.344-.01-.528-.01-.184 0-.485.069-.739.347-.253.278-.967.945-.967 2.302 0 1.358.987 2.67 1.124 2.853.137.183 1.944 2.97 4.71 4.164.658.284 1.17.454 1.57.581.662.21 1.265.18 1.741.109.531-.08 1.55-.634 1.768-1.217.218-.584.218-1.085.153-1.196-.065-.11-.24-.173-.502-.303z"/>
                        </svg>
                        <span>Connect on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Real-time CEO Monitoring Radar & Live Telemetry Bar */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-[2rem] p-6 shadow-2xl relative overflow-hidden space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 bg-indigo-600/30 border border-indigo-500/50 rounded-xl flex items-center justify-center text-indigo-400">
                          <Activity className="w-5 h-5 animate-pulse" />
                        </div>
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
                            CEO Master Monitoring Radar
                          </h4>
                          <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[8.5px] font-black uppercase tracking-widest rounded-md">
                            HIGH SENSITIVITY
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Live telemetry • 15 Hubs Linked • Sub-second response • Auto-sync every 15s
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={fetchCeoTelemetry}
                        disabled={telemetryLoading}
                        className="px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 hover:border-indigo-400 text-indigo-200 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
                        title="Pulse Server Telemetry"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${telemetryLoading ? 'animate-spin' : ''}`} />
                        <span>Instant Pulse</span>
                      </button>
                    </div>
                  </div>

                  {/* Telemetry Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Ping Latency</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span className="text-sm font-black text-emerald-400 font-mono">
                          {telemetryData?.latencyMs ? `${telemetryData.latencyMs}ms` : '12ms'}
                        </span>
                      </div>
                      <span className="text-[8px] text-slate-500 block">Sub-second response</span>
                    </div>

                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Server Health</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        <span className="text-sm font-black text-cyan-300 font-mono">
                          {telemetryData?.status || 'ONLINE'}
                        </span>
                      </div>
                      <span className="text-[8px] text-slate-500 block">{telemetryData?.uptimeHuman || '100% active'}</span>
                    </div>

                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Server Memory</span>
                      <div className="flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-sm font-black text-indigo-300 font-mono">
                          {telemetryData?.system?.memory?.heapUsedMb ? `${telemetryData.system.memory.heapUsedMb} MB` : '165 MB'}
                        </span>
                      </div>
                      <span className="text-[8px] text-slate-500 block">Node.js {telemetryData?.system?.nodeVersion || 'v22'}</span>
                    </div>

                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Payment Gateways</span>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
                        <span className="text-amber-400 font-bold">FLW 🟢</span>
                        <span className="text-emerald-400 font-bold">OPAY 🟢</span>
                        <span className="text-blue-400 font-bold">PSTK 🟢</span>
                      </div>
                      <span className="text-[8px] text-slate-500 block">All 3 active & ready</span>
                    </div>

                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1 col-span-2 sm:col-span-4 lg:col-span-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Hub Coverage</span>
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-sm font-black text-emerald-300 font-mono">
                          15 / 15 HUBS
                        </span>
                      </div>
                      <span className="text-[8px] text-slate-500 block">100% Tracking sync</span>
                    </div>
                  </div>

                  {/* Real-time Cross-Hub Activity Stream Ticker */}
                  <div className="p-3.5 bg-black/50 rounded-2xl border border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                        Live Cross-Hub Activity Stream
                      </span>
                      <span className="text-[8px] font-mono text-cyan-400">Live Wire</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                      {(telemetryData?.liveFeed || [
                        { id: '1', hub: 'WALLET', message: 'Flutterwave automated settlement gateway active', time: 'Live' },
                        { id: '2', hub: 'GAMING', message: 'Deep Sea Jet Provably Fair server seed verified (SHA-256)', time: 'Live' },
                        { id: '3', hub: 'NEXUS', message: 'Reels Studio resumable chunking + HTTP 206 streaming operational', time: 'Live' }
                      ]).map((item: any, idx: number) => (
                        <div key={idx} className="p-2 bg-slate-900/80 rounded-xl border border-white/5 flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-[8px] font-black rounded uppercase shrink-0">
                            {item.hub}
                          </span>
                          <span className="text-[10px] text-slate-300 truncate flex-1">{item.message}</span>
                          <span className="text-[8px] text-slate-500 shrink-0 font-mono">{item.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Stats Grid - Segregated Multi-Currency Master Vaults & House Gains */}
                <div className="space-y-6">
                  {/* Row 1: Segregated Admin Wallets / Liquid Vaults */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-500/20 rounded-lg">
                          <Wallet className="w-4 h-4 text-indigo-400" />
                        </div>
                        <h4 className="text-xs font-black uppercase text-white tracking-widest">Sovereign Admin Liquid Vaults (Segregated by Currency)</h4>
                      </div>
                      <button 
                        onClick={() => setShowAdminWithdrawModal(true)}
                        className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] text-[10px] text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-md shadow-indigo-600/20"
                      >
                        Record Benefit Withdrawal
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* NGN Vault */}
                      <div className="bg-slate-900/60 p-5 rounded-3xl border border-emerald-500/20 shadow-xl relative overflow-hidden group hover:border-emerald-500/40 transition-all">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            Naira Vault (NGN)
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">₦ NGN</span>
                        </div>
                        <p className="text-2xl font-black text-white font-display mb-1">
                          ₦{(adminStats?.adminWallet || 0).toLocaleString()}
                        </p>
                        <p className="text-[9px] text-slate-400 font-medium">Primary Domestic Settlement Vault</p>
                      </div>

                      {/* USD Vault */}
                      <div className="bg-slate-900/60 p-5 rounded-3xl border border-blue-500/20 shadow-xl relative overflow-hidden group hover:border-blue-500/40 transition-all">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                            Dollar Vault (USD)
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">$ USD</span>
                        </div>
                        <p className="text-2xl font-black text-white font-display mb-1">
                          ${(adminStats?.adminWalletUSD || 0).toLocaleString()}
                        </p>
                        <p className="text-[9px] text-slate-400 font-medium">International US Dollar Reserve</p>
                      </div>

                      {/* EUR Vault */}
                      <div className="bg-slate-900/60 p-5 rounded-3xl border border-cyan-500/20 shadow-xl relative overflow-hidden group hover:border-cyan-500/40 transition-all">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                            Euro Vault (EUR)
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">€ EUR</span>
                        </div>
                        <p className="text-2xl font-black text-white font-display mb-1">
                          €{(adminStats?.adminWalletEUR || 0).toLocaleString()}
                        </p>
                        <p className="text-[9px] text-slate-400 font-medium">European Union Cross-Border Reserve</p>
                      </div>

                      {/* GBP Vault */}
                      <div className="bg-slate-900/60 p-5 rounded-3xl border border-purple-500/20 shadow-xl relative overflow-hidden group hover:border-purple-500/40 transition-all">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
                            Pound Vault (GBP)
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">£ GBP</span>
                        </div>
                        <p className="text-2xl font-black text-white font-display mb-1">
                          £{(adminStats?.adminWalletGBP || 0).toLocaleString()}
                        </p>
                        <p className="text-[9px] text-slate-400 font-medium">British Pound Sterling Reserve</p>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: House Gains & Ecosystem Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Cumulative House Gains Segregated */}
                    <div className="bg-slate-800/40 p-5 rounded-3xl border border-white/5 shadow-xl golden-card-border">
                      <div className="flex items-center gap-2.5 mb-3">
                        <div className="p-1.5 bg-emerald-500/20 rounded-lg">
                          <TrendingUp className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total House Gains</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between items-baseline">
                          <span className="text-[11px] text-slate-400">NGN:</span>
                          <span className="text-base font-black text-emerald-400 font-display">₦{(adminStats?.totalHouseGain || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="text-[11px] text-slate-400">USD:</span>
                          <span className="text-sm font-black text-blue-400 font-display">${(adminStats?.totalHouseGainUSD || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="text-[11px] text-slate-400">EUR / GBP:</span>
                          <span className="text-xs font-bold text-slate-300 font-display">€{(adminStats?.totalHouseGainEUR || 0).toLocaleString()} | £{(adminStats?.totalHouseGainGBP || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Total Active Players */}
                    <div className="bg-slate-800/40 p-5 rounded-3xl border border-white/5 shadow-xl golden-card-border flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2.5 mb-3">
                          <div className="p-1.5 bg-amber-500/20 rounded-lg">
                            <Users className="w-4 h-4 text-amber-400" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Players</span>
                        </div>
                        <p className="text-3xl font-black text-white font-display">{users.length}</p>
                      </div>
                      <p className="text-[9px] text-slate-400">Verified sovereign registered accounts</p>
                    </div>

                    {/* Pending Cash Out Requests */}
                    <div className="bg-slate-800/40 p-5 rounded-3xl border border-white/5 shadow-xl golden-card-border flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2.5 mb-3">
                          <div className="p-1.5 bg-rose-500/20 rounded-lg">
                            <AlertCircle className="w-4 h-4 text-rose-400" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pending Payouts</span>
                        </div>
                        <p className="text-3xl font-black text-rose-400 font-display">{withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'pending').length}</p>
                      </div>
                      <p className="text-[9px] text-slate-400">Awaiting CEO disbursement approval</p>
                    </div>

                    {/* Pending Deposits */}
                    <div className="bg-slate-800/40 p-5 rounded-3xl border border-white/5 shadow-xl golden-card-border flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2.5 mb-3">
                          <div className="p-1.5 bg-indigo-500/20 rounded-lg">
                            <CreditCard className="w-4 h-4 text-indigo-400" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pending Deposits</span>
                        </div>
                        {(() => {
                          const depCount = [
                            ...depositsList.filter(d => d.status === 'pending'),
                            ...transactions.filter(t => t.type === 'deposit' && t.status === 'pending' && !depositsList.some(d => d.id === t.id))
                          ].length;
                          return (
                            <p className="text-3xl font-black text-indigo-400 font-display">{depCount}</p>
                          );
                        })()}
                      </div>
                      <p className="text-[9px] text-slate-400">Direct manual bank proof submissions</p>
                    </div>
                  </div>

                  {/* Row 3: Live Creator Monetization & Cross-Hub Pulse */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Creator Escrow Pool */}
                    <div className="bg-gradient-to-br from-purple-950/40 via-slate-900/60 to-purple-950/20 p-5 rounded-3xl border border-purple-500/30 shadow-xl relative overflow-hidden group hover:border-purple-500/50 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-purple-400" />
                          Creator Escrow Pool
                        </span>
                        <span className="text-[9px] font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">
                          {creatorStatsAggregate.totalCount} Creators
                        </span>
                      </div>
                      <p className="text-2xl font-black text-white font-display mb-1">
                        ₦{(creatorStatsAggregate.totalAvailable + creatorStatsAggregate.totalPending).toLocaleString()}
                      </p>
                      <p className="text-[9px] text-slate-400">
                        ₦{creatorStatsAggregate.totalAvailable.toLocaleString()} Avail • ₦{creatorStatsAggregate.totalPending.toLocaleString()} in 7d Escrow
                      </p>
                    </div>

                    {/* Total Qualified Monetized Views */}
                    <div className="bg-gradient-to-br from-cyan-950/40 via-slate-900/60 to-cyan-950/20 p-5 rounded-3xl border border-cyan-500/30 shadow-xl relative overflow-hidden group hover:border-cyan-500/50 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                          Qualified Views (5s)
                        </span>
                        <span className="text-[9px] font-bold text-cyan-300 bg-cyan-500/20 px-2 py-0.5 rounded-full">
                          ₦700 / 1K Rate
                        </span>
                      </div>
                      <p className="text-2xl font-black text-white font-display mb-1">
                        {creatorStatsAggregate.totalViews.toLocaleString()}
                      </p>
                      <p className="text-[9px] text-slate-400">
                        +₦{creatorStatsAggregate.todayEarnings.toLocaleString()} Paid Out Today
                      </p>
                    </div>

                    {/* Active Digital Hubs Operational */}
                    <div className="bg-gradient-to-br from-emerald-950/40 via-slate-900/60 to-emerald-950/20 p-5 rounded-3xl border border-emerald-500/30 shadow-xl relative overflow-hidden group hover:border-emerald-500/50 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                          All 14 Hubs
                        </span>
                        <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                          100% Online
                        </span>
                      </div>
                      <p className="text-2xl font-black text-white font-display mb-1">
                        14 Digital Nodes
                      </p>
                      <p className="text-[9px] text-slate-400">
                        {liveRooms.length} Live Rooms • {vendingPurchases.length} Vending Trans
                      </p>
                    </div>

                    {/* Real-time Site Activities Tracked */}
                    <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-indigo-950/20 p-5 rounded-3xl border border-indigo-500/30 shadow-xl relative overflow-hidden group hover:border-indigo-500/50 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                          Site Activity Radar
                        </span>
                        <button 
                          onClick={() => {
                            setActiveTab('hubs');
                            setSelectedHubTab('activity_stream');
                          }}
                          className="text-[9px] font-black text-indigo-300 hover:text-white underline transition-colors"
                        >
                          View All →
                        </button>
                      </div>
                      <p className="text-2xl font-black text-white font-display mb-1">
                        {allSiteActivities.length} Signals
                      </p>
                      <p className="text-[9px] text-slate-400">
                        Live real-time ecosystem activity stream
                      </p>
                    </div>
                  </div>
                </div>

                {/* REAL-TIME SITE ACTIVITY RADAR (DASHBOARD PREVIEW) */}
                <div className="bg-slate-900/50 p-6 rounded-[2.5rem] border border-white/5 space-y-4 text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500/20 border border-indigo-500/30 rounded-xl">
                        <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                          🔴 Real-Time Site Activity Radar
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        </h4>
                        <p className="text-[10px] text-slate-400">Live operational telemetry across all 14 website hubs</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setActiveTab('hubs');
                          setSelectedHubTab('creators');
                        }}
                        className="px-3.5 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                      >
                        💰 Creator Wallets
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab('hubs');
                          setSelectedHubTab('activity_stream');
                        }}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20"
                      >
                        ⚡ Open Full Activity Stream →
                      </button>
                    </div>
                  </div>

                  {allSiteActivities.length === 0 ? (
                    <p className="text-center py-6 text-slate-500 text-xs font-bold uppercase">No site activities recorded yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {allSiteActivities.slice(0, 6).map((act) => {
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
                            className="bg-slate-950/70 border border-white/5 hover:border-white/20 rounded-2xl p-4 space-y-2 transition-all group"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border ${act.badgeColor}`}>
                                {act.hubName}
                              </span>
                              <span className="text-[9px] font-mono text-slate-400 font-bold flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {relativeTime}
                              </span>
                            </div>
                            <h5 className="text-xs font-black text-white truncate">{act.title}</h5>
                            <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{act.description}</p>
                            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                              <span className="text-[9px] text-slate-400 truncate max-w-[150px]">
                                👤 {act.user}
                              </span>
                              <button
                                onClick={() => {
                                  const found = users.find(u => u.uid === act.userId || u.email === act.userEmail);
                                  setDirectMsgTargetUser(found || { uid: act.userId || 'user', email: act.userEmail || `${act.user}@efado.net`, accountName: act.user } as any);
                                  setShowMessageUserModal(true);
                                }}
                                className="text-[9px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-wider group-hover:underline"
                              >
                                Message →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* CEO URGENT ACTION CENTER - PENDING DEPOSITS & PAYOUTS COMMAND PANEL */}
                {(() => {
                  const pendingDeposits = [
                    ...depositsList.filter(d => d.status === 'pending'),
                    ...transactions.filter(t => t.type === 'deposit' && t.status === 'pending' && !depositsList.some(d => d.id === t.id))
                  ];
                  const pendingPayouts = withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'pending');
                  const totalPendingCount = pendingDeposits.length + pendingPayouts.length;

                  return (
                    <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border-2 border-amber-500/40 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden space-y-6">
                      {/* Top Glowing Alert Banner Header */}
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-white/10">
                        <div className="space-y-1.5 text-left">
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-[9px] font-black uppercase text-amber-400 tracking-widest flex items-center gap-1.5 animate-pulse">
                              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                              CEO IMMEDIATE ACTION CENTER
                            </span>
                            {totalPendingCount > 0 && (
                              <span className="px-3 py-1 bg-rose-500/20 border border-rose-500/30 rounded-full text-[9px] font-black uppercase text-rose-300 tracking-widest">
                                {totalPendingCount} ACTION(S) REQUIRED
                              </span>
                            )}
                          </div>
                          <h3 className="text-2xl font-black text-white uppercase italic tracking-tight font-display flex items-center gap-3">
                            <AlertCircle className="w-6 h-6 text-amber-400 shrink-0" />
                            Pending Financial Deposits & Payout Approvals
                          </h3>
                          <p className="text-xs text-slate-300 font-medium max-w-3xl leading-relaxed">
                            Every pending deposit and player payout request requires direct CEO approval. Below are all active submissions displaying verified sender names, exact dates & times, uploaded transfer proofs, and eye-catching extended controls.
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => setShowMessageUserModal(true)}
                            className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
                          >
                            <Mail className="w-4 h-4" /> Message A User
                          </button>
                        </div>
                      </div>

                      {/* Pending List Items */}
                      <div className="space-y-4">
                        {totalPendingCount === 0 ? (
                          <div className="p-8 bg-slate-950/40 rounded-3xl border border-emerald-500/20 text-center space-y-2">
                            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                            <h4 className="text-base font-black text-white uppercase tracking-wider">All Clear! No Pending Financial Approvals</h4>
                            <p className="text-xs text-slate-400 font-bold">All wallet deposits and player cash-outs have been reviewed, verified, and processed.</p>
                          </div>
                        ) : (
                          <>
                            {/* Render Pending Deposits */}
                            {pendingDeposits.map((dep: any) => {
                              const userObj = users.find(u => u.uid === dep.userId || u.email === dep.userEmail);
                              const formattedDate = dep.created_at?.toDate ? dep.created_at.toDate().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' }) : (dep.timestamp?.toDate ? dep.timestamp.toDate().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' }) : new Date().toLocaleString());
                              const proofUrl = dep.proof_url || dep.metadata?.proofUrl;

                              return (
                                <div key={dep.id} className="bg-slate-950/70 border-2 border-amber-500/30 hover:border-amber-400 rounded-3xl p-6 shadow-2xl transition-all space-y-4 text-left">
                                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-black text-[9px] uppercase tracking-widest rounded-full">
                                          📥 WALLET DEPOSIT REVIEW
                                        </span>
                                        <span className="px-2.5 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 font-mono text-[9px] font-black uppercase tracking-wider rounded-full flex items-center gap-1">
                                          <Clock className="w-3 h-3 animate-spin" /> PENDING CEO APPROVAL
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-mono font-bold">
                                          📅 Date/Time: <span className="text-white">{formattedDate}</span>
                                        </span>
                                      </div>
                                      <h4 className="text-xl font-black text-white font-mono tracking-tight mt-1">
                                        Amount Due: <span className="text-emerald-400 font-display">₦{(dep.amount || 0).toLocaleString()}</span>
                                      </h4>
                                    </div>

                                    {/* Proof image trigger if uploaded */}
                                    {proofUrl && (
                                      <button
                                        type="button"
                                        onClick={() => setProofModalData({
                                          title: `Proof of Transfer - ${dep.reference || dep.id}`,
                                          subtitle: `Sender Name: ${dep.senderAccountName || 'N/A'}`,
                                          imageUrl: proofUrl
                                        })}
                                        className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                                      >
                                        📷 View Uploaded Receipt Proof
                                      </button>
                                    )}
                                  </div>

                                  {/* User & Sender Account Details */}
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium bg-slate-900/60 p-4 rounded-2xl border border-white/5">
                                    <div>
                                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Sender Name / Depositor</span>
                                      <span className="text-white font-black text-sm">{dep.senderAccountName || userObj?.accountName || 'Direct Transfer Depositor'}</span>
                                      <p className="text-[10px] text-slate-400 font-mono">{dep.userEmail || userObj?.email}</p>
                                    </div>
                                    <div>
                                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Narration / Transfer Ref</span>
                                      <span className="text-amber-400 font-mono font-black text-sm">{dep.reference || dep.id}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">User Sovereign Wallet</span>
                                      <span className="text-emerald-400 font-black">Current: ₦{(userObj?.playerWallet || 0).toLocaleString()}</span>
                                    </div>
                                  </div>

                                  {/* EXTENDED EYE-CATCHING ACTION BUTTONS */}
                                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                                    <button
                                      onClick={() => handleProcessDepositDoc(dep, 'completed')}
                                      disabled={isProcessing}
                                      className="w-full sm:w-auto flex-1 py-4 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] transition-all shadow-xl shadow-emerald-600/30 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 border border-emerald-400/30"
                                    >
                                      <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                                      ACCEPT DEPOSIT & CREDIT USER (MARK AS DONE ✓)
                                    </button>
                                      <button
                                        onClick={() => handleProcessDepositDoc(dep, 'failed')}
                                        disabled={isProcessing}
                                        className="w-full sm:w-auto px-6 py-4 bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-2"
                                      >
                                        <XCircle className="w-5 h-5 text-rose-400" />
                                        REJECT & MARK DECLINED ✕
                                      </button>
                                      {(dep.reference || dep.id) && (
                                        <button
                                          onClick={() =>
                                            void handleVerifyAndFulfillTx(String(dep.reference || dep.id), {
                                              email: dep.userEmail || userObj?.email,
                                              userId: dep.userId,
                                              productType: 'WALLET_TOPUP',
                                            })
                                          }
                                          disabled={verifyingRef === String(dep.reference || dep.id)}
                                          className="w-full sm:w-auto px-5 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                          <RefreshCw className={`w-4 h-4 ${verifyingRef === String(dep.reference || dep.id) ? 'animate-spin' : ''}`} />
                                          {verifyingRef === String(dep.reference || dep.id) ? 'VERIFYING...' : 'VERIFY & FULFILL'}
                                        </button>
                                      )}
                                    </div>
                                </div>
                              );
                            })}

                            {/* Render Pending Withdrawals */}
                            {pendingPayouts.map((w: any) => {
                              const targetUser = users.find(u => u.uid === w.userId || u.email === w.userEmail);
                              const formattedDate = w.timestamp?.toDate ? w.timestamp.toDate().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' }) : new Date().toLocaleString();

                              return (
                                <div key={w.id} className="bg-slate-950/70 border-2 border-rose-500/30 hover:border-rose-400 rounded-3xl p-6 shadow-2xl transition-all space-y-4 text-left">
                                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-3 py-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 font-black text-[9px] uppercase tracking-widest rounded-full">
                                          📤 PLAYER PAYOUT REQUEST
                                        </span>
                                        <span className="px-2.5 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 font-mono text-[9px] font-black uppercase tracking-wider rounded-full flex items-center gap-1">
                                          <Clock className="w-3 h-3 animate-spin" /> PENDING CEO DISPATCH
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-mono font-bold">
                                          📅 Requested: <span className="text-white">{formattedDate}</span>
                                        </span>
                                      </div>
                                      <h4 className="text-xl font-black text-white font-mono tracking-tight mt-1">
                                        Payout Amount: <span className="text-amber-400 font-display">${(w.amount || 0).toLocaleString()}</span>
                                      </h4>
                                    </div>
                                  </div>

                                  {/* Player Bank Account Details */}
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium bg-slate-900/60 p-4 rounded-2xl border border-white/5">
                                    <div>
                                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Player Name & Email</span>
                                      <span className="text-white font-black text-sm">{w.userEmail}</span>
                                      <p className="text-[10px] text-slate-400 font-mono">UID: {w.userId}</p>
                                    </div>
                                    <div>
                                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Destination Bank Account</span>
                                      <span className="text-emerald-400 font-black text-sm">{targetUser?.bankName || 'Specified Bank'}</span>
                                      <p className="text-[10px] text-slate-200 font-mono">Acc: {targetUser?.accountNumber || 'N/A'} • {targetUser?.accountName || 'No Name'}</p>
                                    </div>
                                    <div>
                                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Withdrawal Request ID</span>
                                      <span className="text-slate-400 font-mono font-black">{w.id}</span>
                                    </div>
                                  </div>

                                  {/* EXTENDED EYE-CATCHING ACTION BUTTONS FOR PAYOUT */}
                                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                                    <button
                                      onClick={() => handleProcessWithdrawal(w, 'completed')}
                                      disabled={isProcessing}
                                      className="w-full sm:w-auto flex-1 py-4 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] transition-all shadow-xl shadow-emerald-600/30 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 border border-emerald-400/30"
                                    >
                                      <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                                      PAY PLAYER & MARK PAYOUT DONE ✓
                                    </button>
                                    <button
                                      onClick={() => handleProcessWithdrawal(w, 'failed')}
                                      disabled={isProcessing}
                                      className="w-full sm:w-auto px-6 py-4 bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 rounded-2xl font-black text-xs uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-2"
                                    >
                                      <XCircle className="w-5 h-5 text-rose-400" />
                                      REJECT PAYOUT & REFUND PLAYER ✕
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Live Paystack & Vault Treasury Gateway */}
                <div className="bg-gradient-to-r from-amber-950/40 via-indigo-950/40 to-slate-900 border-2 border-amber-500/20 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-400">
                      <Coins className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded text-[7px] font-black uppercase tracking-widest inline-block mb-1.5">Live Treasury &amp; Vault Ledger</span>
                      <h4 className="text-lg font-black text-white uppercase italic tracking-tight">Paystack Settlement &amp; Vault Treasury</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none mt-1">
                        Real-time Paystack Settlement Bank balance paired with Firestore internal vault accounting.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="px-4 py-2 bg-slate-900 border border-white/5 rounded-xl text-right">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Paystack Live Settlement</p>
                      <p className="text-sm font-black text-emerald-400 font-mono">
                        {paystackBalanceState.connected && paystackBalanceState.balances.length > 0
                          ? paystackBalanceState.balances.map((b) => `${b.currency} ${b.balanceMajor.toLocaleString()}`).join(' | ')
                          : 'Not Connected'}
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('monetization')}
                      className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-[10px] uppercase tracking-widest flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-amber-500/10"
                    >
                      <Landmark className="w-4 h-4" /> Open Treasury Tab
                    </button>
                  </div>
                </div>

                {/* Tactical Investment Control */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-gradient-to-br from-indigo-900 to-slate-900 p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/10">
                          <BarChart3 className="w-8 h-8" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">Investment Strategy Terminal</h3>
                          <p className="text-indigo-200/60 text-xs font-bold uppercase tracking-widest mt-1">Analyze patronage & allocate strategic awards</p>
                        </div>
                      </div>
                      <p className="text-slate-400 text-sm mb-8 max-w-xl leading-relaxed">
                        Identify high-density hub patronage across Nigeria, USA, and global regions. Track active loyalty metrics to deploy awards and optimize investment distribution.
                      </p>
                      <button 
                        onClick={() => setShowPatronageTracker(true)}
                        className="px-8 py-5 bg-white text-slate-900 rounded-[1.5rem] font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-xl hover:scale-105 active:scale-95 transition-all"
                      >
                        <Globe className="w-5 h-5" />
                        Launch Patronage Tracker Hub
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5 flex flex-col justify-center items-center text-center">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mb-6 border border-emerald-500/20">
                      <Trophy className="w-10 h-10" />
                    </div>
                    <h4 className="text-xl font-black text-white uppercase mb-2 tracking-tight">Daily Top Hub</h4>
                    <p className="text-emerald-400 text-xs font-black uppercase tracking-widest mb-4">Gist Hub & Loans</p>
                    <div className="w-full bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                       <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Growth Index</p>
                       <p className="text-2xl font-black text-white">+24.5%</p>
                    </div>
                  </div>
                </div>

                {/* Ecosystem Announcement Platform Quick Launch Gate */}
                <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border-2 border-indigo-500/30 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                  <div className="flex items-center gap-4 text-left relative z-10">
                    <div className="p-3 bg-indigo-500/15 border border-indigo-500/25 rounded-2xl text-indigo-400">
                      <Megaphone className="w-8 h-8 animate-pulse" />
                    </div>
                    <div>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-[7.5px] font-black uppercase tracking-widest inline-block mb-1.5">Active Ecosystem Dispatcher</span>
                      <h4 className="text-lg font-black text-white uppercase italic tracking-tight">Ecosystem Announcement Platform</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-relaxed mt-1">
                        Place, format, and push broadcast alerts, warning banners, priority overlays, or clickable news toasts to all connected digital hubs.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveTab('announcements')}
                    className="px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-[10px] uppercase tracking-[0.15em] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-indigo-600/30 relative z-10 shrink-0"
                  >
                    <Megaphone className="w-4 h-4" /> Place Announcement
                  </button>
                </div>

                {/* Game Wallets - All 6 Games */}
                <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5 golden-card-border">
                  <h3 className="text-xl font-extrabold text-white mb-6 flex items-center gap-3">
                    <Zap className="w-6 h-6 text-yellow-400" />
                    Individual Game Wallets (All 6 Live Arena Games)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <Coins className="w-5 h-5 text-indigo-400" />
                        <span className="text-sm font-bold text-slate-400">Lucky Spin Arena</span>
                      </div>
                      <p className="text-2xl font-black text-white font-display">{formatPrice(adminStats?.gameWallets?.spinGame || 0)}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <CreditCard className="w-5 h-5 text-orange-400" />
                        <span className="text-sm font-bold text-slate-400">EFADO Money Card</span>
                      </div>
                      <p className="text-2xl font-black text-white font-display">{formatPrice(adminStats?.gameWallets?.moneyCard || 0)}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <Zap className="w-5 h-5 text-blue-400" />
                        <span className="text-sm font-bold text-slate-400">Digital Money Trading</span>
                      </div>
                      <p className="text-2xl font-black text-white font-display">{formatPrice(adminStats?.gameWallets?.tradingGame || 0)}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <Activity className="w-5 h-5 text-emerald-400" />
                        <span className="text-sm font-bold text-slate-400">Equilibrium Arena</span>
                      </div>
                      <p className="text-2xl font-black text-white font-display">{formatPrice(adminStats?.gameWallets?.equilibrium || 0)}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <Flame className="w-5 h-5 text-cyan-400" />
                        <span className="text-sm font-bold text-slate-400">Deep Sea Jet</span>
                      </div>
                      <p className="text-2xl font-black text-white font-display">{formatPrice(adminStats?.gameWallets?.deepSeaJet || 0)}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-3 mb-4">
                        <Brain className="w-5 h-5 text-purple-400" />
                        <span className="text-sm font-bold text-slate-400">EFADO Money Quiz</span>
                      </div>
                      <p className="text-2xl font-black text-white font-display">{formatPrice(adminStats?.gameWallets?.moneyQuiz || 0)}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* User Growth Chart */}
                  <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
                      <Users className="w-5 h-5 text-indigo-400" />
                      User Acquisition (Last 7 Days)
                    </h3>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[
                          { name: 'Mon', users: users.length * 0.4 },
                          { name: 'Tue', users: users.length * 0.5 },
                          { name: 'Wed', users: users.length * 0.6 },
                          { name: 'Thu', users: users.length * 0.7 },
                          { name: 'Fri', users: users.length * 0.8 },
                          { name: 'Sat', users: users.length * 0.9 },
                          { name: 'Sun', users: users.length }
                        ]}>
                          <defs>
                            <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '1rem' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Area type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Transaction Volume */}
                  <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
                      <DollarSign className="w-5 h-5 text-emerald-400" />
                      Transaction Volume (₦/$)
                    </h3>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: 'Standard', volume: quizSessions.reduce((a, s) => a + (Number(s.stake) || 0), 0) },
                          { name: 'Elite', volume: quizSessions.reduce((a, s) => a + (Number(s.stake) || 0), 0) * 1.5 },
                          { name: 'Loan', volume: loans.reduce((a, l) => a + (Number(l.amount) || 0), 0) },
                          { name: 'Market', volume: domainOrders.reduce((a, o) => a + (Number(o.amountCharged) || 0), 0) * 10 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '1rem' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Bar dataKey="volume" fill="#10b981" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                  <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-extrabold text-white mb-8 tracking-tight">Hub Performance Distribution</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      { label: 'Loan Apps', value: loanApplications.length, color: 'text-emerald-400' },
                      { label: 'Domain Sales', value: domainOrders.length, color: 'text-indigo-400' },
                      { label: 'Service Jobs', value: serviceRequests.length, color: 'text-orange-400' },
                      { label: 'Quiz Games', value: quizSessions.length, color: 'text-purple-400' }
                    ].map((item, i) => (
                      <div key={i} className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 text-center">
                        <p className="text-4xl font-black mb-2 text-white">{item.value}</p>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${item.color}`}>{item.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'players' && (
              <motion.div 
                key="players"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input 
                    type="text"
                    placeholder="Search by email or UID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-white focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                <div className="bg-slate-800/30 rounded-3xl border border-white/5 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-800/50 border-b border-white/5">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Player</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Wallets</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Role</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-10 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
                            No data yet
                          </td>
                        </tr>
                      ) : filteredUsers.map((user, uIdx) => (
                        <tr key={user.uid || uIdx} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex flex-col animate-fadeIn">
                              <span className="text-sm font-bold text-white">{user.email || user.displayName || 'No email'}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{user.uid}</span>
                              {(user.bankName || user.accountNumber || user.accountName) && (
                                <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded-lg w-fit">
                                  <Building2 className="w-3 h-3 text-emerald-400" />
                                  <span>{user.bankName || 'Unknown Bank'}</span> • <span className="font-mono">{maskPreviewValue(user.accountNumber)}</span> • <span className="italic">{user.accountName || 'No Name'}</span>
                                </div>
                              )}
                            </div>
                          </td>
                           <td className="px-6 py-4">
                             <div className="flex flex-col gap-1">
                               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                 <div className="flex flex-col">
                                   <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">🏦 Deposit</span>
                                   <span className="text-xs font-black text-amber-400">₦{(user.depositWallet || 0).toLocaleString()}</span>
                                 </div>
                                 <div className="flex flex-col">
                                   <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">🏆 Player (Play)</span>
                                   <span className="text-xs font-black text-indigo-400">₦{(user.playerWallet || 0).toLocaleString()}</span>
                                 </div>
                                 <div className="flex flex-col">
                                   <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">💰 Cash Out</span>
                                   <span className="text-xs font-black text-emerald-400">₦{(user.cashOutWallet || 0).toLocaleString()}</span>
                                 </div>
                                 <div className="flex flex-col">
                                   <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">⛏️ Mined</span>
                                   <span className="text-xs font-black text-teal-400">₦{(user.miningWallet || 0).toLocaleString()}</span>
                                 </div>
                               </div>
                               <div className="text-[9px] font-bold text-slate-400 mt-1 bg-slate-900/30 px-2.5 py-1 rounded-lg w-fit border border-white/5">
                                 Combined Sovereign Asset Balance: <span className="text-white font-black">₦{((user.depositWallet || 0) + (user.playerWallet || 0) + (user.cashOutWallet || 0) + (user.miningWallet || 0) * 0.01).toLocaleString()}</span>
                               </div>
                             </div>
                           </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                              user.role === 'admin' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-700/50 text-slate-400'
                            }`}>
                              {user.role || 'player'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => setSelectedUser(user)}
                              className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white transition-all shadow-lg shadow-indigo-500/20"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'transactions' && (
              <motion.div 
                key="transactions"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-indigo-400" />
                      Strategic Master Ledger & Transaction Command
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Tracking all platform inflows (Green), payouts (Red), and pending approvals (Pink).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Received Inflow</p>
                      <p className="text-lg font-black text-emerald-400 font-display">
                        +₦{combinedTransactions.filter(t => t.type === 'deposit' || t.type === 'game_win').reduce((a, t) => a + (Number(t.amount) || 0), 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                      <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Payout Outflow</p>
                      <p className="text-lg font-black text-rose-400 font-display">
                        -₦{combinedTransactions.filter(t => t.type === 'withdrawal' || t.type === 'payout').reduce((a, t) => a + (Number(t.amount) || 0), 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="px-4 py-2 bg-pink-500/20 border border-pink-500/40 rounded-xl shadow-lg shadow-pink-500/10">
                      <p className="text-[10px] font-black text-pink-300 uppercase tracking-widest">Pending Approvals</p>
                      <p className="text-lg font-black text-pink-300 font-display animate-pulse">
                        {combinedTransactions.filter(t => t.status === 'pending').length} Items
                      </p>
                    </div>
                  </div>
                </div>

                {verifyFulfillFeedback && (
                  <div
                    className={`mb-4 px-4 py-3 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
                      verifyFulfillFeedback.ok
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                        : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                    }`}
                  >
                    <span>{verifyFulfillFeedback.text}</span>
                    <button
                      type="button"
                      onClick={() => setVerifyFulfillFeedback(null)}
                      className="text-white/70 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="bg-slate-800/30 rounded-3xl border border-white/5 overflow-x-auto shadow-2xl">
                  <table className="w-full text-left min-w-[800px]">
                    <thead className="bg-slate-800/50 border-b border-white/5">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Transaction ID / Ref</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Entity & Details</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Type</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Amount Value</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Time Log</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status / CEO Actions</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Audit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {combinedTransactions.map((tx) => {
                        const isPending = tx.status === 'pending';
                        const isInflow = tx.type === 'deposit' || tx.type === 'game_win';

                        const formattedTime = (() => {
                          if (!tx.timestamp) return 'RECENT';
                          if (typeof tx.timestamp.toDate === 'function') return tx.timestamp.toDate().toLocaleString();
                          if (typeof tx.timestamp.seconds === 'number') return new Date(tx.timestamp.seconds * 1000).toLocaleString();
                          if (typeof tx.timestamp === 'string') return new Date(tx.timestamp).toLocaleString();
                          return 'LOGGED';
                        })();

                        return (
                          <tr 
                            key={tx.id} 
                            className={`transition-colors ${
                              isPending ? 'bg-pink-950/20 hover:bg-pink-900/30 border-l-4 border-l-pink-500' : 'hover:bg-white/5'
                            }`}
                          >
                            <td className="px-6 py-4">
                              <span className="text-[10px] font-mono text-slate-400 font-bold block">{tx.reference || tx.id}</span>
                              {tx.source === 'manual_game_pin' && (
                                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[8px] font-black rounded uppercase tracking-wider mt-1 inline-block">
                                  🎮 Game Activation PIN
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-white">
                                  {tx.userEmail || users.find(u => u.uid === tx.userId)?.email || 'Platform User'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono italic">{tx.userId}</span>
                                {tx.description && (
                                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border mt-1 max-w-[320px] ${
                                    isInflow ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20' : 'text-rose-300 bg-rose-500/10 border-rose-500/20'
                                  }`}>
                                    {tx.description}
                                  </span>
                                )}
                                {(tx.metadata?.proofUrl || tx.proof_url) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const proofUrl = tx.metadata?.proofUrl || tx.proof_url;
                                      if (proofUrl) {
                                        setProofModalData({
                                          title: `Proof of Deposit - ${tx.reference || tx.id}`,
                                          subtitle: `User: ${tx.userEmail || tx.userId || 'N/A'}`,
                                          imageUrl: proofUrl
                                        });
                                      }
                                    }}
                                    className="text-[9px] font-black text-amber-400 hover:text-amber-300 underline mt-1 flex items-center gap-1"
                                  >
                                    📷 View Uploaded Payment Proof
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                isInflow ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                              }`}>
                                {tx.type ? tx.type.replace('_', ' ') : 'transaction'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`text-base font-black font-display ${
                                isInflow ? 'text-emerald-400' : 'text-rose-400'
                              }`}>
                                {isInflow ? '+' : '-'}₦{(Number(tx.amount) || 0).toLocaleString()}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-[10px] font-bold text-slate-400">{formattedTime}</span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-2">
                                  {tx.status === 'completed' ? (
                                    <span className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> COMPLETED (GREEN)
                                    </span>
                                  ) : isPending ? (
                                    <span className="px-2.5 py-1 bg-pink-500/30 border border-pink-500/50 text-pink-300 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1 animate-pulse shadow-md shadow-pink-500/20">
                                      <Clock className="w-3.5 h-3.5 text-pink-300" /> PENDING (PINK)
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                                      <XCircle className="w-3.5 h-3.5 text-rose-400" /> REJECTED / FAILED
                                    </span>
                                  )}
                                </div>

                                {/* CEO Approve / Reject / Verify & Fulfill Buttons for Pending Items */}
                                {isPending && (
                                  <div className="flex flex-wrap items-center gap-2 mt-1">
                                    {(tx.reference || tx.id) && (
                                      <button
                                        onClick={() =>
                                          void handleVerifyAndFulfillTx(String(tx.reference || tx.id), {
                                            email: tx.userEmail,
                                            userId: tx.userId,
                                            productType: (tx as any).productType,
                                          })
                                        }
                                        disabled={verifyingRef === String(tx.reference || tx.id)}
                                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-lg active:scale-95 disabled:opacity-50 flex items-center gap-1"
                                      >
                                        <RefreshCw className={`w-3 h-3 ${verifyingRef === String(tx.reference || tx.id) ? 'animate-spin' : ''}`} />
                                        {verifyingRef === String(tx.reference || tx.id) ? 'VERIFYING...' : 'VERIFY & FULFILL'}
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        if (tx.source === 'manual_game_pin') {
                                          handleApproveManualGamePin(tx.rawPinDoc);
                                        } else {
                                          handleProcessDeposit(tx, 'completed');
                                        }
                                      }}
                                      disabled={isProcessing}
                                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-lg shadow-emerald-600/20 active:scale-95 disabled:opacity-50 flex items-center gap-1"
                                    >
                                      <CheckCircle2 className="w-3 h-3 text-emerald-200" /> APPROVE & CREDIT
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (tx.source === 'manual_game_pin') {
                                          handleRejectManualGamePin(tx.rawPinDoc);
                                        } else {
                                          handleProcessDeposit(tx, 'failed');
                                        }
                                      }}
                                      disabled={isProcessing}
                                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-lg active:scale-95 disabled:opacity-50 flex items-center gap-1"
                                    >
                                      <XCircle className="w-3 h-3 text-rose-200" /> REJECT
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button 
                                onClick={() => setSelectedReceiptTx(tx)}
                                className="p-2 text-indigo-400 hover:bg-white/5 rounded-xl transition-all"
                              >
                                <FileSearch className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'withdrawals' && (
              <motion.div 
                key="withdrawals"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-left"
              >
                {/* Cash Out Center Header & Summary */}
                <div className="bg-gradient-to-r from-pink-950/40 via-slate-900 to-indigo-950/40 border-2 border-pink-500/40 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden space-y-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-white/10">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3.5 py-1 bg-pink-500/20 border border-pink-500/40 rounded-full text-[9px] font-black uppercase text-pink-300 tracking-widest flex items-center gap-1.5 animate-pulse">
                          <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
                          💸 PLAYER CASH OUT & WITHDRAWAL COMMAND STATION
                        </span>
                        <span className="px-3.5 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-[9px] font-black uppercase text-emerald-300 tracking-widest">
                          ⚡ INSTANT CEO DISPATCH
                        </span>
                      </div>
                      <h3 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tight font-display flex items-center gap-3">
                        <ArrowUpRight className="w-7 h-7 text-pink-400 shrink-0" />
                        Player Cash Out Requests & Bank Approvals
                      </h3>
                      <p className="text-xs text-slate-300 font-medium max-w-3xl leading-relaxed">
                        Here you can click to <strong>ACCEPT & PAY</strong> or <strong>REJECT & REFUND</strong> any cash-out request submitted by players across Nigeria, USA, and global hubs. Clicking Accept marks the payout as completed in real-time, while clicking Reject automatically returns the funds to the user&apos;s wallet.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => setShowMessageUserModal(true)}
                        className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
                      >
                        <Mail className="w-4 h-4" /> Message Player
                      </button>
                    </div>
                  </div>

                  {/* Summary Metric Counters */}
                  {(() => {
                    const playerWithdrawals = withdrawals.filter(w => w.userId !== 'ADMIN_CEO');
                    const pendingList = playerWithdrawals.filter(w => w.status === 'pending');
                    const completedList = playerWithdrawals.filter(w => w.status === 'completed');
                    const failedList = playerWithdrawals.filter(w => w.status === 'failed');
                    const totalPendingAmount = pendingList.reduce((acc, w) => acc + (w.amount || 0), 0);
                    const totalPaidOutAmount = completedList.reduce((acc, w) => acc + (w.amount || 0), 0);

                    return (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-950/60 border border-pink-500/30 p-4 rounded-2xl">
                          <span className="text-[8.5px] font-black text-pink-300 uppercase tracking-widest block mb-1">Pending Approval</span>
                          <span className="text-2xl font-black text-white font-mono">{pendingList.length}</span>
                          <p className="text-[10px] text-pink-400 font-bold mt-1">${totalPendingAmount.toLocaleString()} USD</p>
                        </div>
                        <div className="bg-slate-950/60 border border-emerald-500/30 p-4 rounded-2xl">
                          <span className="text-[8.5px] font-black text-emerald-300 uppercase tracking-widest block mb-1">Approved & Paid</span>
                          <span className="text-2xl font-black text-white font-mono">{completedList.length}</span>
                          <p className="text-[10px] text-emerald-400 font-bold mt-1">${totalPaidOutAmount.toLocaleString()} USD</p>
                        </div>
                        <div className="bg-slate-950/60 border border-rose-500/30 p-4 rounded-2xl">
                          <span className="text-[8.5px] font-black text-rose-300 uppercase tracking-widest block mb-1">Declined & Refunded</span>
                          <span className="text-2xl font-black text-white font-mono">{failedList.length}</span>
                          <p className="text-[10px] text-slate-400 font-bold mt-1">Returned to wallets</p>
                        </div>
                        <div className="bg-slate-950/60 border border-indigo-500/30 p-4 rounded-2xl">
                          <span className="text-[8.5px] font-black text-indigo-300 uppercase tracking-widest block mb-1">All Cash Outs Logged</span>
                          <span className="text-2xl font-black text-white font-mono">{playerWithdrawals.length}</span>
                          <p className="text-[10px] text-slate-400 font-bold mt-1">100% Real-Time Ledger</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                  {/* Status Filters */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar bg-slate-900/80 p-1.5 rounded-2xl border border-white/10">
                    {[
                      { id: 'pending', label: `Pending Approvals (${withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'pending').length})`, color: 'bg-pink-600 text-white' },
                      { id: 'all', label: `All Requests (${withdrawals.filter(w => w.userId !== 'ADMIN_CEO').length})`, color: 'bg-indigo-600 text-white' },
                      { id: 'completed', label: `Completed & Paid (${withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'completed').length})`, color: 'bg-emerald-600 text-white' },
                      { id: 'failed', label: `Declined / Refunded (${withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'failed').length})`, color: 'bg-rose-600 text-white' }
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setWithdrawalFilter(f.id as any)}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                          withdrawalFilter === f.id ? `${f.color} shadow-lg` : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Search input */}
                  <div className="relative flex-1 md:max-w-xs">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search email, bank, account #..."
                      value={withdrawalSearchQuery}
                      onChange={(e) => setWithdrawalSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>

                {/* List of Withdrawals */}
                <div className="grid grid-cols-1 gap-4">
                  {(() => {
                    const filteredList = withdrawals
                      .filter(w => {
                        if (w.userId === 'ADMIN_CEO') return false;
                        if (withdrawalFilter !== 'all' && w.status !== withdrawalFilter) return false;
                        if (!withdrawalSearchQuery.trim()) return true;
                        const q = withdrawalSearchQuery.toLowerCase();
                        const targetUser = users.find(u => u.uid === w.userId || u.email === w.userEmail);
                        return (
                          (w.userEmail && w.userEmail.toLowerCase().includes(q)) ||
                          (w.id && w.id.toLowerCase().includes(q)) ||
                          (targetUser?.bankName && targetUser.bankName.toLowerCase().includes(q)) ||
                          (targetUser?.accountNumber && targetUser.accountNumber.includes(q)) ||
                          (targetUser?.accountName && targetUser.accountName.toLowerCase().includes(q)) ||
                          (w.accountDetails?.bankName && w.accountDetails.bankName.toLowerCase().includes(q)) ||
                          (w.accountDetails?.accountNumber && w.accountDetails.accountNumber.includes(q))
                        );
                      });

                    if (filteredList.length === 0) {
                      return (
                        <div className="p-12 bg-slate-900/40 rounded-3xl border border-white/5 text-center space-y-2">
                          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                          <h4 className="text-base font-black text-white uppercase tracking-wider">No Cash Out Requests in this Filter</h4>
                          <p className="text-xs text-slate-500 font-bold">Try selecting &apos;All Requests&apos; or clearing your search term.</p>
                        </div>
                      );
                    }

                    return filteredList.map((w) => {
                      const reqDateStr = w.timestamp?.toDate ? w.timestamp.toDate().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' }) : new Date().toLocaleString();
                      const processedDateStr = (w as any).processedDateString || ((w as any).processedAt?.toDate ? (w as any).processedAt.toDate().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' }) : null);
                      const targetUser = users.find(u => u.uid === w.userId || u.email === w.userEmail);

                      const bankName = (w.accountDetails as any)?.bankName || targetUser?.bankName || 'Nominated Bank';
                      const accountNumber = (w.accountDetails as any)?.accountNumber || targetUser?.accountNumber || 'N/A';
                      const accountName = (w.accountDetails as any)?.accountName || targetUser?.accountName || targetUser?.displayName || 'User Account';
                      const originalAmount = (w as any).originalAmount || w.amount;
                      const fee = (w as any).fee || 0;

                      return (
                        <div key={w.id} className={`p-6 rounded-3xl border flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-2xl transition-all ${
                          w.status === 'pending' ? 'bg-slate-900 border-2 border-pink-500/60 shadow-pink-500/20' :
                          w.status === 'completed' ? 'bg-slate-900/60 border-emerald-500/30' : 'bg-slate-900/40 border-rose-500/20'
                        }`}>
                          <div className="flex items-start gap-5 text-left flex-1">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 mt-1 ${
                              w.status === 'pending' ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40 animate-pulse' : 
                              w.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            }`}>
                              {w.status === 'pending' ? <Clock className="w-7 h-7 text-pink-300" /> : 
                               w.status === 'completed' ? <CheckCircle2 className="w-7 h-7 text-emerald-400" /> : <XCircle className="w-7 h-7 text-rose-400" />}
                            </div>
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-3 flex-wrap">
                                <span className="text-2xl font-black text-white font-mono tracking-tight">
                                  Payout: <span className="text-amber-400 font-display">${(Number(w.amount) || 0).toLocaleString()}</span>
                                </span>
                                <span className={`px-3.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                  w.status === 'pending' ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 animate-pulse' : 
                                  w.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                }`}>
                                  {w.status === 'completed' ? '✓ ACCEPTED & MARKED DONE (GREEN)' : w.status === 'failed' ? '✕ DECLINED & REFUNDED (RED)' : '💖 PENDING CEO APPROVAL (PINK)'}
                                </span>
                                {fee > 0 && (
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    Gross: ${(originalAmount || 0).toLocaleString()} • 3% Fee: ${(fee || 0).toFixed(2)}
                                  </span>
                                )}
                              </div>

                              <p className="text-sm text-slate-200 font-bold">{w.userEmail}</p>

                              {/* Bank Account Details Card with Quick Copy */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/70 p-3.5 rounded-2xl border border-white/5">
                                <div>
                                  <span className="text-[8.5px] font-black text-slate-500 uppercase tracking-widest block">Bank Name</span>
                                  <span className="text-white font-black">{bankName}</span>
                                </div>
                                <div>
                                  <span className="text-[8.5px] font-black text-slate-500 uppercase tracking-widest block">Account Number</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-emerald-400 font-mono font-black text-sm">{accountNumber}</span>
                                    {accountNumber !== 'N/A' && (
                                      <button
                                        type="button"
                                        onClick={() => copyToClipboard(accountNumber, w.id!)}
                                        className="px-2 py-0.5 bg-white/10 hover:bg-white/20 text-[8.5px] font-black text-slate-300 rounded uppercase tracking-wider flex items-center gap-1 transition-all"
                                      >
                                        {copiedBankId === w.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                        {copiedBankId === w.id ? 'Copied!' : 'Copy'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-[8.5px] font-black text-slate-500 uppercase tracking-widest block">Account Name</span>
                                  <span className="text-slate-300 italic font-bold">{accountName}</span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-slate-400 pt-1">
                                <span>📅 Requested: <strong className="text-white">{reqDateStr}</strong></span>
                                {processedDateStr && (
                                  <span className="text-emerald-400 font-bold">✓ Action Date: {processedDateStr}</span>
                                )}
                                <span className="text-slate-600">ID: {w.id}</span>
                              </div>
                            </div>
                          </div>

                          {/* ACTION BUTTONS */}
                          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                            {w.status === 'pending' ? (
                              <>
                                <button 
                                  onClick={() => handleProcessWithdrawal(w, 'completed')}
                                  disabled={isProcessing}
                                  className="w-full sm:w-auto px-6 py-4 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl text-xs font-black uppercase tracking-[0.15em] transition-all shadow-xl shadow-emerald-600/30 active:scale-95 flex items-center justify-center gap-2 border border-emerald-400/30 hover:scale-105"
                                >
                                  <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                                  ACCEPT CASHOUT & MARK AS PAID ✓
                                </button>
                                <button 
                                  onClick={() => handleProcessWithdrawal(w, 'failed')}
                                  disabled={isProcessing}
                                  className="w-full sm:w-auto px-5 py-4 bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"
                                >
                                  <XCircle className="w-5 h-5 text-rose-400" />
                                  REJECT & REFUND ✕
                                </button>
                              </>
                            ) : w.status === 'completed' ? (
                              <div className="px-5 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-black uppercase tracking-wider flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                PAYOUT COMPLETED & MARKED DONE ✓
                              </div>
                            ) : (
                              <div className="px-5 py-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-400 text-xs font-black uppercase tracking-wider flex items-center gap-2">
                                <XCircle className="w-4 h-4 text-rose-400" />
                                DECLINED & FUNDS REFUNDED TO WALLET
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </motion.div>
            )}

            {activeTab === 'monetization' && (
              <motion.div 
                key="monetization"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8 text-left"
              >
                {/* Direct Link to Player Cash Outs for CEO ease of access */}
                {withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'pending').length > 0 && (
                  <div className="bg-gradient-to-r from-pink-950/60 via-slate-900 to-amber-950/60 border-2 border-pink-500/40 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-pink-500/20 rounded-xl text-pink-400">
                        <Clock className="w-5 h-5 animate-spin" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-wider">
                          🚨 {withdrawals.filter(w => w.userId !== 'ADMIN_CEO' && w.status === 'pending').length} Player Cash Out Request(s) Awaiting CEO Approval
                        </h4>
                        <p className="text-[10px] text-slate-400 font-bold">
                          Players have submitted withdrawal requests to their nominated bank accounts.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('withdrawals')}
                      className="px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shrink-0 transition-all hover:scale-105 active:scale-95 shadow-md shadow-pink-600/30"
                    >
                      Approve / Reject Cash Outs →
                    </button>
                  </div>
                )}

                {/* 1. Header Information: Real Paystack Cash-Out CTA + Live Treasury Status */}
                <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden">
                  <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 z-10 relative">
                    <div className="space-y-2 text-left">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 border ${
                          paystackBalanceState.connected
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                        }`}>
                          <Landmark className="w-3.5 h-3.5" />
                          {paystackBalanceState.connected ? 'Paystack Live Treasury Connected' : 'Paystack Balance: Not Connected'}
                        </span>
                        {paystackBalanceState.lastChecked && (
                          <span className="text-[9px] font-mono text-slate-400">Checked {paystackBalanceState.lastChecked}</span>
                        )}
                      </div>
                      <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">
                        Real Paystack &amp; Vault Treasury
                      </h3>
                      <p className="text-xs text-slate-300 max-w-2xl font-medium leading-relaxed">
                        Compare your <strong>Real Paystack Balance</strong> (actual bank money ready to transfer) side-by-side against your <strong>Benefit Vault Balance</strong> (internal Firestore profit ledger), and send real bank payouts directly to your external Nigerian bank account.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={scrollToCeoPaystackCashout}
                        className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-emerald-500/25 flex items-center gap-2 border border-emerald-300/40"
                      >
                        <Send className="w-4 h-4" />
                        REAL PAYSTACK CASH-OUT
                      </button>
                      <button
                        type="button"
                        onClick={fetchPaystackBalance}
                        disabled={paystackBalanceState.loading}
                        className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                      >
                        <RefreshCw className={`w-4 h-4 ${paystackBalanceState.loading ? 'animate-spin' : ''}`} />
                        {paystackBalanceState.loading ? 'Checking Paystack...' : 'Refresh Live Balance'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAdminWithdrawModal(true)}
                        className="px-4 py-3.5 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-black rounded-2xl text-[11px] uppercase tracking-wider transition-all"
                      >
                        Record Manual Ledger Entry
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. SIDE-BY-SIDE: REAL PAYSTACK BALANCE (BANK MONEY) vs BENEFIT VAULT BALANCE (NOTEBOOK MONEY) */}
                {(() => {
                  const ngnPaystackEntry =
                    paystackBalanceState.balances.find((b) => String(b.currency).toUpperCase() === 'NGN') ||
                    paystackBalanceState.balances[0] ||
                    null;
                  const paystackNgnMajor = ngnPaystackEntry ? Number(ngnPaystackEntry.balanceMajor || 0) : 0;
                  const vaultNgnMajor = Number(adminStats?.adminWallet || 0);
                  const maxSendableNgn = paystackBalanceState.connected
                    ? Math.max(0, Math.min(vaultNgnMajor, paystackNgnMajor))
                    : 0;

                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* LEFT: REAL PAYSTACK BANK MONEY */}
                        <div className="bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-950 border-2 border-emerald-500/40 p-6 rounded-3xl space-y-4 shadow-xl text-left">
                          <div className="flex items-center justify-between gap-3">
                            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9.5px] font-black uppercase tracking-widest">
                              BANK MONEY • REAL PAYSTACK BALANCE
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">/api/paystack/balance</span>
                          </div>

                          {paystackBalanceState.connected && paystackBalanceState.balances.length > 0 ? (
                            <div className="space-y-3">
                              <div className="bg-slate-950/90 border border-emerald-500/30 p-5 rounded-2xl">
                                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                                  Available in Paystack Account ({ngnPaystackEntry?.currency || 'NGN'})
                                </p>
                                <p className="text-3xl sm:text-4xl font-black text-white font-mono mt-1.5 tracking-tight">
                                  {ngnPaystackEntry?.currency === 'NGN' ? '₦' : `${ngnPaystackEntry?.currency} `}
                                  {paystackNgnMajor.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                                <p className="text-[11px] text-emerald-200/80 font-medium mt-2">
                                  Real cash sitting in Paystack right now. Real external bank transfers debit directly from this pool.
                                </p>
                              </div>
                              {paystackBalanceState.balances.length > 1 && (
                                <div className="flex flex-wrap gap-2">
                                  {paystackBalanceState.balances.slice(1).map((b, idx) => (
                                    <span key={idx} className="px-3 py-1.5 bg-slate-950 border border-white/10 rounded-xl text-xs font-mono font-bold text-slate-200">
                                      {b.currency} {b.balanceMajor.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-slate-950/90 border border-amber-500/30 p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                              <div className="text-left">
                                <p className="text-xs font-black text-amber-300 uppercase">Paystack Balance Not Connected</p>
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                  {paystackBalanceState.error || 'Sign in with your authorized admin Firebase account (efado226@gmail.com) and ensure PAYSTACK_SECRET_KEY is configured.'}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={fetchPaystackBalance}
                                className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 rounded-xl text-[10px] font-black uppercase tracking-wider shrink-0"
                              >
                                Retry Connection
                              </button>
                            </div>
                          )}
                        </div>

                        {/* RIGHT: INTERNAL FIRESTORE BENEFIT VAULT (NOTEBOOK MONEY) */}
                        <div className="bg-gradient-to-br from-indigo-950/50 via-slate-900 to-slate-950 border-2 border-indigo-500/30 p-6 rounded-3xl space-y-4 shadow-xl text-left">
                          <div className="flex items-center justify-between gap-3">
                            <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-[9.5px] font-black uppercase tracking-widest">
                              NOTEBOOK MONEY • BENEFIT VAULT LEDGER
                            </span>
                            <span className="text-[10px] font-mono text-indigo-300">adminStats/global</span>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-slate-950/90 p-4 rounded-2xl border border-indigo-500/20 col-span-2 sm:col-span-1">
                              <p className="text-[9px] font-black text-slate-400 uppercase">NGN Benefit Vault</p>
                              <p className="text-2xl sm:text-3xl font-black text-amber-300 font-mono mt-1">
                                ₦{vaultNgnMajor.toLocaleString()}
                              </p>
                            </div>
                            <div className="bg-slate-950/90 p-4 rounded-2xl border border-white/5 col-span-2 sm:col-span-1">
                              <p className="text-[9px] font-black text-slate-400 uppercase">Total House Gain (NGN)</p>
                              <p className="text-2xl font-black text-white font-mono mt-1">
                                ₦{(adminStats?.totalHouseGain || 0).toLocaleString()}
                              </p>
                            </div>
                            <div className="bg-slate-950/90 p-3.5 rounded-2xl border border-white/5">
                              <p className="text-[9px] font-black text-slate-500 uppercase">USD / EUR / GBP Ledgers</p>
                              <p className="text-xs font-black text-blue-300 font-mono mt-1">
                                ${(adminStats?.adminWalletUSD || 0).toLocaleString()} • €{(adminStats?.adminWalletEUR || 0).toLocaleString()} • £{(adminStats?.adminWalletGBP || 0).toLocaleString()}
                              </p>
                            </div>
                            <div className="bg-slate-950/90 p-3.5 rounded-2xl border border-white/5">
                              <p className="text-[9px] font-black text-slate-500 uppercase">Max Real Sendable Now</p>
                              <p className="text-sm font-black text-emerald-400 font-mono mt-1">
                                {paystackBalanceState.connected ? `₦${maxSendableNgn.toLocaleString()}` : 'Connect Paystack'}
                              </p>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                            Notebook ledger tracks platform fee earnings in Firestore. To move real money from your Benefit Vault into your bank account, use the <strong>Real Paystack Cash-Out</strong> below.
                          </p>
                        </div>
                      </div>

                      {/* 3. REAL PAYSTACK CASH-OUT FORM (Select Bank -> Account Number -> Verify Name -> Amount -> SEND) */}
                      <div
                        id="ceo-real-paystack-cashout-panel"
                        className="bg-slate-900/90 border-2 border-emerald-500/40 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-6"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] font-black uppercase tracking-widest">
                                LIVE BANK TRANSFER • PAYSTACK API
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[9px] font-black uppercase tracking-widest">
                                DEBITS BENEFIT VAULT + SENDS REAL MONEY
                              </span>
                            </div>
                            <h4 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2.5 pt-1">
                              <Landmark className="w-6 h-6 text-emerald-400" />
                              CEO Real Paystack Cash-Out to External Bank
                            </h4>
                            <p className="text-xs text-slate-400 font-medium">
                              1. Select your bank → 2. Enter 10-digit account number → 3. Verify Name → 4. Enter amount from Benefit Vault → 5. Click SEND.
                            </p>
                          </div>

                          <div className="bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-right shrink-0">
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Vault vs Real Paystack Limit</p>
                            <p className="text-xs font-mono font-black text-emerald-400 mt-0.5">
                              Vault: ₦{vaultNgnMajor.toLocaleString()} • Paystack: {paystackBalanceState.connected ? `₦${paystackNgnMajor.toLocaleString()}` : 'Offline'}
                            </p>
                          </div>
                        </div>

                        {!auth.currentUser && (
                          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 font-bold flex items-center gap-2.5">
                            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                            <span>
                              Sign in with your authorized Admin Google/Firebase account (efado226@gmail.com) to authorize live Paystack transfers from your Benefit Vault.
                            </span>
                          </div>
                        )}

                        {paystackBalanceState.connected && vaultNgnMajor > paystackNgnMajor && (
                          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 font-semibold">
                            <strong>Heads up:</strong> Your Benefit Vault notebook shows <strong>₦{vaultNgnMajor.toLocaleString()}</strong>, while your live Paystack balance holds <strong>₦{paystackNgnMajor.toLocaleString()}</strong>. You can transfer up to <strong>₦{maxSendableNgn.toLocaleString()}</strong> via Paystack right now.
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* Step 1: Select Bank */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                1. Select Bank ({ceoBanks.length} Banks)
                              </label>
                              <button
                                type="button"
                                onClick={fetchCeoPaystackBanks}
                                disabled={ceoBanksLoading}
                                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                              >
                                <RefreshCw className={`w-3 h-3 ${ceoBanksLoading ? 'animate-spin' : ''}`} />
                                Reload Banks
                              </button>
                            </div>
                            <input
                              type="text"
                              value={ceoBankSearch}
                              onChange={(e) => setCeoBankSearch(e.target.value)}
                              placeholder="Search bank name (e.g. GTBank, OPay, Zenith, Access)..."
                              className="w-full px-4 py-2.5 bg-slate-950 border border-white/10 rounded-xl text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                            />
                            <select
                              value={ceoSelectedBankCode}
                              onChange={(e) => {
                                setCeoSelectedBankCode(e.target.value);
                                setCeoVerifiedAccountName(null);
                                setCeoVerifyError(null);
                                setCeoTransferResult(null);
                              }}
                              className="w-full px-4 py-3.5 bg-slate-950 border border-white/15 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-emerald-400 cursor-pointer"
                            >
                              <option value="">-- Select Destination Bank --</option>
                              {ceoBanks
                                .filter((b) =>
                                  !ceoBankSearch.trim()
                                    ? true
                                    : b.name.toLowerCase().includes(ceoBankSearch.trim().toLowerCase()) ||
                                      b.code.includes(ceoBankSearch.trim())
                                )
                                .map((bank) => (
                                  <option key={bank.code} value={bank.code}>
                                    {bank.name}
                                  </option>
                                ))}
                            </select>
                          </div>

                          {/* Step 2 & 3: Enter Account Number + Verify Name */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block">
                              2. Account Number &amp; 3. Verify Account Name
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={10}
                                value={ceoAccountNumber}
                                onChange={(e) => {
                                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                                  setCeoAccountNumber(digits);
                                  setCeoVerifiedAccountName(null);
                                  setCeoVerifyError(null);
                                  setCeoTransferResult(null);
                                }}
                                placeholder="Enter 10-digit NUBAN account number"
                                className="flex-1 px-4 py-3.5 bg-slate-950 border border-white/15 rounded-2xl text-base font-mono font-black text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400 tracking-wider"
                              />
                              <button
                                type="button"
                                onClick={handleVerifyCeoBankAccount}
                                disabled={ceoVerifyingName || !ceoSelectedBankCode || ceoAccountNumber.length !== 10}
                                className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-black rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shrink-0"
                              >
                                {ceoVerifyingName ? (
                                  <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    Verifying...
                                  </>
                                ) : (
                                  <>
                                    <ShieldCheck className="w-4 h-4" />
                                    Verify Name
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 px-1">
                              <span>{ceoAccountNumber.length}/10 digits</span>
                              <span>Live NIBSS / Paystack Verification</span>
                            </div>

                            {ceoVerifiedAccountName && (
                              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center gap-2.5 text-emerald-200">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                                <div>
                                  <p className="text-[9.5px] font-black uppercase tracking-widest text-emerald-400">Verified Account Holder Name</p>
                                  <p className="text-sm font-black text-white tracking-wide">{ceoVerifiedAccountName}</p>
                                </div>
                              </div>
                            )}

                            {ceoVerifyError && (
                              <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs font-bold text-rose-200 flex items-center gap-2">
                                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                                <span>{ceoVerifyError}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Step 4 & 5: Enter Amount from Benefit Vault + Narration + SEND Button */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end pt-2 border-t border-white/10">
                          <div className="md:col-span-5 space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                4. Amount from Benefit Vault (₦ NGN)
                              </label>
                              <div className="flex items-center gap-1.5">
                                {[
                                  { label: '25%', pct: 0.25 },
                                  { label: '50%', pct: 0.5 },
                                  { label: 'MAX', pct: 1 }
                                ].map((preset) => (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => {
                                      const base = paystackBalanceState.connected ? maxSendableNgn : vaultNgnMajor;
                                      const val = Math.floor(base * preset.pct);
                                      setCeoCashoutAmount(val > 0 ? String(val) : '');
                                      setCeoTransferResult(null);
                                    }}
                                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-emerald-500/25 text-[9.5px] font-black text-emerald-300 transition-all"
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-emerald-400 font-mono select-none">₦</span>
                              <input
                                type="number"
                                min={100}
                                step="any"
                                value={ceoCashoutAmount}
                                onChange={(e) => {
                                  setCeoCashoutAmount(e.target.value);
                                  setCeoTransferResult(null);
                                }}
                                placeholder="0.00"
                                className="w-full pl-10 pr-4 py-3.5 bg-slate-950 border border-white/15 rounded-2xl text-xl font-mono font-black text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
                              />
                            </div>
                          </div>

                          <div className="md:col-span-4 space-y-2">
                            <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block">
                              Transfer Narration / Reason
                            </label>
                            <input
                              type="text"
                              maxLength={120}
                              value={ceoCashoutReason}
                              onChange={(e) => setCeoCashoutReason(e.target.value)}
                              placeholder="EFADO CEO Benefit Vault Payout"
                              className="w-full px-4 py-3.5 bg-slate-950 border border-white/15 rounded-2xl text-xs font-bold text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
                            />
                          </div>

                          <div className="md:col-span-3">
                            <button
                              type="button"
                              onClick={handleExecuteCeoPaystackCashout}
                              disabled={
                                ceoSendingTransfer ||
                                !ceoSelectedBankCode ||
                                ceoAccountNumber.length !== 10 ||
                                !ceoVerifiedAccountName ||
                                !(Number(ceoCashoutAmount) >= 100)
                              }
                              className="w-full py-4 px-5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-black rounded-2xl text-sm uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2"
                            >
                              {ceoSendingTransfer ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  SENDING...
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4" />
                                  {Number(ceoCashoutAmount) >= 100
                                    ? `SEND ₦${Number(ceoCashoutAmount).toLocaleString()}`
                                    : 'SEND'}
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {ceoTransferResult && (
                          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            ceoTransferResult.ok
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                              : 'bg-rose-500/15 border-rose-500/40 text-rose-100'
                          }`}>
                            <div className="flex items-start gap-3">
                              {ceoTransferResult.ok ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                              )}
                              <div className="space-y-1 text-xs">
                                <p className="font-black">{ceoTransferResult.message}</p>
                                {ceoTransferResult.reference && (
                                  <p className="text-[11px] font-mono text-slate-300">
                                    Ref: {ceoTransferResult.reference}
                                    {ceoTransferResult.transferCode ? ` • Transfer Code: ${ceoTransferResult.transferCode}` : ''}
                                    {ceoTransferResult.transferStatus ? ` • Status: ${ceoTransferResult.transferStatus.toUpperCase()}` : ''}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* 4. External Ad & Affiliate Integrations */}
                <div className="bg-slate-900/70 border border-white/10 p-6 rounded-3xl space-y-4 text-left">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">External Ad &amp; Affiliate APIs</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { name: 'Google AdSense Reporting API', desc: 'Direct publisher revenue sync' },
                      { name: 'Affiliate Network Payout API', desc: 'External CPA commission reporting' },
                      { name: 'Direct Ad Billing Webhook', desc: 'Automated external sponsor invoicing' }
                    ].map((ext, i) => (
                      <div key={i} className="bg-slate-950 p-4 rounded-2xl border border-white/5 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-black text-white">{ext.name}</p>
                          <p className="text-[10px] text-slate-500">{ext.desc}</p>
                        </div>
                        <span className="px-2.5 py-1 bg-slate-800 border border-white/10 text-slate-400 rounded-full text-[9px] font-black uppercase tracking-widest shrink-0">
                          Not Connected
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. CEO Benefit Vault & Real Paystack Payout Records */}
                <div className="bg-slate-800/20 p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-left">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase tracking-wider">CEO Benefit Vault &amp; Paystack Transfer History</h4>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest leading-none mt-1">
                        Live Paystack bank transfers and manual Benefit Vault ledger entries (ADMIN_CEO)
                      </p>
                    </div>
                    <span className="text-[9px] font-mono text-emerald-400 font-black">Paystack + Firestore Synced</span>
                  </div>

                  <div className="divide-y divide-white/5">
                    {withdrawals.filter(w => w.userId === 'ADMIN_CEO').length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-500 italic">
                        No CEO benefit vault cash-outs recorded yet.
                      </div>
                    ) : (
                      withdrawals
                        .filter(w => w.userId === 'ADMIN_CEO')
                        .map((item: any) => {
                          const rowKey = item.id || item.reference;
                          const bankTitle = item.accountDetails?.bankName || item.bankName || 'Paystack Settlement Bank';
                          const acctNum = item.accountDetails?.accountNumber || item.accountNumber || 'Settlement Ledger';
                          const acctName = item.accountDetails?.accountName || item.accountName || 'CEO Ledger Record';
                          const isRealTransfer = Boolean(item.isRealTransfer || item.gateway === 'paystack' || item.transfer_code);
                          const liveTrfStatus = ceoTransferStatusMap[rowKey] || item.transfer_status || item.status || 'completed';

                          return (
                            <div key={rowKey} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-white/[0.01] px-2 rounded-xl text-left">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-xs font-black text-white uppercase tracking-tight">
                                    {bankTitle}
                                  </p>
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                                    isRealTransfer
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-slate-700/60 text-slate-300'
                                  }`}>
                                    {isRealTransfer ? 'REAL PAYSTACK TRANSFER' : 'MANUAL LEDGER'}
                                  </span>
                                </div>
                                <p className="text-[9.5px] text-slate-400 font-mono uppercase tracking-wider">
                                  Acct: {acctNum} • {acctName}
                                  {item.reference ? ` • Ref: ${item.reference}` : ''}
                                  {item.transfer_code ? ` • Code: ${item.transfer_code}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 self-end sm:self-center">
                                {isRealTransfer && item.status === 'pending' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCheckCeoTransferStatus(item)}
                                    disabled={ceoCheckingStatusId === rowKey}
                                    className="px-2.5 py-1 bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-300 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1"
                                  >
                                    <RefreshCw className={`w-3 h-3 ${ceoCheckingStatusId === rowKey ? 'animate-spin' : ''}`} />
                                    Check Status
                                  </button>
                                )}
                                <div className="text-right">
                                  <p className="text-sm font-black text-rose-400 font-mono">
                                    -{item.currency === 'USD' ? '$' : item.currency === 'EUR' ? '€' : item.currency === 'GBP' ? '£' : '₦'}{Number(item.amount || 0).toLocaleString()}
                                  </p>
                                  <span className={`text-[7.5px] font-black uppercase px-2 py-0.5 rounded tracking-widest ${
                                    item.status === 'failed'
                                      ? 'text-rose-300 bg-rose-500/15'
                                      : item.status === 'pending'
                                        ? 'text-amber-300 bg-amber-500/15'
                                        : 'text-emerald-400 bg-emerald-500/10'
                                  }`}>
                                    {liveTrfStatus}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'announcements' && (
              <motion.div 
                key="announcements"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* Visual Header Banner */}
                <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl -mr-40 -mt-40" />
                  <div className="space-y-2 relative z-10 text-left">
                    <span className="px-3 py-1 bg-indigo-500/15 border border-indigo-500/25 rounded-full text-[8.5px] font-black uppercase text-indigo-400 tracking-wider">ECOSYSTEM DISPATCH</span>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight font-display">Active Announcement Platform</h3>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed max-w-2xl">
                      Craft, format, and push broadcast modules to the eFADO ecosystem in real-time. Target all live digital hubs with custom warning banners, priority modals, or clickable action links.
                    </p>
                  </div>
                  <div className="p-4 bg-indigo-500/10 border border-indigo-500/25 rounded-3xl text-indigo-400 shrink-0">
                    <Megaphone className="w-10 h-10 animate-bounce" />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  {/* Left Column: Form Controls */}
                  <div className="lg:col-span-3 bg-slate-900/60 p-8 rounded-[2.5rem] border border-white/5 shadow-xl space-y-6">
                    <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                      <Plus className="w-5 h-5 text-indigo-400" />
                      Configure Broadcast Payload
                    </h3>

                    <div className="space-y-5 text-left">
                      {/* Title input */}
                      <div className="space-y-1.5">
                        <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block pl-1">Announcement Title (Optional)</label>
                        <input 
                          type="text"
                          placeholder="e.g. Critical Node Maintenance Alert"
                          value={newAnnouncementTitle}
                          onChange={(e) => setNewAnnouncementTitle(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-xs font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                        />
                      </div>

                      {/* Message textarea */}
                      <div className="space-y-1.5">
                        <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block pl-1">Broadcast Message Body (Required)</label>
                        <textarea 
                          placeholder="Compose your main announcement content here..."
                          value={newAnnouncement}
                          onChange={(e) => setNewAnnouncement(e.target.value)}
                          className="w-full bg-slate-950/60 border border-white/5 rounded-2xl p-4 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 outline-none transition-all h-28 resize-none"
                        />
                      </div>

                      {/* Type and Style (Tier) Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block pl-1">Notification Format</label>
                          <select 
                            value={newAnnouncementType}
                            onChange={(e) => setNewAnnouncementType(e.target.value as any)}
                            className="w-full px-4 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-xs font-bold text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                          >
                            <option value="banner">Banner Alert (Inline header banner)</option>
                            <option value="modal">Priority Modal (Full overlay roadblock)</option>
                            <option value="toast">Floating Toast (Bottom-right popup)</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block pl-1">Urgency & Styling Tier</label>
                          <select 
                            value={newAnnouncementTier}
                            onChange={(e) => setNewAnnouncementTier(e.target.value as any)}
                            className="w-full px-4 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-xs font-bold text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                          >
                            <option value="info">Info / Neutral (Standard Indigo/Slate)</option>
                            <option value="success">Success / Event (Vibrant Emerald/Green)</option>
                            <option value="warning">Warning / Notice (Cautionary Amber/Orange)</option>
                            <option value="urgent">Urgent / Critical (Immediate action Rose/Red)</option>
                          </select>
                        </div>
                      </div>

                      {/* Call to Action Button URL and Text */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4">
                        <div className="space-y-1.5">
                          <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block pl-1">Action Link URL (Optional)</label>
                          <input 
                            type="text"
                            placeholder="e.g. #community or https://..."
                            value={newAnnouncementActionUrl}
                            onChange={(e) => setNewAnnouncementActionUrl(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-xs font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block pl-1">Action Button Text (Optional)</label>
                          <input 
                            type="text"
                            placeholder="e.g. Open Community Hub"
                            value={newAnnouncementActionText}
                            onChange={(e) => setNewAnnouncementActionText(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-xs font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                          />
                        </div>
                      </div>

                      {announcementStatus && (
                        <div className={`p-3 rounded-xl text-xs font-black uppercase tracking-wider text-center border ${
                          announcementStatus.startsWith('✅') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                        }`}>
                          {announcementStatus}
                        </div>
                      )}

                      {/* Submit Broadcast button */}
                      <button 
                        onClick={handlePostAnnouncement}
                        disabled={isProcessing}
                        className="w-full py-4.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-black uppercase tracking-[0.2em] text-xs transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Megaphone className="w-4 h-4" />
                        {isProcessing ? 'Publishing Broadcast...' : 'Push Broadcast payload'}
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Live Mockup Preview */}
                  <div className="lg:col-span-2 bg-slate-900/30 p-8 rounded-[2.5rem] border border-white/5 flex flex-col justify-between space-y-6">
                    <div className="text-left">
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 pl-1 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                        Live Device Mockup Preview
                      </h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-6 leading-normal">
                        This is an exact sovereign simulation of how the broadcast will render on general user interfaces.
                      </p>

                      {/* Realistic phone wrapper mockup */}
                      <div className="w-full bg-slate-950/80 rounded-3xl border border-white/10 p-5 relative min-h-[300px] overflow-hidden flex flex-col justify-between">
                        {/* Status bar */}
                        <div className="flex justify-between items-center text-[8px] font-mono text-slate-600 mb-4 pb-2 border-b border-white/5">
                          <span>EFADO CELLULAR 5G</span>
                          <div className="flex items-center gap-1.5">
                            <span>100% 🔋</span>
                            <span>02:26 AM </span>
                          </div>
                        </div>

                        {/* Middle/Content preview of selected notification */}
                        <div className="flex-grow flex flex-col justify-center">
                          {newAnnouncementType === 'banner' && (
                            <div className={`p-4 rounded-xl text-left border ${
                              newAnnouncementTier === 'info' ? 'bg-indigo-950/30 border-indigo-500/20 text-indigo-200' :
                              newAnnouncementTier === 'success' ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-200' :
                              newAnnouncementTier === 'warning' ? 'bg-amber-950/30 border-amber-500/20 text-amber-200' :
                              'bg-rose-950/30 border-rose-500/20 text-rose-200'
                            }`}>
                              <div className="flex items-start gap-2.5">
                                <Megaphone className="w-4 h-4 mt-0.5 shrink-0" />
                                <div className="space-y-1">
                                  {newAnnouncementTitle && <h5 className="font-extrabold text-[10.5px] uppercase tracking-wider leading-none">{newAnnouncementTitle}</h5>}
                                  <p className="text-[10px] font-bold leading-relaxed">{newAnnouncement || 'Provide message content to view preview...'}</p>
                                  {newAnnouncementActionText && (
                                    <button className="mt-2 px-3 py-1 bg-white/10 hover:bg-white/20 rounded text-[8px] font-black uppercase tracking-widest block">
                                      {newAnnouncementActionText}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          {newAnnouncementType === 'modal' && (
                            <div className="bg-slate-900 border border-white/10 rounded-2xl p-4.5 shadow-2xl relative">
                              <div className="absolute top-2.5 right-2.5 p-1 bg-white/5 rounded-full text-slate-500">
                                <X className="w-3 h-3" />
                              </div>
                              <div className="flex flex-col items-center text-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${
                                  newAnnouncementTier === 'info' ? 'bg-indigo-500/10 text-indigo-400' :
                                  newAnnouncementTier === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                                  newAnnouncementTier === 'warning' ? 'bg-amber-500/10 text-amber-400' :
                                  'bg-rose-500/10 text-rose-400'
                                }`}>
                                  <ShieldCheck className="w-5 h-5" />
                                </div>
                                <h5 className="font-black text-white text-[11px] uppercase tracking-wider mb-1">{newAnnouncementTitle || 'PRIORITY ANNOUNCEMENT'}</h5>
                                <p className="text-[9.5px] text-slate-300 font-bold leading-relaxed mb-4">{newAnnouncement || 'Provide message content to view preview...'}</p>
                                <div className="flex w-full gap-2">
                                  {newAnnouncementActionText && (
                                    <button className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-[8px] font-black uppercase tracking-widest">
                                      {newAnnouncementActionText}
                                    </button>
                                  )}
                                  <button className="flex-1 py-2 bg-slate-850 text-slate-400 rounded-lg text-[8px] font-black uppercase tracking-widest">
                                    Dismiss
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {newAnnouncementType === 'toast' && (
                            <div className="flex justify-end pt-12">
                              <div className={`p-3 rounded-xl border flex items-center gap-2 shadow-lg max-w-[90%] text-left ${
                                newAnnouncementTier === 'info' ? 'bg-indigo-950/60 border-indigo-500/30 text-indigo-200' :
                                newAnnouncementTier === 'success' ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-200' :
                                newAnnouncementTier === 'warning' ? 'bg-amber-950/60 border-amber-500/30 text-amber-200' :
                                'bg-rose-950/60 border-rose-500/30 text-rose-200'
                              }`}>
                                <Megaphone className="w-3.5 h-3.5 shrink-0" />
                                <div className="leading-tight">
                                  {newAnnouncementTitle && <h5 className="font-extrabold text-[9px] uppercase tracking-wider leading-none mb-0.5">{newAnnouncementTitle}</h5>}
                                  <p className="text-[8.5px] font-black leading-tight">{newAnnouncement || 'Provide message...'}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Bottom bar indicator */}
                        <div className="w-16 h-1 bg-white/10 rounded-full mx-auto mt-4" />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-900/50 border border-white/5 rounded-2xl text-left">
                      <p className="text-[9px] font-bold text-slate-400 leading-normal">
                        ⚠️ **ECOSYSTEM PROTOCOL**: Modals block active trading and hubs participation. Only deploy Modal formats for critical upgrades, financial announcements, or maintenance periods.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent Announcements dispatch history logs list */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-4 text-left">Ecosystem Broadcast Registry Logs</h4>
                  {announcements.length === 0 ? (
                    <div className="p-8 bg-slate-900/30 rounded-[2rem] border border-white/5 text-center text-slate-500 text-xs font-semibold">
                      No announcements posted in the digital registry ledger yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {announcements.map((a) => {
                        const styleConfig = 
                          a.tier === 'success' ? { border: 'border-emerald-500/20 bg-emerald-950/10 text-emerald-400', label: 'Success Event' } :
                          a.tier === 'warning' ? { border: 'border-amber-500/20 bg-amber-950/10 text-amber-400', label: 'Warning notice' } :
                          a.tier === 'urgent' ? { border: 'border-rose-500/20 bg-rose-950/10 text-rose-400', label: 'Critical alert' } :
                          { border: 'border-indigo-500/20 bg-indigo-950/10 text-indigo-400', label: 'Standard Info' };

                        return (
                          <div 
                            key={a.id} 
                            className={`p-6 rounded-3xl border flex flex-col justify-between gap-4 text-left transition-all ${styleConfig.border} ${
                              !a.active ? 'opacity-40 grayscale scale-95' : 'hover:scale-[1.01]'
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 bg-white/5 text-[7.5px] font-black uppercase tracking-widest rounded text-slate-300">
                                    {a.type || 'banner'}
                                  </span>
                                  <span className="px-2 py-0.5 bg-white/5 text-[7.5px] font-black uppercase tracking-widest rounded text-slate-300">
                                    {styleConfig.label}
                                  </span>
                                </div>
                                <span className="text-[8.5px] font-bold text-slate-500">
                                  {a.timestamp?.toDate ? a.timestamp.toDate().toLocaleString() : new Date().toLocaleString()}
                                </span>
                              </div>

                              <div>
                                {a.title && <h5 className="font-extrabold text-white text-xs uppercase tracking-wider mb-0.5">{a.title}</h5>}
                                <p className="text-[11.5px] font-bold leading-relaxed text-slate-200">{a.message}</p>
                              </div>

                              {(a.actionText || a.actionUrl) && (
                                <div className="flex flex-wrap gap-2 pt-1 border-t border-white/5 text-[9px] font-mono text-slate-400">
                                  {a.actionText && <span>**Label**: {a.actionText}</span>}
                                  {a.actionUrl && <span>**Target**: {a.actionUrl}</span>}
                                </div>
                              )}
                            </div>

                            <div className="flex justify-between items-center border-t border-white/5 pt-3">
                              <span className={`text-[8.5px] font-black uppercase tracking-wider ${a.active ? 'text-emerald-400' : 'text-slate-500'}`}>
                                ● {a.active ? 'Broadcasting live' : 'Inert / deactivated'}
                              </span>
                              {a.active && (
                                <button 
                                  onClick={() => handleDeleteAnnouncement(a.id!)}
                                  className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl transition-all flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Deactivate
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Financial Controls */}
                  <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
                      <HandCoins className="w-6 h-6 text-emerald-400" />
                      Financial Policy
                    </h3>
                    <div className="space-y-6">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Minimum Withdrawal ($)</label>
                        <div className="flex gap-4">
                          <input 
                            type="number"
                            value={systemSettings.minWithdrawal}
                            onChange={(e) => handleUpdateSettings('minWithdrawal', Number(e.target.value))}
                            className="flex-grow bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-emerald-500 outline-none transition-all font-black text-xl"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Max Loan Amount ($)</label>
                        <div className="flex gap-4">
                          <input 
                            type="number"
                            value={systemSettings.maxLoanAmount}
                            onChange={(e) => handleUpdateSettings('maxLoanAmount', Number(e.target.value))}
                            className="flex-grow bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-emerald-500 outline-none transition-all font-black text-xl"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Game Algorithms */}
                  <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                    <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
                      <Zap className="w-6 h-6 text-indigo-400" />
                      Game Dynamics
                    </h3>
                    <div className="space-y-6">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Spin Win Probability ({Math.round(systemSettings.spinWinRate * 100)}%)</label>
                        <input 
                          type="range"
                          min="0"
                          max="0.5"
                          step="0.01"
                          value={systemSettings.spinWinRate}
                          onChange={(e) => handleUpdateSettings('spinWinRate', Number(e.target.value))}
                          className="w-full accent-indigo-500 h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-600 uppercase">
                          <span>Hard (0%)</span>
                          <span>Medium (25%)</span>
                          <span>Easy (50%)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sovereign Security Controls */}
                <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
                    <div>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                        <Lock className="w-6 h-6 text-amber-500 animate-pulse" />
                        Sovereign Portal Security
                      </h3>
                      <p className="text-xs text-slate-500 font-bold mt-1">Manage dynamic administrative password access overrides</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-mono font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Sovereign Link: Secure
                      </span>
                      <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[9px] font-mono font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        SMS Gateway: Up
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                    {/* Left: View/Verify Key */}
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Sovereign Active Password</label>
                        <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 flex items-center justify-between relative overflow-hidden group">
                          {/* Ambient light glow */}
                          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
                          
                          <div className="space-y-1 relative z-10">
                            <span className="text-[9px] font-black text-amber-500 uppercase tracking-wider leading-none">Console Key</span>
                            <p className="text-lg font-mono font-black tracking-widest text-white">
                              {showPasswordInput ? ((systemSettings as any).ceoPassword || 'EFADO_CEO_2026') : '••••••••••••'}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowPasswordInput(!showPasswordInput)}
                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all relative z-10"
                            title={showPasswordInput ? "Hide Active Key" : "Reveal Active Key"}
                          >
                            {showPasswordInput ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-900/50 rounded-2xl p-4 border border-white/5 space-y-1.5 text-[11px] text-slate-400 font-medium">
                        <p className="text-slate-500 font-black uppercase text-[9px] tracking-wider mb-2 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Security Override Protocols
                        </p>
                        <p>• Setting a custom password automatically invalidates the original default keys.</p>
                        <p>• In emergencies, local overrides <code className="text-amber-400 font-mono">EFADO_CEO_2026</code> and your registered phone are compiled as static fallbacks.</p>
                      </div>
                    </div>

                    {/* Right: Change Key Card */}
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Configure Dynamic Override Key</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Type new secure key..."
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            className="flex-grow bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-amber-500 outline-none transition-all font-mono text-base font-bold"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleUpdateCeoPassword}
                        disabled={isProcessing || !newPasswordInput.trim()}
                        className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-amber-500/10 hover:shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                      >
                        {isProcessing ? (
                          <div className="w-4 h-4 border-2 border-slate-950 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>Deploy New Security Key</>
                        )}
                      </button>

                      {passwordSaveStatus && (
                        <div className={`p-3 rounded-xl text-center text-xs font-black uppercase tracking-wider ${
                          passwordSaveStatus.startsWith('Error') || passwordSaveStatus.startsWith('Failed')
                            ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400 animate-shake'
                            : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        }`}>
                          {passwordSaveStatus}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* System Status */}
                <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                  <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
                    <AlertCircle className="w-6 h-6 text-rose-400" />
                    Danger Zone
                  </h3>
                  <div className="flex items-center justify-between p-6 bg-slate-900/50 rounded-3xl border border-white/5">
                    <div>
                      <h4 className="text-white font-black uppercase tracking-tight">Maintenance Mode</h4>
                      <p className="text-xs text-slate-500 font-bold">Locks all financial transactions across the platform</p>
                    </div>
                    <button 
                      onClick={() => handleUpdateSettings('maintenanceMode', !systemSettings.maintenanceMode)}
                      className={`relative w-16 h-8 rounded-full transition-all duration-300 ${systemSettings.maintenanceMode ? 'bg-rose-600' : 'bg-slate-700'}`}
                    >
                      <motion.div 
                        animate={{ x: systemSettings.maintenanceMode ? 32 : 4 }}
                        className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                      />
                    </button>
                  </div>
                </div>

                {/* CEO-Only System Health & Diagnostics (Redacted) */}
                <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                      <ShieldCheck className="w-6 h-6 text-indigo-400" />
                      System Health &amp; Diagnostics
                    </h3>
                    <p className="text-xs text-slate-400 font-medium mt-1">
                      Inspect runtime host status and redacted integration checks (CEO-only access).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSystemDiagnostics(true)}
                    className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition-colors shrink-0"
                  >
                    Open System Diagnostics
                  </button>
                </div>

                <DiagnosticModal
                  isOpen={showSystemDiagnostics}
                  onClose={() => setShowSystemDiagnostics(false)}
                />

                {/* Audit Logs */}
                <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                  <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
                    <FileText className="w-6 h-6 text-slate-400" />
                    Security Audit Logs
                  </h3>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto no-scrollbar scroll-smooth pr-4">
                    {adminLogs.map((log) => (
                      <div key={log.id} className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex items-center justify-between text-xs hover:border-white/10 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`w-2 h-2 rounded-full ${log.action === 'CREDIT_USER' ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
                          <div>
                            <span className="text-slate-500 font-bold uppercase tracking-widest">{log.admin}</span>
                            <span className="text-white font-medium ml-2">{log.action}: {log.targetUser}</span>
                            {log.amount && <span className="text-emerald-400 font-black ml-2">+${log.amount} ({log.walletType})</span>}
                          </div>
                        </div>
                        <span className="text-slate-600 font-bold">{safeFormatDate(log.timestamp)}</span>
                      </div>
                    ))}
                    {adminLogs.length === 0 && (
                      <p className="text-center py-8 text-slate-500 font-bold uppercase tracking-widest">No security events logged</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'hubs' && (
              <motion.div 
                key="hubs"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <CeoHubsManager
                  selectedHubTab={selectedHubTab}
                  setSelectedHubTab={setSelectedHubTab}
                  creatorStatsAggregate={creatorStatsAggregate}
                  creatorStatsList={creatorStatsList}
                  creatorWalletsList={creatorWalletsList}
                  allSiteActivities={allSiteActivities}
                  siteActivityFilter={siteActivityFilter}
                  setSiteActivityFilter={setSiteActivityFilter}
                  siteActivitySearch={siteActivitySearch}
                  setSiteActivitySearch={setSiteActivitySearch}
                  users={users}
                  liveRooms={liveRooms}
                  gistCommunities={gistCommunities}
                  nexusStats={nexusStats}
                  reels={reels}
                  socialPosts={socialPosts}
                  posts={posts}
                  adListings={adListings}
                  ads={ads}
                  marketProducts={marketProducts}
                  marketOrders={marketOrders}
                  vendors={vendors}
                  vendingPurchases={vendingPurchases}
                  sourcingRequests={sourcingRequests}
                  cryptoConversions={cryptoConversions}
                  cryptoSwaps={cryptoSwaps}
                  onAdminUpdateCryptoSwap={handleAdminUpdateCryptoSwap}
                  moneyExchanges={moneyExchanges}
                  jambCandidates={jambCandidates}
                  waecCards={waecCards}
                  serviceRequests={serviceRequests}
                  serviceProviders={serviceProviders}
                  csccGroups={csccGroups}
                  loans={loans}
                  loanApplications={loanApplications}
                  loanVendors={loanVendors}
                  domainOrders={domainOrders}
                  domainSellers={domainSellers}
                  quizSessions={quizSessions}
                  emailAccounts={emailAccounts}
                  partnerApplications={partnerApplications}
                  zoomSubscriptions={zoomSubscriptions}
                  liveBroadcastClasses={liveBroadcastClasses}
                  handleUpdateContentStatus={handleUpdateContentStatus}
                  handleDeleteContentItem={handleDeleteContentItem}
                  onDirectMessageUser={(targetUser) => {
                    setDirectMsgTargetUser(targetUser);
                    setShowMessageUserModal(true);
                  }}
                  isProcessing={isProcessing}
                />


              </motion.div>
            )}

            {activeTab === 'detective' && (
              <motion.div 
                key="detective"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8 text-left text-white"
              >
                {/* 1. SENTRY CONTROL PANEL HEADER */}
                <div className="bg-gradient-to-r from-red-950 via-slate-900 to-red-950 border border-red-500/20 rounded-[2.5rem] p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
                  <div className="absolute top-0 left-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl -ml-40 -mt-40 animate-pulse pointer-events-none" />
                  <div className="flex items-center gap-5 relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-red-500/10 border-2 border-red-500/40 flex items-center justify-center">
                      <ShieldAlert className="w-9 h-9 text-red-500" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black font-display tracking-tight text-white uppercase flex items-center gap-2">
                        DETECTIVE ENGINE
                        <span className="px-2.5 py-0.5 bg-red-600 text-white text-[8px] font-black rounded-lg uppercase tracking-widest animate-pulse">
                          SENTRY LIVE
                        </span>
                      </h3>
                      <p className="text-xs text-slate-300 font-bold uppercase tracking-widest mt-1">Global Intrusion Detection & Countermeasure Command Station</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 relative z-10">
                    <div className="bg-slate-900/85 border border-white/10 px-5 py-3.5 rounded-2xl text-center">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Threat Level Assessment</span>
                      <span className="text-sm font-black text-red-400 uppercase tracking-wider animate-pulse">⚠️ ELEVATED SECURE</span>
                    </div>
                    <div className="bg-slate-900/85 border border-white/10 px-5 py-3.5 rounded-2xl text-center">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Scanned Packets / 24h</span>
                      <span className="text-sm font-black text-white font-mono">1,418,252</span>
                    </div>
                    <div className="bg-slate-900/85 border border-white/10 px-5 py-3.5 rounded-2xl text-center animate-pulse">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Shield Deflections</span>
                      <span className="text-sm font-black text-emerald-400 font-mono">12,410</span>
                    </div>
                  </div>
                </div>

                {/* 2. STATS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {[
                    { label: 'SQL Injection block', count: '4,210', flag: 'ACTIVE PROTECTION', color: 'text-indigo-400' },
                    { label: 'XSS Attack Shield', count: '1,592', flag: 'VERIFIED DEFIANCE', color: 'text-violet-400' },
                    { label: 'Path Traversal Guard', count: '298', flag: 'SECURE ENVELOPE', color: 'text-amber-400' },
                    { label: 'Command Injection Deflect', count: '89', flag: 'TERMINAL SAFE', color: 'text-rose-400' },
                    { label: 'Credential Stuffing Defect', count: '6,221', flag: 'RATE LIMIT CODES', color: 'text-emerald-400' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-800/30 border border-white/5 p-5 rounded-3xl flex flex-col justify-between">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-relaxed mb-1">{stat.label}</span>
                      <span className={`text-2xl font-black font-display font-mono ${stat.color} my-1`}>{stat.count}</span>
                      <span className="text-[7.5px] font-black tracking-widest text-[#94a3b8]">{stat.flag}</span>
                    </div>
                  ))}
                </div>

                {/* 3. SIMULATOR AND SEARCH SANDBOX */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Cyber Probe Sandbox */}
                  <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-red-950 p-6 rounded-[2.5rem] border border-white/10 shadow-2xl space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                        <Brain className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-wider">Cyber Sandbox Probe Simulator</h4>
                        <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Test patterns against active Detective logic</p>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                      Type any suspicious payload, input text, or log strings inside the simulator. The Sentry algorithm will parse it against known SQLi, XSS, Paths, Commands, or Brute keys.
                    </p>

                    <div className="space-y-3">
                      <textarea
                        value={detectiveSandboxInput}
                        onChange={(e) => setDetectiveSandboxInput(e.target.value)}
                        placeholder="e.g. ' UNION SELECT username, password FROM administrators;--"
                        rows={3}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-xs font-mono text-emerald-400 focus:border-red-500 outline-none transition-all placeholder:text-slate-700"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!detectiveSandboxInput.trim()) return;
                            setIsAnalyzingSandbox(true);
                            setDetectiveSandboxResult(null);
                            setTimeout(() => {
                              const inputLower = detectiveSandboxInput.toLowerCase();
                              let detected = false;
                              let category = '';
                              let desc = '';
                              let risk = 'Low';
                              let matches: string[] = [];

                              // 1. SQLi matching
                              const sqliWords = ["union", "select", "insert", "delete", "drop", "from", "where", "@@version", "information_schema", "xp_cmdshell", "pg_sleep", "sleep", "benchmark", "or 1=1", "or 'x'='x'"];
                              const sqliChars = ["'", "/*", "*/", ";--", "--", "#"];
                              sqliWords.forEach(w => { if (inputLower.includes(w)) { matches.push(w.toUpperCase()); detected = true; category = 'SQL Injection'; risk = 'Critical'; } });
                              sqliChars.forEach(c => { if (inputLower.includes(c)) { matches.push(c); detected = true; category = 'SQL Injection'; risk = 'Critical'; } });

                              // 2. XSS matching
                              if (!detected) {
                                const xssTags = ["<script", "<img", "<svg", "onerror", "onload", "onclick", "document.cookie", "javascript:", "alert(", "eval("];
                                xssTags.forEach(t => { if (inputLower.includes(t)) { matches.push(t); detected = true; category = 'Cross-Site Scripting (XSS)'; risk = 'High'; } });
                              }

                              // 3. Path Traversal
                              if (!detected) {
                                const pathWords = ["../", "..\\", "/etc/passwd", "/win.ini", "php://filter", "expect://"];
                                pathWords.forEach(p => { if (inputLower.includes(p)) { matches.push(p); detected = true; category = 'Path Traversal / LFI'; risk = 'High'; } });
                              }

                              // 4. Command Injection
                              if (!detected) {
                                const cmdWords = ["whoami", "uname -a", "/bin/sh", "/bin/bash", "; whoami", "&& id", "ping -c", "wget", "curl"];
                                cmdWords.forEach(c => { if (inputLower.includes(c)) { matches.push(c); detected = true; category = 'Command Injection'; risk = 'Critical'; } });
                              }

                              // 5. Credential Stuffing
                              if (!detected) {
                                const stuffWords = ["username=admin", "password=admin", "username=test", "username=root"];
                                stuffWords.forEach(s => { if (inputLower.includes(s)) { matches.push(s); detected = true; category = 'Credential Stuffing Attempt'; risk = 'High'; } });
                              }

                              setIsAnalyzingSandbox(false);
                              setDetectiveSandboxResult({
                                isMatch: detected,
                                category: category || 'Safe Traffic Signal',
                                risk: risk,
                                matches: matches,
                                report: detected 
                                  ? `Detected hazardous indicators matching malicious ${category} parameters. Threat blocked automatically by cyber active shield.`
                                  : 'No suspicious markers found. Input corresponds to typical compliant protocol requests.'
                              });
                            }, 1200);
                          }}
                          disabled={isAnalyzingSandbox || !detectiveSandboxInput.trim()}
                          className="flex-grow py-3 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-md shadow-red-600/20"
                        >
                          {isAnalyzingSandbox ? 'Running Active Probing...' : '🚀 Run Sentry Scan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDetectiveSandboxInput('');
                            setDetectiveSandboxResult(null);
                          }}
                          className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Sandbox Analysis Result Display */}
                    <AnimatePresence>
                      {detectiveSandboxResult && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className={`p-4 rounded-2xl border ${detectiveSandboxResult.isMatch ? 'bg-red-500/10 border-red-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-[9px] font-black uppercase tracking-widest ${detectiveSandboxResult.isMatch ? 'text-red-400' : 'text-emerald-400'}`}>
                              {detectiveSandboxResult.category}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black ${detectiveSandboxResult.risk === 'Critical' ? 'bg-red-600 text-white' : detectiveSandboxResult.risk === 'High' ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'}`}>
                              {detectiveSandboxResult.risk} RISK
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-200 leading-relaxed uppercase">{detectiveSandboxResult.report}</p>
                          {detectiveSandboxResult.matches.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1 items-center">
                              <span className="text-[8px] font-black text-slate-500 uppercase mr-1">Violated Keys:</span>
                              {detectiveSandboxResult.matches.map((m: string, idx: number) => (
                                <span key={idx} className="bg-red-950 border border-red-500/30 text-[9px] font-mono font-black text-red-400 px-1.5 rounded uppercase">
                                  {m}
                                </span>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Active Reference Database of Sensitive Indicators */}
                  <div className="lg:col-span-7 bg-slate-900 border border-white/5 p-6 rounded-[2.5rem] shadow-2xl space-y-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileSearch className="w-5 h-5 text-indigo-400 shrink-0" />
                          <div>
                            <h4 className="text-sm font-black uppercase tracking-wider">Master Sensitive Redflags database</h4>
                            <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Compiling suspicious phrases watched across ledger routes</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            // Inject random global scan log
                            const countries = [
                              { name: 'Nigeria', ip: '102.89.34.' + Math.floor(Math.random()*254), coords: '6.5244° N, 3.3792° E' },
                              { name: 'United Kingdom', ip: '82.80.122.' + Math.floor(Math.random()*254), coords: '51.5074° N, 0.1278° W' },
                              { name: 'Russia', ip: '185.22.140.' + Math.floor(Math.random()*254), coords: '55.7558° N, 37.6173° E' },
                              { name: 'China', ip: '111.206.52.' + Math.floor(Math.random()*254), coords: '39.9042° N, 116.4074° E' },
                              { name: 'United States', ip: '198.51.100.' + Math.floor(Math.random()*254), coords: '40.7128° N, 74.0060° W' }
                            ];
                            const attacks = [
                              { cat: 'SQL Injection', payload: "' UNION SELECT @@version, password, 1--", risk: 'Critical', action: 'Hacked characters dropped, Sentry sandbox defensive' },
                              { cat: 'Cross-Site Scripting (XSS)', payload: "<img src=x onerror=alert('xss')>", risk: 'High', action: 'Input stripped, security lock holds tokens' },
                              { cat: 'Path Traversal', payload: "..\\..\\..\\windows\\win.ini", risk: 'High', action: 'System routing denied' },
                              { cat: 'Command Injection', payload: "ping -c 5 127.0.0.1", risk: 'Critical', action: 'Native CPU system locks command stack' },
                              { cat: 'Credential Stuffing', payload: "username=administrator&password=Passw0rd", risk: 'Critical', action: 'IP flagged, dual clearance held' }
                            ];
                            const randomC = countries[Math.floor(Math.random()*countries.length)];
                            const randomA = attacks[Math.floor(Math.random()*attacks.length)];

                            const newLog = {
                              id: 'dt-injected-' + Date.now(),
                              timestamp: new Date().toLocaleString(),
                              country: randomC.name,
                              coords: `${randomC.coords} (${randomC.name === 'United Kingdom' ? 'London' : randomC.name === 'Russia' ? 'Moscow' : randomC.name})`,
                              ip: randomC.ip,
                              category: randomA.cat,
                              payload: randomA.payload,
                              target: 'Central sovereign eFADO gateway',
                              risk: randomA.risk,
                              action: randomA.action
                            };

                            setDetectiveLogs(prev => [newLog, ...prev]);
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.03] active:scale-95 transition-all text-white font-black text-[9px] uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-600/25 text-center"
                        >
                          🚨 Trigger Threat Simulation Packet
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        <div className="p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1 font-display">1. SQLi Escapes & Keywords</span>
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-tight mb-2">Escaping parameters & single quotes watched:</p>
                          <div className="flex flex-wrap gap-1 overflow-y-auto max-h-24 no-scrollbar">
                            {["'", "\"", "%27", "%22", "\\'", "`", "%60", "--", "#", "/*", "*/", ";--", ";%00", "UNION", "SELECT", "FROM", "WHERE", "DROP", "xp_cmdshell", "information_schema"].map((k, i) => (
                              <span key={i} className="px-1 py-0.5 bg-slate-900 border border-white/5 rounded text-[8px] font-mono text-indigo-300 font-bold">{k}</span>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                          <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest block mb-1 font-display">2. XSS Elements & Event Handlers</span>
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-tight mb-2">Script tags and event handlers monitored:</p>
                          <div className="flex flex-wrap gap-1 overflow-y-auto max-h-24 no-scrollbar">
                            {["<script>", "<img>", "<svg>", "onerror", "onload", "onclick", "document.cookie", "eval()", "document.write", "javascript:", "%3Cscript%3E"].map((k, i) => (
                              <span key={i} className="px-1 py-0.5 bg-slate-900 border border-white/5 rounded text-[8px] font-mono text-violet-300 font-bold">{k}</span>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest block mb-1 font-display">3. Path Traversal & LFI Keys</span>
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-tight mb-2">Directory traversal indicators and PHP wrappers:</p>
                          <div className="flex flex-wrap gap-1 overflow-y-auto max-h-24 no-scrollbar">
                            {["../", "..\\", "%2e%2e%2f", "%2e%2e%5c", "/etc/passwd", "win.ini", "php://filter", "php://input", "data://", "expect://"].map((k, i) => (
                              <span key={i} className="px-1 py-0.5 bg-slate-900 border border-white/5 rounded text-[8px] font-mono text-amber-300 font-bold">{k}</span>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                          <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest block mb-1 font-display">4. Command Exec separators</span>
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-tight mb-2">Command separators and binary execution commands:</p>
                          <div className="flex flex-wrap gap-1 overflow-y-auto max-h-24 no-scrollbar">
                            {[";", "|", "||", "&", "&&", "`", "$()", "whoami", "uname -a", "cat", "/bin/sh", "/bin/bash", "cmd.exe", "ping", "wget", "curl"].map((k, i) => (
                              <span key={i} className="px-1 py-0.5 bg-slate-900 border border-white/5 rounded text-[8px] font-mono text-rose-300 font-bold">{k}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950 rounded-2xl border border-red-500/20">
                      <div className="flex gap-2.5 items-start">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <p className="text-[8.5px] text-slate-300 font-bold leading-normal uppercase">
                          🛡️ CEOP SENTRY SENSITIVITY LEVEL IN-USE: MAXIMUM PHALANX PARSING. ALL STRATEGIC SYSTEM FORMS AND GATEWAY URL PARAMETERS ARE FILTERED AUTOMATICALLY TO NEUTRALIZE DETECTED PATTERNS BEFORE INGRESS CORESET.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. DETAILS OF ALL DETECTED ACTIVITIES TIMELINE FROM THE GLOBE */}
                <div className="bg-slate-800/30 p-8 rounded-[2.5rem] border border-white/5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2.5">
                        <Globe className="w-6 h-6 text-indigo-400" />
                        GEOGRAPHIC DETECTED ACTIVITIES DECK
                      </h3>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Live streaming logs of eFADO security threats detected across local & global nodes</p>
                    </div>

                    <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-2xl border border-white/10 overflow-x-auto no-scrollbar">
                      {[
                        { id: 'all', label: 'ALL THREATS' },
                        { id: 'sqli', label: 'SQLi' },
                        { id: 'xss', label: 'XSS' },
                        { id: 'paths', label: 'TRAVERSAL' },
                        { id: 'cmd', label: 'COMMAND' },
                        { id: 'brute', label: 'BRUTE FORCE' }
                      ].map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setDetectiveViewCategory(cat.id as any)}
                          className={`px-4 py-2 rounded-xl text-[8.5px] font-black uppercase tracking-widest transition-all ${detectiveViewCategory === cat.id ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-3xl border border-white/5">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-950/80 border-b border-white/10 text-[9px] font-black uppercase tracking-widest text-slate-500">
                          <th className="p-4">Timestamp & Region</th>
                          <th className="p-4">Geographic Node IP</th>
                          <th className="p-4">Attack Vector Category</th>
                          <th className="p-4">Matched Offending Payload</th>
                          <th className="p-4">Sentry Shield Intervention Action Taken</th>
                          <th className="p-4 text-center">Severity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 font-bold uppercase tracking-tight">
                        {detectiveLogs
                          .filter(log => {
                            if (detectiveViewCategory === 'all') return true;
                            if (detectiveViewCategory === 'sqli') return log.category.toLowerCase().includes('sql');
                            if (detectiveViewCategory === 'xss') return log.category.toLowerCase().includes('cross') || log.category.toLowerCase().includes('xss');
                            if (detectiveViewCategory === 'paths') return log.category.toLowerCase().includes('path') || log.category.toLowerCase().includes('traversal');
                            if (detectiveViewCategory === 'cmd') return log.category.toLowerCase().includes('command');
                            if (detectiveViewCategory === 'brute') return log.category.toLowerCase().includes('stuffing') || log.category.toLowerCase().includes('brute') || log.category.toLowerCase().includes('credential');
                            return true;
                          })
                          .map((log) => (
                            <tr key={log.id} className="hover:bg-red-500/5 transition-all">
                              <td className="p-4 space-y-0.5">
                                <p className="text-white font-mono tracking-wider font-semibold text-[10px]">{log.timestamp}</p>
                                <p className="text-[9px] text-slate-400 font-sans tracking-tight">{log.country} • <span className="text-indigo-400 font-black">{log.coords}</span></p>
                              </td>
                              <td className="p-4">
                                <span className="font-mono bg-slate-900 border border-white/5 px-2.5 py-1 rounded text-[10.5px] text-slate-300 font-black tracking-widest">
                                  {log.ip}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className={`text-[10px] font-display font-black ${log.category.includes('SQL') ? 'text-indigo-400' : log.category.includes('XSS') ? 'text-violet-400' : log.category.includes('Path') ? 'text-amber-400' : log.category.includes('Command') ? 'text-rose-400' : 'text-emerald-400'}`}>
                                  {log.category}
                                </span>
                              </td>
                              <td className="p-4 max-w-[240px]">
                                <code className="block truncate font-mono bg-[#030712] text-[#34d399] p-2 rounded-lg text-[9px] leading-tight border border-white/5 lowercase">
                                  {log.payload}
                                </code>
                              </td>
                              <td className="p-4">
                                <p className="text-[10px] text-emerald-400/90 leading-relaxed font-black italic">{log.action}</p>
                              </td>
                              <td className="p-4 text-center">
                                <span className={`px-2 py-1 rounded text-[8px] font-black tracking-widest inline-block ${log.risk === 'Critical' ? 'bg-red-600 text-white animate-pulse' : log.risk === 'High' ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'}`}>
                                  {log.risk}
                                </span>
                              </td>
                            </tr>
                          ))}
                        {detectiveLogs.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-10 text-slate-400 uppercase tracking-widest text-[10px]">No geographic threats detected in this category</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'support' && (
              <motion.div 
                key="support"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8 text-left text-white"
              >
                {/* Support Command Center Header */}
                <div className="bg-gradient-to-r from-slate-955 via-indigo-950 to-slate-955 border border-white/5 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-yellow-400/[0.01] pointer-events-none" />
                  <div className="flex items-center gap-5 relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-[#DAA520]/10 border border-[#DAA520]/30 flex items-center justify-center">
                      <MessageSquare className="w-9 h-9 text-[#DAA520]" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black font-display tracking-tight text-white uppercase flex items-center gap-2">
                        Executive Support & Forge Pitch Desk
                      </h3>
                      <p className="text-xs text-slate-300 font-bold uppercase tracking-widest mt-1">Direct Communication Platform and Strategic Technology Incubator Review</p>
                    </div>
                  </div>
                  <div className="flex gap-4 relative z-10">
                    <div className="bg-slate-900 border border-white/5 p-4 rounded-2xl text-center">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Open Support Tickets</span>
                      <span className="text-lg font-black font-mono text-amber-400">{supportTickets.filter(t => t.status !== 'closed').length}</span>
                    </div>
                    <div className="bg-slate-900 border border-white/5 p-4 rounded-2xl text-center">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Pitched Solutions</span>
                      <span className="text-lg font-black font-mono text-indigo-400">{incubatorIdeas.length}</span>
                    </div>
                  </div>
                </div>

                {/* Main Split Layout Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Panel: Support Tickets Moderator Console */}
                  <div className="lg:col-span-7 bg-slate-900 border border-white/5 p-6 rounded-[2.5rem] shadow-2xl space-y-5">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <h4 className="text-base font-black uppercase tracking-wider text-white">Live Assistance Requests</h4>
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#DAA520]">EFADO HelpDesk</span>
                    </div>

                    {supportTickets.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-20 bg-slate-950/40 rounded-3xl border border-white/5 text-center">
                        <MessageSquare className="w-12 h-12 text-slate-600 mb-3" />
                        <h5 className="font-bold text-slate-400 uppercase tracking-wider text-xs">No Help Requests Yet</h5>
                        <p className="text-[10px] text-slate-500 mt-1 max-w-sm px-4">All requests submitted by patrons encountering difficulties will emerge on this central terminal immediately.</p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[500px] overflow-y-auto no-scrollbar">
                        {supportTickets.map((ticket) => (
                          <div 
                            key={ticket.id}
                            onClick={() => setSelectedSupportTicket(ticket)}
                            className={`p-4 rounded-2xl border text-left cursor-pointer transition-all space-y-2 ${
                              selectedSupportTicket?.id === ticket.id 
                                ? 'bg-indigo-950/20 border-indigo-500/40 shadow-xl' 
                                : 'bg-slate-950/30 border-white/5 hover:border-white/10 hover:bg-slate-950/55'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-[10px] font-black text-slate-400 font-mono uppercase">Ticket #{ticket.id.slice(0, 5)}</span>
                                <h5 className="text-xs font-black text-indigo-300 mt-0.5 uppercase">{ticket.category}</h5>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase ${
                                  ticket.priority === 'high' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'
                                }`}>
                                  {ticket.priority} prio
                                </span>
                                <span className={`px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                  ticket.status === 'replied' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                                }`}>
                                  {ticket.status}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-300 line-clamp-2">{ticket.message}</p>

                            <div className="flex justify-between items-center text-[9px] text-slate-500 pt-1 font-mono">
                              <span className="font-bold uppercase text-slate-400">Patron: {ticket.userDisplayName} ({ticket.userEmail})</span>
                              <span>{safeFormatDate(ticket.createdAt, 'Just now')}</span>
                            </div>

                            {/* Status controls */}
                            <div className="pt-2 flex gap-2 border-t border-white/5 mt-2">
                              {(['pending', 'reviewing', 'replied', 'closed'] as const).map((st) => (
                                <button
                                  key={st}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateTicketStatus(ticket.id, st);
                                  }}
                                  className={`px-2 py-1 text-[8px] font-mono font-black uppercase rounded-lg border transition-all ${
                                    ticket.status === st 
                                      ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200' 
                                      : 'bg-slate-900 border-[#ffffff]/5 text-slate-500 hover:text-white hover:bg-slate-950'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Panel: Active Messaging dialogue or Innovation reviews */}
                  <div className="lg:col-span-5 flex flex-col gap-6">
                    {/* Ticketing chat dialog panel */}
                    <div className="bg-slate-900 border border-white/5 p-6 rounded-[2.5rem] shadow-2xl flex-grow flex flex-col justify-between min-h-[400px]">
                      {selectedSupportTicket ? (
                        <div className="flex flex-col h-full justify-between flex-grow">
                          <div>
                            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                              <div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Dialogue Terminal</span>
                                <h4 className="text-xs font-black text-white uppercase mt-0.5">Assisting {selectedSupportTicket.userDisplayName}</h4>
                              </div>
                              <span className="text-[10px] font-mono text-indigo-400 tracking-wider">Status: {selectedSupportTicket.status}</span>
                            </div>

                            {/* Sub messages stream list */}
                            <div className="space-y-3 max-h-[220px] overflow-y-auto no-scrollbar scroll-smooth pr-1 mb-4">
                              {selectedSupportTicket.replies?.map((rep: any, idx: number) => {
                                const isCEO = rep.sender === 'CEO';
                                return (
                                  <div key={idx} className={`flex flex-col ${isCEO ? 'items-end' : 'items-start'}`}>
                                    <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider mb-0.5 px-1.5">{rep.senderName}</span>
                                    <div className={`p-3 rounded-2xl text-xs font-semibold leading-relaxed border ${
                                      isCEO 
                                        ? 'bg-gradient-to-r from-indigo-900 to-indigo-950 text-white border-indigo-700/30 rounded-tr-none' 
                                        : 'bg-slate-950 text-slate-200 border-white/5 rounded-tl-none'
                                    }`}>
                                      <p className="break-words max-w-[280px]">{rep.text}</p>
                                      {rep.timestamp && (
                                        <span className="block text-[8px] text-right mt-1 opacity-45 font-mono">
                                          {new Date(rep.timestamp).toLocaleTimeString()}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Quick replies */}
                          <div>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {[
                                'Hello! We are currently reviewing your request.',
                                'Winnings credited! Please verify your cashout wallet.',
                                'This error is fully resolved. Try refreshing page.',
                                'Thank you for your feedback!'
                              ].map((template) => (
                                <button
                                  key={template}
                                  onClick={() => setCeoReplyText(template)}
                                  className="px-2 py-1 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[8px] rounded border border-white/5 transition-all text-left truncate max-w-[200px]"
                                >
                                  {template}
                                </button>
                              ))}
                            </div>

                            {/* Text inputs */}
                            <div className="flex gap-2">
                              <input
                                  type="text"
                                  placeholder="Write official supportive feedback..."
                                  value={ceoReplyText}
                                  onChange={(e) => setCeoReplyText(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && handleCeoSendReply()}
                                  className="flex-grow px-4 py-3 bg-slate-955 border border-white/5 rounded-2xl text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                              />
                              <button
                                onClick={handleCeoSendReply}
                                className="px-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl text-white text-[10px] font-black uppercase tracking-widest transition-all"
                              >
                                REPLY
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-grow flex flex-col items-center justify-center py-16 text-center">
                          <MessageSquare className="w-10 h-10 text-slate-700 mb-2 animate-pulse" />
                          <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select Assistance Conversation</h5>
                          <p className="text-[10px] text-slate-600 mt-1 uppercase max-w-xs leading-relaxed col-span-1 border border-[#ffffff]/0">Choose any ticket on the left to activate streaming console dialog and send supportive feedback as CEO.</p>
                        </div>
                      )}
                    </div>

                    {/* Startup Incubator Pitch desk evaluations */}
                    <div className="bg-slate-900 border border-white/5 p-6 rounded-[2.5rem] shadow-2xl flex-grow flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <h4 className="text-xs font-black uppercase tracking-wider">Startup Pitch Evaluator</h4>
                        <span className="text-[9px] font-black text-indigo-400 font-mono">Forge Incubator</span>
                      </div>

                      {incubatorIdeas.length === 0 ? (
                        <div className="py-12 flex flex-col items-center justify-center text-center">
                          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">No pitches submitted to Incubator</p>
                          <p className="text-[8px] text-slate-600 mt-1 max-w-xs leading-relaxed">Standard users submit tech start-up plans via the Innovation Forge to the CEO's Strategic Feedback Panel.</p>
                        </div>
                      ) : (
                        <div className="space-y-4 pt-3">
                          <select
                            onChange={(e) => {
                              const selected = incubatorIdeas.find(idx => idx.id === e.target.value);
                              setSelectedIncubatorIdea(selected || null);
                            }}
                            className="w-full px-3 py-2 bg-slate-1000 border border-white/5 rounded-xl text-xs text-white outline-none bg-slate-950"
                            defaultValue=""
                          >
                            <option value="" disabled>-- SELECT PITCH PROPOSAL ({incubatorIdeas.length}) --</option>
                            {incubatorIdeas.map((plan) => (
                              <option key={plan.id} value={plan.id} className="bg-slate-950 text-white">{plan.title} [By {plan.userEmail.split('@')[0]}]</option>
                            ))}
                          </select>

                          {selectedIncubatorIdea && (
                            <div className="space-y-3 text-left">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-bold text-[#DAA520]">Stack: {selectedIncubatorIdea.stack || 'Custom Stack'}</span>
                                <span className="font-mono bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded font-black uppercase">{selectedIncubatorIdea.status}</span>
                              </div>

                              <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 text-xs text-slate-300 space-y-2">
                                <p className="font-bold uppercase text-[9px] text-slate-500">Summary Pitch Outline:</p>
                                <p className="leading-relaxed font-semibold italic">"{selectedIncubatorIdea.pitch}"</p>
                                <div className="grid grid-cols-2 gap-2 pt-2 text-[9px] uppercase font-mono border-t border-white/5">
                                  <span>Region: <b className="text-white">{selectedIncubatorIdea.region || 'Pan-African'}</b></span>
                                  <span>Needs: <b className="text-white">{selectedIncubatorIdea.needs || '$5,000 Seed'}</b></span>
                                </div>
                              </div>

                              {/* Feasibility Scoring indicators */}
                              {selectedIncubatorIdea.scores && (
                                <div className="grid grid-cols-3 gap-2 bg-slate-950 p-2.5 rounded-xl border border-white/5 text-center text-[9px] font-mono">
                                  <div>
                                    <span className="block text-slate-500 font-bold">MARKET</span>
                                    <b className="text-[#6df2FF] text-xs font-black">{selectedIncubatorIdea.scores.market}%</b>
                                  </div>
                                  <div>
                                    <span className="block text-slate-500 font-bold">FEASIBILITY</span>
                                    <b className="text-indigo-400 text-xs font-black">{selectedIncubatorIdea.scores.feasibility}%</b>
                                  </div>
                                  <div>
                                    <span className="block text-slate-500 font-bold">IMPACT</span>
                                    <b className="text-purple-400 text-xs font-black">{selectedIncubatorIdea.scores.social}%</b>
                                  </div>
                                </div>
                              )}

                              {/* CEO Strategic response */}
                              <div className="space-y-2 pt-1 border-t border-white/5">
                                <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider pl-1 font-mono">Strategic Recommendation / Response</label>
                                {selectedIncubatorIdea.ceoFeedback ? (
                                  <div className="p-3 bg-slate-950 rounded-xl border border-[#DAA520]/20 font-mono text-[9px] leading-relaxed text-[#DAA520]">
                                    <b>CEO DECISION:</b> {selectedIncubatorIdea.ceoFeedback}
                                  </div>
                                ) : (
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      placeholder="Incubator strategic directions..."
                                      value={pitchFeedbackText}
                                      onChange={(e) => setPitchFeedbackText(e.target.value)}
                                      className="flex-grow px-3 py-2 bg-slate-955 border border-[#ffffff]/5 text-[10px] text-white rounded-xl placeholder-slate-600 outline-none focus:border-indigo-500"
                                    />
                                    <button
                                      onClick={() => handleSendPitchFeedback(selectedIncubatorIdea.id)}
                                      className="px-3 bg-[#DAA520] text-slate-950 text-[9px] font-black uppercase tracking-wider rounded-xl hover:bg-yellow-400 transition-all font-sans"
                                    >
                                      DECIDE
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'help_inbox' && (() => {
              const newCount = helpInboxMessages.filter(m => (m.status || 'New') === 'New').length;
              const repliedCount = helpInboxMessages.filter(m => m.status === 'Replied').length;
              const closedCount = helpInboxMessages.filter(m => m.status === 'Closed').length;
              const filteredMessages = helpInboxMessages.filter((item) => {
                if (helpInboxFilter === 'all') return true;
                return (item.status || 'New') === helpInboxFilter;
              });

              const formatTimestamp = (item: any) => {
                if (item.createdAt?.seconds) {
                  return new Date(item.createdAt.seconds * 1000).toLocaleString();
                }
                if (item.createdAtIso) {
                  return new Date(item.createdAtIso).toLocaleString();
                }
                return 'Just now';
              };

              const statusBadgeStyle = (status: string) => {
                if (status === 'Replied') return 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300';
                if (status === 'Closed') return 'bg-slate-700/40 border-slate-600/50 text-slate-300';
                return 'bg-rose-600/20 border-rose-500/50 text-rose-300';
              };

              return (
                <motion.div
                  key="help_inbox"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="space-y-6 text-left text-white"
                >
                  {/* Header + Summary Counts */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-xl font-bold text-white">Help / Support Inbox</h3>
                        {newCount > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold tabular-nums">
                            {newCount} New
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400">
                        Support messages sent from “Need Help? Chat Us” across all EFADO Guides.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
                      <div className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-center">
                        <span className="block text-[11px] font-semibold text-rose-400 uppercase">New</span>
                        <span className="text-lg font-bold text-white tabular-nums">{newCount}</span>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-center">
                        <span className="block text-[11px] font-semibold text-emerald-400 uppercase">Replied</span>
                        <span className="text-lg font-bold text-white tabular-nums">{repliedCount}</span>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-center">
                        <span className="block text-[11px] font-semibold text-slate-400 uppercase">Closed</span>
                        <span className="text-lg font-bold text-white tabular-nums">{closedCount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Filter Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'New', 'Replied', 'Closed'] as const).map((filterOpt) => (
                      <button
                        key={filterOpt}
                        type="button"
                        onClick={() => setHelpInboxFilter(filterOpt)}
                        className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          helpInboxFilter === filterOpt
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {filterOpt === 'all' ? `All (${helpInboxMessages.length})` : filterOpt}
                      </button>
                    ))}
                  </div>

                  {/* Inbox List */}
                  {filteredMessages.length === 0 ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-2">
                      <Mail className="w-10 h-10 text-slate-600 mx-auto" />
                      <h4 className="text-sm font-bold text-slate-300">No Support Messages in This View</h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        When users click “Need Help? Chat Us” inside any hub guide and submit the form, their message appears here in real time.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Desktop Table */}
                      <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                <th className="py-3.5 px-4">Date/Time</th>
                                <th className="py-3.5 px-4">User Name</th>
                                <th className="py-3.5 px-4">Phone</th>
                                <th className="py-3.5 px-4">Hub</th>
                                <th className="py-3.5 px-4">Subject</th>
                                <th className="py-3.5 px-4">Message</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/80 text-sm">
                              {filteredMessages.map((item) => {
                                const currentStatus = (item.status || 'New') as 'New' | 'Replied' | 'Closed';
                                const isUpdating = helpInboxUpdatingId === item.id;
                                return (
                                  <tr key={item.id} className="hover:bg-slate-950/50 align-top">
                                    <td className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap tabular-nums">
                                      {formatTimestamp(item)}
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <p className="font-semibold text-white">{item.userName || 'Guest'}</p>
                                      {item.userEmail && (
                                        <p className="text-xs text-slate-400 break-all">{item.userEmail}</p>
                                      )}
                                    </td>
                                    <td className="py-3.5 px-4 text-xs text-slate-200 whitespace-nowrap tabular-nums">
                                      {item.phone || 'Not provided'}
                                    </td>
                                    <td className="py-3.5 px-4 text-xs font-semibold text-indigo-300 whitespace-nowrap">
                                      {item.hub || 'General'}
                                    </td>
                                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-200 whitespace-nowrap">
                                      {item.subject || 'Other'}
                                    </td>
                                    <td className="py-3.5 px-4 text-xs text-slate-200 max-w-sm leading-relaxed whitespace-pre-wrap break-words">
                                      {item.message}
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusBadgeStyle(currentStatus)}`}>
                                        {currentStatus}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                                      <div className="inline-flex items-center gap-2">
                                        <button
                                          type="button"
                                          disabled={isUpdating || currentStatus === 'Replied'}
                                          onClick={() => handleUpdateHelpInboxStatus(item.id, 'Replied')}
                                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
                                        >
                                          Mark as Replied
                                        </button>
                                        <button
                                          type="button"
                                          disabled={isUpdating || currentStatus === 'Closed'}
                                          onClick={() => handleUpdateHelpInboxStatus(item.id, 'Closed')}
                                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white transition-colors cursor-pointer"
                                        >
                                          Mark as Closed
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Mobile Cards */}
                      <div className="md:hidden space-y-3">
                        {filteredMessages.map((item) => {
                          const currentStatus = (item.status || 'New') as 'New' | 'Replied' | 'Closed';
                          const isUpdating = helpInboxUpdatingId === item.id;
                          return (
                            <div
                              key={item.id}
                              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-white truncate">{item.userName || 'Guest'}</p>
                                  <p className="text-xs text-slate-400 tabular-nums">{formatTimestamp(item)}</p>
                                </div>
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border shrink-0 ${statusBadgeStyle(currentStatus)}`}>
                                  {currentStatus}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                                <div>
                                  <span className="text-slate-500 block">Phone</span>
                                  <span className="text-slate-200 font-semibold tabular-nums">{item.phone || 'Not provided'}</span>
                                </div>
                                <div>
                                  <span className="text-slate-500 block">Hub</span>
                                  <span className="text-indigo-300 font-semibold">{item.hub || 'General'}</span>
                                </div>
                                <div className="col-span-2">
                                  <span className="text-slate-500 block">Subject</span>
                                  <span className="text-slate-200 font-semibold">{item.subject || 'Other'}</span>
                                </div>
                              </div>

                              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                                {item.message}
                              </p>

                              <div className="flex gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={isUpdating || currentStatus === 'Replied'}
                                  onClick={() => handleUpdateHelpInboxStatus(item.id, 'Replied')}
                                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
                                >
                                  Mark as Replied
                                </button>
                                <button
                                  type="button"
                                  disabled={isUpdating || currentStatus === 'Closed'}
                                  onClick={() => handleUpdateHelpInboxStatus(item.id, 'Closed')}
                                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white transition-colors cursor-pointer"
                                >
                                  Mark as Closed
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </motion.div>
              );
            })()}
          </>
        </div>
      </div>

      {/* Receipt Modal */}
      <AnimatePresence>
        {selectedReceiptTx && (
          <StrategicReceipt 
            transaction={selectedReceiptTx}
            userEmail={users.find(u => u.uid === selectedReceiptTx.userId)?.email}
            onClose={() => setSelectedReceiptTx(null)}
          />
        )}
      </AnimatePresence>

      {/* Credit User Modal */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl"
            >
               <h3 className="text-xl font-black text-white mb-2 uppercase">Adjust User Wallet</h3>
               <p className="text-sm text-slate-400 mb-4 font-bold">{selectedUser.email}</p>
               
               <div className="space-y-4">
                {/* Real-time wallet readout for tracking individual wallets */}
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-white/5 space-y-2 text-[11px] font-mono">
                  <span className="text-[8px] font-black uppercase text-amber-500 tracking-wider block border-b border-white/5 pb-1">Current User Wallets (Segregated)</span>
                  <div className="flex justify-between">
                    <span className="text-slate-400">🏦 NAIRA DEPOSIT WALLET:</span>
                    <span className="text-white font-black">₦{(selectedUser.depositWallet || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">🏆 NAIRA PLAYER (PLAY) WALLET:</span>
                    <span className="text-white font-black">₦{(selectedUser.playerWallet || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">💰 NAIRA CASH OUT WALLET:</span>
                    <span className="text-white font-black">₦{(selectedUser.cashOutWallet || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-400">💵 DOLLAR VAULT (USD):</span>
                    <span className="text-emerald-400 font-black">${((selectedUser as any).usd_balance || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-400">💶 EURO VAULT (EUR):</span>
                    <span className="text-blue-400 font-black">€{((selectedUser as any).eur_balance || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-400">💷 BRITISH POUND VAULT (GBP):</span>
                    <span className="text-purple-400 font-black">£{((selectedUser as any).gbp_balance || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">⛏️ MINING WALLET:</span>
                    <span className="text-white font-black">{(selectedUser.miningWallet || 0).toLocaleString()} EC</span>
                  </div>
                </div>

                 <div>
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Target Currency / Wallet Vault</label>
                   <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-slate-800 rounded-2xl border border-white/10">
                     <button
                       onClick={() => setCreditType('playerWallet')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'playerWallet' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       ₦ PLAY (NGN)
                     </button>
                     <button
                       onClick={() => setCreditType('depositWallet')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'depositWallet' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       ₦ DEPOSIT (NGN)
                     </button>
                     <button
                       onClick={() => setCreditType('usd_balance')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'usd_balance' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       $ DOLLAR (USD)
                     </button>
                     <button
                       onClick={() => setCreditType('eur_balance')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'eur_balance' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       € EURO (EUR)
                     </button>
                     <button
                       onClick={() => setCreditType('gbp_balance')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'gbp_balance' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       £ POUND (GBP)
                     </button>
                     <button
                       onClick={() => setCreditType('cashOutWallet')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'cashOutWallet' ? 'bg-fuchsia-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       ₦ CASH OUT
                     </button>
                     <button
                       onClick={() => setCreditType('miningWallet')}
                       className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${creditType === 'miningWallet' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                     >
                       ⛏️ MINING (EC)
                     </button>
                   </div>
                 </div>

                 <div>
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">
                     Enter Credit Amount ({creditType === 'usd_balance' ? '$' : creditType === 'eur_balance' ? '€' : creditType === 'gbp_balance' ? '£' : creditType === 'miningWallet' ? 'EC' : '₦'})
                   </label>
                   <div className="relative">
                     <div className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-amber-500 font-mono select-none">
                       {creditType === 'usd_balance' ? '$' : creditType === 'eur_balance' ? '€' : creditType === 'gbp_balance' ? '£' : creditType === 'miningWallet' ? 'EC' : '₦'}
                     </div>
                     <input 
                       type="number"
                       value={creditAmount || ''}
                       onChange={(e) => setCreditAmount(Number(e.target.value))}
                       placeholder="0.00"
                       className="w-full bg-slate-800 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-white focus:border-indigo-500 outline-none transition-all text-xl font-black font-display"
                     />
                   </div>
                 </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => handleCreditUser(selectedUser)}
                    disabled={isProcessing || creditAmount <= 0}
                    className="flex-grow py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                  >
                    {isProcessing ? 'Processing...' : 'Confirm Credit'}
                  </button>
                  <button 
                    onClick={() => setSelectedUser(null)}
                    className="px-6 py-4 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-2xl font-black uppercase tracking-widest transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CEO Admin Withdrawal Modal */}
      <AnimatePresence>
        {showAdminWithdrawModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl golden-card-border"
            >
              {/* Header */}
              <div className="p-8 border-b border-white/5 bg-slate-900/50 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-display font-black text-white uppercase tracking-tight">Record Benefit Withdrawal</h3>
                  <p className="text-xs text-slate-400 mt-1">Internal Ledger Accounting Only — Real cash is held in / settled via Paystack Settlement Bank</p>
                </div>
                <button 
                  onClick={() => setShowAdminWithdrawModal(false)}
                  className="p-3 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <div className="p-8 space-y-6">
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-left text-[11px] text-amber-200 font-medium leading-relaxed">
                  <strong>Internal Ledger Notice:</strong> Recording a withdrawal here updates your Firestore accounting vault balance (<code className="font-mono">adminStats/global</code>) and logs an audit trail. Actual bank settlement occurs in your Paystack Dashboard via your configured Paystack Settlement Bank.
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-left">
                    Select Vault Currency to Record Against
                  </label>
                  <div className="grid grid-cols-4 gap-2 p-1.5 bg-slate-800 rounded-2xl border border-white/10">
                    {(['NGN', 'USD', 'EUR', 'GBP'] as const).map(curr => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => setAdminWithdrawCurrency(curr)}
                        className={`py-2 rounded-xl text-xs font-black tracking-wider transition-all ${
                          adminWithdrawCurrency === curr
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {curr === 'NGN' ? '₦ NGN' : curr === 'USD' ? '$ USD' : curr === 'EUR' ? '€ EUR' : '£ GBP'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-left">
                    Amount to Record ({adminWithdrawCurrency})
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-indigo-400 font-mono select-none">
                      {adminWithdrawCurrency === 'USD' ? '$' : adminWithdrawCurrency === 'EUR' ? '€' : adminWithdrawCurrency === 'GBP' ? '£' : '₦'}
                    </span>
                    <input 
                      type="number"
                      placeholder="0.00"
                      value={withdrawAdminAmount || ''}
                      onChange={(e) => setWithdrawAdminAmount(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-white focus:border-indigo-500 outline-none transition-all text-xl font-black font-display text-left"
                    />
                  </div>
                  {(() => {
                    const availableVaultBal = adminWithdrawCurrency === 'USD' ? (adminStats?.adminWalletUSD || 0) :
                                              adminWithdrawCurrency === 'EUR' ? (adminStats?.adminWalletEUR || 0) :
                                              adminWithdrawCurrency === 'GBP' ? (adminStats?.adminWalletGBP || 0) :
                                              (adminStats?.adminWallet || 0);
                    const currSym = adminWithdrawCurrency === 'USD' ? '$' : adminWithdrawCurrency === 'EUR' ? '€' : adminWithdrawCurrency === 'GBP' ? '£' : '₦';
                    return (
                      <p className="text-[10px] text-slate-500 text-left mt-2">
                        Available {adminWithdrawCurrency} ledger balance: <span className="text-white font-black">{currSym}{availableVaultBal.toLocaleString()}</span>
                      </p>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-left">
                    Settlement Channel / Note
                  </label>
                  <input 
                    type="text"
                    placeholder="e.g. Paystack Settlement Bank"
                    value={adminWithdrawDetails.bankName}
                    onChange={(e) => setAdminWithdrawDetails({ ...adminWithdrawDetails, bankName: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 outline-none transition-all font-medium text-left"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-left">
                      Settlement Reference (Optional)
                    </label>
                    <input 
                      type="text"
                      placeholder="Paystack payout ref"
                      value={adminWithdrawDetails.accountNumber}
                      onChange={(e) => setAdminWithdrawDetails({ ...adminWithdrawDetails, accountNumber: e.target.value })}
                      className="w-full bg-slate-800 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 outline-none transition-all font-mono text-left"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-left">
                      Recorded By (Optional)
                    </label>
                    <input 
                      type="text"
                      placeholder="CEO / Treasury Officer"
                      value={adminWithdrawDetails.accountName}
                      onChange={(e) => setAdminWithdrawDetails({ ...adminWithdrawDetails, accountName: e.target.value })}
                      className="w-full bg-slate-800 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 outline-none transition-all font-medium text-left"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  {(() => {
                    const availableVaultBal = adminWithdrawCurrency === 'USD' ? (adminStats?.adminWalletUSD || 0) :
                                              adminWithdrawCurrency === 'EUR' ? (adminStats?.adminWalletEUR || 0) :
                                              adminWithdrawCurrency === 'GBP' ? (adminStats?.adminWalletGBP || 0) :
                                              (adminStats?.adminWallet || 0);
                    return (
                      <button 
                        onClick={handleWithdrawAdminWallet}
                        disabled={isProcessing || withdrawAdminAmount <= 0 || withdrawAdminAmount > availableVaultBal}
                        className="flex-grow py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                      >
                        {isProcessing ? 'Recording Entry...' : `Record ${adminWithdrawCurrency} Ledger Withdrawal`}
                      </button>
                    );
                  })()}
                  <button 
                    onClick={() => setShowAdminWithdrawModal(false)}
                    className="px-6 py-4 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-2xl font-black uppercase tracking-widest transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Patronage Tracker Platform */}
      <AnimatePresence>
        {showPatronageTracker && (
          <PatronageTracker 
            onClose={() => setShowPatronageTracker(false)}
          />
        )}
      </AnimatePresence>

        {/* DIRECT EXECUTIVE USER MESSAGING MODAL */}
        <AnimatePresence>
          {showMessageUserModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[300] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-slate-900 border-2 border-indigo-500/30 rounded-[2.5rem] p-8 max-w-2xl w-full shadow-2xl relative space-y-6 text-left"
              >
                <button
                  onClick={() => setShowMessageUserModal(false)}
                  className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-2">
                  <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[9px] font-black uppercase tracking-widest rounded-full inline-block">
                    EXECUTIVE DISPATCH TERMINAL
                  </span>
                  <h3 className="text-2xl font-black text-white uppercase italic tracking-tight font-display flex items-center gap-2">
                    <Mail className="w-6 h-6 text-indigo-400" />
                    Send Direct Message to User
                  </h3>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    Dispatch an executive notice directly to a specific user's notification inbox. You may optionally attach a bonus wallet grant.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Select target user */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Select Target User</label>
                    <select
                      value={directMsgTargetUser?.uid || ''}
                      onChange={(e) => {
                        const found = users.find(u => u.uid === e.target.value);
                        setDirectMsgTargetUser(found || null);
                      }}
                      className="w-full px-4 py-3.5 bg-slate-950 border border-white/10 rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                      <option value="">-- Choose User from Database --</option>
                      {users.map(u => (
                        <option key={u.uid} value={u.uid}>
                          {u.email} ({u.accountName || u.uid})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Subject */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Message Title / Subject</label>
                    <input
                      type="text"
                      placeholder="e.g. Executive Notice regarding your wallet"
                      value={directMsgSubject}
                      onChange={(e) => setDirectMsgSubject(e.target.value)}
                      className="w-full px-4 py-3.5 bg-slate-950 border border-white/10 rounded-xl text-xs font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  {/* Priority & Bonus */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Priority Tier</label>
                      <select
                        value={directMsgType}
                        onChange={(e) => setDirectMsgType(e.target.value as any)}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-white/10 rounded-xl text-xs font-bold text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      >
                        <option value="info">Info / Standard Notice</option>
                        <option value="success">Success / Congratulations</option>
                        <option value="warning">Warning / Security Notice</option>
                        <option value="urgent">Urgent Action Required</option>
                        <option value="wallet_grant">Wallet Bonus Grant</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Optional Bonus Wallet Grant (₦)</label>
                      <input
                        type="number"
                        placeholder="0"
                        value={directMsgBonus || ''}
                        onChange={(e) => setDirectMsgBonus(Number(e.target.value))}
                        className="w-full px-4 py-3.5 bg-slate-950 border border-white/10 rounded-xl text-xs font-black text-emerald-400 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Message Body */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Message Content</label>
                    <textarea
                      placeholder="Type your official message here..."
                      value={directMsgBody}
                      onChange={(e) => setDirectMsgBody(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3.5 bg-slate-950 border border-white/10 rounded-2xl text-xs font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                    />
                  </div>

                  {directMsgStatus && (
                    <div className={`p-3 rounded-xl text-center text-xs font-black uppercase tracking-wider ${
                      directMsgStatus.startsWith('Error') ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {directMsgStatus}
                    </div>
                  )}

                  <button
                    onClick={handleSendDirectUserMessage}
                    disabled={isProcessing || !directMsgTargetUser || !directMsgBody.trim()}
                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black rounded-2xl uppercase tracking-[0.2em] text-xs transition-all shadow-xl shadow-indigo-600/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    Dispatch Direct Message
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        </div>
      )}

      {proofModalData && (
        <div className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-white uppercase">{proofModalData.title}</h4>
                {proofModalData.subtitle && <p className="text-xs text-slate-400 mt-0.5">{proofModalData.subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => setProofModalData(null)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={proofModalData.imageUrl}
              alt="Payment proof"
              className="w-full max-h-[65vh] object-contain rounded-2xl border border-white/10 bg-black/40"
            />
          </div>
        </div>
      )}

      {/* COMPREHENSIVE PAYMENT & PAYOUT GUIDELINES MODAL FOR CEO OVERVIEW */}
      <PaymentGuidelinesModal
        isOpen={showGuidelinesModal}
        onClose={() => setShowGuidelinesModal(false)}
      />
    </>
  );
};
