import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bot,
  CalendarClock,
  CheckCircle2,
  Copy,
  GraduationCap,
  Hand,
  Loader2,
  Mic,
  MicOff,
  Music2,
  Play,
  QrCode,
  Radio,
  Send,
  Sparkles,
  Square,
  Trash2,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { db, doc, onSnapshot } from '../../firebase';
import { UserProfile } from '../../types';
import { efadoNexusApi, type NexusLanguageCode } from '../../services/efadoNexusApi';
import { getAvatarGradient, getInitials } from './nexusChatTheme';
import { buildCssFilterString, type BeautySettings } from './efadoBeautyEngine';

export interface ScheduledMessageItem {
  id: string;
  roomId: string;
  roomName: string;
  content: string;
  sendAtMs: number;
  vaultEntryId?: string;
  targetLanguage?: NexusLanguageCode;
}

export interface BusinessAutoReplySettings {
  enabled: boolean;
  welcomeMessage: string;
  awayMessage: string;
  fiveMinReply: string;
}

/* ===========================
 * 1. LIVE VOICE ROOM (SPACES-STYLE)
 * =========================== */
export const VoiceRoomModal: React.FC<{
  open: boolean;
  roomId?: string;
  roomName: string;
  userName: string;
  user?: UserProfile | null;
  onClose: () => void;
  onFeedback: (msg: string) => void;
}> = ({ open, roomId, roomName, userName, user, onClose, onFeedback }) => {
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [activeLiveId, setActiveLiveId] = useState<string | null>(null);
  const [liveDoc, setLiveDoc] = useState<any>(null);
  const [roomTitle, setRoomTitle] = useState(`${roomName} Live Audio`);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setRoomTitle(`${roomName} Live Audio`);
  }, [roomName]);

  useEffect(() => {
    if (!activeLiveId) {
      setLiveDoc(null);
      return;
    }
    const unsub = onSnapshot(doc(db, 'lives', activeLiveId), (snap) => {
      setLiveDoc(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    });
    return () => unsub();
  }, [activeLiveId]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  if (!open) return null;

  const raisedUsers: string[] = Array.isArray(liveDoc?.handRaisedUsers) ? liveDoc.handRaisedUsers : [];
  const listenerCount = Number(liveDoc?.viewerCount || (joined ? 1 : 0));

  const handleJoinToggle = async () => {
    if (busy) return;
    if (joined) {
      setBusy(true);
      try {
        if (activeLiveId && user && liveDoc?.hostId === user.uid) {
          await efadoNexusApi.live.endLive(user, activeLiveId).catch(() => {});
        }
      } finally {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setActiveLiveId(null);
        setJoined(false);
        setMuted(true);
        setHandRaised(false);
        setBusy(false);
      }
      return;
    }
    setBusy(true);
    try {
      let liveId: string | null = null;
      if (user?.uid && user.uid !== 'guest-preview') {
        liveId = await efadoNexusApi.live.startLive(user, {
          hub: 'assembly',
          mode: 'AUDIO_PODCAST',
          title: roomTitle.trim() || `${roomName} Live Audio`,
        });
        setActiveLiveId(liveId);
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        s.getAudioTracks().forEach((t) => (t.enabled = false));
        streamRef.current = s;
        onFeedback(liveId ? 'Live Voice Room started! You are muted — tap Unmute to speak.' : 'Joined local preview (sign in to broadcast live).');
      } catch {
        onFeedback('Joined as listener. Allow microphone permission to speak.');
      }
      setJoined(true);
      setMuted(true);
    } catch (err: any) {
      onFeedback(err?.message || 'Could not start Live Voice Room right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  const handleRaiseHand = async () => {
    const next = !handRaised;
    setHandRaised(next);
    if (activeLiveId && user?.uid && user.uid !== 'guest-preview') {
      await efadoNexusApi.live.raiseHand(user, activeLiveId, next).catch(() => {});
    }
    onFeedback(next ? 'You raised your hand to speak.' : 'Hand lowered.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#071427] via-[#0A1D4E] to-[#06281F] text-white border border-emerald-400/30 shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Live Audio Room · Up to 1,000 listeners
            </p>
            <input
              type="text"
              value={roomTitle}
              onChange={(e) => setRoomTitle(e.target.value)}
              className="mt-1 bg-transparent border-b border-white/20 text-lg font-bold w-full focus:outline-none focus:border-amber-300"
            />
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Speakers Stage */}
        <div className="grid grid-cols-3 gap-3 py-2">
          {[
            { name: liveDoc?.hostName || userName || 'Host', role: activeLiveId ? 'Live Host' : 'Host', active: joined },
            { name: userName || 'You', role: handRaised ? 'Hand Raised' : muted ? 'Listener' : 'Speaking', active: joined && !muted },
            { name: raisedUsers[0] || 'Open Mic Seat', role: raisedUsers[0] ? 'Hand Raised' : 'Tap Raise Hand', active: Boolean(raisedUsers[0]) },
          ].map((sp, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-1.5">
              <div
                className={`w-14 h-14 rounded-full bg-gradient-to-br ${getAvatarGradient(sp.name)} flex items-center justify-center text-sm font-bold ${
                  sp.active ? 'ring-4 ring-emerald-400/80 shadow-lg shadow-emerald-500/30' : 'ring-2 ring-white/20'
                }`}
              >
                {getInitials(sp.name)}
              </div>
              <p className="text-xs font-semibold truncate w-full">{sp.name}</p>
              <span className="text-[10px] text-amber-200">{sp.role}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-300 bg-white/5 rounded-xl px-3 py-2">
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-400" />
            {joined ? `${listenerCount} active listener${listenerCount === 1 ? '' : 's'} (live)` : 'Ready to host or listen'}
          </span>
          <span className="text-amber-300 font-semibold">{activeLiveId ? 'LIVE' : 'Max 1,000'}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleJoinToggle()}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60 ${
              joined ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-[#1E7A46] hover:bg-[#176137] text-white'
            }`}
          >
            {busy ? 'Connecting...' : joined ? 'End / Leave Room' : 'Start / Join Voice Room'}
          </button>
          {joined && (
            <>
              <button
                type="button"
                onClick={handleToggleMute}
                className="py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-300" />}
                <span>{muted ? 'Unmute' : 'Mute'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleRaiseHand()}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                  handRaised ? 'bg-amber-400 text-[#0A1D4E]' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Hand className="w-4 h-4" />
                <span>{handRaised ? 'Raised' : 'Raise'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ===========================
 * 2. 60-SEC HD CIRCLE VIDEO RECORDER
 * =========================== */
export const CircleVideoRecorderModal: React.FC<{
  open: boolean;
  beautySettings?: BeautySettings;
  onOpenBeautySettings?: () => void;
  onPolishRecorded?: (blob: Blob, durationSec: number) => void;
  onClose: () => void;
  onSendVideo: (blob: Blob, durationSec: number) => Promise<void>;
  onFeedback: (msg: string) => void;
}> = ({ open, beautySettings, onOpenBeautySettings, onPolishRecorded, onClose, onSendVideo, onFeedback }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [sending, setSending] = useState(false);

  const cleanup = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
  };

  useEffect(() => {
    if (!open) {
      cleanup();
      setRecording(false);
      setElapsed(0);
      setRecordedBlob(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
    return cleanup;
  }, [open]);

  if (!open) return null;

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'video/webm' });
        setRecordedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        cleanup();
      };
      mr.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= 60) {
            mr.stop();
            setRecording(false);
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      onFeedback('Please allow camera and microphone access to record a circle video.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl space-y-4 text-center">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0A1D4E] inline-flex items-center gap-1.5">
            <Video className="w-4 h-4 text-[#1E7A46]" />
            60-Sec Circle Video Message
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-56 h-56 mx-auto rounded-full overflow-hidden ring-4 ring-emerald-500 shadow-xl bg-slate-900 flex items-center justify-center">
          {previewUrl ? (
            <video
              src={previewUrl}
              controls
              className="w-full h-full object-cover rounded-full"
              style={beautySettings?.enabled ? { filter: buildCssFilterString(beautySettings) } : undefined}
            />
          ) : (
            <video
              ref={videoRef}
              muted
              playsInline
              className="w-full h-full object-cover scale-x-[-1]"
              style={beautySettings?.enabled ? { filter: buildCssFilterString(beautySettings) } : undefined}
            />
          )}
          {beautySettings?.enabled && (
            <span className="absolute top-3 px-2 py-0.5 rounded-full bg-black/65 text-amber-300 text-[9px] font-bold inline-flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> AI Beauty ON
            </span>
          )}
          <span className="absolute bottom-2 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-xs font-bold tabular-nums">
            {elapsed}s / 60s
          </span>
        </div>

        {onOpenBeautySettings && (
          <button
            type="button"
            onClick={onOpenBeautySettings}
            className="mx-auto px-3 py-1.5 rounded-full bg-emerald-50 text-[#0A4D2E] border border-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-emerald-100"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{beautySettings?.enabled ? `Beauty Settings (${beautySettings.level})` : 'Open Beauty Settings'}</span>
          </button>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {!recordedBlob && !recording && (
            <button
              type="button"
              onClick={() => void startRecording()}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Start Recording
            </button>
          )}
          {recording && (
            <button
              type="button"
              onClick={stopRecording}
              className="px-5 py-2.5 rounded-xl bg-[#0A1D4E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Square className="w-4 h-4" />
              Stop
            </button>
          )}
          {recordedBlob && (
            <>
              <button
                type="button"
                onClick={() => {
                  setRecordedBlob(null);
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl('');
                  setElapsed(0);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-200 text-slate-900 text-xs font-bold cursor-pointer"
              >
                Retake
              </button>
              {onPolishRecorded && (
                <button
                  type="button"
                  onClick={() => {
                    const b = recordedBlob;
                    const dur = Math.max(1, elapsed);
                    onClose();
                    onPolishRecorded(b, dur);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0A4D2E] to-[#1E7A46] text-amber-300 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Polish with EFADO AI</span>
                </button>
              )}
              <button
                type="button"
                disabled={sending}
                onClick={async () => {
                  setSending(true);
                  try {
                    await onSendVideo(recordedBlob, Math.max(1, elapsed));
                    onClose();
                  } finally {
                    setSending(false);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-[#1E7A46] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{sending ? 'Sending...' : 'Send Circle'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ===========================
 * 3. SCHEDULED MESSAGES MODAL
 * =========================== */
export const ScheduledMessagesModal: React.FC<{
  open: boolean;
  roomId: string;
  roomName: string;
  draftText: string;
  items: ScheduledMessageItem[];
  onClose: () => void;
  onAdd: (item: ScheduledMessageItem) => void;
  onDelete: (id: string) => void;
}> = ({ open, roomId, roomName, draftText, items, onClose, onAdd, onDelete }) => {
  const defaultTomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }, [open]);

  const [text, setText] = useState(draftText);
  const [dateTime, setDateTime] = useState(defaultTomorrow);

  useEffect(() => {
    setText(draftText);
    setDateTime(defaultTomorrow);
  }, [draftText, defaultTomorrow, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0A1D4E] inline-flex items-center gap-1.5">
            <CalendarClock className="w-5 h-5 text-emerald-600" />
            Schedule Message
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600">To: <strong>{roomName}</strong></p>

        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message to send automatically..."
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() + 1);
              d.setHours(8, 0, 0, 0);
              setDateTime(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
            }}
            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#0A4D2E] text-xs font-semibold cursor-pointer"
          >
            8:00 AM Tomorrow
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date(Date.now() + 60 * 60 * 1000);
              setDateTime(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
            }}
            className="px-2.5 py-1 rounded-lg bg-sky-50 text-[#0F4C8C] text-xs font-semibold cursor-pointer"
          >
            In 1 Hour
          </button>
        </div>

        <input
          type="datetime-local"
          value={dateTime}
          onChange={(e) => setDateTime(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
        />

        <button
          type="button"
          onClick={() => {
            if (!text.trim()) return;
            const ms = Date.parse(dateTime);
            if (!Number.isFinite(ms)) return;
            onAdd({
              id: `sch_${Date.now()}`,
              roomId,
              roomName,
              content: text.trim(),
              sendAtMs: ms,
            });
            setText('');
          }}
          className="w-full py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold cursor-pointer"
        >
          Save Scheduled Message
        </button>

        {items.length > 0 && (
          <div className="pt-2 border-t space-y-2 max-h-40 overflow-y-auto">
            <p className="text-xs font-bold text-slate-700">Queued ({items.length})</p>
            {items.map((it) => (
              <div key={it.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{it.content}</p>
                  <p className="text-[11px] text-slate-500">
                    {it.roomName} · {new Date(it.sendAtMs).toLocaleString()}
                  </p>
                </div>
                <button type="button" onClick={() => onDelete(it.id)} className="text-rose-600 p-1 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ===========================
 * 4. AI VOICE CLONE NOTE (TYPE -> SEND AS VOICE)
 * =========================== */
export const VoiceCloneNoteModal: React.FC<{
  open: boolean;
  defaultText: string;
  defaultLang: NexusLanguageCode;
  onClose: () => void;
  onSendAudioDataUrl: (dataUrl: string, text: string) => Promise<void>;
  onFeedback: (msg: string) => void;
}> = ({ open, defaultText, defaultLang, onClose, onSendAudioDataUrl, onFeedback }) => {
  const [text, setText] = useState(defaultText);
  const [lang, setLang] = useState<NexusLanguageCode>(defaultLang);
  const [voice, setVoice] = useState('Kore');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [audioDataUrl, setAudioDataUrl] = useState('');

  useEffect(() => {
    setText(defaultText);
    setLang(defaultLang);
    setAudioDataUrl('');
  }, [defaultText, defaultLang, open]);

  if (!open) return null;

  const generateVoice = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const url = await efadoNexusApi.extra.synthesizeSpeech(text.trim(), lang, voice);
      setAudioDataUrl(url);
    } catch (err: any) {
      onFeedback(err?.message || 'Could not generate voice note right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0A1D4E] inline-flex items-center gap-1.5">
            <Volume2 className="w-5 h-5 text-indigo-600" />
            AI Voice Note (Type to Speech)
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type what you want spoken as a voice note..."
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
          Creator Vault Privacy: Your typed original stays private in your Vault only. Recipient hears only the voice note — no English text is sent.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <select value={lang} onChange={(e) => setLang(e.target.value as NexusLanguageCode)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
            <option value="english">English</option>
            <option value="pidgin">Pidgin</option>
            <option value="yoruba">Yorùbá</option>
            <option value="igbo">Igbo</option>
            <option value="hausa">Hausa</option>
            <option value="french">French</option>
          </select>
          <select value={voice} onChange={(e) => setVoice(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
            <option value="Kore">Kore (Warm)</option>
            <option value="Puck">Puck (Bright)</option>
            <option value="Charon">Charon (Deep)</option>
            <option value="Aoede">Aoede (Clear)</option>
          </select>
        </div>

        {audioDataUrl && (
          <audio src={audioDataUrl} controls className="w-full" />
        )}

        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading || !text.trim()}
            onClick={() => void generateVoice()}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
            <span>{loading ? 'Generating...' : 'Generate Voice'}</span>
          </button>
          {audioDataUrl && (
            <button
              type="button"
              disabled={sending}
              onClick={async () => {
                setSending(true);
                try {
                  await onSendAudioDataUrl(audioDataUrl, text.trim());
                  onClose();
                } finally {
                  setSending(false);
                }
              }}
              className="flex-1 py-2.5 rounded-xl bg-[#1E7A46] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send as Voice'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ===========================
 * 5. BUSINESS AUTO-REPLY SCHEDULER
 * =========================== */
export const BusinessAutoReplyModal: React.FC<{
  open: boolean;
  settings: BusinessAutoReplySettings;
  onClose: () => void;
  onSave: (next: BusinessAutoReplySettings) => void;
}> = ({ open, settings, onClose, onSave }) => {
  const [draft, setDraft] = useState<BusinessAutoReplySettings>(settings);
  useEffect(() => setDraft(settings), [settings, open]);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0A1D4E] inline-flex items-center gap-1.5">
            <Bot className="w-5 h-5 text-emerald-600" />
            Business Auto-Reply Scheduler
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <label className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold cursor-pointer">
          <span>Enable Smart Auto-Reply</span>
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
          />
        </label>

        <div className="space-y-2 text-xs">
          <label className="block font-bold text-slate-700">Welcome Message</label>
          <input
            value={draft.welcomeMessage}
            onChange={(e) => setDraft({ ...draft, welcomeMessage: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <label className="block font-bold text-slate-700">Away Message</label>
          <input
            value={draft.awayMessage}
            onChange={(e) => setDraft({ ...draft, awayMessage: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
          <label className="block font-bold text-slate-700">5-Minute Auto-Reply</label>
          <input
            value={draft.fiveMinReply}
            onChange={(e) => setDraft({ ...draft, fiveMinReply: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            onSave(draft);
            onClose();
          }}
          className="w-full py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold cursor-pointer"
        >
          Save Auto-Reply Settings
        </button>
      </div>
    </div>
  );
};

/* ===========================
 * 6. QUIZ & ASSIGNMENT CREATOR (SEMINAR / SCHOOL)
 * =========================== */
export const QuizAssignmentModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSendQuiz: (quiz: { question: string; options: string[]; correctIndex: number; topic: string }) => Promise<void>;
  onSendAssignment: (asgn: { title: string; instructions: string; dueDate: string }) => Promise<void>;
}> = ({ open, onClose, onSendQuiz, onSendAssignment }) => {
  const [mode, setMode] = useState<'QUIZ' | 'ASSIGNMENT'>('QUIZ');
  const [topic, setTopic] = useState('JAMB Quick Quiz');
  const [question, setQuestion] = useState('');
  const [opts, setOpts] = useState(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);

  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0A1D4E] inline-flex items-center gap-1.5">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
            Post Classroom Activity
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('QUIZ')}
            className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${mode === 'QUIZ' ? 'bg-[#0A4D2E] text-white' : 'text-slate-700'}`}
          >
            Inline Quiz
          </button>
          <button
            type="button"
            onClick={() => setMode('ASSIGNMENT')}
            className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${mode === 'ASSIGNMENT' ? 'bg-[#0F4C8C] text-white' : 'text-slate-700'}`}
          >
            Assignment
          </button>
        </div>

        {mode === 'QUIZ' ? (
          <div className="space-y-2 text-xs">
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic (e.g. English Concord)" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
            <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Quiz question..." className="w-full px-3 py-2 rounded-xl border border-slate-300" />
            {opts.map((val, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={correctIndex === idx}
                  onChange={() => setCorrectIndex(idx)}
                  aria-label={`Mark option ${idx + 1} correct`}
                />
                <input
                  value={val}
                  onChange={(e) => {
                    const next = [...opts];
                    next[idx] = e.target.value;
                    setOpts(next);
                  }}
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300"
                />
              </div>
            ))}
            <button
              type="button"
              disabled={busy || !question.trim() || opts.filter((o) => o.trim()).length < 2}
              onClick={async () => {
                setBusy(true);
                try {
                  await onSendQuiz({ question: question.trim(), options: opts.map((o) => o.trim()).filter(Boolean), correctIndex, topic: topic.trim() || 'Quiz' });
                  setQuestion('');
                  setOpts(['', '', '', '']);
                  onClose();
                } finally {
                  setBusy(false);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-[#0A4D2E] text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Posting...' : 'Post Quiz to Chat'}
            </button>
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Assignment title..." className="w-full px-3 py-2 rounded-xl border border-slate-300" />
            <textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Instructions for students..." className="w-full px-3 py-2 rounded-xl border border-slate-300" />
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
            <button
              type="button"
              disabled={busy || !title.trim()}
              onClick={async () => {
                setBusy(true);
                try {
                  await onSendAssignment({ title: title.trim(), instructions: instructions.trim(), dueDate });
                  setTitle('');
                  setInstructions('');
                  setDueDate('');
                  onClose();
                } finally {
                  setBusy(false);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-[#0F4C8C] text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Posting...' : 'Post Assignment to Chat'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ===========================
 * 7. MEMBER PROFILE + QR CODE MODAL
 * =========================== */
export const MemberProfileQrModal: React.FC<{
  open: boolean;
  name: string;
  subtitle: string;
  roomId: string;
  verified?: boolean;
  onClose: () => void;
  onFeedback: (msg: string) => void;
}> = ({ open, name, subtitle, roomId, verified, onClose, onFeedback }) => {
  const qrCells = useMemo(() => {
    const size = 15;
    const cells: boolean[] = [];
    const seed = `${roomId}:${name}`;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isFinder = (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);
        if (isFinder) {
          cells.push(true);
        } else {
          hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
          cells.push((Math.abs(hash) % 3) !== 0);
        }
      }
    }
    return { size, cells };
  }, [roomId, name]);

  if (!open) return null;

  const inviteLink = `${window.location.origin}/hub/nexus-hub/connect?room=${roomId}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl overflow-hidden bg-white shadow-2xl">
        <div className="h-24 bg-gradient-to-r from-[#0A4D2E] via-[#1E7A46] to-[#D4A017] relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/30 text-white hover:bg-black/50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 pb-6 -mt-10 text-center space-y-3">
          <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-br ${getAvatarGradient(roomId)} text-white flex items-center justify-center text-2xl font-bold ring-4 ring-white shadow-lg`}>
            {getInitials(name)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0A1D4E] inline-flex items-center gap-1 justify-center">
              <span>{name}</span>
              {verified && <BadgeCheck className="w-5 h-5 text-sky-500" />}
            </h3>
            <p className="text-xs text-slate-600">{subtitle}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 inline-flex flex-col items-center gap-2">
            <svg width="135" height="135" viewBox={`0 0 ${qrCells.size} ${qrCells.size}`} className="bg-white p-1.5 rounded-lg border border-slate-200">
              {qrCells.cells.map((filled, idx) =>
                filled ? (
                  <rect
                    key={idx}
                    x={idx % qrCells.size}
                    y={Math.floor(idx / qrCells.size)}
                    width="0.92"
                    height="0.92"
                    rx="0.15"
                    fill="#0A1D4E"
                  />
                ) : null
              )}
            </svg>
            <p className="text-[11px] font-semibold text-slate-600 inline-flex items-center gap-1">
              <QrCode className="w-3.5 h-3.5 text-emerald-600" />
              Scan or share to join chat
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(inviteLink).catch(() => {});
              onFeedback('Invite link copied!');
            }}
            className="w-full py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            Copy Friend / Group Invite Link
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===========================
 * 8. STATUS / STORY VIEWER MODAL
 * =========================== */
export const StatusViewerModal: React.FC<{
  status: any | null;
  onClose: () => void;
  onReact: (emoji: string) => void;
  onReplyInChat: (replyText: string) => void;
}> = ({ status, onClose, onReact, onReplyInChat }) => {
  const [reply, setReply] = useState('');
  const [pollChoice, setPollChoice] = useState<number | null>(null);
  if (!status) return null;

  const bg = status.bgCss || 'linear-gradient(135deg,#0A4D2E,#0A1D4E)';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-white/15 flex flex-col text-white" style={{ background: bg }}>
        <div className="p-4 flex items-center justify-between bg-black/25">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${getAvatarGradient(status.ownerName || status.id)} flex items-center justify-center text-xs font-bold ring-2 ring-amber-300`}>
              {getInitials(status.ownerName || 'EF')}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{status.ownerName || 'EFADO Member'}</p>
              {status.musicTag && (
                <p className="text-[10px] text-amber-200 inline-flex items-center gap-1 truncate">
                  <Music2 className="w-3 h-3" /> {status.musicTag}
                </p>
              )}
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 min-h-[280px] flex flex-col items-center justify-center gap-4 text-center">
          {status.kind === 'PHOTO' && status.mediaUrl && (
            <img src={status.mediaUrl} alt="Status" className="max-h-56 rounded-2xl object-cover shadow-lg" />
          )}
          {status.kind === 'VIDEO' && status.mediaUrl && (
            <video src={status.mediaUrl} controls className="max-h-56 rounded-2xl bg-black" />
          )}
          {status.kind === 'VOICE' && status.mediaUrl && (
            <audio src={status.mediaUrl} controls className="w-full" />
          )}
          <p className="text-base font-semibold leading-relaxed">{status.text}</p>

          {status.pollQuestion && Array.isArray(status.pollOptions) && status.pollOptions.length > 0 && (
            <div className="w-full p-3 rounded-2xl bg-black/30 space-y-2 text-left">
              <p className="text-xs font-bold">{status.pollQuestion}</p>
              {status.pollOptions.map((opt: string, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPollChoice(idx)}
                  className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer ${
                    pollChoice === idx ? 'bg-amber-400 text-[#0A1D4E]' : 'bg-white/15 hover:bg-white/25'
                  }`}
                >
                  <span>{opt}</span>
                  {pollChoice === idx && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 bg-black/30 space-y-2.5">
          <div className="flex items-center justify-center gap-3 text-lg">
            {['❤️', '🔥', '👏', '😂', '🙏'].map((emo) => (
              <button
                key={emo}
                type="button"
                onClick={() => onReact(emo)}
                className="hover:scale-125 transition-transform cursor-pointer"
              >
                {emo}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!reply.trim()) return;
              onReplyInChat(reply.trim());
              setReply('');
              onClose();
            }}
            className="flex gap-2"
          >
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Reply to status in chat..."
              className="flex-1 px-3 py-2 rounded-xl bg-white/15 text-white placeholder:text-white/70 text-xs focus:outline-none"
            />
            <button type="submit" className="px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold cursor-pointer">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
