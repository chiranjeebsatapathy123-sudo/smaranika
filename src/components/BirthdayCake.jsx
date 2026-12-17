import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Mic, MicOff, RotateCcw, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const ThreeCakeCanvas = lazy(() => import('./ThreeCakeCanvas'));

const INITIAL_CANDLES = [true, true, true, true, true];

const CAKE_BALLOONS = [
  { id: 'cb1', left: '12%', color: '#e6c27a', delay: 0 },
  { id: 'cb2', left: '28%', color: '#d95384', delay: 0.25 },
  { id: 'cb3', left: '52%', color: '#7a2fa0', delay: 0.15 },
  { id: 'cb4', left: '72%', color: '#e6c27a', delay: 0.35 },
  { id: 'cb5', left: '88%', color: '#f08db0', delay: 0.2 },
];

export default function BirthdayCake({
  herName = 'Subham Smaranika Angel',
  onEnsureMusicPlaying,
  enableConfetti = true,
  reducedMotion = false,
}) {
  const [litCandles, setLitCandles] = useState(INITIAL_CANDLES);
  const [celebrating, setCelebrating] = useState(false);
  const [countdownNum, setCountdownNum] = useState(null); // 3 | 2 | 1 | null
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');

  const countdownTimerRef = useRef(null);
  const micStreamRef = useRef(null);
  const micCtxRef = useRef(null);
  const micRafRef = useRef(0);

  const micSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia);

  const allOut = litCandles.every((v) => !v);

  const stopMicrophone = useCallback(() => {
    if (micRafRef.current) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = 0;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearTimeout(countdownTimerRef.current);
      stopMicrophone();
    };
  }, [stopMicrophone]);

  const triggerWishCelebration = useCallback(() => {
    stopMicrophone();
    setCelebrating(true);
    audioEngine.playCandleBlow();
    onEnsureMusicPlaying?.();

    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 85,
        spread: 80,
        origin: { y: 0.62 },
        colors: ['#e6c27a', '#fbf3e0', '#d95384', '#f8c3d4'],
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0.15, y: 0.7 },
          colors: ['#e6c27a', '#f8c3d4', '#fbf3e0'],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 0.85, y: 0.7 },
          colors: ['#e6c27a', '#d95384', '#fbf3e0'],
        });
      }, 300);
    }
  }, [enableConfetti, onEnsureMusicPlaying, reducedMotion, stopMicrophone]);

  const extinguishAllNow = useCallback(() => {
    setCountdownNum(null);
    setLitCandles([false, false, false, false, false]);
    triggerWishCelebration();
  }, [triggerWishCelebration]);

  // 3, 2, 1 gentle countdown before candles extinguish
  const handleMakeYourWish = () => {
    if (allOut || countdownNum !== null) return;
    audioEngine.playSoftClick();
    onEnsureMusicPlaying?.();

    if (reducedMotion) {
      extinguishAllNow();
      return;
    }

    setCountdownNum(3);
    countdownTimerRef.current = window.setTimeout(() => {
      setCountdownNum(2);
      countdownTimerRef.current = window.setTimeout(() => {
        setCountdownNum(1);
        countdownTimerRef.current = window.setTimeout(() => {
          extinguishAllNow();
        }, 650);
      }, 650);
    }, 650);
  };

  const handleToggleSingleCandle = (idx) => {
    if (countdownNum !== null) return;
    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = prev.map((val, i) => (i === idx ? false : val));
      if (next.every((v) => !v)) {
        triggerWishCelebration();
      } else {
        audioEngine.playSoftClick();
      }
      return next;
    });
  };

  const handleToggleMicrophone = async () => {
    setMicError('');
    if (micActive) {
      stopMicrophone();
      return;
    }
    if (!micSupported) {
      setMicError('Microphone is unavailable in this browser—simply tap the button instead!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      micStreamRef.current = stream;
      micCtxRef.current = ctx;
      setMicActive(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const listen = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) sum += data[i];
        const avg = sum / data.length;
        if (avg > 56) {
          extinguishAllNow();
          return;
        }
        micRafRef.current = requestAnimationFrame(listen);
      };
      micRafRef.current = requestAnimationFrame(listen);
    } catch {
      setMicError('Microphone permission not granted—click "Make Your Wish ✨" anytime.');
      stopMicrophone();
    }
  };

  const handleMakeAnotherWish = () => {
    if (countdownTimerRef.current) clearTimeout(countdownTimerRef.current);
    setCountdownNum(null);
    audioEngine.playWishSparkle();
    setLitCandles(INITIAL_CANDLES);
    setCelebrating(false);
  };

  return (
    <section
      id="cake"
      className="relative mx-auto max-w-4xl overflow-hidden px-5 py-20 sm:py-28"
    >
      {/* Subtle Golden Light Rays behind Cake Chapter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 opacity-70 blur-3xl"
        style={{
          background:
            'conic-gradient(from 168deg at 50% 10%, transparent 0deg, rgba(230,194,122,0.14) 22deg, transparent 48deg, rgba(107,20,52,0.18) 65deg, transparent 90deg)',
        }}
      />

      {/* Celebratory rising balloons when candles are blown out */}
      <AnimatePresence>
        {celebrating && !reducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {CAKE_BALLOONS.map((b) => (
              <motion.div
                key={b.id}
                initial={{ y: '95%', opacity: 0 }}
                animate={{ y: '-25%', opacity: [0, 1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 4.5, delay: b.delay, ease: 'easeOut' }}
                style={{ left: b.left }}
                className="absolute flex flex-col items-center"
              >
                <div
                  className="h-16 w-12 rounded-full border border-white/25 shadow-lg"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), ${b.color})`,
                  }}
                />
                <div className="h-12 w-px bg-champagne-200/60" />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Grand Celebration Introduction */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/70 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AND NOW... LET THE CELEBRATION BEGIN!</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Make a Wish, {herName}!
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/80 sm:text-base">
          Drag smoothly around the 3D cake, tap any golden candle, or press &ldquo;Make Your Wish ✨&rdquo; to start the celebration countdown.
        </p>
      </motion.div>

      <div className="luxury-glass-gold relative mt-10 flex flex-col items-center rounded-[2rem] bg-gradient-to-b from-burgundy-950/90 via-[#190719]/90 to-obsidian/95 px-5 py-8 sm:px-10 sm:py-12">
        <div className="relative flex w-full items-center justify-center">
          <Suspense
            fallback={
              <div className="flex h-[300px] w-full max-w-[440px] items-center justify-center text-xs uppercase tracking-widest text-champagne-300/70 sm:h-[360px]">
                Preparing 3D Birthday Cake...
              </div>
            }
          >
            <ThreeCakeCanvas
              litCandles={litCandles}
              onToggleCandle={handleToggleSingleCandle}
              reducedMotion={reducedMotion}
              cameraZoom={countdownNum !== null || celebrating}
            />
          </Suspense>

          {/* 3 - 2 - 1 Gentle Countdown Overlay */}
          <AnimatePresence mode="wait">
            {countdownNum !== null && (
              <motion.div
                key={`cd-${countdownNum}`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1.05 }}
                exit={{ opacity: 0, scale: 1.3 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
              >
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-champagne-300/75 bg-obsidian/80 shadow-gold-lg backdrop-blur-md">
                  <span className="gold-gradient-text font-display text-5xl font-bold">
                    {countdownNum}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Accessible candle buttons */}
        <div className="mt-2 flex items-center justify-center gap-2">
          {litCandles.map((isLit, idx) => (
            <button
              key={`cbtn-${idx}`}
              type="button"
              disabled={countdownNum !== null}
              onClick={() => handleToggleSingleCandle(idx)}
              aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} out`}
              className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs transition ${
                isLit
                  ? 'border-amber-300/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35'
                  : 'border-champagne-300/20 bg-obsidian/50 text-champagne-200/40'
              }`}
            >
              🕯️
            </button>
          ))}
        </div>

        {/* Post-blow Birthday Message & Name */}
        <AnimatePresence mode="wait">
          {allOut ? (
            <motion.div
              key="wish-granted"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-6 text-center"
            >
              <p className="gold-gradient-text font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                HAPPY BIRTHDAY, {herName.toUpperCase()}!
              </p>
              <p className="mt-1.5 font-display text-xl italic text-champagne-100">
                May all your brightest wishes come true! ✨
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="candles-lit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-6 text-xs uppercase tracking-[0.2em] text-champagne-200/80"
            >
              {countdownNum !== null
                ? 'Close your eyes and make a wish...'
                : `${litCandles.filter(Boolean).length} of ${INITIAL_CANDLES.length} golden candles glowing`}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Primary Action & Optional Mic Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!allOut ? (
            <>
              <motion.button
                type="button"
                disabled={countdownNum !== null}
                onClick={handleMakeYourWish}
                whileHover={reducedMotion || countdownNum !== null ? {} : { scale: 1.04, boxShadow: '0 0 42px rgba(230, 194, 122, 0.5)' }}
                whileTap={reducedMotion || countdownNum !== null ? {} : { scale: 0.96 }}
                className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold tracking-[0.12em] text-obsidian shadow-gold disabled:opacity-75"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {countdownNum !== null
                    ? `Making a Wish (${countdownNum})...`
                    : 'Make Your Wish ✨'}
                </span>
              </motion.button>

              {micSupported && (
                <button
                  type="button"
                  disabled={countdownNum !== null}
                  onClick={handleToggleMicrophone}
                  aria-label={micActive ? 'Stop microphone listening' : 'Optionally use microphone to blow out candles'}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-xs font-semibold transition ${
                    micActive
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-champagne-300/30 bg-obsidian/60 text-champagne-200 hover:border-champagne-300'
                  }`}
                >
                  {micActive ? <Mic className="h-4 w-4 animate-pulse" /> : <MicOff className="h-4 w-4 text-champagne-300" />}
                  <span>{micActive ? 'Listening... Blow Gently' : 'Use Mic (Optional)'}</span>
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={handleMakeAnotherWish}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.16em] text-obsidian shadow-gold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Make Another Wish</span>
            </button>
          )}
        </div>

        {micError && (
          <p className="mt-3 text-xs text-rosepetal-300/90" role="status">
            {micError}
          </p>
        )}
      </div>
    </section>
  );
}
