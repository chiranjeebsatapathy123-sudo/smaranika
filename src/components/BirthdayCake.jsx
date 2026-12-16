import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';
import ThreeCakeCanvas from './ThreeCakeCanvas';
import { audioEngine } from '../utils/audioEngine';
import { getNameVariants } from '../utils/nameVariants';

const INITIAL_CANDLES = [true, true, true, true, true];

const CAKE_BALLOONS = [
  { id: 'cb1', left: '12%', color: '#e6c27a', delay: 0 },
  { id: 'cb2', left: '28%', color: '#d95384', delay: 0.25 },
  { id: 'cb3', left: '52%', color: '#7a2fa0', delay: 0.15 },
  { id: 'cb4', left: '72%', color: '#e6c27a', delay: 0.35 },
  { id: 'cb5', left: '88%', color: '#f08db0', delay: 0.2 },
];

export default function BirthdayCake({
  herName = 'Subham Smaranika Angel',
  onEnsureMusicPlaying,
  enableConfetti = true,
  reducedMotion = false,
}) {
  const names = getNameVariants(herName);
  const [litCandles, setLitCandles] = useState(INITIAL_CANDLES);
  const [celebrating, setCelebrating] = useState(false);

  const allOut = litCandles.every((v) => !v);

  const triggerWishCelebration = () => {
    setCelebrating(true);
    audioEngine.playCandleBlow();
    onEnsureMusicPlaying?.();

    if (enableConfetti) {
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.62 },
        colors: ['#e6c27a', '#fbf3e0', '#d95384', '#f8c3d4', '#551c78'],
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 70,
          angle: 60,
          spread: 60,
          origin: { x: 0.1, y: 0.7 },
          colors: ['#e6c27a', '#f8c3d4', '#fbf3e0'],
        });
        confetti({
          particleCount: 70,
          angle: 120,
          spread: 60,
          origin: { x: 0.9, y: 0.7 },
          colors: ['#e6c27a', '#d95384', '#fbf3e0'],
        });
      }, 320);
    }
  };

  const handleBlowAll = () => {
    if (allOut) return;
    setLitCandles([false, false, false, false, false]);
    triggerWishCelebration();
  };

  const handleToggleSingleCandle = (idx) => {
    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = prev.map((val, i) => (i === idx ? false : val));
      if (next.every((v) => !v)) {
        triggerWishCelebration();
      } else {
        audioEngine.playSoftClick();
      }
      return next;
    });
  };

  const handleMakeAnotherWish = () => {
    audioEngine.playWishSparkle();
    setLitCandles(INITIAL_CANDLES);
    setCelebrating(false);
  };

  return (
    <section
      id="cake"
      className="relative mx-auto max-w-4xl overflow-hidden px-5 py-20 sm:py-28"
    >
      {/* Celebratory rising balloons when candles are blown out */}
      <AnimatePresence>
        {celebrating && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {CAKE_BALLOONS.map((b) => (
              <motion.div
                key={b.id}
                initial={{ y: '95%', opacity: 0 }}
                animate={{ y: '-25%', opacity: [0, 1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 4.5, delay: b.delay, ease: 'easeOut' }}
                style={{ left: b.left }}
                className="absolute flex flex-col items-center"
              >
                <div
                  className="h-16 w-12 rounded-full border border-white/25 shadow-lg"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), ${b.color})`,
                  }}
                />
                <div className="h-12 w-px bg-champagne-200/60" />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Flame className="h-3.5 w-3.5" />
          <span>Interactive 3D Birthday Cake</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          HAPPY BIRTHDAY, {names.middleLast.toUpperCase()}!
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Drag to spin the 3D cake, tap individual golden candles, or click &ldquo;MAKE A WISH&rdquo; to blow them all out!
        </p>
      </motion.div>

      <div className="luxury-glass-gold relative mt-10 flex flex-col items-center rounded-[2rem] px-5 py-8 sm:px-10 sm:py-12">
        <ThreeCakeCanvas
          litCandles={litCandles}
          onToggleCandle={handleToggleSingleCandle}
          reducedMotion={reducedMotion}
        />

        {/* Quick accessible candle toggles for keyboard / mobile convenience */}
        <div className="mt-2 flex items-center justify-center gap-2">
          {litCandles.map((isLit, idx) => (
            <button
              key={`cbtn-${idx}`}
              type="button"
              onClick={() => handleToggleSingleCandle(idx)}
              aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} out`}
              className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition ${
                isLit
                  ? 'border-amber-300/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35'
                  : 'border-champagne-300/20 bg-obsidian/50 text-champagne-200/40'
              }`}
            >
              🕯️
            </button>
          ))}
        </div>

        {/* Post-blow message */}
        <AnimatePresence mode="wait">
          {allOut ? (
            <motion.div
              key="wish-granted"
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-6 text-center"
            >
              <p className="gold-gradient-text font-display text-2xl font-bold sm:text-3xl">
                May all your wishes come true! ✨
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-rosepetal-300/85">
                Every candle heard your wish
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="candles-lit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-6 text-xs uppercase tracking-[0.2em] text-champagne-200/75"
            >
              {litCandles.filter(Boolean).length} of {INITIAL_CANDLES.length} 3D candles glowing
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!allOut ? (
            <motion.button
              type="button"
              onClick={handleBlowAll}
              whileHover={{ scale: 1.04, boxShadow: '0 0 42px rgba(230, 194, 122, 0.55)' }}
              whileTap={{ scale: 0.96 }}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold tracking-[0.14em] text-obsidian shadow-gold"
            >
              <Sparkles className="h-4 w-4" />
              <span>MAKE A WISH</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={handleMakeAnotherWish}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.16em] text-obsidian shadow-gold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Make Another Wish</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
