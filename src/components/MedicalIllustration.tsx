import React from 'react';

export const HolisticCareIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-auto',
}) => {
  return (
    <svg
      viewBox="0 0 420 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Illustration representing personalized homeopathic consultation and patient care"
    >
      <rect width="420" height="320" rx="28" fill="#F0FDF7" />
      <circle cx="345" cy="70" r="56" fill="#DCFCE9" />
      <circle cx="65" cy="255" r="44" fill="#E6F8EE" />

      {/* Consultation Card */}
      <rect
        x="52"
        y="48"
        width="210"
        height="224"
        rx="22"
        fill="white"
        stroke="#CDEADD"
        strokeWidth="2"
      />
      <rect x="76" y="76" width="44" height="44" rx="12" fill="#065F46" />
      <path
        d="M98 88V108M88 98H108"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="134" y="82" width="98" height="10" rx="5" fill="#064E3B" fillOpacity="0.85" />
      <rect x="134" y="100" width="70" height="8" rx="4" fill="#A7D7C5" />

      {/* Checklist lines */}
      <circle cx="86" cy="152" r="8" fill="#DCFCE9" />
      <path d="M82 152L85 155L91 149" stroke="#047857" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="104" y="147" width="128" height="9" rx="4.5" fill="#E2E8F0" />

      <circle cx="86" cy="186" r="8" fill="#DCFCE9" />
      <path d="M82 186L85 189L91 183" stroke="#047857" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="104" y="181" width="110" height="9" rx="4.5" fill="#E2E8F0" />

      <circle cx="86" cy="220" r="8" fill="#DCFCE9" />
      <path d="M82 220L85 223L91 217" stroke="#047857" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="104" y="215" width="96" height="9" rx="4.5" fill="#E2E8F0" />

      {/* Homeopathic Bottle + Botanical Leaf */}
      <g transform="translate(244, 112)">
        <rect
          x="16"
          y="42"
          width="92"
          height="116"
          rx="18"
          fill="#065F46"
          stroke="#047857"
          strokeWidth="2"
        />
        <rect x="38" y="24" width="48" height="22" rx="6" fill="#10B981" />
        <rect x="44" y="12" width="36" height="14" rx="4" fill="#064E3B" />
        <rect x="30" y="72" width="64" height="58" rx="10" fill="white" />
        {/* Leaf inside label */}
        <path
          d="M62 84C62 84 48 92 48 104C48 111.732 54.268 118 62 118C69.732 118 76 111.732 76 104C76 92 62 84 62 84Z"
          fill="#DCFCE9"
          stroke="#047857"
          strokeWidth="2"
        />
        <path d="M62 93V114" stroke="#047857" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
};
