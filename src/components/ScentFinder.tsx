import React, { useMemo, useState } from 'react';
import { Eye, MessageCircle, ShoppingBag } from 'lucide-react';
import { PERFUMES, formatPrice, getWhatsAppUrl, type Perfume } from '../data/perfumes';
import { BottleIllustration } from './BrandMark';
import { useStore } from '../context/StoreContext';

export const ScentFinder: React.FC = () => {
  const { currency, addToCart, setSelectedPerfume } = useStore();
  const [mood, setMood] = useState<'morning' | 'evening'>('evening');
  const [intensity, setIntensity] = useState<'light' | 'deep'>('deep');
  const [noteProfile, setNoteProfile] = useState<'floral-citrus' | 'amber-oud'>('amber-oud');

  const match: Perfume = useMemo(() => {
    const scored = PERFUMES.map((p) => {
      let score = 0;
      if (p.mood === mood) score += 2;
      if (p.intensity === intensity) score += 2;
      if (p.noteProfile === noteProfile) score += 3;
      return { p, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].p;
  }, [mood, intensity, noteProfile]);

  const variant100 = match.variants.find((v) => v.id === '100ml') ?? match.variants[0];

  return (
    <section
      id="find-scent"
      className="border-t border-[#EAE3D8] bg-white py-16 md:py-22"
      aria-label="Interactive Scent Finder"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Consultation Questions */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#7D7265] uppercase">
              Personalized Consultation
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#1C1814] md:text-[42px] leading-[1.08]">
              Not sure which scent is yours?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#665E54] md:text-[15px]">
              Choose your preferred hour, trail intensity, and signature accord to reveal your tailored Mia She match.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <p className="mb-2.5 text-xs font-semibold text-[#1C1814]">01. When do you wear it?</p>
                <div className="grid max-w-md grid-cols-2 gap-3">
                  {[
                    { value: 'morning' as const, label: 'Morning Light' },
                    { value: 'evening' as const, label: 'Evening Noir' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMood(opt.value)}
                      className={`h-10 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
                        mood === opt.value
                          ? 'border-[#17120E] bg-[#17120E] text-[#FAF8F5]'
                          : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#4B443D] hover:border-[#C9A45C]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold text-[#1C1814]">02. Light or deep trail?</p>
                <div className="grid max-w-md grid-cols-2 gap-3">
                  {[
                    { value: 'light' as const, label: 'Light & Airy' },
                    { value: 'deep' as const, label: 'Deep & Opulent' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setIntensity(opt.value)}
                      className={`h-10 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
                        intensity === opt.value
                          ? 'border-[#17120E] bg-[#17120E] text-[#FAF8F5]'
                          : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#4B443D] hover:border-[#C9A45C]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold text-[#1C1814]">03. Preferred olfactive world?</p>
                <div className="grid max-w-md grid-cols-2 gap-3">
                  {[
                    { value: 'floral-citrus' as const, label: 'Citrus & Floral' },
                    { value: 'amber-oud' as const, label: 'Amber & Oud' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setNoteProfile(opt.value)}
                      className={`h-10 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
                        noteProfile === opt.value
                          ? 'border-[#17120E] bg-[#17120E] text-[#FAF8F5]'
                          : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#4B443D] hover:border-[#C9A45C]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Warm Champagne Matched Card */}
          <div className="lg:col-span-6 flex">
            <div className="flex w-full flex-col justify-between rounded-2xl border border-[#E7DFD3] bg-[#F6F1EA] p-7 md:p-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.18em] text-[#9E792C] uppercase">
                    Your Signature Match
                  </p>
                  <h3 className="mt-1 font-serif text-3xl font-medium text-[#1C1814] md:text-4xl">
                    {match.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#665E54]">
                    {match.family} · {match.longevityHours}
                  </p>
                </div>
                <p className="font-sans text-lg font-bold tabular-nums text-[#1C1814] shrink-0">
                  {formatPrice(variant100.priceInr, variant100.priceUsd, currency)}
                </p>
              </div>

              <div className="mx-auto my-3 h-56 w-48">
                <BottleIllustration
                  name={match.name}
                  liquidHex={match.visual.liquidHex}
                  attenuationHex={match.visual.attenuationHex}
                  volumeLabel={variant100.volumeLabel}
                  capStyle="gold"
                />
              </div>

              <div>
                <p className="text-sm leading-relaxed text-[#574E45]">{match.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => addToCart(match.id, variant100.id, 1)}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-[#17120E] px-6 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPerfume(match)}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#17120E]/30 px-5 text-xs font-medium text-[#1C1814] hover:border-[#17120E] transition-colors cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect 3D</span>
                  </button>
                  <a
                    href={getWhatsAppUrl(
                      `Hello Mia She, my Scent Finder match is *${match.name}* (${variant100.volumeLabel}) — ${formatPrice(variant100.priceInr, variant100.priceUsd, currency)}. I would like to book it!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] px-4 text-xs font-semibold text-[#125B2E] transition-colors hover:bg-[#E7F6EC]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                    <span>Book on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
