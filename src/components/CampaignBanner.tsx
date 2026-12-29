import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Maximize2, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

gsap.registerPlugin(ScrollTrigger);

const ENCHANTED_VIDEO_SRC = '/assets/aistudio/miashe_e44fcd0c.mp4';

/**
 * Full-bleed atmospheric video showcase band with GSAP scroll parallax,
 * warm espresso-gold editorial framing, IntersectionObserver playback optimization,
 * and a fullscreen vertical reel modal.
 */
export const CampaignBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Subtle GSAP scroll parallax depth on the background film
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      video.pause();
      setIsPlaying(false);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        video,
        { scale: 1.08, yPercent: -6 },
        {
          scale: 1.16,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  // Pause background decoding when off-screen to preserve mobile battery & FPS
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && isPlaying) {
          video.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isPlaying]);

  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  return (
    <section
      ref={sectionRef}
      id="campaign"
      className="relative flex min-h-[460px] w-full items-center overflow-hidden bg-[#120D09] py-20 md:min-h-[580px] md:py-28"
      aria-label="Mia She Enchanted Film Showcase"
    >
      {/* Full-bleed softened atmospheric background video */}
      <video
        ref={videoRef}
        src={ENCHANTED_VIDEO_SRC}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%] brightness-[0.62] contrast-[1.08] saturate-[0.95] blur-[1.5px]"
      />

      {/* Warm golden-espresso atmospheric vignettes for editorial legibility */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120D09]/92 via-[#18110B]/62 to-[#120D09]/82"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120D09] via-transparent to-[#120D09]/70"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 65% at 50% 48%, rgba(229, 200, 120, 0.14) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle gold architectural border lines */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/45 to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/45 to-transparent" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-10 px-5 text-center md:px-10 lg:flex-row lg:text-left">
        {/* Left Editorial Campaign Statement */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] text-[#E5C878] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>The Enchanted Campaign</span>
          </div>

          <h2 className="mt-3 font-serif text-[clamp(2.25rem,5.2vw,4.25rem)] font-normal leading-[1.03] tracking-tight text-[#FAF8F5]">
            Where Enchantment
            <br />
            Meets <span className="italic text-[#E5C878]">Pure Essence</span>
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#E3D9CA] md:text-[15px] lg:mx-0">
            Step through warm sunlit canopies, drifting botanical dew, and luminous golden sillage—crafted to linger from the first mist to midnight.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a
              href="#collections"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FAF8F5] px-6 text-xs font-semibold tracking-[0.04em] text-[#17120E] transition-all hover:bg-[#E5C878] active:scale-95 whitespace-nowrap"
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E5C878]/55 bg-[#120D09]/55 px-6 text-xs font-medium tracking-[0.04em] text-[#FAF8F5] transition-all hover:border-[#E5C878] hover:text-[#E5C878] active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Watch Full Film</span>
            </button>
          </div>
        </div>

        {/* Right Floating Framed Brand Crest & Minimal Cinema Controls */}
        <div className="flex flex-col items-center gap-5 lg:items-end">
          <div className="flex flex-col items-center rounded-2xl border border-[#C9A45C]/35 bg-[#120D09]/68 px-8 py-7 text-center shadow-2xl">
            <BrandMark variant="dark" heightClass="h-14 md:h-16" showSubline />
            <div className="my-4 h-px w-24 bg-[#C9A45C]/40" />
            <p className="font-serif text-lg italic text-[#F5EFE6]">
              13 Signature Creations
            </p>
            <p className="mt-1 text-[11px] tracking-[0.16em] text-[#CFC3B2] uppercase">
              Eau de Parfum · Small Batch
            </p>

            {/* Compact Ambient Playback Bar */}
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#1B140E]/90 text-[#FAF8F5] transition-colors hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5 fill-current" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#1B140E]/90 text-[#FAF8F5] transition-colors hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
              >
                {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                aria-label="Open full film view"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C9A45C]/45 bg-[#1B140E]/90 px-3.5 text-[11px] font-medium text-[#E5C878] transition-colors hover:bg-[#C9A45C] hover:text-[#120D09] cursor-pointer"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Full Screen</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen 9:16 Campaign Film Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Mia She Enchanted Campaign Film"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative flex max-h-[90dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl border border-[#C9A45C]/40 bg-[#0D0A08] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close campaign film"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#120D09]/85 text-[#FAF8F5] hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <video
              src={ENCHANTED_VIDEO_SRC}
              controls
              autoPlay
              loop
              playsInline
              className="h-full w-full aspect-[9/16] object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
};
