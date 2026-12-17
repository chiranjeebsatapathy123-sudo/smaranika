import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function LoadingScreen({ isVisible, reducedMotion = false }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: reducedMotion ? 1 : 1.04,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(74, 14, 36, 0.58) 0%, #060208 75%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, rotate: 360 }}
              transition={{
                opacity: { duration: 0.4 },
                scale: { duration: 0.4 },
                rotate: { duration: 8, repeat: Infinity, ease: 'linear' },
              }}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-champagne-300/65 bg-black/60 shadow-gold backdrop-blur-md"
            >
              <Sparkles className="h-6 w-6 text-champagne-300" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="gold-gradient-text mt-6 font-display text-2xl font-semibold italic sm:text-3xl"
            >
              Preparing a little birthday magic...
            </motion.p>

            <div className="mt-5 h-1 w-48 overflow-hidden rounded-full bg-burgundy-950/90">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-champagne-300 to-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
