import React, { useEffect, useState } from 'react';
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
import ThreeCakeCanvas from './ThreeCakeCanvas';
import ThreeOpeningScene from './ThreeOpeningScene';
import { audioEngine } from '../utils/audioEngine';

const ALL_LIT = [true, true, true, true, true];

export default function FinalCelebration({
  herName,
  photos = [],
  finaleMessage = 'May your smile always shine brighter than the stars. May every new day bring you happiness, success, and countless reasons to smile. Happy Birthday! ✨',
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

  useEffect(() => {
    if (!slideshowPlaying || photos.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % photos.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [slideshowPlaying, photos.length]);

  // Launch fireworks & falling golden confetti once the user blows out the finale candles
  useEffect(() => {
    if (!finaleActive || !candlesOut || !enableConfetti || reducedMotion) return undefined;

    audioEngine.playCelebrationFanfare();

    const launchFirework = () => {
      const originX = 0.14 + Math.random() * 0.72;
      const originY = 0.18 + Math.random() * 0.36;
      confetti({
        particleCount: 72,
        spread: 360,
        startVelocity: 29,
        ticks: 80,
        gravity: 0.72,
        origin: { x: originX, y: originY },
        colors: ['#e6c27a', '#fbf3e0', '#d95384', '#f8c3d4', '#8e44ad'],
      });
    };

    const fallGoldenConfetti = () => {
      confetti({
        particleCount: 16,
        angle: 90,
        spread: 110,
        startVelocity: 16,
        gravity: 0.55,
        origin: { x: Math.random(), y: -0.05 },
        colors: ['#e6c27a', '#f5dfb0', '#fbf3e0'],
      });
    };

    launchFirework();
    fallGoldenConfetti();
    const fwTimer = window.setInterval(launchFirework, 1700);
    const goldTimer = window.setInterval(fallGoldenConfetti, 950);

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

  const currentSlide = photos.length > 0 ? photos[slideIndex % photos.length] : null;

  return (
    <section
      id="finale"
      className="relative mx-auto max-w-5xl px-5 pb-32 pt-20 text-center sm:pb-36 sm:pt-28"
    >
      {/* Slowly darkening midnight cinema backdrop */}
      <AnimatePresence>
        {finaleActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.88 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            onClick={() => setFinaleActive(false)}
            aria-label="Click to restore ambient light"
            className="fixed inset-0 z-20 cursor-pointer bg-black"
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8 }}
        className={`luxury-glass-gold relative z-30 overflow-hidden rounded-[2.5rem] px-6 py-12 transition-all duration-1000 sm:px-14 sm:py-16 ${
          finaleActive ? 'border-champagne-300/75 shadow-gold-lg' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-champagne-300/20 blur-[95px]"
        />

        <div className="relative z-10 mx-auto max-w-3xl" style={{ perspective: '1100px' }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/55 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne-300">
            <Film className="h-3.5 w-3.5" />
            <span>Grand Cinematic Finale</span>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-rosepetal-300 sm:text-sm">
            ONE DAY. ONE SPECIAL PERSON. A MILLION BRIGHT WISHES.
          </p>

          {/* Large 3D Text: HAPPY BIRTHDAY! */}
          <motion.h2
            initial={{ rotateX: 25, scale: 0.94 }}
            whileInView={{ rotateX: 0, scale: 1 }}
            viewport={{ once: true }}
            animate={
              finaleActive && !reducedMotion
                ? { scale: [1, 1.03, 1], rotateY: [-2, 2, -2] }
                : {}
            }
            transition={{ duration: 4, repeat: finaleActive ? Infinity : 0, ease: 'easeInOut' }}
            style={{
              transformStyle: 'preserve-3d',
              textShadow:
                '0 4px 0 rgba(184,137,58,0.5), 0 12px 35px rgba(230,194,122,0.45)',
            }}
            className="gold-gradient-text mt-4 font-display text-5xl font-bold uppercase leading-tight sm:text-7xl"
          >
            HAPPY BIRTHDAY!
          </motion.h2>
          <p className="mt-1 font-script text-3xl text-champagne-200 sm:text-4xl">
            Celebrating {herName}
          </p>

          {/* 3D Night Sky Particle Name Formation when Finale Active */}
          <AnimatePresence>
            {finaleActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9 }}
                className="relative mt-6 h-52 w-full overflow-hidden rounded-3xl border border-champagne-300/35 bg-[#04020a] shadow-[0_0_50px_rgba(230,194,122,0.25)] sm:h-64"
              >
                <ThreeOpeningScene
                  enabled={!reducedMotion}
                  formNameText={herName}
                  showNameFormation
                  embedded
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
                  <span className="rounded-full bg-obsidian/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-champagne-300">
                    {herName}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Glowing 3D Birthday Cake in Finale — camera zooms closer & user clicks to blow out candles */}
          <AnimatePresence>
            {finaleActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.7 }}
                className="mt-7 flex flex-col items-center"
              >
                <ThreeCakeCanvas
                  compact
                  cameraZoom={!candlesOut}
                  reducedMotion={reducedMotion}
                  litCandles={finaleCandles}
                  onToggleCandle={handleToggleSingleFinaleCandle}
                />

                {!candlesOut ? (
                  <div className="mt-3 flex flex-col items-center gap-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-champagne-200/80">
                      Click the glowing 3D candles or press below to blow them out
                    </p>
                    <motion.button
                      type="button"
                      onClick={handleBlowAllFinaleCandles}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-obsidian shadow-gold"
                    >
                      <Flame className="h-4 w-4" />
                      <span>Blow Out Candles ✨</span>
                    </motion.button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.88, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.65 }}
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

          {/* Uploaded Photo Slideshow */}
          {photos.length > 0 && currentSlide && (
            <div className="mx-auto mt-9 max-w-md">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-champagne-300/45 bg-obsidian/80 shadow-gold">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.75, ease: 'easeInOut' }}
                    className="relative h-full w-full"
                  >
                    <img
                      src={currentSlide.url}
                      alt={currentSlide.caption}
                      loading="lazy"
                      className={`photo-crisp h-full w-full ${
                        currentSlide.isEntrance || currentSlide.slotKey === 'eye'
                          ? 'object-contain p-3'
                          : `object-cover ${currentSlide.objectPos || 'object-top'}`
                      }`}
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/90 via-obsidian/50 to-transparent px-4 pb-4 pt-10">
                      <p className="font-display text-lg italic text-champagne-100 sm:text-xl">
                        &ldquo;{currentSlide.caption}&rdquo;
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSoftClick();
                        setSlideIndex((p) => (p - 1 + photos.length) % photos.length);
                      }}
                      aria-label="Previous slideshow photo"
                      className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/40 bg-obsidian/70 text-champagne-100 hover:border-champagne-300"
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
                      className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/40 bg-obsidian/70 text-champagne-100 hover:border-champagne-300"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSlideshowPlaying((p) => !p)}
                  aria-label={slideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/65 text-champagne-200"
                >
                  {slideshowPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                </button>
                <div className="flex items-center gap-1.5">
                  {photos.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === slideIndex % photos.length
                          ? 'w-5 bg-champagne-300'
                          : 'w-2 bg-champagne-300/35 hover:bg-champagne-300/65'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Owner-Editable Final Birthday Message */}
          <motion.div
            animate={finaleActive && !reducedMotion ? { scale: [1, 1.02, 1] } : {}}
            transition={{ duration: 3, repeat: Infinity }}
            className="mx-auto mt-9 max-w-2xl rounded-3xl border border-champagne-300/30 bg-obsidian/55 px-6 py-6"
          >
            <p className="font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
              &ldquo;{finaleMessage}&rdquo;
            </p>
            <p className="mt-3 text-xs text-champagne-200/75 sm:text-sm">
              May your story always be filled with bright mornings, proud milestones, and unforgettable moments.
            </p>
          </motion.div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            {!finaleActive ? (
              <motion.button
                type="button"
                onClick={handleLaunchFinale}
                whileHover={{ scale: 1.04, boxShadow: '0 0 46px rgba(230,194,122,0.55)' }}
                whileTap={{ scale: 0.96 }}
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
              <span>Home</span>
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
    </section>
  );
}
