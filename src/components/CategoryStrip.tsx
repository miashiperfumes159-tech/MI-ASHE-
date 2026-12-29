import React from 'react';
import { type ShopCategory } from '../data/perfumes';
import { BottleIllustration, type BottleSilhouette } from './BrandMark';
import { useStore } from '../context/StoreContext';

interface CategoryItem {
  id: ShopCategory;
  title: string;
  subtitle: string;
  name: string;
  liquidHex: string;
  attenuationHex: string;
  capStyle: 'gold' | 'espresso';
  silhouette: BottleSilhouette;
  tintBg: string;
}

const CATEGORIES: CategoryItem[] = [
  { id: 'Women', title: 'Women', subtitle: 'Perfumes', name: 'Divera', liquidHex: '#E59BB0', attenuationHex: '#B45674', capStyle: 'gold', silhouette: 'blush', tintBg: '#F6ECEE' },
  { id: 'Men', title: 'Men', subtitle: 'Perfumes', name: 'Oudraven', liquidHex: '#1C1613', attenuationHex: '#0A0807', capStyle: 'espresso', silhouette: 'noir', tintBg: '#EFECE8' },
  { id: 'Unisex', title: 'Unisex', subtitle: 'Perfumes', name: 'Ambravex', liquidHex: '#E4C276', attenuationHex: '#A67A28', capStyle: 'gold', silhouette: 'champagne', tintBg: '#F5F0E6' },
  { id: 'Gift Sets', title: 'Gift Sets', subtitle: 'Perfect Gifts', name: 'Reign', liquidHex: '#D8A24A', attenuationHex: '#84551A', capStyle: 'gold', silhouette: 'regal', tintBg: '#F3EAE6' },
  { id: 'Miniatures', title: 'Miniatures', subtitle: 'Travel Sprays', name: 'Deep Azure', liquidHex: '#4E99BE', attenuationHex: '#1B5272', capStyle: 'gold', silhouette: 'faceted', tintBg: '#EEF2F4' },
  { id: 'Luxury Collection', title: 'Luxury', subtitle: 'Collection', name: 'Majestor', liquidHex: '#DC8531', attenuationHex: '#8C440C', capStyle: 'gold', silhouette: 'regal', tintBg: '#F4EDE3' },
];

export const CategoryStrip: React.FC = () => {
  const { activeCategory, setActiveCategory } = useStore();

  const handleSelect = (id: ShopCategory) => {
    setActiveCategory(id);
    const el = document.getElementById('collections');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="categories"
      className="relative z-20 -mt-5 bg-transparent px-4 pb-6 md:-mt-8 md:px-10 md:pb-10"
      aria-label="Shop by Category"
    >
      <div className="mx-auto max-w-7xl rounded-2xl border border-[#EAE3D8] bg-white px-4 py-4 shadow-lg shadow-[#1C1814]/[0.06] md:px-8 md:py-5">
        <div className="flex items-center gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.title}
                type="button"
                onClick={() => handleSelect(cat.id)}
                className={`group flex min-w-[138px] shrink-0 snap-start items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors active:scale-95 cursor-pointer lg:min-w-0 ${
                  isSelected ? 'bg-[#F6F1E7]' : 'hover:bg-[#FAF8F5]'
                }`}
              >
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border p-1.5 transition-all duration-200 ${
                    isSelected
                      ? 'border-[#C9A45C] ring-1 ring-[#C9A45C]'
                      : 'border-[#E8E1D6] group-hover:border-[#C9A45C]'
                  }`}
                  style={{ backgroundColor: cat.tintBg }}
                >
                  <BottleIllustration
                    name={cat.name}
                    liquidHex={cat.liquidHex}
                    attenuationHex={cat.attenuationHex}
                    capStyle={cat.capStyle}
                    silhouette={cat.silhouette}
                    volumeLabel=""
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold tracking-[0.1em] text-[#1C1814] uppercase group-hover:text-[#9E792C]">
                    {cat.title}
                  </span>
                  <span className="block text-[11px] text-[#7D7265]">
                    {cat.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
