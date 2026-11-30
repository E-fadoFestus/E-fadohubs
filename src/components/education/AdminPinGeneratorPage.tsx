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
  Lock,
  Building2,
  User,
  Trash2,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  db,
  auth,
  collection,
  doc,
  getDocs,
  query,
  orderBy,
  writeBatch,
  deleteDoc,
  FirestoreOperationType,
  handleFirestoreError,
} from '../../firebase';
import {
  SINGLE_PIN_PACKAGES,
  CENTRE_PIN_PACKAGES,
  isJambPinAdmin,
  generateSinglePinCodeBrowser,
  type JambPinType,
  type JambPinStatus,
  type JambPinRecord,
} from '../../constants/jambPinConfig';
import type { UserProfile } from '../../types';

interface AdminPinGeneratorPageProps {
  user: UserProfile | null;
  onBack: () => void;
  onLogin: () => void;
}

function getEffectiveStatus(record: JambPinRecord): JambPinStatus {
  if (record.status === 'EXPIRED') return 'EXPIRED';
  if (record.expiresAt && Date.now() >= new Date(record.expiresAt).getTime()) {
    return 'EXPIRED';
  }
  return record.status || 'UNUSED';
}

export const AdminPinGeneratorPage: React.FC<AdminPinGeneratorPageProps> = ({
  user,
  onBack,
  onLogin,
}) => {
  const isAuthorizedAdmin = isJambPinAdmin(user);

  const [pinType, setPinType] = useState<JambPinType>('SINGLE');
  const [selectedSinglePkgId, setSelectedSinglePkgId] = useState<string>(SINGLE_PIN_PACKAGES[1].id);
  const [selectedCentrePkgId, setSelectedCentrePkgId] = useState<string>(CENTRE_PIN_PACKAGES[0].id);
  const [priceNgn, setPriceNgn] = useState<number>(SINGLE_PIN_PACKAGES[1].priceNgn);
  const [durationDays, setDurationDays] = useState<number>(SINGLE_PIN_PACKAGES[1].durationDays);
  const [durationLabel, setDurationLabel] = useState<string>(SINGLE_PIN_PACKAGES[1].label);
  const [maxStudents, setMaxStudents] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(10);

  const [pins, setPins] = useState<JambPinRecord[]>([]);
  const [loadingPins, setLoadingPins] = useState<boolean>(false);
  const [generating, setGenerating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<'ALL' | JambPinType>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | JambPinStatus>('ALL');

  const handleSelectPinType = (nextType: JambPinType) => {
    setPinType(nextType);
    if (nextType === 'SINGLE') {
      const pkg = SINGLE_PIN_PACKAGES.find((p) => p.id === selectedSinglePkgId) || SINGLE_PIN_PACKAGES[0];
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(1);
    } else {
      const pkg = CENTRE_PIN_PACKAGES.find((p) => p.id === selectedCentrePkgId) || CENTRE_PIN_PACKAGES[0];
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(pkg.maxStudents);
    }
  };

  const handleSelectSinglePkg = (pkgId: string) => {
    setSelectedSinglePkgId(pkgId);
    const pkg = SINGLE_PIN_PACKAGES.find((p) => p.id === pkgId);
    if (pkg) {
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(1);
    }
  };

  const handleSelectCentrePkg = (pkgId: string) => {
    setSelectedCentrePkgId(pkgId);
    const pkg = CENTRE_PIN_PACKAGES.find((p) => p.id === pkgId);
    if (pkg) {
      setPriceNgn(pkg.priceNgn);
      setDurationDays(pkg.durationDays);
      setDurationLabel(pkg.label);
      setMaxStudents(pkg.maxStudents);
    }
  };

  const loadPins = useCallback(async () => {
    if (!isAuthorizedAdmin || !auth.currentUser) return;
    setLoadingPins(true);
    setErrorMessage(null);
    try {
      const q = query(collection(db, 'jamb_cbt_pins'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list: JambPinRecord[] = snap.docs.map((d) => d.data() as JambPinRecord);
      setPins(list);
    } catch (err) {
      try {
        handleFirestoreError(err, FirestoreOperationType.LIST, 'jamb_cbt_pins');
      } catch (handledErr: any) {
        setErrorMessage(handledErr?.message || 'Unable to load PINs from database.');
      }
    } finally {
      setLoadingPins(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    void loadPins();
  }, [loadPins]);

  const handleGeneratePins = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!isAuthorizedAdmin || !auth.currentUser) {
      setErrorMessage('Admin Firebase authentication is required to generate PINs.');
      return;
    }

    const safeQty = Math.min(500, Math.max(1, Math.floor(Number(quantity) || 1)));
    const safePrice = Math.max(0, Math.round(Number(priceNgn) || 0));
    const safeDays = Math.max(1, Math.round(Number(durationDays) || 30));
    const safeStudents = pinType === 'SINGLE' ? 1 : Math.max(1, Math.round(Number(maxStudents) || 10));
    const finalLabel =
      pinType === 'SINGLE'
        ? durationLabel.trim() || `${safeDays} Days Practice`
        : durationLabel.trim() || `${safeStudents} Students`;

    setGenerating(true);
    try {
      const existingSet = new Set(pins.map((p) => p.pin));
      const newRecords: JambPinRecord[] = [];
      const nowIso = new Date().toISOString();
      const adminEmail = auth.currentUser.email || user?.email || 'admin@efado.com';

      while (newRecords.length < safeQty) {
        const candidate = generateSinglePinCodeBrowser();
        if (existingSet.has(candidate)) continue;
        existingSet.add(candidate);
        newRecords.push({
          pin: candidate,
          type: pinType,
          priceNgn: safePrice,
          durationDays: safeDays,
          durationLabel: finalLabel,
          maxStudents: safeStudents,
          usedCount: 0,
          status: 'UNUSED',
          deviceId: null,
          activatedByName: null,
          activatedByPhoneMasked: null,
          activatedAt: null,
          expiresAt: null,
          createdAt: nowIso,
          createdByEmail: adminEmail,
        });
      }

      // Write in Firestore batches of up to 400 documents
      for (let i = 0; i < newRecords.length; i += 400) {
        const chunk = newRecords.slice(i, i + 400);
        const batch = writeBatch(db);
        for (const rec of chunk) {
          batch.set(doc(db, 'jamb_cbt_pins', rec.pin), rec);
        }
        await batch.commit();
      }

      setPins((prev) => [...newRecords, ...prev]);
      setStatusMessage(
        `${newRecords.length} ${pinType === 'SINGLE' ? 'Single' : 'Centre'} PIN${newRecords.length > 1 ? 's' : ''} generated and saved with status UNUSED.`
      );
    } catch (err) {
      try {
        handleFirestoreError(err, FirestoreOperationType.WRITE, 'jamb_cbt_pins');
      } catch (handledErr: any) {
        setErrorMessage(handledErr?.message || 'Failed to generate and save PINs.');
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteUnusedPin = async (pinCode: string) => {
    try {
      await deleteDoc(doc(db, 'jamb_cbt_pins', pinCode));
      setPins((prev) => prev.filter((p) => p.pin !== pinCode));
      setStatusMessage(`PIN ${pinCode} deleted.`);
    } catch (err) {
      try {
        handleFirestoreError(err, FirestoreOperationType.DELETE, `jamb_cbt_pins/${pinCode}`);
      } catch (handledErr: any) {
        setErrorMessage(handledErr?.message || 'Could not delete PIN.');
      }
    }
  };

  const filteredPins = useMemo(() => {
    const term = searchTerm.trim().toUpperCase();
    return pins.filter((rec) => {
      const effectiveStatus = getEffectiveStatus(rec);
      if (filterType !== 'ALL' && rec.type !== filterType) return false;
      if (filterStatus !== 'ALL' && effectiveStatus !== filterStatus) return false;
      if (
        term &&
        !rec.pin.includes(term) &&
        !(rec.activatedByName || '').toUpperCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [pins, searchTerm, filterType, filterStatus]);

  const stats = useMemo(() => {
    let unused = 0;
    let active = 0;
    let expired = 0;
    pins.forEach((p) => {
      const st = getEffectiveStatus(p);
      if (st === 'UNUSED') unused++;
      else if (st === 'ACTIVE') active++;
      else expired++;
    });
    return { total: pins.length, unused, active, expired };
  }, [pins]);

  const handleDownloadExcelCsv = () => {
    if (filteredPins.length === 0) return;
    const headers = [
      'PIN',
      'Type',
      'Price (NGN)',
      'Duration',
      'Students Limit',
      'Used',
      'Status',
      'Date Created',
    ];
    const escapeCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredPins.map((rec) => [
      rec.pin,
      rec.type,
      rec.priceNgn,
      rec.durationLabel,
      rec.maxStudents,
      rec.usedCount,
      getEffectiveStatus(rec),
      new Date(rec.createdAt).toLocaleString('en-NG'),
    ]);
    const csvContent =
      '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `efado-jamb-pins-${new Date().toISOString().slice(0, 10)}.csv`;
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
      pdf.text('EFADO JAMB CBT - OFFICIAL VENDOR PIN SHEET', 12, 11);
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

    // Column headers
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text('PIN', 12, y);
    pdf.text('TYPE', 68, y);
    pdf.text('PRICE', 90, y);
    pdf.text('DURATION / STUDENTS', 114, y);
    pdf.text('STATUS', 170, y);
    pdf.line(12, y + 2, pageWidth - 12, y + 2);
    y += 8;

    pdf.setFont('courier', 'bold');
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
        pdf.setFont('courier', 'bold');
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

    pdf.save(`efado-jamb-pins-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = (pinCode: string) => {
    navigator.clipboard?.writeText(pinCode).catch(() => {});
    setCopiedPin(pinCode);
    setTimeout(() => setCopiedPin(null), 2000);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F3F6FA] text-[#0A1D4E] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#0A4D2E]/10 text-[#0A4D2E] flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#0A1D4E]">Admin Access Required</h1>
          <p className="text-sm font-medium text-slate-600">
            /admin/pin-generator is restricted to authorized EFADO Administrators only.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={onLogin}
              className="w-full py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white font-black text-sm cursor-pointer"
            >
              Sign In as Admin
            </button>
            <button
              type="button"
              onClick={onBack}
              className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#F3F6FA] text-[#0A1D4E] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-rose-200 rounded-3xl p-8 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-rose-700">Admin Access Only</h1>
          <p className="text-sm font-medium text-slate-600">
            Signed in as {user.email || user.displayName}. Only Admin can open /admin/pin-generator.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="w-full py-3.5 rounded-xl bg-[#0A1D4E] hover:bg-[#13295E] text-white font-black text-sm cursor-pointer"
          >
            Back to EFADO
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#0A1D4E] pb-16">
      <header className="bg-gradient-to-r from-[#0A4D2E] via-[#0F693F] to-[#0A4D2E] text-white px-4 sm:px-6 py-4 shadow-md print:hidden">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#FDE047]" />
                <span>EFADO JAMB PIN Generator</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-emerald-100 font-semibold">
                Admin Only (/admin/pin-generator) • Format: EFADO-JAMB-XXXX-XXXX
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-[#FDE047] text-[#0A4D2E] text-xs font-black">
              ADMIN: {user.email || user.displayName}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Summary Stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:hidden">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-bold text-slate-500">Total PINs</p>
            <p className="text-2xl font-black text-[#0A1D4E] mt-1 tabular-nums">{stats.total}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-bold text-emerald-800">UNUSED (Ready for Sale)</p>
            <p className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">{stats.unused}</p>
          </div>
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-bold text-sky-800">ACTIVE (Students)</p>
            <p className="text-2xl font-black text-sky-700 mt-1 tabular-nums">{stats.active}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-bold text-amber-800">EXPIRED</p>
            <p className="text-2xl font-black text-amber-700 mt-1 tabular-nums">{stats.expired}</p>
          </div>
        </section>

        {/* PIN Generator Form */}
        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-[#0A1D4E]">Generate New PIN Batch</h2>
              <p className="text-xs font-medium text-slate-500">
                12-character readable codes (no O, 0, I, 1). Saved directly to database with status UNUSED.
              </p>
            </div>
          </div>

          <form onSubmit={handleGeneratePins} className="space-y-5">
            {/* PIN Type Toggle */}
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
                  <p className="text-sm font-black text-[#0A1D4E]">SINGLE PIN (1 Student / 1 Phone)</p>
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
                  <p className="text-sm font-black text-[#0A1D4E]">CENTRE PIN (Tutorial Centre / School)</p>
                  <p className="text-xs text-slate-600 mt-0.5">₦5,000 to ₦50,000 • Up to 10–100+ students</p>
                </div>
              </button>
            </div>

            {/* Preset Packages */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-2">
                {pinType === 'SINGLE' ? 'Select Single PIN Package (or customize below)' : 'Select Centre PIN Tier (or customize below)'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {pinType === 'SINGLE'
                  ? SINGLE_PIN_PACKAGES.map((pkg) => (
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
                  : CENTRE_PIN_PACKAGES.map((pkg) => (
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

            {/* Editable Price, Duration / Max Students, Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Price (₦ Naira)</label>
                <input
                  type="number"
                  min={0}
                  max={1000000}
                  value={priceNgn}
                  onChange={(e) => setPriceNgn(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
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
                      setDurationLabel(days >= 150 ? 'Until JAMB Exam - Full Season' : `${days} Days Practice`);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                  required
                />
              </div>

              {pinType === 'CENTRE' ? (
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">Number of Students Limit</label>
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Quantity (Generate at once)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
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
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white font-black text-sm sm:text-base shadow-md transition-all cursor-pointer"
            >
              {generating ? 'GENERATING PINs...' : 'GENERATE PINs'}
            </button>
          </form>
        </section>

        {/* Export & Table Section */}
        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E]">
                PIN Inventory ({filteredPins.length})
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Download as Excel or PDF to send to schools and vendors, or print directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void loadPins()}
                disabled={loadingPins}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingPins ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadExcelCsv}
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
                onClick={handlePrint}
                disabled={filteredPins.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#13295E] disabled:opacity-40 text-white text-xs font-black cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search PIN or student name..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E]"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'ALL' | JambPinType)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
            >
              <option value="ALL">All Types (Single & Centre)</option>
              <option value="SINGLE">SINGLE PIN Only</option>
              <option value="CENTRE">CENTRE PIN Only</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'ALL' | JambPinStatus)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="UNUSED">UNUSED Only</option>
              <option value="ACTIVE">ACTIVE Only</option>
              <option value="EXPIRED">EXPIRED Only</option>
            </select>
          </div>

          {/* Print Header */}
          <div className="hidden print:block mb-4">
            <h1 className="text-xl font-black">EFADO JAMB CBT - VENDOR PIN SHEET</h1>
            <p className="text-xs">Printed on {new Date().toLocaleString('en-NG')} • {filteredPins.length} PINs</p>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                  <th className="py-3 px-3.5">PIN</th>
                  <th className="py-3 px-3.5">Type</th>
                  <th className="py-3 px-3.5">Price</th>
                  <th className="py-3 px-3.5">Duration</th>
                  <th className="py-3 px-3.5">Status</th>
                  <th className="py-3 px-3.5">Date Created</th>
                  <th className="py-3 px-3.5 print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingPins && filteredPins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 font-bold">
                      Loading PINs...
                    </td>
                  </tr>
                ) : filteredPins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 font-bold">
                      No PINs yet. Use "GENERATE PINs" above to create PINs.
                    </td>
                  </tr>
                ) : (
                  filteredPins.map((rec) => {
                    const effectiveStatus = getEffectiveStatus(rec);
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
                        <td className="py-2.5 px-3.5 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                              effectiveStatus === 'UNUSED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : effectiveStatus === 'ACTIVE'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {effectiveStatus}
                          </span>
                          {rec.activatedByName && (
                            <span className="block text-[10px] text-slate-500 font-semibold mt-0.5">
                              {rec.activatedByName}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-600 text-xs whitespace-nowrap">
                          {new Date(rec.createdAt).toLocaleDateString('en-NG', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-2.5 px-3.5 print:hidden whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopy(rec.pin)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                              title="Copy PIN"
                            >
                              {copiedPin === rec.pin ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            {effectiveStatus === 'UNUSED' && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteUnusedPin(rec.pin)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                                title="Delete UNUSED PIN"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
      </main>
    </div>
  );
};
