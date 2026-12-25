import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export interface EfadoAiFloatingButtonProps {
  onClick: () => void;
  className?: string;
}

/**
 * Floating "Ask EFADO AI" button for Nexus Hub only (Feed, Groups, Profile).
 * Subtle glow/pulse runs for 3 seconds on mount then stops so it does not distract.
 */
export const EfadoAiFloatingButton: React.FC<EfadoAiFloatingButtonProps> = ({
  onClick,
  className = '',
}) => {
  const [pulsing, setPulsing] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setPulsing(false), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Ask EFADO AI"
      className={`fixed right-4 bottom-[calc(78px+env(safe-area-inset-bottom))] z-40 group flex items-center gap-2 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-[#FFFFFF] shadow-[0_8px_24px_rgba(79,70,229,0.4)] border-2 border-white px-4 min-h-[52px] font-bold text-[15px] transition-transform active:scale-95 cursor-pointer ${
        pulsing ? 'animate-pulse ring-4 ring-[#818CF8]/60' : 'ring-0'
      } ${className}`}
    >
      <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
        <Sparkles className="w-4 h-4 text-[#FDE047]" />
      </span>
      <span className="whitespace-nowrap">Ask EFADO AI</span>
    </button>
  );
};
