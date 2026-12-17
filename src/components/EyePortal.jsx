import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import AnimatedMusicIcon from './AnimatedMusicIcon';
import ThreeOpeningScene from './ThreeOpeningScene';

export default function EyePortal({
  eyePhotoUrl,
  openingHeadline = 'A SPECIAL DAY FOR A SPECIAL PERSON',
  openingButtonText = 'Open Your Surprise ✨',
  enable3D = true,
  reducedMotion = false,
  onBeginUnlock,
  onEnter,
  onSpawnHearts,
  isMusicPlaying,
  isMuted,
  onToggleMusic,
  onToggleMute,
}) {
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });
  const unlockTimerRef = useRef(null);
  const unlockingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) {
        clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e) => {
    if (reducedMotion || isUnlocking) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setSpotlightPos({ x: nx * 100, y: ny * 100 });
    setTilt({
      rx: (0.5 - ny) * 9,
      ry: (nx - 0.5) * 11,
    });
  };

  const triggerUnlock = (e) => {
    if (unlockingRef.current || isUnlocking) return;
    unlockingRef.current = true;
    setIsUnlocking(true);

    // Trigger subtle entrance sound on genuine user click if enabled
    onBeginUnlock?.();

    const cx = e?.clientX || window.innerWidth / 2;
    const cy = e?.clientY || window.innerHeight / 2;
    if (!reducedMotion) {
      onSpawnHearts?.(cx, cy, 8);
    }

    unlockTimerRef.current = window.setTimeout(() => {
      onEnter?.();
    }, reducedMotion ? 220 : 950);
  };

  return (
    <motion.section
      id="portal"
      key="eye-portal"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: reducedMotion ? 1 : 1.06 }}
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-12 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, rgba(72, 16, 48, 0.52) 0%, rgba(18, 6, 28, 0.94) 54%, #050208 100%)',
      }}
    >
      {/* Delicate floating particles & subtle 3D depth without visual clutter */}
      <ThreeOpeningScene
        enabled={enable3D && !reducedMotion}
        isUnlocking={isUnlocking}
        showNameFormation={false}
      />

      {/* Subtle golden spotlight halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 left-1/2 z-[1] h-[520px] w-[780px] -translate-x-1/2 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(230,194,122,0.14), rgba(217,83,132,0.06) 45%, transparent 72%)',
        }}
      />

      {/* Cursor-responsive soft golden light */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle 340px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(230, 194, 122, 0.13), transparent 72%)`,
          }}
        />
      )}

      {/* Top minimal sound controls (strictly public controls — no admin UI) */}
      <div className="fixed right-4 top-4 z-30 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={isMusicPlaying ? 'Pause background music' : 'Play background music'}
          className="luxury-glass flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-champagne-200 transition hover:border-champagne-300/60 hover:text-champagne-100"
        >
          <AnimatedMusicIcon isPlaying={isMusicPlaying} isMuted={isMuted} />
          <span className="hidden sm:inline">{isMusicPlaying ? 'Sound On' : 'Play Music'}</span>
        </button>
        {isMusicPlaying && (
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="luxury-glass flex h-8 w-8 items-center justify-center rounded-full text-champagne-200 transition hover:border-champagne-300/60"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-rosepetal-300" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-champagne-300" />
            )}
          </button>
        )}
      </div>

      {/* Soft golden light expansion on unlock (smooth, non-aggressive) */}
      <AnimatePresence>
        {isUnlocking && !reducedMotion && (
          <motion.div
            initial={{ scale: 0.35, opacity: 0.65 }}
            animate={{ scale: 9, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed left-1/2 top-1/2 z-40 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(251,243,224,0.75) 0%, rgba(230,194,122,0.45) 42%, rgba(230,194,122,0.08) 72%, transparent 100%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Slow cinematic zoom container */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { scale: 0.97, opacity: 0 }}
        animate={
          isUnlocking
            ? { scale: reducedMotion ? 1 : 1.14, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: isUnlocking ? 0.85 : 1.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-2xl flex-col items-center"
        style={{ perspective: '1100px' }}
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-950/75 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-200 shadow-gold"
        >
          <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
          <span>One Click, One Wish</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18 }}
          className="gold-gradient-text mb-3 max-w-2xl font-display text-2xl font-bold uppercase leading-[1.18] tracking-[0.06em] sm:text-3xl md:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {openingHeadline === 'A SPECIAL DAY FOR A SPECIAL PERSON' ? (
            <>
              <span className="block text-sm font-semibold tracking-[0.34em] text-champagne-200/90 sm:text-base">
                A SPECIAL DAY
              </span>
              <span className="gold-gradient-text mt-1 block">FOR A SPECIAL PERSON</span>
            </>
          ) : (
            openingHeadline
          )}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28 }}
          className="mb-8 max-w-lg font-display text-base italic leading-relaxed text-champagne-100/85 sm:text-lg"
        >
          &ldquo;Sometimes, one look is enough to make a moment unforgettable.&rdquo;
        </motion.p>

        {/* Central Clickable Celestial Astrolabe Eye Medallion */}
        <motion.button
          type="button"
          disabled={isUnlocking}
          onClick={triggerUnlock}
          aria-label="Click the eye entrance to open your birthday surprise"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{
            opacity: 1,
            scale: isUnlocking ? 1.12 : 1,
            rotateX: reducedMotion ? 0 : tilt.rx,
            rotateY: reducedMotion ? 0 : tilt.ry,
          }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          whileHover={reducedMotion || isUnlocking ? {} : { scale: 1.03 }}
          whileTap={reducedMotion || isUnlocking ? {} : { scale: 0.98 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="group relative flex cursor-pointer items-center justify-center rounded-[50%] p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-300 disabled:cursor-wait sm:p-6"
        >
          {/* Rotating Celestial Astrolabe Orbital Frame Along the Eye Contour */}
          {!reducedMotion && (
            <svg
              aria-hidden="true"
              viewBox="0 0 420 310"
              className="pointer-events-none absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)]"
            >
              <motion.ellipse
                cx="210"
                cy="155"
                rx="202"
                ry="145"
                fill="none"
                stroke="rgba(230,194,122,0.42)"
                strokeWidth="1.15"
                strokeDasharray="4 10"
                animate={{ strokeDashoffset: [0, -140] }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              />
              <motion.ellipse
                cx="210"
                cy="155"
                rx="192"
                ry="136"
                fill="none"
                stroke="rgba(244,163,189,0.34)"
                strokeWidth="1.2"
                strokeDasharray="54 28 8 28"
                animate={{ strokeDashoffset: [0, 236] }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
              />
            </svg>
          )}

          {/* Subtle Celestial Crosshair & Star Facet Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[50%] border border-champagne-300/35 transition duration-500 group-hover:border-champagne-200/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border border-champagne-200 bg-obsidian shadow-[0_0_12px_rgba(230,194,122,0.75)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border border-champagne-200 bg-obsidian shadow-[0_0_12px_rgba(230,194,122,0.75)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-champagne-300/80 shadow-[0_0_10px_rgba(230,194,122,0.7)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-1/2 h-2.5 w-2.5 translate-x-1/2 -translate-y-1/2 rotate-45 bg-champagne-300/80 shadow-[0_0_10px_rgba(230,194,122,0.7)]"
          />

          {/* Soft golden iris illumination backdrop */}
          <div className="pointer-events-none absolute inset-2 rounded-[50%] bg-gradient-to-tr from-champagne-400/25 via-rosepetal-400/15 to-champagne-200/25 blur-2xl transition duration-500 group-hover:opacity-95" />

          {/* Double Champagne-Gold Bevel & Untouched Original Eye Photograph */}
          <div className="relative rounded-[50%] border border-champagne-200/60 bg-gradient-to-b from-champagne-300/20 via-burgundy-950/90 to-obsidian p-1.5 shadow-[0_26px_70px_rgba(0,0,0,0.82),0_0_46px_rgba(230,194,122,0.28)]">
            <div className="relative h-[196px] w-[268px] max-w-[78vw] overflow-hidden rounded-[50%] border-2 border-champagne-300/85 bg-burgundy-950 sm:h-[246px] sm:w-[342px] md:h-[270px] md:w-[376px]">
              {eyePhotoUrl ? (
                <img
                  src={eyePhotoUrl}
                  alt="Clickable birthday portal eye"
                  className={`photo-crisp h-full w-full object-cover object-center ${
                    reducedMotion ? '' : 'animate-eye-breathe'
                  }`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-burgundy-950 text-xs text-champagne-200">
                  Tap to Enter
                </div>
              )}

              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="animate-sheen pointer-events-none absolute -inset-y-10 left-0 w-24 bg-gradient-to-r from-transparent via-champagne-100/25 to-transparent"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[50%] shadow-[inset_0_0_26px_rgba(8,3,6,0.48)]"
              />
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[50%] opacity-55 transition-opacity duration-300 group-hover:opacity-85"
                  style={{
                    background: `radial-gradient(circle 140px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(251,243,224,0.16), transparent 68%)`,
                  }}
                />
              )}
            </div>
          </div>
        </motion.button>

        {/* Simple, clear curiosity instruction */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.45 }}
          className="mt-6 text-sm font-normal tracking-wide text-champagne-100/90 sm:text-base"
        >
          A little surprise is waiting for you — tap the eye or button below.
        </motion.p>

        <motion.button
          type="button"
          disabled={isUnlocking}
          onClick={triggerUnlock}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.58 }}
          whileHover={reducedMotion || isUnlocking ? {} : { scale: 1.03, boxShadow: '0 0 38px rgba(230, 194, 122, 0.5)' }}
          whileTap={reducedMotion || isUnlocking ? {} : { scale: 0.98 }}
          className="gold-shimmer-btn group mt-5 inline-flex items-center gap-2.5 rounded-full border border-champagne-100/45 px-8 py-3.5 text-sm font-extrabold tracking-[0.12em] text-obsidian shadow-gold disabled:opacity-60 sm:px-9"
        >
          <span>{isUnlocking ? 'Opening Celebration...' : openingButtonText}</span>
          {!isUnlocking && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />}
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
