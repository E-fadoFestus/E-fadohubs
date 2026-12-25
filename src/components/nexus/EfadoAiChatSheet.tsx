import React, { useEffect, useRef, useState } from 'react';
import { MoreVertical, Send, Sparkles, Trash2, X } from 'lucide-react';
import {
  EFADO_AI_DAILY_LIMIT,
  EFADO_AI_LIMIT_MESSAGE,
  type EfadoAiMessage,
  clearEfadoAiHistory,
  getEfadoAiStatus,
  loadEfadoAiHistory,
  saveEfadoAiMessage,
  sendEfadoAiChat,
} from '../../services/efadoAiService';

export interface EfadoAiChatSheetProps {
  open: boolean;
  userId: string;
  userName?: string;
  onClose: () => void;
}

const QUICK_PROMPTS: Array<{ label: string; prompt: string }> = [
  { label: 'Write a post', prompt: 'Help me write a short friendly post to welcome people to my shop in Bonny.' },
  { label: 'Translate for me', prompt: 'Translate "good morning" to Yoruba' },
  { label: 'Explain something', prompt: 'Explain photosynthesis simply like a Nigerian teacher.' },
  { label: 'Business idea', prompt: 'Give me 3 small business ideas I can start in Bonny, Rivers State.' },
];

function formatSimpleText(text: string): React.ReactNode {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#111111]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Lazily loaded bottom-sheet chat for EFADO AI Assistant.
 * Slides up to 85% height without navigating away from Nexus Hub.
 */
export const EfadoAiChatSheet: React.FC<EfadoAiChatSheetProps> = ({
  open,
  userId,
  userName,
  onClose,
}) => {
  const [messages, setMessages] = useState<EfadoAiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [remainingToday, setRemainingToday] = useState<number>(EFADO_AI_DAILY_LIMIT);
  const [limitReached, setLimitReached] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Preserve exact background scroll position while bottom-sheet is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Load history + remaining quota when opened
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingHistory(true);
    setMenuOpen(false);
    Promise.all([loadEfadoAiHistory(userId), getEfadoAiStatus(userId)])
      .then(([hist, status]) => {
        if (cancelled) return;
        setMessages(hist);
        setRemainingToday(status.remainingToday);
        setLimitReached(status.limitReached);
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, open]);

  if (!open) return null;

  const handleSend = async (overrideText?: string) => {
    const clean = String(overrideText ?? input).trim();
    if (!clean || sending) return;
    setInput('');
    setMenuOpen(false);

    const userMsg = await saveEfadoAiMessage(userId, {
      role: 'user',
      text: clean,
      createdAtMs: Date.now(),
    });
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    const res = await sendEfadoAiChat({
      userId,
      message: clean,
      history: nextHistory,
    });
    setSending(false);
    setRemainingToday(res.remainingToday);
    setLimitReached(res.limitReached);

    const botMsg = await saveEfadoAiMessage(userId, {
      role: 'assistant',
      text: res.reply,
      createdAtMs: Date.now(),
      source: res.source,
      countsTowardLimit: res.countsTowardLimit,
    });
    setMessages((prev) => [...prev, botMsg]);
  };

  const handleClearChat = async () => {
    setMenuOpen(false);
    await clearEfadoAiHistory(userId);
    setMessages([]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="EFADO AI Assistant"
    >
      <div
        className="w-full max-w-2xl h-[85dvh] max-h-[85dvh] bg-[#FFFFFF] rounded-t-[20px] shadow-2xl border-t border-x border-[#E5E7EB] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="w-full pt-2.5 pb-1 flex justify-center bg-[#FFFFFF]">
          <div className="w-12 h-1.5 rounded-full bg-[#D1D5DB]" />
        </div>

        {/* Header */}
        <header className="px-4 pb-3 pt-1 border-b border-[#E5E7EB] bg-[#FFFFFF] flex items-center justify-between gap-2 shrink-0 relative">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#4F46E5] flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5 text-[#FDE047]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[17px] font-bold text-[#111111] truncate leading-tight">
                ✨ EFADO AI Assistant
              </h2>
              <p className="text-[13px] font-semibold text-[#444444] truncate leading-tight">
                Powered by EFADO ·{' '}
                <span className={limitReached ? 'text-[#991B1B]' : 'text-[#4F46E5]'}>
                  {limitReached
                    ? '0 free questions left today'
                    : `${remainingToday} free question${remainingToday === 1 ? '' : 's'} left today`}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Chat menu"
                className="min-h-[44px] min-w-[44px] rounded-[10px] bg-[#F8F9FB] hover:bg-[#EEF2FF] border border-[#E5E7EB] text-[#111111] flex items-center justify-center cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-xl p-1.5 z-20">
                  <button
                    type="button"
                    onClick={handleClearChat}
                    className="w-full min-h-[44px] px-3 py-2 rounded-[10px] text-left text-[15px] font-bold text-[#991B1B] hover:bg-[#FEE2E2] flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Clear chat</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close EFADO AI Assistant"
              className="min-h-[44px] min-w-[44px] rounded-[10px] bg-[#111111] hover:bg-[#222222] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Limit banner when exhausted */}
        {limitReached && (
          <div className="mx-4 mt-3 p-3 rounded-[12px] bg-[#FEF3C7] border border-[#FCD34D] text-[14px] font-semibold text-[#92400E] shrink-0">
            {EFADO_AI_LIMIT_MESSAGE}
          </div>
        )}

        {/* Messages body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F8F9FB]">
          {loadingHistory && messages.length === 0 ? (
            <div className="py-10 text-center text-[15px] font-semibold text-[#444444]">
              Loading your chat...
            </div>
          ) : messages.length === 0 ? (
            <div className="space-y-4">
              <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm space-y-1.5">
                <p className="text-[16px] font-bold text-[#111111]">
                  How far{userName ? `, ${userName.split(' ')[0]}` : ''}? I am EFADO AI Assistant.
                </p>
                <p className="text-[15px] font-medium text-[#222222] leading-relaxed">
                  Ask me anything about Bonny &amp; Nigeria, write a clean post, translate phrases in English, Pidgin, Yoruba, Igbo, or Hausa, explain school topics simply, or get small business ideas.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[13px] font-bold text-[#444444] uppercase tracking-wide">
                  Quick Actions
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => handleSend(q.prompt)}
                      className="min-h-[48px] px-3.5 py-2.5 rounded-[12px] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] text-[#312E81] text-[15px] font-bold text-left cursor-pointer transition-colors"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isWarning = msg.source === 'fallback' || msg.source === 'limit';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-[14px] px-4 py-3 text-[15px] leading-relaxed shadow-sm ${
                        isUser
                          ? 'bg-[#4F46E5] text-[#FFFFFF] font-medium'
                          : isWarning
                            ? 'bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] font-semibold'
                            : 'bg-[#FFFFFF] border border-[#E5E7EB] text-[#222222] font-medium'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">
                        {isUser ? msg.text : formatSimpleText(msg.text)}
                      </div>
                      {!isUser && msg.source === 'local_dictionary' && (
                        <span className="mt-1.5 inline-block px-2 py-0.5 rounded-md bg-[#E6F9EC] text-[#14532D] text-[12px] font-bold">
                          Instant Dictionary · 0 quota used
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Keep quick buttons handy at the bottom if very short chat */}
              {messages.length > 0 && messages.length < 3 && !sending && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => handleSend(q.prompt)}
                      className="min-h-[38px] px-3 py-1.5 rounded-[10px] bg-[#FFFFFF] border border-[#C7D2FE] text-[#4F46E5] text-[13px] font-bold cursor-pointer"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-[14px] px-4 py-3 bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm inline-flex items-center gap-2 text-[15px] font-semibold text-[#444444]">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:300ms]" />
                </span>
                <span>EFADO AI is typing...</span>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#FFFFFF] border-t border-[#E5E7EB] flex items-center gap-2 shrink-0"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask EFADO AI..."
            disabled={sending}
            className="flex-1 min-h-[48px] px-4 py-2 rounded-[12px] bg-[#F8F9FB] border border-[#D1D5DB] text-[16px] font-medium text-[#111111] placeholder-[#444444] focus:outline-none focus:border-[#4F46E5]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message to EFADO AI"
            className="min-h-[48px] min-w-[52px] px-4 rounded-[12px] bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-50 text-[#FFFFFF] font-bold text-[16px] flex items-center justify-center cursor-pointer shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default EfadoAiChatSheet;
