import React from 'react';
import { MIASHE_LOGO_URL, MIASHE_WORDMARK_URL } from '../data/perfumes';
import { getBottlePhotoUrl, type BottleStyleKey } from '../data/bottleImages';

interface BrandMarkProps {
  className?: string;
  heightClass?: string;
  variant?: 'light' | 'dark';
  showSubline?: boolean;
}

/**
 * Renders the new matte champagne-gold Mia She logo (transparent PNG
 * generated cleanly from the uploaded artwork).
 * - Compact header usage (`showSubline={false}`): displays the pure lotus + "MIA SHE" wordmark.
 * - Full crest usage (`showSubline={true}`): displays the complete logo including
 *   the lotus emblem, diamond divider, "LUXURY PERFUMES", and "More Than Just a Fragrance".
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  heightClass = 'h-12',
  variant = 'light',
  showSubline = false,
}) => {
  const src = showSubline ? MIASHE_LOGO_URL : MIASHE_WORDMARK_URL;
  const lightFilter = variant === 'light' ? 'brightness-[0.82] contrast-[1.12]' : '';

  return (
    <span className={`inline-flex items-center justify-center leading-none ${className}`}>
      <img
        src={src}
        alt={showSubline ? 'Mia She Luxury Perfumes — More Than Just a Fragrance' : 'Mia She'}
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain select-none ${lightFilter}`}
        draggable={false}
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
