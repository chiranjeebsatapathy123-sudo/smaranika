import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

export default function Dest2Memories({
  photos = [],
  meta = {},
  onGalleryExplored,
}) {
  const [idx, setIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    onGalleryExplored?.();
  }, [onGalleryExplored]);

  useEffect(() => {
    if (!autoPlay || photos.length <= 1) return undefined;
    const t = window.setInterval(() => {
      setIdx((p) => (p + 1) % photos.length);
    }, 3400);
    return () => clearInterval(t);
  }, [autoPlay, photos.length]);

  const safeIdx = photos.length > 0 ? idx % photos.length : 0;
  const active = photos[safeIdx] || null;

  return (
    <div className="space-y-6">
      <div className="luxury-glass-gold rounded-[2rem] border border-sky-400/35 bg-gradient-to-br from-[#0e1b2d]/90 to-obsidian/90 p-6 text-center sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-obsidian/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-sky-200">
          <Camera className="h-3.5 w-3.5" />
          <span>{meta.title || 'Destination 2 — The World of Memories'}</span>
        </span>
        <h3 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-4xl">
          Time-Capsule Hologram Frame ({photos.length} Dedicated Photographs)
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-xs text-champagne-100/75 sm:text-sm">
          {meta.subtitle || 'Exclusive photographs preserved inside the Time Machine hologram viewer.'}
        </p>
      </div>

      {active && (
        <div className="luxury-glass-gold mx-auto max-w-xl rounded-[2rem] border border-sky-300/40 bg-obsidian/80 p-5 text-center shadow-[0_0_45px_rgba(56,189,248,0.18)] sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 0.94, rotateY: 12 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.55 }}
              className="overflow-hidden rounded-3xl border border-champagne-300/45"
            >
              <img
                src={active.url}
                alt={active.caption || 'Time Machine Memory'}
                className={`photo-crisp aspect-[4/5] w-full object-cover ${active.objectPos || 'object-top'}`}
              />
            </motion.div>
          </AnimatePresence>

          <div className="mt-4">
            {active.subtitle && (
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300/85">
                {active.subtitle}
              </span>
            )}
            <p className="mt-1 font-display text-xl italic text-champagne-100">
              &ldquo;{active.caption || 'Here is to sunny mornings, clear dreams, and joyful milestones.'}&rdquo;
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setIdx((p) => (p - 1 + photos.length) % photos.length);
              }}
              aria-label="Previous time capsule photo"
              className="rounded-full border border-sky-300/35 p-2.5 text-champagne-100 hover:border-sky-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setAutoPlay((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 px-4 py-2 text-xs font-semibold text-sky-200"
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoPlay ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setIdx((p) => (p + 1) % photos.length);
              }}
              aria-label="Next time capsule photo"
              className="rounded-full border border-sky-300/35 p-2.5 text-champagne-100 hover:border-sky-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold text-obsidian"
            >
              <Expand className="h-3.5 w-3.5" /> Fullscreen
            </button>
          </div>

          {/* All Dedicated Hologram Photos Strip */}
          {photos.length > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 border-t border-champagne-300/15 pt-4">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playSoftClick();
                    setIdx(i);
                    setAutoPlay(false);
                  }}
                  className={`h-14 w-12 overflow-hidden rounded-xl border transition ${
                    i === safeIdx
                      ? 'scale-110 border-sky-300 shadow-gold'
                      : 'border-champagne-300/25 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={p.url}
                    alt={p.caption || `Memory ${i + 1}`}
                    className={`h-full w-full object-cover ${p.objectPos || 'object-top'}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {fullscreen && active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreen(false)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-obsidian/94 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              aria-label="Close fullscreen"
              className="absolute right-4 top-4 rounded-full border border-champagne-300/40 bg-obsidian/80 p-3 text-champagne-100"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              onClick={(e) => e.stopPropagation()}
              src={active.url}
              alt={active.caption || 'Time Capsule Portrait'}
              className="photo-crisp max-h-[82vh] max-w-full rounded-3xl border border-champagne-300/50 object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
