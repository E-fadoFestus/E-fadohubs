import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  Clock,
  Copy,
  Lock,
  Loader2,
  MessageCircle,
  MessageSquare,
  Video,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { getBackendUrl } from '../../config/backend';
import { auth, db, doc, getDoc } from '../../firebase';
import {
  evaluateSeminarTimeLock,
  formatReadableDate,
  normalizeJambSeminarPassRecord,
  type SeminarAccessCodeRecord,
  type SeminarScheduleRecord,
  type SeminarTimeLockResult,
} from '../../constants/seminarManagerConfig';

export interface SeminarSchedulePopupProps {
  open: boolean;
  onClose: () => void;
  initialRecord?: SeminarAccessCodeRecord | null;
  initialSchedule?: SeminarScheduleRecord | null;
  initialTimeLock?: SeminarTimeLockResult | null;
  lookupCode?: string;
  lookupReference?: string;
  lookupPhone?: string;
  onEnterClass?: (record: SeminarAccessCodeRecord, schedule: SeminarScheduleRecord) => void;
}

export const SeminarSchedulePopup: React.FC<SeminarSchedulePopupProps> = ({
  open,
  onClose,
  initialRecord,
  initialSchedule,
  initialTimeLock,
  lookupCode,
  lookupReference,
  lookupPhone,
  onEnterClass,
}) => {
  const [loading, setLoading] = useState(false);
  const [record, setRecord] = useState<SeminarAccessCodeRecord | null>(initialRecord || null);
  const [schedule, setSchedule] = useState<SeminarScheduleRecord | null>(initialSchedule || null);
  const [timeLock, setTimeLock] = useState<SeminarTimeLockResult | null>(initialTimeLock || null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRecord(initialRecord || null);
    setSchedule(initialSchedule || null);
    setTimeLock(initialTimeLock || null);
    setErrorMsg(null);

    let active = true;
    const fetchLatest = async () => {
      setLoading(true);
      const targetCode = String(lookupCode || initialRecord?.code || '').trim().toUpperCase();
      try {
        const qs = new URLSearchParams();
        if (targetCode) qs.set('code', targetCode);
        else if (lookupReference || initialRecord?.paymentReference) qs.set('reference', lookupReference || initialRecord!.paymentReference);
        else if (lookupPhone || initialRecord?.studentPhone) qs.set('phone', lookupPhone || initialRecord!.studentPhone);

        const headers: Record<string, string> = {};
        if (auth.currentUser) {
          const idToken = await auth.currentUser.getIdToken().catch(() => '');
          if (idToken) headers.Authorization = `Bearer ${idToken}`;
        }

        const res = await fetch(getBackendUrl(`/api/seminar-manager/my-schedule?${qs.toString()}`), {
          headers,
        });
        const json = await res.json().catch(() => null);
        if (!active) return;

        if (res.ok && json?.success && Array.isArray(json.items) && json.items.length > 0) {
          const first = json.items[0];
          setRecord(first.record);
          setSchedule(first.schedule || null);
          setTimeLock(first.timeLock || evaluateSeminarTimeLock(first.schedule || null, first.record));
          return;
        }
      } catch {
        // Fall through to direct Firestore read on jamb_seminar_passes
      }

      // Direct unified collection fallback: jamb_seminar_passes/{code}
      if (active && targetCode) {
        try {
          const passSnap = await getDoc(doc(db, 'jamb_seminar_passes', targetCode));
          if (passSnap.exists() && passSnap.data()?.paid !== false) {
            const rawPass = passSnap.data() as Record<string, any>;
            let sched: SeminarScheduleRecord | null = null;
            if (rawPass.scheduleId && typeof rawPass.scheduleId === 'string') {
              try {
                const schedSnap = await getDoc(doc(db, 'seminar_schedules', rawPass.scheduleId));
                if (schedSnap.exists()) {
                  sched = { ...(schedSnap.data() as SeminarScheduleRecord), id: schedSnap.id };
                }
              } catch {}
            }
            const normalized = normalizeJambSeminarPassRecord(rawPass, targetCode, sched);
            if (active && normalized) {
              setRecord(normalized);
              setSchedule(sched);
              setTimeLock(evaluateSeminarTimeLock(sched, normalized));
              setLoading(false);
              return;
            }
          }
        } catch {
          // Ignore and show empty notice
        }
      }

      if (active && !initialRecord) {
        setErrorMsg('No Seminar Access Code found yet. Pay for a seminar or enter your EFADO-XXXX code.');
      }
      if (active) setLoading(false);
    };

    void fetchLatest();
    return () => {
      active = false;
    };
  }, [open, initialRecord, initialSchedule, initialTimeLock, lookupCode, lookupReference, lookupPhone]);

  if (!open) return null;

  const activeTimeLock =
    timeLock ||
    (record ? evaluateSeminarTimeLock(schedule, record) : null);

  return (
    <div
      className="fixed inset-0 z-[270] bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seminar-schedule-popup-title"
    >
      <div className="max-w-md w-full bg-white rounded-3xl border-2 border-sky-200 p-6 shadow-2xl relative text-[#0A1D4E] space-y-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          aria-label="Close schedule popup"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-2 pt-1">
          <div className="w-14 h-14 rounded-2xl bg-[#DCEBFF] text-[#0066F5] flex items-center justify-center">
            <CalendarClock className="w-7 h-7" />
          </div>
          <h2 id="seminar-schedule-popup-title" className="text-xl font-black">
            Your Seminar Schedule
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            Shows the exact Hours, Days &amp; Class Time you already chose.
          </p>
        </div>

        {loading && !record ? (
          <div className="py-8 flex flex-col items-center gap-2 text-slate-500 text-xs font-bold">
            <Loader2 className="w-6 h-6 animate-spin text-[#0066F5]" />
            <span>Checking your schedule...</span>
          </div>
        ) : errorMsg && !record ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-900 text-center">
            {errorMsg}
          </div>
        ) : record ? (
          <div className="space-y-3.5">
            {/* Access Code Highlight */}
            <div className="rounded-2xl border-2 border-dashed border-[#D6B15E] bg-[#FFF8E6] px-4 py-3 text-center">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#6B5B35]">
                Seminar Access Code
              </p>
              <div className="mt-1 flex items-center justify-center gap-2">
                <span className="font-mono text-2xl font-black text-[#0A1D4E] tracking-wider">
                  {record.code}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(record.code).catch(() => {});
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="p-1.5 rounded-lg bg-white border border-amber-300 text-[#0A1D4E] cursor-pointer"
                  aria-label="Copy code"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Exact Chosen Details (Never different!) */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="font-bold text-slate-500">Automatic Class Group:</span>
                <span className="px-2 py-0.5 rounded bg-[#DCEBFF] text-[#0066F5] font-black">
                  {record.groupId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-bold text-slate-500">(A) Hours Per Day:</span>
                <span className="font-black text-[#0A1D4E]">{record.hoursLabel}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-bold text-slate-500">(B) Number of Days:</span>
                <span className="font-black text-[#0A1D4E]">
                  {record.days} {record.days === 1 ? 'Day' : 'Days'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-bold text-slate-500">(C) Class Time:</span>
                <span className="font-black text-[#0A1D4E]">{record.timeLabel}</span>
              </div>
            </div>

            {/* Time Lock Status Card */}
            {activeTimeLock && (
              <div
                className={`rounded-2xl border p-4 space-y-1.5 text-xs ${
                  activeTimeLock.state === 'ACTIVE'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : activeTimeLock.state === 'ENDED'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-1.5 font-black uppercase text-[11px]">
                  {activeTimeLock.state === 'ACTIVE' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  ) : activeTimeLock.state === 'ENDED' ? (
                    <Lock className="w-4 h-4 text-rose-700" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                  )}
                  <span>
                    {activeTimeLock.state === 'ACTIVE'
                      ? 'Class Is Live Now'
                      : activeTimeLock.state === 'ENDED'
                      ? 'Class Ended'
                      : activeTimeLock.state === 'BEFORE'
                      ? 'Scheduled — Time Lock Active'
                      : 'Wait for Schedule Date'}
                  </span>
                </div>

                {schedule && (
                  <p className="font-black flex items-center gap-1.5 pt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {formatReadableDate(schedule.date)} • {schedule.displayTimeRange}
                    </span>
                  </p>
                )}

                <p className="font-semibold leading-relaxed">{activeTimeLock.message}</p>

                {activeTimeLock.allowed && schedule && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {schedule.meetingLink && (
                      <a
                        href={schedule.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white font-black text-xs inline-flex items-center justify-center gap-1.5"
                      >
                        <Video className="w-4 h-4 text-[#FDE047]" />
                        <span>Join Live Class</span>
                      </a>
                    )}
                    {onEnterClass && (
                      <button
                        type="button"
                        onClick={() => onEnterClass(record, schedule)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] text-white font-black text-xs cursor-pointer"
                      >
                        Open Classroom
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* SMS / WhatsApp Direct Send Links */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={record.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Copy</span>
              </a>
              <a
                href={record.smsUrl}
                className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4" />
                <span>SMS Copy</span>
              </a>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] text-sm font-black cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};
