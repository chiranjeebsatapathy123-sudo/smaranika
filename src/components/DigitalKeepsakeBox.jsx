import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  BookmarkCheck,
  Cake,
  Gift,
  Heart,
  Image as ImageIcon,
  MailOpen,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

function needsContainFrame(photo) {
  return photo?.aspect === 'wide' || photo?.id === 'photo-c5cbcab3' || photo?.id === 'photo-883957a5';
}

function KeepsakeGiftBoxVisual({ isOpening, reducedMotion }) {
  return (
    <div
      className="relative mx-auto flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64"
      style={{ perspective: '900px' }}
    >
      {/* Soft warm spotlight beneath and behind the 3D gift */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(230,194,122,0.34),rgba(136,24,65,0.22)_58%,transparent_75%)] blur-xl"
      />

      {/* 3D Rotating Gift Cube */}
      <motion.div
        animate={
          reducedMotion
            ? {}
            : isOpening
            ? { rotateY: 22, rotateX: -12, scale: 1.07 }
            : {
                rotateY: [-18, 22, -18],
                rotateX: [-12, -16, -12],
                y: [0, -7, 0],
              }
        }
        transition={
          isOpening
            ? { duration: 0.42, ease: 'easeOut' }
            : { duration: 8, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative h-32 w-32 sm:h-36 sm:w-36"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-sm border border-[#e6c27a]/65 bg-gradient-to-br from-[#6b1434] via-[#4a0e24] to-[#2e0717] shadow-2xl"
          style={{ transform: 'translateZ(68px)' }}
        >
          <div className="h-full w-6 bg-gradient-to-r from-[#b8893a] via-[#f5dfb0] to-[#b8893a] shadow-inner" />
          <div className="absolute inset-x-0 h-5 bg-gradient-to-b from-[#b8893a] via-[#f5dfb0] to-[#b8893a] opacity-90" />
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-sm border border-[#e6c27a]/55 bg-gradient-to-br from-[#551029] to-[#270613]"
          style={{ transform: 'rotateY(180deg) translateZ(68px)' }}
        >
          <div className="h-full w-6 bg-gradient-to-r from-[#b8893a] via-[#f5dfb0] to-[#b8893a]" />
        </div>

        {/* Right Face */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-sm border border-[#e6c27a]/55 bg-gradient-to-br from-[#5c112d] to-[#2c0716]"
          style={{ transform: 'rotateY(90deg) translateZ(68px)' }}
        >
          <div className="h-full w-6 bg-gradient-to-r from-[#b8893a] via-[#f5dfb0] to-[#b8893a]" />
          <div className="absolute inset-x-0 h-5 bg-gradient-to-b from-[#b8893a] via-[#f5dfb0] to-[#b8893a] opacity-90" />
        </div>

        {/* Left Face */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-sm border border-[#e6c27a]/55 bg-gradient-to-br from-[#75183b] to-[#390a1d]"
          style={{ transform: 'rotateY(-90deg) translateZ(68px)' }}
        >
          <div className="h-full w-6 bg-gradient-to-r from-[#b8893a] via-[#f5dfb0] to-[#b8893a]" />
          <div className="absolute inset-x-0 h-5 bg-gradient-to-b from-[#b8893a] via-[#f5dfb0] to-[#b8893a] opacity-90" />
        </div>

        {/* Bottom Face */}
        <div
          className="absolute inset-0 rounded-sm bg-[#1f0410]"
          style={{ transform: 'rotateX(-90deg) translateZ(68px)' }}
        />

        {/* Inner Golden Light Glow (Visible on lid open) */}
        <div
          className="absolute inset-2 rounded-sm bg-[radial-gradient(circle,#fbf3e0,#e6c27a_55%,transparent)] blur-sm"
          style={{ transform: 'rotateX(90deg) translateZ(64px)', opacity: isOpening ? 0.95 : 0.35 }}
        />

        {/* Hinged 3D Gift Lid + Ribbon Bow */}
        <motion.div
          animate={
            isOpening
              ? { rotateX: 118, y: -26, z: -18 }
              : { rotateX: 90, y: 0, z: 0 }
          }
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="absolute -inset-1.5 flex items-center justify-center rounded-sm border-2 border-[#e6c27a]/80 bg-gradient-to-br from-[#7d183e] via-[#520e29] to-[#320718] shadow-gold"
          style={{
            transformOrigin: 'top center',
            transform: 'rotateX(90deg) translateZ(72px)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Crossed ribbons on lid top */}
          <div className="h-full w-6 bg-gradient-to-r from-[#b8893a] via-[#fbf3e0] to-[#b8893a]" />
          <div className="absolute inset-x-0 h-6 bg-gradient-to-b from-[#b8893a] via-[#fbf3e0] to-[#b8893a]" />

          {/* Champagne Gold Bow Loops */}
          <div
            className="pointer-events-none absolute flex items-center justify-center"
            style={{ transform: 'translateZ(14px)' }}
          >
            <span className="h-7 w-7 -translate-x-2.5 rotate-[-24deg] rounded-full border-[3px] border-[#fbf3e0] bg-[#e6c27a]/70 shadow" />
            <span className="h-7 w-7 translate-x-2.5 rotate-[24deg] rounded-full border-[3px] border-[#fbf3e0] bg-[#e6c27a]/70 shadow" />
            <span className="absolute h-4 w-4 rounded-full border border-[#fbf3e0] bg-[#f5dfb0] shadow-md" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function DigitalKeepsakeBox({
  herName = 'Subham Smaranika Angel',
  keepsakePhotos = [],
  keepsakeConfig = null,
  favouriteIds = [],
  onToggleFavourite,
  onClearFavourites,
  onNavigateChapter,
  enableConfetti = true,
  reducedMotion = false,
}) {
  const curatedIds = Array.isArray(keepsakeConfig?.curatedIds)
    ? keepsakeConfig.curatedIds
    : [];
  const keepsakeNotes = Array.isArray(keepsakeConfig?.notes)
    ? keepsakeConfig.notes
    : [];
  const finalParagraphs = Array.isArray(keepsakeConfig?.finalMessageParagraphs)
    ? keepsakeConfig.finalMessageParagraphs
    : [];

  const [isOpening, setIsOpening] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('highlights'); // 'highlights' | 'favourites'
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    if (!lightboxPhoto) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  const curatedPhotos = useMemo(() => {
    if (!keepsakePhotos.length) return [];
    const byId = new Map(keepsakePhotos.map((p) => [p.id, p]));
    const picked = [];
    for (const id of curatedIds) {
      if (byId.has(id)) picked.push(byId.get(id));
    }
    for (const p of keepsakePhotos) {
      if (picked.length >= 6) break;
      if (!picked.some((x) => x.id === p.id)) picked.push(p);
    }
    return picked;
  }, [keepsakePhotos, curatedIds]);

  const favouritePhotos = useMemo(() => {
    const favSet = new Set(favouriteIds);
    return keepsakePhotos.filter((p) => favSet.has(p.id));
  }, [keepsakePhotos, favouriteIds]);

  const visiblePhotos = activeTab === 'favourites' ? favouritePhotos : curatedPhotos;

  const handleOpenGiftBox = () => {
    if (isOpening || isOpen) return;
    setIsOpening(true);
    audioEngine.playGiftUnwrap();
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 55,
        spread: 68,
        origin: { y: 0.65 },
        colors: ['#e6c27a', '#fbf3e0', '#6b1434'],
      });
    }
    window.setTimeout(() => {
      setIsOpening(false);
      setIsOpen(true);
    }, reducedMotion ? 80 : 440);
  };

  const handleCloseKeepsake = () => {
    audioEngine.playSoftClick();
    setLightboxPhoto(null);
    setIsOpen(false);
  };

  const handleRevisitSection = (sectionId) => {
    audioEngine.playSoftClick();
    onNavigateChapter?.(sectionId);
  };

  const handleClearFavs = () => {
    audioEngine.playSoftClick();
    onClearFavourites?.();
    setClearedNotice(true);
    window.setTimeout(() => setClearedNotice(false), 2600);
  };

  return (
    <div id="keepsake-box" className="mx-auto mt-12 w-full max-w-4xl text-left">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="keepsake-closed"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45 }}
            className="luxury-glass-gold relative overflow-hidden rounded-[2rem] border border-champagne-300/45 bg-gradient-to-b from-burgundy-950/90 via-[#220714]/95 to-obsidian/95 px-6 py-9 text-center sm:px-10 sm:py-11"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/70 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-champagne-300">
              <Gift className="h-3.5 w-3.5" />
              <span>Digital Birthday Keepsake</span>
            </span>

            <h3 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-4xl">
              A Little Something to Keep
            </h3>
            <p className="mx-auto mt-2.5 max-w-lg text-sm text-champagne-100/80 sm:text-base">
              Tap the ribbon-wrapped gift box to open a quiet scrapbook of selected portraits, saved favourites, and birthday notes to revisit anytime.
            </p>

            <button
              type="button"
              onClick={handleOpenGiftBox}
              disabled={isOpening}
              aria-label="Open A Little Something to Keep gift box"
              className="group mx-auto mt-4 flex flex-col items-center rounded-3xl px-6 py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-300"
            >
              <KeepsakeGiftBoxVisual isOpening={isOpening} reducedMotion={reducedMotion} />
              <span className="gold-shimmer-btn mt-1 inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-extrabold uppercase tracking-[0.2em] text-obsidian shadow-gold transition group-hover:scale-[1.03]">
                <Sparkles className="h-4 w-4" />
                <span>{isOpening ? 'Opening Keepsake...' : 'Open Keepsake Gift'}</span>
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="keepsake-open"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative overflow-hidden rounded-[2rem] border-2 border-[#c59643]/60 bg-[#fbf3e0] px-5 py-7 text-[#2b0714] shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:px-9 sm:py-10"
          >
            {/* Subtle warm ivory paper sheen & gold inner corner borders */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-[#b8893a]/30"
            />

            <div className="relative z-10">
              {/* Header Bar */}
              <div className="flex flex-col items-start justify-between gap-4 border-b border-[#6b1434]/15 pb-5 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6b1434]/25 bg-[#6b1434]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#6b1434]">
                    <BookmarkCheck className="h-3.5 w-3.5 text-[#a16c23]" />
                    <span>Personal Memory Keepsake</span>
                  </span>
                  <h3 className="mt-2.5 font-display text-2xl font-bold text-[#4a0e24] sm:text-3xl">
                    A Little Something to Keep
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#6b1434]/80 sm:text-sm">
                    Collected especially for {herName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseKeepsake}
                  aria-label="Return to final birthday screen"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#6b1434]/30 bg-white/80 px-4 py-2 text-xs font-bold text-[#4a0e24] shadow-sm transition hover:bg-[#6b1434] hover:text-[#fbf3e0]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Return to Final Screen</span>
                </button>
              </div>

              {/* Filter Tabs: Curated Highlights vs Optional Favourites */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-full border border-[#6b1434]/20 bg-[#f4e5c8] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSoftClick();
                      setActiveTab('highlights');
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      activeTab === 'highlights'
                        ? 'bg-[#6b1434] text-[#fbf3e0] shadow-sm'
                        : 'text-[#5b1d34] hover:text-[#2b0714]'
                    }`}
                  >
                    Selected Moments ({curatedPhotos.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSoftClick();
                      setActiveTab('favourites');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      activeTab === 'favourites'
                        ? 'bg-[#6b1434] text-[#fbf3e0] shadow-sm'
                        : 'text-[#5b1d34] hover:text-[#2b0714]'
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    <span>Saved Favourites ({favouritePhotos.length})</span>
                  </button>
                </div>

                {favouriteIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearFavs}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6b1434]/25 bg-white/75 px-3.5 py-1.5 text-[11px] font-semibold text-[#6b1434] transition hover:bg-[#6b1434]/10"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Clear Saved Favourites</span>
                  </button>
                )}
              </div>

              {clearedNotice && (
                <p className="mt-2 text-xs font-semibold text-[#6b1434]">
                  Saved photo favourites have been cleared from browser storage.
                </p>
              )}

              {/* Scrapbook Photo Grid */}
              {visiblePhotos.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-[#6b1434]/30 bg-white/60 px-6 py-8 text-center">
                  <Star className="mx-auto h-6 w-6 text-[#b8893a]" />
                  <p className="mt-2 font-display text-xl font-semibold text-[#4a0e24]">
                    No favourite portraits saved yet
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-xs text-[#6b1434]/80 sm:text-sm">
                    Tap the optional star on any photograph in this keepsake or inside Photo Memories to keep your favourites gathered right here (saved only on this device).
                  </p>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePhotos.map((item) => {
                    const isFav = favouriteIds.includes(item.id);
                    const aspectClass =
                      item.aspect === 'wide'
                        ? 'aspect-[16/10]'
                        : item.aspect === 'landscape'
                        ? 'aspect-[4/3]'
                        : item.aspect === 'square'
                        ? 'aspect-square'
                        : 'aspect-[3/4]';

                    return (
                      <article
                        key={item.id}
                        className="group relative flex flex-col rounded-2xl border border-[#b8893a]/40 bg-white p-3.5 shadow-[0_10px_28px_rgba(74,14,36,0.1)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(74,14,36,0.16)]"
                      >
                        {/* Decorative gold tape strip at top */}
                        <span
                          aria-hidden="true"
                          className="mx-auto -mt-5 mb-2.5 h-3.5 w-16 rotate-[-2deg] rounded-sm border border-[#b8893a]/45 bg-[#f5dfb0]/85 shadow-sm"
                        />

                        <div
                          onClick={() => setLightboxPhoto(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setLightboxPhoto(item);
                            }
                          }}
                          aria-label={`Inspect keepsake portrait ${item.title || item.id}`}
                          className={`relative ${aspectClass} w-full cursor-pointer overflow-hidden rounded-xl border border-[#6b1434]/15 bg-[#1b0812]`}
                        >
                          <img
                            src={item.url}
                            alt={item.title || item.caption}
                            loading="lazy"
                            className={`photo-crisp h-full w-full transition duration-500 group-hover:scale-[1.03] ${
                              needsContainFrame(item)
                                ? 'object-contain'
                                : `object-cover ${item.objectPos || 'object-top'}`
                            }`}
                          />
                        </div>

                        <div className="mt-3 flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9b6a21]">
                            {item.title}
                          </span>
                          {onToggleFavourite && (
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playSoftClick();
                                onToggleFavourite(item.id);
                              }}
                              aria-pressed={isFav}
                              aria-label={
                                isFav
                                  ? `Remove ${item.title || 'portrait'} from favourites`
                                  : `Save ${item.title || 'portrait'} to favourites`
                              }
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                                isFav
                                  ? 'border-[#b8893a] bg-[#6b1434] text-[#fbf3e0]'
                                  : 'border-[#6b1434]/20 bg-[#fbf3e0] text-[#6b1434]/75 hover:border-[#b8893a]'
                              }`}
                            >
                              <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          )}
                        </div>

                        <p className="mt-1.5 font-display text-lg font-medium italic leading-snug text-[#2b0714]">
                          &ldquo;{item.caption}&rdquo;
                        </p>
                        {item.birthdayCaption && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[#5e283b]/85">
                            {item.birthdayCaption}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Friendly Birthday Notes Trio */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {keepsakeNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-2xl border border-[#b8893a]/40 bg-[#f6e8cc]/70 p-4"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8d5c18]">
                      {note.badge}
                    </span>
                    <h4 className="mt-1 font-display text-lg font-bold text-[#4a0e24]">
                      {note.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4a0e24]/85 sm:text-sm">
                      {note.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Final Personal Birthday Note (Exact Phase 11 Message) */}
              <div className="mt-8 rounded-3xl border border-[#6b1434]/25 bg-gradient-to-br from-[#6b1434] via-[#4a0e24] to-[#2e0717] px-6 py-7 text-center text-[#fbf3e0] shadow-lg sm:px-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-obsidian/45 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                  <Heart className="h-3 w-3 text-rosepetal-300" />
                  <span>A Keepsake Note For {herName}</span>
                </span>
                <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                  {finalParagraphs.map((para, i) => (
                    <p
                      key={`kp-${i}`}
                      className={`font-display leading-relaxed ${
                        i === finalParagraphs.length - 1
                          ? 'gold-gradient-text pt-1 text-2xl font-bold sm:text-3xl'
                          : 'text-lg italic text-champagne-100 sm:text-xl'
                      }`}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>

              {/* Revisit Experience Navigation Controls (No Full Restart Required) */}
              <div className="mt-8 border-t border-[#6b1434]/15 pt-6">
                <p className="text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#6b1434]/80">
                  Revisit Any Moment Anytime
                </p>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRevisitSection('letter')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6b1434]/30 bg-white px-4 py-2 text-xs font-bold text-[#4a0e24] transition hover:bg-[#6b1434] hover:text-[#fbf3e0]"
                  >
                    <MailOpen className="h-3.5 w-3.5" />
                    <span>Reopen Letter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevisitSection('gallery')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6b1434]/30 bg-white px-4 py-2 text-xs font-bold text-[#4a0e24] transition hover:bg-[#6b1434] hover:text-[#fbf3e0]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Revisit Photos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevisitSection('wishes')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6b1434]/30 bg-white px-4 py-2 text-xs font-bold text-[#4a0e24] transition hover:bg-[#6b1434] hover:text-[#fbf3e0]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Explore Wishes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevisitSection('cake')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6b1434]/30 bg-white px-4 py-2 text-xs font-bold text-[#4a0e24] transition hover:bg-[#6b1434] hover:text-[#fbf3e0]"
                  >
                    <Cake className="h-3.5 w-3.5" />
                    <span>Replay Cake</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseKeepsake}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6b1434] px-4 py-2 text-xs font-bold text-[#fbf3e0] shadow-sm transition hover:bg-[#4a0e24]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Return to Final Screen</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keepsake Full-Size Portrait Viewer */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-lg sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#c59643]/60 bg-[#fbf3e0] p-4 text-[#2b0714] shadow-2xl sm:p-6"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close keepsake photo viewer"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#6b1434]/30 bg-white/90 text-[#4a0e24] transition hover:bg-[#6b1434] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex max-h-[62vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#190610]">
                <img
                  src={lightboxPhoto.url}
                  alt={lightboxPhoto.title || lightboxPhoto.caption}
                  className="photo-crisp max-h-[62vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-4 text-center sm:text-left">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b6a21]">
                  {lightboxPhoto.title}
                </span>
                <p className="mt-1 font-display text-xl italic text-[#2b0714] sm:text-2xl">
                  &ldquo;{lightboxPhoto.caption}&rdquo;
                </p>
                {lightboxPhoto.birthdayCaption && (
                  <p className="mt-1 text-xs text-[#5e283b]">{lightboxPhoto.birthdayCaption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
