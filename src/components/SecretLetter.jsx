import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, MailOpen, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

export default function SecretLetter({
  title = 'A SPECIAL BIRTHDAY NOTE 💌',
  greeting = 'Wishing You the Happiest Birthday,',
  body = '',
  closing = 'Warmest Birthday Wishes ✨',
}) {
  const [isOpened, setIsOpened] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    if (!isOpened) return undefined;
    if (typedCount >= body.length) return undefined;

    const timer = window.setTimeout(() => {
      setTypedCount((c) => c + 1);
    }, 22);
    return () => clearTimeout(timer);
  }, [isOpened, typedCount, body]);

  const handleOpenLetter = () => {
    audioEngine.playEnvelopeOpen();
    setIsOpened(true);
    setTypedCount(0);
  };

  const handleCloseEnvelope = () => {
    audioEngine.playSoftClick();
    setIsOpened(false);
    setTypedCount(0);
  };

  return (
    <section
      id="letter"
      className="relative mx-auto max-w-4xl px-5 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-rosepetal-400/30 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-rosepetal-300">
          <MailOpen className="h-3.5 w-3.5" />
          <span>Birthday Wishes Note</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          {title}
        </h2>
      </motion.div>

      <div className="mt-10 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!isOpened ? (
            <motion.div
              key="locked-envelope"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -15 }}
              transition={{ duration: 0.45 }}
              className="w-full max-w-lg"
            >
              <div
                onClick={handleOpenLetter}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenLetter();
                  }
                }}
                aria-label="Open the seal to read your birthday note"
                className="group relative mx-auto cursor-pointer overflow-hidden rounded-3xl border border-champagne-300/45 bg-gradient-to-br from-burgundy-800 via-burgundy-900 to-royal-950 p-8 shadow-[0_25px_70px_rgba(0,0,0,0.65)] transition duration-500 hover:-translate-y-1.5 hover:shadow-gold sm:p-10"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-80"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(230,194,122,0.16) 0%, transparent 100%)',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-32 border-b border-champagne-300/30 opacity-45"
                  style={{ clipPath: 'polygon(0 0, 50% 98%, 100% 0, 100% 4%, 50% 100%, 0 4%)' }}
                />

                <div className="relative z-10 flex flex-col items-center py-6 text-center">
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-champagne-200/75 bg-gradient-to-br from-rosepetal-600 to-burgundy-900 shadow-[0_0_30px_rgba(217,83,132,0.6)]"
                  >
                    <Lock className="h-7 w-7 text-champagne-100" />
                  </motion.div>

                  <p className="mt-6 font-display text-2xl font-semibold text-champagne-100">
                    Sealed Birthday Wishes
                  </p>
                  <p className="mt-2 text-sm text-champagne-200/75">
                    Tap the seal or button below to open your birthday card.
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenLetter();
                    }}
                    className="gold-shimmer-btn mt-7 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold tracking-wider text-obsidian shadow-gold"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>OPEN YOUR LETTER</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="opened-letter"
              initial={{ opacity: 0, y: 36, scaleY: 0.72 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="luxury-glass-gold relative w-full max-w-2xl origin-top rounded-[2rem] p-7 sm:p-12"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-champagne-300/20"
              />

              <div className="relative z-10">
                <div className="border-b border-champagne-300/20 pb-4">
                  <span className="font-script text-3xl text-champagne-300">
                    {greeting}
                  </span>
                </div>

                <div className="mt-6 min-h-[140px]">
                  <p className="font-display text-xl leading-relaxed text-champagne-100 sm:text-2xl">
                    {body.slice(0, typedCount)}
                    {typedCount < body.length && (
                      <span className="ml-0.5 inline-block h-6 w-0.5 animate-pulse bg-champagne-300 align-middle" />
                    )}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-champagne-300/20 pt-5">
                  <span className="font-script text-2xl text-rosepetal-300">
                    {closing}
                  </span>

                  <button
                    type="button"
                    onClick={handleCloseEnvelope}
                    className="rounded-full border border-champagne-300/25 bg-burgundy-900/60 px-4 py-1.5 text-xs font-medium text-champagne-200 transition hover:border-champagne-300"
                  >
                    Seal Envelope
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
