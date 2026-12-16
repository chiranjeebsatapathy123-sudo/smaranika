import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Check, Copy, Shuffle } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

export default function Dest3Inspiration({ quotes = [], meta = {} }) {
  const [selectedCat, setSelectedCat] = useState('All');
  const [page, setPage] = useState(0);
  const [copiedId, setCopiedId] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(quotes.map((q) => q.category).filter(Boolean)))],
    [quotes]
  );

  const filtered = useMemo(() => {
    if (selectedCat === 'All') return quotes;
    return quotes.filter((q) => q.category === selectedCat);
  }, [quotes, selectedCat]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = page % totalPages;
  const slice = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const handleCopy = async (q) => {
    audioEngine.playSoftClick();
    try {
      await navigator.clipboard.writeText(`"${q.text}"`);
      setCopiedId(q.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="luxury-glass-gold rounded-[2rem] border border-emerald-300/35 bg-gradient-to-br from-[#0c2123]/90 to-obsidian/90 p-6 text-center sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-obsidian/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-200">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{meta.title || 'Destination 3 — The World of Inspiration'}</span>
        </span>
        <h3 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-4xl">
          Floating 3D Inspirational Sanctuary ({quotes.length} Quotes)
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-xs text-champagne-100/75 sm:text-sm">
          {meta.subtitle || 'Explore positive wisdom on success, happiness, confidence, courage, dreams & personal growth.'}
        </p>

        {/* Category Filter Chips */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setSelectedCat(c);
                setPage(0);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCat === c
                  ? 'gold-shimmer-btn text-obsidian shadow-gold'
                  : 'border border-champagne-300/25 bg-obsidian/65 text-champagne-200 hover:border-champagne-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPage((p) => (p + 1) % totalPages);
            }}
            className="rounded-full border border-champagne-300/35 px-4 py-1.5 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
          >
            Next Cards ({safePage + 1}/{totalPages}) →
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playWishSparkle();
              setPage(Math.floor(Math.random() * totalPages));
            }}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-emerald-950/60 px-4 py-1.5 text-xs font-semibold text-emerald-200"
          >
            <Shuffle className="h-3.5 w-3.5" /> Shuffle
          </button>
        </div>
      </div>

      {/* Floating 3D Quote Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" style={{ perspective: '1000px' }}>
        {slice.map((q) => (
          <motion.div
            key={q.id}
            whileHover={{ y: -6, rotateX: 4, rotateY: -4 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="luxury-glass-gold flex flex-col justify-between rounded-3xl border border-emerald-300/35 bg-gradient-to-br from-[#102627]/85 to-obsidian/90 p-6 shadow-gold"
          >
            <div>
              <span className="rounded-full border border-emerald-300/35 bg-obsidian/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-200">
                {q.category}
              </span>
              <p className="mt-4 font-display text-lg italic leading-relaxed text-champagne-100">
                &ldquo;{q.text}&rdquo;
              </p>
            </div>
            <div className="mt-5 flex justify-end border-t border-champagne-300/15 pt-3">
              <button
                type="button"
                onClick={() => handleCopy(q)}
                className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 px-3 py-1 text-[11px] font-semibold text-champagne-200 hover:border-champagne-300"
              >
                {copiedId === q.id ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                <span>{copiedId === q.id ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
