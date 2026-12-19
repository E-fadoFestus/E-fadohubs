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
  BellRing,
  FileText,
  Star,
  Laptop,
  PlayCircle,
  ExternalLink,
  Plus,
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
  type SeminarAttendanceRecord,
  type SeminarDispatchLogRecord,
  type SeminarFeedbackRecord,
  type SeminarMaterialRecord,
  type SeminarReplayRecord,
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

interface SeminarDeviceLockSummary {
  code: string;
  deviceSessionId: string;
  studentName: string;
  lockedAt: string;
  lastHeartbeatAt: string;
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
    activeDevices?: number;
    attendanceCount?: number;
    materialsCount?: number;
    replaysCount?: number;
    feedbackCount?: number;
  };
  groups: SeminarGroupOverviewItem[];
  codes: SeminarAccessCodeRecord[];
  batches?: SeminarVoucherBatchSummary[];
  schedules: SeminarScheduleRecord[];
  attendance?: SeminarAttendanceRecord[];
  materials?: SeminarMaterialRecord[];
  replays?: SeminarReplayRecord[];
  feedback?: SeminarFeedbackRecord[];
  deviceLocks?: SeminarDeviceLockSummary[];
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
  const [subTab, setSubTab] = useState<'overview' | 'creator' | 'attendance' | 'materials' | 'feedback'>('overview');
  const [codeFilter, setCodeFilter] = useState<'ALL' | 'ONLINE' | 'UNUSED' | 'USED'>('ALL');
  const [showAllCodes, setShowAllCodes] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [runningReminders, setRunningReminders] = useState(false);

  const [scheduleDate, setScheduleDate] = useState<string>(todayNigeriaDate());
  const [scheduleTopic, setScheduleTopic] = useState<string>('JAMB Live Seminar');
  const [meetingLink, setMeetingLink] = useState<string>('');

  // Attendance / Materials / Replay / Feedback filter & form states
  const [attendanceGroupFilter, setAttendanceGroupFilter] = useState<string>('ALL');
  const [materialGroupId, setMaterialGroupId] = useState<string>('CLASS-1.5HR-8AM');
  const [materialTitle, setMaterialTitle] = useState<string>('');
  const [materialUrl, setMaterialUrl] = useState<string>('');
  const [materialType, setMaterialType] = useState<string>('PDF Notes');
  const [savingMaterial, setSavingMaterial] = useState(false);
  const [deletingMaterialId, setDeletingMaterialId] = useState<string | null>(null);

  const [replayGroupId, setReplayGroupId] = useState<string>('CLASS-1.5HR-8AM');
  const [replayTopic, setReplayTopic] = useState<string>('');
  const [replayUrl, setReplayUrl] = useState<string>('');
  const [savingReplay, setSavingReplay] = useState(false);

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

  const handleRunReminders = async () => {
    setRunningReminders(true);
    try {
      const res = await adminApiFetch<{ success: boolean; message?: string; error?: string }>(
        '/api/jamb-admin/seminar/run-reminders',
        { method: 'POST', body: JSON.stringify({}) },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not process due reminders.');
        return;
      }
      onToast(res.data.message || 'Due Nexus Hub Chat reminders processed.');
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not process due reminders.');
    } finally {
      setRunningReminders(false);
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = materialTitle.trim();
    const url = materialUrl.trim();
    if (!title || !/^https?:\/\//i.test(url)) {
      onError('Enter a material title and a valid https:// PDF or Slides URL.');
      return;
    }
    setSavingMaterial(true);
    try {
      const res = await adminApiFetch<{ success: boolean; message?: string; error?: string }>(
        '/api/jamb-admin/seminar/materials/upload',
        {
          method: 'POST',
          body: JSON.stringify({
            groupId: materialGroupId,
            title,
            fileName: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`,
            fileUrl: url,
            fileType: materialType,
            sizeLabel: materialType,
          }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not save study material.');
        return;
      }
      setMaterialTitle('');
      setMaterialUrl('');
      onToast(res.data.message || `Material saved for ${materialGroupId}.`);
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not save study material.');
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    setDeletingMaterialId(id);
    try {
      const res = await adminApiFetch<{ success: boolean; message?: string; error?: string }>(
        '/api/jamb-admin/seminar/materials/delete',
        { method: 'POST', body: JSON.stringify({ id }) },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not delete material.');
        return;
      }
      onToast(res.data.message || 'Material deleted.');
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not delete material.');
    } finally {
      setDeletingMaterialId(null);
    }
  };

  const handleSaveReplay = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = replayUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      onError('Enter a valid https:// recording or replay URL.');
      return;
    }
    setSavingReplay(true);
    try {
      const res = await adminApiFetch<{ success: boolean; message?: string; error?: string }>(
        '/api/jamb-admin/seminar/replays/save',
        {
          method: 'POST',
          body: JSON.stringify({
            groupId: replayGroupId,
            topic: replayTopic.trim() || undefined,
            videoUrl: url,
          }),
        },
        adminToken
      );
      if (!res.ok || !res.data?.success) {
        onError(res.data?.error || 'Could not publish replay.');
        return;
      }
      setReplayTopic('');
      setReplayUrl('');
      onToast(res.data.message || `7-day replay published for ${replayGroupId}.`);
      await loadOverview();
    } catch (err: any) {
      onError(err?.message || 'Could not publish replay.');
    } finally {
      setSavingReplay(false);
    }
  };

  const displayedCodes = useMemo(() => {
    const base = showAllCodes ? overview?.codes || [] : selectedGroup?.members || [];
    if (codeFilter === 'ONLINE') return base.filter((c) => c.source !== 'voucher');
    if (codeFilter === 'UNUSED') return base.filter((c) => c.source === 'voucher' && c.voucherStatus === 'Unused');
    if (codeFilter === 'USED') return base.filter((c) => c.source === 'voucher' && c.voucherStatus === 'Used');
    return base;
  }, [showAllCodes, overview, selectedGroup, codeFilter]);

  const filteredAttendance = useMemo(() => {
    const rows = overview?.attendance || [];
    if (attendanceGroupFilter === 'ALL') return rows;
    return rows.filter((r) => r.groupId === attendanceGroupFilter);
  }, [overview, attendanceGroupFilter]);

  const feedbackAverage = useMemo(() => {
    const list = overview?.feedback || [];
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, f) => acc + (Number(f.rating) || 0), 0);
    return Math.round((sum / list.length) * 10) / 10;
  }, [overview]);

  const formatTimeShort = (iso: string | null) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' });
  };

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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRunReminders()}
            disabled={runningReminders}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FDE047] hover:bg-yellow-300 disabled:opacity-60 text-[#0A1D4E] text-xs sm:text-sm font-black shadow cursor-pointer"
          >
            <BellRing className={`w-4 h-4 ${runningReminders ? 'animate-pulse' : ''}`} />
            <span>{runningReminders ? 'Sending...' : 'Send Due Reminders (Nexus Chat)'}</span>
          </button>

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
        <button
          type="button"
          onClick={() => setSubTab('attendance')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
            subTab === 'attendance'
              ? 'bg-[#0A1D4E] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A1D4E]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Attendance &amp; Devices ({overview?.totals.activeDevices ?? 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('materials')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
            subTab === 'materials'
              ? 'bg-purple-700 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A1D4E]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Materials &amp; Replay</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('feedback')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
            subTab === 'feedback'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A1D4E]'
          }`}
        >
          <Star className="w-4 h-4" />
          <span>Feedback ({overview?.totals.feedbackCount ?? 0})</span>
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
      ) : subTab === 'attendance' ? (
        <div className="space-y-5">
          {/* Active Single-Device Locks */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-[#0066F5]" />
                  <span>Active Devices Right Now ({overview?.deviceLocks?.length ?? 0})</span>
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  One EFADO code = One student = One active device at a time. Second device logins are automatically blocked.
                </p>
              </div>
            </div>
            {(overview?.deviceLocks?.length ?? 0) === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs font-bold text-slate-500">
                No active student device locks right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {overview!.deviceLocks!.map((lock) => (
                  <div
                    key={lock.code}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-black text-[#0A1D4E]">{lock.code}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-black">
                        Active
                      </span>
                    </div>
                    <p className="font-bold text-slate-700">{lock.studentName}</p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Locked: {formatTimeShort(lock.lockedAt)} · Ping: {formatTimeShort(lock.lastHeartbeatAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attendance Records */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
                  Class Attendance Log ({filteredAttendance.length})
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  Tracks exact Join Time, Leave Time, and Total Minutes per EFADO code and group.
                </p>
              </div>
              <select
                value={attendanceGroupFilter}
                onChange={(e) => setAttendanceGroupFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-black text-[#0A1D4E]"
              >
                <option value="ALL">All Groups</option>
                {(overview?.groups || []).map((g) => (
                  <option key={g.groupId} value={g.groupId}>
                    {g.groupId}
                  </option>
                ))}
              </select>
            </div>

            {filteredAttendance.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs sm:text-sm font-bold text-slate-500">
                No attendance records logged yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-black uppercase text-slate-500">
                      <th className="py-2.5 pr-3">Code</th>
                      <th className="py-2.5 pr-3">Student</th>
                      <th className="py-2.5 pr-3">Group</th>
                      <th className="py-2.5 pr-3">Date</th>
                      <th className="py-2.5 pr-3">Join Time</th>
                      <th className="py-2.5 pr-3">Leave Time</th>
                      <th className="py-2.5 text-right">Total Minutes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAttendance.map((att) => (
                      <tr key={att.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 pr-3 font-mono font-black text-[#0A1D4E]">{att.code}</td>
                        <td className="py-2.5 pr-3">
                          <p className="font-bold text-[#0A1D4E]">{att.studentName}</p>
                          <p className="text-[11px] text-slate-500">{att.studentPhone || '—'}</p>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="px-2 py-0.5 rounded-md bg-[#DCEBFF] text-[#0066F5] font-black">
                            {att.groupId}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-slate-700">{formatReadableDate(att.date)}</td>
                        <td className="py-2.5 pr-3 font-semibold text-emerald-800">{formatTimeShort(att.joinTime)}</td>
                        <td className="py-2.5 pr-3 font-semibold text-slate-600">
                          {att.leaveTime ? formatTimeShort(att.leaveTime) : att.active ? 'In Class' : '—'}
                        </td>
                        <td className="py-2.5 text-right font-black text-[#0A1D4E] tabular-nums">
                          {att.totalMinutes} min
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : subTab === 'materials' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Group-Locked Materials Uploader */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-700" />
                <span>Class Materials (PDF / Slides per Group)</span>
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Only students holding an activated EFADO code for the chosen group can download these files.
              </p>
            </div>

            <form onSubmit={handleUploadMaterial} className="space-y-3 rounded-2xl bg-purple-50/60 border border-purple-200 p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">Class Group *</label>
                  <select
                    value={materialGroupId}
                    onChange={(e) => setMaterialGroupId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0A1D4E]"
                  >
                    {(overview?.groups || []).map((g) => (
                      <option key={g.groupId} value={g.groupId}>
                        {g.groupId} ({g.hoursLabel} · {g.timeLabel})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">File Type</label>
                  <select
                    value={materialType}
                    onChange={(e) => setMaterialType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0A1D4E]"
                  >
                    <option value="PDF Notes">PDF Notes</option>
                    <option value="Slides Deck">Slides Deck</option>
                    <option value="Past Questions PDF">Past Questions PDF</option>
                    <option value="Worksheet">Worksheet</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">Material Title *</label>
                <input
                  type="text"
                  required
                  value={materialTitle}
                  onChange={(e) => setMaterialTitle(e.target.value)}
                  placeholder="e.g. JAMB English Comprehension Summary PDF"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0A1D4E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">Download URL (https://) *</label>
                <input
                  type="url"
                  required
                  value={materialUrl}
                  onChange={(e) => setMaterialUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0A1D4E]"
                />
              </div>
              <button
                type="submit"
                disabled={savingMaterial}
                className="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingMaterial ? 'Saving...' : 'Add Group Material'}</span>
              </button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {(overview?.materials?.length ?? 0) === 0 ? (
                <p className="text-xs font-semibold text-slate-500 text-center py-4">No materials uploaded yet.</p>
              ) : (
                overview!.materials!.map((mat) => (
                  <div
                    key={mat.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-[#DCEBFF] text-[#0066F5] text-[10px] font-black">
                          {mat.groupId}
                        </span>
                        <span className="font-black text-[#0A1D4E] truncate">{mat.title}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                        {mat.fileType} · {formatReadableDate(mat.createdAt.slice(0, 10))}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={mat.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-[#0066F5] hover:bg-sky-50"
                        title="Open file"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        disabled={deletingMaterialId === mat.id}
                        onClick={() => void handleDeleteMaterial(mat.id)}
                        className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 7-Day Replay Publisher */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-[#0A4D2E]" />
                <span>7-Day Recording &amp; Replay Publisher</span>
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Publishing a replay unlocks it for 7 days using the same EFADO code and sends a post-class Nexus Hub Chat alert.
              </p>
            </div>

            <form onSubmit={handleSaveReplay} className="space-y-3 rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4">
              <div>
                <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">Class Group *</label>
                <select
                  value={replayGroupId}
                  onChange={(e) => setReplayGroupId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0A1D4E]"
                >
                  {(overview?.groups || []).map((g) => (
                    <option key={g.groupId} value={g.groupId}>
                      {g.groupId} ({g.hoursLabel} · {g.timeLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">Replay Topic (optional)</label>
                <input
                  type="text"
                  value={replayTopic}
                  onChange={(e) => setReplayTopic(e.target.value)}
                  placeholder="Defaults to the group's scheduled topic"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0A1D4E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-[#0A1D4E] mb-1">Recording / Replay URL (https://) *</label>
                <input
                  type="url"
                  required
                  value={replayUrl}
                  onChange={(e) => setReplayUrl(e.target.value)}
                  placeholder="https://youtube.com/... or https://drive.google.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0A1D4E]"
                />
              </div>
              <button
                type="submit"
                disabled={savingReplay}
                className="w-full py-2.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-60 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <PlayCircle className="w-4 h-4 text-[#FDE047]" />
                <span>{savingReplay ? 'Publishing...' : 'Publish 7-Day Replay & Notify Nexus Chat'}</span>
              </button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {(overview?.replays?.length ?? 0) === 0 ? (
                <p className="text-xs font-semibold text-slate-500 text-center py-4">No class replays published yet.</p>
              ) : (
                overview!.replays!.map((rep) => {
                  const expired = Date.parse(rep.expiresAtIso) < Date.now();
                  return (
                    <div
                      key={rep.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-[#DCEBFF] text-[#0066F5] text-[10px] font-black">
                            {rep.groupId}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${expired ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}`}>
                            {expired ? 'Expired' : 'Active 7d'}
                          </span>
                          <span className="font-black text-[#0A1D4E] truncate">{rep.topic}</span>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                          Expires: {formatReadableDate(rep.expiresAtIso.slice(0, 10))}
                        </p>
                      </div>
                      <a
                        href={rep.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-[#0A4D2E] text-white text-[11px] font-black inline-flex items-center gap-1 shrink-0"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open</span>
                      </a>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : subTab === 'feedback' ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                <span>Student Class Ratings &amp; Feedback ({overview?.feedback?.length ?? 0})</span>
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                1–5 star ratings submitted after class with verified EFADO codes.
              </p>
            </div>
            {(overview?.feedback?.length ?? 0) > 0 && (
              <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-black text-sm">
                Average: {feedbackAverage} / 5.0 ★
              </div>
            )}
          </div>

          {(overview?.feedback?.length ?? 0) === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs sm:text-sm font-bold text-slate-500">
              No student ratings submitted yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {overview!.feedback!.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-black text-[#0A1D4E]">{fb.code}</span>
                      <span className="px-2 py-0.5 rounded bg-[#DCEBFF] text-[#0066F5] text-[10px] font-black">
                        {fb.groupId}
                      </span>
                    </div>
                    <span className="font-black text-amber-600">
                      {'★'.repeat(Math.max(1, Math.min(5, Number(fb.rating) || 0)))}
                      <span className="text-slate-300">
                        {'★'.repeat(5 - Math.max(1, Math.min(5, Number(fb.rating) || 0)))}
                      </span>
                    </span>
                  </div>
                  <p className="font-bold text-slate-700">{fb.studentName}</p>
                  {fb.comment && <p className="text-slate-600 font-medium">{fb.comment}</p>}
                  <p className="text-[10px] font-semibold text-slate-400">
                    {formatReadableDate(fb.createdAt.slice(0, 10))}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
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

      {/* Sync & Dispatch Logs */}
      {(overview?.logs?.length ?? 0) > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm sm:text-base font-black text-[#0A1D4E]">
            Sync Log — Nexus Chat, Reminders, Attendance, Devices, Materials &amp; SMS/WA
          </h3>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {overview!.logs.slice(0, 60).map((log) => {
              const badgeCls =
                log.channel === 'DEVICE_BLOCKED'
                  ? 'bg-rose-700 text-white'
                  : log.channel.startsWith('NEXUS_')
                  ? 'bg-purple-700 text-white'
                  : log.channel.startsWith('ATTENDANCE_')
                  ? 'bg-emerald-700 text-white'
                  : log.channel === 'MATERIAL_UPLOAD' || log.channel === 'REPLAY_PUBLISHED'
                  ? 'bg-[#0066F5] text-white'
                  : log.channel === 'CERTIFICATE' || log.channel === 'FEEDBACK'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#0A1D4E] text-white';
              return (
                <div
                  key={log.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black ${badgeCls}`}>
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
              );
            })}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
