export type ScentFamily =
  | 'Fresh & Aquatic'
  | 'Floral'
  | 'Amber & Gourmand'
  | 'Oud & Spice';

export type ShopCategory =
  | 'All'
  | 'Men'
  | 'Women'
  | 'Unisex'
  | 'Gift Sets'
  | 'Miniatures'
  | 'Luxury Collection';

export interface BottleSizeVariant {
  id: '30ml' | '50ml' | '100ml';
  label: string;
  volumeLabel: string;
  priceInr: number;
  priceUsd: number;
  stock: number;
  scaleFactor: number;
}

export interface PerfumeReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Perfume {
  id: string;
  slug: string;
  chapterIndex: number;
  name: string;
  shortWord: string;
  subtitle: string;
  family: ScentFamily;
  shopCategories: Array<Exclude<ShopCategory, 'All'>>;
  rating: number;
  reviewCount: number;
  concentration: string;
  netQuantity: string;
  featuredInScroll: boolean;
  mood: 'morning' | 'evening';
  intensity: 'light' | 'deep';
  noteProfile: 'floral-citrus' | 'amber-oud';
  description: string;
  story: string;
  fragranceProfile: string[];
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  longevityHours: string;
  sillage: string;
  longevityScore: number;
  sillageScore: number;
  caution: string;
  visual: {
    liquidHex: string;
    attenuationHex: string;
    accentHex: string;
    backdropFrom: string;
    backdropTo: string;
    rimLightHex: string;
    particleHex: string;
    labelTintHex: string;
    botanicalStyle: 'citrus' | 'rose' | 'amber' | 'oud' | 'jasmine' | 'saffron';
  };
  variants: BottleSizeVariant[];
  reviews: PerfumeReview[];
  tag?: string;
}

export const MIASHE_LOGO_URL = '/assets/aistudio/miashe_logo_transparent.png';
export const MIASHE_WORDMARK_URL = '/assets/aistudio/miashe_wordmark_transparent.png';

export const STANDARD_CAUTION =
  'For external use only. Avoid contact with eyes. Keep away from heat and flames. Keep out of reach of children.';

const toUsd = (inr: number) => Math.max(10, Math.round(inr / 83));

export const PERFUMES: Perfume[] = [
  {
    id: 'majestor',
    slug: 'majestor',
    chapterIndex: 1,
    name: 'Majestor',
    shortWord: 'MAJESTOR',
    subtitle: 'Amber · Balsamic · Fresh Spicy · Warm Spicy · Woody · Oud',
    family: 'Oud & Spice',
    shopCategories: ['Men', 'Unisex', 'Luxury Collection'],
    rating: 4.9,
    reviewCount: 284,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: true,
    mood: 'evening',
    intensity: 'deep',
    noteProfile: 'amber-oud',
    description:
      'Commanding golden amber melted over balsamic resins, crisp fresh spices, warm woods, and deep aged oud for an unmistakable signature.',
    story:
      'Majestor is crafted for regal evenings where warmth and authority meet in effortless equilibrium.',
    fragranceProfile: ['Amber', 'Balsamic', 'Fresh Spicy', 'Warm Spicy', 'Woody', 'Oud'],
    notes: {
      top: ['Fresh Spicy', 'Warm Spicy'],
      heart: ['Amber', 'Balsamic'],
      base: ['Woody', 'Oud'],
    },
    longevityHours: '12+ Hours',
    sillage: 'Commanding & Regal',
    longevityScore: 95,
    sillageScore: 92,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#DC8531',
      attenuationHex: '#8C440C',
      accentHex: '#E8A555',
      backdropFrom: '#3B210B',
      backdropTo: '#120D09',
      rimLightHex: '#F2B264',
      particleHex: '#F5CB8C',
      labelTintHex: '#FCF4E6',
      botanicalStyle: 'amber',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 8000, priceUsd: toUsd(8000), stock: 12, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r1', author: 'Vikramaditya Rao', city: 'Hyderabad', rating: 5, comment: 'Rich amber and balsamic oud that commands attention all evening without feeling heavy.', date: 'Dec 2026' },
    ],
    tag: 'Signature',
  },
  {
    id: 'divera',
    slug: 'divera',
    chapterIndex: 2,
    name: 'Divera',
    shortWord: 'DIVERA',
    subtitle: 'Fruity · Warm · Floral · Sweet · Vanilla · Plum · Musky',
    family: 'Floral',
    shopCategories: ['Women', 'Luxury Collection', 'Gift Sets'],
    rating: 5.0,
    reviewCount: 312,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: true,
    mood: 'evening',
    intensity: 'deep',
    noteProfile: 'floral-citrus',
    description:
      'Our crown jewel. Lush dark plum and sweet orchard fruit melt into warm velvety florals, creamy vanilla, and intoxicating skin musk.',
    story:
      'Divera pairs opulent sweetness with luminous poise—the most coveted 100 ml edition in the Mia She atelier.',
    fragranceProfile: ['Fruity', 'Warm', 'Floral', 'Sweet', 'Vanilla', 'Plum', 'Musky'],
    notes: {
      top: ['Fruity', 'Plum'],
      heart: ['Floral', 'Warm', 'Sweet'],
      base: ['Vanilla', 'Musky'],
    },
    longevityHours: '12+ Hours',
    sillage: 'Opulent & Magnetic',
    longevityScore: 96,
    sillageScore: 94,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#D86A8B',
      attenuationHex: '#8E2949',
      accentHex: '#EC8BA8',
      backdropFrom: '#3A1121',
      backdropTo: '#120D09',
      rimLightHex: '#F394B1',
      particleHex: '#F7C2D2',
      labelTintHex: '#FCF2F5',
      botanicalStyle: 'rose',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 9999, priceUsd: toUsd(9999), stock: 8, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r2', author: 'Meera Nair', city: 'New Delhi', rating: 5, comment: 'Velvet plum and warm vanilla in the most breathtaking flacon. Worth every rupee.', date: 'Dec 2026' },
    ],
    tag: 'Crown Jewel',
  },
  {
    id: 'ambravex',
    slug: 'ambravex',
    chapterIndex: 3,
    name: 'Ambravex',
    shortWord: 'AMBRAVEX',
    subtitle: 'Amber · Citrus · Woody',
    family: 'Amber & Gourmand',
    shopCategories: ['Unisex', 'Men', 'Luxury Collection'],
    rating: 4.9,
    reviewCount: 215,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: true,
    mood: 'morning',
    intensity: 'light',
    noteProfile: 'floral-citrus',
    description:
      'Architectural simplicity at its finest: luminous sun-kissed citrus flowing cleanly over glowing golden amber and polished dry woods.',
    story:
      'Designed as an everyday signature that transitions effortlessly from morning sunlight into warm dusk.',
    fragranceProfile: ['Amber', 'Citrus', 'Woody'],
    notes: {
      top: ['Citrus'],
      heart: ['Amber'],
      base: ['Woody'],
    },
    longevityHours: '9–11 Hours',
    sillage: 'Radiant & Crisp',
    longevityScore: 84,
    sillageScore: 78,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#E5CF6F',
      attenuationHex: '#A68928',
      accentHex: '#F0DC7E',
      backdropFrom: '#33290F',
      backdropTo: '#120D09',
      rimLightHex: '#F5DF82',
      particleHex: '#F9ECAD',
      labelTintHex: '#FCF7E8',
      botanicalStyle: 'citrus',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 6999, priceUsd: toUsd(6999), stock: 14, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r3', author: 'Rohan Kulkarni', city: 'Bengaluru', rating: 5, comment: 'Clean, radiant citrus anchored by warm amber. Impossible to over-spray.', date: 'Nov 2026' },
    ],
    tag: 'Bestseller',
  },
  {
    id: 'oudraven',
    slug: 'oudraven',
    chapterIndex: 4,
    name: 'Oudraven',
    shortWord: 'OUDRAVEN',
    subtitle: 'Woody · Oud · Warm Spicy · Amber · Aromatic · Smoky',
    family: 'Oud & Spice',
    shopCategories: ['Men', 'Unisex', 'Luxury Collection'],
    rating: 4.9,
    reviewCount: 196,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: true,
    mood: 'evening',
    intensity: 'deep',
    noteProfile: 'amber-oud',
    description:
      'Dark aromatic smoke swirling through rare woody oud, warm spices, and glowing deep amber—crafted for lingering nocturnal allure.',
    story:
      'Oudraven captures the quiet mystery of midnight incense drifting across sculpted stone courtyards.',
    fragranceProfile: ['Woody', 'Oud', 'Warm Spicy', 'Amber', 'Aromatic', 'Smoky'],
    notes: {
      top: ['Aromatic', 'Warm Spicy'],
      heart: ['Smoky', 'Amber'],
      base: ['Woody', 'Oud'],
    },
    longevityHours: '14+ Hours',
    sillage: 'Bold & Smoky',
    longevityScore: 98,
    sillageScore: 95,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#8E5B32',
      attenuationHex: '#46260E',
      accentHex: '#C9A45C',
      backdropFrom: '#0E261E',
      backdropTo: '#0A0D0B',
      rimLightHex: '#7BC0A5',
      particleHex: '#D9B662',
      labelTintHex: '#F3EFE6',
      botanicalStyle: 'oud',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 8000, priceUsd: toUsd(8000), stock: 10, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r4', author: 'Sana Siddiqui', city: 'Lucknow', rating: 5, comment: 'Deep smoky oud softened by golden amber. Unbelievable longevity.', date: 'Dec 2026' },
    ],
    tag: 'Reserve',
  },
  {
    id: 'aureve',
    slug: 'aureve',
    chapterIndex: 5,
    name: 'Aureve',
    shortWord: 'AUREVE',
    subtitle: 'Fruity · Woody · Vanilla · Sweet · Rose · Soft Spicy · Floral · Powdery',
    family: 'Floral',
    shopCategories: ['Women', 'Gift Sets'],
    rating: 4.9,
    reviewCount: 228,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: false,
    mood: 'morning',
    intensity: 'light',
    noteProfile: 'floral-citrus',
    description:
      'Luminous rose petals and powdery florals wrapped in soft spice, sweet vanilla warmth, juicy fruit, and sheer polished woods.',
    story:
      'Aureve embodies golden-hour femininity—delicate yet unmistakably present.',
    fragranceProfile: ['Fruity', 'Woody', 'Vanilla', 'Sweet', 'Rose', 'Soft Spicy', 'Floral', 'Powdery'],
    notes: {
      top: ['Fruity', 'Soft Spicy'],
      heart: ['Rose', 'Floral', 'Powdery'],
      base: ['Vanilla', 'Sweet', 'Woody'],
    },
    longevityHours: '10–12 Hours',
    sillage: 'Soft & Luminous',
    longevityScore: 86,
    sillageScore: 80,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#E8A5B4',
      attenuationHex: '#B66378',
      accentHex: '#EFC0CA',
      backdropFrom: '#361C24',
      backdropTo: '#120D09',
      rimLightHex: '#F3B4C2',
      particleHex: '#F7D7DE',
      labelTintHex: '#FCF6F7',
      botanicalStyle: 'rose',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 6999, priceUsd: toUsd(6999), stock: 15, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r5', author: 'Ananya Deshmukh', city: 'Mumbai', rating: 5, comment: 'Soft powdery rose with warm vanilla—pure grace from morning to night.', date: 'Nov 2026' },
    ],
    tag: 'Signature',
  },
  {
    id: 'velenza',
    slug: 'velenza',
    chapterIndex: 6,
    name: 'Velenza',
    shortWord: 'VELENZA',
    subtitle: 'Floral · Woody · Musky · Fruity · Fresh · Oriental · Sweet',
    family: 'Floral',
    shopCategories: ['Women', 'Unisex', 'Gift Sets'],
    rating: 4.8,
    reviewCount: 189,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: false,
    mood: 'morning',
    intensity: 'deep',
    noteProfile: 'floral-citrus',
    description:
      'A captivating interplay of fresh orchard fruits and radiant florals anchored by sweet oriental warmth, creamy musk, and refined woods.',
    story:
      'Velenza balances crisp modern freshness with timeless Eastern opulence.',
    fragranceProfile: ['Floral', 'Woody', 'Musky', 'Fruity', 'Fresh', 'Oriental', 'Sweet'],
    notes: {
      top: ['Fruity', 'Fresh'],
      heart: ['Floral', 'Sweet'],
      base: ['Oriental', 'Woody', 'Musky'],
    },
    longevityHours: '10–12 Hours',
    sillage: 'Graceful & Rich',
    longevityScore: 87,
    sillageScore: 82,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#E5CFA0',
      attenuationHex: '#B29258',
      accentHex: '#ECD8AC',
      backdropFrom: '#2F2516',
      backdropTo: '#120D09',
      rimLightHex: '#F0DCB0',
      particleHex: '#F5E7C6',
      labelTintHex: '#FCF9F1',
      botanicalStyle: 'jasmine',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 6999, priceUsd: toUsd(6999), stock: 13, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r6', author: 'Priya Menon', city: 'Kochi', rating: 5, comment: 'Fresh at first spray then blooms into the dreamiest musky floral.', date: 'Nov 2026' },
    ],
  },
  {
    id: 'bleuvant',
    slug: 'bleuvant',
    chapterIndex: 7,
    name: 'Bleuvant',
    shortWord: 'BLEUVANT',
    subtitle: 'Citrus · Woody · Aromatic · Fresh · Spicy · Amber · Musky',
    family: 'Fresh & Aquatic',
    shopCategories: ['Men', 'Unisex', 'Miniatures'],
    rating: 4.9,
    reviewCount: 241,
    concentration: 'Eau de Parfum',
    netQuantity: '50 ml',
    featuredInScroll: false,
    mood: 'morning',
    intensity: 'light',
    noteProfile: 'floral-citrus',
    description:
      'Bracing citrus zest and crisp aromatics cut through warm spice, amber depth, smooth musk, and tailored dry woods.',
    story:
      'Bleuvant is bottled poise in a compact 50 ml travel-ready signature flacon.',
    fragranceProfile: ['Citrus', 'Woody', 'Aromatic', 'Fresh', 'Spicy', 'Amber', 'Musky'],
    notes: {
      top: ['Citrus', 'Fresh'],
      heart: ['Aromatic', 'Spicy'],
      base: ['Woody', 'Amber', 'Musky'],
    },
    longevityHours: '8–10 Hours',
    sillage: 'Crisp & Tailored',
    longevityScore: 80,
    sillageScore: 76,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#73A6C8',
      attenuationHex: '#2E5E82',
      accentHex: '#8EC0E0',
      backdropFrom: '#102535',
      backdropTo: '#0C0F12',
      rimLightHex: '#8AC5EB',
      particleHex: '#C2E1F5',
      labelTintHex: '#F4F8FB',
      botanicalStyle: 'citrus',
    },
    variants: [
      { id: '50ml', label: '50 ml Eau de Parfum', volumeLabel: '50 ML', priceInr: 4500, priceUsd: toUsd(4500), stock: 20, scaleFactor: 0.88 },
    ],
    reviews: [
      { id: 'r7', author: 'Arjun Mehta', city: 'Pune', rating: 5, comment: 'Crisp, clean, and sharp all through work hours. Great 50 ml size.', date: 'Dec 2026' },
    ],
  },
  {
    id: 'royal-dominion',
    slug: 'royal-dominion',
    chapterIndex: 8,
    name: 'Royal Dominion',
    shortWord: 'DOMINION',
    subtitle: 'Woody · Oud · Warm Spicy · Amber · Leather · Rose · Musky · Vanilla · Balsamic',
    family: 'Oud & Spice',
    shopCategories: ['Men', 'Luxury Collection', 'Gift Sets'],
    rating: 5.0,
    reviewCount: 174,
    concentration: 'Eau de Parfum',
    netQuantity: '50 ml',
    featuredInScroll: false,
    mood: 'evening',
    intensity: 'deep',
    noteProfile: 'amber-oud',
    description:
      'A sumptuous palace tapestry uniting dark leather, crimson rose, warm spices, balsamic vanilla, musk, amber, and noble oud.',
    story:
      'Dense, sculptural, and richly layered—Royal Dominion commands every room it enters.',
    fragranceProfile: ['Woody', 'Oud', 'Warm Spicy', 'Amber', 'Leather', 'Rose', 'Floral', 'Musky', 'Vanilla', 'Balsamic'],
    notes: {
      top: ['Warm Spicy', 'Rose', 'Floral'],
      heart: ['Leather', 'Amber', 'Balsamic'],
      base: ['Woody', 'Oud', 'Vanilla', 'Musky'],
    },
    longevityHours: '12+ Hours',
    sillage: 'Noble & Intense',
    longevityScore: 96,
    sillageScore: 93,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#A63A3A',
      attenuationHex: '#5E1515',
      accentHex: '#D4AF37',
      backdropFrom: '#2E1111',
      backdropTo: '#120D09',
      rimLightHex: '#DA6A6A',
      particleHex: '#E5C36A',
      labelTintHex: '#FAF3E8',
      botanicalStyle: 'saffron',
    },
    variants: [
      { id: '50ml', label: '50 ml Eau de Parfum', volumeLabel: '50 ML', priceInr: 4500, priceUsd: toUsd(4500), stock: 16, scaleFactor: 0.88 },
    ],
    reviews: [
      { id: 'r8', author: 'Kabir Malhotra', city: 'Jaipur', rating: 5, comment: 'Leather, rose, and oud layered seamlessly. Incredible value at ₹4,500.', date: 'Dec 2026' },
    ],
    tag: 'New Release',
  },
  {
    id: 'avenor',
    slug: 'avenor',
    chapterIndex: 9,
    name: 'Avenor',
    shortWord: 'AVENOR',
    subtitle: 'Fruity · Sweet · Woody · Leather · Smoky · Musky · Tropical',
    family: 'Amber & Gourmand',
    shopCategories: ['Men', 'Unisex', 'Luxury Collection'],
    rating: 4.9,
    reviewCount: 203,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: false,
    mood: 'morning',
    intensity: 'deep',
    noteProfile: 'amber-oud',
    description:
      'Vibrant tropical fruit and sweet brightness collide boldly with smoked woods, supple leather accents, and deep confident musk.',
    story:
      'Avenor is tailored for leaders who appreciate contrast—sunlit energy grounded in smoky sophistication.',
    fragranceProfile: ['Fruity', 'Sweet', 'Woody', 'Leather', 'Smoky', 'Musky', 'Tropical'],
    notes: {
      top: ['Fruity', 'Tropical', 'Sweet'],
      heart: ['Smoky', 'Leather'],
      base: ['Woody', 'Musky'],
    },
    longevityHours: '11–13 Hours',
    sillage: 'Assertive & Clean',
    longevityScore: 91,
    sillageScore: 89,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#C5B083',
      attenuationHex: '#6E5A33',
      accentHex: '#DFCAA0',
      backdropFrom: '#262016',
      backdropTo: '#120D09',
      rimLightHex: '#E8D5A8',
      particleHex: '#F2E4C2',
      labelTintHex: '#FAF7EF',
      botanicalStyle: 'oud',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 8000, priceUsd: toUsd(8000), stock: 11, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r9', author: 'Siddharth Verma', city: 'New Delhi', rating: 5, comment: 'Tropical fruit turning into smoky leather musk. A genuine compliment magnet.', date: 'Nov 2026' },
    ],
  },
  {
    id: 'deep-azure',
    slug: 'deep-azure',
    chapterIndex: 10,
    name: 'Deep Azure',
    shortWord: 'AZURE',
    subtitle: 'Marine · Aquatic · Woody · Aromatic · Warm Spicy',
    family: 'Fresh & Aquatic',
    shopCategories: ['Men', 'Unisex', 'Miniatures'],
    rating: 4.8,
    reviewCount: 256,
    concentration: 'Eau de Parfum',
    netQuantity: '30 ml',
    featuredInScroll: false,
    mood: 'morning',
    intensity: 'light',
    noteProfile: 'floral-citrus',
    description:
      'Ocean spray and mineral aquatic air sharpened with crisp aromatics, warm spice, and sun-bleached coastal driftwood.',
    story:
      'Pocket-sized luxury in a sleek 30 ml flacon—designed to carry open-sea freshness everywhere you travel.',
    fragranceProfile: ['Marine', 'Aquatic', 'Woody', 'Aromatic', 'Warm Spicy'],
    notes: {
      top: ['Marine', 'Aquatic'],
      heart: ['Aromatic', 'Warm Spicy'],
      base: ['Woody'],
    },
    longevityHours: '7–9 Hours',
    sillage: 'Fresh & Breeze-like',
    longevityScore: 76,
    sillageScore: 72,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#4692B8',
      attenuationHex: '#184A69',
      accentHex: '#6AB8DC',
      backdropFrom: '#0B2433',
      backdropTo: '#0A0E12',
      rimLightHex: '#73C2E8',
      particleHex: '#B6E3F7',
      labelTintHex: '#F2F8FB',
      botanicalStyle: 'citrus',
    },
    variants: [
      { id: '30ml', label: '30 ml Eau de Parfum', volumeLabel: '30 ML', priceInr: 2999, priceUsd: toUsd(2999), stock: 28, scaleFactor: 0.72 },
    ],
    reviews: [
      { id: 'r10', author: 'Devansh Joshi', city: 'Goa', rating: 5, comment: 'Crisp marine freshness with a subtle spicy drydown. Perfect 30 ml travel bottle.', date: 'Dec 2026' },
    ],
    tag: 'Travel Size',
  },
  {
    id: 'venomous',
    slug: 'venomous',
    chapterIndex: 11,
    name: 'Venomous',
    shortWord: 'VENOMOUS',
    subtitle: 'Fruity · Amber · Sweet · Powdery · Musky · Vanilla · Animalic Rose · Leather',
    family: 'Oud & Spice',
    shopCategories: ['Women', 'Unisex', 'Luxury Collection'],
    rating: 4.9,
    reviewCount: 162,
    concentration: 'Eau de Parfum',
    netQuantity: '50 ml',
    featuredInScroll: false,
    mood: 'evening',
    intensity: 'deep',
    noteProfile: 'amber-oud',
    description:
      'Seductive dark fruit and glowing amber laced with velvet powdery sweetness, vanilla, wild animalic rose, and supple leather.',
    story:
      'Crafted for fearless nights—intoxicating, daring, and unforgettable on skin.',
    fragranceProfile: ['Fruity', 'Amber', 'Sweet', 'Powdery', 'Musky', 'Vanilla', 'Animalic Rose', 'Leather'],
    notes: {
      top: ['Fruity', 'Sweet'],
      heart: ['Animalic Rose', 'Powdery', 'Leather'],
      base: ['Amber', 'Vanilla', 'Musky'],
    },
    longevityHours: '12+ Hours',
    sillage: 'Intoxicating & Bold',
    longevityScore: 94,
    sillageScore: 91,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#9C2B3B',
      attenuationHex: '#4E0E1A',
      accentHex: '#C94E61',
      backdropFrom: '#2C0E18',
      backdropTo: '#110A0C',
      rimLightHex: '#D96476',
      particleHex: '#EEB0B9',
      labelTintHex: '#FAF1F3',
      botanicalStyle: 'saffron',
    },
    variants: [
      { id: '50ml', label: '50 ml Eau de Parfum', volumeLabel: '50 ML', priceInr: 4500, priceUsd: toUsd(4500), stock: 14, scaleFactor: 0.88 },
    ],
    reviews: [
      { id: 'r11', author: 'Riya Kapoor', city: 'Mumbai', rating: 5, comment: 'Bold leather rose sweetened with amber vanilla—head-turning evening scent.', date: 'Nov 2026' },
    ],
  },
  {
    id: 'alpha-noir',
    slug: 'alpha-noir',
    chapterIndex: 12,
    name: 'Alpha Noir',
    shortWord: 'ALPHA',
    subtitle: 'Sweet · Honey · Vanilla · Lavender · Tobacco · Citrus · Aromatic',
    family: 'Amber & Gourmand',
    shopCategories: ['Men', 'Unisex'],
    rating: 4.9,
    reviewCount: 238,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: false,
    mood: 'evening',
    intensity: 'deep',
    noteProfile: 'amber-oud',
    description:
      'Golden honeycomb and smooth vanilla wrapped around aromatic French lavender, dark cured tobacco leaf, and sparkling citrus.',
    story:
      'Alpha Noir exudes warm charisma—sweet yet razor-sharp, classic yet unmistakably modern.',
    fragranceProfile: ['Sweet', 'Honey', 'Vanilla', 'Lavender', 'Tobacco', 'Citrus', 'Aromatic'],
    notes: {
      top: ['Citrus', 'Lavender', 'Aromatic'],
      heart: ['Honey', 'Sweet'],
      base: ['Tobacco', 'Vanilla'],
    },
    longevityHours: '12+ Hours',
    sillage: 'Warm & Magnetic',
    longevityScore: 93,
    sillageScore: 88,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#B87A2A',
      attenuationHex: '#5E380B',
      accentHex: '#DFA34A',
      backdropFrom: '#2C1C0B',
      backdropTo: '#120D09',
      rimLightHex: '#E8B15D',
      particleHex: '#F3D295',
      labelTintHex: '#FCF6E9',
      botanicalStyle: 'amber',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 5900, priceUsd: toUsd(5900), stock: 18, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r12', author: 'Aarav Chatterjee', city: 'Kolkata', rating: 5, comment: 'Honeyed tobacco and lavender perfected. Easily my top winter bottle.', date: 'Dec 2026' },
    ],
    tag: 'Bestseller',
  },
  {
    id: 'reign',
    slug: 'reign',
    chapterIndex: 13,
    name: 'Reign',
    shortWord: 'REIGN',
    subtitle: 'Sweet · Woody · Amber · Fruity · White Floral · Vanilla · Tobacco · Mossy · Honey · Citrus',
    family: 'Amber & Gourmand',
    shopCategories: ['Unisex', 'Men', 'Women', 'Gift Sets'],
    rating: 5.0,
    reviewCount: 271,
    concentration: 'Eau de Parfum',
    netQuantity: '100 ml',
    featuredInScroll: false,
    mood: 'evening',
    intensity: 'light',
    noteProfile: 'amber-oud',
    description:
      'Radiant citrus and lush white florals woven into golden honey, mossy forest depth, cured tobacco, sweet fruit, vanilla, and rich amber wood.',
    story:
      'A full-spectrum sovereign composition—balancing airy floral light against warm mossy amber opulence.',
    fragranceProfile: ['Sweet', 'Woody', 'Amber', 'Fruity', 'White Floral', 'Vanilla', 'Tobacco', 'Mossy', 'Honey', 'Citrus'],
    notes: {
      top: ['Citrus', 'Fruity', 'White Floral'],
      heart: ['Honey', 'Sweet', 'Amber'],
      base: ['Woody', 'Tobacco', 'Mossy', 'Vanilla'],
    },
    longevityHours: '12+ Hours',
    sillage: 'Sovereign & Balanced',
    longevityScore: 92,
    sillageScore: 87,
    caution: STANDARD_CAUTION,
    visual: {
      liquidHex: '#D8A24A',
      attenuationHex: '#7A5216',
      accentHex: '#ECC170',
      backdropFrom: '#2F220F',
      backdropTo: '#120D09',
      rimLightHex: '#F0CA7A',
      particleHex: '#F7E0AC',
      labelTintHex: '#FCF8EE',
      botanicalStyle: 'jasmine',
    },
    variants: [
      { id: '100ml', label: '100 ml Eau de Parfum', volumeLabel: '100 ML', priceInr: 5999, priceUsd: toUsd(5999), stock: 16, scaleFactor: 1.0 },
    ],
    reviews: [
      { id: 'r13', author: 'Nandini Iyer', city: 'Chennai', rating: 5, comment: 'Complex, warm, and effortlessly regal—honeyed moss and white florals shine.', date: 'Dec 2026' },
    ],
  },
];

export const SCROLL_PERFUMES = PERFUMES.filter((p) => p.featuredInScroll);

export const FREE_SHIPPING_THRESHOLD_INR = 4999;
export const STANDARD_SHIPPING_INR = 249;
export const FREE_SHIPPING_THRESHOLD_USD = 60;
export const STANDARD_SHIPPING_USD = 8;
export const PROMO_CODES: Record<string, { discountPct: number; label: string }> = {
  MIASHE10: { discountPct: 10, label: '10% Maison Welcome' },
  ROYAL15: { discountPct: 15, label: '15% Collector Privilege' },
};

export const WHATSAPP_NUMBER = '918054868505';
export const WHATSAPP_DISPLAY = '+91 8054868505';

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(amountInr: number, amountUsd: number, currency: 'INR' | 'USD'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amountUsd);
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amountInr);
}
