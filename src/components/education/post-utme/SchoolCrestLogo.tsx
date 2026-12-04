import React from 'react';

interface SchoolCrestLogoProps {
  schoolId: 'unilag' | 'ui' | 'uniben' | 'oau' | 'uniport' | 'fupre' | 'unn' | 'unical' | string;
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

  if (schoolId === 'uniben') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#581C87] border border-[#FBBF24]/70 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Benin crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45 32 54 32 54C32 54 12 45 12 33V12Z"
            fill="#6B21A8"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path d="M12 23H52" stroke="#FDE68A" strokeWidth="2" />
          <path
            d="M32 15L35 20H29L32 15Z"
            fill="#FDE68A"
          />
          <path
            d="M24 29H40V37C40 41.5 32 46 32 46C32 46 24 41.5 24 37V29Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path d="M32 29V45" stroke="#6B21A8" strokeWidth="1.8" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'oau') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#0F2C59] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Obafemi Awolowo University crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V34C52 45.5 32 54 32 54C32 54 12 45.5 12 34V12Z"
            fill="#163E7A"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="26" r="7" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.8" />
          <path
            d="M32 14V17M32 35V38M20 26H23M41 26H44M23.5 17.5L25.5 19.5M38.5 32.5L40.5 34.5M40.5 17.5L38.5 19.5M25.5 32.5L23.5 34.5"
            stroke="#FDE68A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M22 42H42"
            stroke="#FEF3C7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M26 47H38"
            stroke="#FBBF24"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (schoolId === 'uniport') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#0C4A6E] border border-[#38BDF8]/70 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Port Harcourt crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#0369A1"
            stroke="#BAE6FD"
            strokeWidth="2.5"
          />
          <path
            d="M20 24L32 18L44 24L32 30L20 24Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M21 35C25 32.5 29 37.5 32 35C35 32.5 39 37.5 43 35"
            stroke="#7DD3FC"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M23 42C26.5 39.5 29.5 44.5 32 42C34.5 39.5 37.5 44.5 41 42"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (schoolId === 'fupre') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#115E59] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Federal University of Petroleum Resources Effurun crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#0F766E"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path
            d="M32 16C34.5 19.5 36 22 36 24.5C36 26.8 34.2 28.5 32 28.5C29.8 28.5 28 26.8 28 24.5C28 22 29.5 19.5 32 16Z"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="1.5"
          />
          <path
            d="M24 46L32 29L40 46"
            stroke="#FEF3C7"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M26.5 40H37.5M28.5 35H35.5M21 46H43" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'unn') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#14532D] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Nigeria Nsukka crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#166534"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path
            d="M22 24L27 18L32 23L37 18L42 24V29H22V24Z"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="39" r="7" fill="#FEF3C7" stroke="#FBBF24" strokeWidth="2" />
          <path d="M28 39H36M32 35V43" stroke="#14532D" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'unical') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#78350F] border border-[#FDE68A]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Calabar crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#B45309"
            stroke="#FEF3C7"
            strokeWidth="2.5"
          />
          <path
            d="M23 21L41 39M41 21L23 39"
            stroke="#FDE68A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="32" cy="30" r="5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.8" />
          <path
            d="M24 44H40"
            stroke="#FDE68A"
            strokeWidth="2.4"
            strokeLinecap="round"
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
