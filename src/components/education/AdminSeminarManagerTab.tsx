import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Lock,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  Send,
  Trash2,
  Users,
  Video,
  AlertTriangle,
  Ticket,
} from 'lucide-react';
import { adminApiFetch } from './adminApi';
import {
  AdminSeminarCodeCreator,
  type SeminarVoucherBatchSummary,
} from './AdminSeminarCodeCreator';
import {
  formatReadableDate,
  SEMINAR_SCREENSHOT_HOURS_MINUTES,
  type SeminarAccessCodeRecord,
  type SeminarDispatchLogRecord,
  type SeminarScheduleRecord,
  type SeminarTimeLockResult,
} from '../../constants/seminarManagerConfig';

interface SeminarGroupOverviewItem {
  groupId: string;
  classLabel: string;
  hoursToken: string;
  hoursLabel: string;
  minutesPerDay: number;
  timeToken: '8AM' | '2PM' | '6PM';
  timeLabel: string;
  matchedStartTime: string;
  matchedEndTime: string;
  matchedDisplayRange: string;
  memberCount: number;
  members: SeminarAccessCodeRecord[];
  schedule: SeminarScheduleRecord | null;
  timeLock: SeminarTimeLockResult;
}

interface SeminarOverviewResponse {
  success: boolean;
  adminEmail: string;
  timezone: string;
  totals: {
    totalCodes: number;
    waitingForSchedule: number;
    scheduledCodes: number;
    scheduledGroups: number;
    onlineCodes?: number;
    unusedVouchers?: number;
    usedVouchers?: number;
  };
  groups: SeminarGroupOverviewItem[];
  codes: SeminarAccessCodeRecord[];
  batches?: SeminarVoucherBatchSummary[];
  schedules: SeminarScheduleRecord[];
  logs: SeminarDispatchLogRecord[];
  serverNowIso: string;
  error?: string;
}

function todayNigeriaDate(): string {
  const now = new Date(Date.now() + 60 * 60 * 1000); // UTC+1
  return now.toISOString().slice(0, 10);
}

export const AdminSeminarManagerTab: React.FC<{
  adminToken?: string | null;
  onToast: (msg: string) => void;
  onError: (msg: string) => void;
}> = ({ adminToken, onToast, onError }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [overview, setOverview] = useState<SeminarOverviewResponse | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('CLASS-1.5HR-8AM');
  const [filterTimeSlot, setFilterTimeSlot] = useState<'ALL' | '8AM' | '2PM' | '6PM'>('ALL');
  const [subTab, setSubTab] = useState<'overview' | 'creator'>('overview');
  const [codeFilter, setCodeFilter] = useState<'ALL' | 'ONLINE' | 'UNUSED' | 'USED'>('ALL');
  const [showAllCodes, setShowAllCodes] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [scheduleDate, setScheduleDate] = useState<string>(todayNigeriaDate());
  const [scheduleTopic, setScheduleTopic] = useState<string>('JAMB Live Seminar');
  const [meetingLink, setMeetingLink] = useState<string>('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await adminApiFetch<SeminarOverviewResponse>(
        '/api/jamb-admin/seminar/overview',
        { method: 'GET' },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        const msg = res.data?.error || 'Could not load Seminar Manager data.';
        setLoadError(msg);
        onError(msg);
        return;
      }
      setOverview(res.data);
    } catch (err: any) {
      const msg = err?.message || 'Could not load Seminar Manager data.';
      setLoadError(msg);
      onError(msg);
    } finally {
      setLoading(false);
    }
  }, [adminToken, onError]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  // Display exact 6 screenshot hours options by default, plus 4HR only if any legacy member exists in it
  const visibleGroups = useMemo(() => {
    if (!overview?.groups) return [];
    const screenshotSet = new Set<number>(SEMINAR_SCREENSHOT_HOURS_MINUTES);
    return overview.groups.filter((g) => {
      if (filterTimeSlot !== 'ALL' && g.timeToken !== filterTimeSlot) return false;
      return screenshotSet.has(g.minutesPerDay) || g.memberCount > 0 || Boolean(g.schedule);
    });
  }, [overview, filterTimeSlot]);

  const selectedGroup = useMemo(() => {
    return overview?.groups?.find((g) => g.groupId === selectedGroupId) || visibleGroups[0] || null;
  }, [overview, selectedGroupId, visibleGroups]);

  useEffect(() => {
    if (!selectedGroup) return;
    if (selectedGroup.schedule) {
      setScheduleDate(selectedGroup.schedule.date);
      setScheduleTopic(selectedGroup.schedule.topic || `${selectedGroup.classLabel} Live Seminar`);
      setMeetingLink(selectedGroup.schedule.meetingLink || '');
    } else {
      setScheduleTopic(`${selectedGroup.classLabel} (${selectedGroup.hoursLabel} · ${selectedGroup.timeLabel})`);
      setMeetingLink('');
    }
  }, [selectedGroup]);

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduleDate)) {
      onError('Please choose a valid Schedule Date.');
      return;
    }

    setSaving(true);
    try {
      const res = await adminApiFetch<{
        success: boolean;
        message?: string;
        error?: string;
      }>(
        '/api/jamb-admin/seminar/schedule',
        {
          method: 'POST',
          body: JSON.stringify({
            groupId: selectedGroup.groupId,
            date: scheduleDate,
            startTime: selectedGroup.matchedStartTime,
            endTime: selectedGroup.matchedEndTime,
            topic: scheduleTopic.trim() || `${selectedGroup.classLabel} Live Seminar`,
            meetingLink: meetingLink.trim(),
          }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not save seminar schedule.');
        return;
      }
      onToast(res.data.message || `Schedule saved for ${selectedGroup.groupId}.`);
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not save seminar schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSchedule = async (groupId: string) => {
    setSaving(true);
    try {
      const res = await adminApiFetch<{ success: boolean; message?: string; error?: string }>(
        '/api/jamb-admin/seminar/delete-schedule',
        {
          method: 'POST',
          body: JSON.stringify({ groupId }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not remove schedule.');
        return;
      }
      onToast(res.data.message || `Cleared schedule for ${groupId}.`);
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not remove schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleResendMessage = async (code: string) => {
    setBusyCode(code);
    try {
      const res = await adminApiFetch<{ success: boolean; message?: string; error?: string }>(
        '/api/jamb-admin/seminar/resend-message',
        {
          method: 'POST',
          body: JSON.stringify({ code }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not resend message.');
        return;
      }
      onToast(res.data.message || `Message refreshed for ${code}.`);
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not resend message.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const displayedCodes = useMemo(() => {
    const base = showAllCodes ? overview?.codes || [] : selectedGroup?.members || [];
    if (codeFilter === 'ONLINE') return base.filter((c) => c.source !== 'voucher');
    if (codeFilter === 'UNUSED') return base.filter((c) => c.source === 'voucher' && c.voucherStatus === 'Unused');
    if (codeFilter === 'USED') return base.filter((c) => c.source === 'voucher' && c.voucherStatus === 'Used');
    return base;
  }, [showAllCodes, overview, selectedGroup, codeFilter]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0A1D4E] via-[#1E3A8A] to-[#0A4D2E] text-white p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-black uppercase tracking-wider">
            <CalendarClock className="w-3.5 h-3.5 text-[#FDE047]" />
            <span>Seminar Manager • Same Boss Login</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            Schedule Automatic Class Groups &amp; Access Codes
          </h2>
          <p className="text-xs sm:text-sm text-sky-100 font-medium max-w-2xl">
            Uses your exact existing Automatic Class Group (same Hours Per Day + same Class Time). Start and End times auto-match strictly — no mixing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0A1D4E] hover:bg-sky-50 text-xs sm:text-sm font-black shadow cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Groups</span>
        </button>
      </div>

      {/* Sub-Navigation inside Seminar Manager */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm w-fit">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
            subTab === 'overview'
              ? 'bg-[#0066F5] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A1D4E]'
          }`}
        >
          <CalendarClock className="w-4 h-4" />
          <span>Overview &amp; Schedules</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('creator')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
            subTab === 'creator'
              ? 'bg-[#0A4D2E] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A1D4E]'
          }`}
        >
          <Ticket className="w-4 h-4 text-[#FDE047]" />
          <span>Seminar Code Creator</span>
        </button>
      </div>

      {/* Inline error notice if API fails */}
      {loadError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-bold text-rose-800 flex items-center justify-between gap-3">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Seminar Codes', value: overview?.totals.totalCodes ?? 0, tone: 'text-[#0A1D4E] bg-white border-slate-200' },
          { label: 'Pay Online / Used Vouchers', value: (overview?.totals.onlineCodes ?? 0) + (overview?.totals.usedVouchers ?? 0), tone: 'text-emerald-900 bg-emerald-50 border-emerald-200' },
          { label: 'Unused Vouchers', value: overview?.totals.unusedVouchers ?? 0, tone: 'text-amber-900 bg-amber-50 border-amber-200' },
          { label: 'Scheduled Groups', value: overview?.totals.scheduledGroups ?? 0, tone: 'text-[#0066F5] bg-sky-50 border-sky-200' },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-2xl border p-4 shadow-sm ${kpi.tone}`}>
            <p className="text-[11px] font-black uppercase tracking-wider opacity-75">{kpi.label}</p>
            <p className="text-2xl sm:text-3xl font-black mt-1 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {subTab === 'creator' ? (
        <AdminSeminarCodeCreator
          adminToken={adminToken}
          batches={overview?.batches || []}
          allCodes={overview?.codes || []}
          onGenerated={loadOverview}
          onToast={onToast}
          onError={onError}
        />
      ) : (
        <>

      {/* Main Split: Automatic Class Groups List + Exact Matched Schedule Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Automatic Class Groups (same Hours + same Time = same Group) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
                Automatic Class Groups
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Same (A) Hours + Same (C) Class Time = Same Group
              </p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(['ALL', '8AM', '2PM', '6PM'] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setFilterTimeSlot(slot)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black cursor-pointer transition-colors ${
                    filterTimeSlot === slot
                      ? 'bg-[#0066F5] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0A1D4E]'
                  }`}
                >
                  {slot === 'ALL' ? 'All' : slot === '8AM' ? '8am' : slot === '2PM' ? '2pm' : '6pm'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
            {visibleGroups.map((g) => {
              const isSelected = selectedGroup?.groupId === g.groupId;
              const isScheduled = Boolean(g.schedule);
              const lockState = g.timeLock?.state;
              return (
                <button
                  key={g.groupId}
                  type="button"
                  onClick={() => {
                    setSelectedGroupId(g.groupId);
                    setShowAllCodes(false);
                  }}
                  className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'border-[#0066F5] bg-sky-50 ring-2 ring-[#0066F5]/20 shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-white hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#DCEBFF] text-[#0066F5] text-[11px] font-black">
                      {g.groupId}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-slate-600">
                      <Users className="w-3.5 h-3.5" />
                      {g.memberCount}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-black text-[#0A1D4E]">
                      {g.hoursLabel} • {g.timeLabel}
                    </p>
                    <p className="text-[11px] font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#0A4D2E]" />
                      Matched: {g.matchedDisplayRange}
                    </p>
                  </div>

                  {isScheduled && g.schedule ? (
                    <div
                      className={`text-[10px] font-black px-2 py-1 rounded-lg inline-flex items-center gap-1 ${
                        lockState === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-900'
                          : lockState === 'ENDED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>
                        {formatReadableDate(g.schedule.date)} • {g.schedule.displayTimeRange}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[10px] font-black px-2 py-1 rounded-lg bg-amber-100 text-amber-900 inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Wait for Schedule Date</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Exact Matched Schedule Form */}
        <form
          onSubmit={handleSaveSchedule}
          className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0066F5]" />
                <span>Schedule Class</span>
              </h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Time is auto-locked to match the selected group.
              </p>
            </div>
            {selectedGroup && (
              <span className="px-2.5 py-1 rounded-lg bg-[#0A4D2E] text-[#FDE047] text-[11px] font-black shrink-0">
                {selectedGroup.groupId}
              </span>
            )}
          </div>

          {selectedGroup && (
            <>
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>(A) Hours Per Day:</span>
                  <span className="font-black text-[#0A1D4E]">{selectedGroup.hoursLabel}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>(C) Class Time:</span>
                  <span className="font-black text-[#0A1D4E]">{selectedGroup.timeLabel}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700 pt-1 border-t border-sky-200">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-[#0066F5]" />
                    Exact Start – End:
                  </span>
                  <span className="font-black text-[#0066F5]">{selectedGroup.matchedDisplayRange}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Students in Group:</span>
                  <span className="font-black text-emerald-800">{selectedGroup.memberCount}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#0A1D4E] mb-1">
                  Schedule Date *
                </label>
                <input
                  type="date"
                  required
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-black text-slate-600 mb-1">
                    Start Time (Locked)
                  </label>
                  <input
                    type="time"
                    value={selectedGroup.matchedStartTime}
                    readOnly
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-sm font-black text-[#0A1D4E] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-slate-600 mb-1">
                    End Time (Locked)
                  </label>
                  <input
                    type="time"
                    value={selectedGroup.matchedEndTime}
                    readOnly
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-sm font-black text-[#0A1D4E] cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#0A1D4E] mb-1">
                  Seminar Topic
                </label>
                <input
                  type="text"
                  value={scheduleTopic}
                  onChange={(e) => setScheduleTopic(e.target.value)}
                  placeholder="e.g. Maths Speed Tactics"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#0A1D4E] mb-1 flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-[#0066F5]" />
                  <span>Class Meeting Link (optional)</span>
                </label>
                <input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
              </div>

              <p className="text-[11px] font-semibold text-slate-500">
                Timezone: West Africa Time ({overview?.timezone || 'Africa/Lagos'}). Access codes for {selectedGroup.groupId} will unlock strictly during {selectedGroup.matchedDisplayRange} on the chosen date.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-[46px] py-2.5 px-4 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white text-sm font-black shadow cursor-pointer flex items-center justify-center gap-2"
                >
                  <CalendarClock className="w-4 h-4 text-[#FDE047]" />
                  <span>{saving ? 'Saving...' : 'Save Group Schedule'}</span>
                </button>

                {selectedGroup.schedule && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDeleteSchedule(selectedGroup.groupId)}
                    className="min-h-[46px] px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </>
          )}
        </form>
      </div>

      {/* Issued EFADO Seminar Access Codes Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
              {showAllCodes
                ? `All Seminar Access Codes (${overview?.codes.length ?? 0})`
                : `${selectedGroup?.groupId || 'Group'} Access Codes (${selectedGroup?.memberCount ?? 0})`}
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Every verified payment saves a unique EFADO-[Hours]-[Time]-[Number] code (e.g. EFADO-30M-8AM-8854) with the exact chosen Hours, Days &amp; Class Time.
            </p>
          </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {([
                  { key: 'ALL', label: 'All' },
                  { key: 'ONLINE', label: 'Online' },
                  { key: 'UNUSED', label: 'Unused' },
                  { key: 'USED', label: 'Used' },
                ] as const).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setCodeFilter(f.key)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black cursor-pointer transition-colors ${
                      codeFilter === f.key
                        ? 'bg-[#0A1D4E] text-white'
                        : 'text-slate-600 hover:text-[#0A1D4E]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowAllCodes((v) => !v)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] text-xs font-black cursor-pointer"
              >
                {showAllCodes ? 'Filter to Selected Group' : 'Show All Codes'}
              </button>
            </div>
        </div>

        {displayedCodes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs sm:text-sm font-bold text-slate-500">
            No Seminar Access Codes match this view yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-black uppercase text-slate-500">
                  <th className="py-2.5 pr-3">Access Code</th>
                  <th className="py-2.5 pr-3">Student &amp; Phone</th>
                  <th className="py-2.5 pr-3">Source / Vendor</th>
                  <th className="py-2.5 pr-3">Group / Plan</th>
                  <th className="py-2.5 pr-3">Status &amp; Date Used</th>
                  <th className="py-2.5 text-right">SMS / WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedCodes.map((rec) => {
                  const isVoucher = rec.source === 'voucher';
                  const isUnused = isVoucher && rec.voucherStatus === 'Unused';
                  return (
                    <tr key={rec.code} className="hover:bg-slate-50/80">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-black text-[#0A1D4E] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
                            {rec.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(rec.code)}
                            className="p-1 rounded hover:bg-slate-200 text-slate-500 cursor-pointer"
                            title="Copy Code"
                          >
                            {copiedCode === rec.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        {rec.seminarTopic && (
                          <p className="text-[10px] font-semibold text-slate-500 mt-0.5 max-w-[200px] truncate">
                            {rec.seminarTopic}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <p className={`font-black ${isUnused ? 'text-slate-400 italic' : 'text-[#0A1D4E]'}`}>
                          {isUnused ? 'Not Activated Yet' : rec.studentName}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {isUnused ? '—' : rec.studentPhone || 'No phone'}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                            isVoucher
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-sky-100 text-[#0066F5]'
                          }`}
                        >
                          {isVoucher ? 'Voucher' : 'Pay Online'}
                        </span>
                        {rec.vendorName && (
                          <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                            {rec.vendorName}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <span className="px-2 py-0.5 rounded-md bg-[#DCEBFF] text-[#0066F5] font-black">
                          {rec.groupId}
                        </span>
                        <p className="text-[11px] font-bold text-slate-700 mt-0.5">
                          {rec.hoursLabel} • {rec.days} {rec.days === 1 ? 'Day' : 'Days'} • {rec.timeLabel}
                        </p>
                      </td>
                      <td className="py-3 pr-3 space-y-1">
                        <div className="flex flex-wrap gap-1">
                          {isVoucher && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                isUnused
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {isUnused ? 'Unused' : 'Used'}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              rec.status === 'SCHEDULED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {rec.status === 'SCHEDULED' ? 'Scheduled' : 'Wait for Date'}
                          </span>
                        </div>
                        {!isUnused && rec.usedAt && (
                          <p className="text-[10px] font-semibold text-slate-500">
                            Used: {formatReadableDate(rec.usedAt.slice(0, 10))}
                          </p>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {isUnused ? (
                          <span className="text-[10px] font-bold text-slate-400">
                            Awaiting student
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={rec.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WA</span>
                            </a>
                            <a
                              href={rec.smsUrl}
                              className="px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-black inline-flex items-center gap-1"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>SMS</span>
                            </a>
                            <button
                              type="button"
                              disabled={busyCode === rec.code}
                              onClick={() => void handleResendMessage(rec.code)}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] font-black inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3 h-3" />
                              <span>{busyCode === rec.code ? '...' : 'Resend'}</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dispatch Logs */}
      {(overview?.logs?.length ?? 0) > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm sm:text-base font-black text-[#0A1D4E]">
            SMS, WhatsApp &amp; Schedule Dispatch Log
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {overview!.logs.slice(0, 30).map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-[#0A1D4E] text-white text-[10px] font-black">
                      {log.channel}
                    </span>
                    <span className="font-mono font-black text-[#0066F5]">{log.code}</span>
                    <span className="text-slate-500 font-semibold">→ {log.recipientPhone || '—'}</span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-600 truncate mt-0.5">{log.message}</p>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                  {log.deliveryStatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
