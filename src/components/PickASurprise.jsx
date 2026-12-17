import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, RotateCcw, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

function shuffleIds(items) {
  const arr = items.map((p) => p.id);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const BOX_STYLES = [
  {
    id: 0,
    label: 'Golden Surprise Box',
    gradient: 'from-burgundy-700 via-burgundy-900 to-royal-950',
    ribbon: 'bg-champagne-300',
    anim: { initial: { opacity: 0, scale: 0.65, rotateY: 180 }, animate: { opacity: 1, scale: 1, rotateY: 0 } },
  },
  {
    id: 1,
    label: 'Starlight Gift Box',
    gradient: 'from-royal-700 via-royal-900 to-obsidian',
    ribbon: 'bg-rosepetal-300',
    anim: { initial: { opacity: 0, y: 40, rotateX: 65 }, animate: { opacity: 1, y: 0, rotateX: 0 } },
  },
  {
    id: 2,
    label: 'Rose Gold Box',
    gradient: 'from-rosepetal-600 via-burgundy-800 to-obsidian',
    ribbon: 'bg-champagne-200',
    anim: { initial: { opacity: 0, scale: 1.25, rotateZ: -12 }, animate: { opacity: 1, scale: 1, rotateZ: 0 } },
  },
];

export default function PickASurprise({ photos = [], wishes = [], enableConfetti = true }) {
  const [deck, setDeck] = useState(() => shuffleIds(photos));
  const [cursor, setCursor] = useState(0);
  const [revealed, setRevealed] = useState(null);

  useEffect(() => {
    setDeck(shuffleIds(photos));
    setCursor(0);
  }, [photos]);

  const handleOpenBox = (boxId) => {
    if (photos.length === 0) return;
    audioEngine.playGiftUnwrap();
    if (enableConfetti) {
      confetti({
        particleCount: 55,
        spread: 70,
        origin: { y: 0.68 },
        colors: ['#e6c27a', '#fbf3e0', '#d95384'],
      });
    }

    let currentDeck = deck;
    let nextCursor = cursor;
    if (nextCursor >= currentDeck.length) {
      currentDeck = shuffleIds(photos);
      // Avoid repeating the immediately previous photo
      if (revealed && currentDeck.length > 1 && currentDeck[0] === revealed.photo.id) {
        [currentDeck[0], currentDeck[1]] = [currentDeck[1], currentDeck[0]];
      }
      nextCursor = 0;
      setDeck(currentDeck);
    }

    const pickedId = currentDeck[nextCursor];
    const pickedPhoto = photos.find((p) => p.id === pickedId) || photos[0];
    const photoOrderIdx = Math.max(0, photos.findIndex((p) => p.id === pickedPhoto.id));
    const pickedWish =
      wishes.length > 0
        ? wishes[photoOrderIdx % wishes.length]
        : 'Wishing you a joyful, bright birthday!';

    setCursor(nextCursor + 1);
    setRevealed({
      key: Date.now(),
      boxId,
      photo: pickedPhoto,
      wish: pickedWish,
      seenCount: nextCursor + 1,
    });
  };

  return (
    <section
      id="pick-surprise"
      className="relative mx-auto max-w-5xl px-5 py-20 sm:py-28"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Gift className="h-3.5 w-3.5" />
          <span>Interactive Photo Gift Boxes</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Pick a Surprise
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Choose any 3D gift box below to reveal a unique photograph and a birthday wish—without repeating until all {photos.length} photos have appeared.
        </p>
      </div>

      {/* Three 3D Gift Boxes */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {BOX_STYLES.map((box) => (
          <motion.button
            key={box.id}
            type="button"
            onClick={() => handleOpenBox(box.id)}
            whileHover={{ scale: 1.05, y: -6 }}
            whileTap={{ scale: 0.94 }}
            className="luxury-glass-gold group flex flex-col items-center rounded-3xl p-6 text-center transition hover:border-champagne-300/75 hover:shadow-gold"
          >
            {/* 3D Wrapped Gift Box */}
            <div className="my-2 flex flex-col items-center">
              <div className="flex items-center justify-center">
                <div className={`h-5 w-7 -rotate-12 rounded-full border border-white/40 ${box.ribbon}`} />
                <div className={`h-5 w-7 rotate-12 rounded-full border border-white/40 ${box.ribbon}`} />
              </div>
              <div
                className={`relative z-10 h-5 w-28 rounded-md border border-champagne-200/50 bg-gradient-to-r ${box.gradient} shadow-md transition-transform group-hover:-translate-y-1`}
              >
                <div className={`mx-auto h-full w-5 ${box.ribbon}`} />
              </div>
              <div
                className={`relative h-20 w-24 rounded-b-xl border border-champagne-300/40 bg-gradient-to-br ${box.gradient} shadow-gold`}
              >
                <div className={`mx-auto h-full w-5 ${box.ribbon}`} />
              </div>
            </div>

            <span className="mt-4 font-display text-xl font-semibold text-champagne-100">
              {box.label}
            </span>
            <span className="mt-1 text-[11px] uppercase tracking-wider text-champagne-300">
              Tap to Open
            </span>
          </motion.button>
        ))}
      </div>

      {/* Revealed Photo + Positive Wish Stage */}
      <AnimatePresence mode="wait">
        {revealed && (
          <motion.div
            key={revealed.key}
            initial={BOX_STYLES[revealed.boxId].anim.initial}
            animate={BOX_STYLES[revealed.boxId].anim.animate}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: '1000px' }}
            className="luxury-glass-gold mx-auto mt-8 flex max-w-2xl flex-col items-center gap-6 rounded-[2rem] p-6 sm:flex-row sm:p-8"
          >
            <div className="h-60 w-48 shrink-0 overflow-hidden rounded-2xl border border-champagne-300/40 bg-obsidian/80 shadow-gold">
              <img
                src={revealed.photo.url}
                alt={revealed.photo.caption || revealed.photo.subtitle}
                className={`photo-crisp h-full w-full ${
                  revealed.photo.isEntrance ||
                  revealed.photo.slotKey === 'eye' ||
                  revealed.photo.aspect === 'wide' ||
                  revealed.photo.aspect === 'landscape'
                    ? 'object-contain bg-obsidian/90 p-1.5'
                    : `object-cover ${revealed.photo.objectPos || 'object-top'}`
                }`}
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Photo {revealed.seenCount} of {photos.length}
                </span>
              </div>
              <p className="mt-2 font-display text-2xl italic leading-snug text-champagne-100">
                &ldquo;{revealed.wish}&rdquo;
              </p>
              {revealed.photo.caption && (
                <p className="mt-2 text-xs text-champagne-200/75">
                  {revealed.photo.caption}
                </p>
              )}
              <button
                type="button"
                onClick={() => handleOpenBox((revealed.boxId + 1) % 3)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/65 px-4 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Open Another Surprise</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
