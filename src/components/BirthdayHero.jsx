import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, ChevronDown, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const DEFAULT_BIRTHDAY_MESSAGE =
  'Today is all about celebrating you, your beautiful smile, and all the wonderful moments waiting ahead. May your new chapter be filled with happiness, laughter and countless reasons to smile. Happy Birthday!';

const BALLOONS = [
  { id: 'b1', left: '5%', color: '#6b1434', glow: 'rgba(107, 20, 52, 0.45)', delay: 0, dur: 12 },
  { id: 'b2', left: '14%', color: '#d4a650', glow: 'rgba(212, 166, 80, 0.45)', delay: 1.8, dur: 14 },
  { id: 'b3', left: '84%', color: '#551c78', glow: 'rgba(85, 28, 120, 0.45)', delay: 0.9, dur: 13 },
  { id: 'b4', left: '93%', color: '#d95384', glow: 'rgba(217, 83, 132, 0.45)', delay: 2.4, dur: 15 },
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
  herName = 'Subham Smaranika Angel',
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

  const displayName = (herName || 'Subham Smaranika Angel').trim().toUpperCase();
  const displayMessage =
    subtitle && subtitle.trim().length > 0 ? subtitle.trim() : DEFAULT_BIRTHDAY_MESSAGE;

  useEffect(() => {
    if (!birthdayDate) return undefined;
    const timer = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [birthdayDate]);

  useEffect(() => {
    if (!enableConfetti || reducedMotion) return undefined;
    const burst = window.setTimeout(() => {
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.56 },
        colors: ['#e6c27a', '#fbf3e0', '#f4a3bd', '#d4a650'],
      });
    }, 450);
    return () => clearTimeout(burst);
  }, [enableConfetti, reducedMotion]);

  const countdown = useMemo(() => {
    void tick;
    return computeCountdown(birthdayDate);
  }, [birthdayDate, tick]);

  const fireCelebrateConfetti = () => {
    audioEngine.playWishSparkle();
    if (!enableConfetti || reducedMotion) return;
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 55,
      origin: { x: 0.18, y: 0.65 },
      colors: ['#e6c27a', '#f8c3d4', '#fbf3e0', '#d95384'],
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 55,
      origin: { x: 0.82, y: 0.65 },
      colors: ['#e6c27a', '#f8c3d4', '#fbf3e0', '#551c78'],
    });
  };

  return (
    <section
      id="hero"
      onMouseMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setParallax({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 14,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 10,
        });
      }}
      className="relative flex min-h-[94vh] w-full flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-28 text-center"
    >
      {/* Soft Cinematic Lighting & Background Depth */}
      <div
        aria-hidden="true"
        style={{
          transform: reducedMotion
            ? 'translate3d(0,0,0)'
            : `translate3d(${parallax.x * -0.45}px, ${parallax.y * -0.45}px, 0)`,
          background:
            'radial-gradient(ellipse 65% 48% at 50% 42%, rgba(230,194,122,0.16), rgba(107,20,52,0.2) 48%, transparent 78%)',
        }}
        className="pointer-events-none absolute inset-0 transition-transform duration-300"
      />

      {/* Subtle Floating Balloons framing edges cleanly */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden overflow-hidden md:block">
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
                    particleCount: 30,
                    spread: 50,
                    origin: { y: 0.45 },
                    colors: ['#e6c27a', '#f8c3d4', '#fbf3e0'],
                  });
                }
                const wishText =
                  wishes.length > 0
                    ? wishes[(idx * 7) % wishes.length]
                    : 'Wishing you a sparkling, joyful birthday!';
                setBalloonWish({ id: Date.now(), text: wishText });
              }}
              initial={{ y: '92vh', opacity: 0 }}
              animate={{
                y: ['92vh', '-18vh'],
                x: [0, 10, -10, 4, 0],
                opacity: [0, 0.78, 0.78, 0],
              }}
              transition={{
                duration: b.dur,
                delay: b.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={{ scale: 1.12 }}
              style={{ left: b.left }}
              className="pointer-events-auto absolute flex cursor-pointer flex-col items-center focus:outline-none"
            >
              <div
                className="relative h-14 w-11 rounded-full border border-champagne-200/35 lg:h-16 lg:w-12"
                style={{
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.48), ${b.color} 70%)`,
                  boxShadow: `0 0 22px ${b.glow}`,
                }}
              />
              <div className="h-12 w-px bg-gradient-to-b from-champagne-300/50 to-transparent" />
            </motion.button>
          ))}
      </div>

      {/* Balloon Wish Toast */}
      <AnimatePresence>
        {balloonWish && (
          <motion.div
            key={balloonWish.id}
            initial={{ opacity: 0, scale: 0.85, y: -14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -10 }}
            className="luxury-glass-gold fixed left-1/2 top-24 z-50 flex max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl px-5 py-4 text-left shadow-gold"
          >
            <span className="text-lg">🎈</span>
            <div className="flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
                Birthday Wish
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

      {/* Main Birthday Name Reveal Stage */}
      <motion.div
        initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.95, y: reducedMotion ? 0 : 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        style={{
          perspective: '1100px',
          transform: reducedMotion
            ? 'translate3d(0,0,0)'
            : `translate3d(${parallax.x * 0.25}px, ${parallax.y * 0.25}px, 0)`,
        }}
        className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center transition-transform duration-200"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-950/75 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-200">
          <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
          <span>Chapter 1 · Birthday Reveal</span>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mb-2 font-script text-3xl text-champagne-200/95 sm:text-5xl"
          style={{ textShadow: '0 0 22px rgba(230, 194, 122, 0.35)' }}
        >
          Happy Birthday,
        </motion.p>

        {/* Primary Focal Centerpiece: SUBHAM SMARANIKA ANGEL (Letter-by-Letter Champagne Gold Reveal) */}
        <div className="relative my-2 flex w-full items-center justify-center" style={{ perspective: '1200px' }}>
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              {Array.from({ length: 12 }, (_, i) => {
                const ang = (i / 12) * Math.PI * 2;
                const dist = 105 + (i % 3) * 45;
                return (
                  <motion.span
                    key={`tburst-${i}`}
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                    animate={{
                      x: Math.cos(ang) * dist,
                      y: Math.sin(ang) * dist * 0.5,
                      scale: [0.3, 1.15, 0],
                      opacity: [0, 0.85, 0],
                    }}
                    transition={{ duration: 1.5, delay: 0.35 + (i % 4) * 0.08, ease: 'easeOut' }}
                    className="absolute h-1.5 w-1.5 rounded-full bg-champagne-200 shadow-[0_0_10px_rgba(230,194,122,0.8)]"
                  />
                );
              })}
            </div>
          )}

          <h1
            aria-label={displayName}
            className="relative z-10 flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 font-display text-[clamp(1.65rem,5.4vw,4.5rem)] font-bold uppercase leading-[1.12] tracking-[0.06em] sm:gap-x-5"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {displayName
              .split(/\s+/)
              .filter(Boolean)
              .map((word, wIdx) => (
                <span key={`hw-${wIdx}`} className="inline-flex whitespace-nowrap">
                  {Array.from(word).map((ch, cIdx) => {
                    const globalIdx = wIdx * 8 + cIdx;
                    return (
                      <motion.span
                        key={`ht-${wIdx}-${cIdx}`}
                        initial={
                          reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, rotateX: 48, y: 16, scale: 0.9 }
                        }
                        animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.55,
                          delay: reducedMotion ? 0 : 0.22 + globalIdx * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="inline-block bg-gradient-to-b from-champagne-100 via-champagne-300 to-champagne-500 bg-clip-text text-transparent"
                        style={{
                          textShadow:
                            '0 2px 0 rgba(184,137,58,0.45), 0 10px 30px rgba(230,194,122,0.35)',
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

        {/* Hairline Champagne Accent */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.95, ease: 'easeOut' }}
          className="my-4 h-px w-48 origin-center bg-gradient-to-r from-transparent via-champagne-300/75 to-transparent sm:w-72"
        />

        {/* Sincere Readable Birthday Message + Personalized Welcome Note */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.65 }}
          className="mt-2 max-w-2xl font-display text-lg leading-relaxed text-champagne-100/90 sm:text-2xl sm:leading-relaxed"
        >
          {displayMessage}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.72 }}
          className="mt-3 max-w-xl text-sm font-normal leading-relaxed text-champagne-200/80 sm:text-base"
        >
          This little world was created to celebrate you and all the happiness you bring into the moments around you.
        </motion.p>

        {secretNode && <div className="mt-5">{secretNode}</div>}

        {/* Clear Continue CTA (Waits for Visitor—never auto-rushes) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onScrollToWishes}
            className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-bold tracking-wider text-obsidian shadow-gold"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={fireCelebrateConfetti}
            className="luxury-glass inline-flex items-center gap-2 rounded-full px-6 py-4 text-sm font-semibold text-champagne-100 transition hover:border-champagne-300/60 hover:shadow-gold"
          >
            <Sparkles className="h-4 w-4 text-champagne-300" />
            <span>Launch Golden Confetti</span>
          </button>
        </motion.div>

        {/* Live Birthday Countdown (shown ONLY when upcoming date provided; otherwise clean celebration note!) */}
        {countdown && !countdown.isToday && !countdown.isPassed ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.9 }}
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
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="luxury-glass mt-9 inline-flex items-center gap-2 rounded-full border border-champagne-300/25 px-5 py-2.5 text-xs font-medium text-champagne-200/90 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-champagne-300" />
            <span>
              {countdown?.isToday
                ? `Today is your special day — Happy Birthday, ${herName}!`
                : `Celebrating ${herName} with bright wishes today and every day ahead!`}
            </span>
          </motion.div>
        )}

        <motion.button
          type="button"
          onClick={onScrollToWishes}
          animate={reducedMotion ? {} : { y: [0, 7, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Continue to Photo Memories"
          className="mt-10 inline-flex flex-col items-center gap-1 text-xs uppercase tracking-[0.22em] text-champagne-200/65 hover:text-champagne-100"
        >
          <span>Begin Journey</span>
          <ChevronDown className="h-4 w-4" />
        </motion.button>
      </motion.div>
    </section>
  );
}
