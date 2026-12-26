import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Compass,
  Heart,
  Loader2,
  Mic,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { NexusVoiceRecorder, type RecordedVoiceNote } from './nexus/NexusVoiceRecorder';
import {
  completeIntentionStep,
  createIntentionPlan,
  fetchMasterGatewayStatus,
  fetchMyIntentions,
  getOfflineIntentionQueue,
  sendFamilyEncouragement,
  shareIntentionWithFamily,
  submitClarifyingAnswers,
  syncOfflineIntentionQueue,
  transcribeVoiceIntention,
} from '../services/efadoMasterApi';

export interface EfadoIntentionModalProps {
  onClose: () => void;
  onOpenHubStep?: (hubTarget: string, deepLink: string) => void;
  userDisplayName?: string;
  mode?: 'modal' | 'page';
  initialText?: string;
  contextHint?: 'general' | 'education' | 'nexus';
}

const EXAMPLE_GOALS = [
  'I wan make my pikin pass WAEC, I get only ₦5,000, and I dey find work wey I fit do from house',
  'Help me prepare for JAMB next month with a study plan and save ₦10,000.',
  'I want to grow my small online business in Bonny and earn extra Coins daily.',
];

const EDUCATION_EXAMPLE_GOALS = [
  'I wan pass WAEC this year',
  'I wan pass JAMB, I get 2 months',
  'Help me plan my study timetable',
  'My pikin dey weak for Maths and English',
];

export const EfadoIntentionModal: React.FC<EfadoIntentionModalProps> = ({
  onClose,
  onOpenHubStep,
  userDisplayName,
  mode = 'modal',
  initialText = '',
  contextHint = 'general',
}) => {
  const isPage = mode === 'page';
  const [tab, setTab] = useState<'new' | 'plans' | 'family'>('new');
  const [featureEnabled, setFeatureEnabled] = useState(true);
  const [intentionText, setIntentionText] = useState(initialText);
  const [language, setLanguage] = useState<'auto' | 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa'>('auto');
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
  const [submitting, setSubmitting] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [intentions, setIntentions] = useState<any[]>([]);
  const [sharedIntentions, setSharedIntentions] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [queuedCount, setQueuedCount] = useState(() => getOfflineIntentionQueue().length);

  // Per-plan local inputs
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, Record<string, string>>>({});
  const [proofDrafts, setProofDrafts] = useState<Record<string, { note: string; helper: string }>>({});
  const [shareDrafts, setShareDrafts] = useState<Record<string, string>>({});
  const [encourageDrafts, setEncourageDrafts] = useState<Record<string, string>>({});
  const [busyStepKey, setBusyStepKey] = useState<string | null>(null);

  const loadPlans = useCallback(async () => {
    setLoadingPlans(true);
    try {
      const status = await fetchMasterGatewayStatus();
      setFeatureEnabled(status.intentionEngineEnabled);
      if (!status.intentionEngineEnabled) return;
      const res = await fetchMyIntentions();
      if (res.ok) {
        setIntentions(res.intentions);
        setSharedIntentions(res.sharedIntentions);
      }
    } finally {
      setLoadingPlans(false);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    if (initialText && initialText.trim()) {
      setIntentionText(initialText);
      setTab('new');
    }
  }, [initialText]);

  // Auto-sync offline queue whenever device reconnects
  useEffect(() => {
    const onOnline = async () => {
      const res = await syncOfflineIntentionQueue();
      setQueuedCount(res.remaining);
      if (res.synced > 0) {
        setNotice(`Synced ${res.synced} saved offline goal${res.synced > 1 ? 's' : ''} cleanly without duplicates.`);
        void loadPlans();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [loadPlans]);

  const handleVoiceNote = async (note: RecordedVoiceNote) => {
    setTranscribing(true);
    setNotice(null);
    try {
      const transcript = await transcribeVoiceIntention(note.blob, note.mimeType, language);
      setIntentionText(transcript);
      setInputMode('voice');
      setNotice('Voice note transcribed! Review and tap Create Action Plan.');
    } catch (err: any) {
      setNotice(err?.message || 'Could not transcribe voice note. Please type your goal.');
    } finally {
      setTranscribing(false);
    }
  };

  const handleCreatePlan = async () => {
    const clean = intentionText.trim();
    if (clean.length < 3) {
      setNotice('Please tell EFADO your goal first (English or Pidgin).');
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await createIntentionPlan({
        text: clean,
        inputMode,
        language: language === 'auto' ? '' : language,
      });
      if (res.queued) {
        setQueuedCount(getOfflineIntentionQueue().length);
        setIntentionText('');
        setNotice('Saved offline safely. It will auto-create your plan when internet returns (no duplicates).');
        return;
      }
      if (!res.ok) {
        setNotice(res.error || 'Could not create plan right now.');
        return;
      }
      setIntentionText('');
      setInputMode('text');
      if (res.intention) {
        setIntentions((prev) => [res.intention, ...prev.filter((p) => p.id !== res.intention.id)]);
      }
      setTab('plans');
      const via = res.gatewayMeta?.cacheHit
        ? 'Instant smart cache'
        : res.gatewayMeta?.fallbackUsed
        ? 'Safe fallback engine'
        : 'Master API';
      setNotice(`Plan created across your Hubs (${via}). Zero wallet debit — you stay in control.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswerQuestions = async (intentionId: string) => {
    const drafts = answerDrafts[intentionId] || {};
    if (Object.keys(drafts).length === 0) return;
    const res = await submitClarifyingAnswers(intentionId, drafts);
    if (res?.success && res?.intention) {
      setIntentions((prev) => prev.map((p) => (p.id === intentionId ? res.intention : p)));
      setNotice('Plan updated with your answers!');
    }
  };

  const handleCompleteStep = async (intentionId: string, stepId: string) => {
    const key = `${intentionId}:${stepId}`;
    setBusyStepKey(key);
    setNotice(null);
    try {
      const pd = proofDrafts[key] || { note: '', helper: '' };
      const res = await completeIntentionStep({
        intentionId,
        stepId,
        proofNote: pd.note,
        helperUserId: pd.helper,
      });
      if (res?.success && res?.intention) {
        setIntentions((prev) => prev.map((p) => (p.id === intentionId ? res.intention : p)));
        if (res.coinsAwardedNow > 0) {
          setNotice(`Step completed! +${res.coinsAwardedNow} EFADO Coins added to pending balance (once only).`);
        } else if (res.proofOfHelpRecorded) {
          setNotice('Step completed and Proof of Help recorded safely!');
        } else {
          setNotice('Step marked complete!');
        }
      } else {
        setNotice(res?.error || 'Could not update step.');
      }
    } finally {
      setBusyStepKey(null);
    }
  };

  const handleShareFamily = async (intentionId: string) => {
    const member = String(shareDrafts[intentionId] || '').trim();
    if (!member) return;
    const res = await shareIntentionWithFamily(intentionId, member);
    if (res?.success) {
      setShareDrafts((prev) => ({ ...prev, [intentionId]: '' }));
      setNotice(res.privacyNote || 'Shared with Family Circle (view & encourage only).');
      void loadPlans();
    } else {
      setNotice(res?.error || 'Could not share plan.');
    }
  };

  const handleEncourage = async (intentionId: string) => {
    const message = String(encourageDrafts[intentionId] || '').trim();
    if (!message) return;
    const res = await sendFamilyEncouragement(intentionId, message);
    if (res?.success) {
      setEncourageDrafts((prev) => ({ ...prev, [intentionId]: '' }));
      setSharedIntentions((prev) =>
        prev.map((p) => (p.id === intentionId ? { ...p, encouragements: res.encouragements } : p))
      );
      setIntentions((prev) =>
        prev.map((p) => (p.id === intentionId ? { ...p, encouragements: res.encouragements } : p))
      );
      setNotice('Encouragement sent!');
    }
  };

  const handleOpenStep = (hubTarget: string, deepLink: string) => {
    if (onOpenHubStep) {
      onOpenHubStep(hubTarget, deepLink);
      onClose();
      return;
    }
    window.dispatchEvent(new CustomEvent('efado:intention-deep-link', { detail: { hubTarget, deepLink } }));
    onClose();
  };

  const handleManualQueueSync = async () => {
    const res = await syncOfflineIntentionQueue();
    setQueuedCount(res.remaining);
    setNotice(res.synced > 0 ? `Synced ${res.synced} queued goal(s).` : 'No queued goals synced yet — check connection.');
    if (res.synced > 0) void loadPlans();
  };

  const exampleList = contextHint === 'education'
    ? [...EDUCATION_EXAMPLE_GOALS, EXAMPLE_GOALS[0]]
    : EXAMPLE_GOALS;

  return (
    <div
      className={
        isPage
          ? 'min-h-screen w-full bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col items-center justify-start p-3 sm:p-6'
          : 'fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4'
      }
    >
      <div
        className={
          isPage
            ? 'w-full max-w-3xl min-h-[calc(100vh-3rem)] bg-white rounded-3xl shadow-2xl border border-indigo-200 overflow-hidden flex flex-col text-slate-900'
            : 'w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-indigo-200 overflow-hidden flex flex-col text-slate-900'
        }
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-emerald-600 px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black truncate">
                {contextHint === 'education'
                  ? 'EFADO Intention for Students'
                  : 'EFADO Intention'}
              </h2>
              <p className="text-[11px] sm:text-xs text-indigo-100 truncate">
                Speak or type your goal in English or Pidgin — EFADO will do the rest
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 h-9 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0"
            aria-label={isPage ? 'Back to Home' : 'Close Intention Engine'}
          >
            {isPage ? <span>Back</span> : <X className="w-5 h-5" />}
          </button>
        </div>

        {/* Feature Flag Off Notice */}
        {!featureEnabled ? (
          <div className="p-8 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-indigo-600 mx-auto" />
            <h3 className="font-black text-lg">Intention Engine is temporarily paused</h3>
            <p className="text-sm text-slate-600">
              All other EFADO Hubs (Nexus, Connect, Wallet, Education, Market, and Games) are working normally.
            </p>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 px-4 pt-3 pb-2 border-b border-slate-200 bg-slate-50">
              {[
                { id: 'new', label: 'New Goal', icon: Sparkles },
                { id: 'plans', label: `My Plans (${intentions.length})`, icon: CheckCircle2 },
                { id: 'family', label: `Family Circle (${sharedIntentions.length})`, icon: Users },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id as any)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Offline Queue Banner */}
            {queuedCount > 0 && (
              <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between gap-2 text-xs font-bold text-amber-900">
                <span className="flex items-center gap-1.5">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  {queuedCount} offline goal(s) queued safely
                </span>
                <button
                  type="button"
                  onClick={() => void handleManualQueueSync()}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-black hover:bg-amber-600 cursor-pointer"
                >
                  Sync Now
                </button>
              </div>
            )}

            {/* Status Notice */}
            {notice && (
              <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center justify-between gap-2">
                <span>{notice}</span>
                <button type="button" onClick={() => setNotice(null)} className="text-emerald-700 font-black cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {tab === 'new' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-black text-slate-900 mb-1">
                      Wetin you wan achieve{userDisplayName ? `, ${userDisplayName.split(' ')[0]}` : ''}?
                    </label>
                    <p className="text-xs text-slate-500 mb-2">
                      Speak or write in English, Nigerian Pidgin, Yorùbá, Igbo or Hausa. EFADO will organize real steps across your Hubs without touching your wallet money.
                    </p>
                    <textarea
                      rows={5}
                      value={intentionText}
                      onChange={(e) => {
                        setIntentionText(e.target.value);
                        setInputMode('text');
                      }}
                      placeholder="e.g. I wan make my pikin pass WAEC, I get only ₦5,000, and I dey find work wey I fit do from house"
                      className="w-full rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none p-4 text-sm sm:text-base font-medium bg-slate-50 min-h-[130px]"
                    />
                  </div>

                  {/* Language & Voice Note */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as any)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                    >
                      <option value="auto">Auto-detect (English / Pidgin)</option>
                      <option value="english">English</option>
                      <option value="pidgin">Nigerian Pidgin</option>
                      <option value="yoruba">Yorùbá</option>
                      <option value="igbo">Igbo</option>
                      <option value="hausa">Hausa</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                        <Mic className="w-3.5 h-3.5 text-indigo-600" />
                        {transcribing ? 'Transcribing...' : 'Hold/Tap mic:'}
                      </span>
                      <NexusVoiceRecorder
                        disabled={transcribing || submitting}
                        onSendVoiceNote={handleVoiceNote}
                        onError={(msg) => setNotice(msg)}
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="button"
                    disabled={submitting || transcribing}
                    onClick={() => void handleCreatePlan()}
                    className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Building your multi-Hub plan...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Create My Plan
                      </>
                    )}
                  </button>

                  {/* Wallet safety note */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-2.5 text-xs text-slate-600">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Wallet Safety:</strong> EFADO Intention Engine never debits your wallet or approves any payment automatically. It only creates plans and takes you to your PIN-protected Wallet when you choose.
                    </span>
                  </div>

                  {/* Examples */}
                  <div className="space-y-2">
                    <p className="text-xs font-black text-slate-500 uppercase tracking-wider">
                      {contextHint === 'education' ? 'Student & Parent Examples' : 'Quick Examples'}
                    </p>
                    {exampleList.map((ex, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setIntentionText(ex)}
                        className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
                      >
                        “{ex}”
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'plans' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-slate-500 uppercase tracking-wider">Today&apos;s Follow-Up & Plans</p>
                    <button
                      type="button"
                      onClick={() => void loadPlans()}
                      className="text-xs font-bold text-indigo-600 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingPlans ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  </div>

                  {loadingPlans && intentions.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-500">Loading your plans...</div>
                  ) : intentions.length === 0 ? (
                    <div className="py-10 text-center space-y-2 bg-slate-50 rounded-2xl border border-slate-200 p-6">
                      <Compass className="w-8 h-8 text-indigo-500 mx-auto" />
                      <p className="font-black text-slate-800">No goal plans yet</p>
                      <p className="text-xs text-slate-500">Tap “New Goal” and tell EFADO one thing you want to achieve.</p>
                    </div>
                  ) : (
                    intentions.map((plan) => (
                      <div key={plan.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-black text-slate-900 leading-snug">“{plan.originalText}”</p>
                            <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black shrink-0">
                              {plan.progressPercent || 0}%
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(plan.categories || []).map((c: string) => (
                              <span
                                key={c}
                                className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-black"
                              >
                                {c}
                              </span>
                            ))}
                            {plan.budgetNaira ? (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-black">
                                Budget: ₦{Number(plan.budgetNaira).toLocaleString()}
                              </span>
                            ) : null}
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all"
                              style={{ width: `${Math.min(100, Math.max(0, Number(plan.progressPercent || 0)))}%` }}
                            />
                          </div>
                          <p className="text-xs font-semibold text-indigo-800">{plan.encouragement}</p>
                        </div>

                        {/* Clarifying questions (max 3) */}
                        {Array.isArray(plan.clarifyingQuestions) && plan.clarifyingQuestions.length > 0 && (
                          <div className="p-4 bg-amber-50/70 border-b border-amber-200 space-y-2">
                            <p className="text-[11px] font-black uppercase text-amber-900">Quick details to sharpen your plan</p>
                            {plan.clarifyingQuestions.slice(0, 3).map((q: any) => (
                              <div key={q.id} className="space-y-1">
                                <label className="text-xs font-bold text-slate-800 block">{q.question}</label>
                                <input
                                  type="text"
                                  placeholder={q.placeholder}
                                  value={answerDrafts[plan.id]?.[q.field] || ''}
                                  onChange={(e) =>
                                    setAnswerDrafts((prev) => ({
                                      ...prev,
                                      [plan.id]: { ...(prev[plan.id] || {}), [q.field]: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => void handleAnswerQuestions(plan.id)}
                              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer"
                            >
                              Update Plan
                            </button>
                          </div>
                        )}

                        {/* Multi-Hub Action Steps */}
                        <div className="divide-y divide-slate-100">
                          {(plan.steps || []).map((step: any) => {
                            const key = `${plan.id}:${step.stepId}`;
                            const done = step.status === 'completed';
                            return (
                              <div key={step.stepId} className={`p-4 space-y-2 ${done ? 'bg-emerald-50/40' : ''}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                        Day {step.dayNumber || 1} • {step.hubLabel}
                                      </span>
                                      {step.coinsReward > 0 && (
                                        <span className="text-[10px] font-black text-amber-700 flex items-center gap-0.5">
                                          <Coins className="w-3 h-3" />
                                          {step.coinsAwarded ? 'Coins Awarded' : `+${step.coinsReward} Coins`}
                                        </span>
                                      )}
                                    </div>
                                    <h4 className={`text-sm font-black mt-1 ${done ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                                      {step.title}
                                    </h4>
                                    <p className="text-xs text-slate-600 mt-0.5">{step.description}</p>
                                    {step.walletSafetyNote && (
                                      <p className="text-[11px] font-semibold text-emerald-700 mt-1">
                                        {step.walletSafetyNote}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenStep(step.hubTarget, step.deepLink)}
                                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                                  >
                                    {step.actionLabel}
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>

                                  {!done && (
                                    <>
                                      <input
                                        type="text"
                                        placeholder="Optional proof note"
                                        value={proofDrafts[key]?.note || ''}
                                        onChange={(e) =>
                                          setProofDrafts((prev) => ({
                                            ...prev,
                                            [key]: { note: e.target.value, helper: prev[key]?.helper || '' },
                                          }))
                                        }
                                        className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs flex-1 min-w-[120px]"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Helper UID (optional)"
                                        value={proofDrafts[key]?.helper || ''}
                                        onChange={(e) =>
                                          setProofDrafts((prev) => ({
                                            ...prev,
                                            [key]: { note: prev[key]?.note || '', helper: e.target.value },
                                          }))
                                        }
                                        className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs w-36"
                                      />
                                      <button
                                        type="button"
                                        disabled={busyStepKey === key}
                                        onClick={() => void handleCompleteStep(plan.id, step.stepId)}
                                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        {busyStepKey === key ? 'Saving...' : 'Mark Done'}
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Share to Family Circle */}
                        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            placeholder="Share to Family Circle (email or UID)"
                            value={shareDrafts[plan.id] || ''}
                            onChange={(e) => setShareDrafts((prev) => ({ ...prev, [plan.id]: e.target.value }))}
                            className="flex-1 min-w-[180px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => void handleShareFamily(plan.id)}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <Users className="w-3.5 h-3.5" />
                            Share Safely
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'family' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 text-xs text-indigo-900 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>
                      Family Circle lets loved ones cheer your progress — they can <strong>never</strong> see your wallet balance, PIN, emails, or private details.
                    </span>
                  </div>

                  {sharedIntentions.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-500 bg-slate-50 rounded-2xl border border-slate-200 p-6">
                      No family plans shared with you yet.
                    </div>
                  ) : (
                    sharedIntentions.map((plan) => (
                      <div key={plan.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-black text-indigo-700 uppercase">{plan.ownerName}&apos;s Goal</p>
                            <p className="text-sm font-black text-slate-900">“{plan.originalText}”</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                            {plan.progressPercent || 0}%
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(plan.categories || []).map((c: string) => (
                            <span key={c} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {c}
                            </span>
                          ))}
                        </div>
                        {(plan.encouragements || []).length > 0 && (
                          <div className="space-y-1 bg-slate-50 rounded-xl p-2.5">
                            {(plan.encouragements || []).slice(-4).map((e: any, idx: number) => (
                              <p key={idx} className="text-xs text-slate-700">
                                <strong>{e.fromName}:</strong> {e.message}
                              </p>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Send encouragement..."
                            value={encourageDrafts[plan.id] || ''}
                            onChange={(e) => setEncourageDrafts((prev) => ({ ...prev, [plan.id]: e.target.value }))}
                            className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => void handleEncourage(plan.id)}
                            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <Heart className="w-3.5 h-3.5" />
                            Cheer
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EfadoIntentionModal;
