import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function FloatingHeartsOverlay({ burstHearts = [] }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Interactive click burst sparkles */}
      <AnimatePresence>
        {burstHearts.map((spark) => (
          <motion.div
            key={spark.id}
            initial={{
              x: spark.x,
              y: spark.y,
              scale: 0.4,
              opacity: 1,
            }}
            animate={{
              x: spark.x + spark.dx,
              y: spark.y - spark.dy,
              scale: [0.5, spark.scale, 0.8],
              opacity: [1, 0.95, 0],
              rotate: spark.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: spark.duration, ease: 'easeOut' }}
            style={{ fontSize: spark.size }}
            className={`fixed left-0 top-0 select-none ${
              spark.isGold
                ? 'text-champagne-300 drop-shadow-[0_0_12px_rgba(230,194,122,0.85)]'
                : 'text-rosepetal-300 drop-shadow-[0_0_12px_rgba(248,195,212,0.85)]'
            }`}
          >
            ✨
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
