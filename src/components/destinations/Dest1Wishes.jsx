import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Shuffle, Sparkles } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const PAGE_SIZE = 6;

export default function Dest1Wishes({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  meta = {},
  onWishRevealed,
}) {
  const [page, setPage] = useState(0);
  const [flippedSet, setFlippedSet] = useState(() => new Set());

  const totalPages = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE));
  const safePage = page % totalPages;
  const pageItems = wishes.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const handleFlipCard = (globalIdx) => {
    audioEngine.playWishSparkle();
    setFlippedSet((prev) => {
      const next = new Set(prev);
      if (next.has(globalIdx)) {
        next.delete(globalIdx);
      } else {
        next.add(globalIdx);
        onWishRevealed?.(globalIdx);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="luxury-glass-gold rounded-[2rem] border border-amber-300/40 bg-gradient-to-br from-[#231206]/90 to-obsidian/90 p-6 text-center sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{meta.title || 'Destination 1 — The World of Wishes'}</span>
        </span>
        <h3 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-4xl">
          3D Floating Birthday Wishes ({wishes.length} Wishes)
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-xs text-champagne-100/75 sm:text-sm">
          {meta.subtitle || `Click any floating 3D golden card to flip and reveal a birthday wish for ${herName}.`}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPage((p) => (p - 1 + totalPages) % totalPages);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev Set
          </button>
          <span className="text-xs font-semibold text-champagne-300">
            Page {safePage + 1} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPage((p) => (p + 1) % totalPages);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
          >
            Next Set <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playWishSparkle();
              const rp = Math.floor(Math.random() * totalPages);
              setPage(rp);
            }}
            className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-obsidian"
          >
            <Shuffle className="h-3.5 w-3.5" /> Random Set
          </button>
        </div>
      </div>

      {/* 3D Flip Card Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: '1100px' }}>
        {pageItems.map((wishText, idx) => {
          const globalIdx = safePage * PAGE_SIZE + idx;
          const isFlipped = flippedSet.has(globalIdx);
          return (
            <motion.button
              key={`tm-wish-${globalIdx}`}
              type="button"
              onClick={() => handleFlipCard(globalIdx)}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.65, type: 'spring', bounce: 0.2 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative h-52 w-full rounded-3xl focus:outline-none"
            >
              {/* Front Face */}
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="luxury-glass-gold absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-champagne-300/45 bg-gradient-to-br from-burgundy-900/80 to-obsidian/90 p-6 text-center shadow-gold"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne-300/50 bg-champagne-300/20 text-champagne-200">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="mt-4 font-display text-xl font-bold text-champagne-100">
                  Wish Card #{globalIdx + 1}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-champagne-300">
                  Tap to Flip ✨
                </p>
              </div>

              {/* Back Face (Flipped) */}
              <div
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                className="luxury-glass-gold absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-champagne-300/75 bg-gradient-to-br from-[#2a1507]/95 via-[#1c0921]/95 to-obsidian/95 p-6 text-center shadow-gold-lg"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-champagne-300">
                  Wish #{globalIdx + 1}
                </span>
                <p className="mt-2 font-display text-base italic leading-relaxed text-champagne-100 sm:text-lg">
                  &ldquo;{wishText}&rdquo;
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
