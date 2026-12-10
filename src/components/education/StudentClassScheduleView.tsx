import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  MessageSquare,
  Send,
  Bell,
  BellRing,
  Users,
  Copy,
  Check,
  Sparkles,
  Mail,
  Search,
} from 'lucide-react';
import { auth, db, collection, query, orderBy, limit, onSnapshot } from '../../firebase';
import { getBackendUrl } from '../../config/backend';
import { UserProfile } from '../../types';
import { SEMINAR_PASSES_STORAGE_KEY } from './JambPaymentPortal';
import type {
  ClassGroupChatMessage,
  ClassGroupMemberRecord,
  ClassGroupScheduleRecord,
} from '../../lib/class-grouping-routes';
import { ManualVerifyPaymentBar } from '../payments/ManualVerifyPaymentBar';

interface StudentClassScheduleViewProps {
  user: UserProfile;
  initialSection?: 'schedule' | 'chat';
  compact?: boolean;
}

export const StudentClassScheduleView: React.FC<StudentClassScheduleViewProps> = ({
  user,
  initialSection = 'schedule',
  compact = false,
}) => {
  const [activeSection, setActiveSection] = useState<'schedule' | 'chat'>(initialSection);
  const [enrollments, setEnrollments] = useState<ClassGroupMemberRecord[]>([]);
  const [schedules, setSchedules] = useState<ClassGroupScheduleRecord[]>([]);
  const [groupChats, setGroupChats] = useState<Record<string, ClassGroupChatMessage[]>>({});
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [lookupInput, setLookupInput] = useState<string>('');
  const [lookupBusy, setLookupBusy] = useState<boolean>(false);
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadScheduleData = async (overrideLookup?: string) => {
    try {
      const headers: Record<string, string> = {};
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }
      const qs = new URLSearchParams();
      if (user?.uid) qs.set('userId', user.uid);
      if (user?.email) qs.set('email', user.email);
      if (user?.phoneNumber) qs.set('phone', user.phoneNumber);

      const qVal = (overrideLookup ?? lookupInput).trim();
      if (qVal) {
        if (qVal.includes('@')) qs.set('email', qVal.toLowerCase());
        else if (/^EFADO-/i.test(qVal) && qVal.split('-').length === 4 && !/PAY|FUND|JAMB|WAEC|NECO|PUTME|JOB/i.test(qVal)) {
          qs.set('code', qVal.toUpperCase());
        } else if (/[A-Za-z_-]/.test(qVal) && qVal.length >= 8) {
          qs.set('reference', qVal);
        } else {
          qs.set('phone', qVal);
        }
      }

      // Attach any local pass code if present
      try {
        const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        if (Array.isArray(list) && list[0]?.code && !qs.has('code')) {
          qs.set('code', list[0].code);
        }
      } catch {}

      const res = await fetch(getBackendUrl(`/api/class-groups/my-schedule?${qs.toString()}`), {
        headers,
      });
      const json = await res.json().catch(() => null);
      let nextEnrollments: ClassGroupMemberRecord[] = json?.success && Array.isArray(json.enrollments) ? json.enrollments : [];
      if (json?.success) {
        setSchedules(json.schedules || []);
        setGroupChats(json.groupChats || {});
      }

      // Also merge from central lookup API (phone AND email AND payment reference)
      try {
        const lookupBody: Record<string, string> = {};
        if (user?.uid) lookupBody.userId = user.uid;
        if (qs.get('email')) lookupBody.email = qs.get('email')!;
        if (qs.get('phone')) lookupBody.phone = qs.get('phone')!;
        if (qs.get('reference')) lookupBody.reference = qs.get('reference')!;
        if (Object.keys(lookupBody).length > 0) {
          const lRes = await fetch(getBackendUrl('/api/payments/lookup'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify(lookupBody),
          });
          const lData = await lRes.json().catch(() => null);
          if (lRes.ok && lData?.ok && Array.isArray(lData.classes) && lData.classes.length > 0) {
            const seenCodes = new Set(nextEnrollments.map((e) => e.code));
            for (const c of lData.classes) {
              const code = String(c.code || c.classCode || '').trim();
              if (code && !seenCodes.has(code)) {
                seenCodes.add(code);
                nextEnrollments.push({
                  code,
                  groupId: c.groupId || 'CLASS',
                  classLabel: c.classLabel || c.seminarTopic || 'EFADO Class',
                  classTime: c.classTime || '',
                  studentName: c.studentName || c.name || user?.displayName || 'Student',
                  email: c.email || user?.email || '',
                  phone: c.phone || '',
                  minutesPerDay: Number(c.minutesPerDay || 60),
                  days: Number(c.days || 1),
                  joinLink: c.joinLink || '',
                  reference: c.reference || '',
                } as any);
              }
            }
          }
        }
      } catch {}

      setEnrollments(nextEnrollments);
      if (!selectedGroupId && nextEnrollments.length > 0) {
        setSelectedGroupId(nextEnrollments[0].groupId);
      }
      if (qVal && nextEnrollments.length === 0) {
        setLookupMsg('No classes found for that Phone, Email, or Reference yet. Try Plan B verification below if you just paid.');
      } else if (qVal) {
        setLookupMsg(null);
      }
    } catch {
      // Safe fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadScheduleData();
    const onFulfilled = () => {
      void loadScheduleData();
    };
    window.addEventListener('efado:payment-fulfilled', onFulfilled);
    return () => window.removeEventListener('efado:payment-fulfilled', onFulfilled);
  }, [user?.uid, user?.email, user?.phoneNumber]);

  // Listen to real-time SSE for enrolled group updates
  useEffect(() => {
    const groupIds = Array.from(new Set(enrollments.map((e) => e.groupId)));
    if (!user?.uid || groupIds.length === 0) return;

    const qs = new URLSearchParams({
      userId: user.uid,
      groupIds: groupIds.join(','),
    });
    const es = new EventSource(getBackendUrl(`/api/class-groups/stream?${qs.toString()}`));
    es.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data?.type === 'schedule_created' && data?.schedule) {
          if (!groupIds.includes(data.schedule.groupId)) return;
          setSchedules((prev) => {
            if (prev.some((s) => s.id === data.schedule.id)) return prev;
            return [data.schedule, ...prev];
          });
          if (data.chatMessage) {
            setGroupChats((prev) => {
              const existing = prev[data.schedule.groupId] || [];
              if (existing.some((m) => m.id === data.chatMessage.id)) return prev;
              return { ...prev, [data.schedule.groupId]: [...existing, data.chatMessage] };
            });
          }
        } else if (data?.type === 'group_chat_message' && data?.message) {
          const gid = data.message.groupId;
          if (!groupIds.includes(gid)) return;
          setGroupChats((prev) => {
            const existing = prev[gid] || [];
            if (existing.some((m) => m.id === data.message.id)) return prev;
            return { ...prev, [gid]: [...existing, data.message] };
          });
        }
      } catch {}
    };
    return () => es.close();
  }, [user?.uid, enrollments]);

  // Firestore real-time fallback on student_schedules/{uid}/items & selected group messages
  useEffect(() => {
    if (!auth.currentUser || !user?.uid) return;
    const q = query(
      collection(db, `student_schedules/${user.uid}/items`),
      orderBy('createdAtMs', 'desc'),
      limit(40)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() || {}) } as ClassGroupScheduleRecord));
        if (docs.length > 0) {
          setSchedules((prev) => {
            const map = new Map<string, ClassGroupScheduleRecord>();
            prev.forEach((s) => map.set(s.id, s));
            docs.forEach((s) => map.set(s.id, s));
            return Array.from(map.values()).sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
          });
        }
      },
      () => {}
    );
    return () => unsub();
  }, [user?.uid]);

  useEffect(() => {
    if (!auth.currentUser || !selectedGroupId) return;
    const q = query(
      collection(db, `class_groups/${selectedGroupId}/messages`),
      orderBy('createdAtMs', 'asc'),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() || {}) } as ClassGroupChatMessage));
        if (docs.length > 0) {
          setGroupChats((prev) => {
            const merged = new Map<string, ClassGroupChatMessage>();
            (prev[selectedGroupId] || []).forEach((m) => merged.set(m.id, m));
            docs.forEach((m) => merged.set(m.id, m));
            return {
              ...prev,
              [selectedGroupId]: Array.from(merged.values()).sort(
                (a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0)
              ),
            };
          });
        }
      },
      () => {}
    );
    return () => unsub();
  }, [selectedGroupId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [groupChats, selectedGroupId, activeSection]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
    } catch {}
  };

  const handleSendGroupChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId || !chatInput.trim() || !auth.currentUser) return;
    setSendingChat(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/class-groups/chat'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          groupId: selectedGroupId,
          text: chatInput.trim(),
          senderName: user?.displayName || user?.email?.split('@')[0] || 'Student',
        }),
      });
      const json = await res.json().catch(() => null);
      if (json?.success && json?.message) {
        setGroupChats((prev) => {
          const cur = prev[selectedGroupId] || [];
          if (cur.some((m) => m.id === json.message.id)) return prev;
          return { ...prev, [selectedGroupId]: [...cur, json.message] };
        });
        setChatInput('');
      }
    } finally {
      setSendingChat(false);
    }
  };

  const uniqueGroupIds = Array.from(new Set(enrollments.map((e) => e.groupId)));
  const activeMessages = selectedGroupId ? groupChats[selectedGroupId] || [] : [];

  return (
    <div className={`bg-white rounded-2xl border border-sky-200 shadow-sm ${compact ? 'p-4' : 'p-4 sm:p-5'} space-y-4`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#0066F5] text-white text-xs font-extrabold">
              My Schedule
            </span>
            <h3 className="text-sm sm:text-base font-black text-[#0A1D4E] m-0">
              JAMB Class Groups &amp; Live Schedule
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1 m-0">
            Schedules from REACH Facilitation appear only for your assigned group.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {typeof window !== 'undefined' && 'Notification' in window && (
            <button
              type="button"
              onClick={handleEnableNotifications}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                notifPermission === 'granted'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-sky-50 border-sky-200 text-[#0066F5] hover:bg-sky-100'
              }`}
            >
              {notifPermission === 'granted' ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
              <span>{notifPermission === 'granted' ? 'Phone Alerts On' : 'Enable Phone Alerts'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation: My Schedule vs In-App Group Chat */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSection('schedule')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeSection === 'schedule'
              ? 'bg-[#0066F5] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>My Schedule ({schedules.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('chat')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeSection === 'chat'
              ? 'bg-[#4B00B5] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Group Chat</span>
        </button>
      </div>

      {/* Multi-Key Access Lookup (Phone, Email, or Reference) & Plan B Verify */}
      <div className="space-y-2.5">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setLookupBusy(true);
            setLookupMsg(null);
            await loadScheduleData(lookupInput);
            setLookupBusy(false);
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Find class by Phone, Email, or Payment Reference..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
            />
          </div>
          <button
            type="submit"
            disabled={lookupBusy}
            className="px-4 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#142D6F] text-white text-xs font-black cursor-pointer shrink-0"
          >
            {lookupBusy ? 'Searching...' : 'Find My Classes'}
          </button>
        </form>
        {lookupMsg && <p className="text-[11px] font-bold text-amber-800">{lookupMsg}</p>}
        <ManualVerifyPaymentBar
          variant="classes"
          productType="SEMINAR"
          email={user?.email}
          phone={user?.phoneNumber}
          compact
          onVerified={() => void loadScheduleData()}
        />
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs font-bold text-slate-500">Loading your class groups...</div>
      ) : enrollments.length === 0 ? (
        <div className="rounded-2xl bg-sky-50/70 border border-sky-100 p-5 text-center space-y-2">
          <Users className="w-8 h-8 text-[#0066F5] mx-auto" />
          <p className="text-sm font-black text-[#0A1D4E]">No Class Group Joined Yet</p>
          <p className="text-xs font-medium text-slate-600 max-w-sm mx-auto">
            Pay for a JAMB Seminar by picking Hours Per Day, Number of Days, and Class Time to get your unique Class Code and automatic Group assignment.
          </p>
        </div>
      ) : (
        <>
          {/* Enrolled Group, Class Time & Unique Code Badges */}
          <div className="flex flex-wrap gap-2">
            {enrollments.map((enr) => {
              const active = selectedGroupId === enr.groupId;
              const displayTime = (enr as any).classTime || enr.classLabel || enr.groupId;
              return (
                <div
                  key={enr.code}
                  onClick={() => setSelectedGroupId(enr.groupId)}
                  className={`flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    active
                      ? 'bg-[#DCEBFF] border-[#0066F5] text-[#0A1D4E]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-300'
                  }`}
                >
                  <span className="px-2 py-0.5 rounded-md bg-[#0066F5] text-white text-[11px] font-black">
                    {enr.groupId}
                  </span>
                  <span className="font-mono font-extrabold">{enr.code}</span>
                  {displayTime && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black">
                      <Clock className="w-3 h-3" />
                      Class Time: {displayTime}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard?.writeText(enr.code);
                      setCopiedCode(enr.code);
                      setTimeout(() => setCopiedCode(null), 2000);
                    }}
                    className="p-1 rounded hover:bg-white/70 text-[#0066F5]"
                    aria-label="Copy Class Code"
                  >
                    {copiedCode === enr.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>

          {activeSection === 'schedule' ? (
            <div className="space-y-3">
              {schedules.length === 0 ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center space-y-1">
                  <Sparkles className="w-5 h-5 text-[#0066F5] mx-auto" />
                  <p className="text-xs font-extrabold text-[#0A1D4E]">
                    You are enrolled in {uniqueGroupIds.join(', ')}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    Waiting for REACH Facilitation to publish the next class schedule for your group.
                  </p>
                </div>
              ) : (
                schedules.map((sch) => (
                  <div
                    key={sch.id}
                    className="rounded-2xl border border-sky-200 bg-gradient-to-r from-[#F3F8FF] to-white p-4 space-y-2 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0066F5] text-white text-[11px] font-black">
                        {sch.groupId}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-emerald-600" />
                        Delivered to Notification, Email &amp; Chat
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-black text-[#0A1D4E] m-0">
                      {sch.topic}
                    </h4>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0066F5]" />
                        {sch.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#0066F5]" />
                        {sch.startTime} – {sch.endTime}
                      </span>
                    </div>

                    {sch.meetingLink && (
                      <div className="pt-1">
                        <a
                          href={sch.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-xs font-black shadow-sm transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Join Class Meeting</span>
                        </a>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            /* In-App Group Chat strictly scoped to selectedGroupId */
            <div className="rounded-2xl border border-slate-200 bg-slate-50 flex flex-col overflow-hidden">
              <div className="px-4 py-2.5 bg-[#4B00B5] text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black">
                  <MessageSquare className="w-4 h-4" />
                  <span>{selectedGroupId || uniqueGroupIds[0]} Group Chat</span>
                </div>
                {uniqueGroupIds.length > 1 && (
                  <select
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white/15 text-white text-xs font-bold outline-none"
                  >
                    {uniqueGroupIds.map((gid) => (
                      <option key={gid} value={gid} className="text-slate-900">
                        {gid}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="p-3 space-y-2.5 max-h-64 overflow-y-auto">
                {activeMessages.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4 font-medium">
                    No messages yet in {selectedGroupId}. Say hello or wait for REACH Facilitation schedule updates.
                  </p>
                ) : (
                  activeMessages.map((msg) => {
                    const isSelf = msg.senderId === user?.uid;
                    const isSchedule = msg.type === 'schedule';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                            isSchedule
                              ? 'bg-[#DCEBFF] border border-sky-300 text-[#0A1D4E]'
                              : msg.role === 'teacher'
                                ? 'bg-purple-100 border border-purple-200 text-purple-950'
                                : isSelf
                                  ? 'bg-[#0066F5] text-white'
                                  : 'bg-white border border-slate-200 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-1">
                            <span className="font-black text-[11px]">
                              {msg.senderName}
                            </span>
                            <span className="text-[10px] opacity-75">{msg.time}</span>
                          </div>
                          <p className="whitespace-pre-line font-medium leading-relaxed m-0">
                            {msg.text}
                          </p>
                          {msg.schedule?.meetingLink && (
                            <a
                              href={msg.schedule.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-lg bg-[#0066F5] text-white text-[11px] font-black"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open Meeting Link</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendGroupChat} className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Message ${selectedGroupId}...`}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#4B00B5]"
                />
                <button
                  type="submit"
                  disabled={sendingChat || !chatInput.trim()}
                  className="px-3.5 py-2 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] disabled:opacity-50 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
};
