import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, CheckCircle2, ChevronLeft, ChevronRight, Expand, Sparkles, X } from 'lucide-react';
import { HiddenSecretTrigger } from '../HiddenSecret';
import { audioEngine } from '../../utils/audioEngine';

export default function MemoryIslandView({
  photos = [],
  islandMeta = {},
  islandSecrets = [],
  discoveredSecrets = [],
  isCompleted = false,
  onDiscoverSecret,
  onMarkComplete,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const safeIdx = photos.length > 0 ? activeIdx % photos.length : 0;
  const activePhoto = photos[safeIdx] || null;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="luxury-glass-gold relative overflow-hidden rounded-[2rem] border border-pink-300/35 bg-gradient-to-br from-[#2b0f22]/90 via-[#1a0b22]/90 to-[#14081a]/90 p-6 sm:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-rosepetal-400/15 blur-3xl"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rosepetal-300/35 bg-obsidian/65 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-rosepetal-200">
              <Camera className="h-3.5 w-3.5" />
              <span>Island 2 · Exclusive Island Portraits ({photos.length})</span>
            </span>
            <h2 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-5xl">
              {islandMeta.name || 'The Memory Island'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-champagne-100/80 sm:text-base">
              {islandMeta.tagline ||
                'An elevated island terrace displaying exclusive photographs unique to this wing.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onMarkComplete}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              isCompleted
                ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'gold-shimmer-btn text-obsidian shadow-gold'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isCompleted ? 'Island Completed' : 'Complete Memory Island'}</span>
          </button>
        </div>

        {islandSecrets.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-rosepetal-300/25 bg-obsidian/55 p-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosepetal-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Island Hidden Stars:</span>
            </span>
            {islandSecrets.map((sec) => (
              <HiddenSecretTrigger
                key={sec.id}
                secret={sec}
                isFound={discoveredSecrets.includes(sec.id)}
                onDiscover={(s, e) => {
                  onDiscoverSecret?.(s, e);
                  onMarkComplete?.();
                }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Island Floating Frames Grid (Distinct from WorldOfMoments3D) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2" style={{ perspective: '1000px' }}>
        {photos.map((photo, idx) => (
          <motion.button
            key={photo.id}
            type="button"
            whileHover={{ y: -8, rotateY: idx % 2 === 0 ? 5 : -5, scale: 1.02 }}
            onClick={() => {
              audioEngine.playSoftClick();
              setActiveIdx(idx);
              setFullscreen(true);
              onMarkComplete?.();
            }}
            className="luxury-glass-gold group overflow-hidden rounded-[2rem] border border-rosepetal-300/40 bg-obsidian/70 p-4 text-left shadow-gold"
          >
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={photo.url}
                alt={photo.caption || `Island Photograph ${idx + 1}`}
                loading="lazy"
                className={`photo-crisp aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105 ${
                  photo.objectPos || 'object-top'
                }`}
              />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-obsidian/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-champagne-200">
                <Expand className="h-3 w-3" /> Zoom
              </span>
            </div>
            <div className="px-2 pb-1 pt-3 text-center">
              {photo.subtitle && (
                <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-rosepetal-200/85">
                  {photo.subtitle}
                </span>
              )}
              <p className="mt-1 font-display text-lg italic text-champagne-100">
                &ldquo;{photo.caption || 'Grace, confidence, and warmth make every frame unforgettable.'}&rdquo;
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {fullscreen && activePhoto && (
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
              aria-label="Close island lightbox"
              className="absolute right-4 top-4 rounded-full border border-champagne-300/40 bg-obsidian/80 p-3 text-champagne-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div onClick={(e) => e.stopPropagation()} className="luxury-glass-gold max-w-2xl rounded-3xl p-4 text-center">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || 'Island Portrait'}
                className="photo-crisp mx-auto max-h-[68vh] rounded-2xl object-contain"
              />
              {photos.length > 1 && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveIdx((p) => (p - 1 + photos.length) % photos.length)}
                    className="rounded-full border border-champagne-300/35 p-2 text-champagne-100"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-champagne-300">
                    {safeIdx + 1} / {photos.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((p) => (p + 1) % photos.length)}
                    className="rounded-full border border-champagne-300/35 p-2 text-champagne-100"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
