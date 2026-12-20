import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Languages, Loader2, Pause, Play } from 'lucide-react';
import { efadoNexusApi, type NexusLanguageCode } from '../../services/efadoNexusApi';

const LANG_OPTIONS: Array<{ code: NexusLanguageCode; label: string }> = [
  { code: 'english', label: 'EN' },
  { code: 'pidgin', label: 'Pidgin' },
  { code: 'yoruba', label: 'Yorùbá' },
  { code: 'igbo', label: 'Igbo' },
  { code: 'hausa', label: 'Hausa' },
  { code: 'french', label: 'French' },
  { code: 'spanish', label: 'Spanish' },
  { code: 'arabic', label: 'Arabic' },
  { code: 'portuguese', label: 'Portuguese' },
];

const SPEEDS = [1, 1.5, 2] as const;

function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function buildDeterministicBars(seed: string, count = 24): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (i + 17), 16777619);
    const pct = 28 + (Math.abs(h) % 72);
    bars.push(pct);
  }
  return bars;
}

interface NexusVoicePlayerProps {
  messageId: string;
  audioUrl: string;
  durationHint?: number;
  initialTranscript?: string | null;
  mimeType?: string;
  isMine: boolean;
  defaultLang?: NexusLanguageCode;
  onSaveTranscript?: (msgId: string, transcript: string, language: string) => void;
  onError?: (msg: string) => void;
}

export const NexusVoicePlayer: React.FC<NexusVoicePlayerProps> = ({
  messageId,
  audioUrl,
  durationHint = 0,
  initialTranscript,
  mimeType,
  isMine,
  defaultLang = 'english',
  onSaveTranscript,
  onError,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationHint || 0);
  const [transcript, setTranscript] = useState<string>(initialTranscript || '');
  const [selectedLang, setSelectedLang] = useState<NexusLanguageCode>(defaultLang);
  const [converting, setConverting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const bars = useMemo(() => buildDeterministicBars(messageId || audioUrl, 24), [messageId, audioUrl]);

  useEffect(() => {
    if (initialTranscript && !transcript) {
      setTranscript(initialTranscript);
    }
  }, [initialTranscript, transcript]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = SPEEDS[speedIdx];
  }, [speedIdx]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setLocalError(null);
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      audio.playbackRate = SPEEDS[speedIdx];
      await audio.play();
      setPlaying(true);
    } catch {
      setLocalError('Could not play this voice note on your device.');
    }
  };

  const handleCycleSpeed = () => {
    setSpeedIdx((i) => (i + 1) % SPEEDS.length);
  };

  const handleSeek = (barIndex: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const ratio = (barIndex + 0.5) / bars.length;
    audio.currentTime = Math.max(0, Math.min(duration, ratio * duration));
    setCurrentTime(audio.currentTime);
  };

  const handleConvertToText = async (overrideLang?: NexusLanguageCode) => {
    const lang = overrideLang || selectedLang;
    setConverting(true);
    setLocalError(null);
    try {
      const isDataUrl = audioUrl.startsWith('data:');
      const result = await efadoNexusApi.extra.transcribeVoice({
        audioBase64: isDataUrl ? audioUrl : undefined,
        audioUrl: isDataUrl ? undefined : audioUrl,
        mimeType: mimeType || (isDataUrl ? audioUrl.slice(5).split(';')[0] : 'audio/webm'),
        targetLanguage: lang,
        forceTranslate: lang !== 'english',
      });
      setTranscript(result);
      onSaveTranscript?.(messageId, result, lang);
    } catch (err: any) {
      const msg = err?.message || 'Voice-to-text conversion failed. Please try again.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setConverting(false);
    }
  };

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="space-y-1.5 min-w-[230px] max-w-[300px]">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = (e.currentTarget as HTMLAudioElement).duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime((e.currentTarget as HTMLAudioElement).currentTime);
        }}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      {/* Waveform Row */}
      <div
        className={`flex items-center gap-2 px-2.5 py-2 rounded-2xl ${
          isMine ? 'bg-emerald-800/70' : 'bg-emerald-50 border border-emerald-200'
        }`}
      >
        <button
          type="button"
          onClick={() => void togglePlay()}
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95 ${
            isMine ? 'bg-white text-[#1E7A46]' : 'bg-[#1E7A46] text-white'
          }`}
          aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <div className="flex-1 flex flex-col gap-1 min-w-0">
          <div className="flex items-end gap-[2px] h-7" role="group" aria-label="Voice waveform">
            {bars.map((pct, idx) => {
              const barPos = (idx + 1) / bars.length;
              const filled = barPos <= progressRatio;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSeek(idx)}
                  className={`flex-1 rounded-full transition-colors cursor-pointer ${
                    filled
                      ? isMine
                        ? 'bg-[#FDE047]'
                        : 'bg-[#1E7A46]'
                      : isMine
                        ? 'bg-white/35'
                        : 'bg-emerald-300'
                  }`}
                  style={{ height: `${Math.max(20, pct)}%` }}
                  aria-label={`Jump to ${Math.round(barPos * 100)}%`}
                />
              );
            })}
          </div>
          <div className={`flex items-center justify-between text-[10px] font-bold ${isMine ? 'text-emerald-100' : 'text-slate-600'}`}>
            <span className="tabular-nums">{playing ? formatDuration(currentTime) : formatDuration(duration)}</span>
            <button
              type="button"
              onClick={handleCycleSpeed}
              className={`px-1.5 py-0.5 rounded-md font-black cursor-pointer ${
                isMine ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-emerald-200 text-[#0A4D2E] hover:bg-emerald-300'
              }`}
              title="Playback speed"
            >
              {SPEEDS[speedIdx]}x
            </button>
          </div>
        </div>
      </div>

      {/* Convert to Text Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={converting}
          onClick={() => void handleConvertToText()}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer disabled:opacity-60 ${
            isMine
              ? 'bg-white/20 text-white hover:bg-white/30'
              : 'bg-sky-100 text-[#0F4C8C] hover:bg-sky-200'
          }`}
        >
          {converting ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
          <span>{converting ? 'Converting...' : transcript ? 'Re-convert' : 'Convert to Text'}</span>
        </button>

        <div className="inline-flex items-center gap-0.5">
          <Languages className={`w-3 h-3 ${isMine ? 'text-emerald-100' : 'text-[#0F4C8C]'}`} />
          <select
            value={selectedLang}
            onChange={(e) => {
              const next = e.target.value as NexusLanguageCode;
              setSelectedLang(next);
              if (transcript) {
                void handleConvertToText(next);
              }
            }}
            className="px-1.5 py-0.5 rounded-md bg-white text-[#111111] border border-slate-200 text-[10px] font-bold"
            aria-label="Voice transcript language"
          >
            {LANG_OPTIONS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {localError && (
        <p className={`text-[10px] font-bold ${isMine ? 'text-amber-200' : 'text-rose-600'}`}>{localError}</p>
      )}

      {transcript && (
        <div
          className={`text-[11px] leading-snug p-2 rounded-xl border ${
            isMine
              ? 'bg-emerald-900/60 border-emerald-400/40 text-emerald-50'
              : 'bg-white border-emerald-200 text-slate-800'
          }`}
        >
          <span className="font-black uppercase text-[9px] tracking-wider opacity-75 block mb-0.5">
            Transcript ({LANG_OPTIONS.find((l) => l.code === selectedLang)?.label || 'Auto'})
          </span>
          {transcript}
        </div>
      )}
    </div>
  );
};
