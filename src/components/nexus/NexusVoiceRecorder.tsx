import React, { useEffect, useRef, useState } from 'react';
import { Lock, Mic, Pause, Play, Send, Trash2 } from 'lucide-react';

export interface RecordedVoiceNote {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  fileName: string;
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch {}
  }
  return '';
}

function mimeToExt(mime: string): string {
  const m = mime.toLowerCase();
  if (m.includes('mp4') || m.includes('m4a')) return 'm4a';
  if (m.includes('ogg')) return 'ogg';
  if (m.includes('wav')) return 'wav';
  return 'webm';
}

interface NexusVoiceRecorderProps {
  disabled?: boolean;
  onSendVoiceNote: (note: RecordedVoiceNote) => void | Promise<void>;
  onRecordingStateChange?: (recording: boolean) => void;
  onError?: (msg: string) => void;
}

export const NexusVoiceRecorder: React.FC<NexusVoiceRecorderProps> = ({
  disabled,
  onSendVoiceNote,
  onRecordingStateChange,
  onError,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [cancelHint, setCancelHint] = useState(false);
  const [levelPct, setLevelPct] = useState(18);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mimeRef = useRef<string>('audio/webm');
  const canceledRef = useRef(false);
  const secondsRef = useRef(0);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const lockedRef = useRef(false);
  const holdingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    secondsRef.current = seconds;
  }, [seconds]);

  useEffect(() => {
    if (!isRecording || isPaused) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording, isPaused]);

  const cleanupMedia = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      audioCtxRef.current?.close().catch(() => {});
    } catch {}
    audioCtxRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
    setIsRecording(false);
    setIsLocked(false);
    setIsPaused(false);
    setCancelHint(false);
    setLevelPct(18);
    lockedRef.current = false;
    holdingRef.current = false;
    onRecordingStateChange?.(false);
  };

  useEffect(() => {
    return () => {
      canceledRef.current = true;
      try {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
      } catch {}
      cleanupMedia();
    };
  }, []);

  const startRecording = async () => {
    if (disabled || isRecording) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError?.('Voice recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      chunksRef.current = [];
      canceledRef.current = false;
      setSeconds(0);
      secondsRef.current = 0;

      const preferred = pickSupportedAudioMime();
      const recorder = preferred
        ? new MediaRecorder(stream, { mimeType: preferred, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream);

      const actualMime = (recorder.mimeType || preferred || 'audio/webm').split(';')[0];
      mimeRef.current = actualMime;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const wasCanceled = canceledRef.current;
        const dur = Math.max(1, secondsRef.current);
        const rawMime = mimeRef.current || 'audio/webm';
        const blobs = [...chunksRef.current];
        cleanupMedia();
        if (wasCanceled || blobs.length === 0) return;
        const blob = new Blob(blobs, { type: rawMime });
        if (blob.size < 400) {
          onError?.('Voice note was too short. Hold the mic button and speak clearly.');
          return;
        }
        const ext = mimeToExt(rawMime);
        void onSendVoiceNote({
          blob,
          mimeType: rawMime,
          durationSec: dur,
          fileName: `efado-voice-${Date.now()}.${ext}`,
        });
      };

      // Live audio level meter (best-effort)
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!recorderRef.current) return;
            analyser.getByteFrequencyData(data);
            const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
            setLevelPct(Math.max(15, Math.min(100, Math.round((avg / 140) * 100))));
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {}

      recorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      onRecordingStateChange?.(true);
    } catch {
      cleanupMedia();
      onError?.('Please allow microphone access on your device to record a voice note.');
    }
  };

  const stopAndSend = () => {
    canceledRef.current = false;
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        cleanupMedia();
      }
    } else {
      cleanupMedia();
    }
  };

  const cancelRecording = () => {
    canceledRef.current = true;
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        cleanupMedia();
      }
    } else {
      cleanupMedia();
    }
  };

  const togglePause = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    try {
      if (rec.state === 'recording') {
        rec.pause();
        setIsPaused(true);
      } else if (rec.state === 'paused') {
        rec.resume();
        setIsPaused(false);
      }
    } catch {}
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    holdingRef.current = true;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    void startRecording();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!holdingRef.current || lockedRef.current) return;
    const dx = startXRef.current !== null ? e.clientX - startXRef.current : 0;
    const dy = startYRef.current !== null ? e.clientY - startYRef.current : 0;
    setCancelHint(dx < -55);
    if (dy < -55) {
      lockedRef.current = true;
      setIsLocked(true);
      setCancelHint(false);
    }
  };

  const handlePointerUp = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    if (lockedRef.current) return;
    if (cancelHint) {
      cancelRecording();
    } else {
      stopAndSend();
    }
  };

  const fmtTime = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  if (isRecording) {
    return (
      <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border-2 border-rose-300 shadow-sm">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse shrink-0" />
        <span className="font-mono text-xs font-black text-rose-800 tabular-nums">{fmtTime}</span>
        <div className="w-12 h-2 rounded-full bg-rose-200 overflow-hidden shrink-0">
          <div className="h-full bg-rose-600 transition-all duration-75" style={{ width: `${levelPct}%` }} />
        </div>

        {isLocked ? (
          <>
            <button
              type="button"
              onClick={togglePause}
              className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-800 hover:bg-rose-100 cursor-pointer"
              title={isPaused ? 'Resume recording' : 'Pause recording'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={cancelRecording}
              className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 cursor-pointer"
              title="Cancel voice note"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={stopAndSend}
              className="px-2.5 py-1.5 rounded-lg bg-[#1E7A46] hover:bg-[#166534] text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </>
        ) : (
          <>
            <span className="text-[11px] font-bold text-rose-700">
              {cancelHint ? 'Release to cancel' : '← Swipe cancel · ↑ Lock'}
            </span>
            <button
              type="button"
              onClick={() => {
                lockedRef.current = true;
                setIsLocked(true);
              }}
              className="p-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer"
              title="Lock to record long"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={cancelRecording}
              className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 cursor-pointer"
              title="Cancel"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={stopAndSend}
              className="px-2.5 py-1.5 rounded-lg bg-[#1E7A46] text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        if (holdingRef.current && !lockedRef.current) cancelRecording();
      }}
      onClick={(e) => {
        // Fallback for keyboard Enter/Space activation
        if (e.detail === 0) void startRecording();
      }}
      title="Hold to record, release to send, swipe left to cancel, slide up to lock"
      className="min-h-[44px] px-3 py-2 rounded-xl bg-[#1E7A46] hover:bg-[#166534] text-white font-extrabold text-xs flex items-center gap-1.5 select-none touch-none shadow cursor-pointer disabled:opacity-50"
    >
      <Mic className="w-4 h-4" />
      <span>Voice</span>
    </button>
  );
};
