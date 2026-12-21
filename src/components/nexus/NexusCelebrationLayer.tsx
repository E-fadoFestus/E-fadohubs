import React, { useEffect, useMemo } from 'react';

interface NexusCelebrationLayerProps {
  kind: 'confetti' | 'coins' | null;
  triggerId: number;
  onDone: () => void;
}

const CONFETTI_COLORS = ['#10B981', '#FACC15', '#0F4C8C', '#F43F5E', '#A855F7', '#F97316'];

export const NexusCelebrationLayer: React.FC<NexusCelebrationLayerProps> = ({
  kind,
  triggerId,
  onDone,
}) => {
  const pieces = useMemo(() => {
    if (!kind) return [];
    const count = kind === 'coins' ? 22 : 34;
    return Array.from({ length: count }, (_, i) => ({
      id: `${triggerId}-${i}`,
      left: `${4 + ((i * 37) % 92)}%`,
      delay: `${(i % 7) * 0.08}s`,
      duration: `${2.1 + (i % 5) * 0.25}s`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: kind === 'coins' ? 22 + (i % 3) * 4 : 8 + (i % 3) * 3,
      rotation: (i * 41) % 360,
    }));
  }, [kind, triggerId]);

  useEffect(() => {
    if (!kind) return;
    const t = setTimeout(onDone, 3600);
    return () => clearTimeout(t);
  }, [kind, triggerId, onDone]);

  if (!kind || pieces.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) =>
        kind === 'coins' ? (
          <div
            key={p.id}
            className="efado-coin fixed top-0 flex items-center justify-center rounded-full border-2 border-[#FEF08A] bg-gradient-to-br from-[#FACC15] via-[#EAB308] to-[#B45309] text-[#451A03] font-black shadow-lg"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              fontSize: 12,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          >
            ₦
          </div>
        ) : (
          <div
            key={p.id}
            className="efado-confetti fixed top-0 rounded-sm shadow-sm"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 0.55,
              backgroundColor: p.color,
              transform: `rotate(${p.rotation}deg)`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        )
      )}
    </div>
  );
};
