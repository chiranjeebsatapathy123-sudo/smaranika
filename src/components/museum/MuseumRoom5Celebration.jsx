import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Gift, Music, PartyPopper, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import ThreeCakeCanvas from '../ThreeCakeCanvas';
import { audioEngine } from '../../utils/audioEngine';

const ALL_LIT = [true, true, true, true, true];
const BALLOON_COLORS = ['#e6c27a', '#f472b6', '#a855f7', '#34d399'];

export default function MuseumRoom5Celebration({
  herName = 'Subham Smaranika Angel',
  meta = {},
  giftNotes = [],
  enableConfetti = true,
  reducedMotion = false,
  isMusicPlaying = false,
  isMuted = false,
  volume = 0.45,
  onToggleMusic,
  onToggleMute,
  onVolumeChange,
  onOpenGift,
}) {
  const [candles, setCandles] = useState(ALL_LIT);
  const [balloons, setBalloons] = useState([]);
  const [giftOpened, setGiftOpened] = useState(false);

  const allOut = candles.every((c) => !c);

  const fireConfetti = () => {
    audioEngine.playCelebrationFanfare();
    if (!enableConfetti || reducedMotion) return;
    confetti({ particleCount: 95, spread: 85, origin: { y: 0.6 } });
  };

  const launchFireworks = () => {
    audioEngine.playCelebrationFanfare();
    if (!enableConfetti || reducedMotion) return;
    for (let i = 0; i < 3; i += 1) {
      window.setTimeout(() => {
        confetti({
          particleCount: 75,
          spread: 360,
          startVelocity: 28,
          gravity: 0.72,
          origin: { x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.3 },
          colors: ['#e6c27a', '#fbf3e0', '#f472b6', '#a855f7'],
        });
      }, i * 240);
    }
  };

  const releaseBalloons = () => {
    audioEngine.playWishSparkle();
    const batch = Array.from({ length: 10 }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      left: `${8 + Math.random() * 84}%`,
      color: BALLOON_COLORS[idx % BALLOON_COLORS.length],
    }));
    setBalloons((prev) => [...prev.slice(-14), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setBalloons((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 4500);
  };

  return (
    <div className="luxury-glass-gold relative space-y-6 overflow-hidden rounded-[2rem] border border-champagne-300/45 p-6 text-center sm:p-8">
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        {balloons.map((b) => (
          <motion.div
            key={b.id}
            initial={{ y: '105vh', opacity: 0.95 }}
            animate={{ y: '-20vh', opacity: [0.95, 1, 0] }}
            transition={{ duration: 4.2, ease: 'easeOut' }}
            style={{ left: b.left }}
            className="absolute"
          >
            <div className="h-14 w-11 rounded-full border border-white/40 shadow-gold" style={{ background: b.color }} />
            <div className="mx-auto h-6 w-px bg-champagne-200/70" />
          </motion.div>
        ))}
      </div>

      <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">
        Room 5 · Grand Celebration Exhibition
      </span>
      <h3 className="gold-gradient-text font-display text-3xl font-bold sm:text-4xl">
        {meta.title || 'The Celebration Hall'}
      </h3>

      {/* Giant 3D Cake */}
      <ThreeCakeCanvas
        litCandles={candles}
        onToggleCandle={(idx) => setCandles((prev) => prev.map((v, i) => (i === idx ? false : v)))}
        reducedMotion={reducedMotion}
      />

      {/* Controls: Candles, Balloons, Gift Box, Confetti, Fireworks */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {!allOut ? (
          <button
            type="button"
            onClick={() => {
              audioEngine.playCandleBlow();
              setCandles([false, false, false, false, false]);
              fireConfetti();
            }}
            className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold text-obsidian"
          >
            <Flame className="h-4 w-4" />
            <span>Blow Out Candles</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCandles(ALL_LIT)}
            className="rounded-full border border-champagne-300/35 px-5 py-2.5 text-xs font-semibold text-champagne-200"
          >
            <RotateCcw className="mr-1 inline h-3.5 w-3.5" /> Relight
          </button>
        )}

        <button
          type="button"
          onClick={releaseBalloons}
          className="rounded-full border border-pink-300/40 bg-burgundy-900/70 px-5 py-2.5 text-xs font-bold text-champagne-100"
        >
          🎈 Balloons
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playGiftUnwrap();
            setGiftOpened(true);
            onOpenGift?.('room5-gift');
            fireConfetti();
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-5 py-2.5 text-xs font-bold text-champagne-100"
        >
          <Gift className="h-3.5 w-3.5 text-champagne-300" />
          <span>Open Hall Gift</span>
        </button>

        <button
          type="button"
          onClick={fireConfetti}
          className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-5 py-2.5 text-xs font-bold text-champagne-100"
        >
          <PartyPopper className="h-3.5 w-3.5 text-champagne-300" />
          <span>Confetti</span>
        </button>

        <button
          type="button"
          onClick={launchFireworks}
          className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold text-obsidian"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Fireworks</span>
        </button>
      </div>

      {giftOpened && (
        <p className="mx-auto max-w-xl rounded-2xl border border-champagne-300/35 bg-obsidian/70 p-4 font-display text-lg italic text-champagne-100">
          &ldquo;{giftNotes[0] || `Happy Birthday, ${herName}!`}&rdquo;
        </p>
      )}

      {/* Room 5 Birthday Music Controls */}
      <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-3 rounded-2xl border border-champagne-300/25 bg-obsidian/70 px-4 py-3 text-xs">
        <button
          type="button"
          onClick={onToggleMusic}
          className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 px-3.5 py-1.5 font-semibold text-champagne-100"
        >
          <Music className="h-3.5 w-3.5 text-champagne-300" />
          <span>{isMusicPlaying ? 'Pause Music' : 'Play Birthday Music'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label="Toggle Mute"
          className="rounded-full border border-champagne-300/35 p-1.5 text-champagne-200"
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5 text-rosepetal-300" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => onVolumeChange?.(Number(e.target.value))}
          aria-label="Music volume"
          className="w-24 accent-champagne-300"
        />
      </div>
    </div>
  );
}
