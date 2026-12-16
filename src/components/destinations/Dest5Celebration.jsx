import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Crown, Flame, PartyPopper, RotateCcw, Sparkles } from 'lucide-react';
import ThreeCakeCanvas from '../ThreeCakeCanvas';
import { audioEngine } from '../../utils/audioEngine';

const ALL_LIT = [true, true, true, true, true];

export default function Dest5Celebration({
  herName = 'Subham Smaranika Angel',
  meta = {},
  enableConfetti = true,
  reducedMotion = false,
  onEnsureMusicPlaying,
  onOpenTimeFinale,
}) {
  const [candles, setCandles] = useState(ALL_LIT);
  const allOut = candles.every((c) => !c);

  const launchFireworks = () => {
    audioEngine.playCelebrationFanfare();
    onEnsureMusicPlaying?.();
    if (!enableConfetti || reducedMotion) return;
    for (let i = 0; i < 3; i += 1) {
      window.setTimeout(() => {
        confetti({
          particleCount: 80,
          spread: 360,
          startVelocity: 28,
          gravity: 0.72,
          origin: { x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.3 },
          colors: ['#e6c27a', '#38bdf8', '#f472b6', '#ffffff'],
        });
      }, i * 260);
    }
  };

  const blowAll = () => {
    audioEngine.playCandleBlow();
    setCandles([false, false, false, false, false]);
    launchFireworks();
  };

  return (
    <div className="luxury-glass-gold space-y-6 rounded-[2rem] border border-champagne-300/45 bg-gradient-to-b from-[#2b0f26]/90 to-obsidian/95 p-6 text-center sm:p-10">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">
        <PartyPopper className="h-3.5 w-3.5" />
        <span>{meta.title || 'Destination 5 — The World of Celebration'}</span>
      </span>

      <h3 className="gold-gradient-text font-display text-3xl font-bold sm:text-5xl">
        HAPPY BIRTHDAY, {herName.toUpperCase()}!
      </h3>
      <p className="mx-auto max-w-xl text-xs text-champagne-100/75 sm:text-sm">
        {meta.subtitle || 'Blow out the interactive 3D candles, launch fireworks, and enter the grand time celebration!'}
      </p>

      <ThreeCakeCanvas
        litCandles={candles}
        onToggleCandle={(idx) =>
          setCandles((prev) => prev.map((v, i) => (i === idx ? false : v)))
        }
        reducedMotion={reducedMotion}
      />

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!allOut ? (
          <button
            type="button"
            onClick={blowAll}
            className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
          >
            <Flame className="h-4 w-4" />
            <span>Blow Out Candles ✨</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCandles(ALL_LIT)}
            className="rounded-full border border-champagne-300/40 px-6 py-3 text-xs font-bold uppercase text-champagne-200"
          >
            <RotateCcw className="mr-1.5 inline h-3.5 w-3.5" />
            Relight Candles
          </button>
        )}

        <button
          type="button"
          onClick={launchFireworks}
          className="inline-flex items-center gap-2 rounded-full border border-sky-300/45 bg-obsidian/70 px-6 py-3 text-xs font-bold uppercase tracking-wider text-sky-200 hover:border-sky-300"
        >
          <Sparkles className="h-4 w-4" />
          <span>Fireworks &amp; Confetti</span>
        </button>

        <button
          type="button"
          onClick={onOpenTimeFinale}
          className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
        >
          <Crown className="h-4 w-4" />
          <span>Final Birthday Celebration ✨</span>
        </button>
      </div>
    </div>
  );
}
