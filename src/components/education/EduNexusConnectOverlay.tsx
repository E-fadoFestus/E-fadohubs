import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Users,
  Sparkles,
  KeyRound,
  ArrowRight,
  X,
  Loader2,
  Phone,
  Mail,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../../firebase';
import { getBackendUrl } from '../../config/backend';
import { buildMainNexusConnectUrl } from '../../utils/nexusReturnFlow';
import {
  EDU_NEXUS_CONNECT_EVENT,
  savePendingTapActivatePin,
  saveStoredEduNexusSession,
  type EduNexusConnectPayload,
  type EduNexusConnectedSession,
} from '../../utils/eduNexusConnectBus';

interface ApiConnectResponse {
  ok: boolean;
  createdNewChatAccount: boolean;
  personalRoomId: string;
  groupRoomId: string;
  groupName: string;
  sector: string;
  sectorLabel: string;
  phoneMasked: string;
  emailMasked: string;
  displayName: string;
  joinedGroups: string[];
  sessionToken: string;
  messageId?: string;
  pinMessageContent?: string;
  messages?: Array<{
    id: string;
    pinCode: string;
    content: string;
    sector: string;
    sectorLabel: string;
  }>;
  message?: string;
}

function navigateToNexusChat(roomId: string, roomName: string, from: string): void {
  if (typeof window === 'undefined') return;
  const url = buildMainNexusConnectUrl({ room: roomId, roomName, from });
  const isPlayStoreCbtOnly = import.meta.env.VITE_PLAYSTORE_CBT_ONLY === 'true';
  if (isPlayStoreCbtOnly) {
    const fullUrl = url.startsWith('http') ? url : `https://e-fado.com${url}`;
    const opened = window.open(fullUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = fullUrl;
    }
    return;
  }
  const qs = new URLSearchParams({
    room: roomId,
    roomName,
    from,
  });
  window.dispatchEvent(
    new CustomEvent('efado:navigate-nexus-chat', {
      detail: {
        subview: `connect?${qs.toString()}`,
        url,
      },
    })
  );
}

export const EduNexusConnectOverlay: React.FC = () => {
  const [payload, setPayload] = useState<EduNexusConnectPayload | null>(null);
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [step, setStep] = useState<'POPUP' | 'CONNECTED'>('POPUP');
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [connectedResult, setConnectedResult] = useState<ApiConnectResponse | null>(null);
  const [copiedPin, setCopiedPin] = useState(false);

  useEffect(() => {
    const handler = (ev: Event) => {
      const customEv = ev as CustomEvent<EduNexusConnectPayload>;
      const detail = customEv?.detail;
      if (!detail) return;

      const userEmailFallback = auth.currentUser?.email || '';
      const resolvedEmail = String(detail.email || userEmailFallback || '').trim();
      const resolvedPhone = String(detail.phone || '').trim();

      setPayload({
        ...detail,
        phone: resolvedPhone,
        email: resolvedEmail,
      });
      setPhoneInput(resolvedPhone);
      setEmailInput(resolvedEmail);
      setConnectedResult(null);
      setErrorMsg(null);
      setConnecting(false);
      setStep('POPUP');
    };

    window.addEventListener(EDU_NEXUS_CONNECT_EVENT, handler);
    return () => window.removeEventListener(EDU_NEXUS_CONNECT_EVENT, handler);
  }, []);

  if (!payload) return null;

  const cleanPhoneForConnect = phoneInput.trim();
  const cleanEmailForConnect = emailInput.trim();
  const needsPhoneInput = cleanPhoneForConnect.replace(/\D/g, '').length < 7;

  const handleClose = () => {
    setPayload(null);
    setConnectedResult(null);
    setErrorMsg(null);
    setStep('POPUP');
  };

  const handleConnectMyChat = async () => {
    if (connecting) return;
    if (cleanPhoneForConnect.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter your phone number so we can connect your EFADO Chat.');
      return;
    }

    setConnecting(true);
    setErrorMsg(null);
    try {
      let idToken = '';
      if (auth.currentUser) {
        idToken = await auth.currentUser.getIdToken().catch(() => '');
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }

      const resp = await fetch(getBackendUrl('/api/nexus/connect-chat'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          phone: cleanPhoneForConnect,
          email: cleanEmailForConnect,
          name: payload.name || auth.currentUser?.displayName || 'EFADO Student',
          sector: payload.sector || 'JAMB',
          pin: payload.pin || '',
          source: payload.source || 'EDUCATION_HUB',
        }),
      });

      const data = (await resp.json().catch(() => null)) as ApiConnectResponse | null;
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.message || 'Could not connect EFADO Chat right now. Please try again.');
        return;
      }

      const sessionToStore: EduNexusConnectedSession = {
        phoneMasked: data.phoneMasked,
        emailMasked: data.emailMasked || '',
        displayName: data.displayName || payload.name || 'EFADO Student',
        personalRoomId: data.personalRoomId,
        groupRoomId: data.groupRoomId,
        groupName: data.groupName,
        sector: data.sector,
        sectorLabel: data.sectorLabel,
        joinedGroups: data.joinedGroups || [data.personalRoomId, data.groupRoomId],
        sessionToken: data.sessionToken,
        lastPinCode: payload.pin || data.messages?.[data.messages.length - 1]?.pinCode || undefined,
        connectedAtIso: new Date().toISOString(),
      };
      saveStoredEduNexusSession(sessionToStore);

      setConnectedResult(data);
      setStep('CONNECTED');
    } catch {
      setErrorMsg('Network issue connecting EFADO Chat. Check your connection and try again.');
    } finally {
      setConnecting(false);
    }
  };

  const activePinCode =
    payload.pin ||
    connectedResult?.messages?.[connectedResult.messages.length - 1]?.pinCode ||
    '';
  const activePinMessage =
    connectedResult?.pinMessageContent ||
    (activePinCode
      ? `Your EFADO CBT PIN is: ${activePinCode} — Tap to Activate`
      : 'Your EFADO Chat & Education CBT Group are now linked.');

  const handleCopyPin = () => {
    if (!activePinCode) return;
    navigator.clipboard?.writeText(activePinCode).catch(() => {});
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleOpenPersonalPinChat = () => {
    if (!connectedResult) return;
    const roomId = connectedResult.personalRoomId;
    handleClose();
    navigateToNexusChat(roomId, 'My EFADO PIN Chat', '/hub/education');
  };

  const handleOpenEducationGroup = () => {
    if (!connectedResult) return;
    const roomId = connectedResult.groupRoomId;
    const groupName = connectedResult.groupName;
    handleClose();
    navigateToNexusChat(roomId, groupName, '/hub/education');
  };

  const handleTapToActivateFromOverlay = () => {
    if (activePinCode) {
      navigator.clipboard?.writeText(activePinCode).catch(() => {});
      savePendingTapActivatePin({
        pin: activePinCode,
        sector: connectedResult?.sector || payload.sector || 'JAMB',
        name: connectedResult?.displayName || payload.name || '',
        phone: cleanPhoneForConnect,
      });
      setCopiedPin(true);
    }
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-[260] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="efado-edu-nexus-connect-title"
    >
      {step === 'POPUP' ? (
        <div className="max-w-md w-full bg-white border-2 border-purple-200 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#0A1D4E]">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            aria-label="Cancel"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center text-center space-y-3 pt-1">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#4C1D95] text-white flex items-center justify-center shadow-lg">
              <MessageSquare className="w-8 h-8 text-[#FDE047]" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-[#6D28D9] text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              EFADO Nexus Hub Connect
            </span>

            <h2
              id="efado-edu-nexus-connect-title"
              className="text-xl sm:text-2xl font-black text-[#0A1D4E] leading-tight"
            >
              You Are In — Welcome to EFADO
            </h2>

            <p className="text-sm font-semibold text-slate-600 leading-relaxed">
              Your PIN is on its way to your EFADO Chat. Your people are already here. Chat, learn, and grow together.
            </p>
          </div>

          {/* Linked Phone + Email Summary (editable cleanly if missing) */}
          <div className="mt-5 rounded-2xl bg-purple-50/70 border border-purple-200 p-4 space-y-3">
            {needsPhoneInput ? (
              <div className="space-y-2.5 text-left">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-purple-900 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="e.g. 08072456836"
                    className="w-full px-3 py-2 rounded-xl border border-purple-300 bg-white text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-purple-900 mb-1">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full px-3 py-2 rounded-xl border border-purple-300 bg-white text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span>Phone: <span className="font-black text-[#0A1D4E]">{cleanPhoneForConnect}</span></span>
                </div>
                {cleanEmailForConnect && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#6D28D9] shrink-0" />
                    <span className="truncate">Email: <span className="font-black text-[#0A1D4E]">{cleanEmailForConnect}</span></span>
                  </div>
                )}
                {payload.pin && (
                  <div className="flex items-center gap-2 pt-1">
                    <KeyRound className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>PIN: <span className="font-mono font-black text-emerald-800">{payload.pin}</span></span>
                  </div>
                )}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-black text-rose-800">
              {errorMsg}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void handleConnectMyChat()}
              disabled={connecting}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white font-black text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {connecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#FDE047]" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <MessageSquare className="w-4 h-4 text-[#FDE047]" />
                  <span>Connect My Chat</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClose}
              disabled={connecting}
              className="w-full py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <p className="mt-3.5 text-center text-[11px] font-bold text-slate-500">
            Same phone number = your chat is ready. No new registration.
          </p>
        </div>
      ) : (
        /* CONNECTED CONFIRMATION PAGE */
        <div className="max-w-lg w-full bg-white border-2 border-emerald-300 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-[#0A1D4E]">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              ✅ You Are In
            </span>

            <h2
              id="efado-edu-nexus-connect-title"
              className="text-2xl font-black text-[#0A1D4E] leading-tight"
            >
              You Are Connected
            </h2>
            <p className="text-sm font-black text-[#6D28D9]">
              You Are EFADO Hub Connect
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {/* Linked Chat Account & Group Summary */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs font-bold text-slate-700">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Chat Linked Phone:</span>
                <span className="font-black text-[#0A1D4E]">{connectedResult?.phoneMasked || cleanPhoneForConnect}</span>
              </div>
              {connectedResult?.emailMasked && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Linked Email:</span>
                  <span className="font-black text-[#0A1D4E]">{connectedResult.emailMasked}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Personal Chat Room:</span>
                <span className="font-black text-[#6D28D9]">My EFADO PIN Chat</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Auto-Joined CBT Group:</span>
                <span className="font-black text-emerald-800">{connectedResult?.groupName || 'Education / CBT Group'}</span>
              </div>
            </div>

            {/* Instant Chat PIN Delivery Preview */}
            <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-emerald-50 border-2 border-purple-300 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#6D28D9] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Delivered Inside EFADO Nexus Hub Chat
                </span>
                {activePinCode && (
                  <button
                    type="button"
                    onClick={handleCopyPin}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-black text-[#0A1D4E] flex items-center gap-1 cursor-pointer hover:bg-slate-50"
                  >
                    {copiedPin ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPin ? 'Copied' : 'Copy PIN'}</span>
                  </button>
                )}
              </div>

              <div className="rounded-xl bg-white border border-purple-200 px-3.5 py-3 shadow-sm">
                <p className="text-sm font-black text-[#0A1D4E] break-all">
                  {activePinMessage}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={handleOpenPersonalPinChat}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-black text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#FDE047]" />
              <span>Open My EFADO Chat (View PIN)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleOpenEducationGroup}
                className="w-full py-3 px-4 rounded-2xl bg-[#0A4D2E] hover:bg-[#083D24] text-white font-black text-xs sm:text-sm shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Users className="w-4 h-4 text-[#FDE047]" />
                <span>Open CBT Group</span>
              </button>

              <button
                type="button"
                onClick={handleTapToActivateFromOverlay}
                className="w-full py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] font-black text-xs sm:text-sm transition-all cursor-pointer"
              >
                {activePinCode ? 'Copy PIN & Continue' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
