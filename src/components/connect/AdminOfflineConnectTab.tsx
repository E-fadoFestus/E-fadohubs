import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  Loader2,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { auth, collection, db, doc, onSnapshot, writeBatch, updateDoc } from '../../firebase';
import {
  OFFLINE_CONNECT_PLANS,
  getOfflinePinDisplayStatus,
  type OfflineDisplayStatus,
  type OfflinePinRecord,
  type OfflinePlanId,
} from '../../constants/offlineConnectConfig';
import { ManualVerifyPaymentBar } from '../payments/ManualVerifyPaymentBar';

interface AdminOfflineConnectTabProps {
  adminToken: string;
  adminEmail: string;
  onRequireGoogleSync?: () => void;
}

export const AdminOfflineConnectTab: React.FC<AdminOfflineConnectTabProps> = ({
  adminToken,
  onRequireGoogleSync,
}) => {
  const [pins, setPins] = useState<OfflinePinRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Bulk generator controls
  const [selectedPlanId, setSelectedPlanId] = useState<OfflinePlanId>('starter_7d');
  const [quantity, setQuantity] = useState<number>(10);

  // Search & filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState<'ALL' | OfflinePlanId>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | OfflineDisplayStatus>('ALL');

  // UI feedback & print view
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedSingle, setCopiedSingle] = useState<string | null>(null);
  const [showScratchPrintModal, setShowScratchPrintModal] = useState(false);
  const [togglingPin, setTogglingPin] = useState<string | null>(null);

  const buildHeaders = useCallback(async () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'EFADO-Admin',
    };
    if (adminToken) headers['x-admin-session'] = adminToken;
    const fbToken = await auth.currentUser?.getIdToken().catch(() => '');
    if (fbToken) headers['Authorization'] = `Bearer ${fbToken}`;
    return headers;
  }, [adminToken]);

  const loadOfflinePins = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const headers = await buildHeaders();
      const resp = await fetch('/api/offline-connect/admin/overview', {
        headers,
        credentials: 'include',
      });
      const json = await resp.json();
      if (!resp.ok || !json?.ok) {
        throw new Error(json?.message || 'Could not load Offline Connect PINs.');
      }
      if (Array.isArray(json.pins)) {
        setPins(json.pins);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error loading Offline Connect PINs.');
    } finally {
      setLoading(false);
    }
  }, [buildHeaders]);

  useEffect(() => {
    void loadOfflinePins();
  }, [loadOfflinePins]);

  // Real-time Firestore listener when signed in as Google Admin
  useEffect(() => {
    if (!auth.currentUser) return;
    const unsub = onSnapshot(
      collection(db, 'offline_connect_pins'),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as OfflinePinRecord)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setPins(list);
      },
      () => {
        // Fallback relies on REST overview endpoint
      }
    );
    return () => unsub();
  }, [auth.currentUser?.uid]);

  const handleBulkGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const cleanQty = Math.min(200, Math.max(1, Math.floor(Number(quantity) || 10)));
      const headers = await buildHeaders();
      const resp = await fetch('/api/offline-connect/admin/generate-bulk', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ planId: selectedPlanId, quantity: cleanQty }),
      });
      const json = await resp.json();
      if (!resp.ok || !json?.ok) {
        throw new Error(json?.message || 'Bulk generation failed.');
      }

      const createdList: OfflinePinRecord[] = Array.isArray(json.pins) ? json.pins : [];

      // Client Firestore writeBatch fallback if server lacks service account key
      if (json.needsClientFirestoreSync && createdList.length > 0) {
        if (!auth.currentUser) {
          onRequireGoogleSync?.();
          throw new Error('Click "Sync Google Database" above once to commit bulk PINs to live Firestore.');
        }
        const batch = writeBatch(db);
        for (const rec of createdList) {
          batch.set(doc(db, 'offline_connect_pins', rec.pin), rec);
        }
        await batch.commit();
      }

      setPins((prev) => {
        const map = new Map<string, OfflinePinRecord>();
        for (const p of createdList) map.set(p.pin, p);
        for (const p of prev) if (!map.has(p.pin)) map.set(p.pin, p);
        return Array.from(map.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
      setStatusMsg(`Generated ${createdList.length} ${json.plan?.badge || ''} Offline Connect PINs as UNUSED!`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not generate bulk vouchers.');
    } finally {
      setGenerating(false);
    }
  };

  const handleTogglePinStatus = async (rec: OfflinePinRecord) => {
    const action = rec.status === 'BLOCKED' ? 'REACTIVATE' : 'DEACTIVATE';
    setTogglingPin(rec.pin);
    setErrorMsg(null);
    try {
      const headers = await buildHeaders();
      const resp = await fetch('/api/offline-connect/admin/toggle-status', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ pin: rec.pin, action }),
      });
      const json = await resp.json();
      if (!resp.ok || !json?.ok) {
        throw new Error(json?.message || 'Could not update PIN status.');
      }
      if (json.needsClientFirestoreSync) {
        if (!auth.currentUser) {
          onRequireGoogleSync?.();
          throw new Error('Sync Google Database required to update PIN status.');
        }
        await updateDoc(doc(db, 'offline_connect_pins', rec.pin), json.patch);
      }
      setPins((prev) =>
        prev.map((p) => (p.pin === rec.pin ? { ...p, ...json.patch } : p))
      );
      setStatusMsg(json.message);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Status toggle failed.');
    } finally {
      setTogglingPin(null);
    }
  };

  const filteredPins = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return pins.filter((rec) => {
      const dispStatus = getOfflinePinDisplayStatus(rec);
      if (filterPlan !== 'ALL' && rec.planId !== filterPlan) return false;
      if (filterStatus !== 'ALL' && dispStatus !== filterStatus) return false;
      if (!q) return true;
      const hay = [
        rec.pin,
        rec.buyerName,
        rec.activatedByName,
        rec.buyerPhone,
        rec.buyerPhoneMasked,
        rec.activatedByPhone,
        rec.activatedByPhoneMasked,
        rec.buyerEmail,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [pins, searchTerm, filterPlan, filterStatus]);

  const stats = useMemo(() => {
    let unused = 0;
    let used = 0;
    let expired = 0;
    let deactivated = 0;
    let totalOnlineRevenue = 0;

    for (const rec of pins) {
      const st = getOfflinePinDisplayStatus(rec);
      if (st === 'UNUSED') unused += 1;
      else if (st === 'USED') used += 1;
      else if (st === 'EXPIRED') expired += 1;
      else deactivated += 1;

      if (rec.source !== 'ADMIN' || st === 'USED') {
        totalOnlineRevenue += Number(rec.priceNgn || 0);
      }
    }
    return { total: pins.length, unused, used, expired, deactivated, totalOnlineRevenue };
  }, [pins]);

  const handleCopyAll = () => {
    if (filteredPins.length === 0) return;
    const text = filteredPins
      .map((p) => `${p.pin} | ${p.planBadge} | ₦${p.priceNgn} | ${p.durationDays}d | ${getOfflinePinDisplayStatus(p)}`)
      .join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadPdf = () => {
    if (filteredPins.length === 0) return;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();

    const drawHeader = (pageNum: number) => {
      pdf.setFillColor(10, 29, 78);
      pdf.rect(0, 0, pw, 22, 'F');
      pdf.setFillColor(10, 77, 46);
      pdf.rect(0, 20, pw, 3, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.text('EFADO OFFLINE CONNECT MODE — OFFICIAL VOUCHER & PIN REGISTER', 12, 10);
      pdf.setFontSize(8.5);
      pdf.setFont('helvetica', 'normal');
      pdf.text(
        `Generated: ${new Date().toLocaleDateString('en-NG')} | Records: ${filteredPins.length} | Page ${pageNum}`,
        12,
        16
      );
      pdf.setTextColor(15, 23, 42);
    };

    const drawColHeaders = (yPos: number) => {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.text('PIN', 12, yPos);
      pdf.text('PLAN', 68, yPos);
      pdf.text('PRICE', 102, yPos);
      pdf.text('DAYS', 122, yPos);
      pdf.text('STATUS', 136, yPos);
      pdf.text('STUDENT NAME', 164, yPos);
      pdf.text('PHONE', 210, yPos);
      pdf.text('EXPIRY', 248, yPos);
      pdf.line(12, yPos + 2, pw - 12, yPos + 2);
    };

    let pageNum = 1;
    drawHeader(pageNum);
    let y = 31;
    drawColHeaders(y);
    y += 7;

    filteredPins.forEach((rec) => {
      if (y > ph - 14) {
        pdf.addPage();
        pageNum += 1;
        drawHeader(pageNum);
        y = 31;
        drawColHeaders(y);
        y += 7;
      }

      const name = rec.activatedByName || rec.buyerName || '—';
      const phone = rec.activatedByPhoneMasked || rec.buyerPhoneMasked || rec.buyerPhone || '—';
      const exp = rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-NG') : '—';

      pdf.setFont('courier', 'bold');
      pdf.setFontSize(8);
      pdf.text(rec.pin, 12, y);
      pdf.setFont('helvetica', 'normal');
      pdf.text(String(rec.planBadge || rec.planLabel).slice(0, 18), 68, y);
      pdf.text(`NGN ${Number(rec.priceNgn).toLocaleString()}`, 102, y);
      pdf.text(`${rec.durationDays}d`, 122, y);
      pdf.text(getOfflinePinDisplayStatus(rec), 136, y);
      pdf.text(String(name).slice(0, 24), 164, y);
      pdf.text(String(phone).slice(0, 18), 210, y);
      pdf.text(exp, 248, y);
      pdf.setDrawColor(226, 232, 240);
      pdf.line(12, y + 2, pw - 12, y + 2);
      y += 6.5;
    });

    pdf.save(`efado-offline-connect-pins-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Isolated Dashboard Header */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0A1D4E] via-[#0F2D6E] to-[#0A4D2E] text-white p-6 shadow-lg flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FDE047] text-[#0A1D4E] flex items-center justify-center shrink-0">
            <WifiOff className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              OFFLINE CONNECT MODE PINs (Isolated Register)
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 font-semibold">
              Dedicated to EFADO HUB Connect (Mode A &amp; Mode B) — Completely separate from Exam PINs
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadOfflinePins()}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Table</span>
        </button>
      </section>

      {/* Own Dashboard Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 print:hidden">
        {[
          { label: 'Total PINs', value: stats.total, cls: 'bg-[#FFFDF7] border-[#0A1D4E]/20 text-[#0A1D4E]' },
          { label: 'Unused', value: stats.unused, cls: 'bg-sky-50 border-sky-200 text-[#0F4C8C]' },
          { label: 'Used / Active', value: stats.used, cls: 'bg-emerald-50 border-emerald-200 text-[#0A4D2E]' },
          { label: 'Expired', value: stats.expired, cls: 'bg-amber-50 border-amber-200 text-amber-800' },
          { label: 'Deactivated', value: stats.deactivated, cls: 'bg-rose-50 border-rose-200 text-rose-800' },
          {
            label: 'PIN Value (₦)',
            value: `₦${stats.totalOnlineRevenue.toLocaleString()}`,
            cls: 'bg-[#0A4D2E] border-[#0A4D2E] text-[#FDE047]',
          },
        ].map((card) => (
          <div key={card.label} className={`rounded-2xl border p-4 shadow-sm ${card.cls}`}>
            <p className="text-[11px] font-black uppercase tracking-wider opacity-80">{card.label}</p>
            <p className="text-xl sm:text-2xl font-black mt-1 tabular-nums">{card.value}</p>
          </div>
        ))}
      </section>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm font-bold flex items-center justify-between print:hidden">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-[#0A4D2E] text-xs sm:text-sm font-bold flex items-center justify-between print:hidden">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {statusMsg}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="print:hidden">
        <ManualVerifyPaymentBar
          variant="pins"
          productType="OFFLINE_CONNECT"
          compact
          onVerified={() => void loadOfflinePins()}
        />
      </div>

      {/* Bulk Generator Form */}
      <form
        onSubmit={handleBulkGenerate}
        className="rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E]/30 p-5 sm:p-6 space-y-4 shadow-sm print:hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0A4D2E]" />
            <span>Generate Bulk Offline Connect Vouchers (Saved as UNUSED)</span>
          </h3>
          <span className="text-xs font-mono font-bold text-[#0A4D2E]">
            Format: EFADO-OFFLINE-XXXX-XXXX
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-black uppercase text-[#0A1D4E] mb-1.5">
              Select Plan
            </label>
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value as OfflinePlanId)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-[#0A1D4E]"
            >
              {OFFLINE_CONNECT_PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  ₦{p.priceNgn.toLocaleString()} — {p.durationLabel} ({p.badge})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-black uppercase text-[#0A1D4E] mb-1.5">
              Quantity (10, 50, 100, 200)
            </label>
            <div className="flex items-center gap-1.5">
              {[10, 50, 100, 200].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuantity(q)}
                  className={`min-h-[46px] px-3 rounded-xl text-xs font-black border ${
                    quantity === q
                      ? 'bg-[#0A1D4E] text-[#FDE047] border-[#0A1D4E]'
                      : 'bg-white text-[#0A1D4E] border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {q}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={200}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-20 min-h-[46px] px-2.5 rounded-xl bg-white border border-slate-300 text-sm font-black text-center tabular-nums"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={generating}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-md disabled:opacity-60 whitespace-nowrap"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>GENERATE BULK OFFLINE VOUCHERS</span>
            </button>
          </div>
        </div>
      </form>

      {/* Filters + Export / Scratch Card Print Bar */}
      <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4 shadow-sm print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by PIN / Name / Phone..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs sm:text-sm font-semibold"
              />
            </div>

            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value as any)}
              className="min-h-[40px] px-3 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-bold text-[#0A1D4E]"
            >
              <option value="ALL">All Plans</option>
              {OFFLINE_CONNECT_PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  ₦{p.priceNgn.toLocaleString()} ({p.badge})
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="min-h-[40px] px-3 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-bold text-[#0A1D4E]"
            >
              <option value="ALL">All Statuses</option>
              <option value="UNUSED">Unused</option>
              <option value="USED">Used / Active</option>
              <option value="EXPIRED">Expired</option>
              <option value="DEACTIVATED">Deactivated</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={filteredPins.length === 0}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              {copiedAll ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedAll ? 'Copied All!' : 'Copy All'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={filteredPins.length === 0}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#07163B] text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              <FileDown className="w-4 h-4 text-[#FDE047]" />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setShowScratchPrintModal(true)}
              disabled={filteredPins.length === 0}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              <span>Print as Scratch Cards</span>
            </button>
          </div>
        </div>

        {/* Dedicated Offline Connect PINs Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF7F0] border-b border-slate-200 text-[#0A1D4E] font-black uppercase tracking-wider">
                <th className="py-3 px-3">PIN</th>
                <th className="py-3 px-3">Plan</th>
                <th className="py-3 px-3">Price</th>
                <th className="py-3 px-3">Days</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Student Name</th>
                <th className="py-3 px-3">Phone</th>
                <th className="py-3 px-3">Date Generated</th>
                <th className="py-3 px-3">Date Used</th>
                <th className="py-3 px-3">Expiry Date</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPins.map((rec) => {
                const st = getOfflinePinDisplayStatus(rec);
                const statusCls =
                  st === 'UNUSED'
                    ? 'bg-sky-100 text-[#0F4C8C]'
                    : st === 'USED'
                      ? 'bg-emerald-100 text-[#0A4D2E]'
                      : st === 'EXPIRED'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800';
                const studentName = rec.activatedByName || rec.buyerName || '—';
                const phone = rec.activatedByPhone || rec.buyerPhone || rec.activatedByPhoneMasked || rec.buyerPhoneMasked || '—';
                return (
                  <tr key={rec.pin} className="hover:bg-[#FAF7F0]/70">
                    <td className="py-2.5 px-3 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(rec.pin).catch(() => {});
                          setCopiedSingle(rec.pin);
                          setTimeout(() => setCopiedSingle(null), 1500);
                        }}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <span>{rec.pin}</span>
                        {copiedSingle === rec.pin ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-50" />
                        )}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 font-bold whitespace-nowrap">{rec.planBadge || rec.planLabel}</td>
                    <td className="py-2.5 px-3 font-black tabular-nums whitespace-nowrap">
                      ₦{Number(rec.priceNgn || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-bold tabular-nums">{rec.durationDays}d</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${statusCls}`}>
                        {st}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold">{studentName}</td>
                    <td className="py-2.5 px-3 font-mono">{phone}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {rec.createdAt ? new Date(rec.createdAt).toLocaleDateString('en-NG') : '—'}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {rec.activatedAt ? new Date(rec.activatedAt).toLocaleDateString('en-NG') : '—'}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-NG') : 'Starts on use'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        disabled={togglingPin === rec.pin}
                        onClick={() => handleTogglePinStatus(rec)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap ${
                          rec.status === 'BLOCKED'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-100 hover:bg-rose-200 text-rose-800'
                        }`}
                      >
                        <Ban className="w-3 h-3" />
                        <span>{rec.status === 'BLOCKED' ? 'Reactivate' : 'Deactivate'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredPins.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-slate-500 font-semibold">
                    {loading
                      ? 'Loading Offline Connect PINs...'
                      : 'No Offline Connect PINs match your filter yet. Generate bulk vouchers above!'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable Scratch Card Grid Modal */}
      {showScratchPrintModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
          <div className="w-full max-w-5xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl print:shadow-none print:rounded-none print:p-0">
            <div className="flex items-center justify-between border-b pb-3 print:hidden">
              <div>
                <h3 className="text-lg font-black text-[#0A1D4E]">
                  Printable EFADO Offline Connect Scratch Cards ({filteredPins.length})
                </h3>
                <p className="text-xs text-slate-600 font-semibold">
                  Cut along card borders. Valid for both Mode A (Normal) &amp; Mode B (Offline Connect).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#0A4D2E] text-[#FDE047] text-xs font-black inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Scratch Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowScratchPrintModal(false)}
                  className="px-3 py-2 rounded-xl bg-slate-200 text-[#0A1D4E] text-xs font-black"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[70vh] overflow-y-auto print:max-h-none print:overflow-visible print:grid-cols-2">
              {filteredPins.map((rec) => (
                <div
                  key={rec.pin}
                  className="rounded-2xl border-2 border-dashed border-[#0A4D2E] bg-[#FFFDF7] p-4 space-y-2 break-inside-avoid"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase text-[#0A4D2E]">
                      EFADO OFFLINE CONNECT
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#0A1D4E] text-[#FDE047] text-[10px] font-black">
                      ₦{Number(rec.priceNgn).toLocaleString()} · {rec.durationDays} Days
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0A4D2E] text-center">
                    <p className="text-[10px] text-emerald-200 font-bold uppercase">Scratch / Access PIN</p>
                    <p className="font-mono text-sm font-black text-[#FDE047] tracking-wider">
                      {rec.pin}
                    </p>
                  </div>
                  <p className="text-[10px] text-slate-700 font-semibold leading-snug">
                    1. Visit <strong>e-fado.com</strong> -&gt; EFADO Connect -&gt; Offline Mode. 2. Enter PIN once online to bind your device. Enjoy No Data, No Wahala!
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
