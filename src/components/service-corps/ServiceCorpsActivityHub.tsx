import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Briefcase,
  Camera,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  ShieldCheck,
  Upload,
  UserCheck
} from 'lucide-react';
import type { UserProfile } from '../../types';
import type {
  ServiceCorpsAlert,
  ServiceCorpsChatMessage,
  ServiceCorpsChatThread,
  ServiceCorpsOrder,
  UploadedFileRef
} from '../../types/serviceCorps';
import {
  attachOrderPhoto,
  confirmWorkDoneRelease,
  fetchChatThreadById,
  fetchMyServiceCorpsChats,
  fetchMyServiceCorpsOrders,
  fetchServiceCorpsAlerts,
  formatNaira,
  sendServiceCorpsChat,
  submitOrderDisputeOrGuarantee,
  triggerOrderSos,
  uploadServiceCorpsFile,
  verifyWorkerArrivalCode
} from './serviceCorpsApi';

export type ActivityTab = 'CUSTOMER_ORDERS' | 'WORKER_JOBS' | 'CHATS' | 'ALERTS';

interface Props {
  user: UserProfile;
  initialTab?: ActivityTab;
  initialThreadId?: string | null;
  onBack: () => void;
  onOpenWorker: (workerId: string) => void;
  onRefreshWallet?: () => void;
  showToast: (msg: string, tone?: 'info' | 'error') => void;
}

export const ServiceCorpsActivityHub: React.FC<Props> = ({
  user,
  initialTab = 'CUSTOMER_ORDERS',
  initialThreadId,
  onBack,
  onOpenWorker,
  onRefreshWallet,
  showToast
}) => {
  const [tab, setTab] = useState<ActivityTab>(initialTab);
  const [customerOrders, setCustomerOrders] = useState<ServiceCorpsOrder[]>([]);
  const [workerOrders, setWorkerOrders] = useState<ServiceCorpsOrder[]>([]);
  const [threads, setThreads] = useState<ServiceCorpsChatThread[]>([]);
  const [alerts, setAlerts] = useState<ServiceCorpsAlert[]>([]);
  const [loading, setLoading] = useState(true);

  // Order Action States
  const [codeInputs, setCodeInputs] = useState<Record<string, string>>({});
  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  // Selected Chat Thread
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(initialThreadId || null);
  const [selectedThread, setSelectedThread] = useState<ServiceCorpsChatThread | null>(null);
  const [threadMessages, setThreadMessages] = useState<ServiceCorpsChatMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const loadAllActivity = async () => {
    setLoading(true);
    try {
      const [ordersRes, chatsRes, alertsRes] = await Promise.all([
        fetchMyServiceCorpsOrders(),
        fetchMyServiceCorpsChats(),
        fetchServiceCorpsAlerts()
      ]);
      setCustomerOrders(ordersRes.customerOrders || []);
      setWorkerOrders(ordersRes.workerOrders || []);
      setThreads(chatsRes.threads || []);
      setAlerts(alertsRes.alerts || []);
    } catch (err: any) {
      showToast(err?.message || 'Could not load activity hub.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllActivity();
  }, [user?.uid]);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialThreadId) {
      setTab('CHATS');
      openThread(initialThreadId);
    }
  }, [initialThreadId]);

  const openThread = async (tId: string) => {
    setSelectedThreadId(tId);
    try {
      const res = await fetchChatThreadById(tId);
      setSelectedThread(res.thread);
      setThreadMessages(res.messages || []);
    } catch (err: any) {
      showToast(err?.message || 'Could not load conversation.', 'error');
    }
  };

  const handleReplySend = async () => {
    const clean = replyText.trim();
    if (!clean || !selectedThreadId) return;
    setSendingReply(true);
    try {
      const res = await sendServiceCorpsChat({
        threadId: selectedThreadId,
        workerId: selectedThread?.workerId,
        customerId: selectedThread?.customerId,
        text: clean,
        messageType: selectedThread?.kind === 'JOB_INTERVIEW' ? 'interview' : 'text'
      });
      setThreadMessages((prev) => [...prev, res.message]);
      setReplyText('');
    } catch (err: any) {
      showToast(err?.message || 'Failed to send reply.', 'error');
    } finally {
      setSendingReply(false);
    }
  };

  const handleReplyPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedThreadId) return;
    setSendingReply(true);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'chat_media');
      const res = await sendServiceCorpsChat({
        threadId: selectedThreadId,
        workerId: selectedThread?.workerId,
        customerId: selectedThread?.customerId,
        text: `Photo: ${uploaded.fileName}`,
        messageType: 'photo',
        mediaUrl: uploaded.url
      });
      setThreadMessages((prev) => [...prev, res.message]);
    } catch (err: any) {
      showToast(err?.message || 'Could not upload photo.', 'error');
    } finally {
      setSendingReply(false);
      e.target.value = '';
    }
  };

  const handleVerifyArrival = async (orderId: string) => {
    const code = (codeInputs[orderId] || '').trim();
    if (!code) {
      showToast('Enter the 6-digit Secret Code from the worker.', 'error');
      return;
    }
    setBusyOrderId(orderId);
    try {
      const res = await verifyWorkerArrivalCode(orderId, code);
      setCustomerOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast(res.message);
    } catch (err: any) {
      showToast(err?.message || 'Wrong Secret Code — work cannot start!', 'error');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleOrderPhoto = async (
    orderId: string,
    stage: 'before' | 'after',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyOrderId(orderId);
    try {
      const uploaded: UploadedFileRef = await uploadServiceCorpsFile(
        file,
        stage === 'before' ? 'before_photo' : 'after_photo'
      );
      const res = await attachOrderPhoto(orderId, stage, uploaded);
      setCustomerOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      setWorkerOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast(`${stage === 'before' ? 'Before' : 'After'} Photo saved to EFADO backend!`);
    } catch (err: any) {
      showToast(err?.message || 'Photo upload failed.', 'error');
    } finally {
      setBusyOrderId(null);
      e.target.value = '';
    }
  };

  const handleWorkDone = async (order: ServiceCorpsOrder) => {
    const pin = (pinInputs[order.id] || '').trim();
    if (!/^\d{4}$/.test(pin)) {
      showToast('Enter your 4-digit EFADO PIN.', 'error');
      return;
    }
    const nextMs = order.milestones.find((m) => m.funded && !m.released);
    setBusyOrderId(order.id);
    try {
      const res = await confirmWorkDoneRelease(order.id, pin, nextMs?.key);
      setCustomerOrders((prev) => prev.map((o) => (o.id === order.id ? res.order : o)));
      onRefreshWallet?.();
      showToast(res.message);
    } catch (err: any) {
      showToast(err?.message || 'Could not release payment.', 'error');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSos = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      const res = await triggerOrderSos(orderId, 'SOS pressed from Activity Hub');
      setCustomerOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      setWorkerOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast(res.message);
    } catch (err: any) {
      showToast(err?.message || 'Could not trigger SOS.', 'error');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleGuaranteeClaim = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      const res = await submitOrderDisputeOrGuarantee(orderId, '7-Day Workmanship Guarantee / Dispute requested');
      setCustomerOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast('Dispute / 7-Day Guarantee logged & Escrow frozen.');
    } catch (err: any) {
      showToast(err?.message || 'Could not log dispute.', 'error');
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-4 pb-12 space-y-5 text-black">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-pink-200 text-xs font-black hover:border-[#2563EB]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to EFADO Service Corps</span>
        </button>

        <div className="flex flex-wrap gap-2">
          {([
            { id: 'CUSTOMER_ORDERS', label: `My Hires (${customerOrders.length})` },
            { id: 'WORKER_JOBS', label: `My Worker Jobs (${workerOrders.length})` },
            { id: 'CHATS', label: `Chats (${threads.length})` },
            { id: 'ALERTS', label: `Alerts (${alerts.length})` }
          ] as Array<{ id: ActivityTab; label: string }>).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-colors ${
                tab === t.id ? 'bg-[#2563EB] text-white shadow-sm' : 'bg-white border border-pink-200 text-black'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && customerOrders.length === 0 && workerOrders.length === 0 && threads.length === 0 ? (
        <div className="bg-white rounded-3xl border border-pink-200 p-8 text-center text-xs font-bold text-black/60">
          Loading Service Corps orders, chats &amp; alerts...
        </div>
      ) : null}

      {/* TAB 1: CUSTOMER ORDERS */}
      {tab === 'CUSTOMER_ORDERS' && (
        <div className="space-y-4">
          {customerOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-pink-200 p-8 text-center space-y-2">
              <Briefcase className="w-8 h-8 text-[#7C3AED] mx-auto" />
              <p className="text-sm font-black">No Hired Services Yet</p>
              <p className="text-xs text-black/65">Search for an Artisan or Freelancer, negotiate price, and pay via EFADO Escrow.</p>
            </div>
          ) : (
            customerOrders.map((order) => {
              const nextRelease = order.milestones.find((m) => m.funded && !m.released);
              return (
                <div key={order.id} className="bg-white rounded-3xl border border-pink-200 p-5 space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={order.workerFacePhoto || '/efado_logo_192.jpg'}
                        alt={order.workerName}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-[#2563EB]"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black">{order.workerName}</span>
                          <span className="px-2 py-0.5 rounded-lg bg-purple-100 text-[10px] font-black text-[#7C3AED]">
                            {order.status}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-[10px] font-black text-black">
                            Escrow: {order.escrowStatus}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-[#2563EB]">
                          {order.workerSkill} · Order {order.id}
                        </div>
                        <div className="text-[11px] text-black/70">
                          Agreed Price: <strong className="text-black">{formatNaira(order.agreedPriceNgn)}</strong> · Funded:{' '}
                          <strong className="text-[#16A34A]">{formatNaira(order.totalFundedNgn)}</strong>
                          {order.workerPhone && (
                            <span className="ml-2 text-[#16A34A] font-black inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {order.workerPhone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenWorker(order.workerId)}
                      className="px-4 py-2 rounded-xl bg-purple-50 border border-pink-200 text-xs font-black text-[#2563EB] shrink-0"
                    >
                      Open Full Escrow Console
                    </button>
                  </div>

                  {/* Arrival Code Verification if paid but not started */}
                  {order.paid && !order.workStarted && (
                    <div className="p-3.5 rounded-2xl bg-blue-50 border border-[#2563EB] flex flex-col sm:flex-row items-center gap-2.5">
                      <div className="text-xs font-black text-black flex-1">
                        Arrival Check: Ask {order.workerName} for their 6-digit Secret Arrival Code before work starts
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={codeInputs[order.id] || ''}
                        onChange={(e) => setCodeInputs((p) => ({ ...p, [order.id]: e.target.value }))}
                        placeholder="6-digit Code"
                        className="px-3 py-2 rounded-xl border border-pink-300 bg-white text-xs font-black tracking-widest w-32 text-center"
                      />
                      <button
                        type="button"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleVerifyArrival(order.id)}
                        className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black"
                      >
                        Verify &amp; Start
                      </button>
                    </div>
                  )}

                  {/* Before + After Photos + Work Done Release */}
                  {order.paid && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                      <label className="p-2.5 rounded-xl bg-purple-50 border border-pink-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer">
                        <Camera className="w-4 h-4 text-[#7C3AED]" />
                        <span>Before Photo ({order.beforePhotos?.length || 0})</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleOrderPhoto(order.id, 'before', e)} />
                      </label>

                      <label className="p-2.5 rounded-xl bg-pink-50 border border-pink-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4 text-[#EC4899]" />
                        <span>After Photo ({order.afterPhotos?.length || 0}) *</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleOrderPhoto(order.id, 'after', e)} />
                      </label>

                      {nextRelease && order.workStarted ? (
                        <div className="flex gap-1.5">
                          <input
                            type="password"
                            maxLength={4}
                            value={pinInputs[order.id] || ''}
                            onChange={(e) => setPinInputs((p) => ({ ...p, [order.id]: e.target.value }))}
                            placeholder="PIN"
                            className="w-20 px-2.5 py-2 rounded-xl border border-amber-300 text-xs font-black text-center"
                          />
                          <button
                            type="button"
                            disabled={busyOrderId === order.id}
                            onClick={() => handleWorkDone(order)}
                            className="flex-1 py-2 px-3 rounded-xl bg-[#16A34A] text-white text-xs font-black"
                          >
                            Work Done (Release)
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs font-bold text-black/65 text-center">
                          {order.status === 'COMPLETED' ? '✓ Work Completed & Escrow Released' : 'Awaiting arrival verification'}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SOS & 7-Day Guarantee */}
                  {order.paid && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSos(order.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#DC2626] text-white text-[11px] font-black inline-flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" /> SOS Alert
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGuaranteeClaim(order.id)}
                        className="px-3 py-1.5 rounded-xl bg-amber-100 text-black text-[11px] font-black inline-flex items-center gap-1"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" /> 7-Day Guarantee / Dispute
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: WORKER INCOMING JOBS (INCLUDES SECRET ARRIVAL CODE) */}
      {tab === 'WORKER_JOBS' && (
        <div className="space-y-4">
          {workerOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-pink-200 p-8 text-center space-y-2">
              <UserCheck className="w-8 h-8 text-[#2563EB] mx-auto" />
              <p className="text-sm font-black">No Hires Assigned to Your Worker Profile Yet</p>
              <p className="text-xs text-black/65">Once a customer locks a price and pays into EFADO Escrow, your job + 6-digit Secret Arrival Code appear here.</p>
            </div>
          ) : (
            workerOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-3xl border-2 border-[#7C3AED] p-5 space-y-3 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-black">Client: {order.customerName}</span>
                      <span className="px-2 py-0.5 rounded-lg bg-purple-100 text-[10px] font-black text-[#7C3AED]">
                        {order.status}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#2563EB]">{order.workerSkill} · Order {order.id}</div>
                    <div className="text-xs text-black/75 mt-1">
                      Service Address: <strong>{order.serviceAddress || 'Confirmed in chat'}</strong>
                      {order.customerPhone && ` · Phone: ${order.customerPhone}`}
                    </div>
                  </div>

                  {/* SECRET ARRIVAL CODE FOR WORKER TO TELL CUSTOMER ON ARRIVAL */}
                  {order.paid && order.arrivalCode && (
                    <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-amber-300 text-black text-center shrink-0 shadow">
                      <div className="text-[10px] font-black uppercase tracking-wider">Secret Arrival Code</div>
                      <div className="text-xl font-black tracking-widest tabular-nums">{order.arrivalCode}</div>
                      <div className="text-[10px] font-bold">Give customer on arrival</div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-pink-100 text-xs">
                  <span>
                    Escrow: <strong>{order.escrowStatus}</strong> · Agreed: <strong>{formatNaira(order.agreedPriceNgn)}</strong> · Released:{' '}
                    <strong className="text-[#16A34A]">{formatNaira(order.totalReleasedNgn)}</strong>
                  </span>
                  <div className="flex gap-2">
                    <label className="px-3 py-1.5 rounded-xl bg-purple-50 border border-pink-200 font-black cursor-pointer">
                      Upload Before Photo ({order.beforePhotos?.length || 0})
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleOrderPhoto(order.id, 'before', e)} />
                    </label>
                    <label className="px-3 py-1.5 rounded-xl bg-[#2563EB] text-white font-black cursor-pointer">
                      Upload After Photo ({order.afterPhotos?.length || 0})
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleOrderPhoto(order.id, 'after', e)} />
                    </label>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: CHATS (SERVICE NEGOTIATION + JOB INTERVIEWS) */}
      {tab === 'CHATS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-pink-200 p-3 space-y-2 max-h-[540px] overflow-y-auto">
            <div className="px-2 py-1 text-xs font-black text-[#7C3AED]">Conversations ({threads.length})</div>
            {threads.length === 0 ? (
              <p className="text-xs text-black/60 p-4 text-center">No chats yet.</p>
            ) : (
              threads.map((t) => (
                <button
                  key={t.threadId}
                  type="button"
                  onClick={() => openThread(t.threadId)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                    selectedThreadId === t.threadId
                      ? 'border-[#2563EB] bg-gradient-to-r from-purple-50 to-pink-50'
                      : 'border-pink-100 bg-white hover:border-pink-300'
                  }`}
                >
                  <img
                    src={t.workerPhoto || '/efado_logo_192.jpg'}
                    alt={t.workerName || t.customerName}
                    className="w-11 h-11 rounded-xl object-cover border border-pink-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-black truncate">
                        {t.kind === 'JOB_INTERVIEW' ? `${t.jobTitle} (${t.customerName})` : t.workerName || t.customerName}
                      </span>
                      {t.priceLocked && <Lock className="w-3 h-3 text-[#F59E0B] shrink-0" />}
                    </div>
                    <div className="text-[11px] text-black/70 truncate">{t.lastMessage || 'Open chat'}</div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-pink-200 overflow-hidden flex flex-col min-h-[420px]">
            {!selectedThread ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-black/60">
                <MessageSquare className="w-8 h-8 text-[#2563EB] mb-2" />
                Select a chat thread on the left to read history &amp; reply live.
              </div>
            ) : (
              <>
                <div className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white px-4 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black">
                      {selectedThread.kind === 'JOB_INTERVIEW'
                        ? `Interview · ${selectedThread.jobTitle}`
                        : `${selectedThread.workerName} ↔ ${selectedThread.customerName}`}
                    </div>
                    <div className="text-[11px] text-blue-100">
                      {selectedThread.priceLocked
                        ? `Locked Price: ${formatNaira(Number(selectedThread.agreedPriceNgn || 0))}`
                        : selectedThread.kind === 'JOB_INTERVIEW'
                          ? 'Office Job Interview Thread'
                          : 'Negotiation Thread'}
                    </div>
                  </div>
                  {selectedThread.workerId && selectedThread.kind === 'SERVICE_HIRE' && (
                    <button
                      type="button"
                      onClick={() => onOpenWorker(selectedThread.workerId!)}
                      className="px-3 py-1.5 rounded-xl bg-[#F59E0B] text-black text-[11px] font-black"
                    >
                      Open Hire Console
                    </button>
                  )}
                </div>

                <div className="flex-1 max-h-80 overflow-y-auto p-4 space-y-2.5 bg-[#FAF5FF]">
                  {threadMessages.map((m) => {
                    const mine = m.senderId === user?.uid;
                    return (
                      <div
                        key={m.id}
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs ${
                          mine ? 'bg-[#2563EB] text-white ml-auto' : 'bg-white border border-pink-200 text-black'
                        }`}
                      >
                        <div className="text-[10px] opacity-75 font-bold mb-0.5">{m.senderName}</div>
                        {m.mediaUrl && (
                          <img src={m.mediaUrl} alt="Media" className="w-40 h-28 object-cover rounded-xl mb-1" />
                        )}
                        <div>{m.text}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-white border-t border-pink-100 flex items-center gap-2">
                  <label className="p-2 rounded-xl bg-purple-50 text-[#7C3AED] cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleReplyPhoto} />
                  </label>
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleReplySend();
                    }}
                    placeholder="Write reply..."
                    className="flex-1 px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    disabled={sendingReply}
                    onClick={handleReplySend}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ALERTS */}
      {tab === 'ALERTS' && (
        <div className="space-y-2.5">
          {alerts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-pink-200 p-8 text-center text-xs font-bold text-black/60">
              No Service Corps alerts yet.
            </div>
          ) : (
            alerts.map((al) => (
              <div
                key={al.id}
                className="bg-white rounded-2xl border border-pink-200 p-4 flex items-start justify-between gap-3 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-black">{al.title}</div>
                    <p className="text-xs text-black/80 mt-0.5">{al.message}</p>
                    <div className="text-[10px] text-black/50 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(al.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                {al.workerId && (
                  <button
                    type="button"
                    onClick={() => onOpenWorker(al.workerId!)}
                    className="px-3 py-1.5 rounded-xl bg-purple-50 border border-pink-200 text-[11px] font-black text-[#2563EB] shrink-0"
                  >
                    View
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
