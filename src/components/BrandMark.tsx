import React from 'react';
import { MIASHE_LOGO_URL } from '../data/perfumes';

interface BrandMarkProps {
  className?: string;
  heightClass?: string;
  variant?: 'light' | 'dark';
  showSubline?: boolean;
}

/**
 * Renders the supplied transparent Mia She logo.
 * On light ivory/white backgrounds (`variant="light"`), the full crimson lotus,
 * gold script, and black "LUXURY PERFUMES" tagline display crisply uncropped.
 * On dark espresso/obsidian backgrounds (`variant="dark"`), the black tagline is cropped
 * and replaced with optional warm champagne-gold typography.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  heightClass = 'h-12',
  variant = 'light',
  showSubline = false,
}) => {
  if (variant === 'dark') {
    return (
      <span className={`inline-flex flex-col items-center justify-center leading-none ${className}`}>
        <span className={`relative block overflow-hidden ${heightClass}`} style={{ aspectRatio: '1.78 / 1' }}>
          <img
            src={MIASHE_LOGO_URL}
            alt="Mia She"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain object-top"
            style={{
              clipPath: 'inset(6% 8% 16.5% 8%)',
              transform: 'scale(1.16)',
              transformOrigin: 'center top',
            }}
          />
        </span>
        {showSubline && (
          <span className="mt-1 font-sans text-[10px] font-medium tracking-[0.34em] text-[#E5C878] uppercase whitespace-nowrap">
            Luxury Perfumes
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center justify-center ${className}`}>
      <img
        src={MIASHE_LOGO_URL}
        alt="Mia She Luxury Perfumes"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain`}
      />
    </span>
  );
};

interface BottleShowcaseCardProps {
  name: string;
  liquidHex: string;
  attenuationHex: string;
  volumeLabel?: string;
  capStyle?: 'gold' | 'espresso';
  className?: string;
}

/**
 * Crisp studio SVG flacon illustration for light-ivory bestseller cards and circular categories.
 * Guarantees uniform geometry, crisp reflections, and zero broken external image URLs.
 */
export const BottleIllustration: React.FC<BottleShowcaseCardProps> = ({
  name,
  liquidHex,
  attenuationHex,
  volumeLabel = '100 ML',
  capStyle = 'espresso',
  className = '',
}) => {
  const safeId = `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}-${capStyle}`;
  const isGoldCap = capStyle === 'gold';

  return (
    <svg
      viewBox="0 0 220 260"
      className={`h-full w-full ${className}`}
      role="img"
      aria-label={`${name} flacon`}
    >
      <defs>
        <linearGradient id={`cap-${safeId}`} x1="0%" y1="0%" x2="100%" y2="0%">
          {isGoldCap ? (
            <>
              <stop offset="0%" stopColor="#9C7522" />
              <stop offset="30%" stopColor="#F0D88E" />
              <stop offset="65%" stopColor="#C9A45C" />
              <stop offset="100%" stopColor="#8A641A" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#14110E" />
              <stop offset="32%" stopColor="#3B332C" />
              <stop offset="70%" stopColor="#171310" />
              <stop offset="100%" stopColor="#090706" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`liquid-${safeId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={liquidHex} stopOpacity="0.88" />
          <stop offset="52%" stopColor={attenuationHex} stopOpacity="0.92" />
          <stop offset="100%" stopColor={liquidHex} stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`glass-${safeId}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="84%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.44" />
        </linearGradient>
        <linearGradient id={`label-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F5EFE4" />
        </linearGradient>
      </defs>

      {/* Soft grounded studio shadow */}
      <ellipse cx="110" cy="233" rx="58" ry="8" fill="#2A2018" opacity="0.22" />

      {/* Cylindrical luxury cap */}
      <rect x="86" y="34" width="48" height="44" rx="4" fill={`url(#cap-${safeId})`} />
      <rect x="86" y="34" width="48" height="4" rx="2" fill="#FFFFFF" opacity="0.25" />
      {/* Gold collar ring */}
      <rect x="92" y="78" width="36" height="11" rx="2" fill="#C9A45C" />
      <rect x="92" y="81" width="36" height="2" fill="#F2DDA0" opacity="0.65" />

      {/* Outer heavy crystal glass flacon */}
      <rect
        x="52"
        y="89"
        width="116"
        height="140"
        rx="10"
        fill="#FFFFFF"
        fillOpacity="0.45"
        stroke="#C5B9A7"
        strokeWidth="1.2"
      />

      {/* Inner liquid chamber */}
      <rect x="61" y="102" width="98" height="106" rx="6" fill={`url(#liquid-${safeId})`} />
      {/* Meniscus top sheen */}
      <rect x="62" y="102" width="96" height="3" rx="1.5" fill="#FFFFFF" opacity="0.58" />

      {/* Thick optical bottom punt glass reflection */}
      <rect x="57" y="208" width="106" height="17" rx="5" fill="#FFFFFF" opacity="0.42" />
      <rect x="62" y="221" width="96" height="3" rx="1.5" fill="#C9A45C" opacity="0.4" />

      {/* Glass specular highlights */}
      <rect x="52" y="89" width="116" height="140" rx="10" fill={`url(#glass-${safeId})`} />
      <rect x="64" y="96" width="5" height="118" rx="2.5" fill="#FFFFFF" opacity="0.52" />
      <rect x="151" y="98" width="3" height="112" rx="1.5" fill="#FFFFFF" opacity="0.38" />

      {/* Embossed ivory & gold foil front label with REAL Mia She Logo */}
      <rect
        x="72"
        y="114"
        width="76"
        height="82"
        rx="2"
        fill={`url(#label-${safeId})`}
        stroke="#C9A45C"
        strokeWidth="1.4"
      />
      <rect
        x="75.5"
        y="117.5"
        width="69"
        height="75"
        rx="1"
        fill="none"
        stroke="#C9A45C"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />
      <image
        href={MIASHE_LOGO_URL}
        x="79"
        y="121"
        width="62"
        height="41"
        preserveAspectRatio="xMidYMid meet"
      />
      <line x1="86" y1="164" x2="134" y2="164" stroke="#C9A45C" strokeWidth="0.7" />
      <text
        x="110"
        y="176"
        textAnchor="middle"
        fill="#1C1814"
        fontSize={name.length > 10 ? '5.4' : '6.6'}
        fontWeight="700"
        fontFamily="Manrope, sans-serif"
        letterSpacing="0.7"
      >
        {name.toUpperCase()}
      </text>
      <text
        x="110"
        y="187"
        textAnchor="middle"
        fill="#6E5D3B"
        fontSize="4.3"
        fontWeight="600"
        fontFamily="Manrope, sans-serif"
        letterSpacing="0.85"
      >
        {volumeLabel ? `${volumeLabel} · EDP` : 'EAU DE PARFUM'}
      </text>
    </svg>
  );
};
