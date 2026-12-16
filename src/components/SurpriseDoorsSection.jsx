import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { DoorOpen, Gift, RefreshCw, Sparkles, Star } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { getNameVariants } from '../utils/nameVariants';

export default function SurpriseDoorsSection({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  quotes = [],
  photos = [],
  doorConfig = {},
  enableConfetti = true,
  reducedMotion = false,
  secretRoomTrigger = null,
}) {
  const names = getNameVariants(herName);
  const [openDoors, setOpenDoors] = useState({ gold: false, star: false, gift: false });
  const [wishIdx, setWishIdx] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);

  const toggleDoor = (key) => {
    setOpenDoors((prev) => {
      const nextOpen = !prev[key];
      if (nextOpen) {
        if (key === 'gift') audioEngine.playGiftUnwrap();
        else if (key === 'star') audioEngine.playSecretReveal();
        else audioEngine.playWishSparkle();

        if (enableConfetti && !reducedMotion) {
          confetti({
            particleCount: 55,
            spread: 70,
            origin: { y: 0.65 },
            colors: ['#e6c27a', '#f7e6b7', '#f472b6', '#ffffff'],
          });
        }
      } else {
        audioEngine.playSoftClick();
      }
      return { ...prev, [key]: nextOpen };
    });
  };

  const nextWish = (e) => {
    e.stopPropagation();
    audioEngine.playWishSparkle();
    if (wishes.length > 0) setWishIdx((p) => (p + 1) % wishes.length);
  };

  const nextQuote = (e) => {
    e.stopPropagation();
    audioEngine.playSoftClick();
    if (quotes.length > 0) setQuoteIdx((p) => (p + 1) % quotes.length);
  };

  const nextPhotoSurprise = (e) => {
    e.stopPropagation();
    audioEngine.playGiftUnwrap();
    if (photos.length > 1) {
      let pick = Math.floor(Math.random() * photos.length);
      if (pick === photoIdx) pick = (pick + 1) % photos.length;
      setPhotoIdx(pick);
    }
  };

  const curWish = wishes[wishIdx % Math.max(wishes.length, 1)] || `Happy Birthday, ${herName}!`;
  const curQuote = quotes[quoteIdx % Math.max(quotes.length, 1)] || {
    category: 'Happiness',
    text: 'Every day brings fresh possibilities waiting to be celebrated.',
  };
  const curPhoto = photos[photoIdx % Math.max(photos.length, 1)] || null;

  return (
    <section
      id="surprise-doors"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <DoorOpen className="h-3.5 w-3.5" />
          <span>Scene 4 · The Surprise Rooms</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Choose a Door to Open
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-champagne-100/75 sm:text-base">
          Three enchanted doors await {names.middle}. Click any door to swing it open in 3D and discover what waits inside.
        </p>

        {secretRoomTrigger && <div className="mt-4 flex justify-center">{secretRoomTrigger}</div>}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3" style={{ perspective: '1200px' }}>
        {/* DOOR 1: THE GOLDEN DOOR (Birthday Wishes) */}
        <div className="relative h-[380px] rounded-[2rem] border border-champagne-300/45 bg-gradient-to-b from-[#2b1a09]/95 to-obsidian/95 p-6 shadow-gold">
          <div className="flex h-full flex-col items-center justify-between text-center">
            <span className="rounded-full border border-champagne-300/35 bg-obsidian/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-champagne-300">
              {doorConfig.goldTitle || 'Golden Door · Wishes'}
            </span>
            <div className="my-auto px-2">
              <Sparkles className="mx-auto mb-3 h-7 w-7 text-champagne-300" />
              <p className="font-display text-lg italic leading-relaxed text-champagne-100">
                &ldquo;{curWish}&rdquo;
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={nextWish}
                className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-obsidian"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Next Wish</span>
              </button>
              <button
                type="button"
                onClick={() => toggleDoor('gold')}
                className="rounded-full border border-champagne-300/35 px-4 py-2 text-xs text-champagne-200"
              >
                Close Door
              </button>
            </div>
          </div>

          {/* 3D Swinging Door Front */}
          <motion.button
            type="button"
            onClick={() => toggleDoor('gold')}
            animate={{ rotateY: openDoors.gold ? -105 : 0 }}
            transition={{ duration: 0.75, type: 'spring', bounce: 0.2 }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[2rem] border-2 border-champagne-300/80 bg-gradient-to-b from-[#5d3d12] via-[#3c2408] to-[#1b0e04] p-6 text-center shadow-[0_18px_45px_rgba(0,0,0,0.7)] ${
              openDoors.gold ? 'pointer-events-none' : 'cursor-pointer hover:brightness-110'
            }`}
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-champagne-200/75 bg-champagne-300/20 shadow-gold">
              <Sparkles className="h-9 w-9 text-champagne-200" />
            </div>
            <h3 className="gold-gradient-text mt-5 font-display text-3xl font-bold">
              {doorConfig.goldTitle || 'Golden Door'}
            </h3>
            <p className="mt-2 text-xs text-champagne-200/85">
              Tap to reveal cheerful birthday wishes
            </p>
            <span className="mt-5 rounded-full border border-champagne-300/50 bg-obsidian/55 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-champagne-200">
              Open Door →
            </span>
          </motion.button>
        </div>

        {/* DOOR 2: THE STAR DOOR (Inspirational Quotes) */}
        <div className="relative h-[380px] rounded-[2rem] border border-emerald-300/40 bg-gradient-to-b from-[#0b2324]/95 to-obsidian/95 p-6 shadow-gold">
          <div className="flex h-full flex-col items-center justify-between text-center">
            <span className="rounded-full border border-emerald-300/35 bg-obsidian/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-200">
              {curQuote.category}
            </span>
            <div className="my-auto px-2">
              <Star className="mx-auto mb-3 h-7 w-7 fill-emerald-300 text-emerald-300" />
              <p className="font-display text-lg italic leading-relaxed text-champagne-100">
                &ldquo;{curQuote.text}&rdquo;
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={nextQuote}
                className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-obsidian"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Next Quote</span>
              </button>
              <button
                type="button"
                onClick={() => toggleDoor('star')}
                className="rounded-full border border-emerald-300/35 px-4 py-2 text-xs text-emerald-200"
              >
                Close Door
              </button>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={() => toggleDoor('star')}
            animate={{ rotateY: openDoors.star ? -105 : 0 }}
            transition={{ duration: 0.75, type: 'spring', bounce: 0.2 }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[2rem] border-2 border-emerald-300/65 bg-gradient-to-b from-[#133b42] via-[#0c2330] to-[#060f18] p-6 text-center shadow-[0_18px_45px_rgba(0,0,0,0.7)] ${
              openDoors.star ? 'pointer-events-none' : 'cursor-pointer hover:brightness-110'
            }`}
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-emerald-200/75 bg-emerald-400/20 shadow-[0_0_30px_rgba(52,211,153,0.35)]">
              <Star className="h-9 w-9 fill-emerald-200 text-emerald-100" />
            </div>
            <h3 className="gold-gradient-text mt-5 font-display text-3xl font-bold">
              {doorConfig.starTitle || 'Star Door'}
            </h3>
            <p className="mt-2 text-xs text-champagne-200/85">
              Tap to discover inspiring quotes
            </p>
            <span className="mt-5 rounded-full border border-emerald-300/50 bg-obsidian/55 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-100">
              Open Door →
            </span>
          </motion.button>
        </div>

        {/* DOOR 3: THE GIFT DOOR (Random Photograph & Surprise) */}
        <div className="relative h-[380px] rounded-[2rem] border border-pink-300/45 bg-gradient-to-b from-[#330d24]/95 to-obsidian/95 p-6 shadow-gold">
          <div className="flex h-full flex-col items-center justify-between text-center">
            <span className="rounded-full border border-pink-300/35 bg-obsidian/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-rosepetal-200">
              {doorConfig.giftTitle || 'Gift Door · Photo Surprise'}
            </span>
            {curPhoto && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={curPhoto.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="my-2 flex flex-col items-center"
                >
                  <img
                    src={curPhoto.url}
                    alt={curPhoto.caption || 'Birthday surprise moment'}
                    loading="lazy"
                    className="photo-crisp h-44 w-36 rounded-2xl border border-champagne-300/50 object-cover object-top shadow-gold"
                  />
                  {curPhoto.caption && (
                    <p className="mt-2 line-clamp-2 font-display text-sm italic text-champagne-100">
                      &ldquo;{curPhoto.caption}&rdquo;
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={nextPhotoSurprise}
                className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-obsidian"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>New Photo</span>
              </button>
              <button
                type="button"
                onClick={() => toggleDoor('gift')}
                className="rounded-full border border-pink-300/35 px-4 py-2 text-xs text-rosepetal-200"
              >
                Close Door
              </button>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={() => toggleDoor('gift')}
            animate={{ rotateY: openDoors.gift ? -105 : 0 }}
            transition={{ duration: 0.75, type: 'spring', bounce: 0.2 }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[2rem] border-2 border-pink-300/70 bg-gradient-to-b from-[#5d163c] via-[#3a0c28] to-[#1a0513] p-6 text-center shadow-[0_18px_45px_rgba(0,0,0,0.7)] ${
              openDoors.gift ? 'pointer-events-none' : 'cursor-pointer hover:brightness-110'
            }`}
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-pink-200/75 bg-pink-400/20 shadow-[0_0_30px_rgba(244,114,182,0.4)]">
              <Gift className="h-9 w-9 text-rosepetal-100" />
            </div>
            <h3 className="gold-gradient-text mt-5 font-display text-3xl font-bold">
              {doorConfig.giftTitle || 'Gift Door'}
            </h3>
            <p className="mt-2 text-xs text-champagne-200/85">
              Tap to unwrap a surprise photograph
            </p>
            <span className="mt-5 rounded-full border border-pink-300/50 bg-obsidian/55 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-rosepetal-100">
              Open Door →
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
