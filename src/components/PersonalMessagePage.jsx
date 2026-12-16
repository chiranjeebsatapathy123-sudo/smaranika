import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, MailOpen, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

export default function PersonalMessagePage({
  herName,
  title = 'A Little Something For You 🎉',
  body = '',
  signature = 'Cheers to a brilliant year ahead! ✨',
  onBack,
  onSpawnHearts,
}) {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  const handleOpenEnvelope = (e) => {
    audioEngine.playEnvelopeOpen();
    setEnvelopeOpen(true);
    const rect = e.currentTarget.getBoundingClientRect();
    onSpawnHearts?.(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.55 }}
      className="relative mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-5 pb-20 pt-28"
    >
      <div className="mb-8 flex w-full items-center justify-between">
        <button
          type="button"
          onClick={() => {
            audioEngine.playSoftClick();
            onBack();
          }}
          className="luxury-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-champagne-100 transition hover:border-champagne-300/70"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-champagne-300" />
          <span>Back to Celebration</span>
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
          <Sparkles className="h-3 w-3" />
          <span>Birthday Note</span>
        </span>
      </div>

      <div className="text-center">
        <h1 className="gold-gradient-text font-display text-3xl font-bold sm:text-5xl md:text-6xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-champagne-100/75 sm:text-base">
          A bright birthday note prepared especially for {herName}.
        </p>
      </div>

      <div className="mt-10 w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {!envelopeOpen ? (
            <motion.div
              key="closed-dedicated-envelope"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92, y: -16 }}
              transition={{ duration: 0.45 }}
              onClick={handleOpenEnvelope}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenEnvelope(e);
                }
              }}
              className="group relative cursor-pointer overflow-hidden rounded-[2rem] border border-champagne-300/45 bg-gradient-to-br from-burgundy-800 via-royal-950 to-burgundy-950 p-10 text-center shadow-[0_25px_75px_rgba(0,0,0,0.7)] transition duration-500 hover:-translate-y-1.5 hover:shadow-gold"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-80"
                style={{
                  background: 'linear-gradient(180deg, rgba(230,194,122,0.18), transparent)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                }}
              />

              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-champagne-200/75 bg-gradient-to-br from-rosepetal-500 to-burgundy-900 shadow-rose"
              >
                <MailOpen className="h-8 w-8 text-champagne-100" />
              </motion.div>

              <p className="relative z-10 mt-6 font-display text-2xl font-semibold text-champagne-100 sm:text-3xl">
                For {herName}
              </p>
              <p className="relative z-10 mt-2 text-sm text-champagne-200/75">
                Tap to open this birthday card.
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope(e);
                }}
                className="gold-shimmer-btn relative z-10 mt-7 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-obsidian shadow-gold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Open Letter</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-dedicated-letter"
              initial={{ opacity: 0, y: 40, scaleY: 0.72 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="luxury-glass-gold relative origin-top rounded-[2rem] p-7 sm:p-12"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-champagne-300/20"
              />

              <div className="relative z-10">
                <div className="border-b border-champagne-300/20 pb-4">
                  <span className="font-script text-3xl text-champagne-300 sm:text-4xl">
                    Happy Birthday, {herName}!
                  </span>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                  className="mt-6 font-display text-xl leading-relaxed text-champagne-100 sm:text-2xl"
                >
                  {body}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.35 }}
                  className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-champagne-300/20 pt-5"
                >
                  <span className="font-script text-3xl text-rosepetal-300">
                    {signature}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSoftClick();
                      setEnvelopeOpen(false);
                    }}
                    className="rounded-full border border-champagne-300/25 bg-obsidian/55 px-4 py-2 text-xs font-medium text-champagne-200 hover:border-champagne-300"
                  >
                    Seal Envelope
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
