import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

// Balanced constellation coordinates (percentages x, y) adapting cleanly up to 16+ photos
const CONSTELLATION_COORDS = [
  { x: 14, y: 20 },
  { x: 34, y: 12 },
  { x: 66, y: 13 },
  { x: 86, y: 22 },
  { x: 20, y: 50 },
  { x: 80, y: 48 },
  { x: 15, y: 79 },
  { x: 38, y: 86 },
  { x: 64, y: 85 },
  { x: 85, y: 78 },
  { x: 50, y: 16 },
  { x: 50, y: 84 },
];

export default function ConstellationWall({ photos = [], herName, reducedMotion = false }) {
  const [selectedIdx, setSelectedIdx] = useState(null);

  const starNodes = useMemo(() => {
    return photos.map((photo, idx) => {
      const preset = CONSTELLATION_COORDS[idx] || {
        x: 15 + ((idx * 23) % 70),
        y: 18 + ((idx * 31) % 68),
      };
      return { photo, idx, ...preset };
    });
  }, [photos]);

  const activePhoto = selectedIdx !== null ? photos[selectedIdx] : null;

  return (
    <section
      id="constellation"
      className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28"
    >
      <div
        className="relative overflow-hidden rounded-[2.4rem] border border-sky-300/25 px-5 py-14 shadow-[0_30px_90px_rgba(2,10,35,0.85)] sm:px-10 sm:py-16"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #122458 0%, #091334 45%, #040818 100%)',
        }}
      >
        {/* Twinkling dark-blue starlight background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {Array.from({ length: 34 }, (_, i) => (
            <motion.span
              key={`cstar-${i}`}
              animate={reducedMotion ? {} : { opacity: [0.25, 0.95, 0.25] }}
              transition={{ duration: 2.2 + (i % 4), repeat: Infinity, delay: (i % 5) * 0.4 }}
              style={{
                left: `${(i * 19 + 7) % 96}%`,
                top: `${(i * 29 + 5) % 94}%`,
              }}
              className="absolute h-1 w-1 rounded-full bg-champagne-200 shadow-[0_0_8px_rgba(230,194,122,0.8)]"
            />
          ))}
        </div>

        <div className="relative z-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/35 bg-sky-950/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-200">
            <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
            <span>3D Constellation Wall</span>
          </span>
          <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
            Written in the Stars
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-sky-100/75">
            Click any glowing star in the night sky to open its photograph.
          </p>
        </div>

        {/* Desktop Interactive Constellation Sky with Particle Trails */}
        <div className="relative mt-10 hidden h-[520px] w-full md:block">
          {/* SVG Particle Trails Between Stars */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {starNodes.map((node, i) => {
              const next = starNodes[(i + 1) % starNodes.length];
              if (!next) return null;
              return (
                <motion.line
                  key={`trail-${node.photo.id}`}
                  x1={node.x}
                  y1={node.y}
                  x2={next.x}
                  y2={next.y}
                  stroke="rgba(230, 194, 122, 0.35)"
                  strokeWidth="0.25"
                  strokeDasharray="1.2 1.2"
                  animate={reducedMotion ? {} : { strokeDashoffset: [0, -12] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                />
              );
            })}
          </svg>

          {/* Central 3D Birthday Title */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ perspective: '900px' }}
          >
            <motion.div
              animate={reducedMotion ? {} : { rotateY: [-5, 5, -5], scale: [1, 1.03, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                transformStyle: 'preserve-3d',
                textShadow: '0 4px 0 rgba(184,137,58,0.45), 0 14px 40px rgba(230,194,122,0.45)',
              }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-sky-200/80">
                Starlight Gallery
              </p>
              <h3 className="gold-gradient-text mt-1 font-display text-4xl font-bold uppercase tracking-wide lg:text-5xl">
                Happy Birthday
              </h3>
              <p className="font-script text-4xl text-champagne-200">{herName}</p>
            </motion.div>
          </div>

          {/* Glowing Star-Shaped Photo Frames */}
          {starNodes.map(({ photo, idx, x, y }) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => {
                audioEngine.playWishSparkle();
                setSelectedIdx(idx);
              }}
              aria-label={`Open star ${idx + 1}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              whileHover={{ scale: 1.18, zIndex: 30 }}
              whileTap={{ scale: 0.95 }}
              animate={
                reducedMotion
                  ? {}
                  : { y: [0, idx % 2 === 0 ? -6 : 6, 0] }
              }
              transition={{ duration: 3.5 + (idx % 3), repeat: Infinity, ease: 'easeInOut' }}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            >
              <div className="relative flex h-24 w-24 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-champagne-300/30 blur-lg transition group-hover:bg-champagne-300/60" />
                <div
                  className="relative h-20 w-20 overflow-hidden bg-sky-950 ring-2 ring-champagne-300/80"
                  style={{
                    clipPath:
                      'polygon(50% 0%, 63% 34%, 98% 35%, 70% 57%, 79% 91%, 50% 71%, 21% 91%, 30% 57%, 2% 35%, 37% 34%)',
                  }}
                >
                  <img
                    src={photo.url}
                    alt={photo.subtitle || `Star ${idx + 1}`}
                    loading="lazy"
                    className="photo-crisp h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Mobile Responsive Constellation Grid */}
        <div className="relative z-10 mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:hidden">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                audioEngine.playWishSparkle();
                setSelectedIdx(idx);
              }}
              className="flex flex-col items-center rounded-2xl border border-sky-300/20 bg-sky-950/50 p-3"
            >
              <div
                className="h-24 w-24 overflow-hidden bg-sky-900"
                style={{
                  clipPath:
                    'polygon(50% 0%, 63% 34%, 98% 35%, 70% 57%, 79% 91%, 50% 71%, 21% 91%, 30% 57%, 2% 35%, 37% 34%)',
                }}
              >
                <img
                  src={photo.url}
                  alt={photo.subtitle || `Star ${idx + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <span className="mt-2 text-[11px] font-medium text-champagne-200">
                Star #{idx + 1}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Star Photo Viewer Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="luxury-glass-gold relative flex max-h-[88vh] w-full max-w-2xl flex-col items-center rounded-3xl p-5 sm:p-7"
            >
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                aria-label="Close star photo"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/70 text-champagne-100"
              >
                <X className="h-4 w-4" />
              </button>

              <img
                src={activePhoto.url}
                alt={activePhoto.caption || activePhoto.subtitle}
                className="photo-crisp max-h-[60vh] w-auto max-w-full rounded-2xl object-contain"
              />

              <p className="mt-4 font-display text-xl italic text-champagne-100">
                {activePhoto.caption ? `"${activePhoto.caption}"` : activePhoto.subtitle || ''}
              </p>

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedIdx((p) => (p - 1 + photos.length) % photos.length)}
                  className="inline-flex items-center gap-1 rounded-full border border-champagne-300/30 bg-obsidian/65 px-4 py-2 text-xs text-champagne-100"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev Star
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((p) => (p + 1) % photos.length)}
                  className="inline-flex items-center gap-1 rounded-full border border-champagne-300/30 bg-obsidian/65 px-4 py-2 text-xs text-champagne-100"
                >
                  Next Star <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
