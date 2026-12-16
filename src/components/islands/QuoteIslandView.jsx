import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import QuoteGarden from '../QuoteGarden';
import { HiddenSecretTrigger } from '../HiddenSecret';

export default function QuoteIslandView({
  quotes = [],
  islandMeta = {},
  islandSecrets = [],
  discoveredSecrets = [],
  isCompleted = false,
  onDiscoverSecret,
  onMarkComplete,
}) {
  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="luxury-glass-gold relative overflow-hidden rounded-[2rem] border border-emerald-300/35 bg-gradient-to-br from-[#0c2123]/90 via-[#101827]/90 to-[#1e1029]/85 p-6 sm:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-obsidian/65 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-200">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Island 3 · Positive Wisdom Sanctuary</span>
            </span>
            <h2 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-5xl">
              {islandMeta.name || 'The Quote Island'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-champagne-100/80 sm:text-base">
              {islandMeta.tagline ||
                'Explore 50+ uplifting quotes across happiness, confidence, success, growth, dreams, and new beginnings.'}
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
            <span>{isCompleted ? 'Island Completed' : 'Complete Quote Island'}</span>
          </button>
        </div>

        {islandSecrets.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-300/25 bg-obsidian/55 p-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Quote Sanctuary Stars:</span>
            </span>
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
        )}
      </motion.div>

      <QuoteGarden quotes={quotes} />
    </div>
  );
}
