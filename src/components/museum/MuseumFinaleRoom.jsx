import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Home, RotateCcw, Sparkles } from 'lucide-react';
import ThreeMuseumHall from '../ThreeMuseumHall';
import ThreeCakeCanvas from '../ThreeCakeCanvas';
import { audioEngine } from '../../utils/audioEngine';

const ALL_LIT = [true, true, true, true, true];

export default function MuseumFinaleRoom({
  herName = 'Subham Smaranika Angel',
  finaleMessage = 'MAY YOUR LIFE ALWAYS BE FILLED WITH HAPPINESS, SUCCESS, ADVENTURE AND BEAUTIFUL MEMORIES.',
  enableConfetti = true,
  reducedMotion = false,
  onReturnLobby,
  onReplay,
}) {
  const [candles, setCandles] = useState(ALL_LIT);
  const allOut = candles.every((c) => !c);

  useEffect(() => {
    audioEngine.playCelebrationFanfare();
    if (!enableConfetti || reducedMotion) return undefined;

    const launch = () => {
      confetti({
        particleCount: 70,
        spread: 360,
        startVelocity: 29,
        gravity: 0.72,
        origin: { x: 0.16 + Math.random() * 0.68, y: 0.16 + Math.random() * 0.34 },
        colors: ['#e6c27a', '#fbf3e0', '#f472b6', '#ffffff'],
      });
    };
    const rainGold = () => {
      confetti({
        particleCount: 16,
        angle: 90,
        spread: 110,
        startVelocity: 15,
        gravity: 0.55,
        origin: { x: Math.random(), y: -0.05 },
        colors: ['#e6c27a', '#fde68a', '#fbf3e0'],
      });
    };
    launch();
    rainGold();
    const t1 = window.setInterval(launch, 1850);
    const t2 = window.setInterval(rainGold, 950);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, [enableConfetti, reducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
      className="luxury-glass-gold space-y-6 rounded-[2.2rem] border border-champagne-300/65 bg-gradient-to-b from-[#230e27]/95 to-obsidian/95 p-6 text-center shadow-gold-lg sm:p-10"
    >
      <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/45 bg-obsidian/75 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-champagne-300">
        <Sparkles className="h-3.5 w-3.5" />
        <span>All Museum Lights Illuminated · Grand Museum Finale</span>
      </span>

      {/* Central Hall Illuminated 3D Sculpture */}
      <div className="overflow-hidden rounded-3xl border border-champagne-300/40 bg-[#09040e]">
        <ThreeMuseumHall
          herName={herName}
          doorsOpen
          allLightsBright
          reducedMotion={reducedMotion}
        />
      </div>

      <h3 className="gold-gradient-text font-display text-3xl font-bold uppercase sm:text-5xl">
        HAPPY BIRTHDAY, {herName.toUpperCase()}!
      </h3>

      <div className="mx-auto max-w-2xl rounded-3xl border border-champagne-300/35 bg-obsidian/70 p-6">
        <p className="font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
          &ldquo;{finaleMessage}&rdquo;
        </p>
      </div>

      <ThreeCakeCanvas
        compact
        cameraZoom={!allOut}
        litCandles={candles}
        onToggleCandle={(idx) => setCandles((prev) => prev.map((v, i) => (i === idx ? false : v)))}
        reducedMotion={reducedMotion}
      />

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!allOut ? (
          <button
            type="button"
            onClick={() => {
              audioEngine.playCandleBlow();
              setCandles([false, false, false, false, false]);
            }}
            className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold uppercase text-obsidian"
          >
            <Flame className="h-4 w-4" />
            <span>Make Final Museum Wish</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCandles(ALL_LIT)}
            className="rounded-full border border-champagne-300/35 px-5 py-2.5 text-xs font-semibold text-champagne-200"
          >
            Relight Candles
          </button>
        )}

        <button
          type="button"
          onClick={onReplay}
          className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-xs font-extrabold uppercase text-obsidian"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Replay Museum</span>
        </button>

        <button
          type="button"
          onClick={onReturnLobby}
          className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 px-6 py-3 text-xs font-bold uppercase text-champagne-100"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Return to Entrance Hall</span>
        </button>
      </div>
    </motion.div>
  );
}
