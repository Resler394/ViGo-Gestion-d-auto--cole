import React from 'react';

export function VigoLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-lg bg-[#1877F2] flex items-center justify-center shrink-0 shadow-xs`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="w-[64%] h-[64%] text-white" fill="none">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        <path
          d="M4.5 10.5C7 9.8 17 9.8 19.5 10.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M12 14.2V20"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function GreetingCityCarIllustration({ rtl = false }: { rtl?: boolean }) {
  return (
    <svg
      viewBox="0 0 380 86"
      className={`w-[290px] sm:w-[340px] h-[72px] select-none pointer-events-none ${
        rtl ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      {/* Soft skyline silhouettes */}
      <g fill="#E2E8F0" opacity="0.65">
        <rect x="24" y="34" width="22" height="36" rx="2" />
        <rect x="50" y="20" width="28" height="50" rx="2" />
        <rect x="82" y="30" width="20" height="40" rx="2" />
        <rect x="108" y="14" width="30" height="56" rx="2" />
        <rect x="142" y="26" width="26" height="44" rx="2" />
        <rect x="174" y="18" width="32" height="52" rx="2" />
        <rect x="212" y="28" width="24" height="42" rx="2" />
        <rect x="242" y="22" width="26" height="48" rx="2" />
        <rect x="274" y="32" width="22" height="38" rx="2" />
      </g>
      {/* Subtle window specks */}
      <g fill="#F8FAFC" opacity="0.8">
        <rect x="114" y="22" width="4" height="5" />
        <rect x="122" y="22" width="4" height="5" />
        <rect x="114" y="32" width="4" height="5" />
        <rect x="122" y="32" width="4" height="5" />
        <rect x="180" y="26" width="5" height="5" />
        <rect x="190" y="26" width="5" height="5" />
      </g>
      {/* Trees */}
      <circle cx="326" cy="54" r="10" fill="#4ADE80" opacity="0.85" />
      <circle cx="342" cy="56" r="8.5" fill="#22C55E" opacity="0.85" />
      <rect x="325" y="61" width="2.5" height="9" fill="#94A3B8" />
      <rect x="341" y="61" width="2.5" height="9" fill="#94A3B8" />
      {/* Road */}
      <rect x="0" y="68" width="380" height="4" rx="2" fill="#CBD5E1" opacity="0.6" />
      {/* Driving school car */}
      <g transform="translate(215, 36)">
        {/* Roof sign */}
        <rect x="28" y="0" width="26" height="8" rx="2" fill="#FFFFFF" stroke="#1877F2" strokeWidth="1.2" />
        <text
          x="41"
          y="5.8"
          textAnchor="middle"
          fontSize="4.6"
          fontWeight="700"
          fill="#1877F2"
          fontFamily="sans-serif"
        >
          Auto-école
        </text>
        {/* Car body */}
        <path
          d="M12 18 L22 9 L58 9 L69 18 L82 20 C85 20.5 87 23 87 26 L87 30 L5 30 L5 24 C5 20.5 8 18.5 12 18 Z"
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        {/* Blue stripe */}
        <path d="M7 22 L85 22 L85 27 L7 27 Z" fill="#1877F2" />
        {/* Windows */}
        <path d="M24 11 L40 11 L40 18 L17 18 Z" fill="#BFDBFE" />
        <path d="M43 11 L56 11 L64 18 L43 18 Z" fill="#BFDBFE" />
        {/* Wheels */}
        <circle cx="23" cy="30" r="6" fill="#1E293B" />
        <circle cx="23" cy="30" r="2.6" fill="#E2E8F0" />
        <circle cx="70" cy="30" r="6" fill="#1E293B" />
        <circle cx="70" cy="30" r="2.6" fill="#E2E8F0" />
      </g>
    </svg>
  );
}
