import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles, Star } from 'lucide-react';
import OneClickWish from '../OneClickWish';
import { HiddenSecretTrigger } from '../HiddenSecret';

export default function StarIslandView({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  finaleWish = '',
  islandMeta = {},
  islandSecrets = [],
  discoveredSecrets = [],
  totalStarsCount = 10,
  isCompleted = false,
  onDiscoverSecret,
  onMarkComplete,
  onSpawnHearts,
}) {
  return (
    <div className="space-y-8">
      {/* Island Atmosphere Banner */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="luxury-glass-gold relative overflow-hidden rounded-[2rem] border border-amber-300/45 bg-gradient-to-br from-[#230c20]/90 via-[#16091e]/90 to-[#2b1808]/85 p-6 sm:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/65 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
              <Star className="h-3.5 w-3.5 fill-champagne-300" />
              <span>Island 1 · Golden Star Sanctuary</span>
            </span>
            <h2 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-5xl">
              {islandMeta.name || 'The Star Island'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-champagne-100/80 sm:text-base">
              {islandMeta.tagline || 'Glowing stars, hidden birthday wishes, and the wish generator for ' + herName + '.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onMarkComplete}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              isCompleted
                ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'gold-shimmer-btn text-obsidian shadow-gold'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isCompleted ? 'Island Completed' : 'Complete Star Island'}</span>
          </button>
        </div>

        {/* Hidden Stars located on Star Island */}
        <div className="mt-7 rounded-2xl border border-champagne-300/25 bg-obsidian/55 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-champagne-200">
              <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
              <span>Hidden Wishes on Star Island ({discoveredSecrets.length} / {totalStarsCount} Total World Stars)</span>
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {islandSecrets.map((sec) => (
              <HiddenSecretTrigger
                key={sec.id}
                secret={sec}
                isFound={discoveredSecrets.includes(sec.id)}
                onDiscover={(s, e) => {
                  onDiscoverSecret?.(s, e);
                  onMarkComplete?.();
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Interactive Wish Generator */}
      <OneClickWish
        wishes={wishes}
        finaleWish={finaleWish}
        onSpawnHearts={(x, y, count) => {
          onSpawnHearts?.(x, y, count);
          onMarkComplete?.();
        }}
      />
    </div>
  );
}
