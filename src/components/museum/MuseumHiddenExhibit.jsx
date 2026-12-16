import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Gem, Gift, Image as ImageIcon, ScrollText, Sparkles, Star, X } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const KIND_ICONS = {
  star: Star,
  gift: Gift,
  crystal: Gem,
  frame: ImageIcon,
  wish: ScrollText,
};

export function MuseumExhibitTrigger({ exhibit, isFound, onDiscover }) {
  if (!exhibit) return null;
  const Icon = KIND_ICONS[exhibit.kind] || Sparkles;

  return (
    <motion.button
      type="button"
      onClick={() => {
        audioEngine.playSecretReveal();
        onDiscover(exhibit);
      }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-wider transition ${
        isFound
          ? 'border-emerald-400/55 bg-emerald-950/60 text-emerald-200'
          : 'border-champagne-300/60 bg-burgundy-900/75 text-champagne-100 shadow-gold hover:border-champagne-200'
      }`}
    >
      <Icon className={`h-3.5 w-3.5 ${isFound ? 'text-emerald-300' : 'text-champagne-300'}`} />
      <span>
        {isFound ? `${exhibit.title} ✓` : `Inspect Hidden Exhibit · ${exhibit.title}`}
      </span>
      {isFound && <Check className="h-3 w-3 text-emerald-300" />}
    </motion.button>
  );
}

export function MuseumExhibitModal({ exhibit, herName, onClose }) {
  const Icon = KIND_ICONS[exhibit?.kind] || Sparkles;

  return (
    <AnimatePresence>
      {exhibit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-obsidian/88 p-4 backdrop-blur-lg"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, rotateY: 14 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            onClick={(e) => e.stopPropagation()}
            className="luxury-glass-gold relative w-full max-w-lg rounded-[2rem] border border-champagne-300/60 p-7 text-center shadow-gold-lg sm:p-9"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close hidden exhibit"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/70 text-champagne-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-champagne-300/55 bg-burgundy-900/80 text-champagne-200 shadow-gold">
              <Icon className="h-7 w-7" />
            </div>

            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.24em] text-champagne-300">
              Museum Hidden Exhibit Discovered
            </p>
            <h3 className="gold-gradient-text mt-1.5 font-display text-2xl font-bold sm:text-3xl">
              {exhibit.title}
            </h3>

            {exhibit.photoUrl && (
              <div className="mx-auto mt-4 w-44 overflow-hidden rounded-2xl border border-champagne-300/50 shadow-gold">
                <img
                  src={exhibit.photoUrl}
                  alt={exhibit.title}
                  className="photo-crisp aspect-[4/5] w-full object-cover object-top"
                />
              </div>
            )}

            <p className="mt-5 font-display text-xl italic leading-relaxed text-champagne-100">
              &ldquo;{exhibit.message}&rdquo;
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-widest text-champagne-300/80">
              Recorded in {herName}&apos;s Museum Passport
            </p>

            <button
              type="button"
              onClick={onClose}
              className="gold-shimmer-btn mt-6 rounded-full px-7 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian"
            >
              Collect Exhibit ✨
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
