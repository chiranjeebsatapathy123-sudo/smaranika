import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Image as ImageIcon, MailOpen, Sparkles } from 'lucide-react';
import { HiddenSecretTrigger } from '../HiddenSecret';
import { audioEngine } from '../../utils/audioEngine';

const COLORS = ['#e6c27a', '#38bdf8', '#f472b6', '#a855f7', '#34d399'];

export default function Dest4Surprises({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  photos = [],
  giftNotes = [],
  secretsList = [],
  discoveredSecrets = [],
  meta = {},
  enableConfetti = true,
  reducedMotion = false,
  onDiscoverSecret,
  onGiftOpened,
}) {
  const [openedGifts, setOpenedGifts] = useState([]);
  const [randomPhoto, setRandomPhoto] = useState(null);
  const [revealedWish, setRevealedWish] = useState(null);
  const [balloons, setBalloons] = useState([]);

  const handleOpenGift = (idx) => {
    audioEngine.playGiftUnwrap();
    onGiftOpened?.();
    if (!openedGifts.includes(idx)) {
      setOpenedGifts((prev) => [...prev, idx]);
    }
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.62 },
        colors: COLORS,
      });
    }
  };

  const handleRevealRandomPhoto = () => {
    audioEngine.playWishSparkle();
    if (photos.length === 0) return;
    const pick = photos[Math.floor(Math.random() * photos.length)];
    setRandomPhoto(pick);
  };

  const handleRevealHiddenWish = () => {
    audioEngine.playSecretReveal();
    const pool = wishes.length > 0 ? wishes : [`Bright wishes to ${herName}!`];
    setRevealedWish(pool[Math.floor(Math.random() * pool.length)]);
  };

  const handleLaunchBalloons = () => {
    audioEngine.playWishSparkle();
    const batch = Array.from({ length: 10 }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      left: `${8 + Math.random() * 82}%`,
      color: COLORS[idx % COLORS.length],
    }));
    setBalloons((prev) => [...prev.slice(-14), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setBalloons((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 4500);
  };

  return (
    <div className="relative space-y-8 overflow-hidden">
      {/* Floating Balloons Overlay */}
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        {balloons.map((b) => (
          <motion.button
            key={b.id}
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setBalloons((prev) => prev.filter((x) => x.id !== b.id));
            }}
            initial={{ y: '105vh', opacity: 0.95 }}
            animate={{ y: '-20vh', opacity: [0.95, 1, 0] }}
            transition={{ duration: 4.2, ease: 'easeOut' }}
            style={{ left: b.left }}
            className="pointer-events-auto absolute cursor-pointer"
          >
            <div className="h-14 w-11 rounded-full border border-white/40 shadow-gold" style={{ background: b.color }} />
            <div className="mx-auto h-6 w-px bg-champagne-200/70" />
          </motion.button>
        ))}
      </div>

      <div className="luxury-glass-gold rounded-[2rem] border border-sky-400/35 bg-gradient-to-br from-[#0e1c2e]/90 to-obsidian/90 p-6 text-center sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-obsidian/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-sky-200">
          <Gift className="h-3.5 w-3.5" />
          <span>{meta.title || 'Destination 4 — The World of Surprises'}</span>
        </span>
        <h3 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-4xl">
          Gifts, Balloons, Stars &amp; Photo Reveals
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-xs text-champagne-100/75 sm:text-sm">
          {meta.subtitle || 'Tap gift boxes, collect stars, launch balloons, and unwrap random photo surprises!'}
        </p>
      </div>

      {/* Magical 3D Gift Boxes Row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[0, 1, 2].map((gIdx) => {
          const isOpen = openedGifts.includes(gIdx);
          const note =
            giftNotes[gIdx % Math.max(1, giftNotes.length)] ||
            `Joyful birthday blessing for ${herName}!`;
          return (
            <motion.button
              key={`tm-gift-${gIdx}`}
              type="button"
              onClick={() => handleOpenGift(gIdx)}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="luxury-glass-gold flex min-h-[210px] flex-col items-center justify-center rounded-3xl border border-champagne-300/45 p-6 text-center shadow-gold"
            >
              <motion.div
                animate={isOpen ? { scale: [1, 1.18, 1], rotate: [0, 8, -8, 0] } : { y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: isOpen ? 0 : Infinity }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl border border-champagne-300/50 bg-champagne-300/20 text-champagne-200"
              >
                <Gift className="h-8 w-8" />
              </motion.div>
              {isOpen ? (
                <p className="mt-4 font-display text-base italic text-champagne-100">
                  &ldquo;{note}&rdquo;
                </p>
              ) : (
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-champagne-300">
                  Open Mystery Gift #{gIdx + 1} ✨
                </p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Hidden Wishes, Balloons, Stars & Random Photo Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="luxury-glass-gold space-y-5 rounded-3xl border border-champagne-300/35 p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-300">
            Interactive Stars &amp; Hidden Wishes
          </p>

          <div className="flex flex-wrap justify-center gap-2.5">
            {secretsList.slice(0, 5).map((sec) => (
              <HiddenSecretTrigger
                key={sec.id}
                secret={sec}
                isFound={discoveredSecrets.includes(sec.id)}
                onDiscover={onDiscoverSecret}
              />
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRevealHiddenWish}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-obsidian"
            >
              <MailOpen className="h-3.5 w-3.5" />
              <span>Reveal Hidden Wish</span>
            </button>
            <button
              type="button"
              onClick={handleLaunchBalloons}
              className="inline-flex items-center gap-2 rounded-full border border-pink-300/45 bg-burgundy-900/70 px-5 py-2.5 text-xs font-bold text-champagne-100"
            >
              <span>🎈 Release Balloons</span>
            </button>
          </div>

          {revealedWish && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-champagne-300/35 bg-obsidian/70 p-4 font-display text-lg italic text-champagne-100"
            >
              &ldquo;{revealedWish}&rdquo;
            </motion.p>
          )}
        </div>

        <div className="luxury-glass-gold flex flex-col items-center justify-between rounded-3xl border border-champagne-300/35 p-6 text-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-300">
              Random Photograph Surprise
            </p>
            <button
              type="button"
              onClick={handleRevealRandomPhoto}
              className="gold-shimmer-btn mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-obsidian"
            >
              <ImageIcon className="h-4 w-4" />
              <span>Reveal Surprise Photo</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {randomPhoto ? (
              <motion.div
                key={randomPhoto.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 flex flex-col items-center"
              >
                <img
                  src={randomPhoto.url}
                  alt={randomPhoto.caption || 'Surprise moment'}
                  className="photo-crisp h-52 w-40 rounded-2xl border border-champagne-300/50 object-cover object-top shadow-gold"
                />
                {randomPhoto.caption && (
                  <p className="mt-2 font-display text-sm italic text-champagne-100">
                    &ldquo;{randomPhoto.caption}&rdquo;
                  </p>
                )}
              </motion.div>
            ) : (
              <div className="mt-6 flex h-40 w-32 items-center justify-center rounded-2xl border border-dashed border-champagne-300/35 text-xs text-champagne-200/65">
                <Sparkles className="h-6 w-6 text-champagne-300/60" />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
