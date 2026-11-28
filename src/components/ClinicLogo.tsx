import React from 'react';

interface ClinicLogoProps {
  clinicName?: string;
  compact?: boolean;
  light?: boolean;
}

export const ClinicLogo: React.FC<ClinicLogoProps> = ({
  clinicName = 'Sri Sai Homeo Clinic',
  compact = false,
  light = false,
}) => {
  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${
          light
            ? 'bg-white/15 ring-1 ring-white/25'
            : 'bg-gradient-to-br from-clinic-800 to-clinic-600 ring-1 ring-clinic-700/20'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Minimalist medical cross + botanical leaf droplet */}
          <path
            d="M18 5C18 5 10.5 13.2 10.5 19.5C10.5 23.6421 13.8579 27 18 27C22.1421 27 25.5 23.6421 25.5 19.5C25.5 13.2 18 5 18 5Z"
            fill={light ? '#A7F3D0' : '#DCFCE9'}
            fillOpacity="0.25"
            stroke="white"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M18 14.5V22.5M14 18.5H22"
            stroke="white"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M18 27V31"
            stroke="#86EFB4"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-tight">
        <span
          className={`font-display text-lg font-semibold tracking-tight sm:text-xl ${
            light ? 'text-white' : 'text-clinic-950'
          }`}
        >
          {clinicName}
        </span>
        {!compact && (
          <span
            className={`text-[11px] font-medium uppercase tracking-[0.14em] ${
              light ? 'text-emerald-200' : 'text-clinic-700'
            }`}
          >
            Holistic Homeopathy Care
          </span>
        )}
      </div>
    </div>
  );
};
