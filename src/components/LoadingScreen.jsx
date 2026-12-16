import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import ThreeOpeningScene from './ThreeOpeningScene';

export default function LoadingScreen({ isVisible, reducedMotion = false }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: reducedMotion ? 1 : 1.06,
            transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center"
        >
          {/* Slowly reveal the 3D golden particle universe from darkness */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.9, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(74, 14, 36, 0.55) 0%, #020104 75%)',
            }}
          >
            <ThreeOpeningScene enabled={!reducedMotion} isUnlocking={false} />
          </motion.div>

          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, rotate: 360 }}
              transition={{
                opacity: { duration: 0.5 },
                scale: { duration: 0.5 },
                rotate: { duration: 8, repeat: Infinity, ease: 'linear' },
              }}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-champagne-300/65 bg-black/60 shadow-gold backdrop-blur-md"
            >
              <Sparkles className="h-6 w-6 text-champagne-300" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="gold-gradient-text mt-6 font-display text-2xl font-semibold italic sm:text-3xl"
            >
              Preparing Something Special...
            </motion.p>

            <div className="mt-5 h-1 w-48 overflow-hidden rounded-full bg-burgundy-950/90">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-champagne-300 to-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
