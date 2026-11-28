import React from 'react';

export const HeroHobbyIllustration = () => (
  <svg viewBox="0 0 460 360" fill="none" className="w-full h-auto max-w-md mx-auto">
    <rect x="28" y="34" width="404" height="292" rx="28" fill="#FFFFFF" stroke="#E1EFE6" strokeWidth="2" />
    <circle cx="80" cy="84" r="34" fill="#D8F3DC" />
    <circle cx="386" cy="276" r="42" fill="#FFE8D6" />
    <circle cx="370" cy="78" r="24" fill="#EDE9FE" />

    {/* Palette card */}
    <rect x="64" y="96" width="154" height="106" rx="18" fill="#F2F8F4" stroke="#C3DFCD" strokeWidth="1.5" />
    <circle cx="96" cy="130" r="14" fill="#2D6A4F" />
    <circle cx="130" cy="124" r="7" fill="#F4A261" />
    <circle cx="152" cy="136" r="7" fill="#8B5CF6" />
    <circle cx="136" cy="154" r="7" fill="#0EA5E9" />
    <rect x="86" y="174" width="110" height="10" rx="5" fill="#98C7AA" />

    {/* Progress card */}
    <rect x="236" y="76" width="166" height="126" rx="18" fill="#FCFBF8" stroke="#E2E8F0" strokeWidth="1.5" />
    <rect x="256" y="98" width="76" height="10" rx="5" fill="#1E293B" opacity="0.8" />
    <rect x="256" y="118" width="114" height="8" rx="4" fill="#CBD5E1" />
    {/* Mini bar chart */}
    <rect x="258" y="160" width="16" height="24" rx="5" fill="#C3DFCD" />
    <rect x="282" y="146" width="16" height="38" rx="5" fill="#98C7AA" />
    <rect x="306" y="136" width="16" height="48" rx="5" fill="#52B788" />
    <rect x="330" y="142" width="16" height="42" rx="5" fill="#2D6A4F" />
    <rect x="354" y="130" width="16" height="54" rx="5" fill="#40916C" />

    {/* Journal / Streak banner */}
    <rect x="64" y="220" width="338" height="78" rx="18" fill="#E1EFE6" />
    <circle cx="104" cy="259" r="20" fill="#2D6A4F" />
    <path d="M96 259L102 265L114 252" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="138" y="244" width="142" height="12" rx="6" fill="#1D4433" opacity="0.85" />
    <rect x="138" y="264" width="210" height="9" rx="4.5" fill="#2D6A4F" opacity="0.45" />
  </svg>
);

export const EmptyHobbyIllustration = () => (
  <svg viewBox="0 0 180 120" fill="none" className="w-36 h-24 mx-auto">
    <circle cx="90" cy="60" r="46" fill="#E1EFE6" />
    <rect x="52" y="34" width="76" height="52" rx="12" fill="#FFFFFF" stroke="#98C7AA" strokeWidth="2" />
    <circle cx="74" cy="54" r="9" fill="#FFE8D6" />
    <path d="M56 78L76 62L92 73L106 58L124 78H56Z" fill="#C3DFCD" />
  </svg>
);
