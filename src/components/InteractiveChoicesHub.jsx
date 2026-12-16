import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Camera, Compass, DoorOpen, Sparkles, Star } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { getNameVariants } from '../utils/nameVariants';

const CHOICES = [
  {
    id: 'explore',
    targetId: 'world-map',
    title: 'Explore the World',
    desc: 'Fly through five floating 3D birthday islands & cosmic wonders.',
    icon: Compass,
    accent: 'from-amber-400/20 to-burgundy-900/65 border-amber-300/45',
  },
  {
    id: 'surprise',
    targetId: 'surprise-doors',
    title: 'Open a Surprise',
    desc: 'Swing open the Golden, Star & Gift doors for cheerful treats.',
    icon: DoorOpen,
    accent: 'from-rosepetal-400/25 to-royal-900/65 border-rosepetal-300/45',
  },
  {
    id: 'photos',
    targetId: 'through-moments',
    title: 'View the Photographs',
    desc: 'Watch the 3D photo story & orbital photography exhibition.',
    icon: Camera,
    accent: 'from-pink-400/20 to-burgundy-900/65 border-pink-300/45',
  },
  {
    id: 'stars',
    targetId: 'secret-rooms',
    title: 'Discover Hidden Stars',
    desc: 'Unlock all 5 secret rooms & collect every hidden wish.',
    icon: Star,
    accent: 'from-emerald-400/20 to-obsidian/75 border-emerald-300/45',
  },
];

export default function InteractiveChoicesHub({
  herName = 'Subham Smaranika Angel',
  enableConfetti = true,
  reducedMotion = false,
  onSelectTarget,
}) {
  const names = getNameVariants(herName);
  const [pulseId, setPulseId] = useState(null);

  const handleChoose = (choice) => {
    setPulseId(choice.id);
    if (choice.id === 'surprise') {
      audioEngine.playGiftUnwrap();
      if (enableConfetti && !reducedMotion) {
        confetti({
          particleCount: 55,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#e6c27a', '#f7e6b7', '#f472b6'],
        });
      }
    } else if (choice.id === 'stars') {
      audioEngine.playSecretReveal();
    } else {
      audioEngine.playWishSparkle();
    }

    window.setTimeout(() => {
      setPulseId(null);
      onSelectTarget?.(choice.targetId);
    }, 240);
  };

  return (
    <section
      id="choices"
      className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="luxury-glass-gold rounded-[2rem] border border-champagne-300/35 p-6 text-center sm:p-9">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/65 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Choose Your Path</span>
        </span>
        <h2 className="gold-gradient-text mt-3 font-display text-2xl font-bold sm:text-4xl">
          Where Would You Like to Go First, {names.last}?
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHOICES.map((c) => {
            const Icon = c.icon;
            const active = pulseId === c.id;
            return (
              <motion.button
                key={c.id}
                type="button"
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                animate={active ? { scale: 1.06 } : { scale: 1 }}
                onClick={() => handleChoose(c)}
                className={`group flex flex-col items-center rounded-3xl border bg-gradient-to-br p-5 text-center transition ${c.accent} hover:shadow-gold`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-champagne-300/40 bg-obsidian/70 text-champagne-200 transition group-hover:scale-110">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 font-display text-lg font-bold text-champagne-100">
                  {c.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-champagne-100/75">
                  {c.desc}
                </p>
                <span className="mt-4 text-[11px] font-bold uppercase tracking-wider text-champagne-300">
                  Begin →
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
