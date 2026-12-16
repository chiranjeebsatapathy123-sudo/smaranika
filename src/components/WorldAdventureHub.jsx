import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Crown,
  Home,
  Lock,
  PartyPopper,
  Sparkles,
  Star,
} from 'lucide-react';
import ThreeWorldMapCanvas from './ThreeWorldMapCanvas';
import StarIslandView from './islands/StarIslandView';
import MemoryIslandView from './islands/MemoryIslandView';
import QuoteIslandView from './islands/QuoteIslandView';
import CelebrationIslandView from './islands/CelebrationIslandView';
import FinalSurpriseIslandView from './islands/FinalSurpriseIslandView';
import { HiddenSecretTrigger } from './HiddenSecret';
import { audioEngine } from '../utils/audioEngine';
import { getNameVariants } from '../utils/nameVariants';

const COMPLETED_ISLANDS_KEY = 'ocow_completed_islands_v1';
const CORE_ISLANDS = ['star', 'memory', 'quote', 'celebration'];

const ISLAND_CARD_DEFS = [
  {
    id: 'star',
    icon: Star,
    accent: 'from-amber-400/25 to-burgundy-900/60 border-amber-300/45',
    defaultName: 'The Star Island',
    defaultTagline: 'Glowing stars, hidden birthday wishes & the wish generator.',
  },
  {
    id: 'memory',
    icon: Camera,
    accent: 'from-rosepetal-400/25 to-burgundy-900/60 border-rosepetal-300/45',
    defaultName: 'The Memory Island',
    defaultTagline: 'An immersive circular 3D gallery of treasured photographs.',
  },
  {
    id: 'quote',
    icon: BookOpen,
    accent: 'from-emerald-400/20 to-obsidian/70 border-emerald-300/40',
    defaultName: 'The Quote Island',
    defaultTagline: '50+ uplifting quotes for happiness, confidence, and dreams.',
  },
  {
    id: 'celebration',
    icon: PartyPopper,
    accent: 'from-pink-400/25 to-royal-900/60 border-pink-300/45',
    defaultName: 'The Celebration Island',
    defaultTagline: '3D cake, giant gift box, floating balloons, confetti & fireworks.',
  },
  {
    id: 'final',
    icon: Crown,
    accent: 'from-champagne-300/30 to-royal-900/75 border-champagne-300/60',
    defaultName: 'The Final Surprise Island',
    defaultTagline: 'Travel through a golden galaxy to unlock the grand finale.',
  },
];

function loadCompletedIslands() {
  try {
    const raw = localStorage.getItem(COMPLETED_ISLANDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read issues
  }
  return [];
}

export default function WorldAdventureHub({
  herName = 'Subham Smaranika Angel',
  siteConfig = {},
  photos = [],
  secretsList = [],
  discoveredSecrets = [],
  enableConfetti = true,
  reducedMotion = false,
  onDiscoverSecret,
  onEnsureMusicPlaying,
  onSpawnHearts,
  onReplayEntireExperience,
}) {
  const [activeIsland, setActiveIsland] = useState(null);
  const [hoveredIsland, setHoveredIsland] = useState(null);
  const [completedIslands, setCompletedIslands] = useState(loadCompletedIslands);
  const [lockNotice, setLockNotice] = useState('');

  const islandDesign = siteConfig?.islandDesign || {};
  const requireAll = islandDesign.requireAllIslandsForFinale !== false;
  const names = getNameVariants(herName);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_ISLANDS_KEY, JSON.stringify(completedIslands));
    } catch {
      // Ignore storage write issues
    }
  }, [completedIslands]);

  const coreCompletedCount = CORE_ISLANDS.filter((id) => completedIslands.includes(id)).length;
  const finalUnlocked = !requireAll || coreCompletedCount >= CORE_ISLANDS.length;

  const getIslandMeta = (id) => {
    const custom = islandDesign.islands?.[id] || {};
    const def = ISLAND_CARD_DEFS.find((d) => d.id === id) || {};
    return {
      name: custom.name || def.defaultName || id,
      tagline: custom.tagline || def.defaultTagline || '',
    };
  };

  const handleMarkComplete = (id) => {
    setCompletedIslands((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      const nextCoreCount = CORE_ISLANDS.filter((c) => next.includes(c)).length;
      if (nextCoreCount === CORE_ISLANDS.length) {
        audioEngine.playCelebrationFanfare();
        if (enableConfetti && !reducedMotion) {
          confetti({
            particleCount: 90,
            spread: 85,
            origin: { y: 0.55 },
            colors: ['#e6c27a', '#fbf3e0', '#f472b6'],
          });
        }
      }
      return next;
    });
  };

  const handleOpenIsland = (id) => {
    if (id === 'final' && !finalUnlocked) {
      audioEngine.playSoftClick();
      const remaining = CORE_ISLANDS.filter((c) => !completedIslands.includes(c)).map(
        (c) => getIslandMeta(c).name
      );
      setLockNotice(
        `Explore all 4 islands first to unlock Final Surprise Island! Remaining: ${remaining.join(', ')}.`
      );
      window.setTimeout(() => setLockNotice(''), 5000);
      return;
    }

    audioEngine.playWishSparkle();
    onEnsureMusicPlaying?.();
    setLockNotice('');
    setActiveIsland(id);
    if (CORE_ISLANDS.includes(id)) {
      handleMarkComplete(id);
    }
    const hubEl = document.getElementById('world-map');
    if (hubEl) {
      hubEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Distribute secrets cleanly across islands & World Map sky
  const secretsByZone = useMemo(() => {
    const findLocs = (locs) => secretsList.filter((s) => locs.includes(s.location));
    return {
      map: findLocs(['world-map-north', 'world-map-south']),
      star: findLocs(['hero', 'wishes', 'star-island-spire']),
      memory: findLocs(['gallery', 'memory-island-arch']),
      quote: findLocs(['quotes', 'timeline']),
      celebration: findLocs(['celebration-island-sky']),
    };
  }, [secretsList]);

  const totalStarsCount = Math.max(secretsList.length, 10);

  return (
    <section
      id="world-map"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <AnimatePresence mode="wait">
        {activeIsland === null ? (
          <motion.div
            key="world-map-overview"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45 }}
            className="space-y-8"
          >
            {/* Header & Adventure HUD */}
            <div className="text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
                <Compass className="h-3.5 w-3.5" />
                <span>Interactive 3D World Map</span>
              </span>
              <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
                {islandDesign.mapTitle || "Angel's Floating Island Universe"}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-champagne-100/80 sm:text-base">
                Explore five magical floating islands crafted for {names.firstMiddle}. Discover hidden stars, explore treasured moments, and unlock the Final Surprise Island!
              </p>

              {/* Progress Pills */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-200">
                  <Star className="h-4 w-4 fill-champagne-300 text-champagne-300" />
                  <span>
                    Stars Collected: {discoveredSecrets.length} / {totalStarsCount}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-200">
                  <Compass className="h-4 w-4 text-champagne-300" />
                  <span>Islands Explored: {coreCompletedCount} / 4</span>
                </div>
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                    finalUnlocked
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-champagne-300/25 bg-obsidian/65 text-champagne-200/70'
                  }`}
                >
                  {finalUnlocked ? <Crown className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  <span>
                    {finalUnlocked
                      ? 'Final Surprise Island Unlocked!'
                      : 'Explore 4 Islands to Unlock Finale'}
                  </span>
                </div>
              </div>
            </div>

            {/* 3D Floating Island Universe Canvas + Map Sky Stars */}
            <div className="luxury-glass-gold relative overflow-hidden rounded-[2.2rem] border border-champagne-300/40 bg-[#07040d]/90 shadow-gold-lg">
              {/* Map Sky Stars */}
              {secretsByZone.map.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-champagne-300/15 bg-obsidian/60 px-5 py-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-200/80">
                    Sky Map Stars · Click to Collect
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {secretsByZone.map.map((sec) => (
                      <HiddenSecretTrigger
                        key={sec.id}
                        secret={sec}
                        isFound={discoveredSecrets.includes(sec.id)}
                        onDiscover={onDiscoverSecret}
                      />
                    ))}
                  </div>
                </div>
              )}

              {!reducedMotion ? (
                <ThreeWorldMapCanvas
                  hoveredIsland={hoveredIsland}
                  completedIslands={completedIslands}
                  finalUnlocked={finalUnlocked}
                  islandDesign={islandDesign}
                  reducedMotion={reducedMotion}
                  onSelectIsland={handleOpenIsland}
                  onHoverIsland={setHoveredIsland}
                />
              ) : (
                <div className="flex h-44 items-center justify-center px-6 text-center text-sm text-champagne-200/80">
                  Reduced motion mode active — choose any island below to begin exploring.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-champagne-300/15 bg-obsidian/70 px-5 py-3 text-xs text-champagne-200/80">
                <span>
                  {hoveredIsland
                    ? `Selected: ${getIslandMeta(hoveredIsland).name} — Click to enter`
                    : 'Click any floating 3D island above or pick an island card below to explore'}
                </span>
                <span className="text-[11px] uppercase tracking-widest text-champagne-300">
                  Interactive 3D Map
                </span>
              </div>
            </div>

            {lockNotice && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-amber-300/50 bg-amber-950/75 px-5 py-3 text-center text-xs font-semibold text-amber-100"
              >
                {lockNotice}
              </motion.div>
            )}

            {/* Mobile-Friendly & Accessible Island Selector Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {ISLAND_CARD_DEFS.map((card) => {
                const Icon = card.icon;
                const meta = getIslandMeta(card.id);
                const isDone = completedIslands.includes(card.id);
                const isLocked = card.id === 'final' && !finalUnlocked;

                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    onMouseEnter={() => setHoveredIsland(card.id)}
                    onMouseLeave={() => setHoveredIsland(null)}
                    whileHover={{ y: -5, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleOpenIsland(card.id)}
                    className={`group relative flex flex-col justify-between rounded-3xl border bg-gradient-to-br p-5 text-left transition ${
                      card.accent
                    } ${isLocked ? 'opacity-80' : 'hover:shadow-gold'}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-champagne-300/35 bg-obsidian/70 text-champagne-200">
                          {isLocked ? <Lock className="h-4 w-4 text-amber-300" /> : <Icon className="h-4 w-4" />}
                        </span>
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-400/40">
                            <CheckCircle2 className="h-3 w-3" /> Done
                          </span>
                        ) : isLocked ? (
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                            Locked
                          </span>
                        ) : (
                          <span className="rounded-full bg-champagne-300/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200">
                            Open
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-lg font-bold text-champagne-100">
                        {meta.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-champagne-100/75">
                        {meta.tagline}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-champagne-300">
                      <span>{isLocked ? 'Complete 4 Islands First' : 'Enter Island →'}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`island-view-${activeIsland}`}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            {/* Simple Persistent Navigation Bar inside Active Island */}
            <div className="luxury-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-champagne-300/35 px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSoftClick();
                    setActiveIsland(null);
                  }}
                  className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>World Map Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSoftClick();
                    setActiveIsland(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-champagne-300/30 bg-obsidian/65 px-3.5 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Return</span>
                </button>
              </div>

              {/* Island Switcher Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {ISLAND_CARD_DEFS.map((item) => {
                  const locked = item.id === 'final' && !finalUnlocked;
                  const active = activeIsland === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenIsland(item.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                          : locked
                          ? 'bg-obsidian/40 text-champagne-200/45'
                          : 'bg-obsidian/60 text-champagne-200/80 hover:text-champagne-100'
                      }`}
                    >
                      {locked && <Lock className="h-2.5 w-2.5" />}
                      <span>{getIslandMeta(item.id).name.replace(/^The /, '')}</span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/70 px-3 py-1.5 text-xs font-semibold text-champagne-200">
                <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
                <span>
                  {discoveredSecrets.length} / {totalStarsCount} Stars
                </span>
              </div>
            </div>

            {activeIsland === 'star' && (
              <StarIslandView
                herName={names.first}
                wishes={siteConfig?.wishes || []}
                finaleWish={siteConfig?.finaleWish || ''}
                islandMeta={getIslandMeta('star')}
                islandSecrets={secretsByZone.star}
                discoveredSecrets={discoveredSecrets}
                totalStarsCount={totalStarsCount}
                isCompleted={completedIslands.includes('star')}
                onDiscoverSecret={onDiscoverSecret}
                onMarkComplete={() => handleMarkComplete('star')}
                onSpawnHearts={onSpawnHearts}
              />
            )}

            {activeIsland === 'memory' && (
              <MemoryIslandView
                photos={photos}
                islandMeta={getIslandMeta('memory')}
                islandSecrets={secretsByZone.memory}
                discoveredSecrets={discoveredSecrets}
                isCompleted={completedIslands.includes('memory')}
                reducedMotion={reducedMotion}
                onDiscoverSecret={onDiscoverSecret}
                onMarkComplete={() => handleMarkComplete('memory')}
              />
            )}

            {activeIsland === 'quote' && (
              <QuoteIslandView
                quotes={siteConfig?.quotes || []}
                islandMeta={getIslandMeta('quote')}
                islandSecrets={secretsByZone.quote}
                discoveredSecrets={discoveredSecrets}
                isCompleted={completedIslands.includes('quote')}
                onDiscoverSecret={onDiscoverSecret}
                onMarkComplete={() => handleMarkComplete('quote')}
              />
            )}

            {activeIsland === 'celebration' && (
              <CelebrationIslandView
                herName={names.middleLast}
                wishes={siteConfig?.wishes || []}
                giftNotes={siteConfig?.giftNotes || []}
                islandMeta={getIslandMeta('celebration')}
                islandSecrets={secretsByZone.celebration}
                discoveredSecrets={discoveredSecrets}
                isCompleted={completedIslands.includes('celebration')}
                enableConfetti={enableConfetti}
                reducedMotion={reducedMotion}
                onDiscoverSecret={onDiscoverSecret}
                onMarkComplete={() => handleMarkComplete('celebration')}
                onEnsureMusicPlaying={onEnsureMusicPlaying}
              />
            )}

            {activeIsland === 'final' && (
              <FinalSurpriseIslandView
                herName={herName}
                finaleMessage={siteConfig?.finaleMessage}
                enableConfetti={enableConfetti}
                reducedMotion={reducedMotion}
                onReplayAdventure={onReplayEntireExperience}
                onReturnMap={() => setActiveIsland(null)}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
