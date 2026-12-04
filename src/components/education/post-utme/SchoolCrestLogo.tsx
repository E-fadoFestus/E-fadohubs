import React from 'react';

interface SchoolCrestLogoProps {
  schoolId: 'unilag' | 'ui' | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SchoolCrestLogo: React.FC<SchoolCrestLogoProps> = ({
  schoolId,
  size = 'md',
  className = '',
}) => {
  const dim =
    size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-10 h-10' : 'w-14 h-14';

  if (schoolId === 'unilag') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#7F1D1D] border border-[#F59E0B]/60 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Lagos crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V34C52 45.5 32 54 32 54C32 54 12 45.5 12 34V12Z"
            fill="#991B1B"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path d="M12 24H52" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="32" cy="18" r="3.5" fill="#FDE68A" />
          <path
            d="M22 30H42M24 36H40M28 42H36"
            stroke="#FEF3C7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M32 27V47"
            stroke="#FBBF24"
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
        </svg>
      </div>
    );
  }

  if (schoolId === 'ui') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#1E3A8A] border border-[#FBBF24]/60 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Ibadan crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V34C52 45.5 32 54 32 54C32 54 12 45.5 12 34V12Z"
            fill="#1D4ED8"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path
            d="M20 22C24 19 28 19 32 22C36 19 40 19 44 22V38C40 35 36 35 32 38C28 35 24 35 20 38V22Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path d="M32 22V38" stroke="#1E3A8A" strokeWidth="1.8" />
          <path
            d="M25 44L32 48L39 44"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`${dim} rounded-2xl bg-[#065F46] border border-emerald-300/60 flex items-center justify-center shrink-0 shadow-sm ${className}`}
    >
      <span className="text-white font-black text-base uppercase">
        {schoolId.slice(0, 2)}
      </span>
    </div>
  );
};
