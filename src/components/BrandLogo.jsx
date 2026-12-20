import React, { useId } from 'react';

export function BrandLogo({ size = 34 }) {
  const uid = useId().replace(/:/g, '');
  const rimId = `${uid}-rim`;
  const innerId = `${uid}-inner`;
  const bgId = `${uid}-bg`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        filter: 'drop-shadow(0 4px 14px rgba(212, 175, 55, 0.22))',
      }}
    >
      <defs>
        <linearGradient id={rimId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5D77A" />
          <stop offset="48%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6508" />
        </linearGradient>
        <linearGradient id={innerId} x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0BC" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A7209" />
        </linearGradient>
        <radialGradient id={bgId} cx="32%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#241F14" />
          <stop offset="55%" stopColor="#101010" />
          <stop offset="100%" stopColor="#060606" />
        </radialGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="17" fill={`url(#${bgId})`} stroke={`url(#${rimId})`} strokeWidth="2.2" />
      <rect x="7" y="7" width="50" height="50" rx="13.5" stroke="rgba(245,215,122,0.16)" strokeWidth="1" />
      <path d="M24.5 21.5L13.5 32L24.5 42.5" stroke={`url(#${innerId})`} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M39.5 21.5L50.5 32L39.5 42.5" stroke={`url(#${rimId})`} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35.5 18.5L28.5 45.5" stroke="#F5D77A" strokeWidth="2.8" strokeLinecap="round" opacity="0.96" />
      <circle cx="32" cy="13.5" r="1.9" fill="#F5D77A" />
      <circle cx="32" cy="50.5" r="1.9" fill="#B8860B" />
    </svg>
  );
}
