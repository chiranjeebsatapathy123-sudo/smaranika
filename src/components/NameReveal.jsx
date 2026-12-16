import React from 'react';
import { motion } from 'framer-motion';

export default function NameReveal({ herName }) {
  const fullPhrase = `Happy Birthday, ${herName}`;
  const words = fullPhrase.split(/\s+/).filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="relative my-5 inline-flex flex-col items-center px-4 py-2"
    >
      <motion.span
        aria-hidden="true"
        animate={{ y: [-4, 5, -4], opacity: [0.55, 1, 0.55], rotate: [-8, 8, -8] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-3 top-1 text-base text-champagne-300 drop-shadow-[0_0_10px_rgba(230,194,122,0.85)] sm:-left-6 sm:text-xl"
      >
        ✦
      </motion.span>
      <motion.span
        aria-hidden="true"
        animate={{ y: [5, -5, 5], opacity: [0.5, 1, 0.5], rotate: [8, -8, 8] }}
        transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-3 bottom-1 text-base text-rosepetal-300 drop-shadow-[0_0_10px_rgba(248,195,212,0.85)] sm:-right-6 sm:text-xl"
      >
        ✦
      </motion.span>

      <div
        aria-label={fullPhrase}
        className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-script text-4xl leading-snug sm:gap-x-4 sm:text-6xl md:text-7xl"
      >
        {words.map((word, wIdx) => (
          <span key={`nw-${wIdx}`} className="inline-flex whitespace-nowrap">
            {Array.from(word).map((ch, cIdx) => {
              const idx = wIdx * 6 + cIdx;
              return (
                <motion.span
                  key={`${wIdx}-${cIdx}-${ch}`}
                  initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.5,
                    delay: 0.28 + idx * 0.032,
                    ease: 'easeOut',
                  }}
                  className="inline-block bg-gradient-to-b from-champagne-100 via-champagne-300 to-champagne-500 bg-clip-text px-[0.5px] text-transparent"
                  style={{
                    textShadow: '0 0 28px rgba(230, 194, 122, 0.42)',
                  }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
        ))}
      </div>

      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 1.0, delay: 0.85, ease: 'easeOut' }}
        className="mt-2 h-px w-48 origin-center bg-gradient-to-r from-transparent via-champagne-300/80 to-transparent sm:w-72"
      />
    </motion.div>
  );
}
