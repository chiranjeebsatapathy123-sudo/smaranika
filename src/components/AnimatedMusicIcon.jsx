import React from 'react';
import { motion } from 'framer-motion';

export default function AnimatedMusicIcon({ isPlaying, isMuted }) {
  const active = isPlaying && !isMuted;
  const heights = [
    [4, 13, 6, 11, 4],
    [12, 5, 14, 7, 12],
    [6, 14, 4, 12, 6],
  ];

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 w-4 items-end justify-center gap-[2px]"
    >
      {[0, 1, 2].map((bar) => (
        <motion.span
          key={bar}
          initial={{ height: 4 }}
          animate={
            active
              ? { height: heights[bar] }
              : { height: 4 }
          }
          transition={
            active
              ? {
                  duration: 0.9 + bar * 0.15,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              : { duration: 0.25 }
          }
          className={`w-[2.5px] rounded-full ${
            active ? 'bg-champagne-300' : 'bg-champagne-300/55'
          }`}
        />
      ))}
    </span>
  );
}
