import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronDown, Sparkles, X } from 'lucide-react';
import NameReveal from './NameReveal';
import { audioEngine } from '../utils/audioEngine';

const BALLOONS = [
  { id: 'b1', left: '7%', color: '#6b1434', glow: 'rgba(107, 20, 52, 0.5)', delay: 0, dur: 11 },
  { id: 'b2', left: '18%', color: '#d4a650', glow: 'rgba(212, 166, 80, 0.5)', delay: 1.5, dur: 13 },
  { id: 'b3', left: '80%', color: '#551c78', glow: 'rgba(85, 28, 120, 0.5)', delay: 0.8, dur: 12 },
  { id: 'b4', left: '91%', color: '#d95384', glow: 'rgba(217, 83, 132, 0.5)', delay: 2.2, dur: 14 },
];

function computeCountdown(targetDateStr) {
  if (!targetDateStr) return null;
  const target = new Date(`${targetDateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();

  const isSameDay =
    now.getFullYear() === target.getFullYear() &&
    now.getMonth() === target.getMonth() &&
    now.getDate() === target.getDate();

  if (isSameDay) {
    return { isToday: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  let diff = target.getTime() - now.getTime();
  if (diff < 0) {
    return { isPassed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  diff -= days * 1000 * 60 * 60 * 24;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  diff -= hours * 1000 * 60 * 60;
  const minutes = Math.floor(diff / (1000 * 60));
  diff -= minutes * 1000 * 60;
  const seconds = Math.floor(diff / 1000);

  return { isToday: false, isPassed: false, days, hours, minutes, seconds };
}

export default function BirthdayHero({
  herName,
  subtitle,
  birthdayDate,
  enableConfetti = true,
  wishes = [],
  reducedMotion = false,
  onScrollToWishes,
  secretNode,
}) {
  const [tick, setTick] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [balloonWish, setBalloonWish] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!enableConfetti) return undefined;
    const burst = window.setTimeout(() => {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.55 },
        colors: ['#e6c27a', '#fbf3e0', '#d95384', '#551c78', '#6b1434'],
      });
    }, 350);
    return () => clearTimeout(burst);
  }, [enableConfetti]);

  const countdown = useMemo(() => {
    void tick;
    return computeCountdown(birthdayDate);
  }, [birthdayDate, tick]);

  const fireCelebrateConfetti = () => {
    confetti({
      particleCount: 75,
      angle: 60,
      spread: 60,
      origin: { x: 0.15, y: 0.65 },
      colors: ['#e6c27a', '#f8c3d4', '#fbf3e0', '#d95384'],
    });
    confetti({
      particleCount: 75,
      angle: 120,
      spread: 60,
      origin: { x: 0.85, y: 0.65 },
      colors: ['#e6c27a', '#f8c3d4', '#fbf3e0', '#551c78'],
    });
  };

  return (
    <section
      id="hero"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setParallax({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 18,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 14,
        });
      }}
      className="relative flex min-h-[94vh] w-full flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-28 text-center"
    >
      {/* Golden Light Rays */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.5}px, 0)`,
          background:
            'conic-gradient(from 165deg at 50% 10%, transparent 0deg, rgba(230,194,122,0.14) 18deg, transparent 36deg, rgba(248,195,212,0.09) 55deg, transparent 78deg)',
        }}
        className="pointer-events-none absolute -top-24 left-1/2 h-[640px] w-[960px] -translate-x-1/2 blur-2xl transition-transform duration-300"
      />

      {/* Clickable Floating Balloons (reveal a wish on click!) */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {!reducedMotion &&
          BALLOONS.map((b, idx) => (
            <motion.button
              key={b.id}
              type="button"
              aria-label="Tap floating balloon to reveal a birthday wish"
              onClick={() => {
                audioEngine.playWishSparkle();
                if (enableConfetti) {
                  confetti({
                    particleCount: 35,
                    spread: 55,
                    origin: { y: 0.45 },
                    colors: ['#e6c27a', '#f8c3d4', '#fbf3e0'],
                  });
                }
                const wishText =
                  wishes.length > 0
                    ? wishes[(idx * 7 + Math.floor(Math.random() * 4)) % wishes.length]
                    : 'Wishing you a sparkling, joyful birthday!';
                setBalloonWish({ id: Date.now(), text: wishText });
              }}
              initial={{ y: '95vh', opacity: 0 }}
              animate={{
                y: ['95vh', '-18vh'],
                x: [0, 14, -14, 6, 0],
                opacity: [0, 0.9, 0.9, 0],
              }}
              transition={{
                duration: b.dur,
                delay: b.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={{ scale: 1.15 }}
              style={{ left: b.left }}
              className="pointer-events-auto absolute flex cursor-pointer flex-col items-center focus:outline-none"
            >
              <div
                className="relative h-16 w-12 rounded-full border border-champagne-200/40 sm:h-20 sm:w-16"
                style={{
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.52), ${b.color} 68%)`,
                  boxShadow: `0 0 28px ${b.glow}`,
                }}
              />
              <div className="h-14 w-px bg-gradient-to-b from-champagne-300/60 to-transparent" />
            </motion.button>
          ))}
      </div>

      {/* Balloon Wish Toast Reveal */}
      <AnimatePresence>
        {balloonWish && (
          <motion.div
            key={balloonWish.id}
            initial={{ opacity: 0, scale: 0.82, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="luxury-glass-gold fixed left-1/2 top-24 z-50 flex max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl px-5 py-4 text-left shadow-gold"
          >
            <span className="text-lg">🎈</span>
            <div className="flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
                Balloon Birthday Wish
              </p>
              <p className="mt-0.5 font-display text-lg italic text-champagne-100">
                &ldquo;{balloonWish.text}&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBalloonWish(null)}
              aria-label="Close balloon wish"
              className="text-champagne-200/75 hover:text-champagne-100"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Depth Content Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        style={{
          perspective: '1100px',
          transform: `translate3d(${parallax.x * 0.3}px, ${parallax.y * 0.3}px, 0)`,
        }}
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center transition-transform duration-200"
      >
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-950/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-champagne-200">
          <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
          <span>A Special Day for Someone Special</span>
        </div>

        {/* 3D Metallic Letter-by-Letter Title + Particle Explosion Behind Title */}
        <div className="relative flex items-center justify-center" style={{ perspective: '1200px' }}>
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              {Array.from({ length: 20 }, (_, i) => {
                const ang = (i / 20) * Math.PI * 2;
                const dist = 120 + (i % 3) * 55;
                return (
                  <motion.span
                    key={`tburst-${i}`}
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
                    animate={{
                      x: Math.cos(ang) * dist,
                      y: Math.sin(ang) * dist * 0.55,
                      scale: [0.3, 1.35, 0],
                      opacity: [0, 1, 0],
                    }}
                    transition={{ duration: 1.45, delay: 0.35 + (i % 4) * 0.06, ease: 'easeOut' }}
                    className={`absolute h-2 w-2 rounded-full ${
                      i % 2 === 0
                        ? 'bg-champagne-200 shadow-[0_0_12px_rgba(230,194,122,0.95)]'
                        : 'bg-rosepetal-300 shadow-[0_0_12px_rgba(248,195,212,0.9)]'
                    }`}
                  />
                );
              })}
            </div>
          )}

          <h1
            aria-label={`HAPPY BIRTHDAY ${herName}`}
            className="relative z-10 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 font-display text-4xl font-bold uppercase leading-[1.12] tracking-wide sm:gap-x-5 sm:text-6xl md:text-7xl"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {`HAPPY BIRTHDAY ${herName}`
              .split(/\s+/)
              .filter(Boolean)
              .map((word, wIdx) => (
                <span key={`hw-${wIdx}`} className="inline-flex whitespace-nowrap">
                  {Array.from(word).map((ch, cIdx) => {
                    const globalIdx = wIdx * 7 + cIdx;
                    return (
                      <motion.span
                        key={`ht-${wIdx}-${cIdx}`}
                        initial={
                          reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, rotateX: 65, rotateY: -20, y: 18, scale: 0.8 }
                        }
                        animate={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.55,
                          delay: reducedMotion ? 0 : 0.1 + globalIdx * 0.032,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="inline-block bg-gradient-to-b from-champagne-100 via-champagne-300 to-champagne-500 bg-clip-text text-transparent"
                        style={{
                          textShadow:
                            '0 2px 0 rgba(184,137,58,0.45), 0 8px 28px rgba(230,194,122,0.35)',
                        }}
                      >
                        {ch}
                      </motion.span>
                    );
                  })}
                </span>
              ))}
          </h1>
        </div>

        <NameReveal herName={herName} />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.35 }}
          className="mt-4 max-w-2xl text-base font-light leading-relaxed text-champagne-100/90 sm:text-xl"
        >
          {subtitle}
        </motion.p>

        {secretNode && <div className="mt-5">{secretNode}</div>}

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onScrollToWishes}
            className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold tracking-wider text-obsidian shadow-gold"
          >
            <Sparkles className="h-4 w-4" />
            <span>Explore Birthday Wishes</span>
          </button>

          <button
            type="button"
            onClick={fireCelebrateConfetti}
            className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-champagne-100 transition hover:border-champagne-300/60 hover:shadow-gold"
          >
            <Sparkles className="h-4 w-4 text-champagne-300" />
            <span>Launch Golden Confetti</span>
          </button>
        </motion.div>

        {/* Live Birthday Countdown (shown when Owner sets a date, otherwise cheerful celebration banner—NO edit controls!) */}
        {countdown && !countdown.isToday && !countdown.isPassed && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.6 }}
            className="luxury-glass-gold mt-10 w-full max-w-xl rounded-3xl px-6 py-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
              Countdown To Your Special Day
            </p>
            <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-4">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hours', value: countdown.hours },
                { label: 'Minutes', value: countdown.minutes },
                { label: 'Seconds', value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-champagne-300/20 bg-obsidian/55 px-2 py-3"
                >
                  <div className="font-display text-2xl font-bold text-champagne-200 sm:text-3xl">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="mt-0.5 text-[10px] uppercase tracking-widest text-rosepetal-300/80">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <motion.button
          type="button"
          onClick={onScrollToWishes}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Scroll down to One Click, One Wish"
          className="mt-10 inline-flex flex-col items-center gap-1 text-xs uppercase tracking-[0.22em] text-champagne-200/65 hover:text-champagne-100"
        >
          <span>Scroll Down</span>
          <ChevronDown className="h-4 w-4" />
        </motion.button>
      </motion.div>
    </section>
  );
}
