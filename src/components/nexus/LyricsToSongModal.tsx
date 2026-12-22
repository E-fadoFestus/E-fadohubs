import React, { useEffect, useState } from 'react';
import { Loader2, Music2, Send, Shield, X } from 'lucide-react';
import type { NexusLanguageCode } from '../../services/efadoNexusApi';
import {
  generateSongFromLyrics,
  type GenericVoiceId,
  type SongStyle,
} from './nexusLyricsToSong';

interface LyricsToSongModalProps {
  open: boolean;
  defaultLyrics: string;
  defaultLang: NexusLanguageCode;
  onClose: () => void;
  onSendSong: (wavBlob: Blob, originalLyrics: string, style: SongStyle, durationSec: number) => Promise<void>;
  onFeedback: (msg: string) => void;
}

export const LyricsToSongModal: React.FC<LyricsToSongModalProps> = ({
  open,
  defaultLyrics,
  defaultLang,
  onClose,
  onSendSong,
  onFeedback,
}) => {
  const [lyrics, setLyrics] = useState(defaultLyrics);
  const [style, setStyle] = useState<SongStyle>('afrobeats');
  const [voice, setVoice] = useState<GenericVoiceId>('Kore');
  const [lang, setLang] = useState<NexusLanguageCode>(defaultLang);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [songBlob, setSongBlob] = useState<Blob | null>(null);
  const [durationSec, setDurationSec] = useState(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    setLyrics(defaultLyrics);
    setLang(defaultLang);
    setSongBlob(null);
    setNote('');
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return '';
    });
  }, [defaultLyrics, defaultLang, open]);

  if (!open) return null;

  const handleGenerate = async () => {
    if (!lyrics.trim()) return;
    setGenerating(true);
    setNote('');
    try {
      const result = await generateSongFromLyrics({
        lyrics: lyrics.trim(),
        style,
        voice,
        language: lang,
      });
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return result.previewUrl;
      });
      setSongBlob(result.wavBlob);
      setDurationSec(result.durationSec);
      setNote(result.note);
    } catch (err: any) {
      onFeedback(err?.message || 'Could not create song right now.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-[#0A1D4E] inline-flex items-center gap-2">
            <Music2 className="w-5 h-5 text-purple-600" />
            Lyrics → Song (Generic AI Voice)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Close Lyrics to Song"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <textarea
          rows={4}
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          placeholder="Write your rough song lyrics here... (never shown to recipient!)"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />

        <p className="text-[11px] font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-start gap-1.5">
          <Shield className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#0A4D2E]" />
          <span>Your original stays private with you. Recipient hears ONLY the song — never your written lyrics.</span>
        </p>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value as SongStyle)}
            className="px-2 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          >
            <option value="afrobeats">Afrobeats</option>
            <option value="gospel">Gospel</option>
            <option value="highlife">Highlife</option>
            <option value="acoustic">Acoustic</option>
          </select>
          <select
            value={voice}
            onChange={(e) => setVoice(e.target.value as GenericVoiceId)}
            className="px-2 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          >
            <option value="Kore">Warm Voice</option>
            <option value="Puck">Bright Voice</option>
            <option value="Charon">Deep Voice</option>
            <option value="Aoede">Clear Voice</option>
          </select>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as NexusLanguageCode)}
            className="px-2 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          >
            <option value="english">English</option>
            <option value="pidgin">Pidgin</option>
            <option value="yoruba">Yorùbá</option>
            <option value="igbo">Igbo</option>
            <option value="hausa">Hausa</option>
          </select>
        </div>

        {previewUrl && <audio src={previewUrl} controls className="w-full" />}
        {note && <p className="text-[11px] font-semibold text-indigo-800 bg-indigo-50 rounded-xl px-3 py-2">{note}</p>}

        <div className="flex gap-2">
          <button
            type="button"
            disabled={generating || !lyrics.trim()}
            onClick={() => void handleGenerate()}
            className="flex-1 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Music2 className="w-4 h-4" />}
            <span>{generating ? 'Creating Song...' : 'Create Song'}</span>
          </button>

          {songBlob && (
            <button
              type="button"
              disabled={sending}
              onClick={async () => {
                setSending(true);
                try {
                  await onSendSong(songBlob, lyrics.trim(), style, durationSec);
                  onClose();
                } finally {
                  setSending(false);
                }
              }}
              className="flex-1 py-2.5 rounded-xl bg-[#1E7A46] hover:bg-[#155E35] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send Song Only'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
