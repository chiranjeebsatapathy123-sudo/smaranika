import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Film, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const SCENE_ANIMATIONS = [
  {
    initial: { opacity: 0, scale: 1.12 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.94 },
  },
  {
    initial: { opacity: 0, x: 50, scale: 1.04 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -50 },
  },
  {
    initial: { opacity: 0, rotateY: 18, scale: 0.92 },
    animate: { opacity: 1, rotateY: 0, scale: 1 },
    exit: { opacity: 0, rotateY: -18 },
  },
  {
    initial: { opacity: 0, y: 36, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -36 },
  },
  {
    initial: { opacity: 0, scale: 0.88, filter: 'blur(6px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, filter: 'blur(6px)' },
  },
];

export default function ThroughTheMoments({
  photos = [],
  herName,
  enableConfetti = true,
  reducedMotion = false,
}) {
  const journeyPhotos = useMemo(
    () => photos.filter((p) => p.inSlideshow !== false),
    [photos]
  );

  const [isActive, setIsActive] = useState(false);
  const [stage, setStage] = useState('dark'); // 'dark' | 'playing' | 'finished'
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const startJourney = () => {
    audioEngine.playAmbientShimmer();
    setIsActive(true);
    setStage('dark');
    setSceneIndex(0);
    setIsPaused(false);
  };

  // Fade from initial dark cinema screen into Scene 1
  useEffect(() => {
    if (!isActive || stage !== 'dark') return undefined;
    const t = window.setTimeout(() => {
      setStage(journeyPhotos.length > 0 ? 'playing' : 'finished');
    }, 1100);
    return () => clearTimeout(t);
  }, [isActive, stage, journeyPhotos.length]);

  // Auto-advance scenes while playing
  useEffect(() => {
    if (!isActive || stage !== 'playing' || isPaused) return undefined;
    const t = window.setTimeout(() => {
      if (sceneIndex + 1 >= journeyPhotos.length) {
        setStage('finished');
        audioEngine.playCelebrationFanfare();
        if (enableConfetti && !reducedMotion) {
          confetti({
            particleCount: 90,
            spread: 85,
            origin: { y: 0.6 },
            colors: ['#e6c27a', '#fbf3e0', '#d95384'],
          });
        }
      } else {
        setSceneIndex((i) => i + 1);
      }
    }, 3600);
    return () => clearTimeout(t);
  }, [isActive, stage, isPaused, sceneIndex, journeyPhotos.length, enableConfetti, reducedMotion]);

  const currentPhoto = journeyPhotos[sceneIndex] || null;
  const anim = SCENE_ANIMATIONS[sceneIndex % SCENE_ANIMATIONS.length];

  return (
    <section
      id="through-moments"
      className="relative mx-auto max-w-5xl px-5 py-20 sm:py-28"
    >
      <div className="luxury-glass-gold relative overflow-hidden rounded-[2.2rem] px-6 py-12 text-center sm:px-12 sm:py-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Film className="h-3.5 w-3.5" />
          <span>Cinematic Photo Journey</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Through the Moments
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/80 sm:text-base">
          Sit back and enjoy a quiet, movie-style walkthrough across all {journeyPhotos.length} photographs—with unique transitions and gentle camera zoom.
        </p>

        <motion.button
          type="button"
          onClick={startJourney}
          whileHover={{ scale: 1.04, boxShadow: '0 0 42px rgba(230,194,122,0.55)' }}
          whileTap={{ scale: 0.96 }}
          className="gold-shimmer-btn mt-8 inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-extrabold uppercase tracking-[0.14em] text-obsidian shadow-gold"
        >
          <Play className="h-4 w-4 fill-obsidian" />
          <span>Begin Photo Journey</span>
        </motion.button>
      </div>

      {/* Fullscreen Cinematic Journey Theater */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-5 py-8 text-center"
          >
            <button
              type="button"
              onClick={() => setIsActive(false)}
              aria-label="Exit photo journey"
              className="absolute right-5 top-5 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/80 text-champagne-100 hover:border-champagne-300"
            >
              <X className="h-5 w-5" />
            </button>

            <AnimatePresence mode="wait">
              {stage === 'dark' && (
                <motion.div
                  key="dark-intro"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="flex flex-col items-center"
                >
                  <Sparkles className="h-8 w-8 text-champagne-300" />
                  <p className="gold-gradient-text mt-4 font-display text-3xl italic sm:text-4xl">
                    Through the Moments...
                  </p>
                </motion.div>
              )}

              {stage === 'playing' && currentPhoto && (
                <motion.div
                  key={`scene-${currentPhoto.id}-${sceneIndex}`}
                  initial={reducedMotion ? { opacity: 0 } : anim.initial}
                  animate={reducedMotion ? { opacity: 1 } : anim.animate}
                  exit={reducedMotion ? { opacity: 0 } : anim.exit}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{ perspective: '1000px' }}
                  className="flex w-full max-w-3xl flex-col items-center"
                >
                  <div className="relative h-[58vh] w-full max-w-xl overflow-hidden rounded-3xl border border-champagne-300/40 bg-obsidian shadow-[0_25px_80px_rgba(0,0,0,0.85)]">
                    <motion.img
                      src={currentPhoto.url}
                      alt={currentPhoto.caption || currentPhoto.subtitle}
                      animate={
                        reducedMotion || isPaused
                          ? {}
                          : { scale: [1, 1.07] }
                      }
                      transition={{ duration: 3.5, ease: 'linear' }}
                      className={`photo-crisp h-full w-full ${
                        currentPhoto.isEntrance ||
                        currentPhoto.slotKey === 'eye' ||
                        currentPhoto.aspect === 'wide' ||
                        currentPhoto.aspect === 'landscape'
                          ? 'object-contain bg-obsidian/90 p-2'
                          : `object-cover ${currentPhoto.objectPos || 'object-top'}`
                      }`}
                    />
                  </div>

                  {currentPhoto.caption && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 }}
                      className="mt-5 font-display text-2xl italic text-champagne-100 sm:text-3xl"
                    >
                      &ldquo;{currentPhoto.caption}&rdquo;
                    </motion.p>
                  )}

                  <p className="mt-2 text-xs uppercase tracking-[0.22em] text-champagne-300/75">
                    Scene {sceneIndex + 1} of {journeyPhotos.length}
                  </p>

                  {/* Playback Controls */}
                  <div className="mt-6 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPaused((p) => !p)}
                      className="inline-flex items-center gap-2 rounded-full border border-champagne-300/40 bg-obsidian/80 px-5 py-2 text-xs font-semibold text-champagne-100 hover:border-champagne-300"
                    >
                      {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                      <span>{isPaused ? 'Continue' : 'Pause'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={startJourney}
                      className="inline-flex items-center gap-2 rounded-full border border-champagne-300/25 bg-obsidian/70 px-5 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Replay</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {stage === 'finished' && (
                <motion.div
                  key="journey-finale"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="luxury-glass-gold max-w-lg rounded-[2.2rem] p-8 sm:p-11"
                >
                  <Sparkles className="mx-auto h-8 w-8 text-champagne-300" />
                  <h3 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
                    Happy Birthday, {herName}! 🎉
                  </h3>
                  <p className="mt-4 font-display text-xl italic text-champagne-100">
                    May every moment ahead shine even brighter than the ones remembered today.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={startJourney}
                      className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider text-obsidian"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Replay Journey</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsActive(false)}
                      className="rounded-full border border-champagne-300/35 px-6 py-3 text-xs font-semibold text-champagne-100"
                    >
                      Back to Celebration
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
