import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Flame,
  Home,
  MailOpen,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import DigitalKeepsakeBox from './DigitalKeepsakeBox';

const ThreeCakeCanvas = lazy(() => import('./ThreeCakeCanvas'));
const ThreeOpeningScene = lazy(() => import('./ThreeOpeningScene'));

const ALL_LIT = [true, true, true, true, true];

const DEFAULT_FINALE_MSG =
  'Some moments are worth revisiting, some wishes are worth keeping, and some days deserve to be celebrated again and again.\n\nMay your journey ahead be full of happiness, confidence, wonderful opportunities and beautiful memories.\n\nKeep smiling, keep shining and keep being yourself.\n\nHappy Birthday, Subham Smaranika Angel!';

const FINAL_CLOSING_QUOTE =
  'Celebration lights soften after midnight, yet the bright kindness you carry illuminates every tomorrow.';

export default function FinalCelebration({
  herName = 'Subham Smaranika Angel',
  photos = [],
  keepsakePhotos = [],
  keepsakeConfig = null,
  favouriteIds = [],
  onToggleFavourite,
  onClearFavourites,
  onNavigateChapter,
  finaleMessage = DEFAULT_FINALE_MSG,
  enableConfetti = true,
  reducedMotion = false,
  onReplay,
  onOpenDedicatedMessage,
}) {
  const [sharedStatus, setSharedStatus] = useState(false);
  const [finaleActive, setFinaleActive] = useState(false);
  const [finaleCandles, setFinaleCandles] = useState(ALL_LIT);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideshowPlaying, setSlideshowPlaying] = useState(true);

  const candlesOut = finaleCandles.every((c) => !c);

  const messageParagraphs = (finaleMessage || DEFAULT_FINALE_MSG)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  useEffect(() => {
    if (!slideshowPlaying || photos.length <= 1 || reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % photos.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [slideshowPlaying, photos.length, reducedMotion]);

  // Launch gentle golden fireworks & confetti once the finale candles go out
  useEffect(() => {
    if (!finaleActive || !candlesOut || !enableConfetti || reducedMotion) return undefined;

    audioEngine.playCelebrationFanfare();

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const launchFirework = () => {
      const originX = 0.16 + Math.random() * 0.68;
      const originY = 0.2 + Math.random() * 0.32;
      confetti({
        particleCount: isMobile ? 42 : 68,
        spread: 360,
        startVelocity: 26,
        ticks: 75,
        gravity: 0.72,
        origin: { x: originX, y: originY },
        colors: ['#e6c27a', '#fbf3e0', '#d95384', '#f8c3d4'],
      });
    };

    const fallGoldenConfetti = () => {
      confetti({
        particleCount: isMobile ? 10 : 16,
        angle: 90,
        spread: 100,
        startVelocity: 15,
        gravity: 0.55,
        origin: { x: Math.random(), y: -0.05 },
        colors: ['#e6c27a', '#f5dfb0', '#fbf3e0'],
      });
    };

    launchFirework();
    fallGoldenConfetti();
    const fwTimer = window.setInterval(launchFirework, 2100);
    const goldTimer = window.setInterval(fallGoldenConfetti, 1200);

    return () => {
      clearInterval(fwTimer);
      clearInterval(goldTimer);
    };
  }, [finaleActive, candlesOut, enableConfetti, reducedMotion]);

  const handleLaunchFinale = () => {
    audioEngine.playAmbientShimmer();
    setFinaleCandles(ALL_LIT);
    setFinaleActive(true);
    setSlideshowPlaying(true);
  };

  const handleBlowAllFinaleCandles = () => {
    if (candlesOut) return;
    audioEngine.playCandleBlow();
    setFinaleCandles([false, false, false, false, false]);
  };

  const handleToggleSingleFinaleCandle = (idx) => {
    setFinaleCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = prev.map((v, i) => (i === idx ? false : v));
      if (next.every((v) => !v)) {
        audioEngine.playCandleBlow();
      } else {
        audioEngine.playSoftClick();
      }
      return next;
    });
  };

  const handleShare = async () => {
    audioEngine.playSoftClick();
    const shareData = {
      title: `Happy Birthday ${herName}!`,
      text: `A special birthday celebration for ${herName}! ✨`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setSharedStatus(true);
      window.setTimeout(() => setSharedStatus(false), 2400);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = window.location.href;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setSharedStatus(true);
      window.setTimeout(() => setSharedStatus(false), 2400);
    }
  };

  const safeSlideIdx = photos.length > 0 ? slideIndex % photos.length : 0;
  const currentSlide = photos[safeSlideIdx] || null;

  return (
    <section
      id="finale"
      className="relative mx-auto max-w-5xl px-5 pb-24 pt-20 text-center sm:pb-32 sm:pt-28"
    >
      {/* Slowly darkening midnight cinema backdrop when Finale Mode launches */}
      <AnimatePresence>
        {finaleActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.88 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            onClick={() => setFinaleActive(false)}
            aria-label="Click to restore ambient light"
            className="fixed inset-0 z-20 cursor-pointer bg-black"
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.75 }}
        className={`luxury-glass-gold relative z-30 overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-burgundy-950/90 via-[#1a081d]/90 to-obsidian/95 px-6 py-12 transition-all duration-700 sm:px-14 sm:py-16 ${
          finaleActive ? 'border-champagne-300/80 shadow-gold-lg' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-champagne-300/20 blur-[100px]"
        />

        <div className="relative z-10 mx-auto max-w-3xl" style={{ perspective: '1100px' }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/65 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
            <Film className="h-3.5 w-3.5" />
            <span>Grand Cinematic Finale</span>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rosepetal-300 sm:text-sm">
            ONE DAY. ONE SPECIAL PERSON. A MILLION BRIGHT WISHES.
          </p>

          {/* Primary Golden Celebration Name Headline */}
          <motion.h2
            initial={{ rotateX: 20, scale: 0.96 }}
            whileInView={{ rotateX: 0, scale: 1 }}
            viewport={{ once: true }}
            animate={
              finaleActive && !reducedMotion
                ? { scale: [1, 1.02, 1] }
                : {}
            }
            transition={{ duration: 3.6, repeat: finaleActive ? Infinity : 0, ease: 'easeInOut' }}
            style={{
              textShadow:
                '0 3px 0 rgba(184,137,58,0.45), 0 12px 35px rgba(230,194,122,0.4)',
            }}
            className="gold-gradient-text mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-display text-3xl font-bold uppercase leading-tight sm:text-5xl md:text-6xl"
          >
            {`HAPPY BIRTHDAY, ${herName}!`
              .split(/\s+/)
              .map((w, i) => (
                <span key={`fin-w-${i}`} className="inline-block whitespace-nowrap">
                  {w}
                </span>
              ))}
          </motion.h2>

          {/* Lazy-Loaded 3D Night Sky Particle Name Formation when Finale Active */}
          <AnimatePresence>
            {finaleActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="relative mt-6 h-52 w-full overflow-hidden rounded-3xl border border-champagne-300/35 bg-[#04020a] shadow-[0_0_50px_rgba(230,194,122,0.25)] sm:h-60"
              >
                <Suspense fallback={null}>
                  <ThreeOpeningScene
                    enabled={!reducedMotion}
                    formNameText={herName}
                    showNameFormation
                    embedded
                  />
                </Suspense>
                <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
                  <span className="rounded-full bg-obsidian/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
                    {herName}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive 3D Cake in Finale */}
          <AnimatePresence>
            {finaleActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.65 }}
                className="mt-7 flex flex-col items-center"
              >
                <Suspense fallback={null}>
                  <ThreeCakeCanvas
                    compact
                    cameraZoom={!candlesOut}
                    reducedMotion={reducedMotion}
                    litCandles={finaleCandles}
                    onToggleCandle={handleToggleSingleFinaleCandle}
                  />
                </Suspense>

                {!candlesOut ? (
                  <div className="mt-3 flex flex-col items-center gap-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-champagne-200/80">
                      Click the glowing 3D candles or press below to celebrate
                    </p>
                    <motion.button
                      type="button"
                      onClick={handleBlowAllFinaleCandles}
                      whileHover={reducedMotion ? {} : { scale: 1.04 }}
                      whileTap={reducedMotion ? {} : { scale: 0.96 }}
                      className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-obsidian shadow-gold"
                    >
                      <Flame className="h-4 w-4" />
                      <span>Blow Out Candles ✨</span>
                    </motion.button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="mt-4"
                  >
                    <p className="gold-gradient-text font-display text-3xl font-bold tracking-wide sm:text-4xl">
                      MAY YOUR DAY BE AMAZING! ✨
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Complete Approved Photo Memory Slideshow (All 20 Portraits, Unique Finale Titles & Quotes) */}
          {photos.length > 0 && currentSlide && (
            <div
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  audioEngine.playSoftClick();
                  setSlideIndex((p) => (p - 1 + photos.length) % photos.length);
                }
                if (e.key === 'ArrowRight') {
                  audioEngine.playSoftClick();
                  setSlideIndex((p) => (p + 1) % photos.length);
                }
              }}
              aria-label="Finale photo memory slideshow — use left or right arrows to browse"
              className="mx-auto mt-10 max-w-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-300"
            >
              <div className="luxury-glass-gold overflow-hidden rounded-[2rem] border border-champagne-300/45 bg-obsidian/85 p-4 shadow-gold sm:p-5">
                <div className="relative aspect-[4/5] max-h-[54vh] w-full overflow-hidden rounded-2xl bg-obsidian/95">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide.id}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.65, ease: 'easeInOut' }}
                      className="relative h-full w-full"
                    >
                      <img
                        src={currentSlide.url}
                        alt={currentSlide.title || currentSlide.caption}
                        loading="lazy"
                        className={`photo-crisp h-full w-full ${
                          currentSlide.isEntrance ||
                          currentSlide.slotKey === 'eye' ||
                          currentSlide.aspect === 'wide' ||
                          currentSlide.aspect === 'landscape'
                            ? 'object-contain bg-obsidian/90 p-2'
                            : `object-cover ${currentSlide.objectPos || 'object-top'}`
                        }`}
                      />
                    </motion.div>
                  </AnimatePresence>

                  <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-champagne-300/35 bg-obsidian/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-champagne-300">
                    Memory {safeSlideIdx + 1} / {photos.length}
                  </span>

                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSoftClick();
                          setSlideIndex((p) => (p - 1 + photos.length) % photos.length);
                        }}
                        aria-label="Previous slideshow photo"
                        className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/45 bg-obsidian/75 text-champagne-100 hover:border-champagne-300"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSoftClick();
                          setSlideIndex((p) => (p + 1) % photos.length);
                        }}
                        aria-label="Next slideshow photo"
                        className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/45 bg-obsidian/75 text-champagne-100 hover:border-champagne-300"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Individual Photo Title & Unique Finale Quote Outside Image Crop */}
                <div className="mt-4 px-2">
                  {currentSlide.title && (
                    <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                      {currentSlide.title}
                    </span>
                  )}
                  <p className="mt-1 font-display text-lg italic leading-snug text-champagne-100 sm:text-xl">
                    &ldquo;{currentSlide.caption}&rdquo;
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSoftClick();
                      setSlideshowPlaying((p) => !p);
                    }}
                    aria-label={slideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
                    className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/75 px-3.5 py-1.5 text-[11px] font-semibold text-champagne-200 hover:border-champagne-300"
                  >
                    {slideshowPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{slideshowPlaying ? 'Pause Slideshow' : 'Play Slideshow'}</span>
                  </button>
                  <div className="flex flex-wrap items-center justify-center gap-1">
                    {photos.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playSoftClick();
                          setSlideIndex(idx);
                        }}
                        aria-label={`Show slide ${idx + 1}: ${s.title || s.caption}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === safeSlideIdx
                            ? 'w-5 bg-champagne-300'
                            : 'w-2 bg-champagne-300/35 hover:bg-champagne-300/65'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Final Birthday Message */}
          <div className="mx-auto mt-9 max-w-2xl space-y-4 rounded-3xl border border-champagne-300/30 bg-obsidian/60 px-6 py-7 sm:px-9">
            {messageParagraphs.map((para, idx) => (
              <p
                key={`fin-p-${idx}`}
                className={`font-display leading-relaxed ${
                  idx === messageParagraphs.length - 1
                    ? 'gold-gradient-text text-2xl font-bold tracking-wide sm:text-3xl'
                    : 'text-lg italic text-champagne-100 sm:text-xl'
                }`}
              >
                {para}
              </p>
            ))}

            <p className="border-t border-champagne-300/20 pt-4 text-xs italic text-champagne-200/80 sm:text-sm">
              &ldquo;{FINAL_CLOSING_QUOTE}&rdquo;
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            {!finaleActive ? (
              <motion.button
                type="button"
                onClick={handleLaunchFinale}
                whileHover={reducedMotion ? {} : { scale: 1.04, boxShadow: '0 0 42px rgba(230,194,122,0.5)' }}
                whileTap={reducedMotion ? {} : { scale: 0.96 }}
                className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold tracking-wider text-obsidian shadow-gold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Play Birthday Film Finale 🎆</span>
              </motion.button>
            ) : (
              <button
                type="button"
                onClick={() => setFinaleActive(false)}
                className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-champagne-100 hover:border-champagne-300"
              >
                <span>Restore Ambient Light</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenDedicatedMessage}
              className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-rosepetal-200 transition hover:border-rosepetal-400/70"
            >
              <MailOpen className="h-4 w-4 text-rosepetal-300" />
              <span>A Little Something For You 🎉</span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-champagne-100 transition hover:border-champagne-300/70"
            >
              <Home className="h-4 w-4 text-champagne-300" />
              <span>Top</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-champagne-100 transition hover:border-champagne-300/70"
            >
              <RotateCcw className="h-4 w-4 text-champagne-300" />
              <span>Replay Experience</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-champagne-100 transition hover:border-champagne-300/70"
            >
              {sharedStatus ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" />
                  <span className="text-emerald-200">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-champagne-300" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Optional Phase 11 Digital Birthday Keepsake Gift Box */}
      <DigitalKeepsakeBox
        herName={herName}
        keepsakePhotos={keepsakePhotos.length > 0 ? keepsakePhotos : photos}
        keepsakeConfig={keepsakeConfig}
        favouriteIds={favouriteIds}
        onToggleFavourite={onToggleFavourite}
        onClearFavourites={onClearFavourites}
        onNavigateChapter={onNavigateChapter}
        enableConfetti={enableConfetti}
        reducedMotion={reducedMotion}
      />
    </section>
  );
}
