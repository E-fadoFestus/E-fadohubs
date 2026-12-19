import React, { useState, useEffect, useRef } from 'react';
import { InternalScrollController } from './InternalScrollController';
import { 
  X, 
  CheckCircle2, 
  Globe,
  CreditCard, 
  Info, 
  ShieldCheck, 
  AlertCircle, 
  Smartphone, 
  User, 
  Copy, 
  FileText, 
  Check, 
  ArrowRight,
  Wallet,
  Sparkles,
  Building,
  Award,
  BookOpen,
  Compass,
  ArrowLeft,
  Mail,
  Fingerprint,
  Printer,
  FileSearch,
  CheckSquare,
  HelpCircle,
  Database,
  Search,
  Lock,
  Download,
  AlertTriangle,
  RefreshCw,
  Users,
  Plus,
  Trash,
  Sliders,
  TrendingUp,
  FileSpreadsheet,
  Calendar,
  Clock,
  ExternalLink,
  Ticket,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../../types';
import { db, auth, collection, onSnapshot, query, where, addDoc, doc, updateDoc, deleteDoc, setDoc, getDoc } from '../../firebase';
import { ThankYouPage } from '../ThankYouPage';
import { CurrencySelector } from '../CurrencySelector';
import { useCurrency } from '../../lib/CurrencyContext';
import { getBackendUrl } from '../../config/backend';
import { extractErrorMessage, readResponseSafely } from '../../utils/errorFormat';
import { SeminarSchedulePopup } from './SeminarSchedulePopup';
import type {
  SeminarAccessCodeRecord,
  SeminarScheduleRecord,
  SeminarTimeLockResult,
} from '../../constants/seminarManagerConfig';
import {
  CLASS_HOURS_OPTIONS,
  CLASS_DAYS_OPTIONS,
  CLASS_TIME_OPTIONS,
  JAMB_SUPPORTED_CURRENCIES,
  buildClassGroupMeta,
  calculateSeminarCurrencyAmount,
  generateClassCode,
  type ClassTimeValue,
} from '../../constants/classGrouping';
import { ManualVerifyPaymentBar } from '../payments/ManualVerifyPaymentBar';
import { trackPendingPaymentReference, clearTrackedPaymentReference } from '../../hooks/useAutoRetryPendingPayments';

export interface JambPaymentSuccessDetails {
  code: string;
  name: string;
  phone: string;
  amount: number;
  currency: string;
  minutesPerDay: number;
  days: number;
  classTime?: ClassTimeValue;
  groupId?: string;
  classLabel?: string;
  paymentMethod?: 'wallet' | 'paystack' | 'other' | 'voucher';
  reference: string;
  mode: 'seminar' | 'master';
}

interface JambPaymentPortalProps {
  onClose: () => void;
  user: UserProfile;
  initialMode?: 'seminar' | 'master' | 'agent';
  seminarTopic?: string;
  seminarDate?: string;
  seminarTeacher?: string;
  initialMinutes?: number;
  initialDays?: number;
  onPaymentSuccess?: (details: JambPaymentSuccessDetails) => void;
}

interface SavedEPin {
  epin: string;
  serial: string;
  candidateName: string;
  profileCode: string;
  nin: string;
  examType: string;
  amount: number;
  date: string;
  method: string;
}

// Chronological candidate template database
const DEFAULT_CANDIDATES = [
  {
    id: "cand_1",
    fullName: "AMINU IBRAHIM",
    nin: "12345678901",
    ninVerified: true,
    profileCode: "5501928472",
    profileCodeGenerated: true,
    epin: "EPIN-9082-1824-7263",
    epinSerial: "SER-827362",
    epinPurchased: true,
    phone: "08031112222",
    phoneCorrected: false,
    email: "aminu.ibrahim@gmail.com",
    examType: "UTME",
    registered: false,
    primaryInstitution: "AHMADU BELLO UNIVERSITY (ABU)",
    primaryCourse: "COMPUTER SCIENCE",
    subjects: ["ENGLISH LANGUAGE", "MATHEMATICS", "PHYSICS", "CHEMISTRY"],
    oLevelUploaded: false,
    oLevelBoard: "WAEC",
    oLevelYear: "2025",
    oLevelResults: [
      { subject: "ENGLISH LANGUAGE", grade: "B3" },
      { subject: "MATHEMATICS", grade: "A1" },
      { subject: "PHYSICS", grade: "B2" },
      { subject: "CHEMISTRY", grade: "C4" },
      { subject: "CIVIC EDUCATION", grade: "A1" }
    ],
    regSlipPrinted: false,
    examSlipPrinted: false,
    examDate: "APRIL 19, 2026",
    examTime: "09:00 AM",
    examVenue: "EFADO DIGITAL COGNITIVE CBT CENTRE, ZONE A, IKEJA, LAGOS",
    examSeat: "SEAT-112",
    mockExamTaken: false,
    mockExamScore: 0,
    resultChecked: false,
    utmeScore: 0,
    emailLinked: false,
    originalResultPrinted: false,
    courseChanged: false,
    dataCorrected: false,
    capsStatus: "pending",
    letterPrinted: false,
    emailCorrected: false,
    regularized: false,
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "cand_2",
    fullName: "OLUWASEUN ADEBAYO",
    nin: "98765432109",
    ninVerified: true,
    profileCode: "5501982736",
    profileCodeGenerated: true,
    epin: "EPIN-1234-5678-9012",
    epinSerial: "SER-112233",
    epinPurchased: true,
    phone: "08123334444",
    phoneCorrected: false,
    email: "seun.adebayo@yahoo.com",
    examType: "UTME",
    registered: true,
    primaryInstitution: "UNIVERSITY OF LAGOS (UNILAG)",
    primaryCourse: "MEDICINE & SURGERY",
    subjects: ["ENGLISH LANGUAGE", "BIOLOGY", "PHYSICS", "CHEMISTRY"],
    oLevelUploaded: true,
    oLevelBoard: "WAEC",
    oLevelYear: "2025",
    oLevelResults: [
      { subject: "ENGLISH LANGUAGE", grade: "A1" },
      { subject: "BIOLOGY", grade: "A1" },
      { subject: "PHYSICS", grade: "B2" },
      { subject: "CHEMISTRY", grade: "A1" },
      { subject: "CIVIC EDUCATION", grade: "B2" }
    ],
    regSlipPrinted: true,
    examSlipPrinted: true,
    examDate: "APRIL 18, 2026",
    examTime: "07:00 AM",
    examVenue: "EFADO DIGITAL COGNITIVE CBT CENTRE, ZONE A, IKEJA, LAGOS",
    examSeat: "SEAT-084",
    mockExamTaken: true,
    mockExamScore: 340,
    resultChecked: false,
    utmeScore: 0,
    emailLinked: false,
    originalResultPrinted: false,
    courseChanged: false,
    dataCorrected: false,
    capsStatus: "pending",
    letterPrinted: false,
    emailCorrected: false,
    regularized: false,
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "cand_3",
    fullName: "CHINEDU OKAFOR",
    nin: "45612378954",
    ninVerified: true,
    profileCode: "6601938472",
    profileCodeGenerated: true,
    epin: "EPIN-4455-8822-1199",
    epinSerial: "SER-449201",
    epinPurchased: true,
    phone: "09056667777",
    phoneCorrected: false,
    email: "chinedu.okafor@outlook.com",
    examType: "UTME",
    registered: true,
    primaryInstitution: "UNIVERSITY OF IBADAN (UI)",
    primaryCourse: "MECHANICAL ENGINEERING",
    subjects: ["ENGLISH LANGUAGE", "MATHEMATICS", "PHYSICS", "CHEMISTRY"],
    oLevelUploaded: true,
    oLevelBoard: "NECO",
    oLevelYear: "2025",
    oLevelResults: [
      { subject: "ENGLISH LANGUAGE", grade: "B2" },
      { subject: "MATHEMATICS", grade: "A1" },
      { subject: "PHYSICS", grade: "A1" },
      { subject: "CHEMISTRY", grade: "B3" },
      { subject: "CIVIC EDUCATION", grade: "A1" }
    ],
    regSlipPrinted: true,
    examSlipPrinted: true,
    examDate: "APRIL 20, 2026",
    examTime: "11:00 AM",
    examVenue: "EFADO DIGITAL COGNITIVE CBT CENTRE, ZONE B, IKEJA, LAGOS",
    examSeat: "SEAT-002",
    mockExamTaken: true,
    mockExamScore: 312,
    resultChecked: true,
    utmeScore: 324,
    emailLinked: true,
    originalResultPrinted: true,
    courseChanged: false,
    dataCorrected: false,
    capsStatus: "accepted",
    letterPrinted: true,
    emailCorrected: false,
    regularized: false,
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "cand_4",
    fullName: "FAVOUR AMADI",
    nin: "55443322110",
    ninVerified: true,
    profileCode: "",
    profileCodeGenerated: false,
    epin: "",
    epinSerial: "",
    epinPurchased: false,
    phone: "08055554444",
    phoneCorrected: false,
    email: "favour.amadi@gmail.com",
    examType: "UTME",
    registered: false,
    primaryInstitution: "OBAFEMI AWOLOWO UNIVERSITY (OAU)",
    primaryCourse: "MECHANICAL ENGINEERING",
    subjects: ["ENGLISH LANGUAGE", "MATHEMATICS", "PHYSICS", "CHEMISTRY"],
    oLevelUploaded: false,
    oLevelBoard: "WAEC",
    oLevelYear: "2025",
    oLevelResults: [
      { subject: "ENGLISH LANGUAGE", grade: "B3" },
      { subject: "MATHEMATICS", grade: "B3" },
      { subject: "PHYSICS", grade: "C5" },
      { subject: "CHEMISTRY", grade: "C6" },
      { subject: "CIVIC EDUCATION", grade: "A1" }
    ],
    regSlipPrinted: false,
    examSlipPrinted: false,
    examDate: "APRIL 18, 2026",
    examTime: "07:00 AM",
    examVenue: "EFADO DIGITAL COGNITIVE CBT CENTRE, ZONE A, IKEJA, LAGOS",
    examSeat: "SEAT-084",
    mockExamTaken: false,
    mockExamScore: 0,
    resultChecked: false,
    utmeScore: 0,
    emailLinked: false,
    originalResultPrinted: false,
    courseChanged: false,
    dataCorrected: false,
    capsStatus: "pending",
    letterPrinted: false,
    emailCorrected: false,
    regularized: false,
    createdAt: new Date().toISOString()
  }
];

export const SEMINAR_PASSES_STORAGE_KEY = 'efado_jamb_seminar_passes';

export const JambPaymentPortal: React.FC<JambPaymentPortalProps> = (props) => {
  if (props.initialMode === 'agent') {
    return <JambAgentPortalInner onClose={props.onClose} user={props.user} />;
  }
  return <JambStudentPaymentInner {...props} />;
};

const JambStudentPaymentInner: React.FC<JambPaymentPortalProps> = ({
  onClose,
  user,
  initialMode = 'seminar',
  seminarTopic = 'Maths Speed Tactics',
  seminarDate = 'Saturday 10am',
  seminarTeacher = 'EFADO - Facilitator',
  onPaymentSuccess
}) => {
  const { selectedCurrency } = useCurrency();
  const activeCurrencyCode = JAMB_SUPPORTED_CURRENCIES[selectedCurrency.code] ? selectedCurrency.code : 'NGN';
  const currencyMeta = JAMB_SUPPORTED_CURRENCIES[activeCurrencyCode];

  // Mandatory 3 selectors start unselected so the user must explicitly choose all 3 before paying
  const [minutesPerDay, setMinutesPerDay] = useState<number | null>(null);
  const [daysCount, setDaysCount] = useState<number | null>(null);
  const [classTime, setClassTime] = useState<ClassTimeValue | null>(null);

  const [studentName, setStudentName] = useState<string>(user?.displayName || '');
  const [studentPhone, setStudentPhone] = useState<string>(user?.phoneNumber || '');
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'paystack' | 'other'>('paystack');
  const [otherGateway, setOtherGateway] = useState<'flutterwave' | 'opay'>('flutterwave');

  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [ngnWalletBalance, setNgnWalletBalance] = useState<number | null>(null);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);

  const [payStep, setPayStep] = useState<'form' | 'processing' | 'success'>('form');
  const [payError, setPayError] = useState<string | null>(null);
  const [issuedCode, setIssuedCode] = useState<string>('');
  const [issuedGroupId, setIssuedGroupId] = useState<string>('');
  const [issuedClassLabel, setIssuedClassLabel] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [issuedSemRecord, setIssuedSemRecord] = useState<SeminarAccessCodeRecord | null>(null);
  const [issuedSemSchedule, setIssuedSemSchedule] = useState<SeminarScheduleRecord | null>(null);
  const [issuedSemTimeLock, setIssuedSemTimeLock] = useState<SeminarTimeLockResult | null>(null);
  const [copiedSemCode, setCopiedSemCode] = useState<boolean>(false);
  const [showSchedulePopup, setShowSchedulePopup] = useState<boolean>(false);

  const [hostedCheckout, setHostedCheckout] = useState<{
    gateway: 'paystack' | 'flutterwave' | 'opay';
    reference: string;
    url: string;
  } | null>(null);

  // Tab 2: Enter Seminar Code (Voucher Activation — uses same jamb_seminar_passes & EFADO format)
  const [payTab, setPayTab] = useState<'online' | 'voucher'>('online');
  const [voucherCodeInput, setVoucherCodeInput] = useState<string>('');
  const [voucherActivating, setVoucherActivating] = useState<boolean>(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const selectedGroupMeta = buildClassGroupMeta(minutesPerDay, classTime);
  const allThreeSelected = Boolean(
    minutesPerDay !== null && daysCount !== null && classTime !== null && selectedGroupMeta
  );

  // Preserve exact proportional pricing formula:
  // ₦500 per 30 mins per day for Seminar; ₦4,000 flat for Master Exam
  const pricingInfo =
    minutesPerDay !== null && daysCount !== null
      ? calculateSeminarCurrencyAmount(
          minutesPerDay,
          daysCount,
          activeCurrencyCode,
          initialMode === 'master' ? 'master' : 'seminar'
        )
      : initialMode === 'master'
        ? calculateSeminarCurrencyAmount(60, 1, activeCurrencyCode, 'master')
        : null;

  const displayAmount = pricingInfo?.amount ?? 0;
  const baseNgnAmount = pricingInfo?.amountNgn ?? 0;

  const formattedDisplayAmount = pricingInfo
    ? `${currencyMeta.symbol}${displayAmount.toLocaleString(undefined, {
        minimumFractionDigits: activeCurrencyCode === 'NGN' ? 0 : Number.isInteger(displayAmount) ? 0 : 2,
        maximumFractionDigits: 2
      })}`
    : `${currencyMeta.symbol}---`;

  // Load live Wallet Balance in active currency + NGN fallback before paying
  useEffect(() => {
    let active = true;
    const fetchWalletBalance = async () => {
      if (!auth.currentUser && !user?.uid) {
        if (active) {
          setWalletBalance(0);
          setNgnWalletBalance(0);
        }
        return;
      }
      setLoadingWallet(true);
      try {
        if (auth.currentUser) {
          const token = await auth.currentUser.getIdToken();
          const res = await fetch(getBackendUrl('/api/wallet/balance'), {
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`
            }
          });
          const json = await res.json().catch(() => null);
          if (active && json?.success) {
            const serverNgnBal = Number(
              json.walletPockets?.NGN ?? json.depositWallet ?? json.mainWallet ?? user?.depositWallet ?? 0
            );
            const safeNgn = Number.isFinite(serverNgnBal) ? serverNgnBal : 0;
            const pocketVal =
              json.walletPockets && typeof json.walletPockets[activeCurrencyCode] === 'number'
                ? json.walletPockets[activeCurrencyCode]
                : activeCurrencyCode === 'NGN'
                  ? safeNgn
                  : 0;
            const resolvedActive =
              activeCurrencyCode === 'NGN' && pocketVal === 0 && (user?.depositWallet ?? 0) > 0
                ? Number(user?.depositWallet ?? 0)
                : pocketVal;
            setWalletBalance(Number.isFinite(resolvedActive) ? resolvedActive : 0);
            setNgnWalletBalance(
              safeNgn === 0 && (user?.depositWallet ?? 0) > 0 ? Number(user?.depositWallet ?? 0) : safeNgn
            );
            setLoadingWallet(false);
            return;
          }
        }
      } catch {
        // Fallback to Firestore below
      }

      try {
        const uid = auth.currentUser?.uid || user?.uid;
        if (uid) {
          const [pocketSnap, ngnSnap, userSnap] = await Promise.all([
            getDoc(doc(db, 'wallets', uid, activeCurrencyCode, 'depositWallet')),
            activeCurrencyCode === 'NGN'
              ? Promise.resolve(null)
              : getDoc(doc(db, 'wallets', uid, 'NGN', 'depositWallet')),
            getDoc(doc(db, 'users', uid)),
          ]);
          const userDocBal = userSnap.exists() ? Number(userSnap.data()?.depositWallet ?? 0) : Number(user?.depositWallet ?? 0);
          const ngnPocketBal = ngnSnap && ngnSnap.exists()
            ? Number(ngnSnap.data()?.balance ?? ngnSnap.data()?.depositWallet ?? 0)
            : 0;
          const activePocketBal = pocketSnap.exists()
            ? Number(pocketSnap.data()?.balance ?? pocketSnap.data()?.depositWallet ?? 0)
            : 0;

          const resolvedNgn = ngnPocketBal > 0 ? ngnPocketBal : userDocBal;
          const resolvedActive =
            activeCurrencyCode === 'NGN'
              ? (activePocketBal > 0 ? activePocketBal : userDocBal)
              : activePocketBal;

          if (active) {
            setWalletBalance(Number.isFinite(resolvedActive) ? resolvedActive : 0);
            setNgnWalletBalance(Number.isFinite(resolvedNgn) ? resolvedNgn : 0);
          }
        }
      } catch {
        const fallbackNgn = Number(user?.depositWallet ?? 0) || 0;
        if (active) {
          setWalletBalance(activeCurrencyCode === 'NGN' ? fallbackNgn : 0);
          setNgnWalletBalance(fallbackNgn);
        }
      } finally {
        if (active) setLoadingWallet(false);
      }
    };

    fetchWalletBalance();
    return () => {
      active = false;
    };
  }, [activeCurrencyCode, user?.uid, user?.depositWallet]);

  const loadPaystackInline = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if ((window as any).PaystackPop) {
        resolve();
        return;
      }
      const existingScript = document.querySelector('script[src="https://js.paystack.co/v1/inline.js"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        existingScript.addEventListener('error', () => reject(new Error('Paystack SDK failed to load.')));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load Paystack checkout. Check your internet connection.'));
      document.body.appendChild(script);
    });

  const finalizeJambPaymentSuccess = async (params: {
    reference: string;
    code?: string;
    groupId?: string;
    classLabel?: string;
    usedMethod: 'wallet' | 'paystack' | 'other';
  }) => {
    if (!selectedGroupMeta || minutesPerDay === null || daysCount === null || !classTime) return;

    const cleanName = studentName.trim() || user?.displayName || 'JAMB Student';
    const cleanPhone = studentPhone.trim() || user?.phoneNumber || '';
    const code =
      params.code || generateClassCode(selectedGroupMeta.hoursToken, selectedGroupMeta.timeToken);
    const groupId = params.groupId || selectedGroupMeta.groupId;
    const classLabel = params.classLabel || selectedGroupMeta.classLabel;
    const expiresAt = new Date(Date.now() + daysCount * 24 * 60 * 60 * 1000).toISOString();

    const passRecord = {
      code,
      groupId,
      classLabel,
      hoursToken: selectedGroupMeta.hoursToken,
      hoursLabel: selectedGroupMeta.hoursLabel,
      timeToken: selectedGroupMeta.timeToken,
      timeLabel: selectedGroupMeta.timeLabel,
      classTime,
      name: cleanName,
      studentName: cleanName,
      phone: cleanPhone,
      studentPhone: cleanPhone,
      email: user?.email || '',
      userId: user?.uid || 'guest',
      paid: true,
      mode: initialMode === 'master' ? ('master' as const) : ('seminar' as const),
      seminarTopic: `${classLabel} (${seminarTopic})`,
      minutesPerDay,
      days: daysCount,
      amount: displayAmount,
      amountNgn: baseNgnAmount,
      currency: activeCurrencyCode,
      paymentMethod: params.usedMethod,
      reference: params.reference,
      status: 'WAIT_FOR_SCHEDULE',
      createdAt: new Date().toISOString(),
      expiresAt
    };

    try {
      const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const existingArr = Array.isArray(list) ? list.filter((x: any) => x?.code !== code) : [];
      localStorage.setItem(SEMINAR_PASSES_STORAGE_KEY, JSON.stringify([passRecord, ...existingArr]));
    } catch {
      // Ignore storage error
    }

    if (auth.currentUser) {
      try {
        await setDoc(doc(db, 'jamb_seminar_passes', code), passRecord, { merge: true });
      } catch (err) {
        console.warn('Firestore seminar pass save warning:', err);
      }
    }

    setIssuedCode(code);
    setIssuedGroupId(groupId);
    setIssuedClassLabel(classLabel);
    setIssuedSemRecord(null);
    setIssuedSemSchedule(null);
    setIssuedSemTimeLock(null);
    setHostedCheckout(null);
    setPayStep('success');

    // Additive: enrich the unified EFADO-[Hours]-[Time]-[Number] pass in jamb_seminar_passes with SMS/WhatsApp + schedule status (non-blocking)
    try {
      const idToken = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;
      const semRes = await fetch(getBackendUrl('/api/seminar-manager/issue-code'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          code,
          paymentReference: params.reference,
          minutesPerDay,
          days: daysCount,
          classTime,
          studentName: cleanName,
          studentPhone: cleanPhone,
          studentEmail: user?.email || auth.currentUser?.email || '',
          userId: user?.uid || auth.currentUser?.uid || 'guest',
          amount: displayAmount,
          amountNgn: baseNgnAmount,
          currency: activeCurrencyCode,
          paymentMethod: params.usedMethod,
          mode: initialMode === 'master' ? 'master' : 'seminar',
        }),
      });
      const semJson = await semRes.json().catch(() => null);
      if (semRes.ok && semJson?.success && semJson?.record) {
        setIssuedSemRecord(semJson.record);
        setIssuedSemSchedule(semJson.schedule || null);
        setIssuedSemTimeLock(semJson.timeLock || null);
      }
    } catch {
      // Non-blocking: existing payment success remains unaffected
    }

    if (onPaymentSuccess) {
      onPaymentSuccess({
        code,
        name: cleanName,
        phone: cleanPhone,
        amount: displayAmount,
        currency: activeCurrencyCode,
        minutesPerDay,
        days: daysCount,
        classTime,
        groupId,
        classLabel,
        paymentMethod: params.usedMethod,
        reference: params.reference,
        mode: initialMode === 'master' ? 'master' : 'seminar'
      });
    }
  };

  const enrollAfterGatewayVerification = async (
    token: string,
    gateway: 'paystack' | 'flutterwave' | 'opay',
    reference: string
  ) => {
    const enrollRes = await fetch(getBackendUrl('/api/class-groups/enroll'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        minutesPerDay,
        daysCount,
        classTime,
        currency: activeCurrencyCode,
        mode: initialMode === 'master' ? 'master' : 'seminar',
        gateway,
        reference,
        studentName: studentName.trim() || user?.displayName || 'JAMB Student',
        studentPhone: studentPhone.trim()
      })
    });
    const { data: enrollData, rawText: enrollRaw } = await readResponseSafely(enrollRes);
    if (!enrollRes.ok || !enrollData?.success || !enrollData?.code) {
      throw new Error(
        extractErrorMessage(
          enrollData ?? enrollRaw,
          'Payment was verified, but class grouping failed. Please contact support with your reference.'
        )
      );
    }

    clearTrackedPaymentReference(reference);
    await finalizeJambPaymentSuccess({
      reference,
      code: enrollData.code,
      groupId: enrollData.groupId,
      classLabel: enrollData.classLabel,
      usedMethod: gateway === 'paystack' ? 'paystack' : 'other'
    });
  };

  const validateBeforePay = (): boolean => {
    setPayError(null);
    if (minutesPerDay === null || daysCount === null || classTime === null || !selectedGroupMeta) {
      const missing: string[] = [];
      if (minutesPerDay === null) missing.push('Hours Per Day');
      if (daysCount === null) missing.push('Number of Days');
      if (classTime === null) missing.push('Class Time');
      setPayError(`Please select ${missing.join(', ')} before you pay.`);
      return false;
    }
    if (!studentName.trim()) {
      setPayError('Please enter your full name.');
      return false;
    }
    if (!studentPhone.trim() || studentPhone.replace(/\D/g, '').length < 7) {
      setPayError('Please enter your phone number.');
      return false;
    }
    if (!auth.currentUser) {
      setPayError('Please sign in first to complete your payment.');
      return false;
    }
    return true;
  };

  const handleWalletPayNow = async () => {
    if (!validateBeforePay() || !auth.currentUser) return;
    const canCoverInActive = walletBalance !== null && walletBalance >= displayAmount;
    const canCoverInNgn = activeCurrencyCode !== 'NGN' && ngnWalletBalance !== null && ngnWalletBalance >= baseNgnAmount;

    if (walletBalance !== null && !canCoverInActive && !canCoverInNgn) {
      setPayError(
        `Wallet balance (${currencyMeta.symbol}${walletBalance.toLocaleString()}) is less than ${formattedDisplayAmount}. Tap "Pay with Paystack Instead" below or fund your wallet.`
      );
      return;
    }

    setPayStep('processing');
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/class-groups/pay-wallet'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          minutesPerDay,
          daysCount,
          classTime,
          currency: activeCurrencyCode,
          mode: initialMode === 'master' ? 'master' : 'seminar',
          studentName: studentName.trim(),
          studentPhone: studentPhone.trim()
        })
      });
      const { data, rawText } = await readResponseSafely(res);
      if (!res.ok || !data?.success) {
        throw new Error(extractErrorMessage(data ?? rawText, 'Wallet payment failed.'));
      }
      if (typeof data.newBalance === 'number') {
        if (data.currency === 'NGN') {
          setNgnWalletBalance(data.newBalance);
        }
        if (data.currency === activeCurrencyCode) {
          setWalletBalance(data.newBalance);
        }
      }
      await finalizeJambPaymentSuccess({
        reference: data.reference,
        code: data.code,
        groupId: data.groupId,
        classLabel: data.classLabel,
        usedMethod: 'wallet'
      });
    } catch (err: any) {
      setPayError(extractErrorMessage(err, 'Could not complete Wallet payment.'));
      setPayStep('form');
    }
  };

  const handlePaystackPayNow = async () => {
    if (!validateBeforePay() || !auth.currentUser) return;

    // If user already opened hosted Paystack checkout tab, verify it and assign their class code
    if (hostedCheckout && hostedCheckout.gateway === 'paystack') {
      setPayError(null);
      setPayStep('processing');
      try {
        const token = await auth.currentUser.getIdToken();
        await enrollAfterGatewayVerification(token, 'paystack', hostedCheckout.reference);
      } catch (err: any) {
        setPayError(extractErrorMessage(err, 'Paystack payment is not confirmed yet. Complete payment in the checkout tab first, then tap Verify.'));
        setPayStep('form');
      }
      return;
    }

    setPayStep('processing');
    const paymentRef = `EFD-JAMB-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const customerEmail = (user?.email || auth.currentUser.email || `${auth.currentUser.uid}@efado.com`).trim().toLowerCase();
    const paystackInlineSupportedCurrencies = new Set(['NGN', 'USD', 'GHS', 'ZAR', 'KES']);
    const inlineCurrency = paystackInlineSupportedCurrencies.has(activeCurrencyCode) ? activeCurrencyCode : 'NGN';
    const inlineAmountMinor = Math.round((inlineCurrency === 'NGN' ? baseNgnAmount : displayAmount) * 100);

    try {
      const token = await auth.currentUser.getIdToken();
      const rawKey = (
        import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ||
        (typeof window !== 'undefined' ? (window as any).__PAYSTACK_PUBLIC_KEY__ : '') ||
        ''
      ).trim();
      const pstKey = /^pk_(test|live)_[a-zA-Z0-9_-]+$/.test(rawKey) ? rawKey : '';

      const startHostedPaystackCheckout = async () => {
        const initRes = await fetch(getBackendUrl('/api/class-groups/paystack-initialize'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            minutesPerDay,
            daysCount,
            classTime,
            currency: activeCurrencyCode,
            mode: initialMode === 'master' ? 'master' : 'seminar',
            reference: paymentRef,
            email: customerEmail,
            studentName: studentName.trim(),
            studentPhone: studentPhone.trim(),
          })
        });
        const { data: initData, rawText } = await readResponseSafely(initRes);
        const authUrl = initData?.authorization_url || initData?.data?.authorization_url;
        const initRef = initData?.reference || paymentRef;
        if (!initRes.ok || !authUrl) {
          throw new Error(
            extractErrorMessage(
              initData ?? rawText,
              'Paystack could not initialize checkout. Please try again.'
            )
          );
        }
        try {
          localStorage.setItem(
            'efado_pending_jamb_payment',
            JSON.stringify({
              reference: initRef,
              mode: initialMode,
              seminarTopic,
              minutesPerDay,
              days: daysCount,
              classTime,
              groupId: selectedGroupMeta?.groupId,
              name: studentName.trim(),
              phone: studentPhone.trim(),
              amount: displayAmount,
              currency: activeCurrencyCode
            })
          );
        } catch {}
        trackPendingPaymentReference(initRef, {
          gateway: 'paystack',
          productType: 'SEMINAR',
          buyerEmail: customerEmail,
          buyerPhone: studentPhone.trim(),
        });
        setHostedCheckout({
          gateway: 'paystack',
          reference: initRef,
          url: authUrl,
        });
        setPayStep('form');
      };

      if (!pstKey) {
        await startHostedPaystackCheckout();
        return;
      }

      try {
        await loadPaystackInline();
      } catch {
        await startHostedPaystackCheckout();
        return;
      }

      if (!(window as any).PaystackPop || typeof (window as any).PaystackPop.setup !== 'function') {
        await startHostedPaystackCheckout();
        return;
      }

      try {
        const handler = (window as any).PaystackPop.setup({
          key: pstKey,
          email: customerEmail,
          amount: inlineAmountMinor,
          currency: inlineCurrency,
          ref: paymentRef,
          metadata: {
            userId: auth.currentUser.uid,
            studentName: studentName.trim(),
            studentPhone: studentPhone.trim(),
            mode: initialMode,
            minutesPerDay,
            days: daysCount,
            classTime,
            groupId: selectedGroupMeta?.groupId,
            purpose: initialMode === 'master' ? 'jamb_class_enrollment' : `JAMB Seminar (${selectedGroupMeta?.groupId})`
          },
          callback: (response: any) => {
            void (async () => {
              try {
                const returnedRef = response?.reference || response?.trxref || paymentRef;
                await enrollAfterGatewayVerification(token, 'paystack', returnedRef);
              } catch (cbErr: any) {
                setPayError(extractErrorMessage(cbErr, 'Payment check failed. Please try again.'));
                setPayStep('form');
              }
            })();
          },
          onClose: () => {
            setPayStep('form');
            setPayError('Payment window was closed before finishing.');
          }
        });
        trackPendingPaymentReference(paymentRef, {
          gateway: 'paystack',
          productType: 'SEMINAR',
          buyerEmail: customerEmail,
          buyerPhone: studentPhone.trim(),
        });
        handler.openIframe();
      } catch {
        await startHostedPaystackCheckout();
      }
    } catch (err: any) {
      setPayError(extractErrorMessage(err, 'Could not start Paystack payment.'));
      setPayStep('form');
    }
  };

  const handleOtherGatewayInitialize = async () => {
    if (!validateBeforePay() || !auth.currentUser) return;
    setPayStep('processing');
    try {
      const token = await auth.currentUser.getIdToken();
      if (otherGateway === 'flutterwave') {
        const res = await fetch(getBackendUrl('/api/payments/initialize'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            amount: displayAmount,
            currency: activeCurrencyCode,
            email: user?.email || auth.currentUser.email || `${auth.currentUser.uid}@efado.com`,
            userId: auth.currentUser.uid,
            channel: 'ALL',
            name: studentName.trim(),
            phone: studentPhone.trim()
          })
        });
        const { data, rawText } = await readResponseSafely(res);
        if (!res.ok || !data?.success || !data?.link) {
          throw new Error(extractErrorMessage(data ?? rawText, 'Could not start Flutterwave checkout.'));
        }
        const flwRef = data.tx_ref || data.reference;
        if (flwRef) {
          trackPendingPaymentReference(flwRef, {
            gateway: 'flutterwave',
            productType: 'SEMINAR',
            buyerEmail: user?.email || auth.currentUser.email || '',
            buyerPhone: studentPhone.trim(),
          });
        }
        setHostedCheckout({
          gateway: 'flutterwave',
          reference: flwRef,
          url: data.link
        });
        setPayStep('form');
      } else {
        const domain = typeof window !== 'undefined' ? window.location.origin : 'https://e-fado.com';
        const res = await fetch(getBackendUrl('/api/opay/initialize'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            amount: baseNgnAmount,
            userId: auth.currentUser.uid,
            phone: studentPhone.trim(),
            domain
          })
        });
        const { data, rawText } = await readResponseSafely(res);
        if (!res.ok || !data?.status || !data?.cashierUrl) {
          throw new Error(extractErrorMessage(data ?? rawText, 'Could not start OPay checkout.'));
        }
        setHostedCheckout({
          gateway: 'opay',
          reference: data.reference,
          url: data.cashierUrl
        });
        setPayStep('form');
      }
    } catch (err: any) {
      setPayError(extractErrorMessage(err, 'Could not initialize payment method.'));
      setPayStep('form');
    }
  };

  const handleVerifyOtherCheckout = async () => {
    if (!hostedCheckout || !auth.currentUser || !allThreeSelected || hostedCheckout.gateway === 'paystack') return;
    setPayError(null);
    setPayStep('processing');
    try {
      const token = await auth.currentUser.getIdToken();
      if (hostedCheckout.gateway === 'flutterwave') {
        const res = await fetch(getBackendUrl('/api/payments/verify'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            tx_ref: hostedCheckout.reference,
            amount: displayAmount,
            currency: activeCurrencyCode,
            userId: auth.currentUser.uid
          })
        });
        const { data, rawText } = await readResponseSafely(res);
        if (!res.ok || !data?.success) {
          throw new Error(extractErrorMessage(data ?? rawText, 'Flutterwave payment is not confirmed yet.'));
        }
      } else {
        const params = new URLSearchParams({
          userId: auth.currentUser.uid,
          amount: String(baseNgnAmount)
        });
        const res = await fetch(
          getBackendUrl(`/api/opay/status/${encodeURIComponent(hostedCheckout.reference)}?${params.toString()}`),
          {
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`
            }
          }
        );
        const { data, rawText } = await readResponseSafely(res);
        if (!res.ok || !data?.status) {
          throw new Error(extractErrorMessage(data ?? rawText, 'OPay payment is not confirmed yet.'));
        }
      }
      await enrollAfterGatewayVerification(token, hostedCheckout.gateway, hostedCheckout.reference);
    } catch (err: any) {
      setPayError(extractErrorMessage(err, 'Could not verify payment yet.'));
      setPayStep('form');
    }
  };

  const handlePayNowClick = () => {
    if (paymentMethod === 'wallet') {
      void handleWalletPayNow();
    } else if (paymentMethod === 'paystack') {
      void handlePaystackPayNow();
    } else if (hostedCheckout) {
      void handleVerifyOtherCheckout();
    } else {
      void handleOtherGatewayInitialize();
    }
  };

  const handleActivateSeminarCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setVoucherError(null);

    const cleanName = studentName.trim();
    const cleanPhone = studentPhone.trim();
    const cleanCode = voucherCodeInput.trim().toUpperCase();

    if (!cleanName) {
      setVoucherError('Please enter your Full Name.');
      return;
    }
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 7) {
      setVoucherError('Please enter a valid Phone Number.');
      return;
    }
    if (!cleanCode) {
      setVoucherError('Please enter your Seminar Code (e.g. EFADO-30M-8AM-8854).');
      return;
    }

    setVoucherActivating(true);
    try {
      const idToken = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;

      const res = await fetch(getBackendUrl('/api/seminar-manager/activate-voucher'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          code: cleanCode,
          email: user?.email || auth.currentUser?.email || '',
          userId: user?.uid || auth.currentUser?.uid || 'guest',
        }),
      });
      const { data: json, rawText } = await readResponseSafely(res);
      if (!res.ok || !json?.success || !json?.record) {
        setVoucherError(extractErrorMessage(json || rawText, 'Invalid code'));
        return;
      }

      const rec = json.record as SeminarAccessCodeRecord;
      setMinutesPerDay(rec.minutesPerDay);
      setDaysCount(rec.days);
      setClassTime(rec.classTime as ClassTimeValue);
      setIssuedCode(rec.code);
      setIssuedGroupId(rec.groupId);
      setIssuedClassLabel(rec.classLabel);
      setIssuedSemRecord(rec);
      setIssuedSemSchedule((json.schedule as SeminarScheduleRecord | null) || null);
      setIssuedSemTimeLock((json.timeLock as SeminarTimeLockResult | null) || null);

      const passRecord = {
        code: rec.code,
        groupId: rec.groupId,
        classLabel: rec.classLabel,
        hoursToken: rec.hoursToken,
        hoursLabel: rec.hoursLabel,
        timeToken: rec.classTime,
        timeLabel: rec.timeLabel,
        classTime: rec.classTime,
        name: cleanName,
        studentName: cleanName,
        phone: cleanPhone,
        studentPhone: cleanPhone,
        email: rec.studentEmail || user?.email || '',
        userId: rec.userId || user?.uid || 'guest',
        paid: true,
        source: 'voucher' as const,
        voucherStatus: 'Used' as const,
        mode: 'seminar' as const,
        seminarTopic: rec.seminarTopic || `${rec.classLabel} (${seminarTopic})`,
        minutesPerDay: rec.minutesPerDay,
        days: rec.days,
        amount: rec.amount,
        amountNgn: rec.amountNgn,
        currency: rec.currency || 'NGN',
        paymentMethod: 'voucher',
        reference: rec.paymentReference,
        status: rec.status || 'WAIT_FOR_SCHEDULE',
        createdAt: rec.createdAt || new Date().toISOString(),
        usedAt: rec.usedAt || new Date().toISOString(),
        expiresAt: json.expiresAt || new Date(Date.now() + Math.max(1, rec.days) * 24 * 60 * 60 * 1000).toISOString(),
      };

      try {
        const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        const existingArr = Array.isArray(list) ? list.filter((x: any) => x?.code !== rec.code) : [];
        localStorage.setItem(SEMINAR_PASSES_STORAGE_KEY, JSON.stringify([passRecord, ...existingArr]));
      } catch {
        // Ignore storage error
      }

      if (onPaymentSuccess) {
        onPaymentSuccess({
          code: rec.code,
          name: cleanName,
          phone: cleanPhone,
          amount: rec.amount,
          currency: rec.currency || 'NGN',
          minutesPerDay: rec.minutesPerDay,
          days: rec.days,
          classTime: rec.classTime as ClassTimeValue,
          groupId: rec.groupId,
          classLabel: rec.classLabel,
          paymentMethod: 'voucher',
          reference: rec.paymentReference,
          mode: 'seminar',
        });
      }

      setHostedCheckout(null);
      setPayError(null);
      setVoucherError(null);
      setPayStep('success');
    } catch (err: any) {
      setVoucherError(err?.message || 'Could not activate seminar code right now. Please try again.');
    } finally {
      setVoucherActivating(false);
    }
  };

  const durationLabel = selectedGroupMeta?.hoursLabel || (minutesPerDay ? `${minutesPerDay} Mins` : 'Pick Hours');
  const timeSlotLabel = selectedGroupMeta?.timeLabel || 'Pick Time';

  if (payStep === 'success') {
      return (
        <div className="fixed inset-0 z-[130] bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] flex flex-col overflow-y-auto">
          <div className="flex-1 w-full max-w-md mx-auto px-5 py-8 flex flex-col items-center justify-center text-center">
            <div className="w-full bg-white rounded-[2rem] border border-sky-100 p-6 sm:p-8 shadow-lg space-y-5">
              <div className="w-20 h-20 rounded-full border-4 border-[#10B981] bg-emerald-50 flex items-center justify-center mx-auto">
                <Check className="w-10 h-10 text-[#10B981] stroke-[3]" />
              </div>

              <div>
                <h1 className="text-3xl font-black text-[#0F9D58] leading-tight">
                  Payment
                  <br />
                  Successful!
                </h1>
                <p className="text-sm font-bold text-[#0A1D4E] mt-2">
                  Payment Successful. Your Class Code is {issuedCode}. You are in {issuedClassLabel}.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-[#D6B15E] bg-[#FFF8E6] px-4 py-5 space-y-2">
                <p className="text-xs font-extrabold tracking-wider text-[#6B5B35] uppercase">
                  YOUR CLASS CODE:
                </p>
                <p className="text-2xl sm:text-3xl font-black text-[#0A1D4E] tracking-wide">
                  {issuedCode}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCEBFF] text-[#0066F5] text-xs font-black">
                    <span>Group ID: {issuedGroupId}</span>
                  </div>
                  {timeSlotLabel && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0A4D2E] text-xs font-black">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Class Time: {timeSlotLabel}</span>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                Save this code to enter class ({durationLabel} · {timeSlotLabel} · {daysCount} {daysCount === 1 ? 'Day' : 'Days'})
              </p>

              {/* Additive SMS/WhatsApp & Schedule Status for the single unified EFADO-[Hours]-[Time]-[Number] code */}
              {issuedSemRecord && (
                <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-4 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#0066F5]">
                      SMS / WhatsApp &amp; Schedule Status
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(issuedCode || issuedSemRecord.code).catch(() => {});
                        setCopiedSemCode(true);
                        setTimeout(() => setCopiedSemCode(false), 2000);
                      }}
                      className="px-2 py-1 rounded-lg bg-white border border-sky-200 text-[11px] font-black text-[#0A1D4E] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedSemCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSemCode ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 text-center">
                    {issuedSemRecord.hoursLabel} · {issuedSemRecord.days} {issuedSemRecord.days === 1 ? 'Day' : 'Days'} · {issuedSemRecord.timeLabel} ·{' '}
                    <span className="text-amber-800">
                      {issuedSemSchedule ? `${issuedSemSchedule.date} (${issuedSemSchedule.displayTimeRange})` : 'Wait for Schedule Date'}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={issuedSemRecord.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black text-center"
                    >
                      Send to WhatsApp
                    </a>
                    <a
                      href={issuedSemRecord.smsUrl}
                      className="py-2 px-3 rounded-xl bg-[#0A1D4E] hover:bg-slate-800 text-white text-xs font-black text-center"
                    >
                      Send via SMS
                    </a>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowSchedulePopup(true)}
                className="w-full min-h-[48px] py-3 px-5 rounded-2xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <Calendar className="w-4 h-4 text-[#FDE047]" />
                <span>Click to See Your Schedule</span>
              </button>

              {initialMode === 'master' && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <p className="text-xs sm:text-sm font-bold text-emerald-900">
                    Master Exam is now unlocked for you!
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(issuedCode);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2500);
                }}
                className="w-full min-h-[50px] py-3 px-5 rounded-2xl border-2 border-[#0066F5] bg-white hover:bg-sky-50 text-[#0066F5] text-base font-black flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {copiedCode ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-base font-black shadow-md transition-all cursor-pointer"
              >
                Go Back Home
              </button>
            </div>
          </div>

          <SeminarSchedulePopup
            open={showSchedulePopup}
            onClose={() => setShowSchedulePopup(false)}
            initialRecord={issuedSemRecord}
            initialSchedule={issuedSemSchedule}
            initialTimeLock={issuedSemTimeLock}
            lookupCode={issuedSemRecord?.code || issuedCode || undefined}
          />
        </div>
      );
    }

    const walletHasEnough =
      walletBalance !== null &&
      pricingInfo !== null &&
      (walletBalance >= displayAmount ||
        (activeCurrencyCode !== 'NGN' && ngnWalletBalance !== null && ngnWalletBalance >= baseNgnAmount));

    return (
      <div className="fixed inset-0 z-[130] bg-gradient-to-b from-[#DFF1FF] via-[#EEF7FF] to-[#E2F2FF] text-[#0A1D4E] flex flex-col overflow-y-auto">
        <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-1 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/90 border border-sky-200 text-[#0A1D4E] hover:bg-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <CurrencySelector allowedCodes={Object.keys(JAMB_SUPPORTED_CURRENCIES)} />
        </header>

        <main className="flex-1 w-full max-w-lg mx-auto px-4 sm:px-5 py-4 flex flex-col justify-center">
          <div className="bg-white rounded-[2rem] border border-sky-100 p-5 sm:p-7 shadow-lg space-y-5">
            <div className="text-center">
              <h1 className="text-2xl sm:text-3xl font-black text-[#0A1D4E] leading-tight">
                {initialMode === 'master' ? 'Pay For JAMB Master Exam' : 'Pay For JAMB Seminar'}
              </h1>
              {initialMode === 'seminar' && (
                <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
                  {seminarTopic} · {seminarDate} · {seminarTeacher}
                </p>
              )}
            </div>

            {initialMode === 'seminar' && (
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setPayTab('online');
                    setVoucherError(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    payTab === 'online'
                      ? 'bg-[#0066F5] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay Online</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayTab('voucher');
                    setPayError(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    payTab === 'voucher'
                      ? 'bg-[#4B00B5] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  <Ticket className="w-4 h-4" />
                  <span>Enter Seminar Code</span>
                </button>
              </div>
            )}

            {initialMode !== 'seminar' || payTab === 'online' ? (
              <>
            {/* MANDATORY 3 PRE-PAYMENT SELECTORS */}
            <div className="space-y-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
              {/* (A) Hours Per Day */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-extrabold text-[#0A1D4E]">
                    (A) Hours Per Day <span className="text-rose-600">*</span>
                  </label>
                  <span className="text-[11px] font-bold text-[#0066F5]">
                    {minutesPerDay !== null ? durationLabel : 'Required'}
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                  {CLASS_HOURS_OPTIONS.map((opt) => (
                    <button
                      key={opt.minutes}
                      type="button"
                      onClick={() => {
                        setMinutesPerDay(opt.minutes);
                        setPayError(null);
                      }}
                      className={`py-2 px-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        minutesPerDay === opt.minutes
                          ? 'bg-[#0066F5] border-[#0066F5] text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* (B) Number of Days */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-extrabold text-[#0A1D4E]">
                    (B) Number of Days <span className="text-rose-600">*</span>
                  </label>
                  <span className="text-[11px] font-bold text-[#0066F5]">
                    {daysCount !== null ? `${daysCount} ${daysCount === 1 ? 'Day' : 'Days'}` : 'Required'}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {CLASS_DAYS_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setDaysCount(d);
                        setPayError(null);
                      }}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        daysCount === d
                          ? 'bg-[#0066F5] border-[#0066F5] text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                      }`}
                    >
                      {d} {d === 1 ? 'Day' : 'Days'}
                    </button>
                  ))}
                </div>
              </div>

              {/* (C) Class Time */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-extrabold text-[#0A1D4E]">
                    (C) Class Time <span className="text-rose-600">*</span>
                  </label>
                  <span className="text-[11px] font-bold text-[#0066F5]">
                    {classTime !== null ? timeSlotLabel : 'Required'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {CLASS_TIME_OPTIONS.map((slot) => (
                    <button
                      key={slot.value}
                      type="button"
                      onClick={() => {
                        setClassTime(slot.value);
                        setPayError(null);
                      }}
                      className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        classTime === slot.value
                          ? 'bg-[#0066F5] border-[#0066F5] text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Automatic Group Preview */}
              <div className="rounded-xl bg-white border border-sky-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">Automatic Class Group:</span>
                {selectedGroupMeta ? (
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#DCEBFF] text-[#0066F5] text-xs font-black">
                    {selectedGroupMeta.groupId}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-amber-700">
                    Pick Hours &amp; Time above
                  </span>
                )}
              </div>
            </div>

            {/* Total Amount Box */}
            <div className="rounded-2xl bg-[#DCEBFF] px-5 py-4 text-center space-y-1">
              <p className="text-xs font-extrabold tracking-wider text-[#26467A] uppercase">
                TOTAL AMOUNT TO PAY
              </p>
              <p className="text-3xl sm:text-4xl font-black text-[#0A1D4E] tabular-nums">
                {formattedDisplayAmount}
              </p>
              {allThreeSelected && selectedGroupMeta ? (
                <p className="text-xs font-bold text-[#26467A]">
                  {selectedGroupMeta.hoursLabel} × {daysCount} {daysCount === 1 ? 'Day' : 'Days'} · {selectedGroupMeta.timeLabel}
                </p>
              ) : (
                <p className="text-xs font-bold text-[#26467A]">
                  Select (A) Hours, (B) Days &amp; (C) Class Time to unlock Pay
                </p>
              )}
            </div>

            {/* Student Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="080..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
              </div>
            </div>

            {/* 3 Payment Methods: Wallet Balance, Paystack, Other Methods */}
            <div className="space-y-2.5">
              <p className="text-sm font-black text-[#0A1D4E] text-center">Choose Payment Method</p>

              <div className="grid grid-cols-1 gap-2">
                {/* (A) Wallet Balance */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('wallet');
                    setHostedCheckout(null);
                    setPayError(null);
                  }}
                  className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'wallet'
                      ? 'border-[#0066F5] bg-sky-50 shadow-sm'
                      : 'border-slate-300 bg-slate-50 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#0A1D4E] leading-tight">
                        Wallet Balance
                      </p>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        Available:{' '}
                        <span className="font-black text-emerald-700">
                          {loadingWallet
                            ? 'Loading...'
                            : `${currencyMeta.symbol}${(walletBalance ?? 0).toLocaleString(undefined, {
                                maximumFractionDigits: 2
                              })}`}
                        </span>
                      </p>
                    </div>
                  </div>
                  {paymentMethod === 'wallet' && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0066F5] text-white text-[10px] font-black">
                      Selected
                    </span>
                  )}
                </button>

                {/* (B) Paystack */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('paystack');
                    setHostedCheckout(null);
                    setPayError(null);
                  }}
                  className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'paystack'
                      ? 'border-[#0066F5] bg-sky-50 shadow-sm'
                      : 'border-slate-300 bg-slate-50 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#0066F5] flex items-center justify-center shrink-0">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#0A1D4E] leading-tight">
                        Paystack (Card / Transfer / Bank)
                      </p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        Instant verification via Paystack
                      </p>
                    </div>
                  </div>
                  {paymentMethod === 'paystack' && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0066F5] text-white text-[10px] font-black">
                      Selected
                    </span>
                  )}
                </button>

                {/* (C) Other Methods */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('other');
                    setPayError(null);
                  }}
                  className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                    paymentMethod === 'other'
                      ? 'border-[#0066F5] bg-sky-50 shadow-sm'
                      : 'border-slate-300 bg-slate-50 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#4B00B5] flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#0A1D4E] leading-tight">
                        Other Methods (Flutterwave / OPay)
                      </p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        Global cards, USSD, or OPay transfer
                      </p>
                    </div>
                  </div>
                  {paymentMethod === 'other' && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0066F5] text-white text-[10px] font-black">
                      Selected
                    </span>
                  )}
                </button>
              </div>

              {paymentMethod === 'wallet' && pricingInfo && walletBalance !== null && !walletHasEnough && (
                <div className="px-3.5 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold space-y-2">
                  <p>
                    Your {activeCurrencyCode} Wallet Balance ({currencyMeta.symbol}{walletBalance.toLocaleString()}) is below {formattedDisplayAmount}.
                    {activeCurrencyCode !== 'NGN' && ngnWalletBalance !== null && (
                      <span> (Main NGN Wallet: ₦{ngnWalletBalance.toLocaleString()} / Needed: ₦{baseNgnAmount.toLocaleString()})</span>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('paystack');
                      setHostedCheckout(null);
                      setPayError(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0066F5] hover:bg-[#0052CC] text-white text-xs font-black cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Pay with Paystack Instead</span>
                  </button>
                </div>
              )}

              {paymentMethod === 'paystack' && hostedCheckout && hostedCheckout.gateway === 'paystack' && (
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 space-y-2.5">
                  <p className="text-xs font-bold text-[#0A1D4E]">
                    Step 1: Open Paystack checkout in a new tab and complete payment. Step 2: Tap Verify Payment &amp; Get Class Code below.
                  </p>
                  <a
                    href={hostedCheckout.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open PAYSTACK Checkout</span>
                  </a>
                </div>
              )}

              {paymentMethod === 'other' && (
                <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-3 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOtherGateway('flutterwave');
                        setHostedCheckout(null);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        otherGateway === 'flutterwave'
                          ? 'bg-[#4B00B5] text-white border-[#4B00B5]'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      Flutterwave
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOtherGateway('opay');
                        setHostedCheckout(null);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        otherGateway === 'opay'
                          ? 'bg-[#10B981] text-white border-[#10B981]'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      OPay
                    </button>
                  </div>

                  {hostedCheckout && (
                    <div className="rounded-xl bg-white border border-purple-200 p-3 space-y-2">
                      <p className="text-xs font-bold text-[#0A1D4E]">
                        Step 1: Open {hostedCheckout.gateway.toUpperCase()} checkout and complete payment.
                        Step 2: Tap Verify &amp; Get Class Code below.
                      </p>
                      <a
                        href={hostedCheckout.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] text-white text-xs font-black flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open {hostedCheckout.gateway.toUpperCase()} Checkout</span>
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {payError && (
              <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {payError}
              </div>
            )}

            <button
              type="button"
              disabled={payStep === 'processing' || !allThreeSelected}
              onClick={handlePayNowClick}
              className="w-full min-h-[54px] py-3.5 px-6 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] disabled:bg-slate-300 disabled:text-slate-600 text-white text-base sm:text-lg font-black tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {payStep === 'processing'
                ? 'Processing Payment...'
                : !allThreeSelected
                  ? 'SELECT HOURS, DAYS & TIME TO PAY'
                  : paymentMethod === 'wallet'
                    ? `PAY ${formattedDisplayAmount} FROM WALLET`
                    : hostedCheckout && hostedCheckout.gateway === (paymentMethod === 'paystack' ? 'paystack' : otherGateway)
                      ? 'VERIFY PAYMENT & GET CLASS CODE'
                      : `PAY ${formattedDisplayAmount} NOW`}
            </button>

            <ManualVerifyPaymentBar
              variant="checkout"
              productType="SEMINAR"
              defaultReference={hostedCheckout?.reference || ''}
              email={user?.email}
              phone={studentPhone.trim() || undefined}
              compact
              onVerified={(res) => {
                if (res?.ok && (res?.classCode || res?.pin)) {
                  const code = String(res.classCode || res.pin);
                  const grp = String(res.groupId || selectedGroupMeta?.groupId || 'CLASS');
                  const lbl = String(res.classLabel || selectedGroupMeta?.classLabel || 'EFADO Class');
                  setIssuedCode(code);
                  setIssuedGroupId(grp);
                  setIssuedClassLabel(lbl);
                  setHostedCheckout(null);
                  setPayError(null);
                  setPayStep('success');
                }
              }}
            />
              </>
            ) : (
              <form onSubmit={handleActivateSeminarCode} className="space-y-4">
                <div className="rounded-2xl border-2 border-purple-200 bg-purple-50/70 p-4 text-center space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider text-[#4B00B5]">
                    Have a Seminar Code from a Vendor / Agent?
                  </p>
                  <p className="text-xs font-semibold text-slate-600">
                    Enter your name, phone number, and your <span className="font-mono font-bold text-[#0A1D4E]">EFADO-...</span> code to unlock your class group and schedule instantly.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => {
                        setStudentName(e.target.value);
                        setVoucherError(null);
                      }}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#4B00B5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="tel"
                      value={studentPhone}
                      onChange={(e) => {
                        setStudentPhone(e.target.value);
                        setVoucherError(null);
                      }}
                      placeholder="e.g. 08012345678"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#4B00B5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Seminar Code <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={voucherCodeInput}
                      onChange={(e) => {
                        setVoucherCodeInput(e.target.value.toUpperCase());
                        setVoucherError(null);
                      }}
                      placeholder="e.g. EFADO-30M-8AM-8854"
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck={false}
                      className="w-full px-3.5 py-3 rounded-xl border-2 border-purple-300 bg-white font-mono text-sm sm:text-base font-black tracking-wide text-[#0A1D4E] uppercase focus:outline-none focus:border-[#4B00B5]"
                    />
                  </div>
                </div>

                {voucherError && (
                  <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{voucherError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={voucherActivating}
                  className="w-full min-h-[54px] py-3.5 px-6 rounded-2xl bg-[#4B00B5] hover:bg-[#3A008F] disabled:bg-slate-300 disabled:text-slate-600 text-white text-base font-black tracking-wide shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  {voucherActivating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>ACTIVATING CODE...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>ACTIVATE SEMINAR CODE</span>
                    </>
                  )}
                </button>

                <p className="text-[11px] font-semibold text-slate-500 text-center">
                  Your code automatically puts you in its matching Hours, Days, and Class Time group.
                </p>
              </form>
            )}
          </div>
        </main>
      </div>
  );
};

const JambAgentPortalInner: React.FC<{ onClose: () => void; user: UserProfile }> = ({ onClose, user }) => {
  const portalContainerRef = useRef<HTMLDivElement>(null);
  // Operator / Agent states
  const [isAgentConsole, setIsAgentConsole] = useState(true);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  
  // Commissions variables
  const [withdrawnCommissions, setWithdrawnCommissions] = useState(() => {
    const saved = localStorage.getItem('efado_jamb_withdrawn_commissions');
    return saved ? parseFloat(saved) : 0;
  });

  // Candidate DB State
  const [candidates, setCandidates] = useState<any[]>(() => {
    const saved = localStorage.getItem('efado_jamb_center_candidates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return DEFAULT_CANDIDATES;
  });

  // Active workspace candidate state
  const [candidateState, setCandidateState] = useState<any>(() => {
    return DEFAULT_CANDIDATES[0];
  });

  // Sync candidateState with currently selectedCandidateId and candidates list
  useEffect(() => {
    if (selectedCandidateId) {
      const found = candidates.find(c => c.id === selectedCandidateId);
      if (found) {
        setCandidateState(found);
      }
    }
  }, [selectedCandidateId, candidates]);

  // Sync candidates to LocalStorage
  useEffect(() => {
    localStorage.setItem('efado_jamb_center_candidates', JSON.stringify(candidates));
  }, [candidates]);

  // Real-time Cloud Synchronization using Firebase Firestore if logged in
  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'jamb_candidates'),
      where('operatorId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const list = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      if (list.length > 0) {
        setCandidates(list);
        localStorage.setItem('efado_jamb_center_candidates', JSON.stringify(list));
      } else {
        // Seed database
        for (const cand of DEFAULT_CANDIDATES) {
          try {
            const { setDoc, doc } = await import('firebase/firestore');
            await setDoc(doc(db, 'jamb_candidates', cand.id), {
              ...cand,
              operatorId: auth.currentUser!.uid
            });
          } catch (err) {
            console.error("Error seeding default candidates to Firestore:", err);
          }
        }
      }
    });

    return () => unsubscribe();
  }, [auth.currentUser]);

  // Unified update state handler which syncs both local list and Firestore
  const updateState = async (fields: Partial<typeof candidateState>) => {
    setCandidateState((prev: any) => {
      const updated = { ...prev, ...fields };

      // Update in local candidates array
      setCandidates(curr => {
        const idx = curr.findIndex(c => c.id === updated.id);
        if (idx > -1) {
          const next = [...curr];
          next[idx] = updated;
          localStorage.setItem('efado_jamb_center_candidates', JSON.stringify(next));

          // Sync to Cloud
          if (auth.currentUser) {
            updateDoc(doc(db, 'jamb_candidates', updated.id), fields as any).catch(err => {
              console.error("Firestore update sync error:", err);
            });
          }
          return next;
        }
        return curr;
      });

      return updated;
    });
  };

  // Add a brand new candidate to database
  const addNewCandidate = async (name: string, nin: string, phone: string, examType: string) => {
    const brandNew = {
      id: "cand_" + Math.random().toString(36).substring(2, 11),
      fullName: name.toUpperCase(),
      nin: nin || "",
      ninVerified: !!nin,
      profileCode: "",
      profileCodeGenerated: false,
      epin: "",
      epinSerial: "",
      epinPurchased: false,
      phone: phone || "",
      phoneCorrected: false,
      email: name.toLowerCase().replace(/\s+/g, ".") + "@gmail.com",
      examType: examType || "UTME",
      registered: false,
      primaryInstitution: "UNIVERSITY OF LAGOS (UNILAG)",
      primaryCourse: "COMPUTER SCIENCE",
      subjects: ["ENGLISH LANGUAGE", "MATHEMATICS", "PHYSICS", "CHEMISTRY"],
      oLevelUploaded: false,
      oLevelBoard: "WAEC",
      oLevelYear: "2025",
      oLevelResults: [
        { subject: "ENGLISH LANGUAGE", grade: "C5" },
        { subject: "MATHEMATICS", grade: "B3" },
        { subject: "PHYSICS", grade: "B3" },
        { subject: "CHEMISTRY", grade: "C4" },
        { subject: "CIVIC EDUCATION", grade: "B2" }
      ],
      regSlipPrinted: false,
      examSlipPrinted: false,
      examDate: "APRIL 18, 2026",
      examTime: "07:00 AM",
      examVenue: "EFADO DIGITAL COGNITIVE CBT CENTRE, ZONE A, IKEJA, LAGOS",
      examSeat: "SEAT-084",
      mockExamTaken: false,
      mockExamScore: 0,
      resultChecked: false,
      utmeScore: 0,
      emailLinked: false,
      originalResultPrinted: false,
      courseChanged: false,
      dataCorrected: false,
      capsStatus: "pending",
      letterPrinted: false,
      emailCorrected: false,
      regularized: false,
      createdAt: new Date().toISOString()
    };

    setCandidates(curr => {
      const next = [brandNew, ...curr];
      localStorage.setItem('efado_jamb_center_candidates', JSON.stringify(next));
      return next;
    });

    if (auth.currentUser) {
      try {
        const { setDoc, doc } = await import('firebase/firestore');
        await setDoc(doc(db, 'jamb_candidates', brandNew.id), {
          ...brandNew,
          operatorId: auth.currentUser.uid
        });
      } catch (err) {
        console.error("Error creating candidate in Firestore:", err);
      }
    }

    setSuccessMsg(`Candidate ${name.toUpperCase()} successfully enrolled in CBT database!`);
  };

  // Delete candidate from database
  const deleteCandidate = async (candId: string) => {
    const name = candidates.find(c => c.id === candId)?.fullName || "Candidate";
    setCandidates(curr => {
      const next = curr.filter(c => c.id !== candId);
      localStorage.setItem('efado_jamb_center_candidates', JSON.stringify(next));
      return next;
    });

    if (auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'jamb_candidates', candId));
      } catch (err) {
        console.error("Error deleting candidate from Firestore:", err);
      }
    }

    setSuccessMsg(`Candidate ${name} successfully removed from CBT records.`);
  };

  // Commissions mapping for the 18 phases
  const calculateCandidateCommissions = (c: any) => {
    let earned = 0;
    if (c.ninVerified) earned += 200;
    if (c.profileCodeGenerated) earned += 200;
    if (c.epinPurchased) earned += 500;
    if (c.registered) earned += 800;
    if (c.oLevelUploaded) earned += 400;
    if (c.regSlipPrinted) earned += 200;
    if (c.examSlipPrinted) earned += 200;
    if (c.mockExamTaken) earned += 300;
    if (c.resultChecked) earned += 200;
    if (c.emailLinked) earned += 200;
    if (c.originalResultPrinted) earned += 400;
    if (c.courseChanged) earned += 500;
    if (c.dataCorrected) earned += 500;
    if (c.capsStatus === 'accepted') earned += 300;
    if (c.letterPrinted) earned += 500;
    if (c.emailCorrected) earned += 300;
    if (c.regularized) earned += 1500;
    return earned;
  };

  // Aggregated Commissions stats
  const totalCommissions = candidates.reduce((sum, c) => sum + calculateCandidateCommissions(c), 0);
  const availableCommissions = totalCommissions - withdrawnCommissions;

  // Withdraw commissions to master wallet
  const withdrawCommissions = () => {
    if (availableCommissions <= 0) {
      setError("No available commissions to withdraw at this moment.");
      return;
    }
    const amountToWithdraw = availableCommissions;
    const newWithdrawn = withdrawnCommissions + amountToWithdraw;
    setWithdrawnCommissions(newWithdrawn);
    localStorage.setItem('efado_jamb_withdrawn_commissions', String(newWithdrawn));

    const newBal = walletBalance + amountToWithdraw;
    setWalletBalance(newBal);
    localStorage.setItem('efado_simulated_balance', String(newBal));
    setSuccessMsg(`Commissions of ₦${amountToWithdraw.toLocaleString()} successfully withdrawn and credited to your master EFADO wallet!`);
  };

  const [activeTab, setActiveTab] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  // Error and transaction feedback
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [thankYouData, setThankYouData] = useState<{ amount: number; productName: string; referenceId: string; } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Simulated or Active wallet balance
  const [walletBalance, setWalletBalance] = useState(() => {
    const saved = localStorage.getItem('efado_simulated_balance');
    return saved ? parseFloat(saved) : (user.depositWallet || user.playerWallet || 45000);
  });

  const spendWallet = async (amount: number): Promise<boolean> => {
    const currentBalance = user.depositWallet !== undefined ? user.depositWallet : walletBalance;
    if (currentBalance < amount) {
      setError(`Insufficient wallet funds. Required: ₦${amount.toLocaleString()}. Current Balance: ₦${currentBalance.toLocaleString()}`);
      return false;
    }
    
    try {
      if (auth.currentUser && user.depositWallet !== undefined) {
        const { increment } = await import('firebase/firestore');
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          depositWallet: increment(-amount)
        });
        
        await addDoc(collection(db, 'transactions'), {
          userId: auth.currentUser.uid,
          type: 'jamb_fee',
          amount: amount,
          currency: 'NGN',
          status: 'completed',
          purpose: 'JAMB Service Payment',
          description: `Paid ₦${amount.toLocaleString()} for online JAMB processing services.`,
          timestamp: new Date()
        });
      } else {
        const newBal = walletBalance - amount;
        setWalletBalance(newBal);
        localStorage.setItem('efado_simulated_balance', String(newBal));
      }
      return true;
    } catch (err: any) {
      setError(`Payment processing error: ${err.message}`);
      return false;
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Chronological 18-service metadata
  const services = [
    // Phase 1: Pre-Registration & Profile Setup
    { id: 'nin_verify', phase: 1, title: 'NIN Verification', desc: 'Validate 11-digit NIN with National NIMC Servers before registrations.', icon: Fingerprint, requiredKey: null, doneKey: 'ninVerified' },
    { id: 'profile_code', phase: 1, title: 'Profile Code Creation', desc: 'Initialize candidate profile code command by linking NIN to 55019 or 66019 cellular protocols.', icon: Smartphone, requiredKey: 'ninVerified', doneKey: 'profileCodeGenerated' },
    { id: 'epin_procure', phase: 1, title: 'JAMB e-Pin Procurement', desc: 'Purchase official 2026 e-PIN registry codes via wallet or bank.', icon: CreditCard, requiredKey: 'profileCodeGenerated', doneKey: 'epinPurchased' },
    { id: 'phone_correction', phase: 1, title: 'Used Phone Correction / Update', desc: 'Recover or swap lost or broken mobile lines linked to profile code.', icon: RefreshCw, requiredKey: 'profileCodeGenerated', doneKey: 'phoneCorrected' },

    // Phase 2: Registration & Data Upload
    { id: 'jamb_reg', phase: 2, title: 'JAMB CBT Center Registration', desc: 'Configure institution and course priorities online. Note: Biometric finger scan must be completed physically at an accredited JAMB CBT center to finalize.', icon: Users, requiredKey: 'epinPurchased', doneKey: 'registered' },
    { id: 'result_upload', phase: 2, title: 'O-Level Result CAPS Upload', desc: 'Upload WAEC/NECO/NABTEB subject arrays to the central mainframe.', icon: Database, requiredKey: 'registered', doneKey: 'oLevelUploaded' },
    { id: 'reg_slip', phase: 2, title: 'Print Registration Confirmation Slip', desc: 'Generate official, security-embossed receipt of candidate choices.', icon: FileText, requiredKey: 'registered', doneKey: 'regSlipPrinted' },

    // Phase 3: Examination & Results
    { id: 'exam_slip', phase: 3, title: 'Print Examination venue Slip', desc: 'Acquire venue allocations, seat assignments, date, and batch times.', icon: Printer, requiredKey: 'regSlipPrinted', doneKey: 'examSlipPrinted' },
    { id: 'mock_exam', phase: 3, title: 'Participate in UTME Mock CBT', desc: 'Solve preparatory questions and estimate actual academic score.', icon: Compass, requiredKey: 'examSlipPrinted', doneKey: 'mockExamTaken' },
    { id: 'result_check', phase: 3, title: 'UTME Result Checking Gateway', desc: 'Query examination database boards to view dynamic scoring breakdowns.', icon: Award, requiredKey: 'examSlipPrinted', doneKey: 'resultChecked' },
    { id: 'email_linking', phase: 3, title: 'Email Profile Linking Protocol', desc: 'Connect secure email address to profile code to validate CAPS entry.', icon: Mail, requiredKey: 'resultChecked', doneKey: 'emailLinked' },
    { id: 'original_result', phase: 3, title: 'Print Original Result Slip', desc: 'Vend standard premium results containing photographic identification.', icon: FileSearch, requiredKey: 'emailLinked', doneKey: 'originalResultPrinted' },

    // Phase 4: Post-UTME, Admissions & Corrections
    { id: 'change_course', phase: 4, title: 'Change Course or Institution', desc: 'Permute choice listings or shift institutions post-result publication.', icon: RefreshCw, requiredKey: 'resultChecked', doneKey: 'courseChanged' },
    { id: 'data_correction', phase: 4, title: 'Bio-Data Correction Suite', desc: 'Rectify typographic errors in names, state of origin, gender, or DoB.', icon: CheckSquare, requiredKey: 'resultChecked', doneKey: 'dataCorrected' },
    { id: 'caps_monitor', phase: 4, title: 'JAMB CAPS Status Command Centre', desc: 'Log in to central CAPS to accept or decline university admission offers.', icon: ShieldCheck, requiredKey: 'emailLinked', doneKey: 'capsStatusAccepted' }, // will evaluate custom
    { id: 'admission_letter', phase: 4, title: 'Print JAMB Admission Letter', desc: 'Acquire colored admission validation letter required for clearance.', icon: Award, requiredKey: 'capsStatusAccepted', doneKey: 'letterPrinted' },
    { id: 'email_update', phase: 4, title: 'Linked Email Correction & Update', desc: 'Fix misspelled or broken linked email structures safely.', icon: Mail, requiredKey: 'emailLinked', doneKey: 'emailCorrected' },
    { id: 'regularization', phase: 4, title: 'Admission Regularization (Late Application)', desc: 'Register direct university approvals onto the mainframe records.', icon: CheckSquare, requiredKey: 'ninVerified', doneKey: 'regularized' }
  ];

  // Simple Mock Test Engine (Phase 3)
  const mockQuestions = [
    { q: "Which Nigerian body is responsible for managing tertiary admissions?", options: ["WAEC", "NECO", "JAMB", "NUC"], ans: "JAMB" },
    { q: "What is the maximum obtainable score in a single JAMB UTME examination?", options: ["200", "300", "400", "500"], ans: "400" },
    { q: "How many subject combinations are compulsory for a standard UTME candidate?", options: ["3", "4", "5", "6"], ans: "4" },
    { q: "Which subject is strictly compulsory for ALL UTME candidates regardless of courses?", options: ["Mathematics", "English Language", "General Paper", "Civic Education"], ans: "English Language" },
    { q: "What does the abbreviation NIMC represent?", options: ["National Information Center", "National Identity Management Commission", "Nigerian Intellectual Council", "National Immigration Management Cell"], ans: "National Identity Management Commission" }
  ];
  const [mockIndex, setMockIndex] = useState(0);
  const [mockScore, setMockScore] = useState(0);

  if (thankYouData) {
    return (
      <ThankYouPage
        user={user}
        amount={thankYouData.amount}
        productName={thankYouData.productName}
        referenceId={thankYouData.referenceId}
        paymentMethod="EFADO Active Processing Wallet"
        onClose={() => setThankYouData(null)}
        onJoinWebinar={() => {
          setThankYouData(null);
          alert('Welcome! Rerouting to Active Academic Coaching Webinar room on EFADO ecosystem...');
        }}
        onLaunchCBT={() => {
          setThankYouData(null);
          alert('Initializing exam engines... Preparing mock UTME test arrays.');
        }}
      />
    );
  }

  return (
    <div ref={portalContainerRef} className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md p-2 md:p-6 flex items-center justify-center overflow-y-auto font-sans">
      <InternalScrollController containerRef={portalContainerRef} label="JAMB Portal Nav" />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-6xl bg-slate-900 border border-white/5 rounded-[2rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row h-full max-h-[92vh] md:h-[80vh]"
      >
        
        {/* Glow rings */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

        {isAgentConsole ? (
          <div className="flex-grow flex flex-col h-full overflow-hidden">
            {/* Master Console Header */}
            <div className="p-5 md:p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-950/40 shrink-0">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-white uppercase tracking-tight italic">EFADO GLOBAL COGNITIVE JAMB PORTAL</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Connecting Candidates Globally • Online Registration & Academic Processing</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase font-black tracking-wider flex items-center gap-1.5 animate-pulse">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> System Live
                </span>
                <button 
                  onClick={onClose}
                  className="p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Container */}
            <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-6">
              
              {/* Feedback messages */}
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-200 text-[10px] rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="font-black uppercase tracking-wider">{error}</span>
                  <button onClick={() => setError(null)} className="ml-auto text-rose-400 hover:text-rose-200 uppercase text-[9px] font-black">Dismiss</button>
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-[10px] rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-black uppercase tracking-wider">{successMsg}</span>
                  <button onClick={() => setSuccessMsg(null)} className="ml-auto text-emerald-400 hover:text-emerald-200 uppercase text-[9px] font-black">Dismiss</button>
                </div>
              )}

              {/* Efado Global Candidate Connection Banner */}
              <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-indigo-500/10 p-5 rounded-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <span className="text-[8px] bg-indigo-500/15 text-indigo-300 font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono border border-indigo-500/15 select-none">
                    Efado Global Connectivity Suite
                  </span>
                  <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
                    <Globe className="w-4 h-4 text-indigo-400 animate-spin" /> Connecting Candidates Globally
                  </h3>
                  <p className="text-[10px] text-slate-300 font-semibold leading-relaxed">
                    This global platform is created to render JAMB registration activities, process profiles, and enable candidates all over the globe to submit details and pay online. Candidates do not need to physically visit the office except for the mandatory biometric thumbprint, which can be done at any accredited JAMB CBT center.
                  </p>
                </div>
                <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-xl flex items-center gap-2.5 shrink-0 self-start md:self-auto select-none">
                  <Fingerprint className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <div className="font-mono">
                    <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">Thumbprint Step</p>
                    <p className="text-[9px] font-bold text-white uppercase">Accredited CBT Center Only</p>
                  </div>
                </div>
              </div>

              {/* Bento Stats row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Stat 1: Active Wallet */}
                <div className="p-4 bg-slate-900 border border-white/5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/20 transition-all relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-all" />
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-widest">Active Processing Wallet</span>
                    <span className="text-2xl font-black text-white block mt-1">₦{(user.depositWallet !== undefined ? user.depositWallet : walletBalance).toLocaleString()}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button 
                      onClick={async () => {
                        if (auth.currentUser && user.depositWallet !== undefined) {
                          const { increment } = await import('firebase/firestore');
                          await updateDoc(doc(db, 'users', auth.currentUser.uid), {
                            depositWallet: increment(25000)
                          });
                          setSuccessMsg("₦25,000 successfully deposited to your Efado Wallet!");
                        } else {
                          const newBal = walletBalance + 25000;
                          setWalletBalance(newBal);
                          localStorage.setItem('efado_simulated_balance', String(newBal));
                          setSuccessMsg("₦25,000 successfully loaded to your Processing Wallet!");
                        }
                      }}
                      className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border border-white/5 hover:border-white/10 cursor-pointer"
                    >
                      Refill Balance
                    </button>
                  </div>
                </div>

                {/* Stat 2: Available Commissions */}
                <div className="p-4 bg-slate-900 border border-white/5 rounded-2xl flex flex-col justify-between hover:border-emerald-500/20 transition-all relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all" />
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-widest">Accrued Commissions</span>
                    <span className="text-2xl font-black text-emerald-400 block mt-1">₦{availableCommissions.toLocaleString()}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button 
                      onClick={withdrawCommissions}
                      disabled={availableCommissions <= 0}
                      className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-slate-950 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Credit to Wallet
                    </button>
                  </div>
                </div>

                {/* Stat 3: Enrolled Candidates */}
                <div className="p-4 bg-slate-900 border border-white/5 rounded-2xl flex flex-col justify-between hover:border-violet-500/20 transition-all relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-violet-500/5 rounded-full blur-xl group-hover:bg-violet-500/10 transition-all" />
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-widest">Candidates Processed</span>
                    <span className="text-2xl font-black text-white block mt-1">{candidates.length}</span>
                  </div>
                  <div className="mt-4 text-[9px] text-slate-400 uppercase font-bold tracking-wider">
                    {candidates.filter(c => c.registered).length} Profiles Ready (Phase 2)
                  </div>
                </div>

                {/* Stat 4: Admission Status */}
                <div className="p-4 bg-slate-900 border border-white/5 rounded-2xl flex flex-col justify-between hover:border-pink-500/20 transition-all relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-pink-500/5 rounded-full blur-xl group-hover:bg-pink-500/10 transition-all" />
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-widest">Admissions Approved</span>
                    <span className="text-2xl font-black text-white block mt-1">
                      {candidates.filter(c => c.capsStatus === 'accepted').length} Accepted
                    </span>
                  </div>
                  <div className="mt-4 text-[9px] text-slate-400 uppercase font-bold tracking-wider">
                    {candidates.filter(c => c.resultChecked).length} UTME Results Loaded
                  </div>
                </div>

              </div>

              {/* Add Candidate Form Panel */}
              <div className="p-5 bg-slate-950/60 border border-white/5 rounded-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <Plus className="w-4 h-4 text-indigo-400" />
                  <span className="text-[11px] font-black uppercase tracking-wider text-white">Register New Candidate Online</span>
                </div>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const name = fd.get('fullName') as string;
                    const nin = fd.get('nin') as string;
                    const phone = fd.get('phone') as string;
                    const examType = fd.get('examType') as string;
                    
                    if (!name) {
                      setError("Candidate's Full Name is required to enroll them.");
                      return;
                    }
                    if (nin && nin.length !== 11) {
                      setError("National Identification Number (NIN) must be exactly 11 digits.");
                      return;
                    }
                    
                    addNewCandidate(name, nin, phone, examType);
                    e.currentTarget.reset();
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end text-xs"
                >
                  <div>
                    <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Candidate Full Name</label>
                    <input 
                      type="text" 
                      name="fullName"
                      placeholder="e.g. ADEBIYI BOLAJI" 
                      required
                      className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-black"
                    />
                  </div>
                  <div>
                    <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">National Identity Number (NIN)</label>
                    <input 
                      type="text" 
                      name="nin"
                      placeholder="11-digit NIN (optional)" 
                      maxLength={11}
                      className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Phone Number</label>
                    <input 
                      type="text" 
                      name="phone"
                      placeholder="Candidate's Mobile" 
                      className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-mono"
                    />
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Exam Type</label>
                      <select 
                        name="examType"
                        className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-mono font-bold"
                      >
                        <option value="UTME">UTME</option>
                        <option value="DE">DIRECT ENTRY (DE)</option>
                      </select>
                    </div>
                    <button 
                      type="submit"
                      className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase rounded-lg text-[10px] tracking-wider transition-all h-[42px] cursor-pointer"
                    >
                      Process Candidate
                    </button>
                  </div>
                </form>
              </div>

              {/* Candidates Records Database Table */}
              <div className="border border-white/5 rounded-2xl overflow-hidden bg-slate-950/20">
                <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-950/40 shrink-0">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-white">Global Candidates Registry</span>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    {/* Simple Search Input */}
                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text" 
                        placeholder="Search Candidate Name or NIN..."
                        id="cbtSearchInput"
                        onChange={(e) => {
                          const val = e.target.value.toLowerCase();
                          const rows = document.querySelectorAll('.candidate-db-row');
                          rows.forEach((row: any) => {
                            const name = row.getAttribute('data-name')?.toLowerCase() || '';
                            const nin = row.getAttribute('data-nin')?.toLowerCase() || '';
                            if (name.includes(val) || nin.includes(val)) {
                              row.style.display = '';
                            } else {
                              row.style.display = 'none';
                            }
                          });
                        }}
                        className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-white/5 rounded-xl text-[10px] text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/5 bg-slate-950/60 text-slate-400 font-black uppercase tracking-wider text-[8.5px]">
                        <th className="p-4">Candidate Profile</th>
                        <th className="p-4">Identity Verification</th>
                        <th className="p-4">Lifecycle Status</th>
                        <th className="p-4">Center Commissions</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {candidates.map((cand) => {
                        const earnedComm = calculateCandidateCommissions(cand);
                        
                        // Compute current status badge
                        let statusBadge = "Phase 1: Pre-Reg";
                        let statusColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                        if (cand.capsStatus === 'accepted') {
                          statusBadge = "Phase 4: CAPS Accepted";
                          statusColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                        } else if (cand.resultChecked) {
                          statusBadge = "Phase 3: Score Verified";
                          statusColor = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
                        } else if (cand.registered) {
                          statusBadge = "Phase 2: Registered";
                          statusColor = "bg-violet-500/10 text-violet-400 border-violet-500/20";
                        }

                        return (
                          <tr 
                            key={cand.id} 
                            className="candidate-db-row hover:bg-white/5 transition-colors"
                            data-name={cand.fullName}
                            data-nin={cand.nin}
                          >
                            <td className="p-4">
                              <div>
                                <span className="font-black text-white block">{cand.fullName}</span>
                                <span className="text-[10px] text-slate-400 block mt-0.5">{cand.email}</span>
                                <span className="text-[9px] text-slate-500 font-mono block mt-0.5">ID: {cand.id}</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${cand.ninVerified ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wide">NIN: {cand.nin || 'Not Verified'}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${cand.profileCodeGenerated ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wide">Code: {cand.profileCode || 'Not Created'}</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <div>
                                <span className={`inline-block px-2 py-0.5 border rounded uppercase font-black tracking-widest text-[8px] ${statusColor}`}>
                                  {statusBadge}
                                </span>
                                <span className="text-[10px] text-slate-400 block mt-1 font-medium">{cand.primaryInstitution?.slice(0, 24)}...</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <div>
                                <span className="font-black text-emerald-400 block text-xs">₦{earnedComm.toLocaleString()}</span>
                                <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-widest">accrued</span>
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end items-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedCandidateId(cand.id);
                                    setIsAgentConsole(false);
                                  }}
                                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Manage Candidate
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Are you sure you want to delete ${cand.fullName}?`)) {
                                      deleteCandidate(cand.id);
                                    }
                                  }}
                                  className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/10 hover:border-rose-500/20 rounded-lg transition-all cursor-pointer"
                                  title="Delete Record"
                                >
                                  <Trash className="w-3.5 h-3.5" />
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

            </div>
          </div>
        ) : (
          <>
            {/* Sidebar Left: Timeline Nav */}
            <div className="w-full md:w-1/4 bg-slate-950/60 p-5 md:p-6 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between overflow-y-auto">
          <div>
            <button 
              onClick={() => {
                setIsAgentConsole(true);
                setSelectedCandidateId(null);
                setSelectedServiceId(null);
                setError(null);
                setSuccessMsg(null);
              }}
              className="w-full flex items-center justify-center gap-2 mb-6 px-4 py-3 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-wider border border-white/5 transition-all cursor-pointer shadow-lg hover:shadow-indigo-500/5 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 text-indigo-400" /> Cancel & Go Back
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-white uppercase tracking-tight italic">JAMB Lifecycle Hub</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">National Admission Console</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-900/60 rounded-xl border border-white/5 mb-5 flex justify-between items-center text-xs">
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">EFADO wallet</span>
                <span className="text-white font-black">₦{walletBalance.toLocaleString()}</span>
              </div>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-black tracking-widest animate-pulse">active vault</span>
            </div>

            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mb-3">Chronological Phases</span>
            <div className="space-y-2">
              {[
                { id: 1, label: 'Phase 1: Pre-Registration', desc: 'NIN, profile codes, pins' },
                { id: 2, label: 'Phase 2: Data & Registration', desc: 'Biometrics, uploads, choices' },
                { id: 3, label: 'Phase 3: Exam & Scoring', desc: 'Mock quiz, results, links' },
                { id: 4, label: 'Phase 4: Admissions & CAPS', desc: 'CAPS approvals, modifications' },
              ].map((phase) => {
                const isActive = activeTab === phase.id;
                return (
                  <button
                    key={phase.id}
                    onClick={() => {
                      setActiveTab(phase.id as any);
                      setSelectedServiceId(null);
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      isActive 
                        ? 'bg-indigo-600/10 border-indigo-500/40 text-white shadow-md shadow-indigo-600/5' 
                        : 'bg-transparent border-transparent text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-tight block">{phase.label}</span>
                      <span className="text-[9px] text-slate-500 block uppercase tracking-wider mt-0.5">{phase.desc}</span>
                    </div>
                    {isActive && <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 hidden md:block text-[9px] font-mono text-slate-500">
            <span>SECURE SYSTEM EMBED PRO</span>
            <span className="text-emerald-400 flex items-center gap-1 mt-0.5"><ShieldCheck className="w-3.5 h-3.5" /> 256-BIT MAINFRAME CRYPTO ACTIVED</span>
          </div>
        </div>

        {/* Workspace Central / Right */}
        <div className="flex-1 p-5 md:p-8 flex flex-col justify-between overflow-y-auto">
          
          {/* Header */}
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/5 shrink-0">
            <div>
              {selectedServiceId ? (
                <button 
                  onClick={() => {
                    setSelectedServiceId(null);
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-all font-black uppercase tracking-widest text-[10px]"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to service menu
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
                  <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest">
                    SYSTEM_LIFECYCLE_GATEWAY_v3.4
                  </span>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  setIsAgentConsole(true);
                  setSelectedCandidateId(null);
                  setSelectedServiceId(null);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" /> Agent Console
              </button>
              <button 
                onClick={onClose}
                className="p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Core dynamic body */}
          <div className="flex-grow flex flex-col">
            
            {/* Feedback elements */}
            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-200 text-[10px] rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span className="font-extrabold uppercase tracking-wide leading-tight">{error}</span>
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-[10px] rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span className="font-extrabold uppercase tracking-wide leading-tight">{successMsg}</span>
              </div>
            )}

            {!selectedServiceId ? (
              // View 1: Service Menu for Active Phase
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-black text-white uppercase italic">Phase {activeTab} Interactive Service Hub</h3>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-0.5">Select any process sequence to initialize secure online candidate registration, payments and processing.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {services
                    .filter(s => s.phase === activeTab)
                    .map((service) => {
                      const Icon = service.icon;
                      
                      // Calculate prerequisite state
                      let isLocked = false;
                      if (service.requiredKey) {
                        if (service.requiredKey === 'capsStatusAccepted') {
                          isLocked = candidateState.capsStatus !== 'accepted';
                        } else {
                          isLocked = !candidateState[service.requiredKey];
                        }
                      }
                      
                      // Calculate completed state
                      const isDone = service.id === 'caps_monitor' 
                        ? candidateState.capsStatus === 'accepted' || candidateState.capsStatus === 'rejected'
                        : !!candidateState[service.doneKey as any];

                      return (
                        <div
                          key={service.id}
                          onClick={() => {
                            if (isLocked) {
                              setError(`System Node Locked! You must successfully execute prior lifecycle tasks first.`);
                              return;
                            }
                            setError(null);
                            setSuccessMsg(null);
                            setSelectedServiceId(service.id);
                          }}
                          className={`p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all relative overflow-hidden group cursor-pointer ${
                            isLocked 
                              ? 'bg-slate-950/20 border-white/5 opacity-50 cursor-not-allowed' 
                              : isDone
                                ? 'bg-indigo-950/10 border-indigo-500/30 hover:border-indigo-500/50 shadow-lg shadow-indigo-600/5'
                                : 'bg-slate-950/40 border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5 ${
                            isDone 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                              : isLocked 
                                ? 'bg-slate-950 border-white/5 text-slate-600' 
                                : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                          }`}>
                            {isLocked ? <Lock className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                          </div>

                          <div className="flex-1 space-y-0.5">
                            <span className="text-xs font-black text-white uppercase block group-hover:text-indigo-300 transition-colors">
                              {service.title}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-semibold leading-relaxed">
                              {service.desc}
                            </span>

                            <div className="pt-2 flex items-center gap-1.5">
                              {isDone ? (
                                <span className="text-[8px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase tracking-wider">completed</span>
                              ) : isLocked ? (
                                <span className="text-[8px] font-black text-slate-500 bg-slate-950 border border-white/5 px-2 py-0.5 rounded uppercase tracking-wider">node locked</span>
                              ) : (
                                <span className="text-[8px] font-black text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded uppercase tracking-wider">ready for execution</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ) : (
              // View 2: Active Service Form / Interactive Component
              <div className="flex-grow flex flex-col justify-between">
                
                {/* 1. NIN Verification */}
                {selectedServiceId === 'nin_verify' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">NIN Verification Protocol</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Validate database credentials against National NIMC server records.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4">
                      <div>
                        <label className="text-[9px] font-black text-indigo-400 block uppercase mb-1.5 tracking-wider">Candidate 11-Digit NIN</label>
                        <input 
                          type="text"
                          maxLength={11}
                          placeholder="e.g. 10293847561"
                          value={candidateState.nin}
                          onChange={(e) => updateState({ nin: e.target.value.replace(/\D/g, '') })}
                          className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-xs font-mono outline-none focus:border-indigo-500 text-white tracking-widest"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (candidateState.nin.length !== 11) {
                            setError('NIN code must be exactly 11 digits to execute database validations.');
                            return;
                          }
                          setLoading(true);
                          setTimeout(() => {
                            setLoading(false);
                            updateState({ ninVerified: true });
                            setSuccessMsg('NIN Credentials successfully validated with NIMC database arrays.');
                          }, 1500);
                        }}
                        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                      >
                        Verify with NIMC Mainframe
                      </button>
                    </div>

                    {candidateState.ninVerified && (
                      <div className="p-4 bg-slate-950 border border-emerald-500/20 rounded-2xl space-y-3 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
                        <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest block">NIMC VERIFIED CANDIDATE PROFILE</span>
                        <div className="grid grid-cols-2 gap-4 text-xs font-bold uppercase text-slate-300">
                          <div>
                            <span className="text-[8px] text-slate-500 block">candidate name</span>
                            <span className="text-white font-extrabold">{candidateState.fullName || 'CHIDI OLUWASEUN'}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 block">date of birth</span>
                            <span className="text-white font-mono">APRIL 15, 2007</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 block">state of origin</span>
                            <span className="text-white font-extrabold">LAGOS STATE</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 block">gender</span>
                            <span className="text-white">MALE</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Profile Code Creation */}
                {selectedServiceId === 'profile_code' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Profile Code Creation (SMS Gateway)</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Initialize candidate profile code command by linking NIN to 55019 or 66019 cellular protocols.</p>
                    </div>

                    <div className="p-5 bg-slate-950 rounded-2xl border border-white/5 space-y-4 max-w-sm mx-auto">
                      <span className="text-[8.5px] font-black text-indigo-400 uppercase tracking-widest block text-center">CANDIDATE SMS PORTAL GATEWAY</span>
                      
                      <div className="bg-slate-900 rounded-xl p-4 space-y-3 h-48 flex flex-col justify-between border border-white/5">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[9px] font-black text-slate-400">TO: 55019</span>
                          <span className="text-[9px] font-mono text-slate-500">CELLULAR-SECURE</span>
                        </div>
                        
                        <div className="flex-grow flex flex-col justify-end space-y-2 text-[10px]">
                          {candidateState.profileCodeGenerated && (
                            <>
                              <div className="self-end bg-indigo-600 text-white p-2 rounded-xl rounded-tr-none font-bold uppercase tracking-wider max-w-[80%]">
                                NIN {candidateState.nin}
                              </div>
                              <div className="self-start bg-slate-950 text-slate-300 p-2 border border-white/5 rounded-xl rounded-tl-none font-semibold uppercase tracking-wide max-w-[80%]">
                                Profile Code generated: <span className="text-white font-black font-mono select-all">55019A12BC</span>. tie this to your 2026 E-pin procurement.
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setLoading(true);
                          setTimeout(() => {
                            setLoading(false);
                            updateState({ profileCode: '55019A12BC', profileCodeGenerated: true });
                            setSuccessMsg('Official Profile Code Generated via cell networks.');
                          }, 1200);
                        }}
                        disabled={candidateState.profileCodeGenerated}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        {candidateState.profileCodeGenerated ? 'Profile Code Generated' : 'Command Profile SMS'}
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. JAMB e-Pin Procurement */}
                {selectedServiceId === 'epin_procure' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">JAMB e-PIN Procurement</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Purchase application access code tied directly to candidate profile parameters.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-[8px] font-mono text-slate-400 uppercase block">CANDIDATE PROFILE CODE</span>
                          <span className="text-white font-mono font-black">{candidateState.profileCode}</span>
                        </div>
                        <div>
                          <span className="text-[8px] font-mono text-slate-400 uppercase block">EXAMINATION DISPATCH</span>
                          <span className="text-white font-extrabold">{candidateState.examType === 'UTME' ? 'JAMB UTME 2026' : 'DIRECT ENTRY'}</span>
                        </div>
                      </div>

                      <div className="border-t border-white/5 pt-3">
                        <span className="text-[8px] font-mono text-indigo-400 uppercase block">fee distribution</span>
                        <div className="flex justify-between text-xs text-slate-300 font-bold mt-1 uppercase">
                          <span>jamb e-PIN & syllabus literature:</span>
                          <span className="text-white font-mono">₦5,700</span>
                        </div>
                      </div>

                      <button
                        onClick={async () => {
                          if (await spendWallet(5700)) {
                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                              const refId = `EFD_EPIN_${Math.floor(100000 + Math.random() * 900000)}`;
                              updateState({ 
                                epinPurchased: true,
                                epin: `EPIN-${Math.floor(100000 + Math.random() * 900000)}-UTME`,
                                epinSerial: `SER-${Math.floor(100000000 + Math.random() * 900000000)}`
                              });
                              setSuccessMsg('JAMB Registration e-PIN bought successfully.');
                              setThankYouData({
                                amount: 5700,
                                productName: 'JAMB UTME Registration e-PIN & Syllabus Literature',
                                referenceId: refId
                              });
                            }, 1500);
                          }
                        }}
                        disabled={candidateState.epinPurchased}
                        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        {candidateState.epinPurchased ? 'e-PIN Already Procured' : 'Authorize ₦5,700 Payment'}
                      </button>

                      {candidateState.epinPurchased && (
                        <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-2 text-xs">
                          <div className="flex justify-between font-bold">
                            <span className="text-[8px] text-slate-400 uppercase">OFFICIAL REGISTRATION E-PIN</span>
                            <span className="text-emerald-400 uppercase">validated</span>
                          </div>
                          <span className="text-lg font-mono font-black text-white block select-all tracking-wider">{candidateState.epin}</span>
                          <div className="text-[8.5px] text-slate-400 font-mono">SERIAL: {candidateState.epinSerial}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. Used Phone Correction */}
                {selectedServiceId === 'phone_correction' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Phone Number Correction Suite</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Request cellular number correction or swapping protocol for communications.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="space-y-3">
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Old Phone Number</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 08031234567"
                            className="w-full px-3 py-2 bg-slate-900 border border-white/5 rounded-lg outline-none focus:border-indigo-500" 
                          />
                        </div>
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 uppercase tracking-widest block mb-1">New Phone Number</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 08129384756"
                            className="w-full px-3 py-2 bg-slate-900 border border-white/5 rounded-lg outline-none focus:border-indigo-500" 
                          />
                        </div>
                      </div>

                      <button
                        onClick={async () => {
                          if (await spendWallet(1000)) {
                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                              updateState({ phoneCorrected: true });
                              setSuccessMsg('Linked Profile Phone Number swap authenticated across systems.');
                            }, 1200);
                          }
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Authorize Swap Protocol (₦1,000)
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. JAMB CBT Center Registration */}
                {selectedServiceId === 'jamb_reg' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">JAMB CBT Center Biometrics & Course Setup</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Initialize candidate course layout and prepare physical biometric details.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">First Choice Institution</label>
                          <select 
                            value={candidateState.primaryInstitution}
                            onChange={(e) => updateState({ primaryInstitution: e.target.value })}
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                          >
                            <option>UNIVERSITY OF LAGOS (UNILAG)</option>
                            <option>UNIVERSITY OF IBADAN (UI)</option>
                            <option>OBAFEMI AWOLOWO UNIVERSITY (OAU)</option>
                            <option>UNIVERSITY OF NIGERIA, NSUKKA (UNN)</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Course of Choice</label>
                          <select 
                            value={candidateState.primaryCourse}
                            onChange={(e) => updateState({ primaryCourse: e.target.value })}
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                          >
                            <option>COMPUTER SCIENCE</option>
                            <option>MEDICINE & SURGERY</option>
                            <option>LAW</option>
                            <option>MECHANICAL ENGINEERING</option>
                          </select>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-900 rounded-xl border border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-[8px] font-mono text-slate-400 uppercase block">SUBJECTS ALLOCATION</span>
                          <span className="text-white font-extrabold text-[10px] block mt-0.5">{candidateState.subjects.join(' + ')}</span>
                        </div>
                        <span className="text-[8px] text-indigo-400 uppercase font-black tracking-wider">validated standard</span>
                      </div>

                      <div className="p-4 bg-slate-900/40 rounded-xl border border-white/5 text-center space-y-3">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider block">Biometrics Capture Nodes</span>
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => {
                              setLoading(true);
                              setTimeout(() => {
                                setLoading(false);
                                updateState({ registered: true });
                                setSuccessMsg('Online pre-registration profile is complete! Candidate can physically thumbprint at any accredited JAMB CBT center.');
                              }, 1500);
                            }}
                            className="px-6 py-3 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 rounded-xl flex items-center gap-2 font-black text-[10px] uppercase tracking-wider text-indigo-400 hover:text-white transition-all cursor-pointer"
                          >
                            <Fingerprint className="w-5 h-5" /> Confirm Pre-Registration & Payments Completed
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. O-Level Result CAPS Upload */}
                {selectedServiceId === 'result_upload' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">O-Level Result Upload Protocol</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Inject validated examination grades (WAEC/NECO/NABTEB) into CAPS Mainframe.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Exam Body</label>
                          <select 
                            value={candidateState.oLevelBoard}
                            onChange={(e) => updateState({ oLevelBoard: e.target.value })}
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                          >
                            <option>WAEC</option>
                            <option>NECO</option>
                            <option>NABTEB</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Exam Year</label>
                          <input 
                            type="text" 
                            value={candidateState.oLevelYear}
                            onChange={(e) => updateState({ oLevelYear: e.target.value })}
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-slate-900 rounded-xl border border-white/5">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest block mb-2">Subject Grade Matrix</span>
                        <div className="grid grid-cols-5 gap-1.5 font-mono text-[9px] text-slate-300">
                          {candidateState.oLevelResults.map((r, i) => (
                            <div key={i} className="p-1.5 bg-slate-950 border border-white/5 rounded text-center">
                              <span className="block truncate text-slate-500 uppercase">{r.subject.substring(0, 7)}</span>
                              <span className="font-extrabold text-indigo-400 text-xs block mt-0.5">{r.grade}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setLoading(true);
                          setTimeout(() => {
                            setLoading(false);
                            updateState({ oLevelUploaded: true });
                            setSuccessMsg('O-Level qualifications uploaded and linked on CAPS mainframe databases.');
                          }, 1400);
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Transmit Dossier to CAPS Mainframe
                      </button>
                    </div>
                  </div>
                )}

                {/* 7. Print Registration Confirmation Slip */}
                {selectedServiceId === 'reg_slip' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Registration Confirmation Slip Printing</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Generate security-embossed receipt verification slip.</p>
                    </div>

                    <div className="p-4 bg-white text-slate-900 rounded-2xl border shadow-inner font-mono text-[10px] space-y-4 max-w-lg mx-auto">
                      <div className="flex justify-between items-center border-b-2 border-slate-900 pb-2">
                        <span className="font-bold text-xs uppercase">JAMB 2026 REGISTRATION SLIP</span>
                        <span className="font-bold text-[8px] bg-slate-200 border border-slate-900 px-1 py-0.5 rounded">ORIGINAL RECEIPT</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[7.5px] text-slate-500 block uppercase font-bold">candidate name</span>
                          <span className="font-black text-slate-900 text-xs uppercase">{candidateState.fullName}</span>
                        </div>
                        <div>
                          <span className="text-[7.5px] text-slate-500 block uppercase font-bold">registration code</span>
                          <span className="font-black text-slate-900 text-xs font-mono">{candidateState.epin || 'UTME-2026-PENDING'}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-300 pt-2 space-y-1">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-bold">institution choices</span>
                        <div className="text-[9px] font-bold">1ST CHOICE: {candidateState.primaryInstitution}</div>
                        <div className="text-[9px] font-bold">PROGRAMME: {candidateState.primaryCourse}</div>
                      </div>

                      <button
                        onClick={() => {
                          updateState({ regSlipPrinted: true });
                          setSuccessMsg('Registration Slip sent to system PDF drivers and archived.');
                        }}
                        className="w-full py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Download Registration Confirmation PDF
                      </button>
                    </div>
                  </div>
                )}

                {/* 8. Print Examination venue Slip */}
                {selectedServiceId === 'exam_slip' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Examination Venue Slip Printing</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Acquire official allocations, dates, time matrices, and security seat codes.</p>
                    </div>

                    <div className="p-4 bg-white text-slate-900 rounded-2xl border shadow-inner font-mono text-[10px] space-y-4 max-w-lg mx-auto">
                      <div className="flex justify-between items-center border-b-2 border-slate-900 pb-2">
                        <span className="font-bold text-xs uppercase">UTME EXAMINATION VENUE SLIP</span>
                        <span className="font-bold text-[8px] bg-slate-200 border border-slate-900 px-1 py-0.5 rounded">EXAM ADMITTANCE</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[7.5px] text-slate-500 block uppercase font-bold">assigned center</span>
                          <span className="font-black text-slate-900 text-[9px] uppercase block leading-snug">{candidateState.examVenue}</span>
                        </div>
                        <div>
                          <span className="text-[7.5px] text-slate-500 block uppercase font-bold">examination date & time</span>
                          <span className="font-black text-slate-900 block font-mono uppercase">{candidateState.examDate}</span>
                          <span className="font-black text-slate-900 block font-mono">{candidateState.examTime}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-300 pt-2 grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[7.5px] text-slate-500 block uppercase font-bold">seat number</span>
                          <span className="font-bold text-slate-900 text-xs font-mono">{candidateState.examSeat}</span>
                        </div>
                        <div>
                          <span className="text-[7.5px] text-slate-500 block uppercase font-bold">dossier code</span>
                          <span className="font-bold text-slate-900 font-mono text-xs">{candidateState.profileCode}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          updateState({ examSlipPrinted: true });
                          setSuccessMsg('Admittance Slip validated. Print drivers initialized.');
                        }}
                        className="w-full py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Download Admittance Slip PDF
                      </button>
                    </div>
                  </div>
                )}

                {/* 9. Participate in UTME Mock CBT */}
                {selectedServiceId === 'mock_exam' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Interactive preparatory Mock CBT</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Solve 5 preparatory general questions to estimate and predict actual scores.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      {mockIndex < mockQuestions.length ? (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase">
                            <span>Question {mockIndex + 1} of {mockQuestions.length}</span>
                            <span className="text-indigo-400">Mock Engine Active</span>
                          </div>

                          <div className="p-4 bg-slate-900 rounded-xl border border-white/5 font-extrabold uppercase text-white leading-relaxed">
                            {mockQuestions[mockIndex].q}
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            {mockQuestions[mockIndex].options.map((opt, i) => (
                              <button
                                key={i}
                                onClick={() => {
                                  if (opt === mockQuestions[mockIndex].ans) {
                                    setMockScore(prev => prev + 1);
                                  }
                                  if (mockIndex + 1 === mockQuestions.length) {
                                    const finalMockPercentage = ((mockScore + (opt === mockQuestions[mockIndex].ans ? 1 : 0)) / mockQuestions.length) * 400;
                                    updateState({ 
                                      mockExamTaken: true,
                                      mockExamScore: finalMockPercentage,
                                      utmeScore: Math.round(finalMockPercentage)
                                    });
                                    setSuccessMsg(`Mock Exam Complete! Calculated score prediction: ${Math.round(finalMockPercentage)} / 400.`);
                                  }
                                  setMockIndex(prev => prev + 1);
                                }}
                                className="p-3 bg-slate-900 hover:bg-indigo-600 border border-white/5 hover:border-indigo-500 rounded-xl font-bold uppercase text-slate-300 hover:text-white text-center cursor-pointer transition-all"
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6 space-y-3">
                          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                          <div>
                            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">predicted scoreboard</span>
                            <span className="text-2xl font-black italic text-white block mt-1">{candidateState.utmeScore} / 400</span>
                          </div>
                          <button
                            onClick={() => {
                              setMockIndex(0);
                              setMockScore(0);
                            }}
                            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer"
                          >
                            Restart Mock Simulation
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 10. UTME Result Checking Gateway */}
                {selectedServiceId === 'result_check' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">UTME Result Checking Gateway</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Query dynamic examination servers to access results.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="space-y-2">
                        <label className="text-[8.5px] font-black text-indigo-400 uppercase tracking-widest block">Insert Registration Number / Profile Code</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 55019A12BC" 
                          value={candidateState.profileCode}
                          className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/10 rounded-xl outline-none focus:border-indigo-500 font-mono" 
                          readOnly
                        />
                      </div>

                      <button
                        onClick={() => {
                          setLoading(true);
                          setTimeout(() => {
                            setLoading(false);
                            if (candidateState.utmeScore === 0) {
                              updateState({ utmeScore: 312, resultChecked: true });
                            } else {
                              updateState({ resultChecked: true });
                            }
                            setSuccessMsg('Examination Results checked successfully.');
                          }, 1400);
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Query Results Database
                      </button>

                      {candidateState.resultChecked && (
                        <div className="p-4 bg-slate-900 rounded-xl border border-white/5 text-center space-y-3 font-mono text-[10px] text-slate-300">
                          <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest block">CANDIDATE EXAM MATRIX REPORT</span>
                          <div className="grid grid-cols-2 gap-3 uppercase font-bold text-left">
                            <div className="border-b border-white/5 pb-2">
                              <span>english:</span>
                              <span className="text-white block mt-0.5 font-black">78 / 100</span>
                            </div>
                            <div className="border-b border-white/5 pb-2">
                              <span>mathematics:</span>
                              <span className="text-white block mt-0.5 font-black">84 / 100</span>
                            </div>
                            <div>
                              <span>physics:</span>
                              <span className="text-white block mt-0.5 font-black">75 / 100</span>
                            </div>
                            <div>
                              <span>chemistry:</span>
                              <span className="text-white block mt-0.5 font-black">75 / 100</span>
                            </div>
                          </div>
                          <div className="border-t border-white/5 pt-2 flex justify-between font-black text-xs text-white">
                            <span>TOTAL OBTAINED SCORE:</span>
                            <span className="text-indigo-400 italic font-black">{candidateState.utmeScore || 312} / 400</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 11. Email Profile Linking Protocol */}
                {selectedServiceId === 'email_linking' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Email Profile Linking Protocol</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Connect valid email to profile records to grant access to CAPS panel.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div>
                        <label className="text-[8.5px] font-black text-indigo-400 uppercase tracking-widest block mb-1.5">Candidate Email Address</label>
                        <input 
                          type="email" 
                          placeholder="e.g. candidate@gmail.com" 
                          value={candidateState.email}
                          onChange={(e) => updateState({ email: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/10 rounded-xl outline-none focus:border-indigo-500" 
                        />
                      </div>

                      <button
                        onClick={() => {
                          setLoading(true);
                          setTimeout(() => {
                            setLoading(false);
                            updateState({ emailLinked: true });
                            setSuccessMsg('Secure Email Link code dispatched and validated across channels.');
                          }, 1300);
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Link Email to Profile Code
                      </button>
                    </div>
                  </div>
                )}

                {/* 12. Print Original Result Slip */}
                {selectedServiceId === 'original_result' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Print Original Result Slip</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vend standard original result slip with photographic identification.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      {!candidateState.originalResultPrinted ? (
                        <div className="space-y-3">
                          <p className="text-[9.5px] text-slate-400 uppercase leading-relaxed font-semibold">Generating the Original Result slip containing photographic security identifiers requires a standard service validation fee.</p>
                          <button
                            onClick={async () => {
                              if (await spendWallet(1500)) {
                                setLoading(true);
                                setTimeout(() => {
                                  setLoading(false);
                                  updateState({ originalResultPrinted: true });
                                  setSuccessMsg('Original Result slip vended successfully.');
                                }, 1500);
                              }
                            }}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                          >
                            Pay result generation fee (₦1,500)
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 bg-white text-slate-900 rounded-xl border font-mono text-[9px] space-y-4 max-w-lg mx-auto">
                          <div className="flex justify-between items-center border-b-2 border-slate-900 pb-2">
                            <span className="font-bold text-xs">ORIGINAL UTME RESULT CERTIFICATE</span>
                            <span className="font-bold text-[8px] bg-indigo-100 text-indigo-900 border border-indigo-900 px-1 py-0.5 rounded">PASSPORT VERIFIED</span>
                          </div>

                          <div className="flex gap-4 items-start">
                            <div className="w-16 h-16 bg-slate-200 border-2 border-slate-900 flex items-center justify-center text-slate-500 uppercase font-bold text-[8px] tracking-tighter rounded">
                              PHOTO AVATAR
                            </div>
                            <div className="flex-1 grid grid-cols-2 gap-2 text-[8.5px]">
                              <div>
                                <span className="text-slate-500 block uppercase font-bold text-[7px]">candidate name</span>
                                <span className="font-black text-slate-900 uppercase block">{candidateState.fullName}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block uppercase font-bold text-[7px]">registration number</span>
                                <span className="font-black text-slate-900 font-mono block">{candidateState.epin}</span>
                              </div>
                            </div>
                          </div>

                          <div className="border-t border-slate-300 pt-2 grid grid-cols-4 gap-2 text-center text-slate-800">
                            <div className="p-1 bg-slate-100 rounded">
                              <span className="block font-bold">ENG</span>
                              <span className="block font-black text-xs text-slate-900">78</span>
                            </div>
                            <div className="p-1 bg-slate-100 rounded">
                              <span className="block font-bold">MTH</span>
                              <span className="block font-black text-xs text-slate-900">84</span>
                            </div>
                            <div className="p-1 bg-slate-100 rounded">
                              <span className="block font-bold">PHY</span>
                              <span className="block font-black text-xs text-slate-900">75</span>
                            </div>
                            <div className="p-1 bg-slate-100 rounded">
                              <span className="block font-bold">CHM</span>
                              <span className="block font-black text-xs text-slate-900">75</span>
                            </div>
                          </div>

                          <div className="border-t border-slate-300 pt-2 flex justify-between font-black text-xs text-slate-900">
                            <span>TOTAL OBTAINED SCORE:</span>
                            <span className="text-indigo-600 font-extrabold italic">{candidateState.utmeScore} / 400</span>
                          </div>

                          <button
                            onClick={() => {
                              setSuccessMsg('Original PDF vended and archived on server nodes.');
                            }}
                            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-[8px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> Export Result Certificate PDF
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 13. Change Course or Institution */}
                {selectedServiceId === 'change_course' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Change Course or Institution</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Permute institutional listings or shift choices post-exams safely.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">New Chosen Institution</label>
                          <select 
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                            onChange={(e) => updateState({ primaryInstitution: e.target.value })}
                          >
                            <option>OBAFEMI AWOLOWO UNIVERSITY (OAU)</option>
                            <option>UNIVERSITY OF IBADAN (UI)</option>
                            <option>UNIVERSITY OF LAGOS (UNILAG)</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">New Desired Course</label>
                          <select 
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                            onChange={(e) => updateState({ primaryCourse: e.target.value })}
                          >
                            <option>MECHANICAL ENGINEERING</option>
                            <option>COMPUTER SCIENCE</option>
                            <option>MEDICINE & SURGERY</option>
                          </select>
                        </div>
                      </div>

                      <button
                        onClick={async () => {
                          if (await spendWallet(2500)) {
                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                              updateState({ courseChanged: true });
                              setSuccessMsg('Institution and course preferences updated on JAMB server mainframe logs.');
                            }, 1300);
                          }
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Authorize Change of Course (₦2,500)
                      </button>
                    </div>
                  </div>
                )}

                {/* 14. Bio-Data Correction Suite */}
                {selectedServiceId === 'data_correction' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Bio-Data Correction Suite</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Correct spelling mistakes in names, state of origin, gender, or DoB arrays.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div>
                        <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1.5">Correct Full Name</label>
                        <input 
                          type="text" 
                          placeholder="e.g. AMADI KINGSLEY" 
                          value={candidateState.fullName}
                          onChange={(e) => updateState({ fullName: e.target.value.toUpperCase() })}
                          className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-bold"
                        />
                      </div>

                      <button
                        onClick={async () => {
                          if (await spendWallet(2500)) {
                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                              updateState({ dataCorrected: true });
                              setSuccessMsg('Bio-data corrections submitted and validated on centralized mainframe databases.');
                            }, 1400);
                          }
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Authorize Correction (₦2,500)
                      </button>
                    </div>
                  </div>
                )}

                {/* 15. JAMB CAPS Status Command Centre */}
                {selectedServiceId === 'caps_monitor' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">JAMB CAPS Status Command Centre</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Secure candidate log-in to monitor academic admittance status.</p>
                    </div>

                    <div className="p-5 bg-slate-950 rounded-2xl border border-indigo-500/10 space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-3xl" />
                      
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">CENTRAL ADMISSIONS PROCESSING SYSTEM (CAPS)</span>
                        <span className="text-[8px] font-mono text-slate-500">SECURE SHELL</span>
                      </div>

                      <div className="space-y-3 font-mono text-[10px] text-slate-300">
                        <div>
                          <span className="text-slate-500 block uppercase text-[8px]">admitting institution</span>
                          <span className="text-white font-extrabold">{candidateState.primaryInstitution}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block uppercase text-[8px]">programme offered</span>
                          <span className="text-white font-extrabold">{candidateState.primaryCourse}</span>
                        </div>
                        
                        <div className="border-t border-white/5 pt-3">
                          <span className="text-slate-500 block uppercase text-[8px]">ADMISSION OFFER STATUS</span>
                          {candidateState.capsStatus === 'admitted' && (
                            <div className="space-y-3 mt-1.5">
                              <span className="text-emerald-400 font-black animate-pulse uppercase tracking-wider block">CONGRATULATIONS! YOU HAVE BEEN OFFERED PROVISIONAL ADMISSION.</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    updateState({ capsStatus: 'accepted' });
                                    setSuccessMsg('You have ACCEPTED the admission. Keep print parameters secure.');
                                  }}
                                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-black uppercase text-[8.5px] cursor-pointer"
                                >
                                  Accept Offer
                                </button>
                                <button
                                  onClick={() => {
                                    updateState({ capsStatus: 'rejected' });
                                    setError('You have REJECTED the admission offer.');
                                  }}
                                  className="px-4 py-2 bg-rose-650 hover:bg-rose-600 text-white rounded font-black uppercase text-[8.5px] cursor-pointer"
                                >
                                  Reject Offer
                                </button>
                              </div>
                            </div>
                          )}

                          {candidateState.capsStatus === 'accepted' && (
                            <span className="text-emerald-400 font-black block uppercase tracking-wider mt-1">ADMISSION OFFER ACCEPTED. VEND ADMISSION LETTER NEXT.</span>
                          )}

                          {candidateState.capsStatus === 'rejected' && (
                            <span className="text-rose-400 font-black block uppercase tracking-wider mt-1">ADMISSION OFFER REJECTED.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 16. Print JAMB Admission Letter */}
                {selectedServiceId === 'admission_letter' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Print JAMB Admission Letter</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vend colored official admission letter required for physical university clearance.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      {!candidateState.letterPrinted ? (
                        <div className="space-y-3">
                          <p className="text-[9.5px] text-slate-400 uppercase leading-relaxed font-semibold">Generating the colored, Registrar-stamped official Admission Letter requires a small administrative validation fee.</p>
                          <button
                            onClick={async () => {
                              if (await spendWallet(2000)) {
                                setLoading(true);
                                setTimeout(() => {
                                  setLoading(false);
                                  updateState({ letterPrinted: true });
                                  setSuccessMsg('Official JAMB Admission Letter generated successfully.');
                                }, 1500);
                              }
                            }}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                          >
                            Pay admission letter fee (₦2,000)
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 bg-white text-slate-900 rounded-xl border font-mono text-[9px] space-y-4 max-w-lg mx-auto">
                          <div className="flex justify-between items-center border-b-2 border-slate-900 pb-2 text-center">
                            <span className="font-bold text-xs uppercase block w-full text-slate-900">THE JOINT ADMISSIONS AND MATRICULATION BOARD</span>
                          </div>

                          <div className="text-center font-bold text-[10px] uppercase text-indigo-900">
                            OFFICIAL PROVISIONAL ADMISSION LETTER
                          </div>

                          <div className="space-y-2 text-[8.5px] leading-relaxed text-slate-800">
                            <p>This is to confirm that <span className="font-bold text-slate-900">{candidateState.fullName}</span> has been offered admission to:</p>
                            <div className="p-2.5 bg-slate-100 rounded font-black text-slate-900 uppercase">
                              <div>INSTITUTION: {candidateState.primaryInstitution}</div>
                              <div>COURSE: {candidateState.primaryCourse}</div>
                              <div>DURATION: 4 YEARS (UTME)</div>
                            </div>
                            <p className="text-[7.5px] text-slate-500">Please present this document along with original credentials at the Office of the Registrar during physical clearance validation.</p>
                          </div>

                          <div className="flex justify-between items-center border-t border-slate-300 pt-3">
                            <span className="text-[7px] text-slate-400 block font-mono">REGISTRAR SECURE BARCODE</span>
                            <span className="font-bold font-mono text-emerald-600">VALIDATED STAMP</span>
                          </div>

                          <button
                            onClick={() => {
                              setSuccessMsg('Provisional Admission Letter PDF saved successfully.');
                            }}
                            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-[8px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> Download provisional letter PDF
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 17. Linked Email Correction */}
                {selectedServiceId === 'email_update' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Linked Email Correction & Update</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fix misspelled or inaccessible linked email structures safely.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div>
                        <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">New Intended Email Address</label>
                        <input 
                          type="email" 
                          placeholder="e.g. corrected@candidate.com" 
                          className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                        />
                      </div>

                      <button
                        onClick={async () => {
                          if (await spendWallet(1000)) {
                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                              updateState({ emailCorrected: true });
                              setSuccessMsg('Linked profile email successfully updated on JAMB directories.');
                            }, 1200);
                          }
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Authorize Email Correction (₦1,000)
                      </button>
                    </div>
                  </div>
                )}

                {/* 18. Regularization of Admission */}
                {selectedServiceId === 'regularization' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase italic">Admission Regularization (Late Application)</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Validate direct university approvals onto the mainframe records.</p>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Direct Admitting Institution</label>
                          <input 
                            type="text" 
                            placeholder="e.g. LASU" 
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[8.5px] font-black text-indigo-400 block uppercase mb-1">Matriculation Number</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 190201024" 
                            className="w-full p-2.5 bg-slate-900 border border-white/5 rounded-lg text-white font-mono"
                          />
                        </div>
                      </div>

                      <button
                        onClick={async () => {
                          if (await spendWallet(10000)) {
                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                              updateState({ regularized: true });
                              setSuccessMsg('Direct Admission Regularized and approved on Central JAMB mainframe databases.');
                            }, 1600);
                          }
                        }}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Authorize Regularization (₦10,000)
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>

          {/* Loading Overlay */}
          <AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-4 z-50"
              >
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin" />
                  <Sparkles className="w-6 h-6 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
                </div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest animate-pulse">
                  transmitting data to jamb central mainframe...
                </span>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </>
    )}

      </motion.div>
    </div>
  );
};
