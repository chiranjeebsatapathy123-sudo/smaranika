import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Home, RotateCcw, Sparkles } from 'lucide-react';
import ThreeOpeningScene from '../ThreeOpeningScene';
import ThreeCakeCanvas from '../ThreeCakeCanvas';
import { audioEngine } from '../../utils/audioEngine';

const ALL_LIT = [true, true, true, true, true];

export default function TimeMachineFinale({
  herName = 'Subham Smaranika Angel',
  finaleMessage = 'MAY YOUR LIFE ALWAYS BE FILLED WITH HAPPINESS, SUCCESS, ADVENTURE AND BEAUTIFUL MEMORIES.',
  enableConfetti = true,
  reducedMotion = false,
  onReturnHub,
  onReplayEntireExperience,
}) {
  const [candles, setCandles] = useState(ALL_LIT);
  const [fireworksActive, setFireworksActive] = useState(true);
  const allOut = candles.every((c) => !c);

  useEffect(() => {
    if (!fireworksActive || !enableConfetti || reducedMotion) return undefined;
    const shoot = () => {
      confetti({
        particleCount: 80,
        spread: 360,
        startVelocity: 29,
        gravity: 0.7,
        origin: { x: 0.14 + Math.random() * 0.72, y: 0.16 + Math.random() * 0.36 },
        colors: ['#e6c27a', '#38bdf8', '#fbf3e0', '#f472b6', '#ffffff'],
      });
    };
    shoot();
    const timer = window.setInterval(shoot, 1800);
    return () => clearInterval(timer);
  }, [fireworksActive, enableConfetti, reducedMotion]);

  const handleBlowAll = () => {
    audioEngine.playCandleBlow();
    audioEngine.playCelebrationFanfare();
    setCandles([false, false, false, false, false]);
    setFireworksActive(true);
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 150,
        spread: 115,
        origin: { y: 0.55 },
        colors: ['#e6c27a', '#38bdf8', '#fbf3e0', '#f472b6'],
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
      className="luxury-glass-gold relative overflow-hidden rounded-[2.4rem] border border-champagne-300/60 bg-gradient-to-b from-[#070516]/95 via-[#190823]/95 to-[#06030d]/95 px-5 py-10 text-center shadow-gold-lg sm:px-12 sm:py-14"
    >
      {/* 3D Particle Formation + Metallic Typography for SUBHAM SMARANIKA ANGEL */}
      <div className="relative h-56 w-full overflow-hidden rounded-3xl border border-champagne-300/40 bg-[#04020a] shadow-[0_0_55px_rgba(230,194,122,0.3)] sm:h-72">
        <ThreeOpeningScene
          enabled={!reducedMotion}
          formNameText={herName}
          showNameFormation
          embedded
        />
      </div>

      {/* Metallic 3D Display Typography */}
      <motion.h2
        animate={reducedMotion ? {} : { rotateY: [-3, 3, -3] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          transformStyle: 'preserve-3d',
          textShadow: '0 4px 0 rgba(184,137,58,0.5), 0 12px 35px rgba(230,194,122,0.5)',
        }}
        className="gold-gradient-text mt-7 font-display text-3xl font-bold uppercase tracking-wide sm:text-6xl"
      >
        {herName.toUpperCase()}
      </motion.h2>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-sky-300 sm:text-sm">
        HAPPY BIRTHDAY CELEBRATION FINALE
      </p>

      <div className="mx-auto mt-6 max-w-2xl rounded-3xl border border-champagne-300/35 bg-obsidian/70 px-6 py-5">
        <p className="font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
          &ldquo;{finaleMessage}&rdquo;
        </p>
      </div>

      {/* Giant 3D Cake in Time Machine Finale */}
      <div className="mt-7 flex flex-col items-center">
        <ThreeCakeCanvas
          cameraZoom={!allOut}
          reducedMotion={reducedMotion}
          litCandles={candles}
          onToggleCandle={(idx) =>
            setCandles((prev) => prev.map((v, i) => (i === idx ? false : v)))
          }
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {!allOut ? (
            <button
              type="button"
              onClick={handleBlowAll}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              <Flame className="h-4 w-4" />
              <span>Blow Out Final Candles ✨</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCandles(ALL_LIT)}
              className="rounded-full border border-champagne-300/40 bg-obsidian/70 px-6 py-3 text-xs font-bold uppercase text-champagne-200"
            >
              Relight Candles
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              audioEngine.playCelebrationFanfare();
              setFireworksActive((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-sky-300/45 bg-obsidian/70 px-6 py-3 text-xs font-bold uppercase text-sky-200"
          >
            <Sparkles className="h-4 w-4" />
            <span>{fireworksActive ? 'Pause Fireworks' : 'Launch Fireworks'}</span>
          </button>
        </div>
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-4 border-t border-champagne-300/20 pt-7">
        <button
          type="button"
          onClick={onReplayEntireExperience}
          className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Replay Entire Experience</span>
        </button>

        <button
          type="button"
          onClick={onReturnHub}
          className="inline-flex items-center gap-2 rounded-full border border-champagne-300/40 bg-obsidian/75 px-7 py-3 text-xs font-bold uppercase tracking-wider text-champagne-100 hover:border-champagne-300"
        >
          <Home className="h-4 w-4" />
          <span>Return to Time Destinations</span>
        </button>
      </div>
    </motion.div>
  );
}
