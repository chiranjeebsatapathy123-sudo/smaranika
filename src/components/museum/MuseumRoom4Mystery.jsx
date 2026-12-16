import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Sparkles } from 'lucide-react';
import { MuseumExhibitTrigger } from './MuseumHiddenExhibit';
import { audioEngine } from '../../utils/audioEngine';

export default function MuseumRoom4Mystery({
  herName = 'Subham Smaranika Angel',
  mysteryBoxes = [],
  meta = {},
  hiddenExhibit = null,
  foundExhibitIds = [],
  openedMysteryIds = [],
  enableConfetti = true,
  reducedMotion = false,
  onOpenMysteryBox,
  onDiscoverExhibit,
}) {
  const [pulseId, setPulseId] = useState(null);

  const handleOpen = (box) => {
    audioEngine.playGiftUnwrap();
    setPulseId(box.id);
    window.setTimeout(() => setPulseId(null), 900);
    onOpenMysteryBox?.(box.id);

    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.62 },
        colors: ['#e6c27a', '#fbf3e0', '#f472b6'],
      });
    }
  };

  const allBoxesOpen =
    mysteryBoxes.length > 0 && mysteryBoxes.every((b) => openedMysteryIds.includes(b.id));

  return (
    <div className="luxury-glass-gold space-y-6 rounded-[2rem] border border-pink-300/40 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-rosepetal-200">
            Room 4 · {openedMysteryIds.length} / {mysteryBoxes.length} Mystery Boxes Open
          </span>
          <h3 className="gold-gradient-text mt-1 font-display text-3xl font-bold">
            {meta.title || 'The Mystery Exhibition'}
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

      {/* Five Interactive Mystery Boxes */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {mysteryBoxes.map((box) => {
          const isOpen = openedMysteryIds.includes(box.id);
          const glowing = pulseId === box.id;
          return (
            <motion.button
              key={box.id}
              type="button"
              onClick={() => handleOpen(box)}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className={`flex min-h-[210px] flex-col items-center justify-center rounded-3xl border p-5 text-center transition ${
                isOpen
                  ? 'border-champagne-300/65 bg-gradient-to-b from-burgundy-900/75 to-obsidian/90 shadow-gold'
                  : 'border-champagne-300/30 bg-obsidian/70 hover:border-champagne-300/60'
              } ${glowing ? 'ring-2 ring-amber-300' : ''}`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-champagne-300/45 bg-champagne-300/15 text-champagne-200">
                <Gift className="h-7 w-7" />
              </div>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-champagne-300">
                {box.label}
              </p>
              {isOpen ? (
                <p className="mt-2 font-display text-sm italic leading-relaxed text-champagne-100">
                  &ldquo;{box.surprise}&rdquo;
                </p>
              ) : (
                <p className="mt-2 text-[11px] text-champagne-200/70">Tap to open exhibit</p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Extra Surprise Unlocked When All 5 Boxes Open */}
      {allBoxesOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-champagne-300/65 bg-gradient-to-r from-burgundy-900/80 via-royal-900/80 to-burgundy-900/80 p-6 text-center shadow-gold-lg"
        >
          <Sparkles className="mx-auto h-7 w-7 text-champagne-300" />
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.26em] text-champagne-300">
            All 5 Mystery Exhibits Unlocked! ✨
          </p>
          <p className="mt-2 font-display text-xl italic text-champagne-100 sm:text-2xl">
            &ldquo;Extra Museum Surprise for {herName}: May every new chapter sparkle with bright energy, proud achievements, and unforgettable joy!&rdquo;
          </p>
        </motion.div>
      )}
    </div>
  );
}
