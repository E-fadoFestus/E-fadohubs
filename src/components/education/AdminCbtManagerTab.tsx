import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Archive,
  BellRing,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  FileSpreadsheet,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { adminApiFetch } from './adminApi';
import { auth, db, doc, setDoc } from '../../firebase';
import {
  CBT_ARCHIVE_YEARS,
  CBT_CORE_YEARS,
  CBT_INSTITUTIONS,
  CBT_SUBJECT_CATALOG,
  EFADO_HOME_BANK_NAME,
  YEAR_2027_PRACTICE_LABEL,
  type CbtAdminNotification,
  type CbtBankPublicConfig,
  type CbtInstitutionId,
  type CbtStagingBatch,
  type CbtSubjectPackMeta,
  type CbtSyncLogEntry,
} from '../../constants/cbtManagerConfig';

interface PublishedPackSummary {
  institution: CbtInstitutionId;
  year: string;
  subjectId: string;
  subjectName: string;
  count: number;
  bankName: string;
  updatedAt: string;
  updatedAtMs: number;
}

interface CbtOverviewResponse {
  success: boolean;
  institution: CbtInstitutionId;
  bankConfig: CbtBankPublicConfig;
  publishedYears: string[];
  latestYear: string;
  subjectsByYear: Record<string, Record<string, CbtSubjectPackMeta>>;
  publishedPacksSummary: PublishedPackSummary[];
  pendingBatches: CbtStagingBatch[];
  notifications: CbtAdminNotification[];
  syncLogs: CbtSyncLogEntry[];
  error?: string;
}

export const AdminCbtManagerTab: React.FC<{
  adminToken?: string | null;
  onRequireGoogleSync?: () => void;
  onToast: (msg: string) => void;
  onError: (msg: string) => void;
}> = ({ adminToken, onRequireGoogleSync, onToast, onError }) => {
  const [institution, setInstitution] = useState<CbtInstitutionId>('JAMB');
  const [selectedYear, setSelectedYear] = useState<string>('2027');
  const [showArchiveYears, setShowArchiveYears] = useState<boolean>(false);
  const [uploadSubjectId, setUploadSubjectId] = useState<string>('english');
  const [loading, setLoading] = useState<boolean>(true);
  const [syncingNow, setSyncingNow] = useState<boolean>(false);
  const [savingConfig, setSavingConfig] = useState<boolean>(false);
  const [uploadingFile, setUploadingFile] = useState<boolean>(false);
  const [busyBatchId, setBusyBatchId] = useState<string | null>(null);
  const [previewBatchId, setPreviewBatchId] = useState<string | null>(null);

  const [overview, setOverview] = useState<CbtOverviewResponse | null>(null);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(true);
  const [targetYearsInput, setTargetYearsInput] = useState<string>('2027, 2028');
  const [bankFormInitialized, setBankFormInitialized] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadOverview = useCallback(
    async (inst: CbtInstitutionId = institution) => {
      setLoading(true);
      try {
        const res = await adminApiFetch<CbtOverviewResponse>(
          `/api/jamb-admin/cbt/overview?institution=${encodeURIComponent(inst)}`,
          { method: 'GET' },
          adminToken
        );
        if (!res.ok || !res.data?.success) {
          onError(res.data?.error || 'Could not load CBT Manager overview.');
          return;
        }
        setOverview(res.data);
        if (!bankFormInitialized && res.data.bankConfig) {
          setAutoSyncEnabled(res.data.bankConfig.autoSyncEnabled !== false);
          setTargetYearsInput(
            (res.data.bankConfig.targetYears || ['2027', '2028']).join(', ')
          );
          setBankFormInitialized(true);
        }
      } catch (err: any) {
        onError(err?.message || 'Network error loading CBT Manager.');
      } finally {
        setLoading(false);
      }
    },
    [adminToken, bankFormInitialized, institution, onError]
  );

  useEffect(() => {
    void loadOverview(institution);
  }, [institution, loadOverview]);

  const handleSaveBankConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const parsedYears = targetYearsInput
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter((s) => /^(19|20)\d{2}$/.test(s));

      const res = await adminApiFetch(
        '/api/jamb-admin/cbt/config',
        {
          method: 'POST',
          body: JSON.stringify({
            autoSyncEnabled,
            targetYears: parsedYears.length > 0 ? parsedYears : ['2027', '2028'],
          }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not save EFADO Home Bank auto-sync settings.');
        return;
      }
      setBankFormInitialized(false);
      onToast('EFADO Home Bank 2:00 AM Auto-Sync schedule saved.');
      await loadOverview(institution);
    } catch (err: any) {
      onError(err?.message || 'Failed to save settings.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleCheckForNewQuestionsNow = async () => {
    setSyncingNow(true);
    try {
      const yearsToCheck = Array.from(
        new Set([
          ...(Number(selectedYear) >= 2027 ? [selectedYear] : []),
          ...(overview?.bankConfig?.targetYears || ['2027', '2028']),
        ])
      ).filter((y) => Number(y) >= 2027);

      const res = await adminApiFetch(
        '/api/jamb-admin/cbt/sync-now',
        {
          method: 'POST',
          body: JSON.stringify({
            institution,
            years: yearsToCheck.length > 0 ? yearsToCheck : ['2027', '2028'],
          }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'EFADO Home Bank sync check failed.');
        return;
      }
      onToast(res.data.message || 'EFADO Home Bank check complete.');
      await loadOverview(institution);
    } catch (err: any) {
      onError(err?.message || 'Could not run EFADO Home Bank check.');
    } finally {
      setSyncingNow(false);
    }
  };

  const handleApproveBatch = async (batchId: string) => {
    setBusyBatchId(batchId);
    try {
      const res = await adminApiFetch(
        '/api/jamb-admin/cbt/approve',
        {
          method: 'POST',
          body: JSON.stringify({ batchId }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Failed to approve batch.');
        return;
      }

      if (res.data.needsClientFirestoreSync && res.data.clientSyncPayload) {
        if (auth.currentUser) {
          try {
            const payload = res.data.clientSyncPayload;
            if (payload.indexPath && payload.indexData) {
              await setDoc(doc(db, payload.indexPath), payload.indexData, { merge: true });
            }
            if (Array.isArray(payload.subjectDocs)) {
              for (const item of payload.subjectDocs) {
                await setDoc(doc(db, item.path), item.data, { merge: true });
              }
            }
          } catch (fsErr: any) {
            console.warn('[CBT Manager Client Firestore Sync Warning]:', fsErr?.message || fsErr);
            onRequireGoogleSync?.();
          }
        } else {
          onRequireGoogleSync?.();
        }
      }

      onToast(
        res.data.message || 'Approved and published new questions to live CBT Home!'
      );
      await loadOverview(institution);
    } catch (err: any) {
      onError(err?.message || 'Approval request failed.');
    } finally {
      setBusyBatchId(null);
    }
  };

  const handleRejectBatch = async (batchId: string) => {
    setBusyBatchId(batchId);
    try {
      const res = await adminApiFetch(
        '/api/jamb-admin/cbt/reject',
        {
          method: 'POST',
          body: JSON.stringify({ batchId }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Failed to discard batch.');
        return;
      }
      onToast('Pending batch discarded.');
      await loadOverview(institution);
    } catch (err: any) {
      onError(err?.message || 'Reject request failed.');
    } finally {
      setBusyBatchId(null);
    }
  };

  const handleFileUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read selected file.'));
        reader.readAsDataURL(file);
      });

      const res = await adminApiFetch(
        '/api/jamb-admin/cbt/upload',
        {
          method: 'POST',
          body: JSON.stringify({
            institution,
            year: selectedYear,
            subjectId: uploadSubjectId,
            fileName: file.name,
            fileBase64,
          }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Failed to import questions from file.');
        return;
      }
      onToast(
        res.data.message || `Uploaded ${file.name}. Tap APPROVE below to publish live.`
      );
      await loadOverview(institution);
    } catch (err: any) {
      onError(err?.message || 'Upload failed.');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const coreYears = Array.from(
    new Set([
      ...CBT_CORE_YEARS,
      '2027',
      '2028',
      ...((overview?.publishedYears || []).filter((y) => Number(y) >= 2016)),
    ])
  ).sort();

  const pendingBatches = overview?.pendingBatches || [];
  const unreadAlerts = (overview?.notifications || []).filter((n) => n.status === 'UNREAD');
  const syncLogs = overview?.syncLogs || [];
  const publishedPacksForYear = (overview?.publishedPacksSummary || []).filter(
    (p) => p.year === selectedYear
  );

  return (
    <div className="space-y-6">
      {/* Top Control Header: Institution Selector, Core + Archive Year Selector & Check For New Questions Now */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BookOpenCheck className="w-6 h-6 text-[#0A4D2E]" />
              <h2 className="text-xl sm:text-2xl font-black text-[#0A1D4E]">
                CBT Manager — {EFADO_HOME_BANK_NAME}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-[#0A4D2E] text-[11px] font-black">
                Built-In Internal Bank • No API Key Needed
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              Core Bank (2016–2026 + 2027 Model Questions) &amp; Archive Bank (1978–2015). Runs automatically every day at 2:00 AM and stages new updates for your approval.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleCheckForNewQuestionsNow()}
              disabled={syncingNow}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-[#FDE047] text-xs sm:text-sm font-black shadow-md transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${syncingNow ? 'animate-spin' : ''}`} />
              <span>{syncingNow ? 'Checking EFADO Home Bank...' : 'Check For New Questions Now'}</span>
            </button>
          </div>
        </div>

        {/* Institution Selector & Year Selector */}
        <div className="space-y-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2">
              Institution
            </label>
            <div className="flex flex-wrap gap-2">
              {CBT_INSTITUTIONS.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => setInstitution(inst.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    institution === inst.id
                      ? 'bg-[#0A1D4E] text-white shadow'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {inst.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Core Bank Year Selector (2016–2026 + 2027 Model • Latest Live:{' '}
                {overview?.latestYear || '2026'})
              </label>
              <button
                type="button"
                onClick={() => setShowArchiveYears((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] text-xs font-black cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>
                  {showArchiveYears
                    ? 'Hide Older Years (1978–2015)'
                    : 'Practice Older Years (1978–2015)'}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {coreYears.map((yr) => {
                const isLiveLatest = overview?.latestYear === yr && Number(yr) >= 2027;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      selectedYear === yr
                        ? 'bg-[#0A4D2E] text-white shadow'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{yr}</span>
                    {isLiveLatest && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FDE047] text-[#0A4D2E] text-[9px] font-black">
                        LATEST
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedYear === '2027' && (
              <p className="text-xs font-bold text-[#0A4D2E] bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                {YEAR_2027_PRACTICE_LABEL}
              </p>
            )}

            {showArchiveYears && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
                  Archive Bank (1978 – 2015)
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {CBT_ARCHIVE_YEARS.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedYear(yr)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                        selectedYear === yr
                          ? 'bg-[#0A1D4E] text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Auto-Sync 2 AM Status Strip */}
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-950">
            <Clock className="w-4 h-4 text-[#0A4D2E] shrink-0" />
            <span>
              2:00 AM Daily Auto-Sync:{' '}
              <strong>{overview?.bankConfig?.autoSyncEnabled !== false ? 'ACTIVE' : 'PAUSED'}</strong>
              {' • '}
              Source: <strong>{EFADO_HOME_BANK_NAME} (Internal)</strong>
            </span>
          </div>
          {overview?.bankConfig?.lastAutoRunDate && (
            <span className="text-[11px] font-bold text-emerald-800">
              Last Auto Check: {overview.bankConfig.lastAutoRunDate}
            </span>
          )}
        </div>
      </section>

      {/* Admin Notification Alerts & Pending Approval Queue */}
      <section className="rounded-2xl bg-white border border-amber-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-600" />
            <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
              Approve New Questions ({pendingBatches.length} Pending)
            </h3>
          </div>
          {unreadAlerts.length > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              {unreadAlerts.length} New Alert{unreadAlerts.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {pendingBatches.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm font-medium text-slate-600">
            No pending question batches right now. Tap <strong>&ldquo;Check For New Questions Now&rdquo;</strong> above or wait for the 2:00 AM daily check to detect new {EFADO_HOME_BANK_NAME} questions (2027 / 2028) for your approval.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingBatches.map((batch) => {
              const matchingNotif = unreadAlerts.find((n) => n.batchId === batch.id);
              const isBusy = busyBatchId === batch.id;
              const isPreviewOpen = previewBatchId === batch.id;

              return (
                <div
                  key={batch.id}
                  className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm sm:text-base font-black text-[#0A1D4E]">
                        {matchingNotif?.message ||
                          `New ${batch.year} questions found — ${batch.questionCount} questions from ${batch.bankName}. Tap APPROVE to publish.`}
                      </p>
                      <p className="text-xs font-bold text-slate-600">
                        Institution: {batch.institution} • Year: {batch.year} • Trigger: {batch.trigger}
                        {batch.sourceFileName ? ` (${batch.sourceFileName})` : ''} • Staged:{' '}
                        {new Date(batch.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewBatchId(isPreviewOpen ? null : batch.id)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-black cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isPreviewOpen ? 'Hide Preview' : 'Preview'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRejectBatch(batch.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-black cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Discard</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleApproveBatch(batch.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-[#FDE047] text-xs sm:text-sm font-black shadow cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isBusy ? 'Publishing...' : 'APPROVE & PUBLISH'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Subject count summary */}
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(batch.subjectCounts || {}).map(([subjId, cnt]) => (
                      <span
                        key={subjId}
                        className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-[11px] font-black text-[#0A1D4E]"
                      >
                        {batch.subjectNames?.[subjId] || subjId}: {cnt} Qs
                      </span>
                    ))}
                  </div>

                  {/* Optional Sample Preview */}
                  {isPreviewOpen && Array.isArray(batch.sampleQuestions) && batch.sampleQuestions.length > 0 && (
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-3">
                      <p className="text-xs font-black text-slate-500 uppercase tracking-wider">
                        Sample Questions Preview
                      </p>
                      {batch.sampleQuestions.slice(0, 4).map((q, idx) => (
                        <div key={q.hash || idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                          <p className="font-black text-[#0A1D4E]">
                            {idx + 1}. [{q.subjectName}] {q.text}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                            {q.options.map((opt, optIdx) => (
                              <span
                                key={optIdx}
                                className={`px-2 py-1 rounded ${
                                  q.correctAnswer === optIdx
                                    ? 'bg-emerald-100 text-emerald-900 font-black'
                                    : 'bg-white text-slate-700'
                                }`}
                              >
                                {['A', 'B', 'C', 'D'][optIdx]}. {opt}
                              </span>
                            ))}
                          </div>
                          {q.explanation && (
                            <p className="text-[11px] text-slate-600 font-medium">
                              <strong>Explanation:</strong> {q.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Two-Column Grid: EFADO Home Bank Schedule + Upload Excel/CSV/PDF */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* EFADO Home Bank Configuration */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-[#0A4D2E]" />
            <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
              EFADO Home Bank &amp; 2:00 AM Auto-Sync
            </h3>
          </div>

          <form onSubmit={handleSaveBankConfig} className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">Fixed Bank Name</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-950 text-[10px] font-black">
                  BUILT-IN
                </span>
              </div>
              <p className="text-base font-black text-[#0A4D2E]">{EFADO_HOME_BANK_NAME}</p>
              <p className="text-[11px] font-medium text-emerald-900">
                100% self-contained inside EFADO. No external API URL or API key required. Core years 2016–2026 + Archive years 1978–2015 stay preserved.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Auto-Check Years (Comma Separated)
              </label>
              <input
                type="text"
                value={targetYearsInput}
                onChange={(e) => setTargetYearsInput(e.target.value)}
                placeholder="2027, 2028"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSyncEnabled}
                onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#0A4D2E]"
              />
              <span className="text-xs font-bold text-slate-800">
                Enable 2:00 AM Daily Auto-Check on {EFADO_HOME_BANK_NAME}
              </span>
            </label>

            <button
              type="submit"
              disabled={savingConfig}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1D4E] hover:bg-[#081538] text-white text-xs sm:text-sm font-black shadow cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingConfig ? 'Saving...' : 'Save Auto-Sync Settings'}</span>
            </button>
          </form>
        </section>

        {/* Upload Excel / CSV / PDF */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#0A4D2E]" />
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
                Upload Excel / CSV / PDF
              </h3>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Import additional {institution} {selectedYear} questions directly from Excel (.xlsx), CSV, or Q&amp;A PDF documents. Uploaded questions are deduplicated and staged for approval before going live.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Default Subject
                </label>
                <select
                  value={uploadSubjectId}
                  onChange={(e) => setUploadSubjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold bg-white"
                >
                  {CBT_SUBJECT_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Exam Year
                </label>
                <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-[#0A1D4E]">
                  {institution} • {selectedYear}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-4 text-center space-y-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,.xlsx,.xls,.pdf"
                onChange={(e) => void handleFileUploadChange(e)}
                className="hidden"
                id="cbt-manager-file-upload"
              />
              <label
                htmlFor="cbt-manager-file-upload"
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-xs sm:text-sm font-black shadow cursor-pointer ${
                  uploadingFile ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <Upload className="w-4 h-4 text-[#FDE047]" />
                <span>
                  {uploadingFile
                    ? 'Parsing & Staging Questions...'
                    : `Select Excel / CSV / PDF for ${institution} ${selectedYear}`}
                </span>
              </label>
              <p className="text-[11px] text-slate-500 font-medium">
                Columns: Question, Option A, Option B, Option C, Option D, Answer (A–D), Explanation.
              </p>
            </div>
          </div>

          {/* Published Packs Inventory for Selected Year */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#0A1D4E] flex items-center gap-1.5">
                <Database className="w-4 h-4 text-[#0A4D2E]" />
                cbt_questions/{institution}/{selectedYear}
              </span>
              <span className="text-xs font-bold text-slate-500">
                {publishedPacksForYear.length} Approved Pack{publishedPacksForYear.length === 1 ? '' : 's'}
              </span>
            </div>
            {publishedPacksForYear.length === 0 ? (
              <p className="text-xs text-slate-500 font-medium">
                {Number(selectedYear) <= 2026
                  ? `${EFADO_HOME_BANK_NAME} built-in ${selectedYear} questions are active.`
                  : `No approved ${selectedYear} packs published yet. Tap "Check For New Questions Now" above then APPROVE & PUBLISH.`}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {publishedPacksForYear.map((pack) => (
                  <span
                    key={`${pack.year}_${pack.subjectId}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    {pack.subjectName}: {pack.count} Qs
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Sync Audit Log Table */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
            Sync Log (Date, Year, Subject, Added, Who Approved)
          </h3>
          <button
            type="button"
            onClick={() => void loadOverview(institution)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reload Logs</span>
          </button>
        </div>

        {syncLogs.length === 0 ? (
          <p className="text-xs sm:text-sm font-medium text-slate-500 py-3">
            No sync runs recorded yet. Tap &ldquo;Check For New Questions Now&rdquo; or wait for the 2:00 AM daily check.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3 font-black">Date</th>
                  <th className="py-2.5 pr-3 font-black">Year</th>
                  <th className="py-2.5 pr-3 font-black">Subjects</th>
                  <th className="py-2.5 pr-3 font-black">Added</th>
                  <th className="py-2.5 pr-3 font-black">Who Approved</th>
                  <th className="py-2.5 pr-3 font-black">Status</th>
                  <th className="py-2.5 font-black">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {syncLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-3 font-semibold text-slate-700 whitespace-nowrap">
                      {new Date(log.dateIso).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-black text-slate-800 whitespace-nowrap">
                      {log.institution} {log.year}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-slate-700 min-w-[160px]">
                      {log.subjectsSummary || '—'}
                    </td>
                    <td className="py-2.5 pr-3 font-black text-[#0A4D2E] whitespace-nowrap">
                      {log.questionsFound} found / +{log.questionsAdded} added
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-[#0A1D4E] whitespace-nowrap">
                      {log.approvedBy || '—'}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                          log.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.status === 'PENDING_APPROVAL'
                            ? 'bg-amber-100 text-amber-900'
                            : log.status === 'ERROR' || log.status === 'UNCONFIGURED'
                            ? 'bg-rose-100 text-rose-800'
                            : log.status === 'REJECTED'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {log.status === 'ERROR' || log.status === 'UNCONFIGURED' ? (
                          <XCircle className="w-3 h-3" />
                        ) : null}
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600 font-medium min-w-[200px]">
                      {log.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
