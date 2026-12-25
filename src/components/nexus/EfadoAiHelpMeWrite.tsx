import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { requestEfadoAiHelpMeWrite } from '../../services/efadoAiService';

export interface EfadoAiHelpMeWriteProps {
  userId: string;
  draftText: string;
  onUseSuggestion: (polishedText: string) => void;
}

/**
 * Inline "✨ Help me write" assistant button for Nexus Hub Create Post composers.
 * Always shows a preview with "Use this" and "Keep mine" — NEVER auto-posts.
 */
export const EfadoAiHelpMeWrite: React.FC<EfadoAiHelpMeWriteProps> = ({
  userId,
  draftText,
  onUseSuggestion,
}) => {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'info' | 'warning' | 'error'; text: string } | null>(null);

  const handleClick = async () => {
    const clean = draftText.trim();
    if (!clean) {
      setNotice({ type: 'info', text: 'Type a rough post first, then tap "Help me write".' });
      return;
    }
    setLoading(true);
    setNotice(null);
    setPreview(null);
    const res = await requestEfadoAiHelpMeWrite({ userId, text: clean });
    setLoading(false);

    if (res.ok && res.reply) {
      setPreview(res.reply);
      setNotice({
        type: 'info',
        text: `EFADO AI polished your post (${res.remainingToday} free question${res.remainingToday === 1 ? '' : 's'} left today).`,
      });
    } else if (res.limitReached) {
      setNotice({ type: 'warning', text: res.reply });
    } else {
      setNotice({ type: 'warning', text: res.reply });
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleClick}
          disabled={loading}
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#4F46E5] text-[#312E81] text-[14px] font-bold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#4F46E5]" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#4F46E5]" />
          )}
          <span>{loading ? 'Polishing...' : '✨ Help me write'}</span>
        </button>
      </div>

      {notice && (
        <div
          className={`p-3 rounded-[12px] text-[14px] font-semibold border ${
            notice.type === 'warning'
              ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]'
              : notice.type === 'error'
                ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
                : 'bg-[#DBEAFE] border-[#93C5FD] text-[#1E40AF]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {preview && (
        <div className="p-4 rounded-[12px] bg-[#FFFFFF] border-2 border-[#4F46E5] shadow-md space-y-3">
          <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#4F46E5]">
            <Sparkles className="w-4 h-4" />
            <span>EFADO AI Suggestion (not posted yet)</span>
          </div>
          <p className="text-[15px] font-medium text-[#111111] whitespace-pre-wrap leading-relaxed bg-[#F8F9FB] p-3 rounded-[10px] border border-[#E5E7EB]">
            {preview}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onUseSuggestion(preview);
                setPreview(null);
                setNotice({ type: 'info', text: 'Suggestion placed in your post box. Review it and tap Publish when ready.' });
              }}
              className="min-h-[48px] px-5 py-2.5 rounded-[12px] bg-[#4F46E5] hover:bg-[#4338CA] text-[#FFFFFF] text-[15px] font-bold cursor-pointer"
            >
              Use this
            </button>
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                setNotice(null);
              }}
              className="min-h-[48px] px-5 py-2.5 rounded-[12px] bg-[#111111] hover:bg-[#222222] text-[#FFFFFF] text-[15px] font-bold cursor-pointer"
            >
              Keep mine
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
