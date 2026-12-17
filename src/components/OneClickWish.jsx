import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BookHeart,
  Check,
  Copy,
  MailOpen,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { useReducedMotion } from '../utils/useReducedMotion';

const STORAGE_KEY = 'ocow_wish_state_v3';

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
    name: 'Gold Flip',
    initial: { opacity: 0, rotateY: -75, scale: 0.92 },
    animate: { opacity: 1, rotateY: 0, scale: 1 },
    exit: { opacity: 0, rotateY: 75, scale: 0.92 },
    accent: 'from-champagne-300/20 via-transparent to-burgundy-800/30',
  },
  // 1: 3D Vertical Lift
  {
    name: 'Burgundy Rise',
    initial: { opacity: 0, rotateX: 55, y: 18 },
    animate: { opacity: 1, rotateX: 0, y: 0 },
    exit: { opacity: 0, rotateX: -55, y: -18 },
    accent: 'from-rosepetal-400/15 via-transparent to-champagne-300/15',
  },
  // 2: 3D Prism Depth Zoom
  {
    name: 'Crystal Zoom',
    initial: { opacity: 0, scale: 0.8, rotateZ: -2.5 },
    animate: { opacity: 1, scale: 1, rotateZ: 0 },
    exit: { opacity: 0, scale: 1.08, rotateZ: 2.5 },
    accent: 'from-royal-700/25 via-transparent to-champagne-300/20',
  },
  // 3: Diagonal 3D Glide
  {
    name: 'Emerald Glide',
    initial: { opacity: 0, x: 36, rotateY: 28, scale: 0.94 },
    animate: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
    exit: { opacity: 0, x: -36, rotateY: -28, scale: 0.94 },
    accent: 'from-emerald-400/15 via-transparent to-champagne-300/15',
  },
  // 4: Golden Halo Drop
  {
    name: 'Starlight Halo',
    initial: { opacity: 0, y: -26, scale: 0.94 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 26, scale: 0.94 },
    accent: 'from-amber-400/20 via-transparent to-rosepetal-500/15',
  },
  // 5: Soft Depth Pivot
  {
    name: 'Velvet Pivot',
    initial: { opacity: 0, rotateY: 45, rotateX: -14, scale: 0.9 },
    animate: { opacity: 1, rotateY: 0, rotateX: 0, scale: 1 },
    exit: { opacity: 0, rotateY: -45, rotateX: 14, scale: 0.9 },
    accent: 'from-champagne-200/20 via-transparent to-royal-800/25',
  },
];

export default function OneClickWish({
  wishes = [],
  wishCollection = [],
  optionalWishSurprises = {},
  finaleWish = '',
  onSpawnHearts,
  secretNode,
}) {
  const reducedMotion = useReducedMotion();
  const [copiedWish, setCopiedWish] = useState(false);
  const [isAnimatingClick, setIsAnimatingClick] = useState(false);
  const [openSurprise, setOpenSurprise] = useState(null); // 'envelope' | 'star' | 'memory' | null
  const [openedSurprises, setOpenedSurprises] = useState(() => new Set());
  const clickLockRef = useRef(false);
  const lockTimerRef = useRef(null);

  const themeByText = useMemo(() => {
    const map = new Map();
    if (Array.isArray(wishCollection)) {
      for (const item of wishCollection) {
        if (item?.text && item?.theme) {
          map.set(item.text.trim(), item.theme);
        }
      }
    }
    return map;
  }, [wishCollection]);

  // Deduplicate & keep wish order cleanly from unlocked server payload
  const activeWishes = useMemo(() => {
    const fallbackList = Array.isArray(wishCollection)
      ? wishCollection.map((w) => w?.text).filter(Boolean)
      : [];
    const rawList = Array.isArray(wishes) && wishes.length > 0 ? wishes : fallbackList;
    const seen = new Set();
    const cleaned = [];
    for (const w of rawList) {
      const str = (typeof w === 'string' ? w : w?.text || '').trim();
      if (!str) continue;
      const norm = str.toLowerCase();
      if (!seen.has(norm)) {
        seen.add(norm);
        cleaned.push(str);
      }
    }
    return cleaned;
  }, [wishes, wishCollection]);

  const wishCount = activeWishes.length;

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
      // Ignore storage error
    }
    return {
      deck: shuffleIndices(wishCount),
      cursor: -1,
      totalClicks: 0,
      showFinaleSurprise: false,
    };
  });

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, []);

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
    ? finaleWish ||
      'Every single birthday wish has now been revealed! Wishing Subham Smaranika Angel a truly radiant, joyful, and successful year ahead.'
    : currentWishIndex !== null
      ? activeWishes[currentWishIndex]
      : null;

  const currentTheme = currentWish ? themeByText.get(currentWish.trim()) || 'Birthday Blessing' : '';
  const revealedCount = state.showFinaleSurprise
    ? wishCount
    : state.cursor >= 0
      ? state.cursor + 1
      : 0;

  const activeVariant = REVEAL_VARIANTS[Math.max(0, state.totalClicks) % REVEAL_VARIANTS.length];

  const handleRevealWish = (e) => {
    if (clickLockRef.current || isAnimatingClick || wishCount === 0) return;
    clickLockRef.current = true;
    setIsAnimatingClick(true);
    lockTimerRef.current = window.setTimeout(() => {
      clickLockRef.current = false;
      setIsAnimatingClick(false);
    }, reducedMotion ? 160 : 380);

    audioEngine.playWishSparkle();
    const rect = e.currentTarget.getBoundingClientRect();
    if (!reducedMotion) {
      onSpawnHearts?.(
        e.clientX || rect.left + rect.width / 2,
        e.clientY || rect.top + rect.height / 2,
        8
      );
    }

    setState((prev) => {
      if (prev.showFinaleSurprise) {
        return {
          deck: shuffleIndices(wishCount),
          cursor: 0,
          totalClicks: prev.totalClicks + 1,
          showFinaleSurprise: false,
        };
      }

      const nextCursor = prev.cursor + 1;
      if (nextCursor >= prev.deck.length) {
        audioEngine.playCelebrationFanfare();
        if (!reducedMotion) {
          confetti({
            particleCount: 70,
            spread: 75,
            origin: { y: 0.65 },
            colors: ['#e6c27a', '#fbf3e0', '#d95384'],
          });
        }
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

  const handleReplayWishes = () => {
    audioEngine.playSoftClick();
    setState({
      deck: shuffleIndices(wishCount),
      cursor: -1,
      totalClicks: 0,
      showFinaleSurprise: false,
    });
  };

  const handleShuffleFresh = () => {
    audioEngine.playSoftClick();
    setState((prev) => ({
      deck: shuffleIndices(wishCount),
      cursor: 0,
      totalClicks: prev.totalClicks + 1,
      showFinaleSurprise: false,
    }));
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

  const handleOpenOptionalSurprise = (key) => {
    if (key === 'envelope') audioEngine.playEnvelopeOpen();
    else if (key === 'star') audioEngine.playSecretReveal();
    else audioEngine.playGiftUnwrap();

    setOpenSurprise(key);
    setOpenedSurprises((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const activeSurpriseObj =
    openSurprise && optionalWishSurprises ? optionalWishSurprises[openSurprise] : null;

  return (
    <section
      id="wishes"
      className="relative mx-auto max-w-4xl px-5 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Interactive Birthday Wishes</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          One Click, One Wish
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/80 sm:text-base">
          A little happiness, one surprise at a time.
        </p>
        {secretNode && <div className="mt-4 flex justify-center">{secretNode}</div>}
      </motion.div>

      <div className="luxury-glass-gold relative mt-10 overflow-hidden rounded-[2rem] p-6 text-center sm:p-10">
        {/* Soft background particle tint */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60 transition-all duration-700 ${activeVariant.accent}`}
        />

        {/* Progress Counter & Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-champagne-200/85 sm:justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/25 bg-obsidian/55 px-3.5 py-1.5">
            <Star className="h-3.5 w-3.5 text-champagne-300" />
            <span>
              Revealed:{' '}
              <strong className="text-champagne-100">
                {revealedCount} / {wishCount}
              </strong>
            </span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/25 bg-obsidian/55 px-3.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
            <span>
              Clicks: <strong className="text-champagne-100">{state.totalClicks}</strong>
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-3 h-1.5 w-full overflow-hidden rounded-full bg-obsidian/65">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-rosepetal-500 via-champagne-300 to-champagne-100"
            animate={{ width: `${Math.round((revealedCount / Math.max(1, wishCount)) * 100)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Central 3D Interactive Wish Card */}
        <div
          className="relative z-10 my-8 flex min-h-[210px] items-center justify-center sm:min-h-[230px]"
          style={{ perspective: '1200px' }}
        >
          <AnimatePresence mode="wait">
            {currentWish ? (
              <motion.div
                key={`${state.totalClicks}-${state.showFinaleSurprise ? 'complete' : state.cursor}`}
                initial={reducedMotion ? { opacity: 0 } : activeVariant.initial}
                animate={reducedMotion ? { opacity: 1 } : activeVariant.animate}
                exit={reducedMotion ? { opacity: 0 } : activeVariant.exit}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-3xl border px-6 py-9 shadow-gold sm:px-10 ${
                  state.showFinaleSurprise
                    ? 'border-champagne-200 bg-gradient-to-br from-burgundy-800/90 via-royal-900/90 to-obsidian/95'
                    : 'border-champagne-300/35 bg-obsidian/60'
                }`}
              >
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-obsidian/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {state.showFinaleSurprise
                      ? `All ${wishCount} Wishes Revealed`
                      : `Wish #${revealedCount} · ${currentTheme}`}
                  </span>
                </span>
                <p className="font-display text-2xl font-semibold leading-snug text-champagne-100 sm:text-3xl">
                  &ldquo;{currentWish}&rdquo;
                </p>
                {state.showFinaleSurprise && (
                  <p className="mt-4 text-xs text-champagne-200/80 sm:text-sm">
                    You explored every single birthday wish! Tap Replay Wishes below to start a fresh round anytime.
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty-wish-stage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex w-full flex-col items-center justify-center gap-2.5 rounded-3xl border border-champagne-300/25 bg-obsidian/55 px-6 py-10 text-champagne-200/80"
              >
                <Sparkles className="h-8 w-8 text-champagne-300/90" />
                <p className="font-display text-xl italic sm:text-2xl">
                  Tap &ldquo;Reveal a Wish ✨&rdquo; to open your first birthday wish.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main Button & Deck Controls */}
        <div className="relative z-10 flex flex-col items-center gap-4">
          <motion.button
            type="button"
            disabled={isAnimatingClick}
            aria-label={
              state.showFinaleSurprise
                ? 'Replay all birthday wishes from the beginning'
                : 'Reveal a new unique birthday wish'
            }
            onClick={state.showFinaleSurprise ? handleReplayWishes : handleRevealWish}
            whileHover={reducedMotion || isAnimatingClick ? {} : { scale: 1.03, boxShadow: '0 0 42px rgba(230, 194, 122, 0.5)' }}
            whileTap={reducedMotion || isAnimatingClick ? {} : { scale: 0.97 }}
            className="gold-shimmer-btn w-full max-w-md rounded-full px-7 py-4 text-sm font-extrabold tracking-[0.12em] text-obsidian shadow-gold-lg disabled:opacity-75 sm:py-5 sm:text-base"
          >
            {state.showFinaleSurprise ? 'Replay Wishes ↻' : 'Reveal a Wish ✨'}
          </motion.button>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {currentWish && (
              <button
                type="button"
                onClick={handleCopyWish}
                aria-label="Copy current birthday wish"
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
              onClick={handleShuffleFresh}
              aria-label="Shuffle wish deck"
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-2 text-xs font-semibold text-champagne-200 transition hover:border-champagne-300/70 hover:text-champagne-100"
            >
              <Shuffle className="h-3.5 w-3.5 text-champagne-300" />
              <span>Shuffle Deck</span>
            </button>
            <button
              type="button"
              onClick={handleReplayWishes}
              aria-label="Reset wish collection and counter"
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/20 bg-obsidian/55 px-4 py-2 text-xs font-semibold text-champagne-200/85 transition hover:border-champagne-300/50 hover:text-champagne-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>
          </div>
        </div>

        {/* Three Optional Little Surprises (Zero Puzzles, Anytime Tap) */}
        <div className="relative z-10 mt-10 border-t border-champagne-300/20 pt-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300/90">
            Optional Hidden Surprises ({openedSurprises.size}/3 Discovered)
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <motion.button
              type="button"
              whileHover={reducedMotion ? {} : { y: -3 }}
              whileTap={reducedMotion ? {} : { scale: 0.97 }}
              onClick={() => handleOpenOptionalSurprise('envelope')}
              aria-label="Open golden envelope birthday message"
              className={`flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-3.5 text-xs font-semibold transition ${
                openSurprise === 'envelope' || openedSurprises.has('envelope')
                  ? 'border-champagne-300 bg-burgundy-800/70 text-champagne-100 shadow-gold'
                  : 'border-champagne-300/30 bg-obsidian/55 text-champagne-200 hover:border-champagne-300/65'
              }`}
            >
              <MailOpen className="h-4 w-4 text-champagne-300" />
              <span>Golden Envelope</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={reducedMotion ? {} : { y: -3 }}
              whileTap={reducedMotion ? {} : { scale: 0.97 }}
              onClick={() => handleOpenOptionalSurprise('star')}
              aria-label="Reveal mystery star positive wish"
              className={`flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-3.5 text-xs font-semibold transition ${
                openSurprise === 'star' || openedSurprises.has('star')
                  ? 'border-champagne-300 bg-royal-900/75 text-champagne-100 shadow-gold'
                  : 'border-champagne-300/30 bg-obsidian/55 text-champagne-200 hover:border-champagne-300/65'
              }`}
            >
              <Star className="h-4 w-4 text-champagne-300" />
              <span>Mystery Star</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={reducedMotion ? {} : { y: -3 }}
              whileTap={reducedMotion ? {} : { scale: 0.97 }}
              onClick={() => handleOpenOptionalSurprise('memory')}
              aria-label="Open memory card birthday keepsake"
              className={`flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-3.5 text-xs font-semibold transition ${
                openSurprise === 'memory' || openedSurprises.has('memory')
                  ? 'border-champagne-300 bg-burgundy-900/75 text-champagne-100 shadow-gold'
                  : 'border-champagne-300/30 bg-obsidian/55 text-champagne-200 hover:border-champagne-300/65'
              }`}
            >
              <BookHeart className="h-4 w-4 text-rosepetal-300" />
              <span>Memory Card</span>
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {activeSurpriseObj && (
              <motion.div
                key={activeSurpriseObj.id}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : openSurprise === 'envelope'
                      ? { opacity: 0, scaleY: 0.78, y: 12 }
                      : openSurprise === 'star'
                        ? { opacity: 0, scale: 0.82, rotate: -6 }
                        : { opacity: 0, rotateY: 60, scale: 0.92 }
                }
                animate={{ opacity: 1, scale: 1, scaleY: 1, y: 0, rotate: 0, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="relative mt-5 rounded-2xl border border-champagne-300/40 bg-obsidian/75 p-5 text-center shadow-gold"
              >
                <button
                  type="button"
                  onClick={() => setOpenSurprise(null)}
                  aria-label="Close optional surprise"
                  className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/70 text-champagne-200 hover:border-champagne-300"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                  {activeSurpriseObj.badge}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-champagne-100">
                  {activeSurpriseObj.title}
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-champagne-100/85">
                  &ldquo;{activeSurpriseObj.message}&rdquo;
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
