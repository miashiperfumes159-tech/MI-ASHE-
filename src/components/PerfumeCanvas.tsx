import React, { useEffect, useRef, useState } from 'react';
import { PerfumeSceneController, type LightingMood } from '../three/PerfumeScene';
import type { Perfume } from '../data/perfumes';
import { getBottlePhotoUrl } from '../data/bottleImages';

interface PerfumeCanvasProps {
  perfume: Perfume;
  mode: 'scroll' | 'inspect';
  volumeLabel?: string;
  scaleFactor?: number;
  scrollProgress?: number;
  exploded?: boolean;
  lightingMood?: LightingMood;
  resetSignal?: number;
  className?: string;
}

export const PerfumeCanvas: React.FC<PerfumeCanvasProps> = ({
  perfume,
  mode,
  volumeLabel = '100 ML',
  scaleFactor = 1,
  scrollProgress = 0,
  exploded = false,
  lightingMood = 'obsidian',
  resetSignal = 0,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<PerfumeSceneController | null>(null);
  const [fallback, setFallback] = useState(false);

  // Initialize WebGL scene exactly once per mount
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    try {
      const controller = new PerfumeSceneController({
        container: el,
        initialPerfume: perfume,
        mode,
        onContextLost: () => setFallback(true),
        onContextRestored: () => setFallback(false),
      });
      controllerRef.current = controller;

      const onPointerMove = (e: PointerEvent) => {
        if (mode !== 'scroll') return;
        const rect = el.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
        controller.setPointer(nx, ny);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });

      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        controller.dispose();
        controllerRef.current = null;
      };
    } catch {
      setFallback(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    controllerRef.current?.setPerfume(perfume, volumeLabel);
  }, [perfume, volumeLabel]);

  useEffect(() => {
    controllerRef.current?.setVolume(volumeLabel, scaleFactor);
  }, [volumeLabel, scaleFactor]);

  useEffect(() => {
    controllerRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  useEffect(() => {
    controllerRef.current?.setExploded(exploded);
  }, [exploded]);

  useEffect(() => {
    controllerRef.current?.setLightingMood(lightingMood);
  }, [lightingMood]);

  useEffect(() => {
    if (resetSignal > 0) {
      controllerRef.current?.resetCamera();
    }
  }, [resetSignal]);

  if (fallback) {
    return (
      <div className={`flex flex-col items-center justify-center p-4 ${className}`}>
        <div className="relative h-full max-h-[340px] w-full max-w-[260px] overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#F5F2ED] shadow-2xl">
          <img
            src={getBottlePhotoUrl(perfume.id)}
            alt={`${perfume.name} by Mia She Luxury Perfumes`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-3 py-2.5 text-center text-[#FAF8F5]">
            <p className="font-serif text-sm font-semibold tracking-wide">{perfume.name}</p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#E5C878]">{volumeLabel} · Eau de Parfum</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`relative h-full w-full select-none ${mode === 'inspect' ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      aria-label={`Interactive 3D bottle of ${perfume.name}`}
    />
  );
};
