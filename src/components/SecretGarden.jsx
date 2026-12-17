import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  CheckCircle2,
  Flower2,
  Gift,
  LampFloor,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

function ButterflyAccent({ className = '', delay = 0, reducedMotion = false }) {
  return (
    <motion.svg
      viewBox="0 0 48 40"
      aria-hidden="true"
      className={`pointer-events-none h-7 w-8 text-champagne-300/75 ${className}`}
      animate={
        reducedMotion
          ? {}
          : {
              y: [0, -10, 0, -6, 0],
              x: [0, 6, -4, 4, 0],
              scaleX: [1, 0.72, 1, 0.78, 1],
            }
      }
      transition={{ duration: 4.8, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M24 20 C18 6, 4 6, 6 19 C7 26, 16 27, 23 21 C15 26, 11 35, 19 37 C23 38, 24 28, 24 22 Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M24 20 C30 6, 44 6, 42 19 C41 26, 32 27, 25 21 C33 26, 37 35, 29 37 C25 38, 24 28, 24 22 Z"
        fill="currentColor"
        opacity="0.7"
      />
    </motion.svg>
  );
}

function getObjectIcon(id) {
  switch (id) {
    case 'lantern':
      return LampFloor;
    case 'star':
      return Star;
    case 'flower':
      return Flower2;
    case 'orb':
      return Sparkles;
    case 'gift':
    default:
      return Gift;
  }
}

export default function SecretGarden({
  herName = 'Subham Smaranika Angel',
  photos = [],
  secretGardenConfig = null,
  reducedMotion = false,
  onExitGarden,
}) {
  const gardenCopy = secretGardenConfig?.copy || {};
  const gardenObjects = Array.isArray(secretGardenConfig?.objects)
    ? secretGardenConfig.objects
    : [];
  const [enteredGarden, setEnteredGarden] = useState(false);
  const [discoveredIds, setDiscoveredIds] = useState([]);
  const [activeObjectId, setActiveObjectId] = useState(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [orbPhotoIdx, setOrbPhotoIdx] = useState(0);

  // Pick a signature supplied portrait cleanly (prefer vibrant portraits, zero repetition)
  const featuredOrbPhoto = useMemo(() => {
    const cleanPool = photos.filter((p) => !p.isEntrance);
    const pool = cleanPool.length > 0 ? cleanPool : photos;
    if (pool.length === 0) return null;
    return pool[orbPhotoIdx % pool.length];
  }, [photos, orbPhotoIdx]);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const fireflies = useMemo(() => {
    const count = reducedMotion ? 0 : isMobile ? 10 : 18;
    return Array.from({ length: count }, (_, i) => ({
      id: `ff-${i}`,
      left: `${8 + ((i * 19) % 84)}%`,
      top: `${10 + ((i * 23) % 78)}%`,
      dur: 3.4 + (i % 4) * 0.8,
      delay: (i % 5) * 0.4,
    }));
  }, [isMobile, reducedMotion]);

  const allDiscovered = gardenObjects.length > 0 && discoveredIds.length === gardenObjects.length;
  const activeObj = gardenObjects.find((item) => item.id === activeObjectId) || null;

  const handleEnterGarden = () => {
    audioEngine.playAmbientShimmer();
    setEnteredGarden(true);
  };

  const handleDiscoverObject = (item) => {
    if (item.id === 'gift') audioEngine.playGiftUnwrap();
    else if (item.id === 'star') audioEngine.playSecretReveal();
    else audioEngine.playWishSparkle();

    setActiveObjectId(item.id);
    setDiscoveredIds((prev) => {
      if (prev.includes(item.id)) return prev;
      const next = [...prev, item.id];
      if (next.length === gardenObjects.length) {
        audioEngine.playCelebrationFanfare();
        if (!reducedMotion) {
          confetti({
            particleCount: isMobile ? 45 : 75,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#e6c27a', '#fbf3e0', '#f4a3bd', '#6b1434'],
          });
        }
      }
      return next;
    });
  };

  const handleResetGarden = () => {
    audioEngine.playSoftClick();
    setDiscoveredIds([]);
    setActiveObjectId(null);
    setOrbPhotoIdx((i) => i + 1);
  };

  const handleExit = () => {
    audioEngine.playSoftClick();
    onExitGarden?.();
  };

  return (
    <div
      id="secret-garden"
      onMouseMove={(e) => {
        if (reducedMotion || isMobile) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setParallax({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 14,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 10,
        });
      }}
      className="relative overflow-hidden rounded-[2rem] border border-champagne-300/40 bg-gradient-to-b from-[#230715] via-[#130512] to-[#080209] p-6 text-champagne-100 shadow-[0_25px_75px_rgba(0,0,0,0.75)] sm:p-10"
    >
      {/* Subtle Night Sky Glow + Parallax Lantern Ambient Light */}
      <div
        aria-hidden="true"
        style={{
          transform: reducedMotion
            ? 'translate3d(0,0,0)'
            : `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.5}px, 0)`,
          background:
            'radial-gradient(ellipse 75% 55% at 50% 25%, rgba(230,194,122,0.16), rgba(107,20,52,0.22) 55%, transparent 80%)',
        }}
        className="pointer-events-none absolute inset-0 transition-transform duration-300"
      />

      {/* Lightweight Firefly Particles */}
      {fireflies.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {fireflies.map((ff) => (
            <motion.span
              key={ff.id}
              animate={{ opacity: [0.15, 0.8, 0.15], y: [-6, 6, -6] }}
              transition={{ duration: ff.dur, delay: ff.delay, repeat: Infinity, ease: 'easeInOut' }}
              style={{ left: ff.left, top: ff.top }}
              className="absolute h-1.5 w-1.5 rounded-full bg-champagne-300 shadow-[0_0_8px_rgba(230,194,122,0.85)]"
            />
          ))}
        </div>
      )}

      {/* Subtle Fluttering Butterflies */}
      <ButterflyAccent
        className="absolute left-6 top-8 opacity-75"
        delay={0}
        reducedMotion={reducedMotion}
      />
      <ButterflyAccent
        className="absolute right-8 top-14 hidden opacity-70 sm:block"
        delay={1.4}
        reducedMotion={reducedMotion}
      />

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {!enteredGarden ? (
            /* SECTION 1: GARDEN ENTRANCE */
            <motion.div
              key="garden-entrance"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.28 }}
              className="mx-auto flex max-w-2xl flex-col items-center py-8 text-center sm:py-12"
            >
              {/* Hanging Golden Lantern + Botanical Crown SVG */}
              <motion.div
                animate={reducedMotion ? {} : { y: [-4, 4, -4] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-champagne-300/55 bg-gradient-to-br from-burgundy-800/90 to-obsidian/90 shadow-[0_0_40px_rgba(230,194,122,0.3)]"
              >
                <LampFloor className="h-10 w-10 text-champagne-300" />
              </motion.div>

              <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
                <Flower2 className="h-3.5 w-3.5" />
                <span>Optional Sanctuary for {herName}</span>
              </span>

              <h3 className="gold-gradient-text mt-4 font-display text-3xl font-bold tracking-wide sm:text-5xl">
                {gardenCopy.title || 'THE SECRET GARDEN'}
              </h3>

              <p className="mt-4 max-w-lg font-display text-xl italic leading-relaxed text-champagne-100/90 sm:text-2xl">
                &ldquo;{gardenCopy.entrancePrompt || ''}&rdquo;
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  onClick={handleEnterGarden}
                  whileHover={reducedMotion ? {} : { scale: 1.04, boxShadow: '0 0 36px rgba(230,194,122,0.45)' }}
                  whileTap={reducedMotion ? {} : { scale: 0.96 }}
                  className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold uppercase tracking-[0.14em] text-obsidian shadow-gold"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{gardenCopy.enterButton || 'Enter Garden'}</span>
                </motion.button>

                {onExitGarden && (
                  <button
                    type="button"
                    onClick={handleExit}
                    className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-obsidian/65 px-5 py-3.5 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{gardenCopy.backButton || 'Return to Birthday Journey'}</span>
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            /* SECTION 2: FIVE DISCOVERABLE SURPRISES */
            <motion.div
              key="garden-sanctuary"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-champagne-300/20 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{gardenCopy.title || 'THE SECRET GARDEN'}</span>
                  </span>
                  <p className="mt-1 text-sm text-champagne-100/80">
                    Tap each magical garden keepsake below to uncover all five surprises.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="rounded-full border border-champagne-300/35 bg-obsidian/70 px-3.5 py-1.5 text-xs font-semibold text-champagne-200">
                    Discovered: <strong>{discoveredIds.length} / 5</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetGarden}
                    aria-label="Reset garden surprises"
                    className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/25 bg-obsidian/65 px-3.5 py-1.5 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* 5 Interactive Object Tiles */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {gardenObjects.map((item, idx) => {
                  const Icon = getObjectIcon(item.id);
                  const isFound = discoveredIds.includes(item.id);
                  const isActive = activeObjectId === item.id;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => handleDiscoverObject(item)}
                      animate={
                        reducedMotion
                          ? {}
                          : { y: [0, idx % 2 === 0 ? -4 : 4, 0] }
                      }
                      transition={{
                        duration: 3.6 + idx * 0.3,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      whileHover={reducedMotion ? {} : { scale: 1.05 }}
                      whileTap={reducedMotion ? {} : { scale: 0.96 }}
                      aria-label={`Inspect ${item.kind}: ${item.tag}`}
                      className={`group relative flex flex-col items-center rounded-2xl border p-4 text-center transition ${
                        isActive
                          ? 'border-champagne-300 bg-burgundy-800/80 shadow-gold'
                          : isFound
                            ? 'border-emerald-400/50 bg-obsidian/70'
                            : 'border-champagne-300/25 bg-obsidian/60 hover:border-champagne-300/65'
                      }`}
                    >
                      {isFound && (
                        <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 text-emerald-300" />
                      )}

                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne-300/40 bg-gradient-to-br from-burgundy-900 to-obsidian text-champagne-300 shadow-inner transition-transform duration-300 group-hover:scale-110">
                        <Icon className="h-6 w-6" />
                      </div>

                      <span className="mt-3 font-display text-lg font-bold text-champagne-100">
                        {item.kind}
                      </span>
                      <span className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-champagne-300/80">
                        {item.tag}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Active Object Reveal Card */}
              <AnimatePresence mode="wait">
                {activeObj && (
                  <motion.div
                    key={activeObj.id}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="luxury-glass-gold mx-auto max-w-2xl rounded-[2rem] border border-champagne-300/45 bg-obsidian/80 p-6 text-center shadow-gold sm:p-8"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-burgundy-900/75 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                      <Sparkles className="h-3 w-3" />
                      <span>
                        {activeObj.kind} · {activeObj.tag}
                      </span>
                    </span>

                    <h4 className="gold-gradient-text mt-3 font-display text-2xl font-bold sm:text-3xl">
                      {activeObj.id === 'orb' && featuredOrbPhoto?.title
                        ? featuredOrbPhoto.title
                        : activeObj.heading}
                    </h4>

                    {activeObj.id === 'orb' && featuredOrbPhoto ? (
                      <div className="mt-5 flex flex-col items-center">
                        <div
                          className={`relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-champagne-300/45 bg-obsidian/95 shadow-gold ${
                            featuredOrbPhoto.aspect === 'wide'
                              ? 'aspect-[16/10]'
                              : featuredOrbPhoto.aspect === 'landscape'
                                ? 'aspect-[4/3]'
                                : 'aspect-[4/5] max-h-[52vh]'
                          }`}
                        >
                          <img
                            src={featuredOrbPhoto.url}
                            alt={featuredOrbPhoto.title || featuredOrbPhoto.caption}
                            className={`photo-crisp h-full w-full ${
                              featuredOrbPhoto.aspect === 'wide' ||
                              featuredOrbPhoto.aspect === 'landscape'
                                ? 'object-contain p-1.5'
                                : `object-cover ${featuredOrbPhoto.objectPos || 'object-top'}`
                            }`}
                          />
                        </div>
                        <p className="mt-4 font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
                          &ldquo;{featuredOrbPhoto.caption}&rdquo;
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
                        &ldquo;{activeObj.message}&rdquo;
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Section 4: Completion Reward Banner */}
              <AnimatePresence>
                {allDiscovered && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto max-w-2xl rounded-3xl border border-champagne-300/60 bg-gradient-to-br from-burgundy-800/85 via-royal-950/85 to-obsidian/95 p-6 text-center shadow-gold-lg sm:p-8"
                  >
                    <Sparkles className="mx-auto h-7 w-7 text-champagne-300" />
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-champagne-300">
                      Secret Garden Complete (5 / 5)
                    </p>
                    <p className="gold-gradient-text mt-2 font-display text-2xl font-bold leading-snug sm:text-3xl">
                      {gardenCopy.completionMessage || ''}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {onExitGarden && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={handleExit}
                    className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/70 px-6 py-2.5 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{gardenCopy.backButton || 'Return to Birthday Journey'}</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
