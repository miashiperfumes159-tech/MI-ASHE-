import React from 'react';
import { ArrowRight, Heart, Leaf, ShieldCheck, Truck } from 'lucide-react';
import { PERFUMES } from '../data/perfumes';
import { BottleIllustration, BrandMark } from './BrandMark';
import { useStore } from '../context/StoreContext';

export const SplitBanners: React.FC = () => {
  const { setActiveCategory, setSelectedPerfume } = useStore();
  const featuredFresh = PERFUMES.find((p) => p.id === 'ambravex') ?? PERFUMES[0];

  const handleGiftSets = () => {
    setActiveCategory('Gift Sets');
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* 50/50 Editorial Split Banners (exact template composition) */}
      <section className="w-full" aria-label="Curated highlights">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-2">
          {/* Left: Dark Espresso Gift Set Banner */}
          <div className="relative flex min-h-[300px] items-center justify-between overflow-hidden bg-gradient-to-br from-[#2E2118] via-[#1B130E] to-[#110C09] px-7 py-12 md:px-14">
            <div className="relative z-10 max-w-xs">
              <h3 className="font-serif text-3xl font-normal leading-[1.08] text-[#FAF8F5] uppercase md:text-[38px]">
                A Gift That
                <br />
                Speaks Volumes
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D8CEC0]">
                Explore our gold-foiled discovery and collector gift sets for every memorable occasion.
              </p>
              <button
                type="button"
                onClick={handleGiftSets}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#FAF8F5] px-5 text-xs font-semibold text-[#17120E] transition-colors hover:bg-[#E5C878] whitespace-nowrap cursor-pointer"
              >
                <span>Shop Gift Sets</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative hidden sm:flex flex-col items-center justify-center pr-2">
              <div className="flex h-48 w-52 flex-col items-center justify-center rounded-xl border border-[#C9A45C]/35 bg-[#120D0A] p-5 shadow-2xl">
                <BrandMark variant="dark" heightClass="h-16" showSubline />
                <div className="mt-4 h-px w-20 bg-[#C9A45C]/50" />
                <p className="mt-3 text-[10px] tracking-[0.2em] text-[#E5C878] uppercase">
                  Curated Trio Box
                </p>
              </div>
            </div>
          </div>

          {/* Right: Warm Champagne New Arrival Banner */}
          <div className="relative flex min-h-[300px] items-center justify-between overflow-hidden bg-gradient-to-br from-[#EFECE7] via-[#EAE3D8] to-[#DFD5C5] px-7 py-12 md:px-14">
            <div className="relative z-10 max-w-xs">
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#6E6356] uppercase">
                New Arrival
              </p>
              <h3 className="mt-1 font-serif text-3xl font-normal leading-[1.08] text-[#1C1814] uppercase md:text-[38px]">
                Fresh
                <br />
                Perspective
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#574E45]">
                Ambravex blends radiant citrus, glowing golden amber, and polished dry woods.
              </p>
              <button
                type="button"
                onClick={() => setSelectedPerfume(featuredFresh)}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-full border border-[#1C1814] bg-transparent px-5 text-xs font-semibold text-[#1C1814] transition-colors hover:bg-[#1C1814] hover:text-[#FAF8F5] whitespace-nowrap cursor-pointer"
              >
                <span>Shop New In</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative hidden sm:flex items-center gap-4">
              <div className="h-52 w-44">
                <BottleIllustration
                  name={featuredFresh.name}
                  liquidHex={featuredFresh.visual.liquidHex}
                  attenuationHex={featuredFresh.visual.attenuationHex}
                  volumeLabel="100 ML"
                  capStyle="espresso"
                />
              </div>
              <p className="hidden xl:block font-serif text-xl italic leading-tight text-[#2A221A]">
                Same
                <br />
                Moments
                <br />
                New
                <br />
                Perspective
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Trust & Promise Strip on pure white */}
      <section className="border-b border-[#EAE3D8] bg-white py-10 md:py-12" aria-label="Our promises">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 md:grid-cols-4 md:px-10">
          {[
            { Icon: Leaf, title: 'Premium Quality', desc: 'Sourced from the finest botanical oils.' },
            { Icon: Heart, title: 'Cruelty Free', desc: 'Thoughtfully crafted, never tested on animals.' },
            { Icon: Truck, title: 'Free Shipping', desc: 'Complimentary on orders above ₹4,999.' },
            { Icon: ShieldCheck, title: 'Secure Packaging', desc: 'Cushioned gift boxing so flacons arrive pristine.' },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <Icon className="h-6 w-6 text-[#2A231D] stroke-[1.5]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[#1C1814]">{title}</p>
              <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-[#7D7265]">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
