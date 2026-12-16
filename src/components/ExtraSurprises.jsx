import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, PartyPopper, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const CHEER_COUNT_KEY = 'ocow_cheer_count_v1';

const RELEASE_COLORS = ['#e6c27a', '#d95384', '#551c78', '#6b1434', '#f8c3d4', '#f5dfb0'];

export default function ExtraSurprises({
  giftNotes = [],
  cheerMessage = 'Sending bright birthday cheer and warm celebration vibes your way! 🎉✨',
  onSpawnHearts,
}) {
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftIndex, setGiftIndex] = useState(0);
  const [releasedBalloons, setReleasedBalloons] = useState([]);

  const [cheerCount, setCheerCount] = useState(() => {
    try {
      return Number(localStorage.getItem(CHEER_COUNT_KEY)) || 0;
    } catch {
      return 0;
    }
  });
  const [cheerPulse, setCheerPulse] = useState(false);

  const handleOpenGift = () => {
    if (!giftOpened) {
      setGiftOpened(true);
      audioEngine.playGiftUnwrap();
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.7 },
        colors: ['#e6c27a', '#f8c3d4', '#fbf3e0', '#d95384'],
      });
    } else if (giftNotes.length > 0) {
      audioEngine.playSoftClick();
      setGiftIndex((prev) => (prev + 1) % giftNotes.length);
    }
  };

  const handleReleaseBalloons = () => {
    audioEngine.playWishSparkle();
    const batch = Array.from({ length: 14 }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      left: `${6 + Math.random() * 88}%`,
      color: RELEASE_COLORS[idx % RELEASE_COLORS.length],
      delay: Math.random() * 0.45,
      dur: 3.4 + Math.random() * 1.8,
      drift: (Math.random() - 0.5) * 60,
    }));
    setReleasedBalloons((prev) => [...prev.slice(-20), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setReleasedBalloons((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 5500);
  };

  const handleSendCheer = (e) => {
    audioEngine.playHugWarmth();
    const rect = e.currentTarget.getBoundingClientRect();
    onSpawnHearts?.(
      e.clientX || rect.left + rect.width / 2,
      e.clientY || rect.top + rect.height / 2,
      14
    );

    const next = cheerCount + 1;
    setCheerCount(next);
    try {
      localStorage.setItem(CHEER_COUNT_KEY, String(next));
    } catch {
      // Ignore
    }

    setCheerPulse(true);
    window.setTimeout(() => setCheerPulse(false), 2600);
  };

  return (
    <section
      id="extras"
      className="relative mx-auto max-w-5xl px-5 py-14 sm:py-20"
    >
      {/* Floating Released Balloons */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        <AnimatePresence>
          {releasedBalloons.map((b) => (
            <motion.div
              key={b.id}
              initial={{ y: '102vh', x: 0, opacity: 0 }}
              animate={{
                y: '-20vh',
                x: b.drift,
                opacity: [0, 0.95, 0.95, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: b.dur, delay: b.delay, ease: 'easeOut' }}
              style={{ left: b.left }}
              className="fixed flex flex-col items-center"
            >
              <div
                className="h-16 w-12 rounded-full border border-white/30 shadow-lg sm:h-20 sm:w-14"
                style={{
                  background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), ${b.color})`,
                }}
              />
              <div className="h-12 w-px bg-champagne-200/70" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Interactive Gift Box */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="luxury-glass-gold flex flex-col items-center justify-between rounded-[2rem] p-7 text-center sm:p-9"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
              <Gift className="h-3.5 w-3.5" />
              <span>Birthday Gift Box</span>
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold text-champagne-100 sm:text-3xl">
              Tap to Unwrap a Keepsake
            </h3>
          </div>

          <div className="my-7 flex min-h-[150px] w-full flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {!giftOpened ? (
                <motion.button
                  key="closed-gift"
                  type="button"
                  onClick={handleOpenGift}
                  aria-label="Open birthday gift box"
                  whileHover={{ scale: 1.07, rotate: [-1.5, 1.5, 0] }}
                  whileTap={{ scale: 0.94 }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="group relative flex flex-col items-center focus:outline-none"
                >
                  <div className="flex items-center justify-center">
                    <div className="h-6 w-8 -rotate-12 rounded-full border-2 border-champagne-200 bg-champagne-400/90" />
                    <div className="h-6 w-8 rotate-12 rounded-full border-2 border-champagne-200 bg-champagne-400/90" />
                  </div>
                  <div className="relative z-10 h-6 w-36 rounded-lg border border-champagne-200/70 bg-gradient-to-r from-burgundy-700 via-rosepetal-500 to-burgundy-700 shadow-lg">
                    <div className="mx-auto h-full w-6 bg-champagne-300" />
                  </div>
                  <div className="relative h-24 w-32 rounded-b-xl border border-champagne-300/50 bg-gradient-to-br from-burgundy-800 to-royal-950 shadow-gold">
                    <div className="mx-auto h-full w-6 bg-champagne-300/90" />
                  </div>
                </motion.button>
              ) : (
                <motion.div
                  key={`open-gift-${giftIndex}`}
                  initial={{ opacity: 0, scale: 0.85, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="rounded-2xl border border-champagne-300/35 bg-obsidian/55 p-5"
                >
                  <Sparkles className="mx-auto h-6 w-6 text-champagne-300" />
                  <p className="mt-3 font-display text-xl italic leading-relaxed text-champagne-100">
                    &ldquo;{giftNotes[giftIndex] || 'Wishing you a joyful birthday!'}&rdquo;
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenGift}
              className="gold-shimmer-btn rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-gold"
            >
              {giftOpened ? 'Next Gift Note' : 'Open Gift Box'}
            </button>
            {giftOpened && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSoftClick();
                  setGiftOpened(false);
                }}
                className="rounded-full border border-champagne-300/30 px-4 py-2.5 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
              >
                Wrap Again
              </button>
            )}
          </div>
        </motion.div>

        {/* Balloon Release & Birthday Cheer */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="luxury-glass-gold flex flex-col items-center justify-between rounded-[2rem] p-7 text-center sm:p-9"
        >
          <div className="w-full">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rosepetal-400/35 bg-royal-900/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-rosepetal-300">
              <PartyPopper className="h-3.5 w-3.5" />
              <span>Birthday Celebration</span>
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold text-champagne-100 sm:text-3xl">
              Balloons &amp; Birthday Cheer
            </h3>
          </div>

          <div className="my-6 w-full">
            <div className="rounded-2xl border border-rosepetal-400/25 bg-obsidian/50 p-5">
              <p className="font-display text-xl italic text-champagne-100">
                &ldquo;{cheerMessage}&rdquo;
              </p>
              <p className="mt-3 text-xs text-champagne-200/75">
                Cheers Celebrated: <strong className="text-champagne-300">{cheerCount}</strong>
              </p>
            </div>

            <AnimatePresence>
              {cheerPulse && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 text-xs font-semibold text-champagne-300"
                >
                  Celebration sparkles sent! ✨🎉
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <motion.button
              type="button"
              onClick={handleReleaseBalloons}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              <span>Release Balloons 🎈</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleSendCheer}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              className="inline-flex items-center gap-2 rounded-full border border-rosepetal-400/60 bg-gradient-to-r from-rosepetal-600 via-burgundy-700 to-royal-800 px-6 py-3 text-xs font-bold uppercase tracking-wider text-champagne-100 shadow-rose transition hover:border-champagne-300"
            >
              <PartyPopper className="h-3.5 w-3.5 text-champagne-200" />
              <span>Send Birthday Cheer 🎉</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
