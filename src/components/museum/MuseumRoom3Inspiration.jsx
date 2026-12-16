import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, ChevronLeft, ChevronRight, Copy, Shuffle } from 'lucide-react';
import { MuseumExhibitTrigger } from './MuseumHiddenExhibit';
import { audioEngine } from '../../utils/audioEngine';

export default function MuseumRoom3Inspiration({
  quotes = [],
  meta = {},
  hiddenExhibit = null,
  foundExhibitIds = [],
  onDiscoverExhibit,
}) {
  // Start Museum Room 3 with its own ordered perspective (Achievements & Confidence first)
  const orderedQuotes = useMemo(() => {
    const startOffset = Math.floor(quotes.length * 0.5);
    return [...quotes.slice(startOffset), ...quotes.slice(0, startOffset)];
  }, [quotes]);

  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const safeIdx = orderedQuotes.length > 0 ? idx % orderedQuotes.length : 0;
  const activeQuote = orderedQuotes[safeIdx] || quotes[0];

  const handleCopy = async () => {
    if (!activeQuote) return;
    audioEngine.playSoftClick();
    try {
      await navigator.clipboard.writeText(`"${activeQuote.text}"`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="luxury-glass-gold space-y-6 rounded-[2rem] border border-emerald-300/35 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-200">
            Room 3 · Curated Pedestal Plaques ({orderedQuotes.length})
          </span>
          <h3 className="gold-gradient-text mt-1 font-display text-3xl font-bold">
            {meta.title || 'The Inspiration Gallery'}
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

      {/* Illuminated Museum Pedestal Plaque Display */}
      {activeQuote && (
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-emerald-300/40 bg-gradient-to-b from-[#0d2224]/90 to-obsidian/95 p-7 text-center shadow-gold sm:p-10">
          <BookOpen className="mx-auto h-7 w-7 text-emerald-300" />
          <span className="mt-3 inline-block rounded-full border border-emerald-300/35 bg-obsidian/70 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-200">
            {activeQuote.category} · Plaque #{safeIdx + 1}
          </span>

          <AnimatePresence mode="wait">
            <motion.p
              key={activeQuote.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="mt-5 font-display text-2xl italic leading-relaxed text-champagne-100 sm:text-3xl"
            >
              &ldquo;{activeQuote.text}&rdquo;
            </motion.p>
          </AnimatePresence>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setIdx((p) => (p - 1 + orderedQuotes.length) % orderedQuotes.length);
              }}
              aria-label="Previous plaque"
              className="rounded-full border border-emerald-300/35 p-2.5 text-champagne-100 hover:border-emerald-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playWishSparkle();
                setIdx(Math.floor(Math.random() * orderedQuotes.length));
              }}
              className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold text-obsidian"
            >
              <Shuffle className="h-3.5 w-3.5" /> Random Plaque
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 px-4 py-2 text-xs font-semibold text-emerald-200"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setIdx((p) => (p + 1) % orderedQuotes.length);
              }}
              aria-label="Next plaque"
              className="rounded-full border border-emerald-300/35 p-2.5 text-champagne-100 hover:border-emerald-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
