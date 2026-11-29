import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Link as LinkIcon,
  Users,
  Send,
  CheckCircle2,
  Bell,
  Mail,
  MessageSquare,
  UserCheck,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'motion/react';
import { auth } from '../../firebase';
import { getBackendUrl } from '../../config/backend';
import { UserProfile } from '../../types';
import { ALL_CLASS_GROUPS } from '../../constants/classGrouping';
import type {
  ClassGroupChatMessage,
  ClassGroupMemberRecord,
  ClassGroupScheduleRecord,
} from '../../lib/class-grouping-routes';

interface GroupSummaryItem {
  groupId: string;
  classLabel: string;
  hoursToken: string;
  hoursLabel: string;
  minutesPerDay: number;
  timeToken: '8AM' | '2PM' | '6PM';
  timeLabel: string;
  memberCount: number;
  scheduleCount: number;
  messageCount: number;
}

export const FacilitatorDashboard: React.FC<{
  user: UserProfile;
  onClose: () => void;
}> = ({ user, onClose }) => {
  const [groups, setGroups] = useState<GroupSummaryItem[]>(
    ALL_CLASS_GROUPS.map((g) => ({ ...g, memberCount: 0, scheduleCount: 0, messageCount: 0 }))
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string>('CLASS-1HR-8AM');
  const [showOnlyActiveGroups, setShowOnlyActiveGroups] = useState(false);

  const [members, setMembers] = useState<ClassGroupMemberRecord[]>([]);
  const [schedules, setSchedules] = useState<ClassGroupScheduleRecord[]>([]);
  const [messages, setMessages] = useState<ClassGroupChatMessage[]>([]);

  // Schedule creation fields
  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState<string>('08:00');
  const [endTime, setEndTime] = useState<string>('09:00');
  const [topic, setTopic] = useState<string>('');
  const [meetingLink, setMeetingLink] = useState<string>('https://meet.google.com/');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deliveryResult, setDeliveryResult] = useState<{
    groupId: string;
    topic: string;
    memberCount: number;
    phoneNotifications: number;
    emailsQueuedOrSent: number;
    groupChatPosted: boolean;
    profileSchedulesUpdated: number;
  } | null>(null);

  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const loadGroupState = async (gid: string) => {
    try {
      const qs = new URLSearchParams({ groupId: gid });
      if (user?.uid) qs.set('userId', user.uid);
      const res = await fetch(getBackendUrl(`/api/class-groups/state?${qs.toString()}`));
      const json = await res.json().catch(() => null);
      if (json?.success) {
        if (Array.isArray(json.groups)) setGroups(json.groups);
        setMembers(json.members || []);
        setSchedules(json.schedules || []);
        setMessages(json.messages || []);
      }
    } catch {}
  };

  useEffect(() => {
    loadGroupState(selectedGroupId);
  }, [selectedGroupId]);

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDeliveryResult(null);

    if (!topic.trim()) {
      setErrorMsg('Please enter the class Topic.');
      return;
    }
    if (!date || !startTime || !endTime) {
      setErrorMsg('Please enter Date, Start Time, and End Time.');
      return;
    }
    if (!auth.currentUser) {
      setErrorMsg('Please sign in as REACH Facilitation first.');
      return;
    }

    setSaving(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(getBackendUrl('/api/class-groups/schedule'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          groupId: selectedGroupId,
          date,
          startTime,
          endTime,
          topic: topic.trim(),
          meetingLink: meetingLink.trim(),
          facilitatorName: user?.displayName || 'REACH Facilitation',
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Could not save schedule.');
      }

      setDeliveryResult({
        groupId: selectedGroupId,
        topic: topic.trim(),
        ...(json.deliverySummary || {
          memberCount: members.length,
          phoneNotifications: members.length,
          emailsQueuedOrSent: members.length,
          groupChatPosted: true,
          profileSchedulesUpdated: members.length,
        }),
      });
      setTopic('');
      await loadGroupState(selectedGroupId);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not publish schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendFacilitatorChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !auth.currentUser) return;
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
          text: chatText.trim(),
          senderName: user?.displayName || 'REACH Facilitation',
        }),
      });
      const json = await res.json().catch(() => null);
      if (json?.success && json?.messages) {
        setMessages(json.messages);
        setChatText('');
      }
    } finally {
      setSendingChat(false);
    }
  };

  const visibleGroups = showOnlyActiveGroups
    ? groups.filter((g) => g.memberCount > 0 || g.scheduleCount > 0)
    : groups;
  const activeGroupMeta = groups.find((g) => g.groupId === selectedGroupId) || groups[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] bg-[#EEF5FF] text-[#0A1D4E] flex flex-col overflow-y-auto pb-12"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-sky-200 px-4 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-[#0A1D4E] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-base sm:text-xl font-black text-[#0A1D4E] m-0">
                REACH Facilitator Dashboard
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold text-slate-500 m-0">
                Isolated Class Groups by Hours + Time · Auto-delivers schedules to 4 student channels
              </p>
            </div>
          </div>

          <span className="px-3 py-1.5 rounded-full bg-[#DCEBFF] text-[#0066F5] text-xs font-black">
            REACH Facilitation
          </span>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Class Groups Selector */}
        <section className="lg:col-span-4 bg-white rounded-3xl border border-sky-200 p-4 shadow-sm space-y-3 h-fit">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-black text-[#0A1D4E] m-0">
              Class Groups ({visibleGroups.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowOnlyActiveGroups((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                showOnlyActiveGroups
                  ? 'bg-[#0066F5] text-white border-[#0066F5]'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {showOnlyActiveGroups ? 'With Students' : 'All 21 Groups'}
            </button>
          </div>

          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {visibleGroups.map((g) => {
              const selected = g.groupId === selectedGroupId;
              return (
                <button
                  key={g.groupId}
                  type="button"
                  onClick={() => {
                    setSelectedGroupId(g.groupId);
                    setDeliveryResult(null);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    selected
                      ? 'bg-[#0066F5] border-[#0066F5] text-white shadow-sm'
                      : 'bg-slate-50 hover:bg-sky-50 border-slate-200 text-[#0A1D4E]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{g.groupId}</div>
                    <div className={`text-[11px] font-semibold ${selected ? 'text-sky-100' : 'text-slate-500'}`}>
                      {g.hoursLabel} · {g.timeLabel}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        selected ? 'bg-white/20 text-white' : 'bg-sky-100 text-[#0066F5]'
                      }`}
                    >
                      {g.memberCount} students
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Create Schedule + Enrolled Members + Group Chat */}
        <section className="lg:col-span-8 space-y-5">
          {/* Create Schedule Form */}
          <form
            onSubmit={handleSaveSchedule}
            className="bg-white rounded-3xl border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-black text-[#0A1D4E] m-0">
                  Create Schedule for {selectedGroupId}
                </h2>
                <p className="text-xs font-semibold text-slate-500 m-0 mt-0.5">
                  {activeGroupMeta?.hoursLabel} · {activeGroupMeta?.timeLabel} ({members.length} enrolled students)
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                Group Isolated
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#0A1D4E] mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#0A1D4E] mb-1">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#0A1D4E] mb-1">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#0A1D4E] mb-1">Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Algebra Speed Shortcuts"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#0A1D4E] mb-1">Meeting Link</label>
                <input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            {deliveryResult && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 text-sm font-black">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Schedule Saved &amp; Delivered for {deliveryResult.groupId}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold text-emerald-900">
                  <div className="bg-white rounded-xl p-2 border border-emerald-100 flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#0066F5]" />
                    <span>1. Phone Alert ({deliveryResult.phoneNotifications})</span>
                  </div>
                  <div className="bg-white rounded-xl p-2 border border-emerald-100 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#0066F5]" />
                    <span>2. Email ({deliveryResult.emailsQueuedOrSent})</span>
                  </div>
                  <div className="bg-white rounded-xl p-2 border border-emerald-100 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#4B00B5]" />
                    <span>3. Group Chat</span>
                  </div>
                  <div className="bg-white rounded-xl p-2 border border-emerald-100 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>4. My Schedule ({deliveryResult.profileSchedulesUpdated})</span>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#0066F5] hover:bg-[#0052CC] disabled:opacity-60 text-white text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{saving ? 'Saving & Notifying Group...' : 'Save Schedule & Notify Group'}</span>
            </button>
          </form>

          {/* Enrolled Students + Published Schedules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Enrolled Students in this Group */}
            <div className="bg-white rounded-3xl border border-sky-200 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0A1D4E] flex items-center gap-1.5 m-0">
                  <UserCheck className="w-4 h-4 text-[#0066F5]" />
                  <span>Students in {selectedGroupId}</span>
                </h3>
                <span className="text-xs font-black text-[#0066F5]">{members.length}</span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {members.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    No students enrolled in {selectedGroupId} yet.
                  </p>
                ) : (
                  members.map((m) => (
                    <div
                      key={m.memberId}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#0A1D4E] truncate">{m.studentName}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {m.code} · {m.paymentMethod.toUpperCase()}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-black shrink-0">
                        {m.hoursToken}-{m.timeToken}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Published Schedules for this Group */}
            <div className="bg-white rounded-3xl border border-sky-200 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0A1D4E] flex items-center gap-1.5 m-0">
                  <Calendar className="w-4 h-4 text-[#0066F5]" />
                  <span>{selectedGroupId} Schedules</span>
                </h3>
                <span className="text-xs font-black text-[#0066F5]">{schedules.length}</span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {schedules.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    No schedules created for {selectedGroupId} yet.
                  </p>
                ) : (
                  schedules.map((sch) => (
                    <div key={sch.id} className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1">
                      <div className="text-xs font-black text-[#0A1D4E]">{sch.topic}</div>
                      <div className="text-[11px] font-bold text-slate-600 flex items-center gap-2">
                        <span>{sch.date}</span>
                        <span>·</span>
                        <span>
                          {sch.startTime} - {sch.endTime}
                        </span>
                      </div>
                      {sch.meetingLink && (
                        <a
                          href={sch.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-black text-[#0066F5] hover:underline"
                        >
                          <LinkIcon className="w-3 h-3" />
                          <span>Meeting Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Group Chat Box for Facilitator */}
          <div className="bg-white rounded-3xl border border-sky-200 p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-[#0A1D4E] flex items-center gap-1.5 m-0">
              <MessageSquare className="w-4 h-4 text-[#4B00B5]" />
              <span>{selectedGroupId} In-App Group Chat</span>
            </h3>

            <div className="space-y-2 max-h-48 overflow-y-auto bg-slate-50 rounded-2xl p-3 border border-slate-200">
              {messages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-3">
                  No messages yet in {selectedGroupId}.
                </p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-black text-[#4B00B5]">{msg.senderName}</span>
                      <span className="text-[10px] text-slate-400">{msg.time}</span>
                    </div>
                    <p className="whitespace-pre-line text-slate-700 font-medium m-0">{msg.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendFacilitatorChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder={`Post announcement to ${selectedGroupId}...`}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#4B00B5]"
              />
              <button
                type="submit"
                disabled={sendingChat || !chatText.trim()}
                className="px-4 py-2.5 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </section>
      </main>
    </motion.div>
  );
};
