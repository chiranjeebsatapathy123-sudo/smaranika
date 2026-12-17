import React, { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Compass,
  DoorOpen,
  Film,
  Flower2,
  Gift,
  Globe,
  KeyRound,
  Landmark,
  Puzzle,
  Sparkles,
  Stars,
  X,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const SecretGarden = lazy(() => import('./SecretGarden'));
const MuseumExperienceHub = lazy(() => import('./MuseumExperienceHub'));
const TimeMachineHub = lazy(() => import('./TimeMachineHub'));
const WorldAdventureHub = lazy(() => import('./WorldAdventureHub'));
const ThreeBirthdayUniverse = lazy(() => import('./ThreeBirthdayUniverse'));
const NameSurprises = lazy(() => import('./NameSurprises'));
const QuoteGarden = lazy(() => import('./QuoteGarden'));
const WorldOfMoments3D = lazy(() => import('./WorldOfMoments3D'));
const BirthdayTimeline = lazy(() => import('./BirthdayTimeline'));
const ThroughTheMoments = lazy(() => import('./ThroughTheMoments'));
const PhotoPuzzle = lazy(() => import('./PhotoPuzzle'));
const SurpriseDoorsSection = lazy(() => import('./SurpriseDoorsSection'));
const PickASurprise = lazy(() => import('./PickASurprise'));
const InteractiveChoicesHub = lazy(() => import('./InteractiveChoicesHub'));
const ExtraSurprises = lazy(() => import('./ExtraSurprises'));
const SecretRoomsTrackerBanner = lazy(() =>
  import('./HiddenSecretRooms').then((m) => ({ default: m.SecretRoomsTrackerBanner }))
);

export const EXPLORATION_ITEMS = [
  {
    id: 'secret-garden',
    title: 'The Secret Garden',
    badge: 'Optional Sanctuary · 5 Surprises',
    desc: 'Step into a peaceful lantern-lit night garden to discover five gentle birthday wonders.',
    icon: Flower2,
  },
  {
    id: 'museum',
    title: '3D Angel Museum',
    badge: '5 Rooms · 3D Hall',
    desc: 'Tour curated portrait wings, interactive wish pedestals, and mystery boxes.',
    icon: Landmark,
  },
  {
    id: 'time-machine',
    title: 'Birthday Time Machine',
    badge: '5 Portals',
    desc: 'Step through a sci-fi portal into hologram memories and missions.',
    icon: Clock,
  },
  {
    id: 'world-map',
    title: '3D Island Universe',
    badge: '5 Floating Islands',
    desc: 'Fly between Star, Memory, Quote, Celebration, and Finale islands.',
    icon: Compass,
  },
  {
    id: 'photo-story',
    title: 'Through the Moments & Timeline',
    badge: '3D World + Film',
    desc: 'Experience the 3D circular exhibition, golden timeline thread, and cinema journey.',
    icon: Film,
  },
  {
    id: 'quotes',
    title: 'Inspirational Quote Garden',
    badge: '50+ Quotes',
    desc: 'Browse uplifting quotes on confidence, dreams, joy, and new chapters.',
    icon: BookOpen,
  },
  {
    id: 'surprise-doors',
    title: 'Surprise Doors & Gift Boxes',
    badge: 'Interactive Reveal',
    desc: 'Unlock three enchanted 3D doors and unwrap surprise photo parcels.',
    icon: DoorOpen,
  },
  {
    id: 'universe',
    title: 'Star Universe & Name Surprises',
    badge: '3D Galaxy',
    desc: 'Explore Subham Smaranika Angel in 3D stars and celebratory extras.',
    icon: Stars,
  },
  {
    id: 'puzzle',
    title: 'Birthday Photo Puzzle',
    badge: '3x3 Sliding Puzzle',
    desc: 'Rearrange tiles of a signature portrait to unlock a fanfare.',
    icon: Puzzle,
  },
  {
    id: 'secret-rooms',
    title: 'Secret Rooms & Choice Hub',
    badge: '5 Hidden Rooms',
    desc: 'Track discovered stars, hidden rooms, and interactive birthday cheer.',
    icon: KeyRound,
  },
];

export default function OptionalExplorationsHub({
  activeExploration,
  onSelectExploration,
  herName,
  siteConfig,
  photoSets,
  secretsList,
  discoveredSecrets,
  secretRoomsList,
  discoveredRooms,
  missionProgress,
  enableConfetti,
  reducedMotion,
  isMusicPlaying,
  isMuted,
  volume,
  onToggleMusic,
  onToggleMute,
  onVolumeChange,
  onEnsureMusicPlaying,
  onDiscoverSecret,
  onMissionAction,
  onEnterSecretRoom,
  onSpawnSparks,
  onNavigateChapter,
  onReplay,
  renderSecretNode,
  renderSecretRoomNode,
}) {
  const handleToggleCard = (id) => {
    audioEngine.playSoftClick();
    onSelectExploration((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="explorations"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="luxury-glass-gold rounded-[2.2rem] border border-champagne-300/30 p-6 sm:p-10">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
            <Globe className="h-3.5 w-3.5" />
            <span>Optional Explorations</span>
          </span>
          <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
            Extra Interactive Worlds
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-champagne-100/75 sm:text-base">
            Continue exploring whenever you like—open any world below one experience at a time without cluttering your birthday journey.
          </p>
        </div>

        {/* Selector Grid */}
        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXPLORATION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isOpen = activeExploration === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleToggleCard(item.id)}
                className={`group flex flex-col items-start rounded-2xl border p-5 text-left transition ${
                  isOpen
                    ? 'border-champagne-300 bg-burgundy-900/60 shadow-gold'
                    : 'border-champagne-300/20 bg-obsidian/55 hover:border-champagne-300/55 hover:bg-obsidian/80'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-champagne-300/35 bg-burgundy-950/80 text-champagne-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-champagne-300/25 bg-obsidian/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200/85">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-champagne-100">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-champagne-100/75">
                  {item.desc}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-champagne-300">
                  <Sparkles className="h-3 w-3" />
                  <span>{isOpen ? 'Close Experience' : 'Open Experience'}</span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Single-Mounted Exploration Panel */}
        <AnimatePresence mode="wait">
          {activeExploration && (
            <motion.div
              key={activeExploration}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="mt-8 border-t border-champagne-300/25 pt-8"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-champagne-300">
                  <Gift className="h-4 w-4" />
                  <span>
                    Active Exploration:{' '}
                    {EXPLORATION_ITEMS.find((x) => x.id === activeExploration)?.title || 'Interactive World'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSoftClick();
                    onSelectExploration(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/70 px-4 py-1.5 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </button>
              </div>

              <Suspense
                fallback={
                  <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-champagne-300/20 bg-obsidian/55 text-xs uppercase tracking-[0.22em] text-champagne-300">
                    Loading Interactive Experience...
                  </div>
                }
              >
              {activeExploration === 'secret-garden' && (
                <SecretGarden
                  herName={herName}
                  photos={photoSets.secretGardenPhotos}
                  secretGardenConfig={siteConfig?.secretGardenConfig}
                  reducedMotion={reducedMotion}
                  onExitGarden={() => {
                    onSelectExploration(null);
                    onNavigateChapter?.('hero');
                  }}
                />
              )}

              {activeExploration === 'museum' && (
                <MuseumExperienceHub
                  herName={herName}
                  siteConfig={siteConfig}
                  photos={photoSets.museumRoom1}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  isMusicPlaying={isMusicPlaying}
                  isMuted={isMuted}
                  volume={volume}
                  onToggleMusic={onToggleMusic}
                  onToggleMute={onToggleMute}
                  onVolumeChange={onVolumeChange}
                  onEnsureMusicPlaying={onEnsureMusicPlaying}
                />
              )}

              {activeExploration === 'time-machine' && (
                <TimeMachineHub
                  herName={herName}
                  siteConfig={siteConfig}
                  photos={photoSets.timeMachineMemories}
                  surprisePhotos={photoSets.surprisesAndPuzzle}
                  secretsList={secretsList}
                  discoveredSecrets={discoveredSecrets}
                  missionProgress={missionProgress}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  onDiscoverSecret={onDiscoverSecret}
                  onMissionAction={onMissionAction}
                  onEnsureMusicPlaying={onEnsureMusicPlaying}
                  onReplayEntireExperience={onReplay}
                />
              )}

              {activeExploration === 'world-map' && (
                <WorldAdventureHub
                  herName={herName}
                  siteConfig={siteConfig}
                  photos={photoSets.worldMapIsland}
                  secretsList={secretsList}
                  discoveredSecrets={discoveredSecrets}
                  enableConfetti={enableConfetti}
                  reducedMotion={reducedMotion}
                  onDiscoverSecret={onDiscoverSecret}
                  onEnsureMusicPlaying={onEnsureMusicPlaying}
                  onSpawnHearts={onSpawnSparks}
                  onReplayEntireExperience={onReplay}
                />
              )}

              {activeExploration === 'photo-story' && (
                <div className="space-y-8">
                  <WorldOfMoments3D
                    photos={photoSets.worldOfMoments}
                    reducedMotion={reducedMotion}
                  />
                  <ThroughTheMoments
                    photos={photoSets.throughTheMoments}
                    herName={herName}
                    enableConfetti={enableConfetti}
                    reducedMotion={reducedMotion}
                  />
                  <BirthdayTimeline
                    photos={photoSets.birthdayTimeline}
                    secretNode={renderSecretNode?.('timeline')}
                  />
                </div>
              )}

              {activeExploration === 'quotes' && (
                <QuoteGarden
                  quotes={siteConfig?.quotes || []}
                  secretNode={renderSecretNode?.('quotes')}
                />
              )}

              {activeExploration === 'surprise-doors' && (
                <div className="space-y-8">
                  <SurpriseDoorsSection
                    herName={herName}
                    wishes={siteConfig?.wishes || []}
                    quotes={siteConfig?.quotes || []}
                    photos={photoSets.surprisesAndPuzzle}
                    doorConfig={siteConfig?.cinemaConfig?.doorConfig}
                    enableConfetti={enableConfetti}
                    reducedMotion={reducedMotion}
                    secretRoomTrigger={renderSecretRoomNode?.('surprise-doors')}
                  />
                  <PickASurprise
                    photos={photoSets.surprisesAndPuzzle}
                    wishes={siteConfig?.wishes || []}
                    enableConfetti={enableConfetti}
                  />
                </div>
              )}

              {activeExploration === 'universe' && (
                <div className="space-y-8">
                  <ThreeBirthdayUniverse
                    herName={herName}
                    wishes={siteConfig?.wishes || []}
                    reducedMotion={reducedMotion}
                  />
                  <NameSurprises
                    herName={herName}
                    enableConfetti={enableConfetti}
                  />
                  <ExtraSurprises
                    giftNotes={siteConfig?.giftNotes || []}
                    cheerMessage={siteConfig?.cheerMessage}
                    onSpawnHearts={onSpawnSparks}
                  />
                </div>
              )}

              {activeExploration === 'puzzle' && (
                <PhotoPuzzle
                  photos={photoSets.surprisesAndPuzzle}
                  enableConfetti={enableConfetti}
                  onSolved={() => onMissionAction?.('puzzle')}
                />
              )}

              {activeExploration === 'secret-rooms' && (
                <div className="space-y-8">
                  <SecretRoomsTrackerBanner
                    rooms={secretRoomsList}
                    discoveredRooms={discoveredRooms}
                    onEnterRoom={onEnterSecretRoom}
                    onUnlockFinale={() => onNavigateChapter?.('finale')}
                  />
                  <InteractiveChoicesHub
                    herName={herName}
                    enableConfetti={enableConfetti}
                    reducedMotion={reducedMotion}
                    onSelectTarget={onNavigateChapter}
                  />
                </div>
              )}
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
