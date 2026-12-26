import React from 'react';
import { DeepSeaRoundOutcome } from '../types';
import { ShieldCheck, History } from 'lucide-react';

interface MultiplierHistoryBarProps {
  history: DeepSeaRoundOutcome[];
  onSelectRound: (round: DeepSeaRoundOutcome) => void;
  onOpenFairness: () => void;
}

export const MultiplierHistoryBar: React.FC<MultiplierHistoryBarProps> = ({
  history,
  onSelectRound,
  onOpenFairness,
}) => {
  const getBadgeStyle = (mult: number) => {
    if (mult >= 2.0) {
      return 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:border-emerald-300';
    }
    return 'bg-rose-500/20 border-rose-500/50 text-rose-300 hover:border-rose-300';
  };

  return (
    <div className="flex items-center gap-3 w-full overflow-x-auto no-scrollbar py-2.5 px-4 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-cyan-500/20 shadow-lg">
      <div className="flex items-center gap-1.5 text-xs font-black text-cyan-400 uppercase tracking-widest shrink-0 mr-1">
        <History className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Last 20:</span>
      </div>

      <div className="flex items-center gap-2 flex-1 overflow-x-auto no-scrollbar">
        {history.length === 0 ? (
          <span className="text-[11px] font-bold text-slate-400">No completed rounds yet</span>
        ) : (
          history.slice(0, 20).map((item, idx) => (
            <button
              key={`${item.roundId || 'round'}-${idx}`}
              onClick={() => onSelectRound(item)}
              className={`px-3 py-1 rounded-xl text-xs font-black border transition-all duration-200 shrink-0 transform active:scale-95 ${getBadgeStyle(
                item?.crashMultiplier ?? 1.0
              )}`}
              title={`Round #${(item.roundId || '').slice(0, 12)} • Click to verify Provably Fair`}
            >
              {(item?.crashMultiplier ?? 1.0).toFixed(2)}x
            </button>
          ))
        )}
      </div>

      <button
        onClick={onOpenFairness}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-xl text-[11px] font-black text-cyan-300 transition-all uppercase tracking-wider shrink-0"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden sm:inline">Provably Fair</span>
      </button>
    </div>
  );
};
