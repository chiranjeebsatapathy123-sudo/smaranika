import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shuffle, Sparkles } from 'lucide-react';
import { MuseumExhibitTrigger } from './MuseumHiddenExhibit';
import { audioEngine } from '../../utils/audioEngine';

export default function MuseumRoom2Wishes({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  meta = {},
  hiddenExhibit = null,
  foundExhibitIds = [],
  onDiscoverExhibit,
}) {
  const [randomWishIdx, setRandomWishIdx] = useState(wishes.length > 20 ? 20 : 0);
  const [flippedIndices, setFlippedIndices] = useState(() => new Set());
  const [page, setPage] = useState(wishes.length > 24 ? 4 : 0);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(wishes.length / pageSize));
  const safePage = page % totalPages;
  const currentSet = wishes.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const handleToggleFlip = (idx) => {
    audioEngine.playWishSparkle();
    setFlippedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="luxury-glass-gold space-y-6 rounded-[2rem] border border-amber-300/40 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">
            Room 2 · {wishes.length} Wishes
          </span>
          <h3 className="gold-gradient-text mt-1 font-display text-3xl font-bold">
            {meta.title || 'The Hall of Wishes'}
          </h3>
        </div>
        {hiddenExhibit && (
          <MuseumExhibitTrigger
            exhibit={hiddenExhibit}
            isFound={foundExhibitIds.includes(hiddenExhibit.id)}
            onDiscover={onDiscoverExhibit}
          />
        )}
      </div>

      {/* Random Wish Spotlight Bar */}
      <div className="rounded-3xl border border-champagne-300/35 bg-obsidian/70 p-5 text-center">
        <p className="font-display text-xl italic text-champagne-100">
          &ldquo;{wishes[randomWishIdx % Math.max(1, wishes.length)] || `Happy Birthday, ${herName}!`}&rdquo;
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playWishSparkle();
              if (wishes.length > 1) {
                setRandomWishIdx(Math.floor(Math.random() * wishes.length));
              }
            }}
            className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold text-obsidian"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random Wish Generator</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPage((p) => (p + 1) % totalPages);
            }}
            className="rounded-full border border-champagne-300/35 px-4 py-2 text-xs font-semibold text-champagne-200"
          >
            Next Exhibit Row ({safePage + 1}/{totalPages}) →
          </button>
        </div>
      </div>

      {/* Floating 3D Flip Wish Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: '1000px' }}>
        {currentSet.map((w, i) => {
          const globalIdx = safePage * pageSize + i;
          const flipped = flippedIndices.has(globalIdx);
          return (
            <motion.button
              key={`rm2-${globalIdx}`}
              type="button"
              onClick={() => handleToggleFlip(globalIdx)}
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.6 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative h-44 w-full rounded-3xl"
            >
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="luxury-glass-gold absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-champagne-300/40 bg-burgundy-900/75 p-5"
              >
                <Sparkles className="h-6 w-6 text-champagne-300" />
                <p className="mt-3 font-display text-lg font-bold text-champagne-100">
                  Wish Plaque #{globalIdx + 1}
                </p>
                <span className="mt-1 text-[10px] uppercase tracking-widest text-champagne-300">
                  Tap to Flip
                </span>
              </div>
              <div
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                className="luxury-glass-gold absolute inset-0 flex items-center justify-center rounded-3xl border border-champagne-300/70 bg-obsidian/95 p-5 text-center"
              >
                <p className="font-display text-base italic text-champagne-100">&ldquo;{w}&rdquo;</p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
