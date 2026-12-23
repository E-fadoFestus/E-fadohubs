import React, { useEffect, useState } from 'react';
import { Eye, Loader2, Shield, Volume2, X } from 'lucide-react';
import { efadoNexusApi, type NexusLanguageCode } from '../../services/efadoNexusApi';
import { RECIPIENT_PREPARING_PLACEHOLDER } from '../../services/creatorVaultService';

interface TestAsRecipientModalProps {
  open: boolean;
  recipientName: string;
  draftText: string;
  sourceLanguage: NexusLanguageCode;
  targetLanguage: 'off' | NexusLanguageCode;
  polishedMediaUrl?: string | null;
  polishedMediaKind?: 'image' | 'voice' | 'video' | null;
  onClose: () => void;
}

export const TestAsRecipientModal: React.FC<TestAsRecipientModalProps> = ({
  open,
  recipientName,
  draftText,
  sourceLanguage,
  targetLanguage,
  polishedMediaUrl,
  polishedMediaKind,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [sourceBadge, setSourceBadge] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [audioNote, setAudioNote] = useState('');

  useEffect(() => {
    if (!open) return;
    setAudioUrl('');
    setAudioNote('');
    const clean = draftText.trim();
    if (!clean) {
      setPreviewText('');
      setSourceBadge('');
      return;
    }
    if (targetLanguage === 'off' || targetLanguage === sourceLanguage) {
      setPreviewText(clean);
      setSourceBadge('Direct message (same language)');
      return;
    }
    setLoading(true);
    void efadoNexusApi.extra
      .processCreatorVault({
        mode: 'translate',
        text: clean,
        sourceLanguage,
        targetLanguage,
      })
      .then((res) => {
        if (res.success && res.deliveredText) {
          setPreviewText(res.deliveredText);
          setSourceBadge(
            res.source === 'local_dictionary'
              ? 'Local Dictionary (Instant · Offline)'
              : res.source === 'cache' || res.cached
                ? 'Permanent Cache (0 Quota Used)'
                : res.source === 'same_language' || res.skipped
                  ? 'Same Language'
                  : 'Translated via Gemini AI'
          );
        } else {
          setPreviewText(clean);
          setSourceBadge((res as any)?.message || 'Translation unavailable, sent as original');
        }
      })
      .finally(() => setLoading(false));
  }, [open, draftText, sourceLanguage, targetLanguage]);

  if (!open) return null;

  const handleHearRecipientVoice = async () => {
    if (!previewText || previewText === RECIPIENT_PREPARING_PLACEHOLDER) return;
    setLoadingAudio(true);
    setAudioNote('');
    try {
      const lang: NexusLanguageCode = targetLanguage !== 'off' ? targetLanguage : sourceLanguage;
      const url = await efadoNexusApi.extra.synthesizeSpeech(previewText, lang);
      setAudioUrl(url);
    } catch {
      // Fall back to device speech synthesis for preview only
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(previewText));
        setAudioNote('AI voice resting — previewed with device voice reader.');
      } else {
        setAudioNote('AI voice is resting right now.');
      }
    } finally {
      setLoadingAudio(false);
    }
  };

  return (
    <div className="nexus-root fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-emerald-200 overflow-hidden">
        <div className="px-5 py-4 bg-[#0A4D2E] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-sm font-black">Test As {recipientName || 'Recipient'}</h3>
              <p className="text-[10px] text-emerald-100">Preview only — nothing is sent</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-slate-50">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0A4D2E]">
            <Shield className="w-3.5 h-3.5" />
            <span>Exact view on {recipientName || 'Recipient'}&apos;s phone (NO original shown)</span>
          </div>

          <div className="flex justify-start">
            <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-white border border-slate-200 shadow-sm px-4 py-3 space-y-2">
              {loading ? (
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A4D2E]" />
                  <span>Preparing recipient view...</span>
                </div>
              ) : previewText ? (
                <>
                  <p className={`text-sm ${previewText === RECIPIENT_PREPARING_PLACEHOLDER ? 'italic text-slate-500' : 'text-slate-900 font-medium whitespace-pre-wrap'}`}>
                    {previewText}
                  </p>
                  {sourceBadge && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-[#0A4D2E]">
                      {sourceBadge}
                    </span>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-500 italic">Type a message in chat first to preview how {recipientName || 'Recipient'} sees it.</p>
              )}

              {polishedMediaUrl && polishedMediaKind === 'image' && (
                <img src={polishedMediaUrl} alt="Polished preview" className="max-h-48 rounded-xl object-cover" />
              )}
              {polishedMediaUrl && polishedMediaKind === 'voice' && (
                <audio src={polishedMediaUrl} controls className="w-full h-9" />
              )}
              {polishedMediaUrl && polishedMediaKind === 'video' && (
                <video src={polishedMediaUrl} controls className="max-h-48 rounded-xl" />
              )}
            </div>
          </div>

          {previewText && previewText !== RECIPIENT_PREPARING_PLACEHOLDER && (
            <div className="space-y-2">
              <button
                type="button"
                disabled={loadingAudio}
                onClick={() => void handleHearRecipientVoice()}
                className="w-full py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {loadingAudio ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                <span>Hear Recipient Voice Preview</span>
              </button>
              {audioUrl && <audio src={audioUrl} controls className="w-full h-9" />}
              {audioNote && <p className="text-[11px] text-amber-800 font-semibold text-center">{audioNote}</p>}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-bold cursor-pointer"
          >
            Back to Compose
          </button>
        </div>
      </div>
    </div>
  );
};
