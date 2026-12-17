import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Lock, MailOpen, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { useReducedMotion } from '../utils/useReducedMotion';

function renderHighlightedText(paragraph, phrases = []) {
  if (!phrases.length) return paragraph;
  const escaped = phrases
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return paragraph;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = paragraph.split(regex);
  return parts.map((part, idx) => {
    const isMatch = phrases.some((p) => p.toLowerCase() === part.toLowerCase());
    if (!isMatch) return part;
    return (
      <span
        key={`hl-${idx}`}
        className="border-b-2 border-champagne-400/80 pb-[1px] font-semibold text-burgundy-900"
      >
        {part}
      </span>
    );
  });
}

export default function SecretLetter({
  personalLetter = null,
  title,
  greeting,
  body,
  closing,
}) {
  const reducedMotion = useReducedMotion();
  const letterMeta = personalLetter || {};
  const resolvedTitle = title || letterMeta.envelopeTitle || 'Personal Birthday Letter';
  const resolvedSubtitle = letterMeta.envelopeSubtitle || '';
  const resolvedOpenBtn = letterMeta.openButtonText || 'Open Your Letter';
  const resolvedGreeting = greeting || letterMeta.greeting || '';
  const resolvedClosing = closing || letterMeta.closing || '';
  const highlightedPhrases = Array.isArray(letterMeta.highlightedPhrases)
    ? letterMeta.highlightedPhrases
    : [];

  // 'sealed' | 'opening' | 'open'
  const [phase, setPhase] = useState('sealed');
  const [revealedParagraphs, setRevealedParagraphs] = useState(0);
  const [giftOpened, setGiftOpened] = useState(false);

  const transitionLockRef = useRef(false);
  const openTimerRef = useRef(null);

  const paragraphs = useMemo(() => {
    const fallbackBody = Array.isArray(letterMeta.paragraphs)
      ? letterMeta.paragraphs.join('\n\n')
      : '';
    const source = body && body.trim() ? body : fallbackBody;
    const split = source
      .split(/\r?\n\s*\r?\n|\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    return split.length > 0 ? split : letterMeta.paragraphs || [];
  }, [body, letterMeta.paragraphs]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  // Gradual readable paragraph reveal once opened
  useEffect(() => {
    if (phase !== 'open') return undefined;
    if (reducedMotion) {
      setRevealedParagraphs(paragraphs.length);
      return undefined;
    }
    if (revealedParagraphs >= paragraphs.length) return undefined;

    const timer = window.setTimeout(() => {
      setRevealedParagraphs((n) => Math.min(paragraphs.length, n + 1));
    }, 360);
    return () => clearTimeout(timer);
  }, [phase, revealedParagraphs, paragraphs.length, reducedMotion]);

  const handleOpenEnvelope = () => {
    if (transitionLockRef.current || phase !== 'sealed') return;
    transitionLockRef.current = true;
    setPhase('opening');
    setGiftOpened(false);
    setRevealedParagraphs(reducedMotion ? paragraphs.length : 1);
    audioEngine.playEnvelopeOpen();

    openTimerRef.current = window.setTimeout(() => {
      setPhase('open');
      transitionLockRef.current = false;
    }, reducedMotion ? 160 : 680);
  };

  const handleCloseEnvelope = () => {
    if (transitionLockRef.current || phase !== 'open') return;
    transitionLockRef.current = true;
    audioEngine.playSoftClick();
    setPhase('sealed');
    setRevealedParagraphs(0);
    setGiftOpened(false);

    openTimerRef.current = window.setTimeout(() => {
      transitionLockRef.current = false;
    }, reducedMotion ? 120 : 380);
  };

  const handleRevealAllParagraphs = () => {
    audioEngine.playSoftClick();
    setRevealedParagraphs(paragraphs.length);
  };

  const handleOpenClosingGift = () => {
    if (giftOpened) return;
    audioEngine.playGiftUnwrap();
    setGiftOpened(true);
    if (!reducedMotion) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#e6c27a', '#fbf3e0', '#d4a650', '#6b1434'],
      });
    }
  };

  const isFullyRead = phase === 'open' && revealedParagraphs >= paragraphs.length;
  const surpriseData = letterMeta.closingSurprise || null;

  return (
    <section
      id="letter"
      className="relative mx-auto max-w-4xl px-5 py-20 sm:py-28"
    >
      {/* Gentle soft radial aura behind section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-96 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-300/5 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <MailOpen className="h-3.5 w-3.5" />
          <span>Personal Birthday Letter</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          {resolvedTitle}
        </h2>
        {resolvedSubtitle && (
          <p className="mx-auto mt-3 max-w-lg text-sm text-champagne-100/80 sm:text-base">
            {resolvedSubtitle}
          </p>
        )}
      </motion.div>

      <div className="mt-10 flex flex-col items-center" style={{ perspective: '1200px' }}>
        <AnimatePresence mode="wait">
          {phase !== 'open' ? (
            <motion.div
              key="ivory-envelope"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: -12 }
              }
              transition={{ duration: 0.42 }}
              className="relative w-full max-w-lg"
            >
              {/* Subtle floating particles around envelope */}
              {!reducedMotion && (
                <div aria-hidden="true" className="pointer-events-none absolute -inset-4">
                  {[
                    { left: '6%', top: '12%', delay: 0 },
                    { left: '92%', top: '18%', delay: 0.9 },
                    { left: '10%', top: '86%', delay: 1.5 },
                    { left: '88%', top: '82%', delay: 0.5 },
                  ].map((pt, i) => (
                    <motion.span
                      key={`env-spark-${i}`}
                      animate={{ opacity: [0.2, 0.75, 0.2], y: [-4, 4, -4] }}
                      transition={{ duration: 3.4, delay: pt.delay, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ left: pt.left, top: pt.top }}
                      className="absolute h-2 w-2 rounded-full bg-champagne-300 shadow-[0_0_10px_rgba(230,194,122,0.85)]"
                    />
                  ))}
                </div>
              )}

              {/* Warm Ivory Paper Envelope with Champagne-Gold Edges & Subtle 3D Depth */}
              <div
                onClick={handleOpenEnvelope}
                role="button"
                tabIndex={0}
                aria-disabled={phase === 'opening'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                aria-label="Click the burgundy wax seal or ivory envelope to open your letter"
                style={{ transformStyle: 'preserve-3d', perspective: '950px' }}
                className="group relative mx-auto cursor-pointer overflow-hidden rounded-[2rem] border-2 border-champagne-400/75 bg-gradient-to-br from-[#fdf8ef] via-[#f7eedc] to-[#eadac1] p-8 text-center text-burgundy-950 shadow-[0_28px_70px_rgba(0,0,0,0.68),0_0_36px_rgba(230,194,122,0.22)] transition-shadow duration-500 hover:shadow-[0_32px_80px_rgba(0,0,0,0.75),0_0_48px_rgba(230,194,122,0.34)] sm:p-11"
              >
                {/* Champagne-gold inner filigree trim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[1.4rem] border border-champagne-500/35"
                />

                {/* Top Triangular Flap that smoothly swings open in 3D */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={
                    phase === 'opening' && !reducedMotion
                      ? { rotateX: -165, opacity: 0.7 }
                      : { rotateX: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    background:
                      'linear-gradient(180deg, #efe2ca 0%, #f9f2e4 75%, #e5cfa8 100%)',
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 border-b border-champagne-500/40 shadow-sm"
                />

                <div className="relative z-20 flex flex-col items-center pb-2 pt-8">
                  {/* Burgundy Wax Seal */}
                  <motion.div
                    animate={
                      phase === 'opening' && !reducedMotion
                        ? { scale: 1.18, rotate: 18, opacity: 0 }
                        : { scale: 1, rotate: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-champagne-300/80 bg-gradient-to-br from-burgundy-700 via-burgundy-800 to-burgundy-950 shadow-[0_8px_24px_rgba(43,7,20,0.45),inset_0_2px_6px_rgba(255,230,190,0.2)] transition-transform duration-300 group-hover:scale-105"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne-300/45">
                      <Lock className="h-6 w-6 text-champagne-200" />
                    </div>
                  </motion.div>

                  <p className="mt-6 font-script text-3xl text-burgundy-800 sm:text-4xl">
                    For Subham Smaranika Angel
                  </p>
                  <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.2em] text-burgundy-700/75">
                    Tap the burgundy wax seal or button
                  </p>

                  <button
                    type="button"
                    disabled={phase === 'opening'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEnvelope();
                    }}
                    className="gold-shimmer-btn mt-7 inline-flex items-center gap-2 rounded-full border border-champagne-500/40 px-8 py-3.5 text-sm font-bold tracking-wider text-obsidian shadow-gold disabled:opacity-70"
                  >
                    <MailOpen className="h-4 w-4" />
                    <span>
                      {phase === 'opening'
                        ? 'Opening Letter...'
                        : resolvedOpenBtn}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="opened-letter-sheet"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 28, rotateX: 12, scale: 0.94 }
              }
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
              className="w-full max-w-2xl"
            >
              {/* Warm Ivory Paper Letter Stationery */}
              <div className="relative overflow-hidden rounded-[2rem] border-2 border-champagne-400/75 bg-gradient-to-b from-[#fdf9f2] via-[#faf3e6] to-[#f2e4ce] p-6 text-burgundy-950 shadow-[0_30px_85px_rgba(0,0,0,0.7),0_0_40px_rgba(230,194,122,0.2)] sm:p-11">
                {/* Inner fine champagne stationery trim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[1.45rem] border border-champagne-500/35"
                />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-champagne-500/30 pb-4">
                    <span className="font-script text-3xl text-burgundy-800 sm:text-4xl">
                      {resolvedGreeting}
                    </span>
                    {!isFullyRead && (
                      <button
                        type="button"
                        onClick={handleRevealAllParagraphs}
                        className="rounded-full border border-burgundy-700/25 bg-burgundy-900/10 px-3 py-1 text-[11px] font-semibold text-burgundy-800 hover:bg-burgundy-900/15"
                      >
                        Reveal Full Letter
                      </button>
                    )}
                  </div>

                  {/* Readable Handwritten-Style Body Paragraphs */}
                  <div className="mt-6 space-y-4">
                    {paragraphs.slice(0, revealedParagraphs).map((para, idx) => (
                      <motion.p
                        key={`letter-p-${idx}`}
                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                        className="font-display text-lg italic leading-relaxed text-burgundy-950/95 sm:text-xl sm:leading-relaxed"
                      >
                        {renderHighlightedText(para, highlightedPhrases)}
                      </motion.p>
                    ))}
                  </div>

                  {/* Letter Footer & Simple Close Action */}
                  {isFullyRead && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.45 }}
                      className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-champagne-500/30 pt-5"
                    >
                      <span className="font-script text-2xl text-burgundy-800 sm:text-3xl">
                        {resolvedClosing}
                      </span>

                      <button
                        type="button"
                        onClick={handleCloseEnvelope}
                        className="inline-flex items-center gap-1.5 rounded-full border border-burgundy-800/30 bg-burgundy-900/10 px-5 py-2 text-xs font-bold uppercase tracking-wider text-burgundy-900 transition hover:bg-burgundy-900/20"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Close Letter</span>
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Section 5: Special Closing Surprise ("One more thing...") */}
              {isFullyRead && surpriseData && (
                <motion.div
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.2 }}
                  className="luxury-glass-gold relative mt-8 rounded-[2rem] p-6 text-center sm:p-8"
                >
                  <p className="font-display text-2xl italic text-champagne-200 sm:text-3xl">
                    {surpriseData.heading}
                  </p>

                  {!giftOpened ? (
                    <div className="mt-5 flex flex-col items-center">
                      <motion.button
                        type="button"
                        onClick={handleOpenClosingGift}
                        aria-label="Open the small golden closing gift box"
                        whileHover={reducedMotion ? {} : { scale: 1.06, y: -3 }}
                        whileTap={reducedMotion ? {} : { scale: 0.96 }}
                        className="group relative flex flex-col items-center rounded-2xl p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-300"
                      >
                        {/* Small Golden Gift Box Graphic */}
                        <div className="flex flex-col items-center">
                          <div className="flex items-center justify-center">
                            <div className="h-3.5 w-5 -rotate-12 rounded-full border border-champagne-100/70 bg-rosepetal-400/80" />
                            <div className="h-3.5 w-5 rotate-12 rounded-full border border-champagne-100/70 bg-rosepetal-400/80" />
                          </div>
                          <div className="relative z-10 h-4 w-20 rounded-md border border-champagne-200/70 bg-gradient-to-r from-champagne-500 via-champagne-300 to-champagne-500 shadow-md transition-transform group-hover:-translate-y-1">
                            <div className="mx-auto h-full w-3.5 bg-burgundy-700" />
                          </div>
                          <div className="relative h-14 w-16 rounded-b-xl border border-champagne-200/60 bg-gradient-to-br from-champagne-400 via-champagne-500 to-amber-700 shadow-gold">
                            <div className="mx-auto h-full w-3.5 bg-burgundy-700" />
                          </div>
                        </div>

                        <span className="gold-shimmer-btn mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold">
                          <Gift className="h-3.5 w-3.5" />
                          <span>{surpriseData.buttonLabel}</span>
                        </span>
                      </motion.button>
                    </div>
                  ) : (
                    <motion.div
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45 }}
                      className="relative mt-5 rounded-2xl border border-champagne-300/45 bg-obsidian/70 p-6 shadow-gold"
                    >
                      <button
                        type="button"
                        onClick={() => setGiftOpened(false)}
                        aria-label="Close closing gift message"
                        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/75 text-champagne-200 hover:border-champagne-300"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-burgundy-900/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                        <Sparkles className="h-3 w-3" />
                        <span>{surpriseData.badge}</span>
                      </span>
                      <p className="mt-3 font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
                        &ldquo;{surpriseData.message}&rdquo;
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
