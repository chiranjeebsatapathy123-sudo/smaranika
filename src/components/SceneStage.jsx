import React from 'react';
import { motion } from 'framer-motion';

export default function SceneStage({ children, reducedMotion = false, className = '' }) {
  return (
    <motion.div
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.96, rotateX: 3.5, y: 28 }
      }
      whileInView={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reducedMotion ? 0.3 : 0.85, ease: [0.22, 1, 0.36, 1] }}
      style={reducedMotion ? undefined : { perspective: '1200px', transformStyle: 'preserve-3d' }}
      className={`relative ${className}`}
    >
      {/* Subtle golden light sweep when scene enters view */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-60%', opacity: 0 }}
          whileInView={{ x: '110%', opacity: [0, 0.35, 0] }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/3 bg-gradient-to-r from-transparent via-champagne-300/10 to-transparent blur-2xl"
        />
      )}
      {children}
    </motion.div>
  );
}
