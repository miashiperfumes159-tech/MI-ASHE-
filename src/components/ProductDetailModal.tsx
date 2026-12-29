import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, RotateCcw, ShoppingBag, Star, X } from 'lucide-react';
import { formatPrice, getWhatsAppUrl, type BottleSizeVariant } from '../data/perfumes';
import type { LightingMood } from '../three/PerfumeScene';
import { PerfumeCanvas } from './PerfumeCanvas';
import { useStore } from '../context/StoreContext';

export const ProductDetailModal: React.FC = () => {
  const { selectedPerfume, setSelectedPerfume, currency, addToCart, setCartOpen } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<BottleSizeVariant['id']>('100ml');
  const [exploded, setExploded] = useState(false);
  const [lightingMood, setLightingMood] = useState<LightingMood>('obsidian');
  const [dockOpen, setDockOpen] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    if (selectedPerfume) {
      setSelectedVariantId(selectedPerfume.variants[0]?.id ?? '100ml');
      setExploded(false);
      setLightingMood('obsidian');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedPerfume]);

  useEffect(() => {
    if (!selectedPerfume) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPerfume(null);
      if (e.key === 'h' || e.key === 'H') setDockOpen((prev) => !prev);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPerfume, setSelectedPerfume]);

  if (!selectedPerfume) return null;

  const variant =
    selectedPerfume.variants.find((v) => v.id === selectedVariantId) ?? selectedPerfume.variants[0];

  const handleAdd = () => {
    addToCart(selectedPerfume.id, variant.id, 1);
    setSelectedPerfume(null);
    setCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={() => setSelectedPerfume(null)}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl bg-[#FAF8F5] shadow-2xl sm:rounded-2xl lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Android grab handle */}
        <div className="pointer-events-none absolute left-1/2 top-2 z-30 h-1 w-10 -translate-x-1/2 rounded-full bg-white/50 sm:hidden" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setSelectedPerfume(null)}
          aria-label="Close product inspector"
          className="absolute right-4 top-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCD4C7] bg-white/95 text-[#1C1814] transition-colors hover:border-[#17120E] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Live 360° Interactive 3D Flacon Atelier (Dark espresso stage for radiant glass reflections) */}
        <div
          className="relative flex h-[360px] w-full flex-col overflow-hidden lg:h-auto lg:w-[54%]"
          style={{
            background:
              lightingMood === 'champagne'
                ? 'radial-gradient(ellipse at 50% 45%, #4A3B22 0%, #1C150E 80%)'
                : lightingMood === 'velvet'
                ? `radial-gradient(ellipse at 50% 45%, ${selectedPerfume.visual.backdropFrom} 0%, #0E0A07 80%)`
                : 'radial-gradient(ellipse at 50% 45%, #2B2017 0%, #110C09 80%)',
          }}
        >
          <div className="pointer-events-none absolute left-5 top-4 z-10">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#E5C878] uppercase">
              3D Flacon Atelier
            </p>
            <p className="mt-0.5 text-xs text-[#E0D6C6]">Drag to orbit 360° · Scroll to zoom</p>
          </div>

          <PerfumeCanvas
            perfume={selectedPerfume}
            mode="inspect"
            volumeLabel={variant.volumeLabel}
            scaleFactor={variant.scaleFactor}
            exploded={exploded}
            lightingMood={lightingMood}
            resetSignal={resetSignal}
            className="h-full w-full"
          />

          {/* Collapsible Bottom Control Dock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-full border border-[#E5C878]/35 bg-[#120D09]/92 px-3 py-1 text-[10px] font-medium tracking-[0.12em] text-[#EFE7DA] uppercase hover:text-[#E5C878] cursor-pointer"
            >
              {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
              <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
            </button>

            {dockOpen && (
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#E5C878]/25 bg-[#120D09]/92 px-3.5 py-2">
                <button
                  type="button"
                  onClick={() => setExploded((prev) => !prev)}
                  className={`h-8 rounded-full px-3.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    exploded
                      ? 'bg-[#E5C878] text-[#14100C]'
                      : 'border border-white/20 text-[#EFE7DA] hover:border-[#E5C878]'
                  }`}
                >
                  {exploded ? 'Cap Assembled' : 'Lift Cap View'}
                </button>

                <span className="h-4 w-px bg-white/15" aria-hidden="true" />

                <div className="inline-flex items-center gap-1" role="group" aria-label="Lighting preset">
                  {([
                    { id: 'obsidian', label: 'Espresso' },
                    { id: 'champagne', label: 'Champagne' },
                    { id: 'velvet', label: 'Velvet' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLightingMood(m.id)}
                      className={`h-8 rounded-full px-2.5 text-[11px] transition-colors whitespace-nowrap cursor-pointer ${
                        lightingMood === m.id
                          ? 'bg-white/15 text-[#E5C878] font-medium'
                          : 'text-[#C5BAAE] hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <span className="h-4 w-px bg-white/15" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setResetSignal((n) => n + 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-[#EFE7DA] hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
                  title="Reset camera"
                  aria-label="Reset camera"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Light Ivory Purchase Module & Olfactive Pyramid */}
        <div className="custom-scrollbar flex-1 overflow-y-auto bg-white p-6 md:p-8 lg:p-10">
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#9E792C] uppercase">
            {selectedPerfume.family}
            <span className="mx-2 text-[#C9A45C]/50" aria-hidden="true">·</span>
            <span className="text-[#7D7265]">{selectedPerfume.concentration}</span>
          </p>

          <h2 id="pdp-title" className="mt-1.5 font-serif text-4xl font-medium text-[#1C1814]">
            {selectedPerfume.name}
          </h2>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="font-sans text-2xl font-bold tabular-nums text-[#1C1814]">
              MRP: {formatPrice(variant.priceInr, variant.priceUsd, currency)}
            </p>
            <span className="text-[11px] text-[#7D7265]">(Inclusive of All Taxes)</span>
            <span className="inline-flex items-center gap-1 text-xs text-[#665E54]">
              <Star className="h-3.5 w-3.5 fill-[#D99B26] text-[#D99B26]" />
              <strong className="text-[#1C1814]">{selectedPerfume.rating}</strong> ({selectedPerfume.reviewCount})
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#574E45]">
            {selectedPerfume.description}
          </p>

          {/* Bottle Size / Net Quantity */}
          <div className="mt-6">
            <p className="mb-2.5 text-xs font-semibold text-[#1C1814]">
              Net Quantity: <span className="font-normal text-[#665E54]">{selectedPerfume.netQuantity} · {selectedPerfume.concentration}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {selectedPerfume.variants.map((v) => {
                const active = v.id === selectedVariantId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`flex min-w-[130px] flex-col items-start rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#17120E] bg-[#17120E] text-[#FAF8F5]'
                        : 'border-[#E0D8CC] bg-[#FAF8F5] text-[#1C1814] hover:border-[#C9A45C]'
                    }`}
                  >
                    <span className="text-xs font-semibold whitespace-nowrap">{v.volumeLabel}</span>
                    <span className={`mt-1 text-xs tabular-nums ${active ? 'text-[#E5C878]' : 'text-[#665E54]'}`}>
                      {formatPrice(v.priceInr, v.priceUsd, currency)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#17120E] px-6 text-xs font-semibold tracking-[0.06em] text-[#FAF8F5] transition-colors hover:bg-[#33261C] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Add {variant.volumeLabel} to Cart · {formatPrice(variant.priceInr, variant.priceUsd, currency)}</span>
          </button>

          <a
            href={getWhatsAppUrl(
              `Hello Mia She, I would like to order *${selectedPerfume.name}* (${variant.volumeLabel} ${selectedPerfume.concentration}) — ${formatPrice(variant.priceInr, variant.priceUsd, currency)}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] px-6 text-xs font-semibold tracking-[0.04em] text-[#125B2E] transition-colors hover:bg-[#E7F6EC]"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
            <span>Order on WhatsApp</span>
          </a>

          <p className="mt-2.5 text-center text-[11px] text-[#7D7265]">
            Complimentary gold gift box &amp; free shipping above {currency === 'INR' ? '₹4,999' : '$60'}.
          </p>

          {/* Fragrance Profile & Notes */}
          <div className="mt-7 border-t border-[#EAE3D8] pt-6">
            <h3 className="font-serif text-xl text-[#1C1814]">Fragrance Profile</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#4B443D]">
              {selectedPerfume.fragranceProfile.join(' · ')}
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex gap-4">
                <span className="w-12 shrink-0 font-semibold text-[#9E792C] uppercase">Top</span>
                <span className="text-[#4B443D]">{selectedPerfume.notes.top.join(' · ')}</span>
              </div>
              <div className="flex gap-4">
                <span className="w-12 shrink-0 font-semibold text-[#9E792C] uppercase">Heart</span>
                <span className="text-[#4B443D]">{selectedPerfume.notes.heart.join(' · ')}</span>
              </div>
              <div className="flex gap-4">
                <span className="w-12 shrink-0 font-semibold text-[#9E792C] uppercase">Base</span>
                <span className="text-[#4B443D]">{selectedPerfume.notes.base.join(' · ')}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-[11px] text-[#7D7265]">
                  <span>Longevity</span>
                  <span className="tabular-nums font-medium text-[#1C1814]">{selectedPerfume.longevityHours}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFEAE2]">
                  <div className="h-full rounded-full bg-[#C9A45C]" style={{ width: `${selectedPerfume.longevityScore}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-[#7D7265]">
                  <span>Sillage</span>
                  <span className="font-medium text-[#1C1814]">{selectedPerfume.sillage.split('&')[0].trim()}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFEAE2]">
                  <div className="h-full rounded-full bg-[#C9A45C]" style={{ width: `${selectedPerfume.sillageScore}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Story & Caution */}
          <div className="mt-6 border-t border-[#EAE3D8] pt-5">
            <h3 className="font-serif text-xl text-[#1C1814]">Perfumer&apos;s Note</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#574E45]">{selectedPerfume.story}</p>
          </div>

          <div className="mt-6 rounded-xl border border-[#EAE3D8] bg-[#FAF8F5] p-4">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#9E792C] uppercase">Caution</p>
            <p className="mt-1 text-xs leading-relaxed text-[#665E54]">
              {selectedPerfume.caution}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
