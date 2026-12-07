import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Zap,
  Coins,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldCheck,
  Copy,
  Info,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  Phone,
  Wifi,
  RefreshCw,
  Download,
  Lock,
  ArrowLeft,
  Check,
  Wallet,
  Upload,
  FileText,
  Bell,
  HelpCircle,
  QrCode
} from 'lucide-react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import {
  db,
  auth,
  collection,
  addDoc,
  serverTimestamp,
  doc,
  onSnapshot,
  query,
  where,
  limit,
  runTransaction,
  handleFirestoreError,
  FirestoreOperationType
} from '../firebase';
import { UserProfile } from '../types';
import { HubGuideNote } from './HubGuideNote';
import { getBackendUrl } from '../config/backend';
import { openSupportHelpForm } from '../utils/helpSupport';

interface EfadoDigitalServicesHubProps {
  user: UserProfile;
  initialSection?: 'crypto' | 'money' | 'vending';
  onOpenWallet?: (tab: 'overview' | 'profile' | 'deposit' | 'withdraw' | 'history' | 'settings') => void;
}

interface CurrencyItem {
  code: string;
  name: string;
  symbol: string;
}

const SUPPORTED_CURRENCIES: CurrencyItem[] = [
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'GHS', name: 'Ghana Cedis', symbol: 'GH₵' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
];

const OTC_PAYOUT_FIATS: CurrencyItem[] = [
  { code: 'NGN', name: 'Nigerian Naira (NGN)', symbol: '₦' },
  { code: 'GHS', name: 'Ghana Cedis (GHS)', symbol: 'GH₵' },
  { code: 'USD', name: 'US Dollar (USD)', symbol: '$' },
  { code: 'GBP', name: 'British Pound (GBP)', symbol: '£' },
  { code: 'KES', name: 'Kenyan Shilling (KES)', symbol: 'KSh' }
];

interface OtcAssetOption {
  id: string;
  symbol: string;
  name: string;
  chain: string;
  minAmount: number;
  maxAmount: number;
  depositAddress: string;
  usdPrice: number;
}

const FALLBACK_ASSET_META: Omit<OtcAssetOption, 'usdPrice'>[] = [
  {
    id: 'USDT-TRC20',
    symbol: 'USDT',
    name: 'USDT-TRON / TRC20',
    chain: 'TRON / TRC20',
    minAmount: 5,
    maxAmount: 100000,
    depositAddress: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE'
  },
  {
    id: 'USDT-ERC20',
    symbol: 'USDT',
    name: 'USDT-ERC20',
    chain: 'Ethereum / ERC20',
    minAmount: 10,
    maxAmount: 100000,
    depositAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e'
  },
  {
    id: 'BTC',
    symbol: 'BTC',
    name: 'Bitcoin (BTC)',
    chain: 'Bitcoin Network',
    minAmount: 0.0002,
    maxAmount: 10,
    depositAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'
  },
  {
    id: 'ETH',
    symbol: 'ETH',
    name: 'Ethereum (ETH)',
    chain: 'Ethereum Network',
    minAmount: 0.005,
    maxAmount: 100,
    depositAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e'
  }
];

interface LinkedProfileWallet {
  byAssetMasked: Record<string, string>;
  bankName: string;
  accountName: string;
  accountNumberMasked: string;
  bankSummary: string;
  mobileMoneyProvider: string;
  mobileMoneyMasked: string;
  hasCryptoDetails: boolean;
  hasBankDetails: boolean;
  hasMobileMoney: boolean;
  hasAnyDetails: boolean;
}

interface CryptoSwapRecord {
  id: string;
  swapId: string;
  userId: string;
  userEmail?: string;
  type?: 'CRYPTO_SWAP' | 'FIAT_EXCHANGE';
  sendAsset: string;
  sendSymbol?: string;
  sendAmount: number;
  sendNetwork: string;
  receiveFiat: string;
  receiveAmount: number;
  grossAmount?: number;
  rate: number;
  fee: number;
  feePercent?: number;
  totalPayout: number;
  status:
    | 'QUOTE_REQUESTED'
    | 'AWAITING_CRYPTO'
    | 'CRYPTO_RECEIVED'
    | 'ESCROW_HELD'
    | 'PAYOUT_SENT'
    | 'COMPLETED'
    | 'FAILED'
    | 'REFUNDED';
  escrowStatus?: string;
  walletAddressUsed: string;
  payoutBankUsed: string;
  depositAddress?: string;
  providerRef?: string;
  request_id?: string;
  rateLockedAtIso?: string;
  rateExpiresAtIso?: string;
  rateExpiresAtMs?: number;
  walletCredited?: boolean;
  creditedAmount?: number;
  creditedCurrency?: string;
  txHash?: string;
  proofScreenshot?: string;
  failureReason?: string;
  statusTimeline?: Array<{ status: string; label: string; atIso: string }>;
  createdAtIso?: string;
  createdAt?: any;
}

// Vending types & static configurations (preserved)
interface OperatorPlan {
  id: string;
  name: string;
  priceNGN: number;
  priceUSD: number;
  dataAllowance: string;
  validity: string;
}

interface Operator {
  code: string;
  name: string;
  logo: string;
  countryCode: string;
  currency: string;
  minAirtimeNGN: number;
  maxAirtimeNGN: number;
  plans: OperatorPlan[];
}

interface Country {
  code: string;
  name: string;
  flag: string;
  phonePrefix: string;
  currency: string;
  operators: Operator[];
}

const GLOBAL_VENDING_COUNTRIES: Country[] = [
  {
    code: 'NG',
    name: 'Nigeria',
    flag: '🇳🇬',
    phonePrefix: '+234',
    currency: 'NGN',
    operators: [
      {
        code: 'mtn_ng',
        name: 'MTN Nigeria',
        logo: 'https://seeklogo.com/images/M/mtn-logo-406A171958-seeklogo.com.png',
        countryCode: 'NG',
        currency: 'NGN',
        minAirtimeNGN: 100,
        maxAirtimeNGN: 50000,
        plans: [
          { id: 'mtn_ng_1', name: '1.5GB Daily Max', priceNGN: 500, priceUSD: 0.35, dataAllowance: '1.5 GB', validity: '24 Hours' },
          { id: 'mtn_ng_2', name: '3GB 2-Day Surge', priceNGN: 1000, priceUSD: 0.70, dataAllowance: '3 GB', validity: '2 Days' },
          { id: 'mtn_ng_3', name: '10GB Monthly Super', priceNGN: 3500, priceUSD: 2.30, dataAllowance: '10 GB', validity: '30 Days' },
          { id: 'mtn_ng_4', name: '45GB Monthly Heavy-User', priceNGN: 11000, priceUSD: 7.30, dataAllowance: '45 GB', validity: '30 Days' }
        ]
      },
      {
        code: 'airtel_ng',
        name: 'Airtel Nigeria',
        logo: 'https://seeklogo.com/images/A/airtel-logo-55BBB99FA0-seeklogo.com.png',
        countryCode: 'NG',
        currency: 'NGN',
        minAirtimeNGN: 100,
        maxAirtimeNGN: 50000,
        plans: [
          { id: 'airtel_ng_1', name: '2GB Daily Connect', priceNGN: 600, priceUSD: 0.40, dataAllowance: '2 GB', validity: '24 Hours' },
          { id: 'airtel_ng_2', name: '6GB Weekly Social', priceNGN: 1600, priceUSD: 1.05, dataAllowance: '6 GB', validity: '7 Days' },
          { id: 'airtel_ng_3', name: '15GB Monthly Executive', priceNGN: 5000, priceUSD: 3.30, dataAllowance: '15 GB', validity: '30 Days' }
        ]
      },
      {
        code: 'glo_ng',
        name: 'Globacom (Glo)',
        logo: 'https://seeklogo.com/images/G/glo-unlimited-logo-F2BAA8AB90-seeklogo.com.png',
        countryCode: 'NG',
        currency: 'NGN',
        minAirtimeNGN: 100,
        maxAirtimeNGN: 30000,
        plans: [
          { id: 'glo_ng_1', name: '1.25GB Daily Plus', priceNGN: 400, priceUSD: 0.28, dataAllowance: '1.25 GB', validity: '24 Hours' },
          { id: 'glo_ng_2', name: '7GB Weekly Grand', priceNGN: 1500, priceUSD: 1.00, dataAllowance: '7 GB', validity: '7 Days' },
          { id: 'glo_ng_3', name: '12GB Monthly Bumper', priceNGN: 3000, priceUSD: 2.00, dataAllowance: '12 GB', validity: '30 Days' }
        ]
      }
    ]
  },
  {
    code: 'GH',
    name: 'Ghana',
    flag: '🇬🇭',
    phonePrefix: '+233',
    currency: 'GHS',
    operators: [
      {
        code: 'mtn_gh',
        name: 'MTN Ghana',
        logo: 'https://seeklogo.com/images/M/mtn-logo-406A171958-seeklogo.com.png',
        countryCode: 'GH',
        currency: 'GHS',
        minAirtimeNGN: 200,
        maxAirtimeNGN: 20000,
        plans: [
          { id: 'mtn_gh_1', name: '1GB Daily Bundle', priceNGN: 800, priceUSD: 0.53, dataAllowance: '1 GB', validity: '1 Day' },
          { id: 'mtn_gh_2', name: '5GB Weekly Giga', priceNGN: 2500, priceUSD: 1.65, dataAllowance: '5 GB', validity: '7 Days' }
        ]
      }
    ]
  },
  {
    code: 'KE',
    name: 'Kenya',
    flag: '🇰🇪',
    phonePrefix: '+254',
    currency: 'KES',
    operators: [
      {
        code: 'safaricom_ke',
        name: 'Safaricom',
        logo: 'https://seeklogo.com/images/S/safaricom-logo-4D0512BF57-seeklogo.com.png',
        countryCode: 'KE',
        currency: 'KES',
        minAirtimeNGN: 300,
        maxAirtimeNGN: 40000,
        plans: [
          { id: 'saf_ke_1', name: '1GB Daily Safaricom Pass', priceNGN: 900, priceUSD: 0.60, dataAllowance: '1 GB', validity: '24 Hours' },
          { id: 'saf_ke_2', name: '8GB Weekly Max Extra', priceNGN: 2800, priceUSD: 1.85, dataAllowance: '8 GB', validity: '7 Days' }
        ]
      }
    ]
  }
];

function maskFirst3Last4(val: string | undefined | null): string {
  const clean = String(val || '').trim();
  if (!clean) return '';
  if (clean.length <= 7) return `${clean.slice(0, 2)}...${clean.slice(-2)}`;
  return `${clean.slice(0, 3)}...${clean.slice(-4)}`;
}

function maskBankLast4Ui(val: string | undefined | null): string {
  const digits = String(val || '').replace(/\s+/g, '').trim();
  if (!digits) return '';
  if (digits.length <= 4) return `•••• ${digits}`;
  return `•••• ${digits.slice(-4)}`;
}

function getFiatSymbol(code: string): string {
  return SUPPORTED_CURRENCIES.find((c) => c.code === code)?.symbol || `${code} `;
}

function createRequestId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function formatCountdown(secondsLeft: number): string {
  const s = Math.max(0, Math.floor(secondsLeft));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const EfadoDigitalServicesHub: React.FC<EfadoDigitalServicesHubProps> = ({
  user,
  initialSection,
  onOpenWallet
}) => {
  const [activeTab, setActiveTab] = useState<'crypto' | 'money' | 'vending'>(initialSection || 'crypto');
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; title: string; text: string } | null>(null);

  // Live Market Rates (from backend /api/crypto/rates — never static fake prices)
  const [liveAssets, setLiveAssets] = useState<OtcAssetOption[]>([]);
  const [liveFxRates, setLiveFxRates] = useState<Record<string, number>>({});
  const [rateMeta, setRateMeta] = useState<{ cryptoSource: string; fxSource: string; updatedAt: string }>({
    cryptoSource: '',
    fxSource: '',
    updatedAt: ''
  });
  const [ratesLoading, setRatesLoading] = useState<boolean>(true);
  const [ratesError, setRatesError] = useState<string | null>(null);

  // Linked Profile Wallet Details (synced LIVE with users/{uid} + /api/crypto/profile-linked)
  const [linkedProfile, setLinkedProfile] = useState<LinkedProfileWallet | null>(null);
  const [profileLoading, setProfileLoading] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Crypto OTC Form States
  const [otcSellAsset, setOtcSellAsset] = useState<string>('USDT-TRC20');
  const [otcSellAmount, setOtcSellAmount] = useState<string>('100');
  const [otcGetCurrency, setOtcGetCurrency] = useState<string>('NGN');
  const [quoteLoading, setQuoteLoading] = useState<boolean>(false);
  const quoteRequestIdRef = useRef<string>(createRequestId('QT'));

  // Active Swap + Countdown + Deposit Proof States
  const [activeSwap, setActiveSwap] = useState<CryptoSwapRecord | null>(null);
  const [nowTickMs, setNowTickMs] = useState<number>(Date.now());
  const [depositQrUrl, setDepositQrUrl] = useState<string>('');
  const [txHashInput, setTxHashInput] = useState<string>('');
  const [confirmedNetwork, setConfirmedNetwork] = useState<string>('');
  const [proofScreenshotDataUrl, setProofScreenshotDataUrl] = useState<string>('');
  const [proofFileName, setProofFileName] = useState<string>('');
  const [proofSubmitting, setProofSubmitting] = useState<boolean>(false);

  // History List (Last 10 from Firestore crypto_swaps)
  const [swapHistory, setSwapHistory] = useState<CryptoSwapRecord[]>([]);
  const prevSwapStatusMapRef = useRef<Record<string, string>>({});

  // Money Exchange States
  const [convSourceCurrency, setConvSourceCurrency] = useState<string>('USD');
  const [convTargetCurrency, setConvTargetCurrency] = useState<string>('NGN');
  const [convAmount, setConvAmount] = useState<string>('100');
  const [convPayoutBank, setConvPayoutBank] = useState<string>('');
  const [convPayoutAccount, setConvPayoutAccount] = useState<string>('');
  const [convPayoutName, setConvPayoutName] = useState<string>('');
  const [convPayoutType, setConvPayoutType] = useState<'bank' | 'mobile'>('bank');
  const [convStatus, setConvStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [convResult, setConvResult] = useState<any>(null);
  const fxRequestIdRef = useRef<string>(createRequestId('FX'));

  // Vending Flow States (Tab 3 — preserved functionality)
  const [vendingCountry, setVendingCountry] = useState<string>('NG');
  const [vendingType, setVendingType] = useState<'airtime' | 'data'>('airtime');
  const [vendingOperator, setVendingOperator] = useState<string>('mtn_ng');
  const [vendingPhone, setVendingPhone] = useState<string>('');
  const [vendingCustomAirtimeAmount, setVendingCustomAirtimeAmount] = useState<number>(500);
  const [vendingSelectedDataPlanId, setVendingSelectedDataPlanId] = useState<string>('mtn_ng_1');
  const [vendingPayMethod, setVendingPayMethod] = useState<'win_wallet' | 'deposit_wallet'>('win_wallet');
  const [vendingStatus, setVendingStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [vendingStatusMessage, setVendingStatusMessage] = useState<string>('');
  const [vendingLogs, setVendingLogs] = useState<string[]>([
    '[INIT] Digital Services Hub initialized with custom secure wallets.',
    '[INFO] Choose operator to trigger real-time airtime & data dispatch.'
  ]);

  const showBanner = (type: 'success' | 'error' | 'info', title: string, text: string) => {
    setNotice({ type, title, text });
  };

  const handleBackToHome = () => {
    const backBtn = document.querySelector('[data-back-btn="true"]');
    if (backBtn instanceof HTMLButtonElement) {
      backBtn.click();
      return;
    }
    try {
      window.history.pushState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      window.location.href = '/';
    }
  };

  // Sync initialSection prop changes
  useEffect(() => {
    if (initialSection) setActiveTab(initialSection);
  }, [initialSection]);

  // 1-second timer for 10-minute locked quote countdown
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTickMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Fetch live crypto & FX market rates from backend
  const fetchLiveMarketRates = async () => {
    setRatesLoading(true);
    setRatesError(null);
    try {
      const res = await fetch(getBackendUrl('/api/crypto/rates'));
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Unable to load live crypto & FX rates.');
      }
      setLiveAssets(Array.isArray(data.assets) ? data.assets : []);
      setLiveFxRates(data.fxRates || {});
      setRateMeta({
        cryptoSource: String(data.cryptoSource || 'Live Spot'),
        fxSource: String(data.fxSource || 'Live FX'),
        updatedAt: String(data.updatedAt || new Date().toISOString())
      });
    } catch (err: any) {
      setRatesError(err?.message || 'Market rate feed temporarily unreachable.');
    } finally {
      setRatesLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveMarketRates();
    const interval = window.setInterval(fetchLiveMarketRates, 60000);
    return () => window.clearInterval(interval);
  }, []);

  // Derive Profile Wallet details locally if API fails or before auth settles, while preferring /api/crypto/profile-linked
  const buildFallbackLinkedProfile = (userData: any): LinkedProfileWallet => {
    const usdtTrc20Raw = String(userData?.usdtAddress || '').trim();
    const usdtErc20Raw = String(userData?.usdtErc20Address || userData?.ethAddress || '').trim();
    const btcRaw = String(userData?.btcAddress || userData?.externalWallet || '').trim();
    const ethRaw = String(userData?.ethAddress || '').trim();
    const bankName = String(userData?.bankName || '').trim();
    const accRaw = String(userData?.accountNumber || '').trim();
    const accName = String(userData?.accountName || userData?.fullName || userData?.displayName || '').trim();
    const momoProv = String(userData?.mobileMoneyProvider || '').trim();
    const momoNum = String(userData?.mobileMoneyNumber || '').trim();

    const byAssetMasked: Record<string, string> = {
      'USDT-TRC20': maskFirst3Last4(usdtTrc20Raw),
      USDT: maskFirst3Last4(usdtTrc20Raw),
      'USDT-ERC20': maskFirst3Last4(usdtErc20Raw || usdtTrc20Raw),
      BTC: maskFirst3Last4(btcRaw),
      ETH: maskFirst3Last4(ethRaw || usdtErc20Raw)
    };
    const hasCryptoDetails = Boolean(
      usdtTrc20Raw || usdtErc20Raw || btcRaw || ethRaw || userData?.usdtEncrypted || userData?.btcEncrypted
    );
    const hasBankDetails = Boolean(bankName && (accRaw || userData?.accountNumberEncrypted));
    const hasMobileMoney = Boolean(momoProv && (momoNum || userData?.mobileMoneyEncrypted));
    const bankSummary = hasBankDetails
      ? `${bankName} ${maskBankLast4Ui(accRaw || '••••')}${accName ? ` - ${accName}` : ''}`
      : hasMobileMoney
      ? `${momoProv} ${maskBankLast4Ui(momoNum || '••••')}`
      : '';

    return {
      byAssetMasked,
      bankName,
      accountName: accName,
      accountNumberMasked: accRaw ? maskBankLast4Ui(accRaw) : '',
      bankSummary,
      mobileMoneyProvider: momoProv,
      mobileMoneyMasked: momoNum ? maskBankLast4Ui(momoNum) : '',
      hasCryptoDetails,
      hasBankDetails,
      hasMobileMoney,
      hasAnyDetails: hasCryptoDetails || hasBankDetails || hasMobileMoney
    };
  };

  const fetchLinkedProfileFromApi = async (fallbackData?: any) => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      setLinkedProfile(buildFallbackLinkedProfile(fallbackData || user));
      setProfileLoading(false);
      return;
    }
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/crypto/profile-linked'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok && json?.success && json?.profile) {
        setLinkedProfile(json.profile);
      } else {
        setLinkedProfile(buildFallbackLinkedProfile(fallbackData || user));
      }
    } catch {
      setLinkedProfile(buildFallbackLinkedProfile(fallbackData || user));
    } finally {
      setProfileLoading(false);
    }
  };

  // LIVE sync with Profile Wallet Firestore doc: users/{user.uid}
  useEffect(() => {
    if (!user?.uid || user.uid === 'guest-preview') {
      setLinkedProfile(buildFallbackLinkedProfile(user));
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    const userDocRef = doc(db, 'users', user.uid);
    const unsub = onSnapshot(
      userDocRef,
      (snap) => {
        const data = snap.exists() ? snap.data() : user;
        fetchLinkedProfileFromApi(data);
      },
      (error) => {
        try {
          handleFirestoreError(error, FirestoreOperationType.GET, `users/${user.uid}`);
        } catch {
          setLinkedProfile(buildFallbackLinkedProfile(user));
          setProfileLoading(false);
        }
      }
    );
    return () => unsub();
  }, [user?.uid]);

  // LIVE sync with Firestore collection crypto_swaps (where userId == user.uid, sorted in JS to avoid composite index error)
  useEffect(() => {
    if (!user?.uid || user.uid === 'guest-preview') {
      setSwapHistory([]);
      return;
    }
    const qSwaps = query(
      collection(db, 'crypto_swaps'),
      where('userId', '==', user.uid),
      limit(25)
    );

    const unsub = onSnapshot(
      qSwaps,
      (snap) => {
        const rows: CryptoSwapRecord[] = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as any) }))
          .sort((a, b) => {
            const ta = Date.parse(a.createdAtIso || '') || (a.createdAt?.toMillis ? a.createdAt.toMillis() : 0);
            const tb = Date.parse(b.createdAtIso || '') || (b.createdAt?.toMillis ? b.createdAt.toMillis() : 0);
            return tb - ta;
          });

        // Notify user in-app if an active swap transitions status
        rows.forEach((row) => {
          const prevStatus = prevSwapStatusMapRef.current[row.id];
          if (prevStatus && prevStatus !== row.status) {
            if (row.status === 'ESCROW_HELD' || row.status === 'CRYPTO_RECEIVED') {
              showBanner(
                'info',
                'Crypto Received in Escrow',
                `Swap ${row.swapId}: Your ${row.sendAmount} ${row.sendAsset} is held in EFADO Escrow while payout is prepared.`
              );
            } else if (row.status === 'COMPLETED' || row.status === 'PAYOUT_SENT') {
              showBanner(
                'success',
                'Credited to Profile Wallet!',
                `Swap ${row.swapId}: ${getFiatSymbol(row.receiveFiat)}${Number(row.totalPayout || row.receiveAmount).toLocaleString()} credited to your Profile Wallet.`
              );
            } else if (row.status === 'FAILED' || row.status === 'REFUNDED') {
              showBanner(
                'error',
                `Swap ${row.status}`,
                row.failureReason || `Swap ${row.swapId} updated to ${row.status}.`
              );
            }
          }
          prevSwapStatusMapRef.current[row.id] = row.status;
        });

        setSwapHistory(rows.slice(0, 10));

        // Keep activeSwap live-updated if open
        setActiveSwap((curr) => {
          if (!curr) return curr;
          const updated = rows.find((r) => r.id === curr.id || r.swapId === curr.swapId);
          return updated ? updated : curr;
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, FirestoreOperationType.LIST, `crypto_swaps?userId=${user.uid}`);
        } catch (err: any) {
          console.error('Swap history stream error:', err?.message);
        }
      }
    );

    return () => unsub();
  }, [user?.uid]);

  // Generate QR code whenever activeSwap depositAddress changes
  useEffect(() => {
    const addr = activeSwap?.depositAddress;
    if (!addr) {
      setDepositQrUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(addr, {
      width: 220,
      margin: 2,
      color: {
        dark: '#0F4C8C',
        light: '#FFFFFF'
      }
    })
      .then((url) => {
        if (!cancelled) setDepositQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDepositQrUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [activeSwap?.depositAddress]);

  // Asset specs combining live prices + safe metadata
  const assetList: OtcAssetOption[] = useMemo(() => {
    if (liveAssets.length > 0) return liveAssets;
    return FALLBACK_ASSET_META.map((a) => ({ ...a, usdPrice: 0 }));
  }, [liveAssets]);

  const selectedAssetObj = useMemo(() => {
    return assetList.find((a) => a.id === otcSellAsset) || assetList[0];
  }, [assetList, otcSellAsset]);

  // Live conversion calculator
  const parsedSendAmount = Number(otcSellAmount || 0);
  const amountValidationError = useMemo(() => {
    if (!otcSellAmount.trim() || !Number.isFinite(parsedSendAmount) || parsedSendAmount <= 0) {
      return 'Enter a valid positive amount.';
    }
    if (selectedAssetObj && parsedSendAmount < selectedAssetObj.minAmount) {
      return `Minimum swap amount for ${selectedAssetObj.name} is ${selectedAssetObj.minAmount} ${selectedAssetObj.symbol}.`;
    }
    if (selectedAssetObj && parsedSendAmount > selectedAssetObj.maxAmount) {
      return `Maximum single OTC swap for ${selectedAssetObj.name} is ${selectedAssetObj.maxAmount.toLocaleString()} ${selectedAssetObj.symbol}.`;
    }
    return '';
  }, [otcSellAmount, parsedSendAmount, selectedAssetObj]);

  const liveCalculation = useMemo(() => {
    const usdPrice = Number(selectedAssetObj?.usdPrice || 0);
    const fxRate = Number(liveFxRates[otcGetCurrency] || 0);
    if (usdPrice <= 0 || fxRate <= 0 || !Number.isFinite(parsedSendAmount) || parsedSendAmount <= 0) {
      return { ready: false, unitRate: 0, gross: 0, fee: 0, totalPayout: 0 };
    }
    const unitRate = usdPrice * fxRate;
    const gross = parsedSendAmount * unitRate;
    const fee = gross * 0.015;
    const totalPayout = gross - fee;
    return {
      ready: true,
      unitRate,
      gross,
      fee,
      totalPayout
    };
  }, [selectedAssetObj, liveFxRates, otcGetCurrency, parsedSendAmount]);

  // Regenerate idempotency request_id whenever user alters quote inputs
  useEffect(() => {
    quoteRequestIdRef.current = createRequestId('QT');
  }, [otcSellAsset, otcSellAmount, otcGetCurrency]);

  // Copy linked profile crypto address (fetched cleanly via API so unmasked string isn't in DOM)
  const handleCopyLinkedCrypto = async () => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      showBanner('error', 'Sign-In Required', 'Please sign in to copy your linked Profile Wallet address.');
      return;
    }
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/crypto/profile-linked/copy'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ asset: otcSellAsset })
      });
      const json = await res.json();
      if (!res.ok || !json?.address) {
        throw new Error(json?.message || 'No saved address for this asset.');
      }
      await navigator.clipboard.writeText(json.address);
      setCopiedKey('linked-crypto');
      setTimeout(() => setCopiedKey(null), 2000);
      showBanner('success', 'Copied', `Your linked ${otcSellAsset} Profile Wallet address was copied.`);
    } catch (err: any) {
      showBanner('error', 'Copy Failed', err?.message || 'Could not copy linked address.');
    }
  };

  const handleCopyText = async (key: string, val: string, label: string) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      showBanner('success', 'Copied', `${label} copied to clipboard.`);
    } catch {
      showBanner('error', 'Clipboard Blocked', 'Copy manually from the address box.');
    }
  };

  // REQUEST LIVE CONVERSION QUOTE -> 10-min rate lock + saves to crypto_swaps
  const handleRequestLiveQuote = async () => {
    if (quoteLoading) return;
    if (amountValidationError) {
      showBanner('error', 'Invalid Amount', amountValidationError);
      return;
    }
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !user?.uid || user.uid === 'guest-preview') {
      showBanner('error', 'Sign-In Required', 'Please sign in with your EFADO account to lock a live OTC quote.');
      return;
    }

    setQuoteLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/crypto/quote'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          sendAsset: otcSellAsset,
          sendAmount: parsedSendAmount,
          receiveFiat: otcGetCurrency,
          request_id: quoteRequestIdRef.current
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.swap) {
        throw new Error(data?.message || 'Could not lock live conversion quote.');
      }
      setActiveSwap(data.swap);
      setConfirmedNetwork(data.swap.sendNetwork || '');
      setTxHashInput('');
      setProofScreenshotDataUrl('');
      setProofFileName('');
      showBanner(
        'success',
        'Live Rate Locked (10 Minutes)',
        `Rate Locked: 1 ${data.swap.sendSymbol || data.swap.sendAsset} = ${getFiatSymbol(data.swap.receiveFiat)}${Number(data.swap.rate).toLocaleString()}. Send crypto before timer expires.`
      );
    } catch (err: any) {
      showBanner('error', 'Quote Error', err?.message || 'Failed to get live quote.');
    } finally {
      setQuoteLoading(false);
    }
  };

  // Handle proof screenshot file upload & light compression
  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showBanner('error', 'Invalid File', 'Please select a PNG or JPG screenshot image.');
      return;
    }
    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.72);
          setProofScreenshotDataUrl(compressed);
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  // Submit TxHash + proof screenshot -> AWAITING_CRYPTO
  const handleSubmitDepositProof = async () => {
    if (!activeSwap || proofSubmitting) return;
    if (activeSwapQuoteExpired) {
      showBanner('error', 'Quote Expired', 'Your 10-minute locked rate expired. Request a new live quote.');
      return;
    }
    if (txHashInput.trim().length < 8) {
      showBanner('error', 'Missing Transaction Hash', 'Please paste your blockchain TxHash / TxID (min 8 chars).');
      return;
    }
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      showBanner('error', 'Session Expired', 'Please sign in again.');
      return;
    }

    setProofSubmitting(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(getBackendUrl(`/api/crypto/swaps/${encodeURIComponent(activeSwap.swapId)}/submit-proof`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          txHash: txHashInput.trim(),
          proofScreenshot: proofScreenshotDataUrl,
          sentNetwork: confirmedNetwork || activeSwap.sendNetwork,
          sentAmount: activeSwap.sendAmount
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Could not submit deposit proof.');
      }
      setActiveSwap(data.swap);
      showBanner(
        'success',
        'Deposit Proof Submitted',
        `Swap ${data.swap.swapId} is now AWAITING_CRYPTO. Escrow verification is underway.`
      );
    } catch (err: any) {
      showBanner('error', 'Submission Failed', err?.message || 'Could not submit proof.');
    } finally {
      setProofSubmitting(false);
    }
  };

  // Generate PDF Receipt using jsPDF
  const handleDownloadReceiptPdf = (swap: CryptoSwapRecord) => {
    try {
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      pdf.setFillColor(15, 76, 140);
      pdf.rect(0, 0, 595, 92, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.text('EFADO DIGITAL SERVICES HUB', 42, 42);
      pdf.setFontSize(11);
      pdf.text('OFFICIAL CRYPTO OTC & EXCHANGE ESCROW RECEIPT', 42, 66);

      pdf.setTextColor(34, 34, 34);
      pdf.setFontSize(12);
      let y = 132;
      const line = (label: string, val: string) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, 42, y);
        pdf.setFont('helvetica', 'normal');
        pdf.text(val, 220, y);
        y += 26;
      };

      line('Swap Reference:', swap.swapId);
      line('Status:', swap.status);
      line('Escrow State:', swap.escrowStatus || swap.status);
      line('Date:', swap.createdAtIso ? new Date(swap.createdAtIso).toLocaleString() : new Date().toLocaleString());
      line('Send Asset:', `${swap.sendAmount} ${swap.sendAsset} (${swap.sendNetwork})`);
      line('Locked Rate:', `1 ${swap.sendSymbol || swap.sendAsset} = ${swap.receiveFiat} ${Number(swap.rate).toLocaleString()}`);
      line('Escrow Fee (1.5%):', `${swap.receiveFiat} ${Number(swap.fee).toLocaleString()}`);
      line('Total Net Payout:', `${swap.receiveFiat} ${Number(swap.totalPayout || swap.receiveAmount).toLocaleString()}`);
      line('Linked Wallet (Masked):', swap.walletAddressUsed || 'Profile Wallet');
      line('Payout Bank (Masked):', swap.payoutBankUsed || 'Profile Wallet Fiat Pocket');
      if (swap.txHash) {
        line('Blockchain TxHash:', swap.txHash.slice(0, 46));
      }
      line('Settlement Rule:', swap.walletCredited ? 'Credited to Profile Wallet -> Ready for Cash Out' : 'Pending Admin Escrow Release to Profile Wallet');

      pdf.setDrawColor(46, 158, 91);
      pdf.line(42, y + 10, 553, y + 10);
      pdf.setTextColor(119, 119, 119);
      pdf.setFontSize(9);
      pdf.text('Protected by EFADO Encrypted Session & Escrow Assurance • All addresses masked for security.', 42, y + 32);

      pdf.save(`EFADO-Swap-Receipt-${swap.swapId}.pdf`);
      showBanner('success', 'Receipt Downloaded', `PDF receipt saved for ${swap.swapId}.`);
    } catch (err: any) {
      showBanner('error', 'PDF Error', err?.message || 'Could not generate PDF receipt.');
    }
  };

  // Derived active swap countdown & 24h pending support check
  const activeSwapRemainingSec = useMemo(() => {
    if (!activeSwap?.rateExpiresAtMs) return 0;
    return Math.max(0, Math.floor((activeSwap.rateExpiresAtMs - nowTickMs) / 1000));
  }, [activeSwap?.rateExpiresAtMs, nowTickMs]);

  const activeSwapQuoteExpired =
    Boolean(activeSwap) &&
    activeSwap?.status === 'QUOTE_REQUESTED' &&
    Number(activeSwap?.rateExpiresAtMs || 0) > 0 &&
    activeSwapRemainingSec <= 0;

  const isSwapPendingOver24h = (swap: CryptoSwapRecord) => {
    if (!['AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD'].includes(swap.status)) return false;
    const createdMs = Date.parse(swap.createdAtIso || '') || 0;
    if (!createdMs) return false;
    return nowTickMs - createdMs >= 24 * 60 * 60 * 1000;
  };

  const activeEscrowStageLabel = useMemo(() => {
    const st = activeSwap?.status;
    if (st === 'COMPLETED') return 'COMPLETED';
    if (st === 'PAYOUT_SENT') return 'PAYOUT SENT';
    if (st === 'CRYPTO_RECEIVED' || st === 'ESCROW_HELD') return 'CRYPTO RECEIVED';
    return 'WAITING FOR CRYPTO';
  }, [activeSwap?.status]);

  // Money Exchange live calculation (never hardcoded fake FX)
  const fxCalculation = useMemo(() => {
    const srcRate = Number(liveFxRates[convSourceCurrency] || 0);
    const tgtRate = Number(liveFxRates[convTargetCurrency] || 0);
    const numAmt = Number(convAmount || 0);
    if (srcRate <= 0 || tgtRate <= 0 || !Number.isFinite(numAmt) || numAmt <= 0 || convSourceCurrency === convTargetCurrency) {
      return { ready: false, rate: 0, fee: 0, payout: 0 };
    }
    const rate = tgtRate / srcRate;
    const gross = numAmt * rate;
    const fee = gross * 0.015;
    const payout = gross - fee;
    return { ready: true, rate, fee, payout };
  }, [liveFxRates, convSourceCurrency, convTargetCurrency, convAmount]);

  useEffect(() => {
    fxRequestIdRef.current = createRequestId('FX');
  }, [convSourceCurrency, convTargetCurrency, convAmount]);

  const handleExecuteMoneyExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (convStatus === 'processing') return;
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !user?.uid || user.uid === 'guest-preview') {
      showBanner('error', 'Sign-In Required', 'Please sign in to process a live Money Exchange.');
      return;
    }
    const numAmt = Number(convAmount || 0);
    if (!Number.isFinite(numAmt) || numAmt < 1) {
      showBanner('error', 'Invalid Amount', 'Enter a valid amount to convert.');
      return;
    }

    setConvStatus('processing');
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/crypto/exchange'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          sourceCurrency: convSourceCurrency,
          targetCurrency: convTargetCurrency,
          amount: numAmt,
          payoutType: convPayoutType,
          payoutBank: convPayoutBank.trim(),
          payoutAccount: convPayoutAccount.trim(),
          payoutName: convPayoutName.trim(),
          request_id: fxRequestIdRef.current
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Money exchange failed.');
      }
      setConvResult(data);
      setConvStatus('success');
      showBanner('success', 'Currency Exchange Logged', `Exchange ${data.exchangeId} queued at live rate.`);
    } catch (err: any) {
      setConvStatus('idle');
      showBanner('error', 'Exchange Failed', err?.message || 'Unable to execute exchange.');
    }
  };

  // Vending helpers (Tab 3 — preserved)
  const addVendingLog = (msg: string) => {
    setVendingLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleVendingPurchase = async () => {
    setVendingStatus('processing');
    addVendingLog('[API Connect] Initializing airtime & data vending dispatch...');

    const countryObj = GLOBAL_VENDING_COUNTRIES.find((c) => c.code === vendingCountry);
    const opObj = countryObj?.operators.find((o) => o.code === vendingOperator);

    if (!opObj) {
      setVendingStatus('failed');
      setVendingStatusMessage('Invalid Operator selected.');
      return;
    }
    if (!vendingPhone || vendingPhone.length < 7) {
      setVendingStatus('failed');
      setVendingStatusMessage('Please enter a valid phone number.');
      return;
    }

    let purchaseCostNGN = 0;
    if (vendingType === 'airtime') {
      purchaseCostNGN = vendingCustomAirtimeAmount;
    } else {
      const plan = opObj.plans.find((p) => p.id === vendingSelectedDataPlanId);
      if (!plan) {
        setVendingStatus('failed');
        setVendingStatusMessage('Data plan not found.');
        return;
      }
      purchaseCostNGN = plan.priceNGN;
    }

    const walletField = vendingPayMethod === 'win_wallet' ? 'playerWallet' : 'depositWallet';
    const currentBalance = Number(user[walletField] || 0);

    if (currentBalance < purchaseCostNGN) {
      setVendingStatus('failed');
      setVendingStatusMessage(
        `Insufficient funds in your ${vendingPayMethod === 'win_wallet' ? 'Win' : 'Deposit'} Wallet. Please fund your Account Profile Wallet.`
      );
      addVendingLog('[Balance Error] Insufficient funds to clear ledger.');
      return;
    }

    try {
      await runTransaction(db, async (tx) => {
        if (vendingPayMethod === 'deposit_wallet') {
          const pocketRef = doc(db, 'wallets', user.uid, 'NGN', 'depositWallet');
          const pocketSnap = await tx.get(pocketRef);
          const oldBal = pocketSnap.exists()
            ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0) || 0
            : 0;
          if (oldBal < purchaseCostNGN) {
            throw new Error('Insufficient funds in your Deposit Wallet.');
          }
          const newBal = oldBal - purchaseCostNGN;
          tx.set(
            pocketRef,
            {
              balance: newBal,
              depositWallet: newBal,
              currency: 'NGN',
              updatedAt: serverTimestamp()
            },
            { merge: true }
          );
        } else {
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await tx.get(userRef);
          const oldWin = userSnap.exists() ? Number(userSnap.data()?.playerWallet ?? 0) || 0 : 0;
          if (oldWin < purchaseCostNGN) {
            throw new Error('Insufficient funds in your Win Wallet.');
          }
          tx.update(userRef, {
            playerWallet: oldWin - purchaseCostNGN
          });
        }
      });

      const planObj =
        vendingType === 'data' ? opObj.plans.find((p) => p.id === vendingSelectedDataPlanId) : undefined;

      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        type: 'payment',
        amount: purchaseCostNGN,
        currency: 'NGN',
        status: 'completed',
        purpose: `VTU Refill - ${opObj.name}`,
        description: `Vended ${vendingType === 'airtime' ? '₦' + purchaseCostNGN + ' Airtime' : 'Data Bundle'} to ${vendingPhone}.`,
        timestamp: serverTimestamp()
      });

      await addDoc(collection(db, 'vending_purchases'), {
        userId: user.uid,
        userEmail: user.email || '',
        phoneNumber: vendingPhone,
        network: opObj.name,
        country: countryObj?.name || vendingCountry,
        serviceType: vendingType,
        planName: planObj?.name || `₦${purchaseCostNGN} Airtime`,
        amount: purchaseCostNGN,
        paymentWallet: vendingPayMethod,
        status: 'success',
        createdAt: serverTimestamp()
      });

      setVendingStatus('success');
      addVendingLog(`[API Success] Vended successfully to ${vendingPhone}!`);
    } catch (err: any) {
      setVendingStatus('failed');
      setVendingStatusMessage(err?.message || 'Vending failed.');
      addVendingLog(`[DB Error] Failed to write receipt: ${err?.message}`);
    }
  };

  const currentAssetLinkedMasked =
    linkedProfile?.byAssetMasked?.[otcSellAsset] ||
    linkedProfile?.byAssetMasked?.[selectedAssetObj?.symbol || 'USDT'] ||
    '';

  const getStatusBadgeClasses = (status: string) => {
    if (status === 'COMPLETED' || status === 'PAYOUT_SENT') {
      return 'bg-[#2E9E5B]/15 text-[#2E9E5B] border-[#2E9E5B]/30';
    }
    if (status === 'FAILED' || status === 'REFUNDED') {
      return 'bg-red-50 text-red-700 border-red-200';
    }
    if (status === 'CRYPTO_RECEIVED' || status === 'ESCROW_HELD') {
      return 'bg-[#0F4C8C]/10 text-[#0F4C8C] border-[#0F4C8C]/25';
    }
    return 'bg-[#F9F3E8] text-[#0F4C8C] border-[#0F4C8C]/20';
  };

  const ESCROW_STAGES = [
    { key: 'WAITING FOR CRYPTO', label: 'WAITING FOR CRYPTO' },
    { key: 'CRYPTO RECEIVED', label: 'CRYPTO RECEIVED' },
    { key: 'PAYOUT SENT', label: 'PAYOUT SENT' },
    { key: 'COMPLETED', label: 'COMPLETED' }
  ];

  const activeStageIndex = ESCROW_STAGES.findIndex((s) => s.key === activeEscrowStageLabel);

  return (
    <div className="min-h-screen bg-[#F9F3E8] text-[#222222] p-4 sm:p-6 md:p-8 relative overflow-x-hidden font-sans">
      {/* Subtle Light Green Botanical Leaves Background Pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.06] text-[#2E9E5B] z-0"
      >
        <defs>
          <pattern id="efado-leaves-pattern" width="140" height="140" patternUnits="userSpaceOnUse">
            <path
              d="M28 56C28 36 44 20 64 20C64 40 48 56 28 56Z"
              fill="currentColor"
            />
            <path
              d="M28 56C40 44 50 34 64 20"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              fill="none"
            />
            <path
              d="M106 108C90 100 84 82 92 66C108 74 114 92 106 108Z"
              fill="currentColor"
            />
            <path
              d="M106 108C100 94 96 82 92 66"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              fill="none"
            />
            <circle cx="110" cy="30" r="3" fill="currentColor" />
            <circle cx="32" cy="112" r="2.5" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#efado-leaves-pattern)" />
      </svg>

      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        {/* TOP HEADER */}
        <header className="bg-white rounded-2xl shadow-[0_8px_28px_rgba(15,76,140,0.06)] border border-[#0F4C8C]/10 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleBackToHome}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F4C8C] hover:bg-[#0B3A6B] text-white text-xs font-bold tracking-wide transition-colors cursor-pointer shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>BACK TO HOME</span>
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E9E5B]/10 border border-[#2E9E5B]/25 text-[#2E9E5B] text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Escrow Protected OTC
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222222]">
                DIGITAL SERVICES <span className="text-[#0F4C8C]">HUB</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#777777] mt-0.5">
                Swap crypto with locked live rates, exchange fiat currencies, or purchase airtime &amp; data securely.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-center">
            <div className="px-4 py-3 rounded-2xl bg-[#F9F3E8] border border-[#2E9E5B]/30 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2E9E5B] text-white flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#777777] leading-tight">Account Protection</p>
                <p className="text-xs font-extrabold text-[#222222]">Encrypted Session</p>
              </div>
            </div>
          </div>
        </header>

        {/* TAB BAR: Crypto Swap | Money Exchange | Airtime & Data */}
        <nav
          aria-label="Digital Services Hub Tabs"
          className="bg-white rounded-2xl p-1.5 shadow-[0_6px_22px_rgba(15,76,140,0.05)] border border-[#0F4C8C]/10 grid grid-cols-1 sm:grid-cols-3 gap-1.5 max-w-3xl mx-auto"
        >
          <button
            type="button"
            onClick={() => setActiveTab('crypto')}
            className={`py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'crypto'
                ? 'bg-[#0F4C8C] text-white shadow-md'
                : 'bg-white text-[#777777] hover:text-[#0F4C8C] hover:bg-[#F9F3E8]/60'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>Crypto Swap</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('money')}
            className={`py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'money'
                ? 'bg-[#0F4C8C] text-white shadow-md'
                : 'bg-white text-[#777777] hover:text-[#0F4C8C] hover:bg-[#F9F3E8]/60'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Money Exchange</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vending')}
            className={`py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'vending'
                ? 'bg-[#0F4C8C] text-white shadow-md'
                : 'bg-white text-[#777777] hover:text-[#0F4C8C] hover:bg-[#F9F3E8]/60'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Airtime &amp; Data</span>
          </button>
        </nav>

        {/* IN-APP NOTIFICATION TOAST / ALERT BANNER */}
        {notice && (
          <div
            role="status"
            className={`rounded-2xl p-4 border shadow-sm flex items-start justify-between gap-3 ${
              notice.type === 'success'
                ? 'bg-white border-[#2E9E5B]/40 text-[#222222]'
                : notice.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-white border-[#0F4C8C]/30 text-[#222222]'
            }`}
          >
            <div className="flex items-start gap-3">
              {notice.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-[#2E9E5B] shrink-0 mt-0.5" />
              ) : notice.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              ) : (
                <Bell className="w-5 h-5 text-[#0F4C8C] shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs sm:text-sm font-extrabold">{notice.title}</p>
                <p className="text-xs text-[#777777] mt-0.5">{notice.text}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-bold text-[#0F4C8C] hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ==================== TAB 1: CRYPTO OTC SWAP ==================== */}
        {activeTab === 'crypto' && (
          <div className="space-y-6">
            {/* Guide Note */}
            <HubGuideNote guideId="cryptoOtc" variant="cream" />

            {/* Main Crypto OTC Swap Card */}
            <section className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(15,76,140,0.06)] border border-[#0F4C8C]/10 p-5 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F9F3E8] pb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#222222] flex items-center gap-2.5">
                    <Coins className="w-6 h-6 text-[#0F4C8C]" />
                    <span>Crypto OTC Swap</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#777777] mt-1">
                    Convert supported crypto using live market rates. Approved swaps credit your Profile Wallet first.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E9E5B]/10 text-[#2E9E5B] text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#2E9E5B] animate-pulse" />
                    {ratesLoading ? 'Fetching Live Rates...' : ratesError ? 'Rate Feed Retrying' : `Live: ${rateMeta.cryptoSource || 'Market Feed'}`}
                  </span>
                  <button
                    type="button"
                    onClick={fetchLiveMarketRates}
                    disabled={ratesLoading}
                    title="Refresh live rates"
                    className="p-2 rounded-xl border border-[#0F4C8C]/20 text-[#0F4C8C] hover:bg-[#F9F3E8] transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${ratesLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {ratesError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
                  <span>{ratesError}</span>
                  <button
                    type="button"
                    onClick={fetchLiveMarketRates}
                    className="font-bold text-[#0F4C8C] underline cursor-pointer"
                  >
                    Retry Now
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: You Send / Amount / You Receive / Request Quote CTA */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="otc-send-asset" className="block text-xs font-bold text-[#777777] uppercase tracking-wider">
                      You Send (Asset)
                    </label>
                    <select
                      id="otc-send-asset"
                      value={otcSellAsset}
                      onChange={(e) => setOtcSellAsset(e.target.value)}
                      className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl px-4 py-3.5 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                    >
                      {assetList.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                          {asset.name} — {asset.chain}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="otc-send-amount" className="block text-xs font-bold text-[#777777] uppercase tracking-wider">
                        Amount ({selectedAssetObj?.symbol || 'USDT'})
                      </label>
                      {selectedAssetObj && (
                        <span className="text-[11px] font-semibold text-[#777777]">
                          Min: {selectedAssetObj.minAmount} • Max: {selectedAssetObj.maxAmount.toLocaleString()} {selectedAssetObj.symbol}
                        </span>
                      )}
                    </div>
                    <input
                      id="otc-send-amount"
                      type="number"
                      step="any"
                      min={selectedAssetObj?.minAmount || 0}
                      max={selectedAssetObj?.maxAmount || 1000000}
                      value={otcSellAmount}
                      onChange={(e) => setOtcSellAmount(e.target.value)}
                      className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl px-4 py-3.5 text-base font-extrabold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                      placeholder="Enter crypto amount"
                    />
                    {amountValidationError && (
                      <p className="text-xs font-semibold text-red-600 flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{amountValidationError}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="otc-receive-fiat" className="block text-xs font-bold text-[#777777] uppercase tracking-wider">
                      You Receive (Payout Fiat)
                    </label>
                    <select
                      id="otc-receive-fiat"
                      value={otcGetCurrency}
                      onChange={(e) => setOtcGetCurrency(e.target.value)}
                      className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl px-4 py-3.5 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                    >
                      {OTC_PAYOUT_FIATS.map((fiat) => (
                        <option key={fiat.code} value={fiat.code}>
                          {fiat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Live Estimated Payout Summary Box */}
                  <div className="rounded-2xl bg-[#F9F3E8] border border-[#2E9E5B]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#777777] uppercase tracking-wider">Estimated Net Payout (Profile Wallet Credit)</p>
                      <p className="text-2xl font-extrabold text-[#222222] mt-0.5">
                        {liveCalculation.ready
                          ? `${getFiatSymbol(otcGetCurrency)}${liveCalculation.totalPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                          : ratesLoading
                          ? 'Loading live rate...'
                          : 'Rate unavailable'}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2E9E5B] text-white text-xs font-bold">
                        {liveCalculation.ready
                          ? `1 ${selectedAssetObj?.symbol || 'USDT'} = ${getFiatSymbol(otcGetCurrency)}${liveCalculation.unitRate.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
                          : 'Live Market Feed'}
                      </span>
                      <p className="text-[11px] text-[#777777] mt-1">10-min rate lock upon quote</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestLiveQuote}
                    disabled={quoteLoading || Boolean(amountValidationError) || !liveCalculation.ready}
                    className="w-full py-4 px-5 rounded-2xl bg-[#0F4C8C] hover:bg-[#0B3A6B] disabled:opacity-55 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {quoteLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>LOCKING LIVE RATE...</span>
                      </>
                    ) : (
                      <>
                        <span>REQUEST LIVE CONVERSION QUOTE</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

                {/* Right Column: Conversion Parameters & Escrow Assurance */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                  <div className="rounded-2xl bg-[#F9F3E8]/70 border border-[#0F4C8C]/15 p-5 space-y-4">
                    <h3 className="text-xs font-extrabold text-[#0F4C8C] uppercase tracking-wider flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      <span>Conversion Parameters</span>
                    </h3>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-[#0F4C8C]/10 pb-2.5">
                        <span className="font-semibold text-[#777777]">ESTIMATED RATE:</span>
                        <span className="font-extrabold text-[#222222]">
                          {liveCalculation.ready
                            ? `1 ${selectedAssetObj?.symbol || 'USDT'} ≈ ${getFiatSymbol(otcGetCurrency)}${liveCalculation.unitRate.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${otcGetCurrency}`
                            : 'Fetching live rate...'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#0F4C8C]/10 pb-2.5">
                        <span className="font-semibold text-[#777777]">FEES (1.5%):</span>
                        <span className="font-extrabold text-[#222222]">
                          {liveCalculation.ready
                            ? `${getFiatSymbol(otcGetCurrency)}${liveCalculation.fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Escrow Fee`
                            : '1.5% Secure Escrow Fee'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#0F4C8C]/10 pb-2.5">
                        <span className="font-semibold text-[#777777]">NETWORK INGRESS:</span>
                        <span className="font-extrabold text-[#2E9E5B]">FREE / NO INGRESS CHARGE</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#777777]">RATE PROVIDER:</span>
                        <span className="font-bold text-[#0F4C8C]">{rateMeta.cryptoSource || 'Live Feed'}</span>
                      </div>
                    </div>
                  </div>

                  {/* ESCROW ASSURANCE CARD */}
                  <div className="rounded-2xl bg-[#2E9E5B]/10 border border-[#2E9E5B]/30 p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2E9E5B] uppercase tracking-wider">
                        <ShieldCheck className="w-4 h-4" />
                        ESCROW ASSURANCE
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#2E9E5B] text-white text-[11px] font-bold">
                        {activeEscrowStageLabel}
                      </span>
                    </div>

                    <p className="text-xs text-[#222222] leading-relaxed">
                      Crypto deposits are protected under EFADO Escrow. Once Admin confirms receipt on-chain, fiat settles into your Profile Wallet before Cash Out to your bank.
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {ESCROW_STAGES.map((stage, idx) => {
                        const isReached = idx <= activeStageIndex;
                        return (
                          <div
                            key={stage.key}
                            className={`px-2.5 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 ${
                              isReached
                                ? 'bg-white border-[#2E9E5B] text-[#2E9E5B]'
                                : 'bg-white/60 border-[#0F4C8C]/10 text-[#777777]'
                            }`}
                          >
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isReached ? 'text-[#2E9E5B]' : 'text-[#777777]/40'}`} />
                            <span className="truncate">{stage.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ACTIVE SWAP: LOCKED QUOTE + QR DEPOSIT + PROOF + ESCROW TRACKER */}
            {activeSwap && (
              <section className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(15,76,140,0.08)] border-2 border-[#0F4C8C]/20 p-5 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F9F3E8] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#0F4C8C] uppercase tracking-wider">
                        Swap Order {activeSwap.swapId}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${getStatusBadgeClasses(activeSwap.status)}`}>
                        {activeSwap.status}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#222222] mt-1">
                      {activeSwap.sendAmount} {activeSwap.sendAsset} → {getFiatSymbol(activeSwap.receiveFiat)}
                      {Number(activeSwap.totalPayout || activeSwap.receiveAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {activeSwap.receiveFiat}
                    </h3>
                  </div>

                  {/* 10-Min Lock Timer or Download PDF */}
                  <div className="flex flex-wrap items-center gap-2">
                    {activeSwap.status === 'QUOTE_REQUESTED' && (
                      <div
                        className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 ${
                          activeSwapQuoteExpired
                            ? 'bg-red-50 border-red-200 text-red-700'
                            : 'bg-[#2E9E5B]/10 border-[#2E9E5B]/30 text-[#2E9E5B]'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        <span>
                          {activeSwapQuoteExpired
                            ? 'Quote Expired (00:00)'
                            : `Rate Locked: 1 ${activeSwap.sendSymbol || activeSwap.sendAsset} = ${getFiatSymbol(activeSwap.receiveFiat)}${Number(activeSwap.rate).toLocaleString()}, Expires in ${formatCountdown(activeSwapRemainingSec)}`}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDownloadReceiptPdf(activeSwap)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0F4C8C]/25 text-[#0F4C8C] hover:bg-[#F9F3E8] text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF Receipt</span>
                    </button>
                  </div>
                </div>

                {/* Expired Quote Warning */}
                {activeSwapQuoteExpired && (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-red-800">10-Minute Locked Quote Expired</p>
                      <p className="text-xs text-red-700 mt-0.5">
                        Market rates unlock after 10 minutes for protection. Request a fresh live conversion quote before sending crypto.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSwap(null);
                        quoteRequestIdRef.current = createRequestId('QT');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#0F4C8C] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Request New Quote
                    </button>
                  </div>
                )}

                {/* Deposit Instructions + QR + Proof Upload (when QUOTE_REQUESTED & active) */}
                {activeSwap.status === 'QUOTE_REQUESTED' && !activeSwapQuoteExpired && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-5 bg-[#F9F3E8] border border-[#0F4C8C]/15 rounded-2xl p-5 flex flex-col items-center text-center space-y-3">
                      <p className="text-xs font-extrabold text-[#0F4C8C] uppercase tracking-wider flex items-center gap-1.5">
                        <QrCode className="w-4 h-4" />
                        <span>EFADO Escrow Deposit Address</span>
                      </p>
                      {depositQrUrl ? (
                        <img
                          src={depositQrUrl}
                          alt="EFADO Escrow Deposit QR"
                          className="w-40 h-40 rounded-xl border border-[#0F4C8C]/15 bg-white p-1.5"
                        />
                      ) : (
                        <div className="w-40 h-40 rounded-xl bg-white border border-[#0F4C8C]/15 flex items-center justify-center text-xs text-[#777777]">
                          Preparing QR...
                        </div>
                      )}
                      <div className="w-full text-left space-y-1.5">
                        <p className="text-[11px] font-bold text-[#777777]">
                          Send Exactly: <span className="text-[#222222] font-extrabold">{activeSwap.sendAmount} {activeSwap.sendAsset}</span> ({activeSwap.sendNetwork})
                        </p>
                        <div className="bg-white border border-[#0F4C8C]/20 rounded-xl p-2.5 flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-bold text-[#0F4C8C] break-all">
                            {activeSwap.depositAddress}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText('deposit-addr', activeSwap.depositAddress || '', 'EFADO Deposit Address')}
                            className="p-1.5 rounded-lg bg-[#0F4C8C]/10 hover:bg-[#0F4C8C]/20 text-[#0F4C8C] shrink-0 cursor-pointer"
                            title="Copy deposit address"
                          >
                            {copiedKey === 'deposit-addr' ? <Check className="w-4 h-4 text-[#2E9E5B]" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase tracking-wider">
                          Confirm Network Sent On
                        </label>
                        <select
                          value={confirmedNetwork || activeSwap.sendNetwork}
                          onChange={(e) => setConfirmedNetwork(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl px-3.5 py-3 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        >
                          <option value={activeSwap.sendNetwork}>{activeSwap.sendNetwork} (Required)</option>
                          <option value="TRON / TRC20">TRON / TRC20</option>
                          <option value="Ethereum / ERC20">Ethereum / ERC20</option>
                          <option value="Bitcoin Network">Bitcoin Network</option>
                          <option value="Ethereum Network">Ethereum Network</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="otc-txhash-input" className="block text-xs font-bold text-[#777777] uppercase tracking-wider">
                          Blockchain Transaction Hash (TxHash / TxID)
                        </label>
                        <input
                          id="otc-txhash-input"
                          type="text"
                          value={txHashInput}
                          onChange={(e) => setTxHashInput(e.target.value)}
                          placeholder="Paste your confirmed blockchain TxHash here..."
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl px-4 py-3 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase tracking-wider">
                          Upload Transfer Proof Screenshot (Optional)
                        </label>
                        <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F9F3E8]/60 border border-dashed border-[#0F4C8C]/35 cursor-pointer hover:bg-[#F9F3E8]">
                          <span className="flex items-center gap-2 text-xs font-semibold text-[#0F4C8C]">
                            <Upload className="w-4 h-4" />
                            <span>{proofFileName ? `Selected: ${proofFileName}` : 'Choose receipt screenshot (JPG / PNG)'}</span>
                          </span>
                          <input type="file" accept="image/*" onChange={handleProofFileChange} className="hidden" />
                        </label>
                      </div>

                      <button
                        type="button"
                        onClick={handleSubmitDepositProof}
                        disabled={proofSubmitting || txHashInput.trim().length < 8}
                        className="w-full py-3.5 px-5 rounded-2xl bg-[#2E9E5B] hover:bg-[#24824A] disabled:opacity-55 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md cursor-pointer flex items-center justify-center gap-2"
                      >
                        {proofSubmitting ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>VERIFYING &amp; LOCKING ESCROW...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>I Have Sent Crypto — Submit Escrow Proof</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Escrow & Settlement Details (Profile Wallet FIRST, then Withdraw to Bank) */}
                <div className="rounded-2xl bg-[#F9F3E8] border border-[#0F4C8C]/15 p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white rounded-xl p-3.5 border border-[#0F4C8C]/10">
                      <p className="text-[11px] font-bold text-[#777777] uppercase">
                        {activeSwap.walletCredited ? 'Credited to Profile Wallet' : 'Pending Credit to Profile Wallet'}
                      </p>
                      <p className="text-base font-extrabold text-[#2E9E5B] mt-0.5">
                        {getFiatSymbol(activeSwap.receiveFiat)}
                        {Number(activeSwap.totalPayout || activeSwap.receiveAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-3.5 border border-[#0F4C8C]/10 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#777777] uppercase">Withdraw to Bank</p>
                        <p className="text-sm font-extrabold text-[#222222] truncate mt-0.5">
                          {activeSwap.payoutBankUsed || linkedProfile?.bankSummary || 'Add Bank in Profile Wallet'}
                        </p>
                      </div>
                      {activeSwap.walletCredited && onOpenWallet && (
                        <button
                          type="button"
                          onClick={() => onOpenWallet('withdraw')}
                          className="px-3 py-2 rounded-xl bg-[#0F4C8C] hover:bg-[#0B3A6B] text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Cash Out →
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step-by-Step Timeline */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {['QUOTE_REQUESTED', 'AWAITING_CRYPTO', 'CRYPTO_RECEIVED', 'ESCROW_HELD', 'PAYOUT_SENT', 'COMPLETED'].map((stepName) => {
                      const timeline = activeSwap.statusTimeline || [];
                      const done = timeline.some((t) => t.status === stepName) || activeSwap.status === stepName;
                      return (
                        <span
                          key={stepName}
                          className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] ${
                            done
                              ? 'bg-[#2E9E5B]/15 border-[#2E9E5B]/35 text-[#2E9E5B]'
                              : 'bg-white border-[#0F4C8C]/15 text-[#777777]'
                          }`}
                        >
                          {stepName}
                        </span>
                      );
                    })}
                  </div>

                  {isSwapPendingOver24h(activeSwap) && (
                    <div className="p-3 rounded-xl bg-white border border-[#0F4C8C]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#222222]">
                        Pending over 24 hours? Contact support with reference <strong>{activeSwap.swapId}</strong>.
                      </span>
                      <button
                        type="button"
                        onClick={() => openSupportHelpForm({ hub: 'Crypto OTC', subject: 'Payment Issue' })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F4C8C] text-white text-xs font-bold cursor-pointer shrink-0"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Contact Support</span>
                      </button>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSwap(null);
                        setTxHashInput('');
                        setProofScreenshotDataUrl('');
                        quoteRequestIdRef.current = createRequestId('QT');
                      }}
                      className="text-xs font-bold text-[#0F4C8C] hover:underline cursor-pointer"
                    >
                      Close &amp; Start Fresh Quote
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* LINKED FROM PROFILE WALLET CARD */}
            <section className="bg-white rounded-2xl shadow-[0_8px_28px_rgba(15,76,140,0.06)] border border-[#0F4C8C]/10 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F9F3E8] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0F4C8C]/10 text-[#0F4C8C] flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#222222]">
                      Linked from Profile Wallet
                    </h3>
                    <p className="text-xs text-[#777777]">
                      Synced live with your Profile Wallet Crypto Account Details &amp; Payout Bank
                    </p>
                  </div>
                </div>

                {onOpenWallet && (
                  <button
                    type="button"
                    onClick={() => onOpenWallet('profile')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F4C8C] hover:underline cursor-pointer self-start sm:self-center"
                  >
                    <span>Edit in Profile Wallet →</span>
                  </button>
                )}
              </div>

              {profileLoading ? (
                <div className="py-4 text-xs font-semibold text-[#777777]">Loading linked Profile Wallet details...</div>
              ) : !linkedProfile?.hasAnyDetails ? (
                <div className="rounded-2xl bg-[#F9F3E8] border border-[#0F4C8C]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-extrabold text-[#222222]">No Crypto Details Found.</p>
                    <p className="text-xs text-[#777777]">
                      Save your Crypto Wallet Addresses and Bank Account once inside your Profile Wallet — this Hub loads them automatically.
                    </p>
                  </div>
                  {onOpenWallet && (
                    <button
                      type="button"
                      onClick={() => onOpenWallet('profile')}
                      className="px-4 py-3 rounded-xl bg-[#0F4C8C] hover:bg-[#0B3A6B] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
                    >
                      No Crypto Details Found. Add in Profile Wallet
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Linked Crypto Address */}
                  <div className="rounded-xl bg-[#F9F3E8]/70 border border-[#0F4C8C]/12 p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#777777] uppercase">
                        Linked from Profile Wallet: {selectedAssetObj?.symbol || 'USDT'} Address
                      </p>
                      <p className="text-sm font-extrabold font-mono text-[#222222] mt-1">
                        {currentAssetLinkedMasked || 'Not set for this coin'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {currentAssetLinkedMasked && (
                        <button
                          type="button"
                          onClick={handleCopyLinkedCrypto}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#0F4C8C]/20 text-[#0F4C8C] hover:bg-[#0F4C8C] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          {copiedKey === 'linked-crypto' ? <Check className="w-3.5 h-3.5 text-[#2E9E5B]" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedKey === 'linked-crypto' ? 'Copied' : 'Copy'}</span>
                        </button>
                      )}
                      {onOpenWallet && (
                        <button
                          type="button"
                          onClick={() => onOpenWallet('profile')}
                          className="text-xs font-bold text-[#0F4C8C] hover:underline cursor-pointer"
                        >
                          Edit →
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Linked Payout Bank / Mobile Money */}
                  <div className="rounded-xl bg-[#F9F3E8]/70 border border-[#0F4C8C]/12 p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#777777] uppercase">
                        Payout To (After Profile Wallet Credit)
                      </p>
                      <p className="text-sm font-extrabold text-[#222222] mt-1 truncate">
                        {linkedProfile.bankSummary || 'No Bank Account saved yet'}
                      </p>
                    </div>
                    {onOpenWallet && (
                      <button
                        type="button"
                        onClick={() => onOpenWallet('profile')}
                        className="text-xs font-bold text-[#0F4C8C] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit in Profile Wallet →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* SWAP HISTORY LIST (LAST 10 SWAPS) */}
            <section className="bg-white rounded-2xl shadow-[0_8px_28px_rgba(15,76,140,0.06)] border border-[#0F4C8C]/10 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F9F3E8] pb-3">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#222222] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#0F4C8C]" />
                    <span>Recent Swap &amp; Escrow History (Last 10)</span>
                  </h3>
                  <p className="text-xs text-[#777777]">
                    Live Firestore audit trail — wallet addresses and bank numbers are masked for privacy
                  </p>
                </div>
                {onOpenWallet && (
                  <button
                    type="button"
                    onClick={() => onOpenWallet('withdraw')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E9E5B]/10 text-[#2E9E5B] hover:bg-[#2E9E5B] hover:text-white text-xs font-bold transition-colors cursor-pointer self-start"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>Cash Out Wallet to Bank</span>
                  </button>
                )}
              </div>

              {swapHistory.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm font-bold text-[#777777]">No swaps recorded yet.</p>
                  <p className="text-xs text-[#777777]">Request a live conversion quote above to start your first protected swap.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {swapHistory.map((swap) => (
                    <div
                      key={swap.id}
                      className="rounded-xl border border-[#0F4C8C]/12 bg-[#F9F3E8]/40 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-extrabold text-[#0F4C8C]">{swap.swapId}</span>
                          <span className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${getStatusBadgeClasses(swap.status)}`}>
                            {swap.status}
                          </span>
                          <span className="text-[11px] text-[#777777]">
                            {swap.createdAtIso ? new Date(swap.createdAtIso).toLocaleString() : 'Recent'}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-[#222222]">
                          {swap.sendAmount} {swap.sendAsset} → {getFiatSymbol(swap.receiveFiat)}
                          {Number(swap.totalPayout || swap.receiveAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {swap.receiveFiat}
                        </p>
                        <p className="text-xs text-[#777777] truncate">
                          Wallet: {maskFirst3Last4(swap.walletAddressUsed)} • Payout: {swap.payoutBankUsed || 'Profile Wallet'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {isSwapPendingOver24h(swap) && (
                          <button
                            type="button"
                            onClick={() => openSupportHelpForm({ hub: 'Crypto OTC', subject: 'Payment Issue' })}
                            className="px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold cursor-pointer"
                          >
                            Contact Support
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSwap(swap);
                            setConfirmedNetwork(swap.sendNetwork || '');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#0F4C8C]/25 text-[#0F4C8C] hover:bg-[#0F4C8C] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Track Swap
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadReceiptPdf(swap)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#2E9E5B]/35 text-[#2E9E5B] hover:bg-[#2E9E5B] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== TAB 2: MONEY EXCHANGE ==================== */}
        {activeTab === 'money' && (
          <div className="space-y-6">
            <HubGuideNote guideId="moneyExchange" variant="cream" />

            <section className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(15,76,140,0.06)] border border-[#0F4C8C]/10 p-5 sm:p-8 space-y-6">
              <div className="border-b border-[#F9F3E8] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#222222] flex items-center gap-2.5">
                    <ArrowLeftRight className="w-6 h-6 text-[#0F4C8C]" />
                    <span>Instant Money Exchange &amp; Fiat Portal</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#777777] mt-1">
                    Convert world currencies using live FX feeds ({rateMeta.fxSource || 'Live FX'}) with 1.5% transparent routing fee.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E9E5B]/10 text-[#2E9E5B] text-xs font-bold self-start">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Live FX Connected</span>
                </span>
              </div>

              {convStatus === 'idle' && (
                <form onSubmit={handleExecuteMoneyExchange} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase">From Currency</label>
                        <select
                          value={convSourceCurrency}
                          onChange={(e) => setConvSourceCurrency(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-xs sm:text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        >
                          {SUPPORTED_CURRENCIES.map((curr) => (
                            <option key={curr.code} value={curr.code}>
                              {curr.code} - {curr.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase">To Currency</label>
                        <select
                          value={convTargetCurrency}
                          onChange={(e) => setConvTargetCurrency(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-xs sm:text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        >
                          {SUPPORTED_CURRENCIES.map((curr) => (
                            <option key={curr.code} value={curr.code}>
                              {curr.code} - {curr.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#777777] uppercase">Amount to Convert</label>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={convAmount}
                        onChange={(e) => setConvAmount(e.target.value)}
                        className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-base font-extrabold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        required
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F9F3E8] border border-[#2E9E5B]/30 space-y-1">
                      <p className="text-xs font-bold text-[#777777] uppercase">Calculated Payout Estimate</p>
                      <p className="text-2xl font-extrabold text-[#222222]">
                        {fxCalculation.ready
                          ? `${getFiatSymbol(convTargetCurrency)}${fxCalculation.payout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${convTargetCurrency}`
                          : convSourceCurrency === convTargetCurrency
                          ? 'Choose two different currencies'
                          : 'Fetching live FX rate...'}
                      </p>
                      {fxCalculation.ready && (
                        <p className="text-xs text-[#2E9E5B] font-bold">
                          Rate: 1 {convSourceCurrency} = {fxCalculation.rate.toLocaleString(undefined, { maximumFractionDigits: 4 })} {convTargetCurrency} • 1.5% fee included
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#F9F3E8] pb-2">
                      <h3 className="text-xs font-extrabold text-[#0F4C8C] uppercase tracking-wider">Payout Credentials</h3>
                      {linkedProfile?.bankSummary && (
                        <span className="text-[11px] font-bold text-[#2E9E5B]">
                          Saved: {linkedProfile.bankSummary}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setConvPayoutType('bank')}
                        className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          convPayoutType === 'bank'
                            ? 'bg-[#0F4C8C] text-white border-[#0F4C8C]'
                            : 'bg-[#F9F3E8]/60 text-[#777777] border-[#0F4C8C]/15'
                        }`}
                      >
                        Bank Account
                      </button>
                      <button
                        type="button"
                        onClick={() => setConvPayoutType('mobile')}
                        className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          convPayoutType === 'mobile'
                            ? 'bg-[#0F4C8C] text-white border-[#0F4C8C]'
                            : 'bg-[#F9F3E8]/60 text-[#777777] border-[#0F4C8C]/15'
                        }`}
                      >
                        Mobile Money
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#777777]">Recipient Name</label>
                        <input
                          type="text"
                          placeholder={linkedProfile?.accountName || 'Full account holder name'}
                          value={convPayoutName}
                          onChange={(e) => setConvPayoutName(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                          required={!linkedProfile?.bankSummary}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#777777]">Destination Bank / Network</label>
                        <input
                          type="text"
                          placeholder={linkedProfile?.bankName || 'e.g. GTBank, MTN MoMo, OPay'}
                          value={convPayoutBank}
                          onChange={(e) => setConvPayoutBank(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                          required={!linkedProfile?.bankSummary}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#777777]">Account / Mobile Number</label>
                        <input
                          type="text"
                          placeholder={linkedProfile?.accountNumberMasked || '10-digit account or wallet ID'}
                          value={convPayoutAccount}
                          onChange={(e) => setConvPayoutAccount(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                          required={!linkedProfile?.bankSummary}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!fxCalculation.ready}
                      className="w-full py-4 rounded-2xl bg-[#0F4C8C] hover:bg-[#0B3A6B] disabled:opacity-55 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md cursor-pointer"
                    >
                      Process Money Exchange
                    </button>
                  </div>
                </form>
              )}

              {convStatus === 'processing' && (
                <div className="text-center py-12 space-y-4">
                  <RefreshCw className="w-12 h-12 text-[#0F4C8C] mx-auto animate-spin" />
                  <h3 className="text-lg font-extrabold text-[#222222]">Processing Currency Exchange</h3>
                  <p className="text-xs text-[#777777]">
                    Locking live FX rate from {convSourceCurrency} to {convTargetCurrency}...
                  </p>
                </div>
              )}

              {convStatus === 'success' && convResult && (
                <div className="max-w-xl mx-auto bg-[#F9F3E8] border border-[#2E9E5B]/35 rounded-2xl p-6 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#2E9E5B] mx-auto" />
                  <h3 className="text-xl font-extrabold text-[#222222]">Exchange Request Recorded</h3>
                  <p className="text-xs text-[#777777]">
                    Reference: <strong className="text-[#0F4C8C]">{convResult.exchangeId}</strong> • Net Payout:{' '}
                    <strong className="text-[#2E9E5B]">
                      {getFiatSymbol(convTargetCurrency)}
                      {Number(convResult.finalPayout || 0).toLocaleString()} {convTargetCurrency}
                    </strong>
                  </p>
                  <div className="bg-white rounded-xl p-4 text-xs text-left space-y-1 border border-[#0F4C8C]/10">
                    <p>
                      <span className="text-[#777777]">Rate Applied:</span>{' '}
                      <strong className="text-[#222222]">1 {convSourceCurrency} = {convResult.rate} {convTargetCurrency}</strong>
                    </p>
                    <p>
                      <span className="text-[#777777]">Destination (Masked):</span>{' '}
                      <strong className="text-[#222222]">{convResult.payoutBankUsed}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setConvStatus('idle');
                      setConvResult(null);
                      setConvPayoutName('');
                      setConvPayoutBank('');
                      setConvPayoutAccount('');
                    }}
                    className="w-full py-3.5 rounded-2xl bg-[#0F4C8C] hover:bg-[#0B3A6B] text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Perform Another Exchange
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== TAB 3: AIRTIME & DATA VENDING ==================== */}
        {activeTab === 'vending' && (
          <div className="space-y-6">
            <HubGuideNote guideId="vtu" variant="cream" />

            <section className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(15,76,140,0.06)] border border-[#0F4C8C]/10 p-5 sm:p-8 space-y-6">
              <div className="border-b border-[#F9F3E8] pb-4">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#222222] flex items-center gap-2.5">
                  <Zap className="w-6 h-6 text-[#2E9E5B]" />
                  <span>Global Airtime &amp; Data Bundle Vending</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#777777] mt-1">
                  Instant telecom top-ups funded directly from your EFADO Win or Deposit Wallet.
                </p>
              </div>

              {vendingStatus === 'idle' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase">Country</label>
                        <select
                          value={vendingCountry}
                          onChange={(e) => {
                            setVendingCountry(e.target.value);
                            const found = GLOBAL_VENDING_COUNTRIES.find((c) => c.code === e.target.value);
                            if (found && found.operators.length > 0) {
                              setVendingOperator(found.operators[0].code);
                              if (found.operators[0].plans[0]) {
                                setVendingSelectedDataPlanId(found.operators[0].plans[0].id);
                              }
                            }
                          }}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-xs sm:text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        >
                          {GLOBAL_VENDING_COUNTRIES.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.flag} {country.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase">Operator Network</label>
                        <select
                          value={vendingOperator}
                          onChange={(e) => setVendingOperator(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-xs sm:text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        >
                          {GLOBAL_VENDING_COUNTRIES.find((c) => c.code === vendingCountry)?.operators.map((op) => (
                            <option key={op.code} value={op.code}>
                              {op.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setVendingType('airtime')}
                        className={`py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border cursor-pointer ${
                          vendingType === 'airtime'
                            ? 'bg-[#0F4C8C] border-[#0F4C8C] text-white'
                            : 'bg-[#F9F3E8]/60 border-[#0F4C8C]/15 text-[#777777]'
                        }`}
                      >
                        <Phone className="w-4 h-4" />
                        <span>Airtime</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVendingType('data')}
                        className={`py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border cursor-pointer ${
                          vendingType === 'data'
                            ? 'bg-[#0F4C8C] border-[#0F4C8C] text-white'
                            : 'bg-[#F9F3E8]/60 border-[#0F4C8C]/15 text-[#777777]'
                        }`}
                      >
                        <Wifi className="w-4 h-4" />
                        <span>Data Bundle</span>
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#777777] uppercase">Mobile Phone Number</label>
                      <input
                        type="tel"
                        placeholder="Enter phone number"
                        value={vendingPhone}
                        onChange={(e) => setVendingPhone(e.target.value)}
                        className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                      />
                    </div>

                    {vendingType === 'airtime' ? (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase">Airtime Amount (NGN)</label>
                        <input
                          type="number"
                          value={vendingCustomAirtimeAmount}
                          onChange={(e) => setVendingCustomAirtimeAmount(Number(e.target.value))}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        />
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#777777] uppercase">Select Data Plan</label>
                        <select
                          value={vendingSelectedDataPlanId}
                          onChange={(e) => setVendingSelectedDataPlanId(e.target.value)}
                          className="w-full bg-[#F9F3E8]/60 border border-[#0F4C8C]/20 rounded-xl p-3.5 text-xs sm:text-sm font-bold text-[#222222] focus:outline-none focus:border-[#0F4C8C]"
                        >
                          {GLOBAL_VENDING_COUNTRIES.find((c) => c.code === vendingCountry)
                            ?.operators.find((o) => o.code === vendingOperator)
                            ?.plans.map((plan) => (
                              <option key={plan.id} value={plan.id}>
                                {plan.name} ({plan.dataAllowance}) - ₦{plan.priceNGN.toLocaleString()}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="bg-[#F9F3E8] p-5 rounded-2xl border border-[#0F4C8C]/15 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="text-xs font-extrabold text-[#0F4C8C] uppercase tracking-wider border-b border-[#0F4C8C]/10 pb-2">
                        Select Payment Method
                      </h3>

                      <label className="flex items-center gap-3 p-3.5 bg-white border border-[#0F4C8C]/15 rounded-xl cursor-pointer">
                        <input
                          type="radio"
                          name="payMethod"
                          value="win_wallet"
                          checked={vendingPayMethod === 'win_wallet'}
                          onChange={() => setVendingPayMethod('win_wallet')}
                          className="accent-[#0F4C8C] cursor-pointer"
                        />
                        <div>
                          <p className="text-xs font-extrabold text-[#222222]">Win Wallet / Play Balance</p>
                          <p className="text-xs text-[#2E9E5B] font-bold">₦{(user.playerWallet || 0).toLocaleString()}</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 p-3.5 bg-white border border-[#0F4C8C]/15 rounded-xl cursor-pointer">
                        <input
                          type="radio"
                          name="payMethod"
                          value="deposit_wallet"
                          checked={vendingPayMethod === 'deposit_wallet'}
                          onChange={() => setVendingPayMethod('deposit_wallet')}
                          className="accent-[#0F4C8C] cursor-pointer"
                        />
                        <div>
                          <p className="text-xs font-extrabold text-[#222222]">Deposit Wallet Balance</p>
                          <p className="text-xs text-[#0F4C8C] font-bold">₦{(user.depositWallet || 0).toLocaleString()}</p>
                        </div>
                      </label>

                      {onOpenWallet && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenWallet('deposit')}
                            className="flex items-center justify-between p-3 bg-white hover:bg-[#0F4C8C]/5 border border-[#0F4C8C]/20 rounded-xl text-left cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-extrabold text-[#0F4C8C]">Fund Wallet</p>
                              <p className="text-[10px] text-[#777777]">Deposit to Profile Wallet</p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#0F4C8C] shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenWallet('withdraw')}
                            className="flex items-center justify-between p-3 bg-white hover:bg-[#2E9E5B]/5 border border-[#2E9E5B]/25 rounded-xl text-left cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-extrabold text-[#2E9E5B]">Cash Out</p>
                              <p className="text-[10px] text-[#777777]">Withdraw Winnings</p>
                            </div>
                            <ArrowDownLeft className="w-4 h-4 text-[#2E9E5B] shrink-0" />
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleVendingPurchase}
                      className="w-full py-4 bg-[#2E9E5B] hover:bg-[#24824A] text-white rounded-2xl font-extrabold text-xs uppercase tracking-wider shadow-md cursor-pointer"
                    >
                      Process VTU Topup
                    </button>
                  </div>
                </div>
              )}

              {vendingStatus === 'processing' && (
                <div className="max-w-lg mx-auto text-center py-10 space-y-4">
                  <RefreshCw className="w-12 h-12 text-[#0F4C8C] mx-auto animate-spin" />
                  <h3 className="text-lg font-extrabold text-[#222222]">Vending Airtime...</h3>
                  <p className="text-xs text-[#777777]">Connecting to telecommunications pipelines to route real-time credits...</p>
                </div>
              )}

              {vendingStatus === 'success' && (
                <div className="max-w-xl mx-auto bg-[#F9F3E8] border border-[#2E9E5B]/35 rounded-2xl p-8 text-center space-y-4">
                  <CheckCircle2 className="w-14 h-14 text-[#2E9E5B] mx-auto" />
                  <h3 className="text-xl font-extrabold text-[#222222]">VTU RECHARGE SUCCESSFUL!</h3>
                  <p className="text-xs text-[#777777]">
                    Utility recharge completed. Recipient <strong className="text-[#0F4C8C]">{vendingPhone}</strong> has been credited.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVendingStatus('idle');
                      setVendingPhone('');
                    }}
                    className="w-full py-3.5 bg-[#0F4C8C] hover:bg-[#0B3A6B] text-white rounded-2xl font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Perform Another Topup
                  </button>
                </div>
              )}

              {vendingStatus === 'failed' && (
                <div className="max-w-xl mx-auto bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-4">
                  <AlertCircle className="w-14 h-14 text-red-600 mx-auto" />
                  <h3 className="text-lg font-extrabold text-[#222222]">VTU TOPUP FAILED</h3>
                  <p className="text-xs text-red-700 font-semibold">{vendingStatusMessage}</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    {onOpenWallet && (
                      <button
                        type="button"
                        onClick={() => onOpenWallet('deposit')}
                        className="flex-1 py-3.5 bg-[#2E9E5B] text-white rounded-xl font-bold text-xs uppercase cursor-pointer"
                      >
                        Fund Account Profile Wallet
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setVendingStatus('idle')}
                      className="flex-1 py-3.5 bg-[#0F4C8C] text-white rounded-xl font-bold text-xs uppercase cursor-pointer"
                    >
                      Retry Vending
                    </button>
                  </div>
                </div>
              )}

              <div className="p-4 bg-[#F9F3E8] border border-[#0F4C8C]/10 rounded-xl space-y-1.5">
                <p className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">VTU Dispatch Log</p>
                <div className="max-h-32 overflow-y-auto font-mono text-[11px] text-[#222222] space-y-1">
                  {vendingLogs.map((log, i) => (
                    <div key={i}>{log}</div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
