import React, { useMemo, useState } from 'react';
import { ArrowRight, Heart, MessageCircle, Search, Star } from 'lucide-react';
import { PERFUMES, formatPrice, getWhatsAppUrl, type ShopCategory } from '../data/perfumes';
import { BottleIllustration, type BottleSilhouette } from './BrandMark';
import { useStore } from '../context/StoreContext';

const SILHOUETTES: BottleSilhouette[] = ['faceted', 'noir', 'blush', 'regal', 'champagne'];

const FILTER_TABS: ShopCategory[] = [
  'All',
  'Men',
  'Women',
  'Unisex',
  'Gift Sets',
  'Miniatures',
  'Luxury Collection',
];

export const CollectionSection: React.FC = () => {
  const {
    currency,
    setCurrency,
    addToCart,
    setSelectedPerfume,
    wishlist,
    toggleWishlist,
    activeCategory,
    setActiveCategory,
  } = useStore();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PERFUMES.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.shopCategories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
        p.notes.top.some((n) => n.toLowerCase().includes(q)) ||
        p.notes.heart.some((n) => n.toLowerCase().includes(q)) ||
        p.notes.base.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query]);

  return (
    <section
      id="collections"
      className="bg-[#FAF8F5] py-12 pb-20 md:py-16 md:pb-24"
      aria-label="Our Most Loved Scents"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        {/* Centered Editorial Heading with Gold Diamond Ornament */}
        <div className="relative text-center">
          <p className="text-[10px] font-semibold tracking-[0.26em] text-[#B48C3C] uppercase md:text-[11px]">
            Best Sellers
          </p>
          <h2 className="mt-1 font-serif text-3xl font-medium text-[#1C1814] md:text-[42px]">
            Our Most Loved Scents
          </h2>
          <div className="mx-auto mt-2.5 flex max-w-[200px] items-center justify-center gap-2.5" aria-hidden="true">
            <span className="h-px flex-1 bg-[#D8C59B]" />
            <span className="h-2 w-2 rotate-45 border border-[#B48C3C]" />
            <span className="h-px flex-1 bg-[#D8C59B]" />
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setQuery('');
            }}
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#1C1814] hover:text-[#9E792C] transition-colors whitespace-nowrap cursor-pointer md:absolute md:right-0 md:top-6 md:mt-0"
          >
            <span>View All Products</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Utility Search + Currency Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#877C6F]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes or scents..."
              aria-label="Search fragrances"
              className="h-9 w-full rounded-full border border-[#DDD4C7] bg-white pl-9 pr-3 text-xs text-[#1C1814] placeholder-[#8E8478] focus:border-[#17120E] focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#DDD4C7] bg-white p-0.5" role="group" aria-label="Currency selector">
            {(['INR', 'USD'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`h-8 rounded-full px-3 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  currency === c ? 'bg-[#17120E] text-[#FAF8F5]' : 'text-[#665E54] hover:text-[#1C1814]'
                }`}
              >
                {c === 'INR' ? '₹ INR' : '$ USD'}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar -mx-5 px-5 md:mx-0 md:px-0" role="tablist" aria-label="Filter collection">
          {FILTER_TABS.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`h-9 rounded-full px-4 text-xs font-medium transition-colors border whitespace-nowrap shrink-0 active:scale-95 cursor-pointer ${
                  active
                    ? 'border-[#17120E] bg-[#17120E] text-[#FAF8F5]'
                    : 'border-[#E0D8CC] bg-white text-[#574E45] hover:border-[#C9A45C] hover:text-[#1C1814]'
                }`}
              >
                {cat === 'All' ? 'All Scents' : cat}
              </button>
            );
          })}
        </div>

        {/* Product Cards Grid — 2-col native app grid on phones, 3-col editorial on desktop */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E6DFD5] bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl text-[#1C1814]">No scents match your filter</p>
            <p className="mt-1.5 text-sm text-[#665E54]">Try resetting filters or searching for rose, bergamot, vanilla, or oud.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="mt-5 h-11 rounded-full bg-[#17120E] px-6 text-xs font-medium text-[#FAF8F5] hover:bg-[#33261C] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-8 lg:grid-cols-3 lg:gap-6">
            {filtered.map((perfume, idx) => {
              const v100 = perfume.variants[0];
              const isWished = wishlist.includes(perfume.id);
              const capStyle = idx % 2 === 0 ? 'espresso' : 'gold';
              const isDarkScent =
                perfume.id === 'oudraven' ||
                perfume.id === 'alpha-noir' ||
                perfume.id === 'venomous';
              const isRoseScent = perfume.id === 'divera' || perfume.id === 'aureve';
              const silhouette: BottleSilhouette = isDarkScent
                ? 'noir'
                : isRoseScent
                ? 'blush'
                : SILHOUETTES[idx % SILHOUETTES.length];

              return (
                <article
                  key={perfume.id}
                  className="group flex flex-col rounded-xl border border-[#EAE3D8] bg-white p-2.5 transition-all duration-200 sm:p-3.5 hover:-translate-y-0.5 hover:border-[#D9B66B]/70 hover:shadow-lg hover:shadow-[#2A1E15]/[0.07]"
                >
                  {/* Crisp light-ivory studio frame */}
                  <div className="relative flex aspect-[4/4] w-full items-center justify-center overflow-hidden rounded-lg bg-[#F5F2ED] p-2 sm:aspect-[4/3.5] sm:p-4">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(perfume.id)}
                      aria-label={isWished ? `Remove ${perfume.name} from wishlist` : `Save ${perfume.name} to wishlist`}
                      className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#4B443D] transition-transform active:scale-90 hover:text-[#9B1C1C] cursor-pointer sm:right-3 sm:top-3"
                    >
                      <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isWished ? 'fill-[#9B1C1C] text-[#9B1C1C]' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPerfume(perfume)}
                      className="h-full w-full max-w-[140px] cursor-pointer focus-visible:outline-none sm:max-w-[185px]"
                      aria-label={`Inspect ${perfume.name} in 3D`}
                    >
                      <BottleIllustration
                        name={perfume.name}
                        liquidHex={perfume.visual.liquidHex}
                        attenuationHex={perfume.visual.attenuationHex}
                        volumeLabel={v100.volumeLabel}
                        capStyle={capStyle}
                        silhouette={silhouette}
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col px-1 pb-1 pt-2.5 sm:px-1.5 sm:pt-4">
                    <h3 className="font-sans text-[13px] font-semibold leading-tight text-[#1C1814] sm:text-[15px] truncate">
                      <button
                        type="button"
                        onClick={() => setSelectedPerfume(perfume)}
                        className="text-left transition-colors hover:text-[#9E792C] cursor-pointer"
                      >
                        {perfume.name}
                      </button>
                    </h3>
                    <p className="mt-0.5 text-[10px] text-[#7D7265] sm:text-xs truncate">
                      {perfume.concentration} · {perfume.netQuantity}
                    </p>
                    <p className="mt-1 hidden sm:block line-clamp-1 text-[11px] text-[#8E8478]">
                      {perfume.fragranceProfile.slice(0, 4).join(' · ')}
                    </p>

                    <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:mt-2.5 sm:gap-2">
                      <p className="font-sans text-[13px] font-bold tabular-nums text-[#1C1814] sm:text-[15px]">
                        {formatPrice(v100.priceInr, v100.priceUsd, currency)}
                      </p>
                      <span className="hidden text-[10px] text-[#8E8478] sm:inline">Incl. all taxes</span>
                    </div>

                    <div className="mt-1 flex items-center gap-1 text-[11px] text-[#665E54] sm:mt-1.5 sm:gap-1.5 sm:text-xs">
                      <span className="inline-flex items-center gap-0.5 text-[#D99B26]" aria-label={`${perfume.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
                        ))}
                      </span>
                      <span className="tabular-nums text-[10px] text-[#7D7265] sm:text-[11px]">({perfume.reviewCount})</span>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 pt-1 sm:mt-4 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(perfume.id, v100.id, 1)}
                        className="flex h-9 flex-1 items-center justify-center rounded-full border border-[#CFC6B8] bg-transparent px-2 text-[11px] font-medium text-[#1C1814] transition-all active:scale-95 hover:border-[#17120E] hover:bg-[#17120E] hover:text-[#FAF8F5] whitespace-nowrap cursor-pointer sm:h-10 sm:px-3.5 sm:text-xs"
                      >
                        <span className="sm:hidden">Add</span>
                        <span className="hidden sm:inline">Add to Cart</span>
                      </button>
                      <a
                        href={getWhatsAppUrl(
                          `Hello Mia She, I would like to book *${perfume.name}* (${v100.volumeLabel} ${perfume.concentration}) — ${formatPrice(v100.priceInr, v100.priceUsd, currency)}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Book ${perfume.name} on WhatsApp`}
                        title="Book on WhatsApp"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#25D366]/65 bg-[#F4FBF6] text-[#125B2E] transition-all active:scale-95 hover:bg-[#25D366] hover:text-white sm:h-10 sm:w-10"
                      >
                        <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedPerfume(perfume)}
                        className="flex h-9 items-center justify-center rounded-full border border-[#C9A45C]/60 px-2.5 text-[10px] font-semibold tracking-[0.04em] text-[#8C6920] transition-all active:scale-95 hover:bg-[#C9A45C]/15 whitespace-nowrap cursor-pointer sm:h-10 sm:px-3 sm:text-[11px]"
                      >
                        3D
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
