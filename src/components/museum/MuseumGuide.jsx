import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Sparkles, X } from 'lucide-react';
import { getNameVariants } from '../../utils/nameVariants';

export default function MuseumGuide({
  herName = 'Subham Smaranika Angel',
  activeRoom = 'entrance',
  roomsMeta = {},
  completedRoomsCount = 0,
  skipped = false,
  onSkip,
  onShowGuide,
}) {
  const names = getNameVariants(herName);

  if (skipped) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onShowGuide}
          className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/70 px-3.5 py-1.5 text-[11px] font-semibold text-champagne-200 hover:border-champagne-300"
        >
          <Bot className="h-3.5 w-3.5 text-champagne-300" />
          <span>Show Museum Guide</span>
        </button>
      </div>
    );
  }

  let speakerMessage = `Welcome to THE ANGEL EXPERIENCE, ${names.last}! Click the golden entrance doors above or select any room card below to begin.`;
  let tip = 'Collect all 5 Hidden Exhibits and explore every wing to unlock the Grand Museum Finale!';

  if (activeRoom === 'finale') {
    speakerMessage = `Congratulations, ${names.firstMiddle}! All museum lights are glowing bright in celebration of your birthday!`;
    tip = 'Enjoy the fireworks, giant cake, and final birthday greeting.';
  } else if (roomsMeta[activeRoom]) {
    speakerMessage = roomsMeta[activeRoom].guideText || roomsMeta[activeRoom].title;
    tip = `Museum Progress: ${completedRoomsCount} of 5 Rooms Explored.`;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="luxury-glass-gold relative flex flex-col items-center gap-4 rounded-3xl border border-champagne-300/40 bg-obsidian/80 p-4 text-left sm:flex-row sm:p-5"
      >
        {/* Animated 3D Hologram Guide Avatar */}
        <motion.div
          animate={{ y: [0, -5, 0], rotateY: [-10, 10, -10] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-champagne-300/60 bg-gradient-to-br from-champagne-300/25 via-burgundy-900/75 to-royal-900/80 text-champagne-200 shadow-gold"
        >
          <Sparkles className="h-6 w-6 text-champagne-200" />
        </motion.div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
              Interactive 3D Museum Guide
            </span>
            <span className="rounded-full bg-champagne-300/15 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-200">
              {completedRoomsCount} / 5 Rooms Complete
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-champagne-100 sm:text-sm">
            {speakerMessage}
          </p>
          <p className="mt-1 text-[11px] text-champagne-200/70">{tip}</p>
        </div>

        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip museum guide"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-champagne-300/30 bg-obsidian/65 px-3 py-1.5 text-[11px] font-semibold text-champagne-200/85 hover:border-champagne-300"
        >
          <X className="h-3 w-3" />
          <span>Skip Guide</span>
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
