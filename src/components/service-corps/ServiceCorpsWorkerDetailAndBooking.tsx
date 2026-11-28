import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Star,
  Upload,
  Wallet
} from 'lucide-react';
import type { UserProfile } from '../../types';
import type {
  PaymentPlanMode,
  ServiceCorpsChatMessage,
  ServiceCorpsChatThread,
  ServiceCorpsOrder,
  ServiceCorpsReview,
  ServiceCorpsWorker,
  UploadedFileRef
} from '../../types/serviceCorps';
import {
  attachOrderPhoto,
  authorizeServiceCorpsPayment,
  checkServiceCorpsPinStatus,
  confirmServiceCorpsPinReset,
  confirmWorkDoneRelease,
  createServiceCorpsOrder,
  fetchMyServiceCorpsOrders,
  fetchWorkerChatThread,
  fetchWorkerDetail,
  formatNaira,
  negotiateServicePrice,
  payServiceCorpsEscrow,
  requestServiceCorpsPinResetOtp,
  sendServiceCorpsChat,
  submitOrderDisputeOrGuarantee,
  submitWorkerReview,
  triggerOrderSos,
  uploadServiceCorpsFile,
  verifyWorkerArrivalCode
} from './serviceCorpsApi';

interface Props {
  workerId: string;
  initialWorker?: ServiceCorpsWorker | null;
  initialThreadId?: string | null;
  user: UserProfile;
  walletBalanceNgn: number;
  onBack: () => void;
  onRefreshWallet?: () => void;
  onOrderUpdated?: (order: ServiceCorpsOrder) => void;
  showToast: (msg: string, tone?: 'info' | 'error') => void;
}

export const ServiceCorpsWorkerDetailAndBooking: React.FC<Props> = ({
  workerId,
  initialWorker,
  user,
  walletBalanceNgn,
  onBack,
  onRefreshWallet,
  onOrderUpdated,
  showToast
}) => {
  const [worker, setWorker] = useState<ServiceCorpsWorker | null>(initialWorker || null);
  const [reviews, setReviews] = useState<ServiceCorpsReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Chat + Negotiation
  const [threadId, setThreadId] = useState<string>('');
  const [thread, setThread] = useState<ServiceCorpsChatThread | null>(null);
  const [messages, setMessages] = useState<ServiceCorpsChatMessage[]>([]);
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const [offerInput, setOfferInput] = useState<string>(initialWorker?.rateNgn ? String(initialWorker.rateNgn) : '');
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlanMode>('FULL_ESCROW');
  const [negotiating, setNegotiating] = useState(false);
  const [selfTestActingAs, setSelfTestActingAs] = useState<'customer' | 'worker'>('customer');

  // Active Order + Payment
  const [activeOrder, setActiveOrder] = useState<ServiceCorpsOrder | null>(null);
  const [showPayPanel, setShowPayPanel] = useState(false);
  const [serviceAddress, setServiceAddress] = useState('');
  const [serviceNotes, setServiceNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'bank'>('wallet');
  const [milestoneChoice, setMilestoneChoice] = useState<'M1' | 'M2' | 'M3' | 'FULL'>('FULL');
  const [pinInput, setPinInput] = useState('');
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [paying, setPaying] = useState(false);

  // Execution: Face + Code, Photos, Work Done, SOS, Dispute, Review
  const [showFaceCodePopup, setShowFaceCodePopup] = useState(false);
  const [arrivalCodeInput, setArrivalCodeInput] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [uploadingStage, setUploadingStage] = useState<'before' | 'after' | null>(null);
  const [releasePin, setReleasePin] = useState('');
  const [releasingWorkDone, setReleasingWorkDone] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosNote, setSosNote] = useState('');
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const isOwnProfile = user?.uid === workerId;

  const loadAll = async () => {
    setLoading(true);
    try {
      const detail = await fetchWorkerDetail(workerId);
      setWorker(detail.worker);
      setReviews(detail.reviews || []);
      if (!offerInput && detail.worker?.rateNgn) {
        setOfferInput(String(detail.worker.rateNgn));
      }
      if (detail.worker?.location) {
        setServiceAddress((prev) => prev || `${detail.worker.location.city}, ${detail.worker.location.state}`);
      }

      if (user?.uid) {
        const [chatRes, ordersRes, pinRes] = await Promise.all([
          fetchWorkerChatThread(workerId).catch(() => null),
          fetchMyServiceCorpsOrders().catch(() => null),
          checkServiceCorpsPinStatus().catch(() => ({ hasPin: true }))
        ]);
        if (chatRes) {
          setThreadId(chatRes.threadId);
          setThread(chatRes.thread);
          setMessages(chatRes.messages || []);
          if (chatRes.thread?.paymentPlan) setPaymentPlan(chatRes.thread.paymentPlan);
          if (chatRes.thread?.agreedPriceNgn) setOfferInput(String(chatRes.thread.agreedPriceNgn));
        }
        if (ordersRes) {
          const matched = (ordersRes.customerOrders || []).find((o) => o.workerId === workerId || o.workerUserId === workerId);
          if (matched) {
            setActiveOrder(matched);
            if (matched.serviceAddress) setServiceAddress(matched.serviceAddress);
          }
        }
        setHasPin(pinRes.hasPin);
      }
    } catch (err: any) {
      showToast(err?.message || 'Could not load worker profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [workerId, user?.uid]);

  const handleCopyShareLink = async () => {
    if (!worker) return;
    const url = `${window.location.origin}/?hub=services&scWorker=${encodeURIComponent(worker.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${worker.name} — EFADO Service Corps`,
          text: `Hire ${worker.name} (${worker.primarySkill}) on EFADO Service Corps`,
          url
        });
      } else {
        await navigator.clipboard.writeText(url);
      }
      showToast('Shareable worker profile link copied!');
    } catch {
      await navigator.clipboard?.writeText(url).catch(() => {});
      showToast(`Profile Link: ${url}`);
    }
  };

  const handleSendChatMessage = async () => {
    const clean = chatText.trim();
    if (!clean) return;
    setSendingChat(true);
    try {
      const res = await sendServiceCorpsChat({
        threadId: threadId || undefined,
        workerId,
        text: clean,
        messageType: 'text'
      });
      setMessages((prev) => [...prev, res.message]);
      setChatText('');
    } catch (err: any) {
      showToast(err?.message || 'Failed to send message.', 'error');
    } finally {
      setSendingChat(false);
    }
  };

  const handleAttachChatPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSendingChat(true);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'chat_media');
      const res = await sendServiceCorpsChat({
        threadId: threadId || undefined,
        workerId,
        text: `Photo: ${uploaded.fileName}`,
        messageType: 'photo',
        mediaUrl: uploaded.url
      });
      setMessages((prev) => [...prev, res.message]);
    } catch (err: any) {
      showToast(err?.message || 'Failed to send photo.', 'error');
    } finally {
      setSendingChat(false);
      e.target.value = '';
    }
  };

  const handleNegotiate = async (action: 'offer' | 'counter' | 'accept' | 'reject') => {
    const num = Number(offerInput || 0);
    if ((action === 'offer' || action === 'counter') && (!Number.isFinite(num) || num <= 0)) {
      showToast('Enter a valid amount in NGN.', 'error');
      return;
    }
    setNegotiating(true);
    try {
      const res = await negotiateServicePrice({
        workerId,
        threadId: threadId || undefined,
        action,
        amountNgn: num || thread?.lastOfferNgn || worker?.rateNgn,
        paymentPlan,
        serviceAddress: serviceAddress.trim() || `${worker?.location?.city || ''}, ${worker?.location?.state || ''}`,
        serviceNotes: serviceNotes.trim(),
        actingAs: isOwnProfile ? selfTestActingAs : undefined
      });
      setThread(res.thread);
      setMessages((prev) => [...prev, res.message]);
      if (res.order) {
        setActiveOrder(res.order);
        onOrderUpdated?.(res.order);
      }
      if (action === 'accept') {
        showToast(`Price LOCKED at ${formatNaira(res.thread.agreedPriceNgn || num)}! Ready for Escrow payment.`);
      } else {
        showToast('Price proposal sent & saved!');
      }
    } catch (err: any) {
      showToast(err?.message || 'Negotiation update failed.', 'error');
    } finally {
      setNegotiating(false);
    }
  };

  const handleOpenEscrowPay = async () => {
    if (!worker) return;
    try {
      if (!activeOrder) {
        const res = await createServiceCorpsOrder({
          workerId: worker.id,
          threadId: threadId || undefined,
          serviceAddress: serviceAddress.trim() || `${worker.location.city}, ${worker.location.state}`,
          serviceNotes: serviceNotes.trim(),
          paymentPlan
        });
        setActiveOrder(res.order);
        onOrderUpdated?.(res.order);
      }
      setMilestoneChoice(paymentPlan === 'MILESTONE_30_40_30' ? 'M1' : 'FULL');
      setShowPayPanel(true);
    } catch (err: any) {
      showToast(err?.message || 'Agree price or start booking first.', 'error');
    }
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    if (!/^\d{4}$/.test(pinInput.trim())) {
      showToast('Enter your 4-digit EFADO PIN.', 'error');
      return;
    }
    setPaying(true);
    try {
      const authRes = await authorizeServiceCorpsPayment(activeOrder.id, pinInput.trim());
      const payRes = await payServiceCorpsEscrow({
        orderId: activeOrder.id,
        paymentMethod,
        authToken: authRes.authToken,
        milestoneKey: milestoneChoice
      });

      if (payRes.paid && payRes.order) {
        setActiveOrder(payRes.order);
        onOrderUpdated?.(payRes.order);
        onRefreshWallet?.();
        setShowPayPanel(false);
        setPinInput('');
        setShowFaceCodePopup(true);
        await loadAll(); // refreshes worker so phone reveals!
        showToast('Escrow Paid! Worker Phone unlocked. Ask worker for Secret Arrival Code on arrival.');
      } else if (payRes.redirectUrl) {
        window.location.href = payRes.redirectUrl;
      }
    } catch (err: any) {
      if (err?.code === 'PIN_NOT_SET') setHasPin(false);
      showToast(err?.message || 'Payment failed.', 'error');
    } finally {
      setPaying(false);
    }
  };

  const handleSetNewPin = async () => {
    try {
      await confirmServiceCorpsPinReset(otpInput.trim(), newPinInput.trim());
      setHasPin(true);
      setPinInput(newPinInput.trim());
      setOtpSent(false);
      showToast('4-digit PIN set! Enter it to pay Escrow.');
    } catch (err: any) {
      showToast(err?.message || 'Invalid OTP or PIN.', 'error');
    }
  };

  const handleVerifyArrival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    setVerifyingCode(true);
    try {
      const res = await verifyWorkerArrivalCode(activeOrder.id, arrivalCodeInput.trim());
      setActiveOrder(res.order);
      onOrderUpdated?.(res.order);
      setShowFaceCodePopup(false);
      setArrivalCodeInput('');
      showToast('Face & Secret Code verified! Work has officially started.');
    } catch (err: any) {
      showToast(err?.message || 'Wrong Secret Code — work cannot start!', 'error');
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleUploadJobPhoto = async (stage: 'before' | 'after', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeOrder) return;
    setUploadingStage(stage);
    try {
      const uploaded: UploadedFileRef = await uploadServiceCorpsFile(
        file,
        stage === 'before' ? 'before_photo' : 'after_photo'
      );
      const res = await attachOrderPhoto(activeOrder.id, stage, uploaded);
      setActiveOrder(res.order);
      onOrderUpdated?.(res.order);
      showToast(`${stage === 'before' ? 'Before' : 'After'} Photo saved to EFADO backend!`);
    } catch (err: any) {
      showToast(err?.message || 'Could not upload photo.', 'error');
    } finally {
      setUploadingStage(null);
      e.target.value = '';
    }
  };

  const handleWorkDoneRelease = async (milestoneKey?: 'M1' | 'M2' | 'M3' | 'ALL') => {
    if (!activeOrder) return;
    if (!/^\d{4}$/.test(releasePin.trim())) {
      showToast('Enter your 4-digit EFADO PIN to release Escrow.', 'error');
      return;
    }
    setReleasingWorkDone(true);
    try {
      const res = await confirmWorkDoneRelease(activeOrder.id, releasePin.trim(), milestoneKey);
      setActiveOrder(res.order);
      onOrderUpdated?.(res.order);
      onRefreshWallet?.();
      setReleasePin('');
      showToast(res.message);
      await loadAll();
    } catch (err: any) {
      showToast(err?.message || 'Could not release Escrow payment.', 'error');
    } finally {
      setReleasingWorkDone(false);
    }
  };

  const handleSosSubmit = async () => {
    if (!activeOrder) return;
    try {
      const res = await triggerOrderSos(activeOrder.id, sosNote.trim() || 'Emergency SOS pressed by customer');
      setActiveOrder(res.order);
      setSosOpen(false);
      setSosNote('');
      showToast(res.message);
    } catch (err: any) {
      showToast(err?.message || 'Could not send SOS.', 'error');
    }
  };

  const handleDisputeSubmit = async () => {
    if (!activeOrder) return;
    try {
      const res = await submitOrderDisputeOrGuarantee(activeOrder.id, disputeReason.trim());
      setActiveOrder(res.order);
      setDisputeOpen(false);
      setDisputeReason('');
      showToast('7-Day Guarantee / Dispute claim logged.');
    } catch (err: any) {
      showToast(err?.message || 'Could not submit dispute.', 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    setSubmittingReview(true);
    try {
      await submitWorkerReview({
        workerId: worker.id,
        orderId: activeOrder?.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
        tags: ['Verified Work', 'EFADO Shield']
      });
      setReviewComment('');
      showToast('Review & Rating saved to worker profile!');
      await loadAll();
    } catch (err: any) {
      showToast(err?.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading && !worker) {
    return (
      <div className="max-w-5xl mx-auto p-6 bg-white rounded-3xl border border-pink-200 text-center">
        <p className="text-sm font-bold text-black/70">Loading worker profile from EFADO Service Corps...</p>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="max-w-3xl mx-auto p-8 bg-white rounded-3xl border border-pink-200 text-center space-y-3">
        <p className="text-base font-black text-black">Worker profile not found.</p>
        <button type="button" onClick={onBack} className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black">
          Back to Directory
        </button>
      </div>
    );
  }

  const priceLocked = Boolean(thread?.priceLocked || activeOrder?.priceLocked);
  const agreedPrice = Number(activeOrder?.agreedPriceNgn || thread?.agreedPriceNgn || worker.rateNgn);
  const nextUnfundedMilestone = activeOrder?.milestones?.find((m) => !m.funded);
  const nextReleasableMilestone = activeOrder?.milestones?.find((m) => m.funded && !m.released);

  return (
    <div className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-4 pb-12 space-y-5 text-black">
      {/* Back + Share Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-pink-200 text-black text-xs font-black hover:border-[#2563EB]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Workers</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Profile Link</span>
          </button>
        </div>
      </div>

      {/* LinkedIn-Style Header Banner */}
      <div className="bg-white rounded-3xl border border-pink-200 overflow-hidden shadow-sm">
        <div className="h-28 sm:h-36 bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#EC4899] relative">
          <div className="absolute right-4 bottom-3 flex flex-wrap gap-2">
            {worker.verified && (
              <span className="px-3 py-1 rounded-xl bg-[#F59E0B] text-black text-xs font-black inline-flex items-center gap-1 shadow">
                <BadgeCheck className="w-4 h-4" />
                <span>EFADO Verified Worker</span>
              </span>
            )}
            <span className="px-3 py-1 rounded-xl bg-white text-black text-xs font-black inline-flex items-center gap-1 shadow">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span>7 Days Guarantee</span>
            </span>
          </div>
        </div>

        <div className="px-5 sm:px-7 pb-6 -mt-12 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <img
                src={worker.photoUrl || '/efado_logo_192.jpg'}
                alt={worker.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-white shadow-lg bg-purple-100"
              />
              <div className="pt-12 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-2xl font-black text-black">{worker.name}</h2>
                  <span className="text-xs font-bold text-[#7C3AED]">{worker.efadoId}</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-black/80">{worker.headline}</p>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-black/70 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                    {worker.location.city}, {worker.location.state} ({worker.location.country})
                  </span>
                  <span>·</span>
                  <span>{worker.yearsExperience}+ yrs experience</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-black text-black">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {Number(worker.rating || 5).toFixed(1)} ({worker.reviewsCount || 0} reviews)
                  </span>
                  <span>·</span>
                  <span>{worker.jobsCompleted || 0} jobs done</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-pink-200 rounded-2xl px-4 py-3 text-left sm:text-right shrink-0">
              <div className="text-[11px] font-bold text-black/65">
                Listed Rate ({worker.pricingUnit.replace('_', ' ')})
              </div>
              <div className="text-xl font-black text-[#1D4ED8] tabular-nums">{formatNaira(worker.rateNgn)}</div>
              <div className="text-[11px] font-bold mt-0.5 flex items-center sm:justify-end gap-1">
                {worker.phone ? (
                  <span className="text-[#16A34A] inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {worker.phone}
                  </span>
                ) : (
                  <span className="text-black/60 inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Phone revealed after Escrow payment
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Clickable Skills */}
          <div className="flex flex-wrap gap-1.5 mt-4">
            {worker.skills.map((sk) => (
              <span
                key={sk}
                className="px-3 py-1 rounded-xl bg-purple-100/80 border border-pink-200 text-xs font-extrabold text-black"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column LinkedIn Workspace: Left Profile + Portfolio, Right Chat/Negotiation/Escrow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 cols): About, Capabilities, Past Work, CV, Certificates, Portfolio, Reviews */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-pink-200 p-5 space-y-4 shadow-sm">
            <div>
              <h3 className="text-sm font-black text-black mb-1.5">About {worker.name}</h3>
              <p className="text-xs sm:text-sm text-black/80 leading-relaxed whitespace-pre-line">{worker.about}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-pink-100">
              <div>
                <h4 className="text-xs font-black text-[#2563EB] mb-2">What I Can Do</h4>
                {worker.whatYouCanDo?.length > 0 ? (
                  <ul className="space-y-1.5 text-xs font-semibold text-black/85">
                    {worker.whatYouCanDo.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-black/55">Listed under {worker.skills.join(', ')}</p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-black text-[#7C3AED] mb-2">What I Have Done Before</h4>
                {worker.whatYouHaveDoneBefore?.length > 0 ? (
                  <ul className="space-y-1.5 text-xs font-semibold text-black/85">
                    {worker.whatYouHaveDoneBefore.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-black/55">Verified on EFADO Service Corps</p>
                )}
              </div>
            </div>
          </div>

          {/* CV + Certificates */}
          <div className="bg-white rounded-2xl border border-pink-200 p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-black text-black flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2563EB]" />
              <span>CV &amp; Certificates (Stored on EFADO Backend)</span>
            </h3>
            <div className="flex flex-wrap gap-3">
              {worker.cvFile ? (
                <a
                  href={worker.cvFile.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border border-pink-200 text-xs font-black text-[#2563EB] hover:border-[#2563EB]"
                >
                  <Download className="w-4 h-4" />
                  <span>View / Download CV ({worker.cvFile.fileName})</span>
                </a>
              ) : (
                <span className="text-xs text-black/55">No CV file uploaded yet.</span>
              )}

              {(worker.certificates || []).map((cert, i) => (
                <a
                  key={cert.fileId || i}
                  href={cert.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-black hover:border-[#F59E0B]"
                >
                  <Award className="w-4 h-4 text-[#D97706]" />
                  <span>{cert.fileName}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Portfolio Gallery */}
          <div className="bg-white rounded-2xl border border-pink-200 p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-black text-black flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#EC4899]" />
              <span>Portfolio Proof ({worker.portfolio?.length || 0})</span>
            </h3>
            {worker.portfolio?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {worker.portfolio.map((pf) => (
                  <div key={pf.id} className="rounded-2xl border border-pink-200 overflow-hidden bg-purple-50/40">
                    <a href={pf.imageUrl} target="_blank" rel="noreferrer">
                      <img src={pf.imageUrl} alt={pf.title} className="w-full h-44 object-cover" />
                    </a>
                    <div className="p-3">
                      <div className="text-xs font-black text-black">{pf.title}</div>
                      <div className="text-[11px] text-black/70">{pf.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-black/60">No portfolio photos uploaded yet.</p>
            )}
          </div>

          {/* Reviews & Ratings */}
          <div className="bg-white rounded-2xl border border-pink-200 p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-black">
                Verified Customer Reviews ({reviews.length})
              </h3>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="text-xs font-bold text-[#2563EB] inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Profile Link
              </button>
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-black/60">No reviews yet. Be the first customer to hire and review!</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50/60 to-pink-50/60 border border-pink-100">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-black text-black">{rev.customerName}</div>
                      <div className="flex items-center gap-0.5 text-[#F59E0B]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#F59E0B]" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-black/80 mt-1">{rev.comment}</p>
                    <div className="text-[10px] text-black/50 mt-1">
                      {new Date(rev.createdAt).toLocaleDateString()} · {(rev.tags || []).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Leave Review Form (after completed job OR verified hire) */}
            {activeOrder && (activeOrder.status === 'COMPLETED' || activeOrder.escrowStatus === 'RELEASED') && (
              <form onSubmit={handleReviewSubmit} className="p-4 rounded-2xl bg-purple-50 border border-pink-200 space-y-3">
                <div className="text-xs font-black text-black">Rate &amp; Review {worker.name}</div>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className="p-1"
                    >
                      <Star className={`w-5 h-5 ${num <= reviewRating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-black/25'}`} />
                    </button>
                  ))}
                  <span className="text-xs font-bold ml-1">{reviewRating}/5 Stars</span>
                </div>
                <textarea
                  required
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write honest feedback on workmanship & timeliness..."
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-medium text-black"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black"
                >
                  {submittingReview ? 'Saving Review...' : 'Submit Verified Review'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): LIVE CHAT + NEGOTIATION LOCK + ESCROW + FACE/CODE + PHOTOS + WORK DONE */}
        <div className="lg:col-span-5 space-y-4">
          {/* Chat + Negotiation Lock Panel */}
          <div className="bg-white rounded-3xl border border-pink-200 overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#F59E0B]" />
                <div>
                  <div className="text-xs sm:text-sm font-black">Chat &amp; Negotiate Price</div>
                  <div className="text-[10px] text-blue-100">All offers &amp; agreed prices save &amp; lock in backend</div>
                </div>
              </div>
              {priceLocked && (
                <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B] text-black text-[10px] font-black flex items-center gap-1">
                  <Lock className="w-3 h-3" /> LOCKED
                </span>
              )}
            </div>

            {isOwnProfile && (
              <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-black">Self-Test View Mode:</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setSelfTestActingAs('customer')}
                    className={`px-2 py-0.5 rounded-lg font-black ${selfTestActingAs === 'customer' ? 'bg-[#2563EB] text-white' : 'bg-white text-black'}`}
                  >
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelfTestActingAs('worker')}
                    className={`px-2 py-0.5 rounded-lg font-black ${selfTestActingAs === 'worker' ? 'bg-[#7C3AED] text-white' : 'bg-white text-black'}`}
                  >
                    Worker
                  </button>
                </div>
              </div>
            )}

            {/* Chat Messages */}
            <div className="h-64 overflow-y-auto p-3.5 space-y-2.5 bg-[#FAF5FF]">
              {messages.length === 0 ? (
                <p className="text-xs text-black/55 text-center py-8">
                  Say hello or send a Price Offer below to start negotiating with {worker.name}.
                </p>
              ) : (
                messages.map((m) => {
                  const mine = m.senderId === user?.uid;
                  const isPriceEvent = ['offer', 'counter', 'agree'].includes(m.messageType);
                  return (
                    <div
                      key={m.id}
                      className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs ${
                        isPriceEvent
                          ? 'bg-gradient-to-r from-[#F59E0B]/20 to-pink-100 border border-[#F59E0B] text-black font-bold mx-auto w-full text-center'
                          : mine
                            ? 'bg-[#2563EB] text-white ml-auto'
                            : 'bg-white border border-pink-200 text-black'
                      }`}
                    >
                      {!isPriceEvent && <div className="text-[10px] opacity-75 font-bold mb-0.5">{m.senderName}</div>}
                      {m.mediaUrl && (
                        <a href={m.mediaUrl} target="_blank" rel="noreferrer">
                          <img src={m.mediaUrl} alt="Chat attachment" className="w-40 h-28 object-cover rounded-xl mb-1.5" />
                        </a>
                      )}
                      <div>{m.text}</div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input */}
            <div className="p-3 bg-white border-t border-pink-100 flex items-center gap-2">
              <label className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#7C3AED] cursor-pointer shrink-0" title="Send photo in chat">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAttachChatPhoto} />
              </label>
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
                placeholder="Type message to worker..."
                className="flex-1 px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                disabled={sendingChat}
                onClick={handleSendChatMessage}
                className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black flex items-center gap-1 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </div>

            {/* Price Offer + Milestone Choice + Agree & Lock */}
            <div className="p-4 bg-gradient-to-br from-purple-50 via-white to-pink-50 border-t border-pink-200 space-y-3">
              {!priceLocked ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-black">Negotiate &amp; Lock Price</span>
                    <div className="flex rounded-xl bg-white border border-pink-200 p-0.5 text-[10px] font-black">
                      <button
                        type="button"
                        onClick={() => setPaymentPlan('FULL_ESCROW')}
                        className={`px-2 py-1 rounded-lg ${paymentPlan === 'FULL_ESCROW' ? 'bg-[#2563EB] text-white' : 'text-black'}`}
                      >
                        Full Escrow
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentPlan('MILESTONE_30_40_30')}
                        className={`px-2 py-1 rounded-lg ${paymentPlan === 'MILESTONE_30_40_30' ? 'bg-[#7C3AED] text-white' : 'text-black'}`}
                      >
                        30% / 40% / 30%
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={100}
                      value={offerInput}
                      onChange={(e) => setOfferInput(e.target.value)}
                      placeholder="Amount ₦"
                      className="flex-1 px-3 py-2 rounded-xl border border-pink-200 bg-white text-sm font-black text-black tabular-nums"
                    />
                    <button
                      type="button"
                      disabled={negotiating}
                      onClick={() => handleNegotiate(isOwnProfile && selfTestActingAs === 'worker' ? 'counter' : 'offer')}
                      className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black"
                    >
                      {isOwnProfile && selfTestActingAs === 'worker' ? 'Counter' : 'Send Offer'}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={negotiating}
                      onClick={() => handleNegotiate('accept')}
                      className="flex-1 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Agree Price &amp; Lock ({formatNaira(Number(offerInput || thread?.lastOfferNgn || worker.rateNgn))})</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-3 rounded-2xl bg-green-50 border border-green-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-[#16A34A]">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> PRICE LOCKED AT {formatNaira(agreedPrice)}
                    </span>
                    <span>{(activeOrder?.paymentPlan || paymentPlan) === 'MILESTONE_30_40_30' ? '30/40/30 Milestones' : '100% Escrow'}</span>
                  </div>
                  {(!activeOrder || !activeOrder.paid) && (
                    <button
                      type="button"
                      onClick={handleOpenEscrowPay}
                      className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black flex items-center justify-center gap-2 shadow"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
                      <span>Pay to EFADO Escrow ({formatNaira(agreedPrice)})</span>
                    </button>
                  )}
                </div>
              )}

              {!priceLocked && (
                <button
                  type="button"
                  onClick={handleOpenEscrowPay}
                  className="w-full py-2 rounded-xl bg-white border border-[#2563EB] text-[#2563EB] text-xs font-black hover:bg-blue-50"
                >
                  Book Direct at Listed Rate ({formatNaira(worker.rateNgn)}) via EFADO Escrow
                </button>
              )}
            </div>
          </div>

          {/* ESCROW PAYMENT DRAWER */}
          {showPayPanel && activeOrder && (
            <form onSubmit={handlePayNow} className="bg-white rounded-3xl border-2 border-[#2563EB] p-5 space-y-3.5 shadow-lg">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-black">EFADO Escrow Payment</h4>
                <button type="button" onClick={() => setShowPayPanel(false)} className="text-xs font-bold text-black/60">
                  Close
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-black text-black mb-1">Service Location / Address *</label>
                <input
                  required
                  type="text"
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black"
                />
              </div>

              {activeOrder.paymentPlan === 'MILESTONE_30_40_30' && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-black text-[#7C3AED]">Milestone Payment (30% / 40% / 30%)</div>
                  <div className="grid grid-cols-2 gap-2">
                    {nextUnfundedMilestone && (
                      <button
                        type="button"
                        onClick={() => setMilestoneChoice(nextUnfundedMilestone.key)}
                        className={`p-2 rounded-xl border text-left text-[11px] font-bold ${
                          milestoneChoice === nextUnfundedMilestone.key ? 'border-[#2563EB] bg-blue-50' : 'border-pink-200'
                        }`}
                      >
                        <div>Fund {nextUnfundedMilestone.key} ({nextUnfundedMilestone.percent}%)</div>
                        <div className="font-black text-[#1D4ED8] tabular-nums">{formatNaira(nextUnfundedMilestone.amountNgn)}</div>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMilestoneChoice('FULL')}
                      className={`p-2 rounded-xl border text-left text-[11px] font-bold ${
                        milestoneChoice === 'FULL' ? 'border-[#2563EB] bg-blue-50' : 'border-pink-200'
                      }`}
                    >
                      <div>Fund Full Escrow (100%)</div>
                      <div className="font-black text-[#1D4ED8] tabular-nums">{formatNaira(activeOrder.agreedPriceNgn)}</div>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {(['wallet', 'card', 'bank'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2 px-2 rounded-xl border text-xs font-black ${
                      paymentMethod === m ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-purple-50 text-black border-pink-200'
                    }`}
                  >
                    {m === 'wallet' ? `Wallet (${formatNaira(walletBalanceNgn)})` : m === 'card' ? 'Card' : 'Bank'}
                  </button>
                ))}
              </div>

              {hasPin === false ? (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                  <div className="font-black text-black">Set Your 4-Digit EFADO PIN First</div>
                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await requestServiceCorpsPinResetOtp();
                        setOtpSent(true);
                        showToast(r.message);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#F59E0B] text-black font-black"
                    >
                      Send 6-Digit OTP to Email
                    </button>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        placeholder="6-digit OTP"
                        className="px-2 py-1.5 rounded-lg border bg-white font-bold"
                      />
                      <input
                        type="password"
                        maxLength={4}
                        value={newPinInput}
                        onChange={(e) => setNewPinInput(e.target.value)}
                        placeholder="New 4 PIN"
                        className="px-2 py-1.5 rounded-lg border bg-white font-bold"
                      />
                      <button type="button" onClick={handleSetNewPin} className="px-2 py-1.5 rounded-lg bg-[#2563EB] text-white font-black">
                        Save PIN
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-black text-black mb-1">4-Digit EFADO PIN *</label>
                  <input
                    required
                    type="password"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter 4-digit PIN"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 text-sm font-black tracking-widest tabular-nums"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={paying}
                className="w-full py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs sm:text-sm font-black flex items-center justify-center gap-2"
              >
                <Wallet className="w-4 h-4" />
                <span>{paying ? 'Securing Escrow...' : 'Confirm & Hold Money in EFADO Escrow'}</span>
              </button>
            </form>
          )}

          {/* LIVE JOB EXECUTION CARD (Face + Code, Before/After Photos, Milestones, Work Done, SOS, 7-Day Guarantee) */}
          {activeOrder && activeOrder.paid && (
            <div className="bg-white rounded-3xl border-2 border-[#7C3AED] p-5 space-y-4 shadow-md">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-black text-[#7C3AED]">JOB ORDER · {activeOrder.id}</div>
                  <h4 className="text-sm font-black text-black">Escrow Execution &amp; Safety Console</h4>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-amber-100 text-black text-[10px] font-black">
                  {activeOrder.status}
                </span>
              </div>

              {/* 1. Face + Secret Code Verification */}
              {!activeOrder.workStarted ? (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 border border-[#2563EB] space-y-2.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeOrder.workerFacePhoto || worker.photoUrl}
                      alt={activeOrder.workerName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-[#2563EB]"
                    />
                    <div className="flex-1">
                      <div className="text-xs font-black text-black">Arrival Face + Secret Code Verification</div>
                      <p className="text-[11px] text-black/75">
                        Match {activeOrder.workerName}&apos;s face and enter their 6-digit Secret Arrival Code before work starts.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFaceCodePopup(true)}
                    className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-black"
                  >
                    Enter Worker Secret Code to Start Work
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-between text-xs font-black text-[#16A34A]">
                  <span>✓ Face + Secret Code Verified — Work Started</span>
                  <Clock className="w-4 h-4" />
                </div>
              )}

              {/* Face + Code Modal Popup */}
              {showFaceCodePopup && !activeOrder.workStarted && (
                <form onSubmit={handleVerifyArrival} className="p-4 rounded-2xl bg-purple-50 border-2 border-[#F59E0B] space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeOrder.workerFacePhoto || worker.photoUrl}
                      alt="Verify Worker Face"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#F59E0B]"
                    />
                    <div>
                      <div className="text-xs font-black text-black">Confirm Face: {activeOrder.workerName}</div>
                      <div className="text-[11px] text-black/70">Ask worker for their 6-digit Secret Code</div>
                    </div>
                  </div>
                  <input
                    required
                    type="text"
                    maxLength={6}
                    value={arrivalCodeInput}
                    onChange={(e) => setArrivalCodeInput(e.target.value)}
                    placeholder="Enter 6-digit Secret Code"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-pink-300 bg-white text-center text-base font-black tracking-widest tabular-nums"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFaceCodePopup(false)}
                      className="px-3 py-2 rounded-xl bg-white border border-pink-200 text-xs font-black"
                    >
                      Later
                    </button>
                    <button
                      type="submit"
                      disabled={verifyingCode}
                      className="flex-1 py-2 rounded-xl bg-[#F59E0B] text-black text-xs font-black"
                    >
                      {verifyingCode ? 'Checking Code...' : 'Verify Face & Code — Start Work'}
                    </button>
                  </div>
                </form>
              )}

              {/* 2. Before Photo + After Photo Upload */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-purple-50/70 border border-pink-200 space-y-2">
                  <div className="text-[11px] font-black text-black">
                    Before Photo ({activeOrder.beforePhotos?.length || 0})
                  </div>
                  {activeOrder.beforePhotos?.[0] && (
                    <img src={activeOrder.beforePhotos[0].url} alt="Before Work" className="w-full h-20 object-cover rounded-xl" />
                  )}
                  <label className="w-full py-1.5 px-2 rounded-xl bg-white border border-pink-200 text-black text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingStage === 'before' ? 'Uploading...' : 'Upload Before'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadJobPhoto('before', e)} />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-pink-50/70 border border-pink-200 space-y-2">
                  <div className="text-[11px] font-black text-black">
                    After Photo ({activeOrder.afterPhotos?.length || 0}) *
                  </div>
                  {activeOrder.afterPhotos?.[0] && (
                    <img src={activeOrder.afterPhotos[0].url} alt="After Work" className="w-full h-20 object-cover rounded-xl" />
                  )}
                  <label className="w-full py-1.5 px-2 rounded-xl bg-[#2563EB] text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingStage === 'after' ? 'Uploading...' : 'Upload After'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadJobPhoto('after', e)} />
                  </label>
                </div>
              </div>

              {/* 3. Milestones Progress & Release / Work Done */}
              <div className="space-y-2">
                {activeOrder.milestones.map((ms) => (
                  <div key={ms.key} className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/50 border border-pink-100 text-xs">
                    <div>
                      <div className="font-black text-black">{ms.label}</div>
                      <div className="text-[11px] font-bold text-[#1D4ED8] tabular-nums">{formatNaira(ms.amountNgn)}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${ms.released ? 'bg-green-100 text-[#16A34A]' : ms.funded ? 'bg-amber-100 text-black' : 'bg-gray-100 text-black/60'}`}>
                      {ms.released ? 'RELEASED' : ms.funded ? 'HELD IN ESCROW' : 'UNFUNDED'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Fund Next Milestone if 30/40/30 */}
              {nextUnfundedMilestone && (
                <button
                  type="button"
                  onClick={() => {
                    setMilestoneChoice(nextUnfundedMilestone.key);
                    setShowPayPanel(true);
                  }}
                  className="w-full py-2 rounded-xl bg-purple-100 border border-purple-300 text-black text-xs font-black"
                >
                  Fund Next Milestone: {nextUnfundedMilestone.key} ({formatNaira(nextUnfundedMilestone.amountNgn)})
                </button>
              )}

              {/* Release / Work Done Button */}
              {nextReleasableMilestone && activeOrder.workStarted && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 space-y-2.5">
                  <div className="text-xs font-black text-black">
                    {(activeOrder.afterPhotos?.length || 0) === 0
                      ? 'Upload After Photo above before releasing final Escrow payment!'
                      : 'Ready to release Escrow payment to worker'}
                  </div>
                  <input
                    type="password"
                    maxLength={4}
                    value={releasePin}
                    onChange={(e) => setReleasePin(e.target.value)}
                    placeholder="Enter 4-digit EFADO PIN"
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs font-black tracking-widest"
                  />
                  <button
                    type="button"
                    disabled={releasingWorkDone}
                    onClick={() => handleWorkDoneRelease(nextReleasableMilestone.key)}
                    className="w-full py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-black shadow"
                  >
                    {releasingWorkDone
                      ? 'Releasing...'
                      : activeOrder.paymentPlan === 'MILESTONE_30_40_30' && nextReleasableMilestone.key !== 'M3'
                        ? `Release ${nextReleasableMilestone.key} (${formatNaira(nextReleasableMilestone.amountNgn)})`
                        : `Work Done — Release Payment (${formatNaira(nextReleasableMilestone.amountNgn)})`}
                  </button>
                </div>
              )}

              {/* SOS + 7 Days Guarantee Claim */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSosOpen((v) => !v)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#DC2626] text-white text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>SOS Emergency</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDisputeOpen((v) => !v)}
                  className="flex-1 py-2 px-3 rounded-xl bg-white border border-pink-300 text-black text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                  <span>7-Day Guarantee / Dispute</span>
                </button>
              </div>

              {sosOpen && (
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 space-y-2">
                  <input
                    type="text"
                    value={sosNote}
                    onChange={(e) => setSosNote(e.target.value)}
                    placeholder="Describe emergency (sent to EFADO Safety Desk)"
                    className="w-full px-3 py-2 rounded-xl border border-red-200 bg-white text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={handleSosSubmit}
                    className="w-full py-2 rounded-xl bg-[#DC2626] text-white text-xs font-black"
                  >
                    Send SOS Alert Now
                  </button>
                </div>
              )}

              {disputeOpen && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                  <input
                    type="text"
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    placeholder="Describe issue for 7-Day Guarantee / Dispute..."
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={handleDisputeSubmit}
                    className="w-full py-2 rounded-xl bg-[#F59E0B] text-black text-xs font-black"
                  >
                    Submit Claim
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
