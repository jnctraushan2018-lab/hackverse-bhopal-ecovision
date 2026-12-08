import React, { useState } from 'react';
import { ASSET_IMAGES } from '../data/ecoData';

interface EcoLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  showTagline?: boolean;
  useArtwork?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-11 h-11 rounded-2xl',
  lg: 'w-14 h-14 rounded-2xl',
  xl: 'w-20 h-20 rounded-[24px]',
};

export const EcoLogo: React.FC<EcoLogoProps> = ({
  size = 'sm',
  showWordmark = false,
  showTagline = false,
  useArtwork = true,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const iconEl =
    useArtwork && !imgFailed ? (
      <div
        className={`${SIZE_MAP[size]} overflow-hidden border border-[#dbe6de] bg-white shrink-0 shadow-xs ring-1 ring-black/[0.03] flex items-center justify-center`}
      >
        <img
          src={ASSET_IMAGES.logo}
          alt="EcoVision AI leaf, water droplet, and sun emblem"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain scale-[1.82] select-none"
        />
      </div>
    ) : (
      <div
        className={`${SIZE_MAP[size]} bg-white border border-[#dbe6de] shrink-0 flex items-center justify-center shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="w-[82%] h-[82%]" fill="none">
          <defs>
            <linearGradient id="ecoWaterGrad" x1="12" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <linearGradient id="ecoLeafGrad" x1="26" y1="22" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="url(#ecoWaterGrad)" />
          <path
            d="M17 27C19 20 24 16 29 15"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="32" cy="14" r="4.5" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />
          <path
            d="M13 42C22 57 46 56 54 39C57 31 55 22 49 16C48 27 40 31 31 35C24 38 22 44 24 50C19 48 16 46 13 42Z"
            fill="url(#ecoLeafGrad)"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M27 51C36 48 45 41 49 32"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );

  if (!showWordmark) {
    return <div className={`inline-flex items-center ${className}`}>{iconEl}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {iconEl}
      <div className="leading-tight">
        <span className="font-display font-bold tracking-tight text-[#0f2419] block whitespace-nowrap text-base sm:text-lg">
          Eco<span className="text-[#0284c7]">Vision</span>{' '}
          <span className="text-[#15803d]">AI</span>
        </span>
        {showTagline && (
          <span className="text-[11px] text-[#465e51] block whitespace-nowrap">
            Nature, Water &amp; EcoRewards
          </span>
        )}
      </div>
    </div>
  );
};
