import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, Gift, Leaf, Pause, Play, Sparkles } from 'lucide-react';
import { SCROLL_PERFUMES, formatPrice, type Perfume } from '../data/perfumes';
import { PerfumeCanvas } from './PerfumeCanvas';
import { useStore } from '../context/StoreContext';

gsap.registerPlugin(ScrollTrigger);

export const ScrollShowcase: React.FC = () => {
  const { currency, setSelectedPerfume, addToCart } = useStore();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const mistVideoRef = useRef<HTMLVideoElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [ambientPlaying, setAmbientPlaying] = useState(true);

  const toggleAmbientMotion = () => {
    const next = !ambientPlaying;
    setAmbientPlaying(next);
    [bgVideoRef.current, mistVideoRef.current].forEach((video) => {
      if (!video) return;
      if (next) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  };

  const activePerfume: Perfume = SCROLL_PERFUMES[activeIndex] ?? SCROLL_PERFUMES[0];
  const primaryVariant = activePerfume.variants.find((v) => v.id === '100ml') ?? activePerfume.variants[0];

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
          const count = SCROLL_PERFUMES.length;
          const idx = Math.min(count - 1, Math.floor(self.progress * count * 0.999));
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        },
      });
    }, wrapper);

    return () => ctx.revert();
  }, []);

  const jumpToChapter = (idx: number) => {
    setActiveIndex(idx);
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const wrapperTop = window.scrollY + rect.top;
    const scrollable = wrapper.offsetHeight - window.innerHeight;
    if (scrollable > 0) {
      const targetProgress = (idx + 0.12) / SCROLL_PERFUMES.length;
      window.scrollTo({
        top: wrapperTop + scrollable * targetProgress,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section
      id="scents"
      ref={wrapperRef}
      className="relative"
      style={{ height: `${SCROLL_PERFUMES.length * 72}vh`, minHeight: '240vh' }}
      aria-label="Mia She 3D Scent Showcase"
    >
      {/* Warm Espresso & Amber Cinematic Sticky Stage — preserves full 3D bottle & GSAP morphing */}
      <div
        className="sticky top-0 flex h-[100dvh] min-h-[600px] w-full flex-col justify-between overflow-hidden pt-[54px] pb-[60px] md:min-h-[650px] md:pt-[104px] md:pb-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(ellipse 68% 72% at 68% 48%, ${activePerfume.visual.backdropFrom} 0%, #241911 45%, #120D09 100%)`,
        }}
      >
        {/* Full-bleed enchanted forest ambient background video */}
        <video
          ref={bgVideoRef}
          src="/assets/aistudio/miashe_e44fcd0c.mp4"
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-[center_32%] opacity-[0.48] brightness-[0.68] contrast-[1.08] saturate-[0.9] blur-[3px] transition-opacity duration-700"
        />

        {/* Scent-chapter color wash overlay that morphs smoothly as you scroll */}
        <div
          className="pointer-events-none absolute inset-0 transition-colors duration-700"
          style={{
            background: `radial-gradient(ellipse 68% 74% at 68% 48%, ${activePerfume.visual.backdropFrom}99 0%, #241911B8 46%, #120D09E6 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Subtle swirling botanical mist video layer for 3D depth behind the live bottle */}
        <video
          ref={mistVideoRef}
          src="/assets/aistudio/Perfumes_video_27395609.mp4"
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-[0.2] mix-blend-screen lg:w-[60%]"
          style={{
            maskImage: 'radial-gradient(ellipse 78% 82% at 62% 50%, black 22%, transparent 88%)',
            WebkitMaskImage: 'radial-gradient(ellipse 78% 82% at 62% 50%, black 22%, transparent 88%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120D09]/92 via-[#120D09]/52 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120D09]/80 via-transparent to-[#120D09]/45"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-2 px-4 py-2 md:gap-4 md:px-10 md:py-4 lg:grid-cols-12">
          {/* Left Editorial Hero Copy */}
          <div className="relative z-10 flex flex-col justify-center lg:col-span-6 order-2 lg:order-1 pb-2 lg:pb-0">
            <p className="text-[10px] font-medium tracking-[0.24em] text-[#D9B66B] uppercase md:text-[11px]">
              Discover Your Signature Scent
              <span className="mx-2 text-[#D9B66B]/45" aria-hidden="true">·</span>
              <span className="text-[#E0D6C6]">{activePerfume.name}</span>
            </p>

            <h1 className="mt-2 font-serif text-[clamp(2.35rem,5.4vw,4.7rem)] font-normal leading-[0.98] tracking-tight text-[#FAF8F5] md:mt-3">
              A Fragrance
              <br />
              <span className="italic text-[#D9B66B]">That Defines You</span>
            </h1>

            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#DDD2C2] md:mt-4 md:text-[15px]">
              Luxury Eau de Parfum crafted with the finest botanicals to leave a lasting impression—now pouring <strong className="font-medium text-[#FAF8F5]">{activePerfume.name}</strong> ({activePerfume.fragranceProfile.slice(0, 3).join(', ')}).
            </p>

            {/* Champagne Gold Rectangular-Luxury Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-7">
              <a
                href="#collections"
                className="inline-flex h-10 items-center justify-center rounded-sm bg-[#D9B66B] px-7 text-[11px] font-bold tracking-[0.14em] uppercase text-[#0D0B09] transition-all active:scale-95 hover:bg-[#E7CA82] whitespace-nowrap shrink-0 md:h-11 md:px-8"
              >
                Shop Now
              </a>

              <button
                type="button"
                onClick={() => setSelectedPerfume(activePerfume)}
                className="inline-flex h-10 items-center justify-center rounded-sm border border-[#FAF8F5]/55 bg-black/25 px-6 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F5] transition-all active:scale-95 hover:border-[#D9B66B] hover:text-[#D9B66B] whitespace-nowrap shrink-0 cursor-pointer md:h-11 md:px-7"
              >
                Explore 3D Collection
              </button>
            </div>

            {/* 4-Column Hero Trust Strip matching reference */}
            <div className="mt-6 hidden max-w-xl grid-cols-4 gap-3 border-t border-white/15 pt-5 text-[#EFE7DA] sm:grid md:mt-8">
              <div className="flex items-start gap-2">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B66B]" aria-hidden="true" />
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.06em] uppercase leading-tight">Premium</span>
                  <span className="block text-[10px] text-[#C8BEB0] leading-tight">Ingredients</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B66B]" aria-hidden="true" />
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.06em] uppercase leading-tight">Expertly</span>
                  <span className="block text-[10px] text-[#C8BEB0] leading-tight">Crafted</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B66B]" aria-hidden="true" />
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.06em] uppercase leading-tight">Long</span>
                  <span className="block text-[10px] text-[#C8BEB0] leading-tight">Lasting</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B66B]" aria-hidden="true" />
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.06em] uppercase leading-tight">Elegant</span>
                  <span className="block text-[10px] text-[#C8BEB0] leading-tight">Packaging</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Interactive 3D Perfume Bottle Stage */}
          <div className="relative flex h-[290px] w-full items-center justify-center sm:h-[380px] lg:col-span-6 lg:h-[calc(100vh-170px)] order-1 lg:order-2">
            {/* Subtle italic editorial accent echoing "Good Scents Brighter Days" from template */}
            <p
              className="pointer-events-none absolute right-2 top-6 z-10 hidden font-serif text-xl italic leading-tight text-[#F5EFE6]/85 md:block lg:right-4 lg:top-10 lg:text-2xl text-right"
              aria-hidden="true"
            >
              Good Scents
              <br />
              Brighter Days
            </p>

            {/* Quick Buy Floating Caption bottom-right (solid rgba backing, no blur over WebGL) */}
            <div className="hidden sm:flex absolute bottom-3 right-2 z-10 items-center gap-3 rounded-full border border-[#E5C878]/35 bg-[#14100C]/90 px-4 py-2 text-xs text-[#FAF8F5]">
              <span>{activePerfume.name}</span>
              <span className="text-[#E5C878] font-semibold tabular-nums">
                {formatPrice(primaryVariant.priceInr, primaryVariant.priceUsd, currency)}
              </span>
              <button
                type="button"
                onClick={() => addToCart(activePerfume.id, primaryVariant.id, 1)}
                className="rounded-full bg-[#C9A45C] px-3 py-1 text-[11px] font-semibold text-[#14100C] hover:bg-[#E5C878] transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>

            <PerfumeCanvas
              perfume={activePerfume}
              mode="scroll"
              volumeLabel={primaryVariant.volumeLabel}
              scrollProgress={scrollProgress}
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Bottom Scroll Chapter Switcher Bar (lets users jump between 3D morphing scents or scroll organically) */}
        <div className="relative z-10 border-t border-white/10 bg-[#120D09]/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-3 py-2 md:px-10 md:py-2.5">
            <div className="flex flex-1 items-center gap-1 overflow-x-auto no-scrollbar sm:gap-2" role="tablist" aria-label="Pour a scent chapter">
              {SCROLL_PERFUMES.map((p, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => jumpToChapter(idx)}
                    className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 px-3 py-1.5 text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer md:gap-2 md:text-xs ${
                      isActive
                        ? 'border-[#E5C878] text-[#FAF8F5] font-medium'
                        : 'border-transparent text-[#BEB3A3] hover:text-[#FAF8F5]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: p.visual.liquidHex }}
                      aria-hidden="true"
                    />
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={toggleAmbientMotion}
                aria-label={ambientPlaying ? 'Pause background motion' : 'Play background motion'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-[#E0D6C6] transition-colors hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
              >
                {ambientPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5 fill-current" />}
              </button>
              <span className="hidden md:inline text-[11px] text-[#BEB3A3] tabular-nums whitespace-nowrap shrink-0">
                {`Scroll to pour · 0${activePerfume.chapterIndex} / 0${SCROLL_PERFUMES.length}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
