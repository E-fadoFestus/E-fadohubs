import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  KeyRound,
  Download,
  Printer,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  ShieldCheck,
  Search,
  Copy,
  Check,
  Building2,
  User,
  Trash2,
  SlidersHorizontal,
  CreditCard,
  TrendingUp,
  Save,
  Eye,
  EyeOff,
  LayoutDashboard,
  Users,
  Store,
  LogOut,
  Ban,
  CheckCircle2,
  RotateCw,
  Ticket,
  Landmark,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  db,
  auth,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  writeBatch,
  deleteDoc,
} from '../../../firebase';
import {
  WAEC_SINGLE_PIN_PACKAGES,
  WAEC_CENTRE_PIN_PACKAGES,
  DEFAULT_WAEC_PIN_PRICING,
  getWaecSinglePackagesWithPricing,
  getWaecCentrePackagesWithPricing,
  isWaecPinAdmin,
  mergeWaecPinPricing,
  type WaecAdminControlSection,
  type WaecPinPricingSettings,
  type WaecPinType,
  type WaecPinStatus,
  type WaecPinRecord,
  type WaecPinStudentRecord,
  type WaecPaystackPinOrderRecord,
  type WaecVendorRecord,
  type WaecBlockedDeviceRecord,
  type WaecSinglePackageId,
  type WaecCentrePackageId,
} from '../../../constants/waecPinConfig';
import type { UserProfile } from '../../../types';
import { getBackendUrl } from '../../../config/backend';
import { waecAdminApiFetch } from './waecAdminApi';
import { WaecAdminLoginView } from './WaecAdminLoginView';
import {
  WaecAdminDashboardView,
  WaecAdminCentresView,
  WaecAdminStudentsView,
  WaecAdminVendorsView,
} from './WaecAdminBossTabs';
import { AdminVoucherAndTransferModule } from '../payments/AdminVoucherAndTransferModule';

interface WaecAdminPinGeneratorPageProps {
  activeSection: WaecAdminControlSection;
  onNavigateSection: (section: WaecAdminControlSection) => void;
  user: UserProfile | null;
  onBack: () => void;
  onLogin: () => void;
}

function getEffectiveStatus(record: WaecPinRecord): WaecPinStatus {
  if (record.status === 'BLOCKED') return 'BLOCKED';
  if (record.status === 'EXPIRED') return 'EXPIRED';
  if (record.expiresAt && Date.now() >= new Date(record.expiresAt).getTime()) {
    return 'EXPIRED';
  }
  if (record.status === 'SOLD' || (record.isSold && (!record.usedCount || record.usedCount === 0))) {
    return 'SOLD';
  }
  return record.status || 'UNUSED';
}

export const WaecAdminPinGeneratorPage: React.FC<WaecAdminPinGeneratorPageProps> = ({
  activeSection,
  onNavigateSection,
  user,
  onBack,
  onLogin,
}) => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [adminSession, setAdminSession] = useState<{
    authenticated: boolean;
    adminEmail: string;
    token: string;
  } | null>(null);

  const [needsGoogleSync, setNeedsGoogleSync] = useState(false);

  // PIN Generator Form State
  const [pinType, setPinType] = useState<WaecPinType>('SINGLE');
  const [selectedSinglePkgId, setSelectedSinglePkgId] = useState<string>(WAEC_SINGLE_PIN_PACKAGES[1].id);
  const [selectedCentrePkgId, setSelectedCentrePkgId] = useState<string>(WAEC_CENTRE_PIN_PACKAGES[0].id);
  const [priceNgn, setPriceNgn] = useState<number>(WAEC_SINGLE_PIN_PACKAGES[1].priceNgn);
  const [durationDays, setDurationDays] = useState<number>(WAEC_SINGLE_PIN_PACKAGES[1].durationDays);
  const [durationLabel, setDurationLabel] = useState<string>(WAEC_SINGLE_PIN_PACKAGES[1].label);
  const [maxStudents, setMaxStudents] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(10);

  // Core Boss Data
  const [pins, setPins] = useState<WaecPinRecord[]>([]);
  const [students, setStudents] = useState<WaecPinStudentRecord[]>([]);
  const [orders, setOrders] = useState<WaecPaystackPinOrderRecord[]>([]);
  const [vendors, setVendors] = useState<WaecVendorRecord[]>([]);
  const [blockedDevices, setBlockedDevices] = useState<WaecBlockedDeviceRecord[]>([]);

  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [generating, setGenerating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  // PIN Inventory Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<'ALL' | WaecPinType>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | WaecPinStatus>('ALL');
  const [filterDateRange, setFilterDateRange] = useState<'ALL' | 'TODAY' | '7D' | '30D' | 'CUSTOM'>('ALL');
  const [filterExactDate, setFilterExactDate] = useState<string>('');

  // Settings State
  const [pricingConfig, setPricingConfig] = useState<WaecPinPricingSettings>(() =>
    mergeWaecPinPricing(DEFAULT_WAEC_PIN_PRICING)
  );
  const [savingPricing, setSavingPricing] = useState(false);

  const [paystackPublicKeyInput, setPaystackPublicKeyInput] = useState('');
  const [paystackSecretKeyInput, setPaystackSecretKeyInput] = useState('');
  const [showSecretInput, setShowSecretInput] = useState(false);
  const [paystackSecretStatus, setPaystackSecretStatus] = useState<{
    configured: boolean;
    masked: string;
    source: string;
  }>({ configured: false, masked: '', source: 'missing' });
  const [savingPaystack, setSavingPaystack] = useState(false);

  const [recheckingRef, setRecheckingRef] = useState<string | null>(null);
  const [adminToast, setAdminToast] = useState<string | null>(null);
  const [adminToastErr, setAdminToastErr] = useState<string | null>(null);

  const liveSinglePackages = useMemo(
    () => getWaecSinglePackagesWithPricing(pricingConfig),
    [pricingConfig]
  );
  const liveCentrePackages = useMemo(
    () => getWaecCentrePackagesWithPricing(pricingConfig),
    [pricingConfig]
  );

  // Check WAEC Admin Session on mount & enforce redirect to /waec-admin/login if unauthenticated
  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      setCheckingSession(true);
      try {
        const res = await waecAdminApiFetch<{
          ok?: boolean;
          authenticated?: boolean;
          adminEmail?: string;
          token?: string;
        }>('/api/waec-admin/session', {}, adminSession?.token);
        if (!active) return;
        if (res.ok && res.data?.authenticated && res.data.adminEmail) {
          setAdminSession({
            authenticated: true,
            adminEmail: res.data.adminEmail,
            token: res.data.token || adminSession?.token || '',
          });
          if (activeSection === 'login') {
            onNavigateSection('dashboard');
          }
        } else {
          setAdminSession(null);
          if (activeSection !== 'login') {
            onNavigateSection('login');
          }
        }
      } catch {
        if (!active) return;
        setAdminSession(null);
        if (activeSection !== 'login') {
          onNavigateSection('login');
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    };
    void verifySession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!checkingSession && !adminSession?.authenticated && activeSection !== 'login') {
      onNavigateSection('login');
    }
  }, [checkingSession, adminSession, activeSection, onNavigateSection]);

  const loadClientFirestoreFallback = useCallback(async () => {
    if (!auth.currentUser || !isWaecPinAdmin({ email: auth.currentUser.email })) {
      setNeedsGoogleSync(true);
      return false;
    }
    setNeedsGoogleSync(false);
    try {
      const [pinsSnap, studentsSnap, ordersSnap, vendorsSnap, blockedSnap, pricingSnap, pubSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'waec_cbt_pins'), orderBy('createdAt', 'desc'))).catch(() => null),
          getDocs(collection(db, 'waec_cbt_pin_students')).catch(() => null),
          getDocs(query(collection(db, 'waec_cbt_paystack_orders'), orderBy('createdAt', 'desc'))).catch(() => null),
          getDocs(collection(db, 'waec_cbt_vendors')).catch(() => null),
          getDocs(collection(db, 'waec_cbt_blocked_devices')).catch(() => null),
          getDoc(doc(db, 'waec_cbt_settings', 'pin_pricing')).catch(() => null),
          getDoc(doc(db, 'waec_cbt_settings', 'paystack_config')).catch(() => null),
        ]);

      if (pinsSnap) setPins(pinsSnap.docs.map((d) => d.data() as WaecPinRecord));
      if (studentsSnap) {
        const list = studentsSnap.docs.map((d) => d.data() as WaecPinStudentRecord);
        list.sort((a, b) => new Date(b.activatedAt).getTime() - new Date(a.activatedAt).getTime());
        setStudents(list);
      }
      if (ordersSnap) setOrders(ordersSnap.docs.map((d) => d.data() as WaecPaystackPinOrderRecord));
      if (vendorsSnap) {
        const list = vendorsSnap.docs.map((d) => d.data() as WaecVendorRecord);
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setVendors(list);
      }
      if (blockedSnap) setBlockedDevices(blockedSnap.docs.map((d) => d.data() as WaecBlockedDeviceRecord));
      if (pricingSnap?.exists()) {
        setPricingConfig(mergeWaecPinPricing(pricingSnap.data() as Partial<WaecPinPricingSettings>));
      }
      if (pubSnap?.exists() && pubSnap.data()?.publicKey) {
        setPaystackPublicKeyInput(String(pubSnap.data()?.publicKey || ''));
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const loadBossData = useCallback(async () => {
    if (!adminSession?.authenticated) return;
    setLoadingData(true);
    setAdminToastErr(null);
    try {
      const res = await waecAdminApiFetch<{
        ok?: boolean;
        needsClientFirestoreSync?: boolean;
        pricing?: WaecPinPricingSettings;
        paystackSettings?: {
          publicKey?: string;
          secretConfigured?: boolean;
          secretMasked?: string;
          secretSource?: string;
        };
        pins?: WaecPinRecord[];
        students?: WaecPinStudentRecord[];
        orders?: WaecPaystackPinOrderRecord[];
        vendors?: WaecVendorRecord[];
        blockedDevices?: WaecBlockedDeviceRecord[];
        message?: string;
      }>('/api/waec-admin/overview', {}, adminSession.token);

      if (res.status === 401) {
        setAdminSession(null);
        onNavigateSection('login');
        return;
      }

      if (res.ok && res.data?.ok) {
        if (res.data.pricing) setPricingConfig(mergeWaecPinPricing(res.data.pricing));
        if (res.data.paystackSettings) {
          if (res.data.paystackSettings.publicKey) {
            setPaystackPublicKeyInput(String(res.data.paystackSettings.publicKey));
          }
          setPaystackSecretStatus({
            configured: Boolean(res.data.paystackSettings.secretConfigured),
            masked: String(res.data.paystackSettings.secretMasked || ''),
            source: String(res.data.paystackSettings.secretSource || 'missing'),
          });
        }

        if (res.data.needsClientFirestoreSync) {
          await loadClientFirestoreFallback();
        } else {
          setNeedsGoogleSync(false);
          if (Array.isArray(res.data.pins)) setPins(res.data.pins);
          if (Array.isArray(res.data.students)) setStudents(res.data.students);
          if (Array.isArray(res.data.orders)) setOrders(res.data.orders);
          if (Array.isArray(res.data.vendors)) setVendors(res.data.vendors);
          if (Array.isArray(res.data.blockedDevices)) setBlockedDevices(res.data.blockedDevices);
        }
      }
    } catch {
      setAdminToastErr('Could not load WAEC dashboard overview.');
    } finally {
      setLoadingData(false);
    }
  }, [adminSession, loadClientFirestoreFallback, onNavigateSection]);

  useEffect(() => {
    if (adminSession?.authenticated) {
      void loadBossData();
    }
  }, [adminSession?.authenticated, user?.uid, loadBossData]);

  const handleLogoutAdmin = async () => {
    await waecAdminApiFetch('/api/waec-admin/logout', { method: 'POST' }, adminSession?.token).catch(() => {});
    setAdminSession(null);
    setPins([]);
    setStudents([]);
    setOrders([]);
    setVendors([]);
    setBlockedDevices([]);
    onNavigateSection('login');
  };

  const handleSelectPinType = (nextType: WaecPinType) => {
    setPinType(nextType);
    if (nextType === 'SINGLE') {
      const pkg = liveSinglePackages.find((p) => p.id === selectedSinglePkgId) || liveSinglePackages[0];
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(1);
    } else {
      const pkg = liveCentrePackages.find((p) => p.id === selectedCentrePkgId) || liveCentrePackages[0];
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(pkg.maxStudents);
    }
  };

  const handleSelectSinglePkg = (pkgId: string) => {
    setSelectedSinglePkgId(pkgId);
    const pkg = liveSinglePackages.find((p) => p.id === pkgId);
    if (pkg) {
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(1);
    }
  };

  const handleSelectCentrePkg = (pkgId: string) => {
    setSelectedCentrePkgId(pkgId);
    const pkg = liveCentrePackages.find((p) => p.id === pkgId);
    if (pkg) {
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(pkg.maxStudents);
    }
  };

  // Generate WAEC PINs
  const handleGeneratePins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession?.authenticated) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setGenerating(true);

    try {
      const res = await waecAdminApiFetch<{
        ok?: boolean;
        pins?: WaecPinRecord[];
        code?: string;
        preparedPins?: WaecPinRecord[];
        message?: string;
      }>(
        '/api/waec-admin/pins/generate',
        {
          method: 'POST',
          body: JSON.stringify({
            type: pinType,
            quantity,
            priceNgn,
            durationDays,
            durationLabel,
            maxStudents,
          }),
        },
        adminSession.token
      );

      if (res.ok && res.data?.ok && Array.isArray(res.data.pins)) {
        setPins((prev) => [...res.data.pins!, ...prev]);
        setStatusMessage(
          `${res.data.pins.length} WAEC ${pinType === 'SINGLE' ? 'Single' : 'Centre'} PIN${res.data.pins.length > 1 ? 's' : ''} generated and saved with status UNUSED.`
        );
        return;
      }

      if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' && Array.isArray(res.data.preparedPins)) {
        if (!auth.currentUser || !isWaecPinAdmin({ email: auth.currentUser.email })) {
          setErrorMessage('Click "Sync Google Database" above to commit WAEC PINs in preview mode.');
          setNeedsGoogleSync(true);
          return;
        }
        const batchRecords = res.data.preparedPins;
        for (let i = 0; i < batchRecords.length; i += 400) {
          const chunk = batchRecords.slice(i, i + 400);
          const batch = writeBatch(db);
          chunk.forEach((rec) => batch.set(doc(db, 'waec_cbt_pins', rec.pin), rec));
          await batch.commit();
        }
        setPins((prev) => [...batchRecords, ...prev]);
        setStatusMessage(`${batchRecords.length} WAEC PINs generated & synced to database.`);
        return;
      }

      setErrorMessage(res.data?.message || 'Failed to generate WAEC PINs.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to generate WAEC PINs.');
    } finally {
      setGenerating(false);
    }
  };

  // Block / Unblock WAEC PIN
  const handleTogglePinBlock = async (rec: WaecPinRecord) => {
    if (!adminSession?.authenticated) return;
    setErrorMessage(null);
    setStatusMessage(null);
    const isBlocked = getEffectiveStatus(rec) === 'BLOCKED';
    const endpoint = isBlocked ? '/api/waec-admin/pins/unblock' : '/api/waec-admin/pins/block';

    try {
      const res = await waecAdminApiFetch<{
        ok?: boolean;
        status?: WaecPinStatus;
        code?: string;
        message?: string;
      }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify({ pin: rec.pin, reason: 'Blocked by Admin' }),
        },
        adminSession.token
      );

      if (res.ok && res.data?.ok) {
        const nextStatus = res.data.status || (isBlocked ? 'UNUSED' : 'BLOCKED');
        setPins((prev) =>
          prev.map((p) => (p.pin === rec.pin ? { ...p, status: nextStatus } : p))
        );
        setStatusMessage(`WAEC PIN ${rec.pin} is now ${nextStatus}.`);
        return;
      }

      if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC') {
        if (!auth.currentUser || !isWaecPinAdmin({ email: auth.currentUser.email })) {
          setNeedsGoogleSync(true);
          setErrorMessage('Click "Sync Google Database" to update WAEC PIN status.');
          return;
        }
        const nowIso = new Date().toISOString();
        const isExp = Boolean(rec.expiresAt && Date.now() >= new Date(rec.expiresAt).getTime());
        const nextStatus: WaecPinStatus = isBlocked
          ? isExp
            ? 'EXPIRED'
            : Number(rec.usedCount || 0) > 0 || rec.activatedAt
            ? 'ACTIVE'
            : 'UNUSED'
          : 'BLOCKED';
        await updateDoc(doc(db, 'waec_cbt_pins', rec.pin), {
          status: nextStatus,
          blockedAt: nextStatus === 'BLOCKED' ? nowIso : null,
          blockedReason: nextStatus === 'BLOCKED' ? 'Blocked by Admin' : null,
        });
        setPins((prev) =>
          prev.map((p) => (p.pin === rec.pin ? { ...p, status: nextStatus } : p))
        );
        setStatusMessage(`WAEC PIN ${rec.pin} updated to ${nextStatus}.`);
        return;
      }

      setErrorMessage(res.data?.message || 'Could not update WAEC PIN status.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not update WAEC PIN status.');
    }
  };

  // Delete UNUSED WAEC PIN
  const handleDeleteUnusedPin = async (pinCode: string) => {
    if (!adminSession?.authenticated) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await waecAdminApiFetch<{ ok?: boolean; code?: string; message?: string }>(
        '/api/waec-admin/pins/delete',
        {
          method: 'POST',
          body: JSON.stringify({ pin: pinCode }),
        },
        adminSession.token
      );

      if (res.ok && res.data?.ok) {
        setPins((prev) => prev.filter((p) => p.pin !== pinCode));
        setStatusMessage(`WAEC PIN ${pinCode} deleted.`);
        return;
      }

      if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC') {
        if (!auth.currentUser || !isWaecPinAdmin({ email: auth.currentUser.email })) {
          setNeedsGoogleSync(true);
          return;
        }
        await deleteDoc(doc(db, 'waec_cbt_pins', pinCode));
        setPins((prev) => prev.filter((p) => p.pin !== pinCode));
        setStatusMessage(`WAEC PIN ${pinCode} deleted.`);
        return;
      }

      setErrorMessage(res.data?.message || 'Could not delete WAEC PIN.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not delete WAEC PIN.');
    }
  };

  // Update WAEC Centre PIN Slots / Expiry
  const handleUpdateCentre = async (pinCode: string, addSlots: number, extendDays: number) => {
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);

    const res = await waecAdminApiFetch<{
      ok?: boolean;
      code?: string;
      maxStudents?: number;
      durationDays?: number;
      expiresAt?: string | null;
      status?: WaecPinStatus;
      message?: string;
    }>(
      '/api/waec-admin/centres/update',
      {
        method: 'POST',
        body: JSON.stringify({ pin: pinCode, addSlots, extendDays }),
      },
      adminSession.token
    );

    if (res.ok && res.data?.ok) {
      setPins((prev) =>
        prev.map((p) =>
          p.pin === pinCode
            ? {
                ...p,
                maxStudents: res.data.maxStudents ?? p.maxStudents,
                durationDays: res.data.durationDays ?? p.durationDays,
                durationLabel: `${res.data.maxStudents ?? p.maxStudents} Students`,
                expiresAt: res.data.expiresAt !== undefined ? res.data.expiresAt : p.expiresAt,
                status: res.data.status || p.status,
              }
            : p
        )
      );
      setAdminToast(`WAEC Centre PIN ${pinCode} upgraded successfully.`);
      return;
    }

    if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' && auth.currentUser && isWaecPinAdmin({ email: auth.currentUser.email })) {
      const target = pins.find((p) => p.pin === pinCode);
      if (target) {
        const nextMax = Math.min(5000, Number(target.maxStudents || 10) + Math.max(0, addSlots));
        const nextDays = Math.min(3650, Number(target.durationDays || 90) + Math.max(0, extendDays));
        let nextExp = target.expiresAt;
        if (extendDays > 0) {
          const baseMs = target.expiresAt
            ? Math.max(Date.now(), new Date(target.expiresAt).getTime())
            : Date.now() + Number(target.durationDays || 90) * 86_400_000;
          nextExp = new Date(baseMs + extendDays * 86_400_000).toISOString();
        }
        const nextStatus: WaecPinStatus =
          target.status === 'BLOCKED'
            ? 'BLOCKED'
            : target.status === 'EXPIRED' && nextExp && new Date(nextExp).getTime() > Date.now()
            ? Number(target.usedCount || 0) > 0
              ? 'ACTIVE'
              : 'UNUSED'
            : target.status;
        await updateDoc(doc(db, 'waec_cbt_pins', pinCode), {
          maxStudents: nextMax,
          durationDays: nextDays,
          durationLabel: `${nextMax} Students`,
          expiresAt: nextExp,
          status: nextStatus,
        });
        setPins((prev) =>
          prev.map((p) =>
            p.pin === pinCode
              ? { ...p, maxStudents: nextMax, durationDays: nextDays, durationLabel: `${nextMax} Students`, expiresAt: nextExp, status: nextStatus }
              : p
          )
        );
        setAdminToast(`WAEC Centre PIN ${pinCode} upgraded successfully.`);
        return;
      }
    }

    setAdminToastErr(res.data?.message || 'Could not update WAEC Centre PIN.');
  };

  // Block / Unblock Student (PIN + Device)
  const handleToggleStudentBlock = async (payload: {
    studentId?: string;
    pinCode: string;
    deviceId: string;
    studentName: string;
    block: boolean;
  }) => {
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);

    const res = await waecAdminApiFetch<{ ok?: boolean; code?: string; message?: string }>(
      '/api/waec-admin/students/block',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      adminSession.token
    );

    if (res.ok && res.data?.ok) {
      await loadBossData();
      setAdminToast(
        `${payload.studentName} (${payload.pinCode}) ${payload.block ? 'BLOCKED across WAEC PIN & Device' : 'UNBLOCKED'}.`
      );
      return;
    }

    if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' && auth.currentUser && isWaecPinAdmin({ email: auth.currentUser.email })) {
      const nowIso = new Date().toISOString();
      const deviceRef = doc(db, 'waec_cbt_blocked_devices', payload.deviceId);
      const pinRec = pins.find((p) => p.pin === payload.pinCode);
      if (payload.block) {
        await setDoc(deviceRef, {
          deviceId: payload.deviceId,
          pinCode: payload.pinCode,
          studentName: payload.studentName,
          reason: 'Blocked by Admin for cheating',
          blockedAt: nowIso,
          blockedByEmail: adminSession.adminEmail,
        });
        if (payload.studentId) {
          await updateDoc(doc(db, 'waec_cbt_pin_students', payload.studentId), {
            blocked: true,
            blockedAt: nowIso,
            blockedReason: 'Blocked by Admin',
          }).catch(() => {});
        }
        if (pinRec?.type === 'SINGLE') {
          await updateDoc(doc(db, 'waec_cbt_pins', payload.pinCode), {
            status: 'BLOCKED',
            blockedAt: nowIso,
            blockedReason: 'Blocked by Admin',
          });
        }
      } else {
        await deleteDoc(deviceRef).catch(() => {});
        if (payload.studentId) {
          await updateDoc(doc(db, 'waec_cbt_pin_students', payload.studentId), {
            blocked: false,
            blockedAt: null,
            blockedReason: null,
          }).catch(() => {});
        }
        if (pinRec?.type === 'SINGLE' && pinRec.status === 'BLOCKED') {
          const isExp = Boolean(pinRec.expiresAt && Date.now() >= new Date(pinRec.expiresAt).getTime());
          await updateDoc(doc(db, 'waec_cbt_pins', payload.pinCode), {
            status: isExp ? 'EXPIRED' : 'ACTIVE',
            blockedAt: null,
            blockedReason: null,
          });
        }
      }
      await loadClientFirestoreFallback();
      setAdminToast(
        `${payload.studentName} (${payload.pinCode}) ${payload.block ? 'BLOCKED' : 'UNBLOCKED'}.`
      );
      return;
    }

    setAdminToastErr(res.data?.message || 'Could not update WAEC student block status.');
  };

  // Re-Check & Fulfill Pending Payment via Central Payment Engine
  const handleRecheckTransaction = async (reference: string) => {
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);
    setRecheckingRef(reference);
    try {
      const fbToken = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const centralResp = await fetch(getBackendUrl('/api/payments/verify-and-fulfill'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(fbToken ? { Authorization: `Bearer ${fbToken}` } : {}),
        },
        body: JSON.stringify({ reference, productType: 'EXAM_PIN', sector: 'WAEC' }),
      }).catch(() => null);
      const centralData = centralResp ? await centralResp.json().catch(() => null) : null;

      if (centralResp?.ok && centralData?.ok) {
        setAdminToast(
          `${centralData.alreadyVerified ? 'Already Verified' : 'Payment Verified'}: ${reference}${centralData.pin ? ` • PIN: ${centralData.pin}` : ''}`
        );
        await loadBossData();
        return;
      }

      const res = await waecAdminApiFetch<{
        ok?: boolean;
        status?: string;
        pin?: string;
        order?: WaecPaystackPinOrderRecord;
        message?: string;
      }>(
        '/api/waec-admin/transactions/recheck',
        {
          method: 'POST',
          body: JSON.stringify({ reference }),
        },
        adminSession.token
      );

      if (res.ok && res.data?.ok) {
        setAdminToast(res.data.message || `Checked ${reference}: ${res.data.status}`);
        await loadBossData();
      } else {
        setAdminToastErr(
          centralData?.message || res.data?.message || 'Payment Not Confirmed Yet, try again in 5 mins or contact support'
        );
      }
    } finally {
      setRecheckingRef(null);
    }
  };

  // Save WAEC Pin Pricing Settings
  const handleSavePricingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);
    setSavingPricing(true);
    try {
      const nowIso = new Date().toISOString();
      const cleaned = mergeWaecPinPricing({
        ...pricingConfig,
        updatedAt: nowIso,
        updatedByEmail: adminSession.adminEmail,
      });

      const res = await waecAdminApiFetch<{
        ok?: boolean;
        needsClientFirestoreSync?: boolean;
        clientSyncPayload?: { pricing?: WaecPinPricingSettings };
        message?: string;
      }>(
        '/api/waec-admin/settings',
        {
          method: 'POST',
          body: JSON.stringify({ pricing: cleaned }),
        },
        adminSession.token
      );

      if (res.data?.needsClientFirestoreSync && res.data?.clientSyncPayload?.pricing) {
        if (auth.currentUser && isWaecPinAdmin({ email: auth.currentUser.email })) {
          await setDoc(doc(db, 'waec_cbt_settings', 'pin_pricing'), res.data.clientSyncPayload.pricing);
        } else {
          setNeedsGoogleSync(true);
          setAdminToastErr('Click "Sync Google Database" above so /waec/buy-pin immediately reads new prices.');
          return;
        }
      } else if (!res.ok) {
        setAdminToastErr(res.data?.message || 'Failed to save WAEC PIN pricing.');
        return;
      }

      setPricingConfig(cleaned);
      setAdminToast('WAEC PIN prices updated! /waec/buy-pin reflects the new prices immediately.');
    } catch (err: any) {
      setAdminToastErr(err?.message || 'Failed to save WAEC PIN pricing.');
    } finally {
      setSavingPricing(false);
    }
  };

  // Save Paystack Live Settings
  const handleSavePaystackSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);

    const cleanPub = paystackPublicKeyInput.trim();
    const cleanSec = paystackSecretKeyInput.trim();

    if (cleanPub.startsWith('pk_test_') || cleanSec.startsWith('sk_test_')) {
      setAdminToastErr('LIVE PAYSTACK ONLY: Test keys (pk_test_ / sk_test_) are blocked.');
      return;
    }

    setSavingPaystack(true);
    try {
      const res = await waecAdminApiFetch<{
        ok?: boolean;
        needsClientFirestoreSync?: boolean;
        clientSyncPayload?: { paystackConfig?: { publicKey: string; updatedAt: string; updatedByEmail: string } };
        paystackSettings?: {
          publicKey?: string;
          secretConfigured?: boolean;
          secretMasked?: string;
          secretSource?: string;
        };
        message?: string;
      }>(
        '/api/waec-admin/settings',
        {
          method: 'POST',
          body: JSON.stringify({
            publicKey: cleanPub || undefined,
            secretKey: cleanSec || undefined,
          }),
        },
        adminSession.token
      );

      if (!res.ok || !res.data?.ok) {
        setAdminToastErr(res.data?.message || 'Could not save Paystack Live keys.');
        return;
      }

      if (res.data.needsClientFirestoreSync && res.data.clientSyncPayload?.paystackConfig) {
        if (auth.currentUser && isWaecPinAdmin({ email: auth.currentUser.email })) {
          await setDoc(doc(db, 'waec_cbt_settings', 'paystack_config'), res.data.clientSyncPayload.paystackConfig);
        }
      }

      if (res.data.paystackSettings) {
        setPaystackSecretStatus({
          configured: Boolean(res.data.paystackSettings.secretConfigured),
          masked: String(res.data.paystackSettings.secretMasked || ''),
          source: String(res.data.paystackSettings.secretSource || 'missing'),
        });
      }
      setPaystackSecretKeyInput('');
      setAdminToast('Live Paystack settings updated.');
    } catch (err: any) {
      setAdminToastErr(err?.message || 'Failed to save Paystack settings.');
    } finally {
      setSavingPaystack(false);
    }
  };

  // Create Vendor
  const handleCreateVendor = async (payload: { vendorName: string; phone: string; location: string }) => {
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);
    const res = await waecAdminApiFetch<{
      ok?: boolean;
      vendor?: WaecVendorRecord;
      code?: string;
      preparedVendor?: WaecVendorRecord;
      message?: string;
    }>(
      '/api/waec-admin/vendors/create',
      { method: 'POST', body: JSON.stringify(payload) },
      adminSession.token
    );

    if (res.ok && res.data?.vendor) {
      setVendors((prev) => [res.data.vendor!, ...prev]);
      setAdminToast(`WAEC Vendor "${res.data.vendor.vendorName}" created (Code: ${res.data.vendor.accessCode}).`);
      return;
    }

    if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' && res.data.preparedVendor) {
      if (!auth.currentUser || !isWaecPinAdmin({ email: auth.currentUser.email })) {
        setNeedsGoogleSync(true);
        setAdminToastErr('Click "Sync Google Database" to save new WAEC vendor.');
        return;
      }
      await setDoc(doc(db, 'waec_cbt_vendors', res.data.preparedVendor.id), res.data.preparedVendor);
      setVendors((prev) => [res.data.preparedVendor!, ...prev]);
      setAdminToast(`WAEC Vendor "${res.data.preparedVendor.vendorName}" created.`);
      return;
    }

    setAdminToastErr(res.data?.message || 'Could not create WAEC vendor.');
  };

  // Assign UNUSED PINs to Vendor
  const handleAssignPinsToVendor = async (vendor: WaecVendorRecord, pinCodes: string[]) => {
    if (!adminSession?.authenticated) return;
    setAdminToast(null);
    setAdminToastErr(null);

    const res = await waecAdminApiFetch<{
      ok?: boolean;
      assignedPins?: string[];
      assignedAt?: string;
      code?: string;
      message?: string;
    }>(
      '/api/waec-admin/vendors/assign-pins',
      {
        method: 'POST',
        body: JSON.stringify({ vendorId: vendor.id, vendorName: vendor.vendorName, pins: pinCodes }),
      },
      adminSession.token
    );

    if (res.ok && Array.isArray(res.data?.assignedPins)) {
      const assignedSet = new Set(res.data.assignedPins);
      const nowIso = res.data.assignedAt || new Date().toISOString();
      setPins((prev) =>
        prev.map((p) =>
          assignedSet.has(p.pin)
            ? { ...p, vendorId: vendor.id, vendorName: vendor.vendorName, assignedAt: nowIso }
            : p
        )
      );
      setAdminToast(`Assigned ${assignedSet.size} UNUSED WAEC PINs to ${vendor.vendorName}.`);
      return;
    }

    if (res.status === 409 && res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC') {
      if (!auth.currentUser || !isWaecPinAdmin({ email: auth.currentUser.email })) {
        setNeedsGoogleSync(true);
        return;
      }
      const nowIso = new Date().toISOString();
      const batch = writeBatch(db);
      for (const pin of pinCodes) {
        batch.update(doc(db, 'waec_cbt_pins', pin), {
          vendorId: vendor.id,
          vendorName: vendor.vendorName,
          assignedAt: nowIso,
        });
      }
      await batch.commit();
      const assignedSet = new Set(pinCodes);
      setPins((prev) =>
        prev.map((p) =>
          assignedSet.has(p.pin)
            ? { ...p, vendorId: vendor.id, vendorName: vendor.vendorName, assignedAt: nowIso }
            : p
        )
      );
      setAdminToast(`Assigned ${pinCodes.length} UNUSED WAEC PINs to ${vendor.vendorName}.`);
      return;
    }

    setAdminToastErr(res.data?.message || 'Could not assign WAEC PINs to vendor.');
  };

  // Filtered PINs
  const filteredPins = useMemo(() => {
    const term = searchTerm.trim().toUpperCase();
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const nowMs = now.getTime();

    return pins.filter((rec) => {
      const effectiveStatus = getEffectiveStatus(rec);
      if (filterType !== 'ALL' && rec.type !== filterType) return false;
      if (filterStatus !== 'ALL' && effectiveStatus !== filterStatus) return false;

      if (filterDateRange === 'TODAY' && !String(rec.createdAt || '').startsWith(todayKey)) {
        return false;
      } else if (filterDateRange === '7D') {
        if (nowMs - new Date(rec.createdAt).getTime() > 7 * 86_400_000) return false;
      } else if (filterDateRange === '30D') {
        if (nowMs - new Date(rec.createdAt).getTime() > 30 * 86_400_000) return false;
      } else if (filterDateRange === 'CUSTOM' && filterExactDate) {
        if (!String(rec.createdAt || '').startsWith(filterExactDate)) return false;
      }

      if (
        term &&
        !rec.pin.includes(term) &&
        !(rec.activatedByName || '').toUpperCase().includes(term) &&
        !(rec.buyerName || '').toUpperCase().includes(term) &&
        !(rec.buyerPhoneMasked || '').toUpperCase().includes(term) &&
        !(rec.activatedByPhoneMasked || '').toUpperCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [pins, searchTerm, filterType, filterStatus, filterDateRange, filterExactDate]);

  const pinStats = useMemo(() => {
    let unused = 0;
    let sold = 0;
    let active = 0;
    let expired = 0;
    let blocked = 0;
    pins.forEach((p) => {
      const st = getEffectiveStatus(p);
      if (st === 'UNUSED') unused++;
      else if (st === 'SOLD') sold++;
      else if (st === 'ACTIVE') active++;
      else if (st === 'BLOCKED') blocked++;
      else expired++;
    });
    return { total: pins.length, unused, sold, active, expired, blocked };
  }, [pins]);

  const txSalesTotals = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthKey = now.toISOString().slice(0, 7);
    let todayNgn = 0;
    let todayCount = 0;
    let monthNgn = 0;
    let monthCount = 0;
    let totalAllTimeNgn = 0;

    for (const ord of orders) {
      if (ord.status !== 'SUCCESS') continue;
      const amt = Number(ord.amountNgn || 0);
      totalAllTimeNgn += amt;
      const dt = String(ord.paidAt || ord.createdAt || '');
      if (dt.startsWith(todayKey)) {
        todayNgn += amt;
        todayCount += 1;
      }
      if (dt.startsWith(monthKey)) {
        monthNgn += amt;
        monthCount += 1;
      }
    }
    return { todayNgn, todayCount, monthNgn, monthCount, totalAllTimeNgn };
  }, [orders]);

  const handleDownloadPinsExcelCsv = () => {
    if (filteredPins.length === 0) return;
    const headers = [
      'PIN',
      'Type',
      'Price (NGN)',
      'Duration / Students',
      'Buyer Name',
      'Phone',
      'Status',
      'Date Created',
      'Expiry Date',
    ];
    const escapeCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredPins.map((rec) => [
      rec.pin,
      rec.type,
      rec.priceNgn,
      rec.durationLabel,
      rec.buyerName || rec.activatedByName || '',
      rec.buyerPhoneMasked || rec.activatedByPhoneMasked || '',
      getEffectiveStatus(rec),
      new Date(rec.createdAt).toLocaleString('en-NG'),
      rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-NG') : 'Not started',
    ]);
    const csvContent =
      '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `efado-waec-pins-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTransactionsExcelCsv = () => {
    if (orders.length === 0) return;
    const headers = [
      'Name',
      'Phone',
      'PIN Type',
      'Amount (NGN)',
      'PIN',
      'Reference',
      'Payment Method',
      'Date',
      'Status',
    ];
    const escapeCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = orders.map((ord) => [
      ord.buyerName,
      ord.buyerPhoneMasked,
      `${ord.type} (${ord.durationLabel})`,
      ord.amountNgn,
      ord.pin || '',
      ord.reference,
      ord.paymentMethod || 'Paystack',
      new Date(ord.paidAt || ord.createdAt).toLocaleString('en-NG'),
      ord.status,
    ]);
    const csvContent =
      '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `efado-waec-paystack-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    if (filteredPins.length === 0) return;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const drawHeader = (pageNum: number) => {
      pdf.setFillColor(10, 77, 46);
      pdf.rect(0, 0, pageWidth, 24, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('EFADO WAEC CBT - OFFICIAL VENDOR PIN SHEET', 12, 11);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(
        `Generated: ${new Date().toLocaleDateString('en-NG')} | Total Listed: ${filteredPins.length} | Page ${pageNum}`,
        12,
        18
      );
      pdf.setTextColor(15, 23, 42);
    };

    let pageNum = 1;
    drawHeader(pageNum);
    let y = 32;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text('PIN', 12, y);
    pdf.text('TYPE', 68, y);
    pdf.text('PRICE', 90, y);
    pdf.text('DURATION / STUDENTS', 114, y);
    pdf.text('STATUS', 170, y);
    pdf.line(12, y + 2, pageWidth - 12, y + 2);
    y += 8;

    filteredPins.forEach((rec) => {
      if (y > pageHeight - 16) {
        pdf.addPage();
        pageNum += 1;
        drawHeader(pageNum);
        y = 32;
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.text('PIN', 12, y);
        pdf.text('TYPE', 68, y);
        pdf.text('PRICE', 90, y);
        pdf.text('DURATION / STUDENTS', 114, y);
        pdf.text('STATUS', 170, y);
        pdf.line(12, y + 2, pageWidth - 12, y + 2);
        y += 8;
      }

      pdf.setFont('courier', 'bold');
      pdf.setFontSize(9.5);
      pdf.text(rec.pin, 12, y);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.text(rec.type, 68, y);
      pdf.text(`NGN ${Number(rec.priceNgn).toLocaleString()}`, 90, y);
      pdf.text(`${rec.durationLabel}`.slice(0, 32), 114, y);
      pdf.text(getEffectiveStatus(rec), 170, y);

      pdf.setDrawColor(226, 232, 240);
      pdf.line(12, y + 2.5, pageWidth - 12, y + 2.5);
      y += 7;
    });

    pdf.save(`efado-waec-pins-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const handleCopy = (pinCode: string) => {
    navigator.clipboard?.writeText(pinCode).catch(() => {});
    setCopiedPin(pinCode);
    setTimeout(() => setCopiedPin(null), 2000);
  };

  const handleLoginAuthenticated = useCallback(
    (payload: { adminEmail: string; token: string }) => {
      setAdminSession({
        authenticated: true,
        adminEmail: payload.adminEmail,
        token: payload.token,
      });
      onNavigateSection('dashboard');
    },
    [onNavigateSection]
  );

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#071B12] text-white flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <ShieldCheck className="w-10 h-10 text-[#FDE047] mx-auto animate-pulse" />
          <p className="text-sm font-black tracking-wide">Checking WAEC Admin Security Session...</p>
        </div>
      </div>
    );
  }

  if (activeSection === 'login' || !adminSession?.authenticated) {
    return (
      <WaecAdminLoginView
        onAuthenticated={handleLoginAuthenticated}
        onBackHome={onBack}
      />
    );
  }

  const navItems: { id: WaecAdminControlSection; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'pin-generator', label: 'PIN Manager', icon: <KeyRound className="w-4 h-4" /> },
    { id: 'centres', label: 'Centres', icon: <Building2 className="w-4 h-4" /> },
    { id: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
    { id: 'transactions', label: 'Transactions', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'pending-payments', label: 'Pending Payments', icon: <Landmark className="w-4 h-4" /> },
    { id: 'voucher-generator', label: 'Voucher Generator', icon: <Ticket className="w-4 h-4" /> },
    { id: 'vendors', label: 'Vendors', icon: <Store className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <SlidersHorizontal className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#0A1D4E] pb-16">
      <header className="bg-gradient-to-r from-[#0A4D2E] via-[#0F693F] to-[#0A4D2E] text-white px-4 sm:px-6 py-4 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>App</span>
            </button>
            <div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#FDE047]" />
                <span>EFADO WAEC CBT — Boss Control</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-emerald-100 font-semibold">
                Signed in: {adminSession.adminEmail} • WAEC PIN DB (waec_cbt_pins)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadBossData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogoutAdmin()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>LOGOUT</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="flex flex-wrap gap-2 print:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateSection(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                activeSection === item.id
                  ? 'bg-[#0A4D2E] text-white shadow'
                  : 'bg-white border border-slate-200 text-[#0A1D4E] hover:bg-slate-50'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </section>

        {needsGoogleSync && !auth.currentUser && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="text-xs sm:text-sm font-bold">
              Connect your authorized Google Admin account ({adminSession.adminEmail}) once so live Firestore reads and writes sync immediately.
            </div>
            <button
              type="button"
              onClick={onLogin}
              className="px-4 py-2 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-xs font-black cursor-pointer"
            >
              Sync Google Database
            </button>
          </div>
        )}

        {adminToastErr && (
          <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold print:hidden">
            {adminToastErr}
          </div>
        )}
        {adminToast && (
          <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold print:hidden">
            {adminToast}
          </div>
        )}

        {activeSection === 'dashboard' && (
          <WaecAdminDashboardView
            pins={pins}
            students={students}
            orders={orders}
            blockedDevices={blockedDevices}
          />
        )}

        {activeSection === 'centres' && (
          <WaecAdminCentresView
            pins={pins}
            students={students}
            onUpdateCentre={handleUpdateCentre}
          />
        )}

        {activeSection === 'students' && (
          <WaecAdminStudentsView
            pins={pins}
            students={students}
            blockedDevices={blockedDevices}
            onToggleStudentBlock={handleToggleStudentBlock}
          />
        )}

        {activeSection === 'vendors' && (
          <WaecAdminVendorsView
            vendors={vendors}
            pins={pins}
            onCreateVendor={handleCreateVendor}
            onAssignPinsToVendor={handleAssignPinsToVendor}
          />
        )}

        {activeSection === 'pending-payments' && (
          <AdminVoucherAndTransferModule
            mode="pending-payments"
            adminToken={adminSession.token}
            adminEmail={adminSession.adminEmail}
            defaultExam="WAEC"
            accentTheme="emerald"
            onRequireGoogleSync={() => setNeedsGoogleSync(true)}
            onToast={(m) => {
              setAdminToastErr(null);
              setAdminToast(m);
            }}
            onError={(m) => {
              setAdminToast(null);
              setAdminToastErr(m);
            }}
          />
        )}

        {activeSection === 'voucher-generator' && (
          <AdminVoucherAndTransferModule
            mode="voucher-generator"
            adminToken={adminSession.token}
            adminEmail={adminSession.adminEmail}
            defaultExam="WAEC"
            accentTheme="emerald"
            onRequireGoogleSync={() => setNeedsGoogleSync(true)}
            onToast={(m) => {
              setAdminToastErr(null);
              setAdminToast(m);
            }}
            onError={(m) => {
              setAdminToast(null);
              setAdminToastErr(m);
            }}
          />
        )}

        {activeSection === 'transactions' && (
          <section className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-emerald-800">Total Sales Today</p>
                <p className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">
                  ₦{txSalesTotals.todayNgn.toLocaleString()}
                </p>
                <p className="text-[11px] font-bold text-emerald-900 mt-0.5">
                  {txSalesTotals.todayCount} paid transaction{txSalesTotals.todayCount === 1 ? '' : 's'}
                </p>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-sky-800">Total Sales This Month</p>
                <p className="text-2xl font-black text-sky-700 mt-1 tabular-nums">
                  ₦{txSalesTotals.monthNgn.toLocaleString()}
                </p>
                <p className="text-[11px] font-bold text-sky-900 mt-0.5">
                  {txSalesTotals.monthCount} paid transaction{txSalesTotals.monthCount === 1 ? '' : 's'}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-slate-500">All-Time WAEC Paystack Sales</p>
                <p className="text-2xl font-black text-[#0A1D4E] mt-1 tabular-nums">
                  ₦{txSalesTotals.totalAllTimeNgn.toLocaleString()}
                </p>
                <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                  {orders.length} total recorded checkout{orders.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E]">
                    WAEC Paystack PIN Transactions ({orders.length})
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    Every verified payment automatically creates a WAEC PIN saved to waec_cbt_pins using the same live Paystack bank.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadTransactionsExcelCsv}
                    disabled={orders.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>EXPORT TO EXCEL</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void loadBossData()}
                    disabled={loadingData}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                    <span>Refresh Sales</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                      <th className="py-3 px-3.5">Name</th>
                      <th className="py-3 px-3.5">Phone</th>
                      <th className="py-3 px-3.5">Amount</th>
                      <th className="py-3 px-3.5">PIN</th>
                      <th className="py-3 px-3.5">Reference</th>
                      <th className="py-3 px-3.5">Payment Method</th>
                      <th className="py-3 px-3.5">Date</th>
                      <th className="py-3 px-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-500 font-bold">
                          No WAEC Paystack PIN transactions yet.
                        </td>
                      </tr>
                    ) : (
                      orders.map((ord) => (
                        <tr key={ord.reference} className="hover:bg-slate-50/80">
                          <td className="py-2.5 px-3.5 font-bold text-[#0A1D4E]">
                            {ord.buyerName}
                            <span className="block text-[10px] text-slate-500 font-semibold">
                              {ord.type} • {ord.durationLabel}
                            </span>
                          </td>
                          <td className="py-2.5 px-3.5 font-mono text-xs text-slate-700">
                            {ord.buyerPhoneMasked}
                          </td>
                          <td className="py-2.5 px-3.5 font-black text-[#0A4D2E] whitespace-nowrap">
                            ₦{Number(ord.amountNgn).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                            {ord.pin || '—'}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                            {ord.reference}
                          </td>
                          <td className="py-2.5 px-3.5 text-xs font-bold text-slate-700 whitespace-nowrap">
                            {ord.paymentMethod || (ord.status === 'SUCCESS' ? 'Paystack' : '—')}
                          </td>
                          <td className="py-2.5 px-3.5 text-xs text-slate-600 whitespace-nowrap">
                            {new Date(ord.paidAt || ord.createdAt).toLocaleString('en-NG')}
                          </td>
                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                                  ord.status === 'SUCCESS'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : ord.status === 'FAILED'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {ord.status === 'SUCCESS'
                                  ? 'Success'
                                  : ord.status === 'FAILED'
                                  ? 'Failed'
                                  : 'Pending'}
                              </span>

                              {ord.status === 'PENDING' && (
                                <button
                                  type="button"
                                  disabled={recheckingRef === ord.reference}
                                  onClick={() => void handleRecheckTransaction(ord.reference)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0A1D4E] hover:bg-[#13295E] disabled:opacity-50 text-[#FDE047] text-[10px] font-black cursor-pointer"
                                >
                                  <RotateCw
                                    className={`w-3 h-3 ${
                                      recheckingRef === ord.reference ? 'animate-spin' : ''
                                    }`}
                                  />
                                  <span>Verify &amp; Fulfill</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'settings' && (
          <div className="space-y-6">
            <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-xl font-black text-[#0A1D4E]">WAEC Pin Prices Settings</h2>
                <p className="text-xs font-medium text-slate-600">
                  Edit Single WAEC PIN and Centre WAEC PIN prices anytime. Changes reflect immediately on /waec/buy-pin and Paystack checkout.
                </p>
              </div>

              <form onSubmit={handleSavePricingSettings} className="space-y-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-black text-[#0A4D2E] uppercase tracking-wider">
                    Single WAEC PIN Prices (For One Student)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {WAEC_SINGLE_PIN_PACKAGES.map((pkg) => {
                      const key = pkg.id as WaecSinglePackageId;
                      return (
                        <div key={pkg.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 space-y-1.5">
                          <label className="block text-xs font-black text-[#0A1D4E]">{pkg.label}</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-500">₦</span>
                            <input
                              type="number"
                              min={100}
                              max={1000000}
                              value={pricingConfig.single[key]}
                              onChange={(e) =>
                                setPricingConfig((prev) => ({
                                  ...prev,
                                  single: { ...prev.single, [key]: Number(e.target.value) },
                                }))
                              }
                              className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
                              required
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-black text-amber-800 uppercase tracking-wider">
                    Centre WAEC PIN Prices (Secondary School / Tutorial Centre / Cyber Cafe)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {WAEC_CENTRE_PIN_PACKAGES.map((pkg) => {
                      const key = pkg.id as WaecCentrePackageId;
                      return (
                        <div key={pkg.id} className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-1.5">
                          <label className="block text-xs font-black text-[#0A1D4E]">{pkg.label}</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-500">₦</span>
                            <input
                              type="number"
                              min={100}
                              max={1000000}
                              value={pricingConfig.centre[key]}
                              onChange={(e) =>
                                setPricingConfig((prev) => ({
                                  ...prev,
                                  centre: { ...prev.centre, [key]: Number(e.target.value) },
                                }))
                              }
                              className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
                              required
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPricing}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white text-sm font-black shadow cursor-pointer"
                >
                  <Save className="w-4 h-4 text-[#FDE047]" />
                  <span>{savingPricing ? 'Saving Prices...' : 'Save WAEC Pin Prices'}</span>
                </button>
              </form>
            </section>

            {/* LIVE PAYSTACK - REUSES SAME BANK AS JAMB */}
            <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-xl font-black text-[#0A1D4E] flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#0A4D2E]" />
                  <span>Paystack Live Settings (Shared e-fado.com Bank)</span>
                </h2>
                <p className="text-xs font-medium text-slate-600">
                  Live Paystack keys only — WAEC checkout automatically uses the same Live Paystack bank & credentials configured for JAMB unless overridden here.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold text-slate-500">Public Key (pk_live_...)</p>
                  <p className="text-sm font-mono font-black text-[#0A1D4E] mt-1 break-all">
                    {paystackPublicKeyInput || 'Using shared JAMB / e-fado.com Live key'}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold text-slate-500">Server Secret Key (sk_live_...)</p>
                  <p className="text-sm font-mono font-black text-emerald-700 mt-1">
                    {paystackSecretStatus.configured
                      ? `CONFIGURED (${paystackSecretStatus.masked}) [${paystackSecretStatus.source}]`
                      : 'Not configured on server yet'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSavePaystackSettings} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    PAYSTACK PUBLIC KEY (pk_live_...)
                  </label>
                  <input
                    type="text"
                    value={paystackPublicKeyInput}
                    onChange={(e) => setPaystackPublicKeyInput(e.target.value)}
                    placeholder="pk_live_..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-bold text-[#0A1D4E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Update Server PAYSTACK_SECRET_KEY (sk_live_...) — Masked on Server
                  </label>
                  <div className="relative">
                    <input
                      type={showSecretInput ? 'text' : 'password'}
                      value={paystackSecretKeyInput}
                      onChange={(e) => setPaystackSecretKeyInput(e.target.value)}
                      placeholder="Leave blank to keep existing shared live secret key"
                      className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-slate-300 font-mono text-sm font-bold text-[#0A1D4E]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecretInput((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                      aria-label="Toggle secret visibility"
                    >
                      {showSecretInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPaystack}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white text-sm font-black shadow cursor-pointer"
                >
                  <Save className="w-4 h-4 text-[#FDE047]" />
                  <span>{savingPaystack ? 'Saving Keys...' : 'Save Paystack Live Keys'}</span>
                </button>
              </form>
            </section>
          </div>
        )}

        {activeSection === 'pin-generator' && (
          <>
            <section className="grid grid-cols-2 sm:grid-cols-6 gap-3 print:hidden">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-slate-500">Total WAEC PINs</p>
                <p className="text-2xl font-black text-[#0A1D4E] mt-1 tabular-nums">{pinStats.total}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-emerald-800">UNUSED (Ready)</p>
                <p className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">{pinStats.unused}</p>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-indigo-800">SOLD</p>
                <p className="text-2xl font-black text-indigo-700 mt-1 tabular-nums">{pinStats.sold}</p>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-sky-800">ACTIVE</p>
                <p className="text-2xl font-black text-sky-700 mt-1 tabular-nums">{pinStats.active}</p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-amber-800">EXPIRED</p>
                <p className="text-2xl font-black text-amber-700 mt-1 tabular-nums">{pinStats.expired}</p>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-rose-800">BLOCKED</p>
                <p className="text-2xl font-black text-rose-700 mt-1 tabular-nums">{pinStats.blocked}</p>
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5 print:hidden">
              <div>
                <h2 className="text-xl font-black text-[#0A1D4E]">Generate New WAEC PIN Batch</h2>
                <p className="text-xs font-medium text-slate-500">
                  EFADO-WAEC-XXXX-XXXX readable codes (no O, 0, I, 1). Saved directly to waec_cbt_pins with status UNUSED.
                </p>
              </div>

              <form onSubmit={handleGeneratePins} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectPinType('SINGLE')}
                    className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                      pinType === 'SINGLE'
                        ? 'border-[#0A4D2E] bg-emerald-50'
                        : 'border-slate-200 bg-slate-50 hover:bg-white'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#0A4D2E] text-white flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#0A1D4E]">SINGLE WAEC PIN (1 Student / 1 Phone)</p>
                      <p className="text-xs text-slate-600 mt-0.5">₦500 to ₦5,000 • Cannot be shared across phones</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectPinType('CENTRE')}
                    className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                      pinType === 'CENTRE'
                        ? 'border-[#0A4D2E] bg-amber-50'
                        : 'border-slate-200 bg-slate-50 hover:bg-white'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#0A1D4E]">CENTRE WAEC PIN (School / Tutorial Centre)</p>
                      <p className="text-xs text-slate-600 mt-0.5">₦5,000 to ₦50,000 • Up to 10–100+ students</p>
                    </div>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-2">
                    {pinType === 'SINGLE' ? 'Select Single WAEC PIN Package' : 'Select Centre WAEC PIN Tier'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    {pinType === 'SINGLE'
                      ? liveSinglePackages.map((pkg) => (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => handleSelectSinglePkg(pkg.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              selectedSinglePkgId === pkg.id
                                ? 'border-[#0A4D2E] bg-emerald-50 ring-2 ring-[#0A4D2E]/20'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <p className="text-sm font-black text-[#0A4D2E]">₦{pkg.priceNgn.toLocaleString()}</p>
                            <p className="text-xs font-bold text-slate-700 mt-0.5">{pkg.label}</p>
                          </button>
                        ))
                      : liveCentrePackages.map((pkg) => (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => handleSelectCentrePkg(pkg.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              selectedCentrePkgId === pkg.id
                                ? 'border-amber-600 bg-amber-50 ring-2 ring-amber-500/20'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <p className="text-sm font-black text-amber-800">₦{pkg.priceNgn.toLocaleString()}</p>
                            <p className="text-xs font-bold text-slate-700 mt-0.5">{pkg.label}</p>
                          </button>
                        ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">Price (₦ Naira)</label>
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      value={priceNgn}
                      onChange={(e) => setPriceNgn(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">Duration (Days)</label>
                    <input
                      type="number"
                      min={1}
                      max={3650}
                      value={durationDays}
                      onChange={(e) => {
                        const days = Number(e.target.value);
                        setDurationDays(days);
                        if (pinType === 'SINGLE') {
                          setDurationLabel(days >= 150 ? 'Until WAEC Exam - Full Season' : `${days} Days Practice`);
                        }
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                      required
                    />
                  </div>

                  {pinType === 'CENTRE' ? (
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 mb-1">Students Limit</label>
                      <input
                        type="number"
                        min={1}
                        max={5000}
                        value={maxStudents}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setMaxStudents(val);
                          setDurationLabel(val >= 100 ? `${val} Students - Unlimited Centre` : `${val} Students`);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                        required
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 mb-1">Package Label</label>
                      <input
                        type="text"
                        value={durationLabel}
                        onChange={(e) => setDurationLabel(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                      required
                    />
                    <div className="flex gap-1.5 mt-1.5">
                      {[1, 10, 50, 100].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setQuantity(q)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-black cursor-pointer ${
                            quantity === q ? 'bg-[#0A4D2E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold">
                    {errorMessage}
                  </div>
                )}
                {statusMessage && (
                  <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold">
                    {statusMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white font-black text-sm sm:text-base shadow-md cursor-pointer"
                >
                  {generating ? 'GENERATING WAEC PINs...' : 'GENERATE WAEC PINs'}
                </button>
              </form>
            </section>

            <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E]">
                    WAEC PIN Inventory ({filteredPins.length})
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    Search, filter by Status/Type/Date, block cheating PINs, delete UNUSED PINs, or export Excel/PDF/Print.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPinsExcelCsv}
                    disabled={filteredPins.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Download Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={filteredPins.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <FileText className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    disabled={filteredPins.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#13295E] disabled:opacity-40 text-white text-xs font-black cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 print:hidden">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search WAEC PIN, Buyer, Student, Phone..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E]"
                  />
                </div>

                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as 'ALL' | WaecPinType)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
                >
                  <option value="ALL">All Types (Single & Centre)</option>
                  <option value="SINGLE">SINGLE PIN Only</option>
                  <option value="CENTRE">CENTRE PIN Only</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as 'ALL' | WaecPinStatus)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="UNUSED">UNUSED Only</option>
                  <option value="SOLD">SOLD Only</option>
                  <option value="ACTIVE">ACTIVE Only</option>
                  <option value="EXPIRED">EXPIRED Only</option>
                  <option value="BLOCKED">BLOCKED Only</option>
                </select>

                <div className="flex gap-2">
                  <select
                    value={filterDateRange}
                    onChange={(e) =>
                      setFilterDateRange(e.target.value as 'ALL' | 'TODAY' | '7D' | '30D' | 'CUSTOM')
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
                  >
                    <option value="ALL">All Dates</option>
                    <option value="TODAY">Today</option>
                    <option value="7D">Last 7 Days</option>
                    <option value="30D">Last 30 Days</option>
                    <option value="CUSTOM">Specific Date</option>
                  </select>
                  {filterDateRange === 'CUSTOM' && (
                    <input
                      type="date"
                      value={filterExactDate}
                      onChange={(e) => setFilterExactDate(e.target.value)}
                      className="px-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E]"
                    />
                  )}
                </div>
              </div>

              <div className="hidden print:block mb-4">
                <h1 className="text-xl font-black">EFADO WAEC CBT - VENDOR PIN SHEET</h1>
                <p className="text-xs">
                  Printed on {new Date().toLocaleString('en-NG')} • {filteredPins.length} PINs
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                      <th className="py-3 px-3.5">PIN</th>
                      <th className="py-3 px-3.5">Type</th>
                      <th className="py-3 px-3.5">Price</th>
                      <th className="py-3 px-3.5">Duration / Students</th>
                      <th className="py-3 px-3.5">Buyer Name</th>
                      <th className="py-3 px-3.5">Phone</th>
                      <th className="py-3 px-3.5">Status</th>
                      <th className="py-3 px-3.5">Date Created</th>
                      <th className="py-3 px-3.5">Expiry Date</th>
                      <th className="py-3 px-3.5 print:hidden">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loadingData && filteredPins.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-8 text-center text-slate-500 font-bold">
                          Loading WAEC PINs...
                        </td>
                      </tr>
                    ) : filteredPins.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-8 text-center text-slate-500 font-bold">
                          No matching WAEC PINs found.
                        </td>
                      </tr>
                    ) : (
                      filteredPins.map((rec) => {
                        const effectiveStatus = getEffectiveStatus(rec);
                        const isBlocked = effectiveStatus === 'BLOCKED';
                        return (
                          <tr key={rec.pin} className="hover:bg-slate-50/80">
                            <td className="py-2.5 px-3.5 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                              {rec.pin}
                            </td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-black ${
                                  rec.type === 'CENTRE'
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-sky-100 text-sky-900'
                                }`}
                              >
                                {rec.type} ({rec.usedCount}/{rec.maxStudents})
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 font-extrabold text-slate-800 whitespace-nowrap">
                              ₦{Number(rec.priceNgn).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3.5 font-semibold text-slate-700">
                              {rec.durationLabel}
                            </td>
                            <td className="py-2.5 px-3.5 font-bold text-[#0A1D4E]">
                              {rec.buyerName || rec.activatedByName || '—'}
                              {rec.vendorName && (
                                <span className="block text-[10px] text-amber-700 font-semibold">
                                  Vendor: {rec.vendorName}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3.5 font-mono text-xs text-slate-700 whitespace-nowrap">
                              {rec.buyerPhoneMasked || rec.activatedByPhoneMasked || '—'}
                            </td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                                  effectiveStatus === 'UNUSED'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : effectiveStatus === 'SOLD'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : effectiveStatus === 'ACTIVE'
                                    ? 'bg-blue-100 text-blue-800'
                                    : effectiveStatus === 'BLOCKED'
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {effectiveStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-600 text-xs whitespace-nowrap">
                              {new Date(rec.createdAt).toLocaleDateString('en-NG')}
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-600 text-xs whitespace-nowrap">
                              {rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-NG') : '—'}
                            </td>
                            <td className="py-2.5 px-3.5 print:hidden whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(rec.pin)}
                                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                                  title="COPY PIN"
                                >
                                  {copiedPin === rec.pin ? (
                                    <Check className="w-3 h-3 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  <span>COPY</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => void handleTogglePinBlock(rec)}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-black inline-flex items-center gap-1 cursor-pointer ${
                                    isBlocked
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                      : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                                  }`}
                                  title={isBlocked ? 'UNBLOCK PIN' : 'BLOCK PIN'}
                                >
                                  {isBlocked ? (
                                    <>
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>UNBLOCK</span>
                                    </>
                                  ) : (
                                    <>
                                      <Ban className="w-3 h-3" />
                                      <span>BLOCK PIN</span>
                                    </>
                                  )}
                                </button>

                                {effectiveStatus === 'UNUSED' && !rec.isSold && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteUnusedPin(rec.pin)}
                                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                                    title="DELETE PIN"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>DELETE</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
