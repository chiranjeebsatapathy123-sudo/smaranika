import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Copy, Shuffle, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

export default function QuoteGarden({ quotes = [], secretNode }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [copied, setCopied] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(quotes.map((q) => q.category).filter(Boolean)));
    return ['All', ...unique];
  }, [quotes]);

  const filteredQuotes = useMemo(() => {
    if (selectedCategory === 'All') return quotes;
    return quotes.filter((q) => q.category === selectedCategory);
  }, [selectedCategory, quotes]);

  const safeIndex = filteredQuotes.length > 0 ? index % filteredQuotes.length : 0;
  const currentQuote = filteredQuotes[safeIndex] || quotes[0];

  const handleCategoryChange = (cat) => {
    audioEngine.playSoftClick();
    setSelectedCategory(cat);
    setIndex(0);
    setDirection(1);
  };

  const handlePrev = () => {
    if (filteredQuotes.length === 0) return;
    audioEngine.playSoftClick();
    setDirection(-1);
    setIndex((prev) => (prev - 1 + filteredQuotes.length) % filteredQuotes.length);
  };

  const handleNext = () => {
    if (filteredQuotes.length === 0) return;
    audioEngine.playSoftClick();
    setDirection(1);
    setIndex((prev) => (prev + 1) % filteredQuotes.length);
  };

  const handleRandom = () => {
    audioEngine.playWishSparkle();
    if (filteredQuotes.length <= 1) return;
    setDirection(1);
    let rand = Math.floor(Math.random() * filteredQuotes.length);
    if (rand === safeIndex) {
      rand = (rand + 1) % filteredQuotes.length;
    }
    setIndex(rand);
  };

  const handleCopy = async () => {
    if (!currentQuote) return;
    audioEngine.playSoftClick();
    try {
      await navigator.clipboard.writeText(`"${currentQuote.text}"`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = `"${currentQuote.text}"`;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="quotes"
      className="relative mx-auto max-w-5xl px-5 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-royal-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Inspiration &amp; Positivity</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          A Little Collection of Quotes
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          {quotes.length} uplifting thoughts on happiness, optimism, growth, and celebrating bright milestones.
        </p>
        {secretNode && <div className="mt-4 flex justify-center">{secretNode}</div>}
      </motion.div>

      {/* Category Filter Pills */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 ${
                active
                  ? 'border border-champagne-300 bg-champagne-300/20 text-champagne-100 shadow-gold'
                  : 'border border-champagne-300/20 bg-burgundy-950/50 text-champagne-200/75 hover:border-champagne-300/45 hover:text-champagne-100'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Animated 3D-Tilt Quote Card */}
      {currentQuote && (
        <div
          className="luxury-glass-gold relative mt-8 overflow-hidden rounded-[2rem] p-6 sm:p-12"
          style={{ perspective: '1000px' }}
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-champagne-300/85">
            <span>{currentQuote.category}</span>
            <span>
              {safeIndex + 1} / {filteredQuotes.length}
            </span>
          </div>

          <div className="my-8 flex min-h-[150px] items-center justify-center text-center sm:min-h-[170px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.blockquote
                key={currentQuote.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 36, rotateY: direction * 18 }}
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                exit={{ opacity: 0, x: -direction * 36, rotateY: -direction * 18 }}
                transition={{ duration: 0.42, ease: 'easeOut' }}
                className="max-w-3xl font-display text-2xl italic leading-relaxed text-champagne-100 sm:text-3xl md:text-[34px]"
              >
                &ldquo;{currentQuote.text}&rdquo;
              </motion.blockquote>
            </AnimatePresence>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous quote"
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-obsidian/55 px-4 py-2.5 text-xs font-semibold text-champagne-100 transition hover:border-champagne-300/70"
            >
              <ChevronLeft className="h-4 w-4 text-champagne-300" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleRandom}
              className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold tracking-wider text-obsidian shadow-gold"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Random Quote</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next quote"
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-obsidian/55 px-4 py-2.5 text-xs font-semibold text-champagne-100 transition hover:border-champagne-300/70"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 text-champagne-300" />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-rosepetal-400/35 bg-burgundy-900/60 px-4 py-2.5 text-xs font-semibold text-champagne-100 transition hover:border-rosepetal-400"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  <span className="text-emerald-200">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-rosepetal-300" />
                  <span>Copy Quote</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
