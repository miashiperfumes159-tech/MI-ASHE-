import blushImg from '../assets/images/miashe_lux_blush_1798796964983.jpg';
import noirImg from '../assets/images/miashe_lux_noir_1798796967592.jpg';
import regalImg from '../assets/images/miashe_lux_regal_1798796964121.jpg';
import champagneImg from '../assets/images/miashe_lux_champagne_1798796968028.jpg';
import azureImg from '../assets/images/miashe_lux_azure_1798796967600.jpg';
import velvetImg from '../assets/images/miashe_lux_velvet_1798796968308.jpg';

export type BottleStyleKey =
  | 'faceted'
  | 'noir'
  | 'blush'
  | 'regal'
  | 'champagne'
  | 'azure'
  | 'velvet';

export const BOTTLE_PHOTO_BY_STYLE: Record<BottleStyleKey, string> = {
  blush: blushImg,
  noir: noirImg,
  regal: regalImg,
  champagne: champagneImg,
  azure: azureImg,
  velvet: velvetImg,
  faceted: champagneImg,
};

const PERFUME_STYLE_MAP: Record<string, BottleStyleKey> = {
  majestor: 'regal',
  'royal dominion': 'regal',
  'royal-dominion': 'regal',
  divera: 'blush',
  aureve: 'blush',
  oudraven: 'noir',
  'alpha noir': 'noir',
  'alpha-noir': 'noir',
  venomous: 'noir',
  ambravex: 'champagne',
  avenor: 'champagne',
  velenza: 'velvet',
  reign: 'velvet',
  bleuvant: 'azure',
  'deep azure': 'azure',
  'deep-azure': 'azure',
};

export function resolveBottleStyle(nameOrId?: string, fallback: BottleStyleKey = 'champagne'): BottleStyleKey {
  if (!nameOrId) return fallback;
  const key = nameOrId.trim().toLowerCase();
  return PERFUME_STYLE_MAP[key] ?? fallback;
}

export function getBottlePhotoUrl(nameOrId?: string, explicitStyle?: BottleStyleKey): string {
  const mapped = nameOrId ? PERFUME_STYLE_MAP[nameOrId.trim().toLowerCase()] : undefined;
  const chosen: BottleStyleKey = mapped ?? explicitStyle ?? 'champagne';
  return BOTTLE_PHOTO_BY_STYLE[chosen] ?? champagneImg;
}
