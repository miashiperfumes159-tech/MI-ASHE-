import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const FILM_REELS = [
  { id: 'mist', label: 'Sensory Mist', src: '/assets/aistudio/Perfumes_video_27395609.mp4' },
  { id: 'enchanted', label: 'Enchanted Realm', src: '/assets/aistudio/miashe_e44fcd0c.mp4' },
] as const;

const FILM_SRC = FILM_REELS[0].src;

const STORY_TILES = [
  {
    id: 'ingredients',
    label: 'Fine Ingredients',
    detail: 'Golden amber resins, jasmine blossoms, crushed spices, cured vanilla pods, and aged oud layered with luminous clarity.',
    gradient: 'linear-gradient(135deg, #2D241E 0%, #16110D 100%)',
  },
  {
    id: 'craft',
    label: 'Crafted with Care',
    detail: 'Every Mia She Eau de Parfum rests for eight weeks during dark maceration before small-batch bottling and hand-crimped sealing.',
    gradient: 'linear-gradient(135deg, #4A3525 0%, #1E150E 100%)',
  },
  {
    id: 'nature',
    label: 'Inspired by Nature',
    detail: 'Balanced between lush botanical warmth and modern minimalist poise—cruelty free and made to endure across every hour.',
    gradient: 'linear-gradient(135deg, #223027 0%, #121A15 100%)',
  },
];

export const AtelierSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const tiltCardRef = useRef<HTMLDivElement | null>(null);
  const [activeTileId, setActiveTileId] = useState(STORY_TILES[0].id);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [activeReelId, setActiveReelId] = useState<(typeof FILM_REELS)[number]['id']>('mist');

  const activeReel = FILM_REELS.find((r) => r.id === activeReelId) ?? FILM_REELS[0];

  const activeTile = STORY_TILES.find((t) => t.id === activeTileId) ?? STORY_TILES[0];

  // Subtle GSAP scroll parallax depth on the film frame
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        video,
        { scale: 1.0, yPercent: -3 },
        {
          scale: 1.1,
          yPercent: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.4,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  // Lock body scroll when cinema modal is open
  useEffect(() => {
    if (cinemaOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [cinemaOpen]);

  // Smooth 3D perspective tilt on hover
  const handleTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = tiltCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1100px) rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg) translateZ(0)`;
  };

  const handleTiltReset = () => {
    const card = tiltCardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg) translateZ(0)';
  };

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
      id="story"
      ref={sectionRef}
      className="bg-[#FAF8F5] py-16 md:py-24"
      aria-label="Our Story and Fragrance Film"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="lg:col-span-4">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#7D7265] uppercase">
              Our Story · Motion Film
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium leading-[1.08] text-[#1C1814] md:text-[42px]">
              Crafted with Passion, Inspired by You
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#574E45] md:text-[15px]">
              Every spray unfolds like slow cinema—blossoming florals, glowing amber resins, and warm spice suspended in silk mist.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#7D7265] italic">
              {activeTile.detail}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#find-scent"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#17120E] px-6 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#33261C] whitespace-nowrap"
              >
                <span>Discover Your Scent</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setCinemaOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#17120E]/30 px-5 text-xs font-medium text-[#1C1814] transition-colors hover:border-[#17120E] whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Full Film</span>
              </button>
            </div>
          </div>

          {/* Right Editorial Collage with 3D Interactive Motion Video Card */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 lg:col-span-8">
            {/* Large 3D Perspective Tilt Video Feature Card */}
            <div
              ref={tiltCardRef}
              onPointerMove={handleTiltMove}
              onPointerLeave={handleTiltReset}
              className="group relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#120D09] shadow-2xl shadow-[#2A1E15]/20 transition-transform duration-200 ease-out sm:col-span-7 sm:aspect-auto sm:min-h-[430px]"
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              <video
                ref={videoRef}
                src={FILM_SRC}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className="absolute inset-0 h-full w-full object-cover object-center"
              />

              {/* Measured scrim for crisp headline legibility */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120D09]/85 via-[#120D09]/20 to-[#120D09]/30"
                aria-hidden="true"
              />

              {/* Top Controls */}
              <div className="relative z-10 flex items-center justify-between p-5">
                <span className="text-[10px] font-medium tracking-[0.2em] text-[#E5C878] uppercase">
                  Sensory Motion Film
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#120D09]/70 text-[#FAF8F5] transition-colors hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCinemaOpen(true)}
                    aria-label="Open fullscreen film"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#120D09]/70 text-[#FAF8F5] transition-colors hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Editorial Title & Play/Pause */}
              <div className="relative z-10 flex items-end justify-between gap-4 p-6">
                <div>
                  <p className="font-serif text-3xl font-normal leading-[1.05] text-[#FAF8F5] tracking-wide uppercase md:text-4xl">
                    Scents
                    <br />
                    Create Stories
                  </p>
                  <p className="mt-1.5 text-xs text-[#E0D6C6]">Move cursor over frame for 3D depth</p>
                </div>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause film' : 'Play film'}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FAF8F5] text-[#17120E] transition-colors hover:bg-[#E5C878] cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5 fill-current" />}
                </button>
              </div>
            </div>

            {/* 3 Stacked Interactive Story Tiles */}
            <div className="flex flex-col justify-between gap-4 sm:col-span-5">
              {STORY_TILES.map((tile) => {
                const isActive = tile.id === activeTileId;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveTileId(tile.id)}
                    className={`group flex flex-1 min-h-[120px] w-full flex-col items-start justify-end rounded-2xl p-5 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'ring-2 ring-[#C9A45C] ring-offset-2 ring-offset-[#FAF8F5]'
                        : 'hover:opacity-95'
                    }`}
                    style={{ background: tile.gradient }}
                  >
                    <span className="font-serif text-xl tracking-wide text-[#FAF8F5] uppercase">
                      {tile.label}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#E5C878]">
                      {isActive ? 'Selected note' : 'Read atelier note →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Vertical 9:16 Cinema Modal */}
      {cinemaOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Mia She Motion Film"
          onClick={() => setCinemaOpen(false)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl border border-[#C9A45C]/35 bg-[#0D0A08] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCinemaOpen(false)}
              aria-label="Close fullscreen film"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#120D09]/85 text-[#FAF8F5] hover:border-[#E5C878] hover:text-[#E5C878] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/20 bg-[#120D09]/85 p-1">
              {FILM_REELS.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => setActiveReelId(reel.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    activeReelId === reel.id
                      ? 'bg-[#C9A45C] text-[#120D09]'
                      : 'text-[#E0D6C6] hover:text-[#FAF8F5]'
                  }`}
                >
                  {reel.label}
                </button>
              ))}
            </div>
            <video
              key={activeReel.src}
              src={activeReel.src}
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
