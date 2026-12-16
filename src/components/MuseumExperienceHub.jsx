import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Crown,
  Gift,
  Landmark,
  Lock,
  PartyPopper,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import ThreeMuseumHall from './ThreeMuseumHall';
import MuseumGuide from './museum/MuseumGuide';
import { MuseumExhibitModal, MuseumExhibitTrigger } from './museum/MuseumHiddenExhibit';
import { audioEngine } from '../utils/audioEngine';
import { getNameVariants } from '../utils/nameVariants';

const Room1Photo = lazy(() => import('./museum/MuseumRoom1Photo'));
const Room2Wishes = lazy(() => import('./museum/MuseumRoom2Wishes'));
const Room3Inspiration = lazy(() => import('./museum/MuseumRoom3Inspiration'));
const Room4Mystery = lazy(() => import('./museum/MuseumRoom4Mystery'));
const Room5Celebration = lazy(() => import('./museum/MuseumRoom5Celebration'));
const MuseumFinaleRoom = lazy(() => import('./museum/MuseumFinaleRoom'));

const PASSPORT_KEY = 'ocow_museum_passport_v1';
const ROOM_KEYS = ['room1', 'room2', 'room3', 'room4', 'room5'];

const ROOM_CARDS = [
  { id: 'room1', label: 'Room 1 · Photography', icon: Camera },
  { id: 'room2', label: 'Room 2 · Hall of Wishes', icon: Sparkles },
  { id: 'room3', label: 'Room 3 · Inspiration', icon: BookOpen },
  { id: 'room4', label: 'Room 4 · Mystery Boxes', icon: Gift },
  { id: 'room5', label: 'Room 5 · Celebration Hall', icon: PartyPopper },
];

function loadPassport() {
  try {
    const raw = localStorage.getItem(PASSPORT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        doorsOpened: Boolean(parsed.doorsOpened),
        completedRooms: Array.isArray(parsed.completedRooms) ? parsed.completedRooms : [],
        foundExhibits: Array.isArray(parsed.foundExhibits) ? parsed.foundExhibits : [],
        openedMysteryIds: Array.isArray(parsed.openedMysteryIds) ? parsed.openedMysteryIds : [],
      };
    }
  } catch {
    // Ignore
  }
  return { doorsOpened: false, completedRooms: [], foundExhibits: [], openedMysteryIds: [] };
}

export default function MuseumExperienceHub({
  herName = 'Subham Smaranika Angel',
  siteConfig = {},
  photos = [],
  enableConfetti = true,
  reducedMotion = false,
  isMusicPlaying = false,
  isMuted = false,
  volume = 0.45,
  onToggleMusic,
  onToggleMute,
  onVolumeChange,
  onEnsureMusicPlaying,
}) {
  const [passport, setPassport] = useState(loadPassport);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState('entrance'); // 'entrance' | 'room1'..'room5' | 'finale'
  const [guideSkipped, setGuideSkipped] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [activeExhibit, setActiveExhibit] = useState(null);
  const [lockNotice, setLockNotice] = useState('');

  const mCfg = siteConfig?.museumConfig || {};
  const names = getNameVariants(herName);
  const roomsMeta = mCfg.rooms || {};
  const mysteryBoxes = mCfg.mysteryBoxes || [];
  const hiddenExhibits = mCfg.hiddenExhibits || [];
  const requireAll = mCfg.unlockFinaleRequiresAllRooms !== false;

  useEffect(() => {
    try {
      localStorage.setItem(PASSPORT_KEY, JSON.stringify(passport));
    } catch {
      // Ignore
    }
  }, [passport]);

  const completedCount = ROOM_KEYS.filter((rk) => passport.completedRooms.includes(rk)).length;
  const finaleUnlocked = !requireAll || completedCount >= ROOM_KEYS.length;

  const handleOpenDoors = () => {
    audioEngine.playPortalUnlock();
    onEnsureMusicPlaying?.();
    setDoorsOpen(true);
    setPassport((prev) => ({ ...prev, doorsOpened: true }));
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 75,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#e6c27a', '#fbf3e0', '#f472b6'],
      });
    }
  };

  const handleEnterRoom = (roomId) => {
    if (roomId === 'finale' && !finaleUnlocked) {
      audioEngine.playSoftClick();
      const missing = ROOM_KEYS.filter((k) => !passport.completedRooms.includes(k)).length;
      setLockNotice(`Explore ${missing} more museum room(s) to unlock the Grand Museum Finale!`);
      window.setTimeout(() => setLockNotice(''), 4200);
      return;
    }

    audioEngine.playWishSparkle();
    onEnsureMusicPlaying?.();
    setLockNotice('');
    setDoorsOpen(true);
    setActiveRoom(roomId);
    if (ROOM_KEYS.includes(roomId)) {
      setPassport((prev) => ({
        ...prev,
        doorsOpened: true,
        completedRooms: prev.completedRooms.includes(roomId)
          ? prev.completedRooms
          : [...prev.completedRooms, roomId],
      }));
    }
    const sec = document.getElementById('museum');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDiscoverExhibit = (exhibit) => {
    setActiveExhibit(exhibit);
    setPassport((prev) => ({
      ...prev,
      foundExhibits: prev.foundExhibits.includes(exhibit.id)
        ? prev.foundExhibits
        : [...prev.foundExhibits, exhibit.id],
    }));
  };

  const handleOpenMysteryBox = (boxId) => {
    setPassport((prev) => ({
      ...prev,
      openedMysteryIds: prev.openedMysteryIds.includes(boxId)
        ? prev.openedMysteryIds
        : [...prev.openedMysteryIds, boxId],
    }));
  };

  const getExhibitAt = (loc) => hiddenExhibits.find((e) => e.location === loc) || null;

  const achievements = [
    { id: 'a1', name: 'Museum Entrant', done: passport.doorsOpened },
    { id: 'a2', name: 'Gallery Patron', done: passport.completedRooms.includes('room1') },
    { id: 'a3', name: 'Wish Collector', done: passport.completedRooms.includes('room2') },
    { id: 'a4', name: 'Inspiration Seeker', done: passport.completedRooms.includes('room3') },
    { id: 'a5', name: 'Mystery Explorer', done: passport.openedMysteryIds.length >= 3 },
    { id: 'a6', name: 'Passport Master', done: completedCount >= 5 },
  ];

  return (
    <section
      id="museum"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      {/* Museum Top Branding & Passport Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-champagne-300">
            <Landmark className="h-3.5 w-3.5" />
            <span>Interactive 3D Birthday Museum</span>
          </span>
          <h2 className="gold-gradient-text mt-3 font-display text-2xl font-bold uppercase tracking-wide sm:text-4xl">
            {mCfg.museumTitle || 'THE ANGEL EXPERIENCE — A WORLD OF CELEBRATION'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSoftClick();
            setPassportOpen(true);
          }}
          className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
        >
          <Ticket className="h-4 w-4" />
          <span>Museum Passport ({completedCount}/5)</span>
        </button>
      </div>

      {/* Friendly Animated 3D Guide */}
      <div className="mb-6">
        <MuseumGuide
          herName={herName}
          activeRoom={activeRoom}
          roomsMeta={roomsMeta}
          completedRoomsCount={completedCount}
          skipped={guideSkipped}
          onSkip={() => setGuideSkipped(true)}
          onShowGuide={() => setGuideSkipped(false)}
        />
      </div>

      {activeRoom === 'entrance' ? (
        <div className="space-y-7">
          {/* Grand 3D Museum Entrance Hall + Marble Floor + Golden Doors + Central Name Sculpture */}
          <div className="luxury-glass-gold relative overflow-hidden rounded-[2.2rem] border border-champagne-300/45 bg-[#09040e] shadow-gold-lg">
            <div className="px-5 pt-6 text-center">
              <p
                style={{
                  transformStyle: 'preserve-3d',
                  textShadow: '0 4px 0 rgba(184,137,58,0.45), 0 10px 30px rgba(230,194,122,0.45)',
                }}
                className="gold-gradient-text font-display text-2xl font-bold uppercase tracking-wider sm:text-4xl"
              >
                {mCfg.welcomeHeadline || `WELCOME, ${herName.toUpperCase()}`}
              </p>
            </div>

            <ThreeMuseumHall
              herName={herName}
              doorsOpen={doorsOpen}
              allLightsBright={false}
              reducedMotion={reducedMotion}
              onClickDoors={handleOpenDoors}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-champagne-300/20 bg-obsidian/80 px-5 py-4">
              {!doorsOpen ? (
                <button
                  type="button"
                  onClick={handleOpenDoors}
                  className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Open Golden Museum Doors ✨</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Golden Entrance Open — Select Any Wing Below!
                </span>
              )}

              {getExhibitAt('entrance') && (
                <MuseumExhibitTrigger
                  exhibit={getExhibitAt('entrance')}
                  isFound={passport.foundExhibits.includes(getExhibitAt('entrance').id)}
                  onDiscover={handleDiscoverExhibit}
                />
              )}
            </div>
          </div>

          {lockNotice && (
            <div className="rounded-2xl border border-amber-300/50 bg-amber-950/75 px-4 py-3 text-center text-xs font-semibold text-amber-100">
              {lockNotice}
            </div>
          )}

          {/* Five Museum Wings + Finale Hall Selector */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROOM_CARDS.map((rc) => {
              const Icon = rc.icon;
              const meta = roomsMeta[rc.id] || {};
              const isDone = passport.completedRooms.includes(rc.id);
              return (
                <motion.button
                  key={rc.id}
                  type="button"
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleEnterRoom(rc.id)}
                  className="luxury-glass-gold flex flex-col justify-between rounded-3xl border border-champagne-300/35 p-5 text-left transition hover:border-champagne-300/70 hover:shadow-gold"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-champagne-300/40 bg-obsidian/70 text-champagne-200">
                        <Icon className="h-5 w-5" />
                      </span>
                      {isDone ? (
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-200 ring-1 ring-emerald-400/40">
                          Visited ✓
                        </span>
                      ) : (
                        <span className="rounded-full bg-champagne-300/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-champagne-300">
                          Open Wing
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3.5 font-display text-xl font-bold text-champagne-100">
                      {meta.title || rc.label}
                    </h3>
                  </div>
                  <span className="mt-4 text-xs font-bold uppercase tracking-wider text-champagne-300">
                    Enter Room →
                  </span>
                </motion.button>
              );
            })}

            {/* Grand Finale Hall Card */}
            <motion.button
              type="button"
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleEnterRoom('finale')}
              className={`luxury-glass-gold flex flex-col justify-between rounded-3xl border p-5 text-left transition ${
                finaleUnlocked
                  ? 'border-champagne-300/75 bg-gradient-to-br from-champagne-400/20 to-burgundy-900/75 shadow-gold'
                  : 'border-champagne-300/25 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-champagne-300/40 bg-obsidian/70 text-champagne-200">
                    {finaleUnlocked ? <Crown className="h-5 w-5" /> : <Lock className="h-4 w-4 text-amber-300" />}
                  </span>
                  <span className="rounded-full bg-champagne-300/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-champagne-200">
                    {finaleUnlocked ? 'Unlocked!' : `${completedCount}/5 Rooms`}
                  </span>
                </div>
                <h3 className="gold-gradient-text mt-3.5 font-display text-xl font-bold">
                  Grand Museum Finale
                </h3>
                <p className="mt-1 text-xs text-champagne-100/75">
                  All lights illuminate around the central sculpture &amp; giant cake!
                </p>
              </div>
              <span className="mt-4 text-xs font-bold uppercase tracking-wider text-champagne-200">
                {finaleUnlocked ? 'Enter Finale Hall ✨ →' : 'Visit All 5 Rooms First'}
              </span>
            </motion.button>
          </div>
        </div>
      ) : (
        /* ACTIVE LAZY-LOADED MUSEUM ROOM */
        <div className="space-y-5">
          <div className="luxury-glass flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-champagne-300/35 px-4 py-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setActiveRoom('entrance');
              }}
              className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold uppercase text-obsidian"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Museum Hall</span>
            </button>

            <div className="flex flex-wrap gap-1.5">
              {ROOM_CARDS.map((rc) => (
                <button
                  key={rc.id}
                  type="button"
                  onClick={() => handleEnterRoom(rc.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                    activeRoom === rc.id
                      ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                      : 'bg-obsidian/60 text-champagne-200/75 hover:text-champagne-100'
                  }`}
                >
                  {rc.label.split(' · ')[0]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleEnterRoom('finale')}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  activeRoom === 'finale'
                    ? 'gold-shimmer-btn text-obsidian'
                    : finaleUnlocked
                    ? 'bg-champagne-300/20 text-champagne-200'
                    : 'bg-obsidian/40 text-champagne-200/45'
                }`}
              >
                Finale
              </button>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="luxury-glass-gold flex h-64 items-center justify-center rounded-3xl text-sm text-champagne-200">
                Preparing Museum Wing...
              </div>
            }
          >
            {activeRoom === 'room1' && (
              <Room1Photo
                photos={photos}
                meta={roomsMeta.room1}
                hiddenExhibit={getExhibitAt('room1')}
                foundExhibitIds={passport.foundExhibits}
                reducedMotion={reducedMotion}
                onDiscoverExhibit={handleDiscoverExhibit}
              />
            )}
            {activeRoom === 'room2' && (
              <Room2Wishes
                herName={names.first}
                wishes={siteConfig?.wishes || []}
                meta={roomsMeta.room2}
                hiddenExhibit={getExhibitAt('room2')}
                foundExhibitIds={passport.foundExhibits}
                onDiscoverExhibit={handleDiscoverExhibit}
              />
            )}
            {activeRoom === 'room3' && (
              <Room3Inspiration
                quotes={siteConfig?.quotes || []}
                meta={roomsMeta.room3}
                hiddenExhibit={getExhibitAt('room3')}
                foundExhibitIds={passport.foundExhibits}
                onDiscoverExhibit={handleDiscoverExhibit}
              />
            )}
            {activeRoom === 'room4' && (
              <Room4Mystery
                herName={names.middle}
                mysteryBoxes={mysteryBoxes}
                meta={roomsMeta.room4}
                hiddenExhibit={getExhibitAt('room4')}
                foundExhibitIds={passport.foundExhibits}
                openedMysteryIds={passport.openedMysteryIds}
                enableConfetti={enableConfetti}
                reducedMotion={reducedMotion}
                onOpenMysteryBox={handleOpenMysteryBox}
                onDiscoverExhibit={handleDiscoverExhibit}
              />
            )}
            {activeRoom === 'room5' && (
              <Room5Celebration
                herName={names.middleLast}
                meta={roomsMeta.room5}
                giftNotes={siteConfig?.giftNotes || []}
                enableConfetti={enableConfetti}
                reducedMotion={reducedMotion}
                isMusicPlaying={isMusicPlaying}
                isMuted={isMuted}
                volume={volume}
                onToggleMusic={onToggleMusic}
                onToggleMute={onToggleMute}
                onVolumeChange={onVolumeChange}
                onOpenGift={handleOpenMysteryBox}
              />
            )}
            {activeRoom === 'finale' && (
              <MuseumFinaleRoom
                herName={herName}
                finaleMessage={siteConfig?.finaleMessage}
                enableConfetti={enableConfetti}
                reducedMotion={reducedMotion}
                onReturnLobby={() => setActiveRoom('entrance')}
                onReplay={() => setActiveRoom('room1')}
              />
            )}
          </Suspense>
        </div>
      )}

      {/* Museum Passport Modal */}
      <AnimatePresence>
        {passportOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPassportOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-obsidian/88 p-4 backdrop-blur-lg"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="luxury-glass-gold relative w-full max-w-xl rounded-[2rem] border border-champagne-300/60 p-7 text-center shadow-gold-lg sm:p-9"
            >
              <button
                type="button"
                onClick={() => setPassportOpen(false)}
                aria-label="Close Museum Passport"
                className="absolute right-4 top-4 rounded-full border border-champagne-300/35 bg-obsidian/70 p-2 text-champagne-200"
              >
                <X className="h-4 w-4" />
              </button>

              <Ticket className="mx-auto h-8 w-8 text-champagne-300" />
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.26em] text-champagne-300">
                Official Visitor Progress
              </p>
              <h3 className="gold-gradient-text mt-1 font-display text-3xl font-bold">
                {names.first}&apos;s Museum Passport
              </h3>

              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl border border-champagne-300/25 bg-obsidian/70 p-3">
                  <p className="text-2xl font-bold text-champagne-200">{completedCount}/5</p>
                  <p className="text-[10px] uppercase tracking-wider text-champagne-300/80">Rooms</p>
                </div>
                <div className="rounded-2xl border border-champagne-300/25 bg-obsidian/70 p-3">
                  <p className="text-2xl font-bold text-champagne-200">
                    {passport.foundExhibits.length}/{Math.max(5, hiddenExhibits.length)}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-champagne-300/80">Exhibits</p>
                </div>
                <div className="rounded-2xl border border-champagne-300/25 bg-obsidian/70 p-3">
                  <p className="text-2xl font-bold text-champagne-200">
                    {passport.openedMysteryIds.length}/{Math.max(5, mysteryBoxes.length)}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-champagne-300/80">Gifts</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-left text-xs ${
                      ach.done
                        ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                        : 'border-champagne-300/20 bg-obsidian/60 text-champagne-200/50'
                    }`}
                  >
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate font-semibold">{ach.name}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPassportOpen(false)}
                className="gold-shimmer-btn mt-6 rounded-full px-7 py-2.5 text-xs font-extrabold uppercase text-obsidian"
              >
                Continue Exploring Museum ✨
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden Exhibit Reveal Modal */}
      <MuseumExhibitModal
        exhibit={activeExhibit}
        herName={herName}
        onClose={() => setActiveExhibit(null)}
      />
    </section>
  );
}
