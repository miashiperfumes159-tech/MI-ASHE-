import React from 'react';
import { Award, Leaf, ShieldCheck, Truck } from 'lucide-react';
import { PERFUMES } from '../data/perfumes';
import { BottleIllustration } from './BrandMark';
import { useStore } from '../context/StoreContext';

export const SplitBanners: React.FC = () => {
  const { setActiveCategory, setSelectedPerfume, applyPromoCode, setCartOpen } = useStore();
  const giftScent = PERFUMES.find((p) => p.id === 'divera') ?? PERFUMES[0];
  const noirScent = PERFUMES.find((p) => p.id === 'oudraven') ?? PERFUMES[0];
  const offerScent = PERFUMES.find((p) => p.id === 'majestor') ?? PERFUMES[0];

  const handleGiftSets = () => {
    setActiveCategory('Gift Sets');
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLuxury = () => {
    setActiveCategory('Luxury Collection');
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFirstOrder = () => {
    applyPromoCode('MIASHE10');
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* 3-Column Editorial Promo Strip matching reference */}
      <section className="bg-[#FAF8F5] py-4 md:py-8" aria-label="Curated highlights">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 md:grid-cols-3 md:gap-5 md:px-10">
          {/* Card 1: Dark Obsidian Exclusive Offer */}
          <div className="group relative flex min-h-[225px] items-center justify-between overflow-hidden rounded-xl bg-gradient-to-br from-[#231912] via-[#120D09] to-[#0A0806] p-6 text-[#FAF8F5]">
            <div className="relative z-10 max-w-[175px]">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#D9B66B] uppercase">
                Exclusive Offer
              </p>
              <h3 className="mt-1.5 font-serif text-[26px] font-normal leading-[1.12]">
                Get 10% Off On Your First Order
              </h3>
              <button
                type="button"
                onClick={handleFirstOrder}
                className="mt-5 inline-flex h-8 items-center rounded-sm bg-[#D9B66B] px-4 text-[10px] font-bold tracking-[0.14em] uppercase text-[#0D0B09] transition-colors hover:bg-[#E7CA82] cursor-pointer"
              >
                Shop Now
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPerfume(offerScent);
                setCartOpen(false);
              }}
              aria-label={`Inspect ${offerScent.name}`}
              className="relative h-44 w-32 shrink-0 overflow-hidden rounded-lg border border-[#D9B66B]/35 bg-[#F5F2ED] shadow-xl shadow-black/40 transition-transform duration-300 group-hover:scale-105 cursor-pointer"
            >
              <BottleIllustration
                name={offerScent.name}
                silhouette="regal"
                fit="cover"
              />
            </button>
          </div>

          {/* Card 2: Soft Champagne Blush Gift Sets */}
          <div className="group relative flex min-h-[225px] items-center justify-between overflow-hidden rounded-xl border border-[#E9E0D4] bg-gradient-to-br from-[#F7F1EA] via-[#F2E9DF] to-[#E9DDD0] p-6 text-[#1C1814]">
            <div className="relative z-10 max-w-[175px]">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9E792C] uppercase">
                Gift Sets
              </p>
              <h3 className="mt-1.5 font-serif text-[26px] font-normal leading-[1.12]">
                Perfect Gifts For Every Occasion
              </h3>
              <button
                type="button"
                onClick={handleGiftSets}
                className="mt-5 inline-flex h-8 items-center rounded-sm border border-[#1C1814]/45 bg-white/60 px-4 text-[10px] font-bold tracking-[0.14em] uppercase text-[#1C1814] transition-colors hover:bg-[#1C1814] hover:text-[#FAF8F5] cursor-pointer"
              >
                Explore Gifts
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPerfume(giftScent)}
              aria-label={`Inspect ${giftScent.name}`}
              className="relative h-44 w-32 shrink-0 overflow-hidden rounded-lg border border-[#C9A45C]/30 bg-[#F5F2ED] shadow-lg shadow-[#3E2F20]/15 transition-transform duration-300 group-hover:scale-105 cursor-pointer"
            >
              <BottleIllustration
                name={giftScent.name}
                silhouette="blush"
                fit="cover"
              />
            </button>
          </div>

          {/* Card 3: Midnight Noir Limited Edition */}
          <div className="group relative flex min-h-[225px] items-center justify-between overflow-hidden rounded-xl bg-gradient-to-br from-[#1C1612] via-[#100C09] to-[#060504] p-6 text-[#FAF8F5]">
            <div className="relative z-10 max-w-[175px]">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#D9B66B] uppercase">
                Limited Edition
              </p>
              <h3 className="mt-1.5 font-serif text-[26px] font-normal leading-[1.12]">
                Luxury Collection Just For You
              </h3>
              <button
                type="button"
                onClick={handleLuxury}
                className="mt-5 inline-flex h-8 items-center rounded-sm bg-[#D9B66B] px-4 text-[10px] font-bold tracking-[0.14em] uppercase text-[#0D0B09] transition-colors hover:bg-[#E7CA82] cursor-pointer"
              >
                Discover Now
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPerfume(noirScent)}
              aria-label={`Inspect ${noirScent.name}`}
              className="relative h-44 w-32 shrink-0 overflow-hidden rounded-lg border border-[#D9B66B]/35 bg-[#F4F2EE] shadow-xl shadow-black/45 transition-transform duration-300 group-hover:scale-105 cursor-pointer"
            >
              <BottleIllustration
                name={noirScent.name}
                silhouette="noir"
                fit="cover"
              />
            </button>
          </div>
        </div>
      </section>

      {/* Why Choose Mia She? 4-Column Trust Bar */}
      <section className="border-y border-[#EAE3D8] bg-white py-10 md:py-12" aria-label="Why choose Mia She">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <p className="text-center text-[11px] font-semibold tracking-[0.22em] text-[#7D6A4E] uppercase">
            Why Choose Mia She?
          </p>
          <div className="mt-7 grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {[
              { Icon: Leaf, title: 'Authentic & Original', desc: '100% genuine Eau de Parfum.' },
              { Icon: ShieldCheck, title: 'Secure Shopping', desc: 'Direct tracking & WhatsApp support.' },
              { Icon: Truck, title: 'Fast Delivery', desc: 'Free shipping above ₹4,999.' },
              { Icon: Award, title: 'Satisfaction Guarantee', desc: 'Hand-packed in luxury gold boxes.' },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left sm:justify-center gap-3">
                <Icon className="h-6 w-6 shrink-0 text-[#B48C3C] stroke-[1.4]" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#1C1814]">{title}</p>
                  <p className="mt-0.5 text-[11px] text-[#7D7265]">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
