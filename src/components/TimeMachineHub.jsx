import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  Crown,
  Gift,
  PartyPopper,
  Sparkles,
  Trophy,
} from 'lucide-react';
import ThreeTimeMachinePortal from './ThreeTimeMachinePortal';
import { audioEngine } from '../utils/audioEngine';
import { getNameVariants } from '../utils/nameVariants';

// Lazy-load destination environments for performance & mobile smoothness
const Dest1Wishes = lazy(() => import('./destinations/Dest1Wishes'));
const Dest2Memories = lazy(() => import('./destinations/Dest2Memories'));
const Dest3Inspiration = lazy(() => import('./destinations/Dest3Inspiration'));
const Dest4Surprises = lazy(() => import('./destinations/Dest4Surprises'));
const Dest5Celebration = lazy(() => import('./destinations/Dest5Celebration'));
const TimeMachineFinale = lazy(() => import('./destinations/TimeMachineFinale'));

const DEST_CARDS = [
  {
    id: 'wishes',
    icon: Sparkles,
    badge: 'Destination 1',
    defaultTitle: 'The World of Wishes',
    defaultSub: '50+ floating 3D birthday wish cards with smooth flips.',
    accent: 'from-amber-400/20 to-burgundy-900/70 border-amber-300/45',
  },
  {
    id: 'memories',
    icon: Camera,
    badge: 'Destination 2',
    defaultTitle: 'The World of Memories',
    defaultSub: '3D floating exhibition & slideshow of your photographs.',
    accent: 'from-rosepetal-400/20 to-burgundy-900/70 border-rosepetal-300/45',
  },
  {
    id: 'inspiration',
    icon: BookOpen,
    badge: 'Destination 3',
    defaultTitle: 'The World of Inspiration',
    defaultSub: '50+ positive inspirational quotes across floating 3D cards.',
    accent: 'from-emerald-400/20 to-obsidian/80 border-emerald-300/40',
  },
  {
    id: 'surprises',
    icon: Gift,
    badge: 'Destination 4',
    defaultTitle: 'The World of Surprises',
    defaultSub: 'Magical gift boxes, balloons, stars & random photo reveals.',
    accent: 'from-sky-400/20 to-obsidian/80 border-sky-300/45',
  },
  {
    id: 'celebration',
    icon: PartyPopper,
    badge: 'Destination 5',
    defaultTitle: 'The World of Celebration',
    defaultSub: '3D cake, interactive candles, fireworks & confetti.',
    accent: 'from-pink-400/20 to-royal-900/70 border-pink-300/45',
  },
];

export default function TimeMachineHub({
  herName = 'Subham Smaranika Angel',
  siteConfig = {},
  photos = [],
  surprisePhotos = [],
  secretsList = [],
  discoveredSecrets = [],
  missionProgress = {},
  enableConfetti = true,
  reducedMotion = false,
  onDiscoverSecret,
  onMissionAction,
  onEnsureMusicPlaying,
  onReplayEntireExperience,
}) {
  const [enteredMachine, setEnteredMachine] = useState(false);
  const [activeDest, setActiveDest] = useState(null); // null = destination selection, 'wishes'..'finale'
  const [warpState, setWarpState] = useState({ active: false, title: '' });

  const tmConfig = siteConfig?.timeMachineConfig || {};
  const enableWarp = tmConfig.enableWarpTransitions !== false && !reducedMotion;
  const names = getNameVariants(herName);

  const getDestMeta = (id) => {
    const custom = tmConfig.destinations?.[id] || {};
    const def = DEST_CARDS.find((d) => d.id === id) || {};
    return {
      title: custom.title || `${def.badge} — ${def.defaultTitle}`,
      subtitle: custom.subtitle || def.defaultSub || '',
    };
  };

  const runWarpTransition = (targetTitle, callback) => {
    audioEngine.playPortalUnlock();
    onEnsureMusicPlaying?.();
    if (!enableWarp) {
      callback();
      return;
    }
    setWarpState({ active: true, title: targetTitle });
    window.setTimeout(() => {
      callback();
      setWarpState({ active: false, title: '' });
    }, 1050);
  };

  const handleEnterTimeMachine = () => {
    runWarpTransition('TIME PORTAL ACTIVATED', () => {
      setEnteredMachine(true);
      setActiveDest(null);
      if (enableConfetti && !reducedMotion) {
        confetti({
          particleCount: 70,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#e6c27a', '#38bdf8', '#fbf3e0'],
        });
      }
    });
  };

  const handleSelectDestination = (destId) => {
    const meta =
      destId === 'finale'
        ? { title: 'GRAND BIRTHDAY TIME FINALE' }
        : getDestMeta(destId);
    runWarpTransition(meta.title, () => {
      setActiveDest(destId);
      const el = document.getElementById('time-machine');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // Compute the 5 Discovery Missions
  const starsCount = discoveredSecrets.length;
  const wishesCount = missionProgress.wishesRevealedCount || 0;
  const missions = [
    { id: 'stars', label: `Find 3 hidden stars (${Math.min(starsCount, 3)}/3)`, done: starsCount >= 3 },
    { id: 'gift', label: 'Open a mystery gift', done: Boolean(missionProgress.openedGift) },
    { id: 'wishes', label: `Discover 5 birthday wishes (${Math.min(wishesCount, 5)}/5)`, done: wishesCount >= 5 },
    { id: 'gallery', label: 'Explore the photo gallery', done: Boolean(missionProgress.exploredGallery) },
    { id: 'puzzle', label: 'Complete the birthday puzzle', done: Boolean(missionProgress.puzzleSolved) },
  ];
  const completedMissionsCount = missions.filter((m) => m.done).length;

  return (
    <section
      id="time-machine"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      {/* Time Travel Warp Transition Modal */}
      <AnimatePresence>
        {warpState.active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex flex-col items-center justify-center bg-obsidian/95 px-6 text-center backdrop-blur-xl"
          >
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl">
              <ThreeTimeMachinePortal
                portalTheme={tmConfig.portalTheme}
                warping
                reducedMotion={reducedMotion}
              />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.28em] text-sky-300">
              Traveling Through Time...
            </p>
            <h3 className="gold-gradient-text mt-2 font-display text-2xl font-bold sm:text-4xl">
              {warpState.title}
            </h3>
          </motion.div>
        )}
      </AnimatePresence>

      {!enteredMachine ? (
        /* ENTRANCE: Futuristic 3D Time Machine Portal */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="luxury-glass-gold relative overflow-hidden rounded-[2.4rem] border border-sky-400/40 bg-gradient-to-b from-[#080d1e]/95 via-[#130824]/95 to-obsidian/95 px-5 py-10 text-center shadow-[0_0_60px_rgba(56,189,248,0.18)] sm:px-10 sm:py-14"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/40 bg-obsidian/70 px-4 py-1 text-xs font-bold uppercase tracking-[0.24em] text-sky-300">
            <Clock className="h-3.5 w-3.5" />
            <span>3D Birthday Time Machine</span>
          </span>

          <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold uppercase tracking-wide sm:text-5xl">
            {tmConfig.entranceHeadline || 'READY FOR A LITTLE ADVENTURE?'}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-champagne-100/80 sm:text-base">
            Step inside the rotating chrono-portal built for {names.middle} and travel across five magical birthday destinations.
          </p>

          <div className="mx-auto mt-4 max-w-2xl">
            <ThreeTimeMachinePortal
              portalTheme={tmConfig.portalTheme}
              warping={false}
              reducedMotion={reducedMotion}
            />
          </div>

          {/* Floating 3D Controls & Enter Button */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <motion.button
              type="button"
              onClick={handleEnterTimeMachine}
              whileHover={{ scale: 1.05, boxShadow: '0 0 42px rgba(56, 189, 248, 0.45)' }}
              whileTap={{ scale: 0.96 }}
              className="gold-shimmer-btn inline-flex items-center gap-2.5 rounded-full px-9 py-4 text-sm font-extrabold uppercase tracking-[0.16em] text-obsidian shadow-gold"
            >
              <Sparkles className="h-4 w-4" />
              <span>{tmConfig.entranceButtonText || 'ENTER THE TIME MACHINE'}</span>
            </motion.button>
          </div>
        </motion.div>
      ) : (
        /* ACTIVE TIME MACHINE HUB OR DESTINATION */
        <div className="space-y-7">
          {/* Discovery Missions Panel (Optional & Non-Blocking) */}
          <div className="luxury-glass-gold rounded-[2rem] border border-sky-400/35 bg-obsidian/80 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-champagne-300" />
                <div>
                  <h3 className="font-display text-lg font-bold text-champagne-100 sm:text-xl">
                    Birthday Discovery Missions ({completedMissionsCount} / 5)
                  </h3>
                  <p className="text-[11px] text-champagne-200/70">
                    Optional bonus challenges while traveling across destinations
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeDest && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSoftClick();
                      setActiveDest(null);
                    }}
                    className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-obsidian"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>All Destinations</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSoftClick();
                    setEnteredMachine(false);
                    setActiveDest(null);
                  }}
                  className="rounded-full border border-champagne-300/30 bg-obsidian/65 px-4 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                >
                  Portal Entrance
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {missions.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs transition ${
                    m.done
                      ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                      : 'border-champagne-300/20 bg-obsidian/60 text-champagne-200/75'
                  }`}
                >
                  {m.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-champagne-300/40" />
                  )}
                  <span className="truncate font-medium">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {!activeDest ? (
            /* DESTINATION SELECTION GRID */
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {DEST_CARDS.map((card) => {
                  const Icon = card.icon;
                  const meta = getDestMeta(card.id);
                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      whileHover={{ y: -6, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSelectDestination(card.id)}
                      className={`group flex flex-col justify-between rounded-[2rem] border bg-gradient-to-br p-6 text-left transition ${card.accent} hover:shadow-gold`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-champagne-300/40 bg-obsidian/70 text-champagne-200">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="rounded-full border border-champagne-300/25 bg-obsidian/65 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-champagne-300">
                            {card.badge}
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-2xl font-bold text-champagne-100">
                          {meta.title.replace(/^Destination \d+ — /, '')}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-champagne-100/75">
                          {meta.subtitle}
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-champagne-300">
                        Travel Here →
                      </span>
                    </motion.button>
                  );
                })}

                {/* Card 6: Final Time Machine Celebration */}
                <motion.button
                  type="button"
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleSelectDestination('finale')}
                  className="group flex flex-col justify-between rounded-[2rem] border border-champagne-300/65 bg-gradient-to-br from-champagne-400/25 via-royal-900/70 to-obsidian/90 p-6 text-left shadow-gold transition hover:shadow-gold-lg"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-champagne-200/60 bg-obsidian/70 text-champagne-200">
                        <Crown className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-champagne-300/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-champagne-200">
                        Grand Celebration
                      </span>
                    </div>
                    <h3 className="gold-gradient-text mt-4 font-display text-2xl font-bold">
                      Final Birthday Celebration
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-champagne-100/80">
                      Giant 3D cake, metallic golden name reveal, confetti &amp; fireworks!
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-champagne-200">
                    Launch Finale ✨ →
                  </span>
                </motion.button>
              </div>
            </div>
          ) : (
            /* LAZY-LOADED DESTINATION ENVIRONMENT */
            <Suspense
              fallback={
                <div className="luxury-glass-gold flex h-64 items-center justify-center rounded-[2rem] text-sm font-semibold text-champagne-200">
                  Loading destination environment...
                </div>
              }
            >
              {activeDest === 'wishes' && (
                <Dest1Wishes
                  herName={names.first}
                  wishes={siteConfig?.wishes || []}
                  meta={getDestMeta('wishes')}
                  onWishRevealed={() => onMissionAction?.('wish')}
                />
              )}
              {activeDest === 'memories' && (
                <Dest2Memories
                  herName={herName}
                  photos={photos}
                  meta={getDestMeta('memories')}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  onGalleryExplored={() => onMissionAction?.('gallery')}
                />
              )}
              {activeDest === 'inspiration' && (
                <Dest3Inspiration
                  quotes={siteConfig?.quotes || []}
                  meta={getDestMeta('inspiration')}
                />
              )}
              {activeDest === 'surprises' && (
                <Dest4Surprises
                  herName={names.last}
                  wishes={siteConfig?.wishes || []}
                  photos={surprisePhotos.length > 0 ? surprisePhotos : photos}
                  giftNotes={siteConfig?.giftNotes || []}
                  secretsList={secretsList}
                  discoveredSecrets={discoveredSecrets}
                  meta={getDestMeta('surprises')}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  onDiscoverSecret={onDiscoverSecret}
                  onGiftOpened={() => onMissionAction?.('gift')}
                />
              )}
              {activeDest === 'celebration' && (
                <Dest5Celebration
                  herName={names.middleLast}
                  meta={getDestMeta('celebration')}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  onEnsureMusicPlaying={onEnsureMusicPlaying}
                  onOpenTimeFinale={() => handleSelectDestination('finale')}
                />
              )}
              {activeDest === 'finale' && (
                <TimeMachineFinale
                  herName={herName}
                  finaleMessage={siteConfig?.finaleMessage}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  onReturnHub={() => setActiveDest(null)}
                  onReplayEntireExperience={onReplayEntireExperience}
                />
              )}
            </Suspense>
          )}
        </div>
      )}
    </section>
  );
}
