import React from 'react';
import { MIASHE_LOGO_URL } from '../data/perfumes';
import { getBottlePhotoUrl, type BottleStyleKey } from '../data/bottleImages';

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

export type BottleSilhouette = BottleStyleKey;

interface BottleShowcaseCardProps {
  name: string;
  liquidHex?: string;
  attenuationHex?: string;
  volumeLabel?: string;
  capStyle?: 'gold' | 'espresso';
  silhouette?: BottleSilhouette;
  className?: string;
  fit?: 'contain' | 'cover';
}

/**
 * Displays the authentic high-resolution Mia She studio bottle photograph
 * matching each fragrance's distinct silhouette and glass finish.
 * Every bottle features the Mia She crimson/gold lotus logo clearly printed on its label.
 */
export const BottleIllustration: React.FC<BottleShowcaseCardProps> = ({
  name,
  silhouette,
  className = '',
  fit = 'cover',
}) => {
  const src = getBottlePhotoUrl(name, silhouette);

  return (
    <img
      src={src}
      alt={`${name} by Mia She Luxury Perfumes`}
      referrerPolicy="no-referrer"
      loading="eager"
      decoding="async"
      draggable={false}
      className={`h-full w-full select-none ${fit === 'contain' ? 'object-contain' : 'object-cover object-center'} ${className}`}
    />
  );
};
