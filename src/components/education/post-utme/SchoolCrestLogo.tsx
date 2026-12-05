import React from 'react';

interface SchoolCrestLogoProps {
  schoolId:
    | 'unilag'
    | 'ui'
    | 'uniben'
    | 'oau'
    | 'uniport'
    | 'fupre'
    | 'unn'
    | 'unical'
    | 'abu'
    | 'unilorin'
    | 'futa'
    | 'futo'
    | 'delsu'
    | 'lasu'
    | 'rsu'
    | 'buk'
    | string;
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

  if (schoolId === 'abu') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#064E3B] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Ahmadu Bello University Zaria crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#15803D"
            stroke="#FDE68A"
            strokeWidth="2.5"
          />
          <path
            d="M22 25C22 20 26.5 17 32 17C37.5 17 42 20 42 25V29H22V25Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M22 34H42M24 40H40M28 46H36"
            stroke="#FDE68A"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (schoolId === 'unilorin') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#1E1B4B] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="University of Ilorin crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#312E81"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path
            d="M32 16L36 24L32 28L28 24L32 16Z"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="1.5"
          />
          <rect x="28" y="29" width="8" height="15" rx="2" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.6" />
          <path d="M22 46H42" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'futa') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#3B0764] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Federal University of Technology Akure crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#4C1D95"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="30" r="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <path
            d="M32 18V22M32 38V42M20 30H24M40 30H44M23.5 21.5L26 24M38 36L40.5 38.5M40.5 21.5L38 24M26 36L23.5 38.5"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="32" cy="30" r="3" fill="#4C1D95" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'futo') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#064E3B] border border-[#FDE68A]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Federal University of Technology Owerri crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#047857"
            stroke="#FDE68A"
            strokeWidth="2.5"
          />
          <polygon
            points="32,17 42,24 38,37 26,37 22,24"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M27 28L32 23L37 28L32 33Z"
            fill="#047857"
          />
          <path d="M23 44H41" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'delsu') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#0F4C81] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Delta State University Abraka crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#1D4ED8"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path
            d="M20 22H44V31C44 36 32 41 32 41C32 41 20 36 20 31V22Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M24 28H40M26 33H38"
            stroke="#0F4C81"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M21 44C25 41.5 29 46.5 32 44C35 41.5 39 46.5 43 44"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (schoolId === 'lasu') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#7F1D1D] border border-[#FDE68A]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Lagos State University crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#B91C1C"
            stroke="#FDE68A"
            strokeWidth="2.5"
          />
          <path
            d="M32 16L36 23H28L32 16Z"
            fill="#FDE68A"
          />
          <rect
            x="27"
            y="24"
            width="10"
            height="14"
            rx="2"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M21 43C25 40.5 29 45.5 32 43C35 40.5 39 45.5 43 43"
            stroke="#FBBF24"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (schoolId === 'rsu') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#155E75] border border-[#FBBF24]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Rivers State University crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#0E7490"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="24" r="5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.8" />
          <path
            d="M32 29V43M23 36C23 41 27 44 32 44C37 44 41 41 41 36"
            stroke="#FDE68A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M26 32H38" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (schoolId === 'buk') {
    return (
      <div
        className={`${dim} rounded-2xl bg-[#075985] border border-[#FDE68A]/75 flex items-center justify-center shrink-0 shadow-sm ${className}`}
        aria-label="Bayero University Kano crest"
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          <path
            d="M12 12H52V33C52 45.5 32 54 32 54C32 54 12 45.5 12 33V12Z"
            fill="#0284C7"
            stroke="#FDE68A"
            strokeWidth="2.5"
          />
          <path
            d="M21 22C25 19.5 29 19.5 32 22C35 19.5 39 19.5 43 22V36C39 33.5 35 33.5 32 36C29 33.5 25 33.5 21 36V22Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path d="M32 22V36" stroke="#075985" strokeWidth="1.8" />
          <path
            d="M26 43L32 47L38 43"
            stroke="#FBBF24"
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
