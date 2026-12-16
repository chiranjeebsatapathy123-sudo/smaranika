import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowLeft, Check, Crown, KeyRound, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

export function SecretRoomPortalButton({ room, isFound, onEnterRoom }) {
  return (
    <motion.button
      type="button"
      onClick={(e) => {
        audioEngine.playSecretReveal();
        onEnterRoom(room, e);
      }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      className={`group relative inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-wider transition ${
        isFound
          ? 'border-emerald-400/55 bg-emerald-950/60 text-emerald-200'
          : 'border-amber-300/60 bg-gradient-to-r from-burgundy-900/85 to-royal-900/85 text-champagne-100 shadow-[0_0_24px_rgba(230,194,122,0.35)] hover:border-champagne-200'
      }`}
    >
      {!isFound && (
        <span aria-hidden="true" className="flex h-2 w-2 rounded-full bg-amber-300 animate-ping" />
      )}
      {isFound ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <KeyRound className="h-3.5 w-3.5 text-amber-300" />}
      <span>{isFound ? `Revisit ${room.title}` : `Enter Secret Room · ${room.title}`}</span>
    </motion.button>
  );
}

function RoomAnimationStage({ styleType, pulseKey }) {
  if (styleType === 'butterflies') {
    return (
      <div className="relative mx-auto flex h-36 w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl border border-pink-300/30 bg-obsidian/65">
        {[-55, 0, 55].map((offset, idx) => (
          <motion.div
            key={`bf-${idx}-${pulseKey}`}
            animate={{
              y: [0, -14, 0],
              rotateY: [-35, 35, -35],
              scale: [1, 1.12, 1],
            }}
            transition={{ duration: 1.8 + idx * 0.3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ x: offset }}
            className="text-3xl drop-shadow-[0_0_12px_rgba(244,114,182,0.75)]"
          >
            🦋
          </motion.div>
        ))}
      </div>
    );
  }

  if (styleType === 'prism') {
    return (
      <div className="relative mx-auto flex h-36 w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl border border-emerald-300/30 bg-obsidian/65">
        <motion.div
          key={`prism-${pulseKey}`}
          animate={{ rotate: [0, 360], scale: [1, 1.16, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="h-20 w-20 rotate-45 rounded-2xl border-2 border-emerald-300/80 bg-gradient-to-br from-emerald-400/35 via-champagne-300/30 to-royal-500/40 shadow-[0_0_35px_rgba(52,211,153,0.45)]"
        />
      </div>
    );
  }

  if (styleType === 'balloons') {
    return (
      <div className="relative mx-auto flex h-36 w-full max-w-xs items-end justify-center gap-5 overflow-hidden rounded-2xl border border-rosepetal-300/30 bg-obsidian/65 pb-4">
        {['#e6c27a', '#f472b6', '#a855f7'].map((col, idx) => (
          <motion.div
            key={`bal-${idx}-${pulseKey}`}
            animate={{ y: [0, -28, 0] }}
            transition={{ duration: 2.2 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center"
          >
            <div className="h-12 w-10 rounded-full border border-white/40 shadow-gold" style={{ background: col }} />
            <div className="h-6 w-px bg-champagne-200/70" />
          </motion.div>
        ))}
      </div>
    );
  }

  // Default / rings / cosmic dust animation
  return (
    <div className="relative mx-auto flex h-36 w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl border border-champagne-300/30 bg-obsidian/65">
      <motion.div
        key={`ring-${pulseKey}`}
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-dashed border-champagne-300/70"
      >
        <motion.div
          animate={{ rotate: -360, scale: [1, 1.15, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/80 bg-champagne-300/20 shadow-gold"
        >
          <Sparkles className="h-6 w-6 text-champagne-200" />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function SecretRoomModal({
  room,
  herName = 'Subham Smaranika Angel',
  foundCount,
  totalCount = 5,
  enableConfetti = true,
  onClose,
}) {
  const [pulseKey, setPulseKey] = useState(0);
  const [surpriseTriggered, setSurpriseTriggered] = useState(false);

  const handleRoomSurprise = () => {
    audioEngine.playCelebrationFanfare();
    setPulseKey((k) => k + 1);
    setSurpriseTriggered(true);
    if (enableConfetti) {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.55 },
        colors: ['#e6c27a', '#f7e6b7', '#f472b6', '#34d399'],
      });
    }
  };

  return (
    <AnimatePresence>
      {room && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="luxury-glass-gold relative w-full max-w-xl overflow-hidden rounded-[2.2rem] border border-champagne-300/60 bg-gradient-to-b from-[#1e0a24]/95 to-obsidian/95 p-7 text-center shadow-gold-lg sm:p-10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close secret room"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/70 text-champagne-200 hover:border-champagne-300"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-burgundy-950/80 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-champagne-300">
              <KeyRound className="h-3 w-3" />
              <span>{room.badge}</span>
            </span>

            <h3 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-4xl">
              {room.title}
            </h3>

            <div className="mt-5">
              <RoomAnimationStage styleType={room.animationStyle} pulseKey={pulseKey} />
            </div>

            <p className="mt-6 font-display text-xl italic leading-relaxed text-champagne-100">
              &ldquo;{room.message}&rdquo;
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-champagne-300/80">
              Dedicated to {herName}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-champagne-300/20 pt-6">
              <button
                type="button"
                onClick={handleRoomSurprise}
                className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
              >
                <Sparkles className="h-4 w-4" />
                <span>{room.interactionLabel || 'Trigger Room Magic'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-full border border-champagne-300/40 bg-obsidian/75 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-champagne-100 hover:border-champagne-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to World ({foundCount}/{totalCount})</span>
              </button>
            </div>

            {surpriseTriggered && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 text-xs font-semibold text-emerald-300"
              >
                Secret Room Magic Activated ✨
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SecretRoomsTrackerBanner({
  rooms = [],
  discoveredRooms = [],
  onEnterRoom,
  onUnlockFinale,
}) {
  const allFound = rooms.length > 0 && discoveredRooms.length >= rooms.length;

  return (
    <div id="secret-rooms" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="luxury-glass-gold rounded-[2rem] border border-champagne-300/35 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
              Hidden Rooms Discovery ({discoveredRooms.length} / {rooms.length})
            </p>
            <h3 className="gold-gradient-text mt-1 font-display text-2xl font-bold sm:text-3xl">
              Five Secret Birthday Rooms
            </h3>
            <p className="mt-1 text-xs text-champagne-100/75 sm:text-sm">
              Step inside all five secret chambers hidden across the website to unlock the Grand Cinema Finale!
            </p>
          </div>

          {allFound && (
            <button
              type="button"
              onClick={onUnlockFinale}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              <Crown className="h-4 w-4" />
              <span>Enter Unlocked Grand Finale ✨</span>
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {rooms.map((room) => (
            <SecretRoomPortalButton
              key={room.id}
              room={room}
              isFound={discoveredRooms.includes(room.id)}
              onEnterRoom={onEnterRoom}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
