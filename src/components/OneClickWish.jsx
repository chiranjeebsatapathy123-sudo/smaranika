import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Copy, RotateCcw, Shuffle, Sparkles, Star } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const STORAGE_KEY = 'ocow_wish_state_v2';

function shuffleIndices(length) {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const REVEAL_VARIANTS = [
  // 0: 3D Horizontal Card Flip
  {
    initial: { opacity: 0, rotateY: -95, scale: 0.9 },
    animate: { opacity: 1, rotateY: 0, scale: 1 },
    exit: { opacity: 0, rotateY: 95, scale: 0.9 },
  },
  // 1: 3D Vertical Flip
  {
    initial: { opacity: 0, rotateX: 85, y: 20 },
    animate: { opacity: 1, rotateX: 0, y: 0 },
    exit: { opacity: 0, rotateX: -85, y: -20 },
  },
  // 2: 3D Prism Depth Zoom
  {
    initial: { opacity: 0, scale: 0.72, rotateZ: -4 },
    animate: { opacity: 1, scale: 1, rotateZ: 0 },
    exit: { opacity: 0, scale: 1.12, rotateZ: 4 },
  },
  // 3: Diagonal 3D Glide
  {
    initial: { opacity: 0, x: 46, rotateY: 35, scale: 0.92 },
    animate: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
    exit: { opacity: 0, x: -46, rotateY: -35, scale: 0.92 },
  },
  // 4: Golden Rise
  {
    initial: { opacity: 0, y: 36, rotateX: -30, scale: 0.94 },
    animate: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
    exit: { opacity: 0, y: -36, rotateX: 30, scale: 0.94 },
  },
];

export default function OneClickWish({
  wishes = [],
  finaleWish = '',
  onSpawnHearts,
  secretNode,
}) {
  const [copiedWish, setCopiedWish] = useState(false);
  const wishCount = wishes.length;

  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed.deck) &&
          parsed.deck.length === wishCount &&
          typeof parsed.cursor === 'number'
        ) {
          return parsed;
        }
      }
    } catch {
      // Ignore
    }
    return {
      deck: shuffleIndices(wishCount),
      cursor: -1,
      totalClicks: 0,
      showFinaleSurprise: false,
    };
  });

  useEffect(() => {
    if (state.deck.length !== wishCount) {
      setState({
        deck: shuffleIndices(wishCount),
        cursor: -1,
        totalClicks: 0,
        showFinaleSurprise: false,
      });
    }
  }, [wishCount, state.deck.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore
    }
  }, [state]);

  const currentWishIndex =
    !state.showFinaleSurprise && state.cursor >= 0 && state.cursor < state.deck.length
      ? state.deck[state.cursor]
      : null;

  const currentWish = state.showFinaleSurprise
    ? finaleWish
    : currentWishIndex !== null
      ? wishes[currentWishIndex]
      : null;

  const revealedCount = state.showFinaleSurprise
    ? wishCount
    : state.cursor >= 0
      ? state.cursor + 1
      : 0;

  const activeVariant = REVEAL_VARIANTS[Math.max(0, state.totalClicks) % REVEAL_VARIANTS.length];

  const handleRevealWish = (e) => {
    audioEngine.playWishSparkle();
    const rect = e.currentTarget.getBoundingClientRect();
    onSpawnHearts?.(
      e.clientX || rect.left + rect.width / 2,
      e.clientY || rect.top + rect.height / 2,
      10
    );

    setState((prev) => {
      if (prev.showFinaleSurprise) {
        const nextDeck = shuffleIndices(wishCount);
        return {
          deck: nextDeck,
          cursor: 0,
          totalClicks: prev.totalClicks + 1,
          showFinaleSurprise: false,
        };
      }

      const nextCursor = prev.cursor + 1;
      if (nextCursor >= prev.deck.length) {
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#e6c27a', '#fbf3e0', '#d95384'],
        });
        return {
          ...prev,
          cursor: prev.deck.length,
          totalClicks: prev.totalClicks + 1,
          showFinaleSurprise: true,
        };
      }

      return {
        ...prev,
        cursor: nextCursor,
        totalClicks: prev.totalClicks + 1,
        showFinaleSurprise: false,
      };
    });
  };

  const handleShuffleRestart = () => {
    audioEngine.playSoftClick();
    setState((prev) => ({
      deck: shuffleIndices(wishCount),
      cursor: 0,
      totalClicks: prev.totalClicks + 1,
      showFinaleSurprise: false,
    }));
  };

  const handleResetAll = () => {
    audioEngine.playSoftClick();
    setState({
      deck: shuffleIndices(wishCount),
      cursor: -1,
      totalClicks: 0,
      showFinaleSurprise: false,
    });
  };

  const handleCopyWish = async () => {
    if (!currentWish) return;
    audioEngine.playSoftClick();
    try {
      await navigator.clipboard.writeText(`"${currentWish}"`);
      setCopiedWish(true);
      window.setTimeout(() => setCopiedWish(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = `"${currentWish}"`;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedWish(true);
      window.setTimeout(() => setCopiedWish(false), 2000);
    }
  };

  return (
    <section
      id="wishes"
      className="relative mx-auto max-w-4xl px-5 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Interactive 3D Wish Deck</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          One Click, One Wish
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Every click flips a unique 3D card—unlocking all {wishCount} wishes with a special finale blessing at the end.
        </p>
        {secretNode && <div className="mt-4 flex justify-center">{secretNode}</div>}
      </motion.div>

      <div className="luxury-glass-gold relative mt-10 overflow-hidden rounded-[2rem] p-6 text-center sm:p-10">
        {/* Progress Counter & Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-champagne-200/85 sm:justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/25 bg-obsidian/45 px-3.5 py-1.5">
            <Star className="h-3.5 w-3.5 text-champagne-300" />
            <span>
              Total Clicks: <strong className="text-champagne-100">{state.totalClicks}</strong>
            </span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/25 bg-obsidian/45 px-3.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
            <span>
              Progress:{' '}
              <strong className="text-champagne-100">
                {revealedCount} / {wishCount}
              </strong>
            </span>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-obsidian/65">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-rosepetal-500 via-champagne-300 to-champagne-100"
            animate={{ width: `${Math.round((revealedCount / Math.max(1, wishCount)) * 100)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* 3D Flip Card Stage */}
        <div
          className="relative z-10 my-8 flex min-h-[190px] items-center justify-center sm:min-h-[210px]"
          style={{ perspective: '1200px' }}
        >
          <AnimatePresence mode="wait">
            {currentWish ? (
              <motion.div
                key={`${state.totalClicks}-${state.showFinaleSurprise ? 'finale' : state.cursor}`}
                initial={activeVariant.initial}
                animate={activeVariant.animate}
                exit={activeVariant.exit}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`flex w-full flex-col items-center justify-center rounded-3xl border px-6 py-9 shadow-gold sm:px-10 ${
                  state.showFinaleSurprise
                    ? 'border-champagne-200 bg-gradient-to-br from-burgundy-800/85 via-royal-900/85 to-obsidian/90'
                    : 'border-champagne-300/25 bg-obsidian/55'
                }`}
              >
                <span className="mb-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne-300">
                  {state.showFinaleSurprise
                    ? '✨ Surprise Finale Wish ✨'
                    : `Birthday Wish #${revealedCount}`}
                </span>
                <p className="font-display text-2xl font-semibold leading-snug text-champagne-100 sm:text-3xl md:text-4xl">
                  &ldquo;{currentWish}&rdquo;
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="empty-3d-wish"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, rotateY: 90 }}
                transition={{ duration: 0.35 }}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-3xl border border-champagne-300/20 bg-obsidian/50 px-6 py-10 text-champagne-200/75"
              >
                <Sparkles className="h-8 w-8 text-champagne-300/85" />
                <p className="font-display text-xl italic sm:text-2xl">
                  Tap the button below to flip open your first 3D birthday wish card...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main Glowing Button */}
        <div className="relative z-10 flex flex-col items-center gap-4">
          <motion.button
            type="button"
            onClick={handleRevealWish}
            whileHover={{ scale: 1.03, boxShadow: '0 0 46px rgba(230, 194, 122, 0.55)' }}
            whileTap={{ scale: 0.96 }}
            className="gold-shimmer-btn w-full max-w-md rounded-full px-7 py-4 text-sm font-extrabold tracking-[0.14em] text-obsidian shadow-gold-lg sm:py-5 sm:text-base"
          >
            {state.showFinaleSurprise ? '✨ START FRESH ROUND ✨' : '✨ ONE CLICK, ONE WISH ✨'}
          </motion.button>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {currentWish && (
              <button
                type="button"
                onClick={handleCopyWish}
                className="inline-flex items-center gap-1.5 rounded-full border border-rosepetal-400/35 bg-burgundy-900/60 px-4 py-2 text-xs font-semibold text-champagne-100 transition hover:border-rosepetal-400"
              >
                {copiedWish ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="text-emerald-200">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-rosepetal-300" />
                    <span>Copy Wish</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleShuffleRestart}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-2 text-xs font-semibold text-champagne-200 transition hover:border-champagne-300/70 hover:text-champagne-100"
            >
              <Shuffle className="h-3.5 w-3.5 text-champagne-300" />
              <span>Shuffle Deck</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/20 bg-obsidian/50 px-4 py-2 text-xs font-semibold text-champagne-200/80 transition hover:border-champagne-300/50 hover:text-champagne-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart Counter</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
