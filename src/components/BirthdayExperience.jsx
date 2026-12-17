import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, X } from 'lucide-react';
import StarfieldParticles from './StarfieldParticles';
import FloatingHeartsOverlay from './FloatingHeartsOverlay';
import LoadingScreen from './LoadingScreen';
import EyePortal from './EyePortal';
import BirthdayHero from './BirthdayHero';
import OneClickWish from './OneClickWish';
import PhotoGallery from './PhotoGallery';
import SecretLetter from './SecretLetter';
import BirthdayCake from './BirthdayCake';
import PersonalMessagePage from './PersonalMessagePage';
import FinalCelebration from './FinalCelebration';
import NavigationAndControls from './NavigationAndControls';
import SceneStage from './SceneStage';
import OptionalExplorationsHub from './OptionalExplorationsHub';
import { SecretRoomModal, SecretRoomPortalButton } from './HiddenSecretRooms';
import {
  ChallengeCompletionModal,
  HiddenSecretTrigger,
  SecretRevealModal,
} from './HiddenSecret';
import { JOURNEY_CHAPTERS } from '../data/birthdayContent';
import { audioEngine } from '../utils/audioEngine';
import { partitionPhotos } from '../utils/photoPartitions';
import { useReducedMotion } from '../utils/useReducedMotion';

const PREF_KEY = 'ocow_preferences_v2';
const SECRETS_KEY = 'ocow_world_stars_v10';
const SECRET_ROOMS_KEY = 'ocow_secret_rooms_v1';
const TM_MISSIONS_KEY = 'ocow_tm_missions_v1';
const FAV_PHOTOS_KEY = 'ocow_fav_photos_v1';
const EXPLORER_SECTIONS = [
  'hero',
  'gallery',
  'wishes',
  'letter',
  'cake',
  'finale',
  'explorations',
];

const EXPLORATION_TARGET_MAP = {
  museum: 'museum',
  'time-machine': 'time-machine',
  'world-map': 'world-map',
  'photo-story': 'photo-story',
  'world-moments': 'photo-story',
  timeline: 'photo-story',
  'through-moments': 'photo-story',
  quotes: 'quotes',
  'surprise-doors': 'surprise-doors',
  'pick-surprise': 'surprise-doors',
  universe: 'universe',
  'name-surprises': 'universe',
  extras: 'universe',
  puzzle: 'puzzle',
  'secret-rooms': 'secret-rooms',
  choices: 'secret-rooms',
  'secret-garden': 'secret-garden',
};

function loadPreferences() {
  try {
    const raw = sessionStorage.getItem(PREF_KEY) || localStorage.getItem(PREF_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  return {};
}

function loadDiscoveredSecrets() {
  try {
    const raw = localStorage.getItem(SECRETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

export default function BirthdayExperience({ siteConfig }) {
  const initialPrefs = loadPreferences();
  const reducedMotion = useReducedMotion();

  const [isLoading, setIsLoading] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const [showDedicatedPage, setShowDedicatedPage] = useState(false);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicPreferredOn, setMusicPreferredOn] = useState(
    initialPrefs.musicPreferredOn !== undefined ? initialPrefs.musicPreferredOn : true
  );
  const [isMuted, setIsMuted] = useState(
    initialPrefs.isMuted !== undefined ? initialPrefs.isMuted : false
  );
  const [volume, setVolume] = useState(
    typeof initialPrefs.volume === 'number' ? initialPrefs.volume : 0.45
  );
  const [sfxEnabled, setSfxEnabled] = useState(
    initialPrefs.sfxEnabled !== undefined ? initialPrefs.sfxEnabled : true
  );

  const [burstSparks, setBurstSparks] = useState([]);
  const [activeChapter, setActiveChapter] = useState('hero');
  const [scrollProgress, setScrollProgress] = useState(0);

  const [discoveredSecrets, setDiscoveredSecrets] = useState(loadDiscoveredSecrets);
  const [activeSecret, setActiveSecret] = useState(null);
  const [discoveredRooms, setDiscoveredRooms] = useState(() => {
    try {
      const raw = localStorage.getItem(SECRET_ROOMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  });
  const [activeSecretRoom, setActiveSecretRoom] = useState(null);
  const [missionProgress, setMissionProgress] = useState(() => {
    try {
      const raw = localStorage.getItem(TM_MISSIONS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore
    }
    return {
      wishesRevealedCount: 0,
      openedGift: false,
      exploredGallery: false,
      puzzleSolved: false,
    };
  });
  const [challengeCompleteOpen, setChallengeCompleteOpen] = useState(false);
  const [challengeShownOnce, setChallengeShownOnce] = useState(false);

  const [exploredSet, setExploredSet] = useState(() => new Set(['hero']));
  const [allExploredModalOpen, setAllExploredModalOpen] = useState(false);
  const [allExploredShownOnce, setAllExploredShownOnce] = useState(false);
  const [activeExploration, setActiveExploration] = useState(null);
  const [favouritePhotoIds, setFavouritePhotoIds] = useState(() => {
    try {
      const raw = localStorage.getItem(FAV_PHOTOS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Storage disabled or unavailable
    }
    return [];
  });

  useEffect(() => {
    try {
      if (favouritePhotoIds.length === 0) {
        localStorage.removeItem(FAV_PHOTOS_KEY);
      } else {
        localStorage.setItem(FAV_PHOTOS_KEY, JSON.stringify(favouritePhotoIds));
      }
    } catch {
      // Ignore storage quota/disabled errors gracefully
    }
  }, [favouritePhotoIds]);

  const toggleFavouritePhoto = useCallback((photoId) => {
    if (!photoId) return;
    setFavouritePhotoIds((prev) =>
      prev.includes(photoId) ? prev.filter((id) => id !== photoId) : [...prev, photoId]
    );
  }, []);

  const clearFavouritePhotos = useCallback(() => {
    setFavouritePhotoIds([]);
    try {
      localStorage.removeItem(FAV_PHOTOS_KEY);
    } catch {
      // Ignore storage unavailable errors
    }
  }, []);

  const photos = useMemo(() => siteConfig?.photos || [], [siteConfig?.photos]);
  const photoSets = useMemo(
    () => siteConfig?.photoSets || partitionPhotos(photos),
    [siteConfig?.photoSets, photos]
  );
  const entrancePhoto = photoSets.entrance || photos[0] || null;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Happy Birthday, ${siteConfig?.herName || 'Subham Smaranika Angel'}!`;
    return () => {
      document.title = prevTitle;
      audioEngine.pauseMusic(true);
    };
  }, [siteConfig?.herName]);

  useEffect(() => {
    const t = window.setTimeout(() => setIsLoading(false), 750);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (siteConfig?.musicTrackUrl) {
      audioEngine.setDefaultTrackUrl(siteConfig.musicTrackUrl);
    }
  }, [siteConfig?.musicTrackUrl]);

  useEffect(() => {
    audioEngine.setVolume(volume);
    audioEngine.setMuted(isMuted);
    audioEngine.setSfxEnabled(sfxEnabled);
    try {
      const payload = JSON.stringify({ musicPreferredOn, isMuted, volume, sfxEnabled });
      sessionStorage.setItem(PREF_KEY, payload);
      localStorage.setItem(PREF_KEY, payload);
    } catch {
      // Ignore
    }
  }, [musicPreferredOn, isMuted, volume, sfxEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(SECRETS_KEY, JSON.stringify(discoveredSecrets));
    } catch {
      // Ignore
    }
  }, [discoveredSecrets]);

  useEffect(() => {
    try {
      localStorage.setItem(SECRET_ROOMS_KEY, JSON.stringify(discoveredRooms));
    } catch {
      // Ignore
    }
  }, [discoveredRooms]);

  useEffect(() => {
    try {
      localStorage.setItem(TM_MISSIONS_KEY, JSON.stringify(missionProgress));
    } catch {
      // Ignore
    }
  }, [missionProgress]);

  useEffect(() => {
    if (exploredSet.has('gallery') || exploredSet.has('world-moments')) {
      setMissionProgress((prev) => (prev.exploredGallery ? prev : { ...prev, exploredGallery: true }));
    }
  }, [exploredSet]);

  const handleMissionAction = useCallback((type) => {
    setMissionProgress((prev) => {
      if (type === 'wish') {
        return { ...prev, wishesRevealedCount: (prev.wishesRevealedCount || 0) + 1 };
      }
      if (type === 'gift') return prev.openedGift ? prev : { ...prev, openedGift: true };
      if (type === 'gallery') return prev.exploredGallery ? prev : { ...prev, exploredGallery: true };
      if (type === 'puzzle') return prev.puzzleSolved ? prev : { ...prev, puzzleSolved: true };
      return prev;
    });
  }, []);

  // Track explored chapters & active scroll indicator
  useEffect(() => {
    if (!hasEntered || showDedicatedPage) return undefined;

    const handleScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setScrollProgress(pct);

      const chapterIds = JOURNEY_CHAPTERS.filter((c) => c.id !== 'portal').map((c) => c.id);
      const viewportTrigger = window.scrollY + window.innerHeight * 0.36;

      let current = chapterIds[0];
      for (const id of chapterIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= viewportTrigger) {
          current = id;
        }
      }
      setActiveChapter(current);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setExploredSet((prev) => {
              if (prev.has(entry.target.id)) return prev;
              const next = new Set(prev);
              next.add(entry.target.id);
              return next;
            });
          }
        });
      },
      { threshold: 0.2 }
    );

    EXPLORER_SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [hasEntered, showDedicatedPage]);

  // Unlock special final discovery when all sections are explored
  useEffect(() => {
    if (!hasEntered || allExploredShownOnce) return;
    if (exploredSet.size >= EXPLORER_SECTIONS.length) {
      setAllExploredShownOnce(true);
      setAllExploredModalOpen(true);
      audioEngine.playSecretReveal();
      if (siteConfig?.animationSettings?.enableConfetti !== false && !reducedMotion) {
        confetti({
          particleCount: 85,
          spread: 80,
          origin: { y: 0.55 },
          colors: ['#e6c27a', '#fbf3e0', '#d95384'],
        });
      }
    }
  }, [exploredSet, hasEntered, allExploredShownOnce, siteConfig?.animationSettings?.enableConfetti, reducedMotion]);

  const spawnSparks = useCallback((x, y, count = 12) => {
    if (reducedMotion) return;
    const batch = Array.from({ length: count }, (_, idx) => ({
      id: `${Date.now()}-${Math.random()}-${idx}`,
      x: x + (Math.random() - 0.5) * 32,
      y: y + (Math.random() - 0.5) * 20,
      dx: (Math.random() - 0.5) * 180,
      dy: 90 + Math.random() * 170,
      size: 14 + Math.random() * 16,
      scale: 0.9 + Math.random() * 0.7,
      rotate: (Math.random() - 0.5) * 50,
      duration: 1.1 + Math.random() * 0.8,
      isGold: Math.random() > 0.45,
    }));

    setBurstSparks((prev) => [...prev.slice(-40), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setBurstSparks((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 2200);
  }, [reducedMotion]);

  const handleBeginUnlock = () => {
    audioEngine.playPortalUnlock();
    if (musicPreferredOn) {
      audioEngine.startMusic();
      setIsMusicPlaying(true);
    }
  };

  const handleEnterPortal = () => {
    setHasEntered(true);
    setShowDedicatedPage(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      audioEngine.pauseMusic();
      setIsMusicPlaying(false);
      setMusicPreferredOn(false);
    } else {
      audioEngine.startMusic();
      setIsMusicPlaying(true);
      setMusicPreferredOn(true);
      if (isMuted) setIsMuted(false);
    }
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const handleEnsureMusicPlaying = () => {
    if (!isMusicPlaying && musicPreferredOn) {
      audioEngine.startMusic();
      setIsMusicPlaying(true);
    }
  };

  const handleNavigateChapter = (id) => {
    audioEngine.playSoftClick();
    const mappedExploration = EXPLORATION_TARGET_MAP[id];
    const scrollTargetId = mappedExploration ? 'explorations' : id;
    if (mappedExploration) {
      setActiveExploration(mappedExploration);
    }

    const behavior = reducedMotion ? 'auto' : 'smooth';
    if (showDedicatedPage) {
      setShowDedicatedPage(false);
      window.setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) el.scrollIntoView({ behavior, block: 'start' });
      }, 140);
      return;
    }
    const el = document.getElementById(scrollTargetId);
    if (el) {
      el.scrollIntoView({ behavior, block: 'start' });
    }
  };

  const handleReplay = () => {
    audioEngine.playSoftClick();
    setShowDedicatedPage(false);
    setActiveExploration(null);
    setActiveSecret(null);
    setActiveSecretRoom(null);
    setChallengeCompleteOpen(false);
    setAllExploredModalOpen(false);
    setHasEntered(false);
    setScrollProgress(0);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleDiscoverSecret = (secret, event) => {
    if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
    }
    setDiscoveredSecrets((prev) => (prev.includes(secret.id) ? prev : [...prev, secret.id]));
    setActiveSecret(secret);
  };

  const secretsList = siteConfig?.secrets || [];

  const handleCloseSecretModal = () => {
    setActiveSecret(null);
    if (
      secretsList.length > 0 &&
      discoveredSecrets.length >= secretsList.length &&
      !challengeShownOnce
    ) {
      setChallengeShownOnce(true);
      setChallengeCompleteOpen(true);
      audioEngine.playCelebrationFanfare();
      if (siteConfig?.animationSettings?.enableConfetti !== false && !reducedMotion) {
        confetti({
          particleCount: 95,
          spread: 85,
          origin: { y: 0.55 },
          colors: ['#e6c27a', '#fbf3e0', '#d95384'],
        });
      }
    }
  };

  const secretRoomsList = siteConfig?.cinemaConfig?.secretRooms || [];

  const handleEnterSecretRoom = (room, event) => {
    if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
    }
    setDiscoveredRooms((prev) => {
      const next = prev.includes(room.id) ? prev : [...prev, room.id];
      if (next.length >= secretRoomsList.length && secretRoomsList.length > 0 && !prev.includes(room.id)) {
        audioEngine.playCelebrationFanfare();
        if (siteConfig?.animationSettings?.enableConfetti !== false && !reducedMotion) {
          confetti({
            particleCount: 110,
            spread: 90,
            origin: { y: 0.55 },
            colors: ['#e6c27a', '#fbf3e0', '#f472b6'],
          });
        }
      }
      return next;
    });
    setActiveSecretRoom(room);
  };

  const renderSecretRoomNode = (locationKey) => {
    const room = secretRoomsList.find((r) => r.location === locationKey);
    if (!room) return null;
    return (
      <SecretRoomPortalButton
        room={room}
        isFound={discoveredRooms.includes(room.id)}
        onEnterRoom={handleEnterSecretRoom}
      />
    );
  };

  const renderSecretNode = (locationKey) => {
    const secret = secretsList.find((s) => s.location === locationKey);
    if (!secret) return null;
    return (
      <HiddenSecretTrigger
        secret={secret}
        isFound={discoveredSecrets.includes(secret.id)}
        onDiscover={handleDiscoverSecret}
      />
    );
  };

  // If Owner unpublished the live link, show a clean non-admin preparation screen
  if (siteConfig?.unpublished) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-champagne-100">
        <Sparkles className="h-10 w-10 text-champagne-300" />
        <h1 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Something Special Is Being Prepared
        </h1>
        <p className="mt-3 max-w-md text-sm text-champagne-200/75">
          Check back soon for the birthday celebration!
        </p>
      </div>
    );
  }

  const herName = siteConfig?.herName || 'Special One';
  const animSettings = siteConfig?.animationSettings || {};

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-obsidian text-champagne-100">
        <LoadingScreen isVisible={isLoading} reducedMotion={reducedMotion} />
        {!reducedMotion && <StarfieldParticles intensity={hasEntered ? 'normal' : 'high'} />}
        {!reducedMotion && <FloatingHeartsOverlay burstHearts={burstSparks} />}

        <AnimatePresence mode="wait">
          {!hasEntered ? (
            <EyePortal
              key="portal"
              herName={herName}
              eyePhotoUrl={entrancePhoto?.url || ''}
              openingHeadline={siteConfig?.openingHeadline}
              openingButtonText={siteConfig?.openingButtonText}
              enable3D={animSettings.enable3DCamera !== false}
              reducedMotion={reducedMotion}
              onBeginUnlock={handleBeginUnlock}
              onEnter={handleEnterPortal}
              onSpawnHearts={spawnSparks}
              isMusicPlaying={isMusicPlaying}
              isMuted={isMuted}
              onToggleMusic={handleToggleMusic}
              onToggleMute={handleToggleMute}
            />
          ) : (
            <motion.div
              key="experience"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75 }}
              className="relative z-10"
            >
              <NavigationAndControls
                activeChapter={activeChapter}
                scrollProgress={scrollProgress}
                onNavigateChapter={handleNavigateChapter}
                isMusicPlaying={isMusicPlaying}
                isMuted={isMuted}
                onToggleMusic={handleToggleMusic}
                onToggleMute={handleToggleMute}
                volume={volume}
                onVolumeChange={setVolume}
                sfxEnabled={sfxEnabled}
                onToggleSfx={() => setSfxEnabled((v) => !v)}
                onReplay={handleReplay}
                secretsFoundCount={discoveredSecrets.length}
                totalSecrets={secretsList.length}
                isDedicatedPageOpen={showDedicatedPage}
                onToggleDedicatedPage={() => {
                  audioEngine.playSoftClick();
                  setShowDedicatedPage((v) => !v);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />

              <AnimatePresence mode="wait">
                {showDedicatedPage ? (
                  <PersonalMessagePage
                    key="dedicated-page"
                    herName={herName}
                    title={siteConfig?.dedicatedTitle}
                    body={siteConfig?.dedicatedBody}
                    signature={siteConfig?.dedicatedSignature}
                    onBack={() => setShowDedicatedPage(false)}
                    onSpawnHearts={spawnSparks}
                  />
                ) : (
                  <motion.main
                    key="main-journey"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                  >
                    {/* CHAPTER 2: BIRTHDAY REVEAL */}
                    <SceneStage reducedMotion={reducedMotion}>
                      <BirthdayHero
                        herName={herName}
                        subtitle={siteConfig?.heroSubtitle}
                        birthdayDate={siteConfig?.birthdayDate}
                        enableConfetti={animSettings.enableConfetti !== false}
                        wishes={siteConfig?.wishes || []}
                        reducedMotion={reducedMotion}
                        onScrollToWishes={() => handleNavigateChapter('gallery')}
                        secretNode={renderSecretNode('hero')}
                      />
                    </SceneStage>

                    {/* CHAPTER 3: PHOTO MEMORIES */}
                    <SceneStage reducedMotion={reducedMotion}>
                      <PhotoGallery
                        photos={photoSets.photoGallery}
                        secretNode={renderSecretNode('gallery')}
                        onSpawnHearts={spawnSparks}
                        favouriteIds={favouritePhotoIds}
                        onToggleFavourite={toggleFavouritePhoto}
                      />
                      <div className="mt-4 flex flex-wrap justify-center gap-3">
                        {renderSecretRoomNode('photo-story')}
                        {renderSecretRoomNode('magic-world')}
                      </div>
                    </SceneStage>

                    {/* CHAPTER 4: ONE CLICK, ONE WISH */}
                    <SceneStage reducedMotion={reducedMotion}>
                      <OneClickWish
                        wishes={siteConfig?.wishes || []}
                        wishCollection={siteConfig?.wishCollection || []}
                        optionalWishSurprises={siteConfig?.optionalWishSurprises || {}}
                        finaleWish={siteConfig?.finaleWish || ''}
                        onSpawnHearts={spawnSparks}
                        secretNode={renderSecretNode('wishes')}
                      />
                    </SceneStage>

                    {/* CHAPTER 5: PERSONAL BIRTHDAY LETTER */}
                    <SceneStage reducedMotion={reducedMotion}>
                      <SecretLetter
                        personalLetter={siteConfig?.personalLetter}
                        title={siteConfig?.letterTitle}
                        greeting={siteConfig?.letterGreeting}
                        body={siteConfig?.letterBody}
                        closing={siteConfig?.letterClosing}
                      />
                    </SceneStage>

                    {/* Gentle Transition Bridge Between Letter and Cake */}
                    <div
                      aria-hidden="true"
                      className="mx-auto flex max-w-md flex-col items-center px-5 py-6 text-center"
                    >
                      <div className="h-px w-full bg-gradient-to-r from-transparent via-champagne-300/45 to-transparent" />
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/25 bg-burgundy-950/75 px-4 py-1 text-[11px] font-medium italic text-champagne-200/80">
                        <Sparkles className="h-3 w-3 text-champagne-300" />
                        <span>From heartfelt words to candlelit wishes...</span>
                      </span>
                    </div>

                    {/* CHAPTER 6: BIRTHDAY CAKE & GRAND FINALE */}
                    <SceneStage reducedMotion={reducedMotion}>
                      <BirthdayCake
                        herName={herName}
                        onEnsureMusicPlaying={handleEnsureMusicPlaying}
                        enableConfetti={animSettings.enableConfetti !== false}
                        reducedMotion={reducedMotion}
                      />
                      <div className="mt-4 flex justify-center">
                        {renderSecretRoomNode('celebration')}
                      </div>
                    </SceneStage>

                    <SceneStage reducedMotion={reducedMotion}>
                      <FinalCelebration
                        herName={herName}
                        photos={photoSets.finaleSlideshow.filter((p) => p.inSlideshow !== false)}
                        keepsakePhotos={photoSets.keepsakePhotos || []}
                        keepsakeConfig={siteConfig?.keepsakeConfig}
                        favouriteIds={favouritePhotoIds}
                        onToggleFavourite={toggleFavouritePhoto}
                        onClearFavourites={clearFavouritePhotos}
                        onNavigateChapter={handleNavigateChapter}
                        finaleMessage={siteConfig?.finaleMessage}
                        enableConfetti={animSettings.enableConfetti !== false}
                        reducedMotion={reducedMotion}
                        onReplay={handleReplay}
                        onOpenDedicatedMessage={() => {
                          audioEngine.playSoftClick();
                          setShowDedicatedPage(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    </SceneStage>

                    {/* OPTIONAL EXPLORATIONS (Museum, Time Machine, Islands, Quote Garden, Timeline, Doors, Puzzle) */}
                    <SceneStage reducedMotion={reducedMotion}>
                      <OptionalExplorationsHub
                        activeExploration={activeExploration}
                        onSelectExploration={setActiveExploration}
                        herName={herName}
                        siteConfig={siteConfig}
                        photoSets={photoSets}
                        secretsList={secretsList}
                        discoveredSecrets={discoveredSecrets}
                        secretRoomsList={secretRoomsList}
                        discoveredRooms={discoveredRooms}
                        missionProgress={missionProgress}
                        enableConfetti={animSettings.enableConfetti !== false}
                        reducedMotion={reducedMotion}
                        isMusicPlaying={isMusicPlaying}
                        isMuted={isMuted}
                        volume={volume}
                        onToggleMusic={handleToggleMusic}
                        onToggleMute={handleToggleMute}
                        onVolumeChange={setVolume}
                        onEnsureMusicPlaying={handleEnsureMusicPlaying}
                        onDiscoverSecret={handleDiscoverSecret}
                        onMissionAction={handleMissionAction}
                        onEnterSecretRoom={handleEnterSecretRoom}
                        onSpawnSparks={spawnSparks}
                        onNavigateChapter={handleNavigateChapter}
                        onReplay={handleReplay}
                        renderSecretNode={renderSecretNode}
                        renderSecretRoomNode={renderSecretRoomNode}
                      />
                    </SceneStage>
                  </motion.main>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden Star Discovery Modal */}
        <SecretRevealModal
          secret={activeSecret}
          foundCount={discoveredSecrets.length}
          totalCount={secretsList.length}
          onClose={handleCloseSecretModal}
        />

        {/* 10-Star Birthday Challenge 3D Completion Modal */}
        <ChallengeCompletionModal
          isOpen={challengeCompleteOpen}
          herName={herName}
          totalCount={secretsList.length || 10}
          onClose={() => setChallengeCompleteOpen(false)}
        />

        {/* Secret Birthday Room Interactive Modal */}
        <SecretRoomModal
          room={activeSecretRoom}
          herName={herName}
          foundCount={discoveredRooms.length}
          totalCount={secretRoomsList.length || 5}
          enableConfetti={animSettings.enableConfetti !== false}
          onClose={() => setActiveSecretRoom(null)}
        />

        {/* All Chapters Explored Special Final Message Modal */}
        <AnimatePresence>
          {allExploredModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAllExploredModalOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-lg"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.84, rotateX: 18 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="luxury-glass-gold relative w-full max-w-lg rounded-[2rem] p-8 text-center"
              >
                <button
                  type="button"
                  onClick={() => setAllExploredModalOpen(false)}
                  aria-label="Close final discovery message"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne-300/50 bg-burgundy-900/75 text-champagne-300 shadow-gold">
                  <Sparkles className="h-6 w-6" />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
                  All Chapters Explored! ✨
                </p>
                <h3 className="gold-gradient-text mt-2 font-display text-2xl font-bold sm:text-3xl">
                  Special Final Discovery
                </h3>
                <p className="mt-4 font-display text-xl italic leading-relaxed text-champagne-100">
                  &ldquo;
                  {siteConfig?.allExploredMessage ||
                    'You explored every chapter of this birthday celebration! Wishing you a truly unforgettable year ahead.'}
                  &rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setAllExploredModalOpen(false)}
                  className="gold-shimmer-btn mt-6 rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
                >
                  Continue Celebration
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
