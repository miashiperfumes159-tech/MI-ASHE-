import React from 'react';
import { ArrowRight } from 'lucide-react';
import { type ShopCategory } from '../data/perfumes';
import { BottleIllustration } from './BrandMark';
import { useStore } from '../context/StoreContext';

interface CategoryItem {
  id: ShopCategory;
  label: string;
  liquidHex: string;
  attenuationHex: string;
  capStyle: 'gold' | 'espresso';
  name: string;
  tintBg: string;
}

const CATEGORIES: CategoryItem[] = [
  { id: 'Men', label: "Men's Perfumes", name: 'Oudraven', liquidHex: '#4E3724', attenuationHex: '#23160C', capStyle: 'espresso', tintBg: '#EFEAE3' },
  { id: 'Women', label: "Women's Perfumes", name: 'Divera', liquidHex: '#D86A8B', attenuationHex: '#8E2949', capStyle: 'gold', tintBg: '#F6EAEB' },
  { id: 'Unisex', label: 'Unisex', name: 'Ambravex', liquidHex: '#E5CF6F', attenuationHex: '#A68928', capStyle: 'gold', tintBg: '#F4EFE4' },
  { id: 'Gift Sets', label: 'Gift Sets', name: 'Reign', liquidHex: '#D8A24A', attenuationHex: '#7A5216', capStyle: 'gold', tintBg: '#F2EBE5' },
  { id: 'Miniatures', label: 'Miniatures', name: 'Deep Azure', liquidHex: '#4692B8', attenuationHex: '#184A69', capStyle: 'gold', tintBg: '#EBF2F6' },
  { id: 'All', label: 'Fresh & Aquatic', name: 'Bleuvant', liquidHex: '#73A6C8', attenuationHex: '#2E5E82', capStyle: 'espresso', tintBg: '#EDF2F5' },
  { id: 'Luxury Collection', label: 'Luxury Collection', name: 'Majestor', liquidHex: '#DC8531', attenuationHex: '#8C440C', capStyle: 'gold', tintBg: '#F2ECE1' },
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
      className="bg-[#FAF8F5] py-14 md:py-16"
      aria-label="Shop by Category"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#7D7265] uppercase">
              Shop by Category
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#1C1814] md:text-4xl">
              Find Your Signature
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleSelect('All')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1814] transition-colors hover:text-[#9E792C] whitespace-nowrap cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-7 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 lg:mt-9 lg:grid lg:grid-cols-7 lg:gap-4 lg:overflow-visible">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id && cat.label !== 'Fresh & Aquatic';
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => handleSelect(cat.id)}
                className="group flex min-w-[78px] shrink-0 snap-start flex-col items-center text-center focus-visible:outline-none active:scale-95 transition-transform cursor-pointer lg:min-w-0"
              >
                <span
                  className={`relative flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full p-2 transition-all duration-200 sm:h-24 sm:w-24 lg:h-28 lg:w-28 lg:p-2.5 ${
                    isSelected
                      ? 'ring-2 ring-[#17120E] ring-offset-2 ring-offset-[#FAF8F5]'
                      : 'border border-[#E7E0D5] group-hover:-translate-y-1 group-hover:border-[#C9A45C]'
                  }`}
                  style={{ backgroundColor: cat.tintBg }}
                >
                  <BottleIllustration
                    name={cat.name}
                    liquidHex={cat.liquidHex}
                    attenuationHex={cat.attenuationHex}
                    capStyle={cat.capStyle}
                    volumeLabel=""
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="mt-2.5 text-[11px] font-medium leading-tight text-[#2A241E] transition-colors group-hover:text-[#9E792C] sm:text-xs">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
