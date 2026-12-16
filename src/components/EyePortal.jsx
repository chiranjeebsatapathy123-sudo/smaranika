import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import AnimatedMusicIcon from './AnimatedMusicIcon';
import ThreeOpeningScene from './ThreeOpeningScene';

export default function EyePortal({
  herName = 'Subham Smaranika Angel',
  eyePhotoUrl,
  openingHeadline = 'A SPECIAL DAY FOR A SPECIAL PERSON',
  openingButtonText = 'WELCOME TO YOUR WORLD ✨',
  enable3D = true,
  reducedMotion = false,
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

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setSpotlightPos({ x: nx * 100, y: ny * 100 });
    setTilt({
      rx: (0.5 - ny) * 12,
      ry: (nx - 0.5) * 14,
    });
  };

  const triggerUnlock = (e) => {
    if (isUnlocking) return;
    setIsUnlocking(true);
    const cx = e?.clientX || window.innerWidth / 2;
    const cy = e?.clientY || window.innerHeight / 2;
    onSpawnHearts?.(cx, cy, 18);
    window.setTimeout(() => {
      onEnter();
    }, 1050);
  };

  return (
    <motion.section
      key="eye-portal"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(8px)' }}
      transition={{ duration: 0.85, ease: 'easeInOut' }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-12 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(72, 16, 48, 0.55) 0%, rgba(18, 6, 28, 0.92) 52%, #050208 100%)',
      }}
    >
      {/* 3D Three.js Deep Midnight Camera & Golden Particles Forming Name */}
      <ThreeOpeningScene
        enabled={enable3D && !reducedMotion}
        isUnlocking={isUnlocking}
        formNameText={herName}
        showNameFormation
      />

      {/* Golden Light Rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 left-1/2 z-[1] h-[540px] w-[860px] -translate-x-1/2 blur-2xl"
        style={{
          background:
            'conic-gradient(from 165deg at 50% 10%, transparent 0deg, rgba(230,194,122,0.16) 18deg, transparent 36deg, rgba(248,195,212,0.1) 54deg, transparent 78deg)',
        }}
      />

      {/* Dramatic cinematic light sweep across the opening screen */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '160%', opacity: [0, 0.55, 0] }}
          transition={{ duration: 3.4, delay: 0.4, repeat: Infinity, repeatDelay: 5.5, ease: 'easeInOut' }}
          className="pointer-events-none fixed inset-y-0 left-0 z-[2] w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-champagne-200/20 to-transparent blur-2xl"
        />
      )}

      {/* Animated Eye Spotlight Effect */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle 360px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(230, 194, 122, 0.16), transparent 72%)`,
        }}
      />

      {/* Top minimal sound controls (strictly Birthday Girl Mode — no admin/edit buttons) */}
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

      {/* Golden light burst overlay when unlocking */}
      <AnimatePresence>
        {isUnlocking && (
          <motion.div
            initial={{ scale: 0.15, opacity: 0.95 }}
            animate={{ scale: 14, opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed left-1/2 top-1/2 z-50 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,248,225,1) 0%, rgba(230,194,122,0.85) 35%, rgba(217,83,132,0.35) 68%, transparent 100%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Main 3D Portal Content */}
      <motion.div
        animate={isUnlocking ? { scale: 1.4, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        className="relative z-10 flex max-w-2xl flex-col items-center"
        style={{ perspective: '1100px' }}
      >
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-950/75 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne-200 shadow-gold"
        >
          <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
          <span>Scene 1 · The Beginning</span>
        </motion.div>

        {/* 3D Rotating Golden Title: A SPECIAL CELEBRATION BEGINS */}
        <motion.p
          initial={{ opacity: 0, rotateX: 40, scale: 0.9 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, rotateX: 0, rotateY: [-6, 6, -6], scale: 1 }
          }
          transition={{
            opacity: { duration: 0.8, delay: 0.15 },
            rotateY: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          }}
          style={{
            transformStyle: 'preserve-3d',
            textShadow: '0 3px 0 rgba(184,137,58,0.45), 0 10px 30px rgba(230,194,122,0.4)',
          }}
          className="mb-1.5 bg-gradient-to-b from-champagne-100 via-champagne-300 to-champagne-500 bg-clip-text font-display text-lg font-bold tracking-[0.26em] text-transparent sm:text-2xl"
        >
          A SPECIAL CELEBRATION BEGINS
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2 }}
          className="gold-gradient-text mb-2 font-display text-2xl font-bold uppercase tracking-wide leading-tight sm:text-4xl"
        >
          {openingHeadline}
        </motion.h1>

        {/* Letter-by-letter metallic 3D reveal of exact name */}
        <div
          aria-label={herName}
          className="mb-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
          style={{ perspective: '900px' }}
        >
          {herName.split(' ').map((word, wIdx) => (
            <span key={`word-${wIdx}`} className="inline-flex">
              {word.split('').map((ch, cIdx) => (
                <motion.span
                  key={`ch-${wIdx}-${cIdx}`}
                  initial={{ opacity: 0, y: 12, rotateX: 35 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.35 + (wIdx * 6 + cIdx) * 0.035,
                  }}
                  style={{
                    transformStyle: 'preserve-3d',
                    textShadow: '0 3px 16px rgba(230, 194, 122, 0.5)',
                  }}
                  className="gold-gradient-text font-display text-lg font-bold uppercase tracking-[0.14em] sm:text-2xl"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.3 }}
          className="mb-7 max-w-xl font-display text-lg italic leading-relaxed text-champagne-100/90 sm:text-xl"
        >
          &ldquo;Sometimes, one look is enough to make a moment unforgettable.&rdquo;
        </motion.p>

        {/* Central Clickable 3D Eye Portal Frame */}
        <motion.button
          type="button"
          onClick={triggerUnlock}
          aria-label="Click the 3D eye portal to open the birthday celebration"
          initial={{ opacity: 0, scale: 0.84 }}
          animate={{
            opacity: 1,
            scale: 1,
            rotateX: tilt.rx,
            rotateY: tilt.ry,
          }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="group relative flex items-center justify-center rounded-[50%] p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-300"
        >
          {/* 3D depth rings */}
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.035, 1], opacity: [0.45, 0.8, 0.45] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transform: 'translateZ(-18px)' }}
            className="absolute -inset-4 rounded-[50%] border border-dashed border-champagne-300/45"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1.02, 0.99, 1.02], opacity: [0.3, 0.65, 0.3] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transform: 'translateZ(-8px)' }}
            className="absolute -inset-2 rounded-[50%] border border-champagne-300/35"
          />

          {/* Pulsing golden glow */}
          <div className="absolute inset-0 rounded-[50%] bg-gradient-to-tr from-champagne-500/45 via-rosepetal-500/30 to-champagne-200/50 blur-xl transition duration-500 group-hover:blur-2xl" />

          {/* 3D Frame + Oval Eye Window */}
          <div
            style={{ transform: 'translateZ(20px)' }}
            className="relative h-[195px] w-[260px] overflow-hidden rounded-[50%] border-2 border-champagne-300/85 bg-burgundy-950 shadow-[0_22px_65px_rgba(0,0,0,0.75),0_0_55px_rgba(230,194,122,0.42)] sm:h-[248px] sm:w-[330px] md:h-[280px] md:w-[372px]"
          >
            {eyePhotoUrl ? (
              <img
                src={eyePhotoUrl}
                alt="Entrance portrait"
                className="photo-crisp animate-eye-breathe h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-burgundy-950 text-xs text-champagne-200">
                Click to Enter
              </div>
            )}

            <div
              aria-hidden="true"
              className="animate-sheen pointer-events-none absolute -inset-y-10 left-0 w-24 bg-gradient-to-r from-transparent via-champagne-100/35 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[50%] shadow-[inset_0_0_24px_rgba(8,3,6,0.48)]"
            />
          </div>
        </motion.button>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-7 text-sm font-light tracking-wide text-champagne-200/90 sm:text-base"
        >
          Something special is waiting for you...
        </motion.p>

        <motion.button
          type="button"
          onClick={triggerUnlock}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.7 }}
          whileHover={{ scale: 1.04, boxShadow: '0 0 42px rgba(230, 194, 122, 0.55)' }}
          whileTap={{ scale: 0.97 }}
          className="gold-shimmer-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold tracking-[0.14em] text-obsidian shadow-gold sm:px-10 sm:text-base"
        >
          <span>{openingButtonText}</span>
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
