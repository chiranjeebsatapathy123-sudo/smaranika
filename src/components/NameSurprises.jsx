import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Star, Gift, Sparkles, CheckCircle2 } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

function fireGoldenConfetti() {
  try {
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#e6c27a', '#f7e6b7', '#fb7185', '#f472b6', '#ffffff'],
    });
  } catch {
    // Ignore canvas confetti errors in headless mode
  }
}

export default function NameSurprises({
  herName = 'Subham Smaranika Angel',
  enableConfetti = true,
}) {
  const parts = herName.trim().split(/\s+/);
  const word1 = parts[0] || 'Subham';
  const word2 = parts[1] || 'Smaranika';
  const word3 = parts.slice(2).join(' ') || 'Angel';

  const [revealed, setRevealed] = useState({
    star: false,
    balloon: false,
    gift: false,
  });

  const discoveredCount = Object.values(revealed).filter(Boolean).length;
  const allDiscovered = discoveredCount === 3;

  const handleReveal = (key) => {
    if (revealed[key]) return;
    const next = { ...revealed, [key]: true };
    setRevealed(next);
    const nextCount = Object.values(next).filter(Boolean).length;

    if (nextCount === 3) {
      audioEngine.playCelebrationFanfare();
      if (enableConfetti) {
        fireGoldenConfetti();
        setTimeout(() => fireGoldenConfetti(), 350);
      }
    } else if (key === 'gift') {
      audioEngine.playGiftUnwrap();
    } else {
      audioEngine.playWishSparkle();
    }
  };

  return (
    <section
      id="name-surprises"
      className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Name Surprises</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Discover Every Part of Your Name
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Click the glowing star, the floating balloon, and the magical gift box to unlock a special celebration.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {/* Card 1: Glowing Star */}
        <motion.button
          type="button"
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleReveal('star')}
          className={`glass-card group relative flex min-h-[220px] flex-col items-center justify-center overflow-hidden rounded-3xl border p-6 text-center transition-all ${
            revealed.star
              ? 'border-champagne-300/70 bg-gradient-to-br from-burgundy-900/80 via-plum-900/70 to-amber-950/50 shadow-[0_0_35px_rgba(230,194,122,0.3)]'
              : 'border-champagne-300/25 hover:border-champagne-300/50'
          }`}
        >
          <motion.div
            animate={revealed.star ? { rotate: 360, scale: 1.05 } : { scale: [1, 1.12, 1] }}
            transition={{
              duration: revealed.star ? 0.8 : 2.6,
              repeat: revealed.star ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            className="flex h-20 w-20 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/15 shadow-[0_0_25px_rgba(230,194,122,0.35)]"
          >
            <Star className="h-10 w-10 fill-champagne-300 text-champagne-200" />
          </motion.div>

          <AnimatePresence mode="wait">
            {revealed.star ? (
              <motion.div
                key="star-revealed"
                initial={{ opacity: 0, scale: 0.8, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="mt-5"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> First Discovery
                </span>
                <p className="gold-gradient-text mt-1 font-display text-3xl font-bold">
                  {word1}
                </p>
              </motion.div>
            ) : (
              <motion.div key="star-hidden" className="mt-5">
                <p className="font-display text-lg font-semibold text-champagne-100">
                  Glowing Star
                </p>
                <p className="mt-1 text-xs text-champagne-200/70">Tap to reveal surprise #1</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Card 2: Floating Balloon */}
        <motion.button
          type="button"
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleReveal('balloon')}
          className={`glass-card group relative flex min-h-[220px] flex-col items-center justify-center overflow-hidden rounded-3xl border p-6 text-center transition-all ${
            revealed.balloon
              ? 'border-pink-300/70 bg-gradient-to-br from-burgundy-900/80 via-plum-900/70 to-pink-950/50 shadow-[0_0_35px_rgba(244,114,182,0.28)]'
              : 'border-champagne-300/25 hover:border-champagne-300/50'
          }`}
        >
          <motion.div
            animate={revealed.balloon ? { y: [0, -6, 0] } : { y: [0, -10, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center"
          >
            <div className="relative h-16 w-14 rounded-full border border-rose-200/40 bg-gradient-to-br from-rose-400 via-pink-500 to-burgundy-800 shadow-[0_8px_25px_rgba(244,114,182,0.45)]">
              <div className="absolute left-3 top-2.5 h-3.5 w-2 rounded-full bg-white/40 blur-[1px]" />
            </div>
            <div className="h-5 w-0.5 bg-champagne-300/60" />
          </motion.div>

          <AnimatePresence mode="wait">
            {revealed.balloon ? (
              <motion.div
                key="balloon-revealed"
                initial={{ opacity: 0, scale: 0.8, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="mt-4"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Second Discovery
                </span>
                <p className="gold-gradient-text mt-1 font-display text-3xl font-bold">
                  {word2}
                </p>
              </motion.div>
            ) : (
              <motion.div key="balloon-hidden" className="mt-4">
                <p className="font-display text-lg font-semibold text-champagne-100">
                  Floating Balloon
                </p>
                <p className="mt-1 text-xs text-champagne-200/70">Tap to reveal surprise #2</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Card 3: Magical Gift */}
        <motion.button
          type="button"
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleReveal('gift')}
          className={`glass-card group relative flex min-h-[220px] flex-col items-center justify-center overflow-hidden rounded-3xl border p-6 text-center transition-all ${
            revealed.gift
              ? 'border-champagne-300/70 bg-gradient-to-br from-burgundy-900/80 via-plum-900/70 to-amber-950/50 shadow-[0_0_35px_rgba(230,194,122,0.3)]'
              : 'border-champagne-300/25 hover:border-champagne-300/50'
          }`}
        >
          <motion.div
            animate={
              revealed.gift
                ? { scale: [1, 1.15, 1] }
                : { rotate: [-3, 3, -3] }
            }
            transition={{
              duration: 2.2,
              repeat: revealed.gift ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            className="flex h-20 w-20 items-center justify-center rounded-2xl border border-champagne-300/40 bg-gradient-to-br from-champagne-300/25 to-plum-900/60 shadow-[0_0_25px_rgba(230,194,122,0.3)]"
          >
            <Gift className="h-10 w-10 text-champagne-200" />
          </motion.div>

          <AnimatePresence mode="wait">
            {revealed.gift ? (
              <motion.div
                key="gift-revealed"
                initial={{ opacity: 0, scale: 0.8, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="mt-5"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Third Discovery
                </span>
                <p className="gold-gradient-text mt-1 font-display text-3xl font-bold">
                  {word3}
                </p>
              </motion.div>
            ) : (
              <motion.div key="gift-hidden" className="mt-5">
                <p className="font-display text-lg font-semibold text-champagne-100">
                  Magical Gift
                </p>
                <p className="mt-1 text-xs text-champagne-200/70">Tap to reveal surprise #3</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Progress / Combined 3D Name Reveal */}
      <div className="mt-8 text-center">
        <AnimatePresence mode="wait">
          {allDiscovered ? (
            <motion.div
              key="full-name-unlocked"
              initial={{ opacity: 0, scale: 0.9, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
              className="glass-card mx-auto max-w-2xl rounded-3xl border border-champagne-300/60 bg-gradient-to-r from-burgundy-950/90 via-plum-900/85 to-burgundy-950/90 px-6 py-8 shadow-[0_0_55px_rgba(230,194,122,0.3)]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-champagne-300">
                Complete Name Unlocked ✨
              </p>
              <h3
                className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-5xl"
                style={{
                  textShadow:
                    '0 4px 0 rgba(184,137,58,0.4), 0 12px 32px rgba(230,194,122,0.45)',
                }}
              >
                {herName}
              </h3>
              <p className="mt-3 text-sm text-champagne-100/80">
                Wishing a truly bright, joyful, and unforgettable birthday celebration!
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="progress-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs font-medium uppercase tracking-[0.22em] text-champagne-200/70"
            >
              {discoveredCount} of 3 Name Surprises Discovered
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
