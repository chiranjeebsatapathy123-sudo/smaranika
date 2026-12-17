import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

export default function BirthdayTimeline({ photos = [], secretNode }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const activeMemory = selectedIndex !== null ? photos[selectedIndex] : null;

  const openCard = (idx) => {
    audioEngine.playSoftClick();
    setSelectedIndex(idx);
  };

  const closeCard = () => {
    audioEngine.playSoftClick();
    setSelectedIndex(null);
  };

  const showPrev = (e) => {
    e.stopPropagation();
    if (photos.length === 0) return;
    audioEngine.playSoftClick();
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev - 1 + photos.length) % photos.length
    );
  };

  const showNext = (e) => {
    e.stopPropagation();
    if (photos.length === 0) return;
    audioEngine.playSoftClick();
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev + 1) % photos.length
    );
  };

  return (
    <section
      id="timeline"
      className="relative mx-auto max-w-5xl px-5 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-royal-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Interactive Memory Timeline</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          Frames of Pure Grace
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Tap any memory card along the golden thread to open her portrait.
        </p>
        {secretNode && <div className="mt-4 flex justify-center">{secretNode}</div>}
      </motion.div>

      <div className="relative mt-14">
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-5 top-4 w-px bg-gradient-to-b from-transparent via-champagne-300/55 to-transparent md:left-1/2 md:-translate-x-1/2"
        />

        <div className="space-y-10 sm:space-y-14">
          {photos.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            const useContain =
              item.isEntrance ||
              item.slotKey === 'eye' ||
              item.aspect === 'wide' ||
              item.aspect === 'landscape';

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: 0.05 }}
                className={`relative flex items-center md:justify-between ${
                  isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="absolute left-5 z-10 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border border-champagne-200 bg-burgundy-800 shadow-[0_0_16px_rgba(230,194,122,0.8)] md:left-1/2"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-champagne-200" />
                </div>

                <div className="ml-12 w-full md:ml-0 md:w-[45%]">
                  <button
                    type="button"
                    onClick={() => openCard(idx)}
                    className="luxury-glass-gold group flex w-full flex-col overflow-hidden rounded-3xl p-3.5 text-left transition duration-300 hover:-translate-y-1 hover:border-champagne-300/75 hover:shadow-gold sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl border border-champagne-300/25 bg-obsidian/85 sm:h-32 sm:w-28">
                      <img
                        src={item.url}
                        alt={item.title || item.subtitle || item.caption}
                        loading="lazy"
                        className={`photo-crisp h-full w-full ${
                          useContain
                            ? 'object-contain p-1'
                            : `object-cover ${item.objectPos || 'object-top'}`
                        } transition duration-500 group-hover:scale-105`}
                      />
                    </div>
                    <div className="mt-3 flex-1 sm:mt-0">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rosepetal-300/85">
                        Moment {idx + 1}
                      </span>
                      <h3 className="mt-1 font-display text-xl font-bold text-champagne-100 sm:text-2xl">
                        {item.subtitle || 'Special Moment'}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-champagne-100/80 sm:text-sm">
                        {item.caption}
                      </p>
                      <span className="mt-2 inline-block text-[11px] font-semibold text-champagne-300 group-hover:underline">
                        View Moment →
                      </span>
                    </div>
                  </button>
                </div>

                <div className="hidden md:block md:w-[45%]" />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Memory Detail Modal */}
      <AnimatePresence>
        {activeMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCard}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.93 }}
              onClick={(e) => e.stopPropagation()}
              className="luxury-glass-gold relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl p-5 sm:p-7"
            >
              <button
                type="button"
                onClick={closeCard}
                aria-label="Close memory card"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/70 text-champagne-100 hover:border-champagne-300"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex max-h-[55vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-obsidian/75">
                <img
                  src={activeMemory.url}
                  alt={activeMemory.caption}
                  className="photo-crisp max-h-[55vh] w-auto max-w-full rounded-2xl object-contain"
                />
              </div>

              <div className="mt-5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosepetal-300">
                  Moment {selectedIndex + 1} of {photos.length}
                </p>
                <h3 className="gold-gradient-text mt-1 font-display text-2xl font-bold sm:text-3xl">
                  {activeMemory.title || activeMemory.subtitle || 'Special Moment'}
                </h3>
                <p className="mt-2 font-display text-lg italic text-champagne-100 sm:text-xl">
                  &ldquo;{activeMemory.caption}&rdquo;
                </p>
                {activeMemory.birthdayCaption && (
                  <p className="mt-1.5 text-xs text-champagne-200/75">
                    {activeMemory.birthdayCaption}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={showPrev}
                  className="inline-flex items-center gap-1 rounded-full border border-champagne-300/30 bg-obsidian/60 px-4 py-2 text-xs font-semibold text-champagne-100 hover:border-champagne-300"
                >
                  <ChevronLeft className="h-4 w-4 text-champagne-300" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="inline-flex items-center gap-1 rounded-full border border-champagne-300/30 bg-obsidian/60 px-4 py-2 text-xs font-semibold text-champagne-100 hover:border-champagne-300"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4 text-champagne-300" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
