import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Printer,
  Sparkles,
  Store,
  Ticket,
  Users,
} from 'lucide-react';
import { adminApiFetch } from './adminApi';
import {
  CLASS_DAYS_OPTIONS,
  CLASS_HOURS_OPTIONS,
  CLASS_TIME_OPTIONS,
  buildClassGroupMeta,
  calculateSeminarNgnAmount,
  type ClassTimeValue,
} from '../../constants/classGrouping';
import {
  formatReadableDate,
  type SeminarAccessCodeRecord,
} from '../../constants/seminarManagerConfig';

export interface SeminarVoucherBatchSummary {
  batchId: string;
  groupId: string;
  classLabel: string;
  hoursLabel: string;
  minutesPerDay: number;
  days: number;
  classTime: string;
  timeLabel: string;
  seminarTopic: string;
  priceNgn: number;
  vendorName: string;
  totalCount: number;
  unusedCount: number;
  usedCount: number;
  createdAt: string;
  codes: string[];
}

interface GenerateVoucherResponse {
  success: boolean;
  batchId?: string;
  quantity?: number;
  persistedCount?: number;
  groupId?: string;
  classLabel?: string;
  hoursLabel?: string;
  days?: number;
  timeLabel?: string;
  priceNgn?: number;
  totalValueNgn?: number;
  seminarTopic?: string;
  vendorName?: string;
  codes?: SeminarAccessCodeRecord[];
  message?: string;
  error?: string;
}

function downloadCsvFile(filename: string, rows: string[][]): void {
  const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function printVoucherCards(items: Array<{
  code: string;
  groupId: string;
  hoursLabel: string;
  days: number;
  timeLabel: string;
  topic: string;
  priceNgn: number;
  vendorName: string;
}>): void {
  const escapeHtml = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const cardsHtml = items
    .map(
      (item) => `
      <div style="border:2px dashed #b45309;border-radius:12px;padding:12px 14px;background:#fffbeb;page-break-inside:avoid;">
        <div style="font-size:10px;font-weight:800;letter-spacing:0.06em;color:#92400e;text-transform:uppercase;">EFADO Seminar Voucher</div>
        <div style="font-family:monospace;font-size:18px;font-weight:900;color:#0a1d4e;margin:4px 0;">${escapeHtml(item.code)}</div>
        <div style="font-size:11px;font-weight:700;color:#1e293b;">${escapeHtml(item.topic)}</div>
        <div style="font-size:11px;color:#334155;margin-top:4px;">${escapeHtml(item.hoursLabel)} · ${item.days} ${item.days === 1 ? 'Day' : 'Days'} · ${escapeHtml(item.timeLabel)}</div>
        <div style="font-size:11px;font-weight:800;color:#0066f5;margin-top:2px;">Group: ${escapeHtml(item.groupId)} · Price: ₦${Number(item.priceNgn || 0).toLocaleString()}</div>
        <div style="font-size:10px;color:#475569;margin-top:4px;">Vendor: ${escapeHtml(item.vendorName || 'Unassigned')} · Activate at e-fado.com</div>
      </div>`
    )
    .join('');

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(`<!doctype html><html><head><title>EFADO Seminar Codes</title></head><body style="font-family:system-ui,-apple-system,sans-serif;padding:16px;"><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">${cardsHtml}</div></body></html>`);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      try {
        document.body.removeChild(iframe);
      } catch {}
    }, 1500);
  }, 250);
}

export const AdminSeminarCodeCreator: React.FC<{
  adminToken?: string | null;
  batches: SeminarVoucherBatchSummary[];
  allCodes: SeminarAccessCodeRecord[];
  onGenerated: () => Promise<void> | void;
  onToast: (msg: string) => void;
  onError: (msg: string) => void;
}> = ({ adminToken, batches, allCodes, onGenerated, onToast, onError }) => {
  // Exact same 3 selectors as Pay For JAMB Seminar page
  const [minutesPerDay, setMinutesPerDay] = useState<number>(30);
  const [daysCount, setDaysCount] = useState<number>(1);
  const [classTime, setClassTime] = useState<ClassTimeValue>('8AM');

  const [topic, setTopic] = useState<string>('JAMB English Masterclass');
  const [quantity, setQuantity] = useState<string>('50');
  const [vendorName, setVendorName] = useState<string>('');
  const [generating, setGenerating] = useState(false);

  const [latestBatch, setLatestBatch] = useState<GenerateVoucherResponse | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [assigningBatchId, setAssigningBatchId] = useState<string | null>(null);
  const [vendorDrafts, setVendorDrafts] = useState<Record<string, string>>({});

  const selectedMeta = useMemo(
    () => buildClassGroupMeta(minutesPerDay, classTime),
    [minutesPerDay, classTime]
  );

  const numericQty = Math.max(0, Math.floor(Number(quantity) || 0));
  const unitPriceNgn = useMemo(
    () => calculateSeminarNgnAmount(minutesPerDay, daysCount, 'seminar'),
    [minutesPerDay, daysCount]
  );
  const totalValueNgn = unitPriceNgn * Math.min(200, Math.max(0, numericQty));

  const copyText = (key: string, text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    onToast(label);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeta) {
      onError('Please select Hours Per Day and Class Time.');
      return;
    }
    if (numericQty < 1 || numericQty > 200) {
      onError('Quantity must be between 1 and 200 codes per batch.');
      return;
    }

    setGenerating(true);
    try {
      const res = await adminApiFetch<GenerateVoucherResponse>(
        '/api/jamb-admin/seminar/vouchers/generate',
        {
          method: 'POST',
          body: JSON.stringify({
            minutesPerDay,
            days: daysCount,
            classTime,
            topic: topic.trim() || `${selectedMeta.classLabel} Live Seminar`,
            quantity: numericQty,
            vendorName: vendorName.trim(),
          }),
        },
        adminToken
      );

      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not generate Seminar Codes.');
        return;
      }

      setLatestBatch(res.data);
      onToast(
        res.data.message || `Generated ${res.data.quantity || numericQty} Seminar Codes.`
      );
      await onGenerated();
    } catch (err: any) {
      onError(err?.message || 'Could not generate Seminar Codes.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAssignVendor = async (batchId: string) => {
    const nextVendor = String(vendorDrafts[batchId] ?? '').trim();
    if (!nextVendor) {
      onError('Please enter a Vendor / Agent name first.');
      return;
    }

    setAssigningBatchId(batchId);
    try {
      const res = await adminApiFetch<{
        success: boolean;
        message?: string;
        error?: string;
      }>(
        '/api/jamb-admin/seminar/vouchers/assign-vendor',
        {
          method: 'POST',
          body: JSON.stringify({ batchId, vendorName: nextVendor }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not assign vendor.');
        return;
      }
      onToast(res.data.message || `Assigned batch to ${nextVendor}.`);
      setVendorDrafts((prev) => ({ ...prev, [batchId]: '' }));
      await onGenerated();
    } catch (err: any) {
      onError(err?.message || 'Could not assign vendor.');
    } finally {
      setAssigningBatchId(null);
    }
  };

  const exportBatchCsv = (batch: SeminarVoucherBatchSummary) => {
    const codeSet = new Set(batch.codes);
    const matching = allCodes.filter((c) => codeSet.has(c.code));
    const rows: string[][] = [
      ['Code', 'Status', 'Group', 'Hours', 'Days', 'Class Time', 'Course / Topic', 'Price (NGN)', 'Vendor / Agent', 'Student Name', 'Student Phone', 'Date Created', 'Date Used'],
      ...matching.map((c) => [
        c.code,
        c.voucherStatus || 'Unused',
        c.groupId,
        c.hoursLabel,
        String(c.days),
        c.timeLabel,
        c.seminarTopic || batch.seminarTopic,
        String(c.amountNgn || batch.priceNgn),
        c.vendorName || batch.vendorName || '',
        c.voucherStatus === 'Used' ? c.studentName : '',
        c.voucherStatus === 'Used' ? c.studentPhone : '',
        c.createdAt,
        c.usedAt || '',
      ]),
    ];
    downloadCsvFile(`${batch.batchId}_${batch.groupId}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Main Creator Card */}
      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF8E6] border border-[#D6B15E] text-[#6B5B35] text-[11px] font-black uppercase">
              <Ticket className="w-3.5 h-3.5" />
              <span>Seminar Code Creator • EFADO Format</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-[#0A1D4E] mt-2">
              Create Seminar Codes for Sale (Offline Vendors / Agents)
            </h3>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Uses the exact same Hours, Days, Class Time, Group &amp; Pricing as Pay Online — saved straight into <span className="font-mono text-[#0A1D4E]">jamb_seminar_passes</span>.
            </p>
          </div>

          {selectedMeta && (
            <div className="rounded-2xl bg-[#DCEBFF] px-4 py-2.5 text-right shrink-0">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#26467A]">
                Automatic Class Group
              </p>
              <p className="text-sm font-black text-[#0066F5]">{selectedMeta.groupId}</p>
            </div>
          )}
        </div>

        {/* EXACT SAME 3 SELECTORS AS PAY FOR JAMB SEMINAR */}
        <div className="space-y-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
          {/* (A) Hours Per Day — all 7 options */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-extrabold text-[#0A1D4E]">
                (A) Hours Per Day <span className="text-rose-600">*</span>
              </label>
              <span className="text-[11px] font-bold text-[#0066F5]">
                {selectedMeta?.hoursLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-1.5">
              {CLASS_HOURS_OPTIONS.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setMinutesPerDay(opt.minutes)}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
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

          {/* (B) Number of Days — all 6 options */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-extrabold text-[#0A1D4E]">
                (B) Number of Days <span className="text-rose-600">*</span>
              </label>
              <span className="text-[11px] font-bold text-[#0066F5]">
                {daysCount} {daysCount === 1 ? 'Day' : 'Days'}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {CLASS_DAYS_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDaysCount(d)}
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

          {/* (C) Class Time — all 3 options */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-extrabold text-[#0A1D4E]">
                (C) Class Time <span className="text-rose-600">*</span>
              </label>
              <span className="text-[11px] font-bold text-[#0066F5]">
                {selectedMeta?.timeLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {CLASS_TIME_OPTIONS.map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => setClassTime(slot.value)}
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
        </div>

        {/* Course/Topic, Quantity, Vendor */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-xs font-black text-[#0A1D4E] mb-1">
              Course / Topic *
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. JAMB English Masterclass"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-[#0A1D4E] mb-1">
              Quantity (1 – 200) *
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={200}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-24 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
              />
              <div className="flex flex-wrap gap-1">
                {[10, 25, 50, 100].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuantity(String(q))}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black border cursor-pointer ${
                      numericQty === q
                        ? 'bg-[#0A1D4E] text-white border-[#0A1D4E]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-[#0A1D4E] mb-1 flex items-center gap-1">
              <Store className="w-3.5 h-3.5 text-[#0066F5]" />
              <span>Vendor / Agent (Optional)</span>
            </label>
            <input
              type="text"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              placeholder="e.g. Lagos Bookshop / Agent Chidi"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
            />
          </div>
        </div>

        {/* Live Pricing Summary */}
        <div className="rounded-2xl bg-[#DCEBFF] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#26467A]">
              Exact Pay Page Proportional Price
            </p>
            <p className="text-xl sm:text-2xl font-black text-[#0A1D4E] tabular-nums">
              ₦{unitPriceNgn.toLocaleString()} <span className="text-xs font-bold text-[#26467A]">per code</span>
            </p>
            <p className="text-xs font-bold text-[#26467A]">
              {selectedMeta?.hoursLabel} × {daysCount} {daysCount === 1 ? 'Day' : 'Days'} · {selectedMeta?.timeLabel} · {selectedMeta?.groupId}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#26467A]">
              Batch Total ({Math.min(200, numericQty)} codes)
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#0A4D2E] tabular-nums">
              ₦{totalValueNgn.toLocaleString()}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={generating || !selectedMeta}
          className="w-full min-h-[52px] py-3 px-6 rounded-2xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white text-sm sm:text-base font-black shadow-md cursor-pointer flex items-center justify-center gap-2"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-[#FDE047]" />
              <span>Generating Seminar Codes...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-[#FDE047]" />
              <span>
                Generate {Math.min(200, Math.max(1, numericQty))} EFADO Seminar Code(s)
              </span>
            </>
          )}
        </button>
      </form>

      {/* Latest Generated Batch Result */}
      {latestBatch?.codes && latestBatch.codes.length > 0 && (
        <div className="bg-emerald-50 rounded-3xl border-2 border-emerald-300 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-emerald-800">
                Batch Ready • {latestBatch.batchId}
              </p>
              <h4 className="text-base sm:text-lg font-black text-[#0A1D4E]">
                {latestBatch.codes.length} Codes Created for {latestBatch.groupId} (₦{Number(latestBatch.priceNgn || 0).toLocaleString()} each)
              </h4>
              <p className="text-xs font-semibold text-emerald-900">
                {latestBatch.seminarTopic} · Vendor: {latestBatch.vendorName || 'Unassigned'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'latest',
                    latestBatch.codes!.map((c) => c.code).join('\n'),
                    `Copied ${latestBatch.codes!.length} codes.`
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-[#0A1D4E] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedId === 'latest' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy All</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadCsvFile(`${latestBatch.batchId}_${latestBatch.groupId}.csv`, [
                    ['Code', 'Status', 'Group', 'Hours', 'Days', 'Class Time', 'Course / Topic', 'Price (NGN)', 'Vendor / Agent', 'Date Created'],
                    ...latestBatch.codes!.map((c) => [
                      c.code,
                      c.voucherStatus || 'Unused',
                      c.groupId,
                      c.hoursLabel,
                      String(c.days),
                      c.timeLabel,
                      c.seminarTopic || latestBatch.seminarTopic || '',
                      String(c.amountNgn || latestBatch.priceNgn || 0),
                      c.vendorName || '',
                      c.createdAt,
                    ]),
                  ])
                }
                className="px-3.5 py-2 rounded-xl bg-[#0066F5] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  printVoucherCards(
                    latestBatch.codes!.map((c) => ({
                      code: c.code,
                      groupId: c.groupId,
                      hoursLabel: c.hoursLabel,
                      days: c.days,
                      timeLabel: c.timeLabel,
                      topic: c.seminarTopic || latestBatch.seminarTopic || '',
                      priceNgn: c.amountNgn || latestBatch.priceNgn || 0,
                      vendorName: c.vendorName || '',
                    }))
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#0A1D4E] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Cards</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
            {latestBatch.codes.map((c) => (
              <div
                key={c.code}
                className="rounded-xl bg-white border border-emerald-200 px-3 py-2 flex items-center justify-between gap-1"
              >
                <span className="font-mono text-xs font-black text-[#0A1D4E]">{c.code}</span>
                <button
                  type="button"
                  onClick={() => copyText(c.code, c.code, `Copied ${c.code}`)}
                  className="p-1 text-slate-400 hover:text-[#0A1D4E] cursor-pointer"
                  aria-label={`Copy ${c.code}`}
                >
                  {copiedId === c.code ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Existing Voucher Batches & Vendor Assignment */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
              Voucher Batches &amp; Vendor / Agent Assignment ({batches.length})
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Assign any batch of EFADO codes to a Vendor / Agent for offline cash/transfer sales. Track Unused vs Used live.
            </p>
          </div>
        </div>

        {batches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs sm:text-sm font-bold text-slate-500">
            No voucher batches created yet. Use the form above to generate EFADO Seminar Codes for sale.
          </div>
        ) : (
          <div className="space-y-3">
            {batches.map((batch) => (
              <div
                key={batch.batchId}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-[#0A1D4E] bg-white border border-slate-200 px-2 py-0.5 rounded-lg">
                        {batch.batchId}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#DCEBFF] text-[#0066F5] text-[11px] font-black">
                        {batch.groupId}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {formatReadableDate(batch.createdAt.slice(0, 10))}
                      </span>
                    </div>
                    <p className="text-sm font-black text-[#0A1D4E]">{batch.seminarTopic}</p>
                    <p className="text-xs font-bold text-slate-600">
                      {batch.hoursLabel} · {batch.days} {batch.days === 1 ? 'Day' : 'Days'} · {batch.timeLabel} · ₦{batch.priceNgn.toLocaleString()} each
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900">
                      Unused: {batch.unusedCount}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900">
                      Used: {batch.usedCount}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {batch.totalCount}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                    <span className="text-xs font-black text-slate-700 inline-flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-[#0066F5]" />
                      Vendor: <span className="text-[#0A1D4E]">{batch.vendorName || 'Unassigned'}</span>
                    </span>
                    <input
                      type="text"
                      value={vendorDrafts[batch.batchId] ?? ''}
                      onChange={(e) =>
                        setVendorDrafts((prev) => ({ ...prev, [batch.batchId]: e.target.value }))
                      }
                      placeholder="Assign / change vendor..."
                      className="flex-1 min-w-[160px] max-w-[240px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                    />
                    <button
                      type="button"
                      disabled={assigningBatchId === batch.batchId}
                      onClick={() => void handleAssignVendor(batch.batchId)}
                      className="px-3 py-1.5 rounded-lg bg-[#0066F5] hover:bg-[#0052CC] disabled:opacity-60 text-white text-xs font-black cursor-pointer"
                    >
                      {assigningBatchId === batch.batchId ? 'Saving...' : 'Assign'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(batch.batchId, batch.codes.join('\n'), `Copied ${batch.codes.length} codes.`)
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[#0A1D4E] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === batch.batchId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportBatchCsv(batch)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[#0A1D4E] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        printVoucherCards(
                          batch.codes.map((code) => ({
                            code,
                            groupId: batch.groupId,
                            hoursLabel: batch.hoursLabel,
                            days: batch.days,
                            timeLabel: batch.timeLabel,
                            topic: batch.seminarTopic,
                            priceNgn: batch.priceNgn,
                            vendorName: batch.vendorName,
                          }))
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#0A1D4E] hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
