import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Flame,
  Gift,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import ThreeCakeCanvas from '../ThreeCakeCanvas';
import { HiddenSecretTrigger } from '../HiddenSecret';
import { audioEngine } from '../../utils/audioEngine';

const ALL_LIT = [true, true, true, true, true];
const BALLOON_PALETTE = ['#e6c27a', '#f472b6', '#a855f7', '#fb7185', '#fde68a', '#34d399'];

export default function CelebrationIslandView({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  giftNotes = [],
  islandMeta = {},
  islandSecrets = [],
  discoveredSecrets = [],
  isCompleted = false,
  enableConfetti = true,
  reducedMotion = false,
  onDiscoverSecret,
  onMarkComplete,
  onEnsureMusicPlaying,
}) {
  const [litCandles, setLitCandles] = useState(ALL_LIT);
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftIdx, setGiftIdx] = useState(0);
  const [balloons, setBalloons] = useState([]);
  const [surpriseWish, setSurpriseWish] = useState(null);
  const [fireworkPulse, setFireworkPulse] = useState(false);

  const allOut = litCandles.every((c) => !c);

  const registerActivity = () => {
    onEnsureMusicPlaying?.();
    onMarkComplete?.();
  };

  const handleToggleCandle = (idx) => {
    registerActivity();
    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = prev.map((v, i) => (i === idx ? false : v));
      if (next.every((v) => !v)) {
        audioEngine.playCandleBlow();
        if (enableConfetti && !reducedMotion) {
          confetti({
            particleCount: 100,
            spread: 85,
            origin: { y: 0.6 },
            colors: ['#e6c27a', '#f7e6b7', '#f472b6', '#ffffff'],
          });
        }
      } else {
        audioEngine.playSoftClick();
      }
      return next;
    });
  };

  const handleBlowAll = () => {
    registerActivity();
    audioEngine.playCandleBlow();
    setLitCandles([false, false, false, false, false]);
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 120,
        spread: 95,
        origin: { y: 0.58 },
        colors: ['#e6c27a', '#fbf3e0', '#f472b6', '#8e44ad'],
      });
    }
  };

  const handleOpenGiftBox = () => {
    registerActivity();
    audioEngine.playGiftUnwrap();
    if (!giftOpened) {
      setGiftOpened(true);
    } else if (giftNotes.length > 0) {
      setGiftIdx((p) => (p + 1) % giftNotes.length);
    }
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 75,
        spread: 75,
        origin: { y: 0.68 },
        colors: ['#e6c27a', '#f472b6', '#fbf3e0'],
      });
    }
  };

  const handleReleaseBalloons = () => {
    registerActivity();
    audioEngine.playWishSparkle();
    const batch = Array.from({ length: 12 }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      left: `${6 + Math.random() * 88}%`,
      color: BALLOON_PALETTE[idx % BALLOON_PALETTE.length],
      delay: Math.random() * 0.4,
      dur: 3.4 + Math.random() * 1.6,
    }));
    setBalloons((prev) => [...prev.slice(-18), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setBalloons((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 5200);
  };

  const handlePopBalloon = (id) => {
    audioEngine.playSoftClick();
    setBalloons((prev) => prev.filter((b) => b.id !== id));
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 24,
        spread: 60,
        origin: { y: 0.5 },
        colors: ['#e6c27a', '#f472b6'],
      });
    }
  };

  const handleConfettiCannon = () => {
    registerActivity();
    audioEngine.playCelebrationFanfare();
    if (enableConfetti && !reducedMotion) {
      confetti({ particleCount: 75, angle: 60, spread: 60, origin: { x: 0.1, y: 0.72 } });
      confetti({ particleCount: 75, angle: 120, spread: 60, origin: { x: 0.9, y: 0.72 } });
    }
  };

  const handleSurpriseWish = () => {
    registerActivity();
    audioEngine.playSecretReveal();
    const pool = wishes.length > 0 ? wishes : [`Wishing ${herName} an extraordinary birthday filled with light!`];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setSurpriseWish(picked);
  };

  const handleFireworks = () => {
    registerActivity();
    audioEngine.playCelebrationFanfare();
    setFireworkPulse(true);
    window.setTimeout(() => setFireworkPulse(false), 1600);
    if (enableConfetti && !reducedMotion) {
      for (let i = 0; i < 3; i += 1) {
        window.setTimeout(() => {
          confetti({
            particleCount: 70,
            spread: 360,
            startVelocity: 28,
            gravity: 0.72,
            origin: { x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.3 },
            colors: ['#e6c27a', '#fbf3e0', '#f472b6', '#a855f7'],
          });
        }, i * 260);
      }
    }
  };

  return (
    <div className="relative space-y-8 overflow-hidden">
      {/* Upward Floating Interactive Balloons Layer */}
      <div aria-hidden="false" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        {balloons.map((b) => (
          <motion.button
            key={b.id}
            type="button"
            onClick={() => handlePopBalloon(b.id)}
            aria-label="Pop floating celebration balloon"
            initial={{ y: '105vh', opacity: 0.95 }}
            animate={{ y: '-20vh', opacity: [0.95, 1, 0] }}
            transition={{ duration: b.dur, delay: b.delay, ease: 'easeOut' }}
            style={{ left: b.left }}
            className="pointer-events-auto absolute cursor-pointer focus:outline-none"
          >
            <div
              className="h-14 w-11 rounded-full border border-white/35 shadow-gold transition-transform hover:scale-110"
              style={{ background: b.color }}
            />
            <div className="mx-auto h-6 w-px bg-champagne-200/70" />
          </motion.button>
        ))}
      </div>

      {/* Island 4 Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`luxury-glass-gold relative overflow-hidden rounded-[2rem] border border-pink-400/40 bg-gradient-to-br from-[#350d28]/90 via-[#1f0a2b]/90 to-[#29150b]/85 p-6 transition sm:p-10 ${
          fireworkPulse ? 'shadow-[0_0_65px_rgba(230,194,122,0.55)]' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-300/35 bg-obsidian/65 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-rosepetal-200">
              <PartyPopper className="h-3.5 w-3.5" />
              <span>Island 4 · Interactive Celebration Plaza</span>
            </span>
            <h2 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-5xl">
              {islandMeta.name || 'The Celebration Island'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-champagne-100/80 sm:text-base">
              Tap the 3D cake candles, open the giant 3D gift box, launch balloons, fire the confetti cannon, and ignite sky fireworks!
            </p>
          </div>

          <button
            type="button"
            onClick={onMarkComplete}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              isCompleted
                ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'gold-shimmer-btn text-obsidian shadow-gold'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isCompleted ? 'Island Completed' : 'Complete Celebration Island'}</span>
          </button>
        </div>

        {islandSecrets.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-pink-300/25 bg-obsidian/55 p-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosepetal-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Celebration Hidden Star:</span>
            </span>
            {islandSecrets.map((sec) => (
              <HiddenSecretTrigger
                key={sec.id}
                secret={sec}
                isFound={discoveredSecrets.includes(sec.id)}
                onDiscover={(s, e) => {
                  onDiscoverSecret?.(s, e);
                  onMarkComplete?.();
                }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Interactive 3D Cake Stage */}
      <div className="luxury-glass-gold rounded-[2rem] p-6 text-center sm:p-10">
        <h3 className="gold-gradient-text font-display text-2xl font-bold sm:text-4xl">
          3D Birthday Cake · HAPPY BIRTHDAY, {herName.toUpperCase()}!
        </h3>
        <p className="mt-1 text-xs text-champagne-200/75">
          Tap each candle flame on the 3D cake or press below to blow them all out
        </p>

        <div className="mt-4">
          <ThreeCakeCanvas
            litCandles={litCandles}
            onToggleCandle={handleToggleCandle}
            reducedMotion={reducedMotion}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {!allOut ? (
            <button
              type="button"
              onClick={handleBlowAll}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              <Flame className="h-4 w-4" />
              <span>Blow Out All Candles ✨</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLitCandles(ALL_LIT)}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Relight 3D Candles</span>
            </button>
          )}
        </div>
      </div>

      {/* Giant 3D Gift Box + Celebration Interactive Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Giant 3D Gift Box */}
        <div className="luxury-glass-gold flex flex-col items-center justify-between rounded-[2rem] p-6 text-center sm:p-8">
          <div className="w-full">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
              Giant 3D Gift Box
            </p>
            <h3 className="gold-gradient-text mt-2 font-display text-2xl font-bold">
              {giftOpened ? 'Gift Unlocked!' : 'Tap to Unwrap Your 3D Gift'}
            </h3>
          </div>

          <motion.button
            type="button"
            onClick={handleOpenGiftBox}
            whileHover={{ scale: 1.05, rotateY: 8 }}
            whileTap={{ scale: 0.95 }}
            style={{ transformStyle: 'preserve-3d', perspective: '900px' }}
            className="my-6 flex flex-col items-center focus:outline-none"
          >
            {/* 3D Lid */}
            <motion.div
              animate={
                giftOpened
                  ? { y: -26, rotateZ: -14, rotateX: 25, scale: 0.95 }
                  : { y: 0, rotateZ: 0, rotateX: 0, scale: 1 }
              }
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
              className="relative h-8 w-36 rounded-xl border-2 border-champagne-200/80 bg-gradient-to-r from-burgundy-700 via-rosepetal-600 to-burgundy-700 shadow-gold"
            >
              <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-champagne-300" />
            </motion.div>
            {/* 3D Box Body */}
            <div className="relative flex h-28 w-32 items-center justify-center rounded-b-2xl border-2 border-t-0 border-champagne-300/75 bg-gradient-to-b from-burgundy-800 to-obsidian shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
              <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-champagne-300/90" />
              <div className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 bg-champagne-300/90" />
              <Gift className="relative z-10 h-8 w-8 text-obsidian" />
            </div>
          </motion.button>

          <AnimatePresence mode="wait">
            {giftOpened ? (
              <motion.p
                key={`gift-note-${giftIdx}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-champagne-300/35 bg-obsidian/70 px-4 py-3 font-display text-lg italic text-champagne-100"
              >
                &ldquo;
                {giftNotes[giftIdx % giftNotes.length] ||
                  `May this special day bring ${herName} bright moments and lasting joy!`}
                &rdquo;
              </motion.p>
            ) : (
              <p className="text-xs text-champagne-200/70">
                Click the 3D gift box above to pop open the lid and read inside.
              </p>
            )}
          </AnimatePresence>
        </div>

        {/* Balloons, Confetti Cannon, Surprise Wish & Fireworks */}
        <div className="luxury-glass-gold flex flex-col justify-between rounded-[2rem] p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
              Interactive Celebration Controls
            </p>
            <h3 className="gold-gradient-text mt-2 font-display text-2xl font-bold">
              Sparkles, Balloons & Sky Fireworks
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleReleaseBalloons}
                className="flex items-center justify-center gap-2 rounded-2xl border border-pink-300/40 bg-burgundy-900/65 px-4 py-4 text-xs font-bold uppercase tracking-wider text-champagne-100 transition hover:border-pink-300 hover:bg-burgundy-800/80"
              >
                <span>🎈 Launch Floating Balloons</span>
              </button>

              <button
                type="button"
                onClick={handleConfettiCannon}
                className="flex items-center justify-center gap-2 rounded-2xl border border-champagne-300/40 bg-burgundy-900/65 px-4 py-4 text-xs font-bold uppercase tracking-wider text-champagne-100 transition hover:border-champagne-300 hover:bg-burgundy-800/80"
              >
                <PartyPopper className="h-4 w-4 text-champagne-300" />
                <span>Fire Confetti Cannon</span>
              </button>

              <button
                type="button"
                onClick={handleSurpriseWish}
                className="flex items-center justify-center gap-2 rounded-2xl border border-champagne-300/40 bg-royal-900/65 px-4 py-4 text-xs font-bold uppercase tracking-wider text-champagne-100 transition hover:border-champagne-300"
              >
                <Wand2 className="h-4 w-4 text-champagne-300" />
                <span>Surprise Birthday Wish</span>
              </button>

              <button
                type="button"
                onClick={handleFireworks}
                className="gold-shimmer-btn flex items-center justify-center gap-2 rounded-2xl px-4 py-4 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Ignite Sky Fireworks</span>
              </button>
            </div>
          </div>

          {surpriseWish && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-2xl border border-champagne-300/40 bg-obsidian/75 p-4 text-center"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
                Surprise Wish for {herName}
              </p>
              <p className="mt-1.5 font-display text-lg italic text-champagne-100">
                &ldquo;{surpriseWish}&rdquo;
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
