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
 * On dark obsidian/espresso backgrounds (`variant="dark"`), the black tagline is cropped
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
          <span className="mt-1 font-sans text-[10px] font-medium tracking-[0.34em] text-[#D9B66B] uppercase whitespace-nowrap">
            Perfumes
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

export type BottleSilhouette = 'faceted' | 'noir' | 'blush' | 'regal' | 'champagne';

interface BottleShowcaseCardProps {
  name: string;
  liquidHex: string;
  attenuationHex: string;
  volumeLabel?: string;
  capStyle?: 'gold' | 'espresso';
  silhouette?: BottleSilhouette;
  className?: string;
}

/**
 * Refined studio SVG flacon illustration inspired by classic luxury glass silhouettes.
 * Every single bottle displays the actual supplied Mia She logo inside an embossed foil plate.
 */
export const BottleIllustration: React.FC<BottleShowcaseCardProps> = ({
  name,
  liquidHex,
  attenuationHex,
  volumeLabel = '100 ML',
  capStyle = 'espresso',
  silhouette = 'faceted',
  className = '',
}) => {
  const safeId = `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}-${capStyle}-${silhouette}`;
  const isNoir = silhouette === 'noir';
  const isGoldCap = capStyle === 'gold' || silhouette === 'regal' || silhouette === 'champagne';
  const isGlassCap = silhouette === 'faceted' || silhouette === 'blush';

  const bodyX = silhouette === 'regal' ? 56 : 50;
  const bodyW = silhouette === 'regal' ? 108 : 120;
  const bodyRx = silhouette === 'noir' || silhouette === 'blush' ? 8 : 12;

  return (
    <svg
      viewBox="0 0 220 260"
      className={`h-full w-full ${className}`}
      role="img"
      aria-label={`${name} flacon`}
    >
      <defs>
        <linearGradient id={`cap-${safeId}`} x1="0%" y1="0%" x2="100%" y2="0%">
          {isGlassCap ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="28%" stopColor="#F3EFE8" stopOpacity="0.65" />
              <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#D7CEC2" stopOpacity="0.9" />
            </>
          ) : isGoldCap ? (
            <>
              <stop offset="0%" stopColor="#8F6A1D" />
              <stop offset="30%" stopColor="#F3DC94" />
              <stop offset="62%" stopColor="#C9A45C" />
              <stop offset="100%" stopColor="#7A5612" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#0E0C0B" />
              <stop offset="34%" stopColor="#322C27" />
              <stop offset="70%" stopColor="#120F0D" />
              <stop offset="100%" stopColor="#050404" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`liquid-${safeId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          {isNoir ? (
            <>
              <stop offset="0%" stopColor="#26211D" />
              <stop offset="50%" stopColor="#12100F" />
              <stop offset="100%" stopColor="#060505" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor={liquidHex} stopOpacity="0.86" />
              <stop offset="52%" stopColor={attenuationHex} stopOpacity="0.92" />
              <stop offset="100%" stopColor={liquidHex} stopOpacity="0.95" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`glass-${safeId}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isNoir ? '0.26' : '0.62'} />
          <stop offset="16%" stopColor="#FFFFFF" stopOpacity={isNoir ? '0.06' : '0.14'} />
          <stop offset="84%" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={isNoir ? '0.22' : '0.46'} />
        </linearGradient>
        <linearGradient id={`label-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isNoir ? '#FFFFFF' : '#FFFFFF'} />
          <stop offset="100%" stopColor={isNoir ? '#F2ECE1' : '#F6F0E6'} />
        </linearGradient>
      </defs>

      {/* Soft studio ground reflection shadow */}
      <ellipse cx="110" cy="234" rx="60" ry="7.5" fill="#1A130D" opacity="0.2" />
      <ellipse cx="110" cy="232" rx="44" ry="4" fill="#1A130D" opacity="0.16" />

      {/* Luxury Cap */}
      {isGlassCap ? (
        <>
          <rect x="81" y="30" width="58" height="46" rx="5" fill={`url(#cap-${safeId})`} stroke="#CFC5B6" strokeWidth="1.2" />
          <rect x="92" y="36" width="36" height="34" rx="3" fill="#FFFFFF" opacity="0.32" />
          <rect x="85" y="33" width="6" height="38" rx="2" fill="#FFFFFF" opacity="0.72" />
        </>
      ) : (
        <>
          <rect x="84" y="32" width="52" height="44" rx="4" fill={`url(#cap-${safeId})`} />
          <rect x="84" y="32" width="52" height="4" rx="2" fill="#FFFFFF" opacity="0.26" />
        </>
      )}

      {/* Brushed Gold Atomizer Collar */}
      <rect x="90" y="76" width="40" height="13" rx="2" fill="#C9A45C" />
      <rect x="90" y="79" width="40" height="2.5" fill="#F5E3AC" opacity="0.7" />
      <rect x="94" y="85" width="32" height="2" fill="#7D5C18" opacity="0.55" />

      {/* Heavy Crystal Outer Glass Flacon */}
      <rect
        x={bodyX}
        y="89"
        width={bodyW}
        height="140"
        rx={bodyRx}
        fill={isNoir ? '#0D0B0A' : '#FFFFFF'}
        fillOpacity={isNoir ? '0.96' : '0.46'}
        stroke={isNoir ? '#2F2821' : '#C7BBA9'}
        strokeWidth="1.3"
      />

      {/* Inner Perfumed Liquid Chamber */}
      <rect
        x={bodyX + 8}
        y="101"
        width={bodyW - 16}
        height="108"
        rx="6"
        fill={`url(#liquid-${safeId})`}
      />
      {!isNoir && (
        <rect x={bodyX + 9} y="101" width={bodyW - 18} height="3" rx="1.5" fill="#FFFFFF" opacity="0.6" />
      )}

      {/* Thick Optical Punt Glass Base */}
      {!isNoir && (
        <>
          <rect x={bodyX + 5} y="209" width={bodyW - 10} height="16" rx="5" fill="#FFFFFF" opacity="0.46" />
          <rect x={bodyX + 10} y="222" width={bodyW - 20} height="2.5" rx="1.25" fill="#C9A45C" opacity="0.42" />
        </>
      )}

      {/* Faceted Vertical Studio Reflections */}
      <rect
        x={bodyX}
        y="89"
        width={bodyW}
        height="140"
        rx={bodyRx}
        fill={`url(#glass-${safeId})`}
      />
      <rect x={bodyX + 12} y="95" width="5" height="120" rx="2.5" fill="#FFFFFF" opacity={isNoir ? '0.2' : '0.56'} />
      <rect x={bodyX + bodyW - 16} y="98" width="3" height="114" rx="1.5" fill="#FFFFFF" opacity={isNoir ? '0.16' : '0.42'} />

      {/* Embossed Ivory & Gold Foil Front Label with REAL Mia She Logo */}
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
        strokeOpacity="0.48"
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
      <line x1="86" y1="164" x2="134" y2="164" stroke="#C9A45C" strokeWidth="0.75" />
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
