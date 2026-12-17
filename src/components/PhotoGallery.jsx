import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Grid,
  ImageOff,
  Pause,
  Play,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

const FRAME_THEMES = {
  'portrait-frame': {
    label: 'Gold Portrait Frame',
    cardClass:
      'luxury-glass-gold border-2 border-champagne-300/60 ring-1 ring-champagne-200/25 ring-offset-2 ring-offset-obsidian rounded-3xl p-3.5 text-champagne-100',
    imgWrapClass: 'rounded-2xl border border-champagne-300/35 bg-obsidian/90',
    titleClass: 'text-champagne-300/90',
    quoteClass: 'text-champagne-100',
    captionClass: 'text-champagne-200/75',
  },
  polaroid: {
    label: 'Polaroid Memory',
    cardClass:
      'bg-gradient-to-b from-[#faf4ea] to-[#efe3d1] border border-champagne-200/80 rounded-2xl p-3.5 pb-5 text-obsidian shadow-[0_20px_50px_rgba(0,0,0,0.65)] -rotate-[0.6deg] hover:rotate-0',
    imgWrapClass: 'rounded-xl border border-stone-300/80 bg-stone-900',
    titleClass: 'text-burgundy-800',
    quoteClass: 'text-stone-900',
    captionClass: 'text-stone-700',
  },
  minimal: {
    label: 'Minimal Editorial',
    cardClass:
      'bg-white/[0.04] backdrop-blur-md border border-white/15 rounded-3xl p-3 text-champagne-100 hover:border-champagne-200/45',
    imgWrapClass: 'rounded-2xl bg-obsidian/85',
    titleClass: 'text-rosepetal-300/90',
    quoteClass: 'text-champagne-100',
    captionClass: 'text-champagne-100/70',
  },
  'golden-reveal': {
    label: 'Golden Halo Reveal',
    cardClass:
      'bg-gradient-to-br from-burgundy-900/90 via-obsidian/95 to-royal-950/90 border border-champagne-300/55 rounded-3xl p-3.5 text-champagne-100 shadow-[0_0_38px_rgba(230,194,122,0.22)]',
    imgWrapClass: 'rounded-2xl border border-champagne-300/45 bg-obsidian/90 shadow-[inset_0_0_24px_rgba(230,194,122,0.16)]',
    titleClass: 'text-champagne-200',
    quoteClass: 'text-champagne-100',
    captionClass: 'text-champagne-200/75',
  },
  'cinematic-wide': {
    label: 'Cinema Widescreen',
    cardClass:
      'bg-obsidian/90 border border-champagne-300/35 rounded-[1.75rem] p-3 text-champagne-100 shadow-[0_24px_55px_rgba(0,0,0,0.8)]',
    imgWrapClass: 'rounded-2xl border border-champagne-300/25 bg-black',
    titleClass: 'text-sky-300/90',
    quoteClass: 'text-champagne-100',
    captionClass: 'text-champagne-200/75',
  },
  'timeline-badge': {
    label: 'Birthday Crest',
    cardClass:
      'luxury-glass border border-rosepetal-400/40 bg-gradient-to-br from-burgundy-950/95 to-obsidian/95 rounded-3xl p-3.5 text-champagne-100',
    imgWrapClass: 'rounded-2xl border border-rosepetal-300/30 bg-obsidian/85',
    titleClass: 'text-rosepetal-200',
    quoteClass: 'text-champagne-100',
    captionClass: 'text-champagne-200/75',
  },
};

function needsContainFraming(item) {
  return (
    Boolean(item?.isEntrance) ||
    item?.slotKey === 'eye' ||
    item?.aspect === 'wide' ||
    item?.aspect === 'landscape'
  );
}

function getCardImageClasses(item) {
  if (needsContainFraming(item)) {
    return 'object-contain bg-obsidian/90 p-1.5';
  }
  return `object-cover ${item?.objectPos || 'object-top'}`;
}

function LazyFadeImage({ src, alt, className }) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-obsidian/90 p-4 text-center text-champagne-300/75">
        <ImageOff className="h-7 w-7 opacity-75" />
        <span className="text-xs font-medium">{alt || 'Portrait unavailable'}</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => {
        setFailed(true);
        setLoaded(true);
      }}
      className={`${className} transition-opacity duration-500 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}

function TiltPhotoCard({ item, idx, onOpen, cardClassName, children }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 8,
      ry: (nx - 0.5) * 10,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 26, rotateX: 10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay: Math.min(idx * 0.05, 0.35) }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      style={{ transformStyle: 'preserve-3d', perspective: '900px' }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label={`View ${item.title || item.caption} in full-screen gallery`}
      className={`group relative flex cursor-pointer flex-col overflow-hidden transition-all duration-500 hover:shadow-gold ${cardClassName}`}
    >
      {children}
    </motion.article>
  );
}

export default function PhotoGallery({
  photos = [],
  secretNode,
  onSpawnHearts,
  favouriteIds = [],
  onToggleFavourite,
}) {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [viewMode, setViewMode] = useState('spotlight'); // 'spotlight' | 'grid' | 'slideshow'
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'new' | 'classic'
  const [slideIdx, setSlideIdx] = useState(0);
  const [playingSlide, setPlayingSlide] = useState(false);
  const [returnGreeting, setReturnGreeting] = useState(false);

  const touchStartXRef = useRef(null);
  const galleryRef = useRef(null);
  const visitedOnceRef = useRef(false);
  const leftOnceRef = useRef(false);

  useEffect(() => {
    const el = galleryRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (visitedOnceRef.current && leftOnceRef.current) {
            setReturnGreeting(true);
          }
          visitedOnceRef.current = true;
        } else if (visitedOnceRef.current) {
          leftOnceRef.current = true;
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const newlyAddedPhotos = photos.filter((p) => p.url.includes('discovered-'));
  const classicPhotos = photos.filter((p) => !p.url.includes('discovered-'));
  const displayedPhotos =
    filterTab === 'new' && newlyAddedPhotos.length > 0
      ? newlyAddedPhotos
      : filterTab === 'classic' && classicPhotos.length > 0
      ? classicPhotos
      : photos;

  const safeSlideIdx = displayedPhotos.length > 0 ? slideIdx % displayedPhotos.length : 0;
  const activeSpotlight = displayedPhotos[safeSlideIdx] || null;
  const spotlightTheme =
    FRAME_THEMES[activeSpotlight?.presentationStyle] || FRAME_THEMES['portrait-frame'];

  useEffect(() => {
    if (viewMode !== 'slideshow' || !playingSlide || displayedPhotos.length <= 1) return undefined;
    const t = window.setInterval(() => {
      setSlideIdx((p) => (p + 1) % displayedPhotos.length);
    }, 3400);
    return () => clearInterval(t);
  }, [viewMode, playingSlide, displayedPhotos.length]);

  const goPrevSpotlight = useCallback(() => {
    if (displayedPhotos.length === 0) return;
    audioEngine.playSoftClick();
    setSlideIdx((p) => (p - 1 + displayedPhotos.length) % displayedPhotos.length);
  }, [displayedPhotos.length]);

  const goNextSpotlight = useCallback(() => {
    if (displayedPhotos.length === 0) return;
    audioEngine.playSoftClick();
    setSlideIdx((p) => (p + 1) % displayedPhotos.length);
  }, [displayedPhotos.length]);

  const openLightbox = (idx, event) => {
    audioEngine.playSoftClick();
    if (event?.clientX || event?.currentTarget) {
      const rect = event.currentTarget?.getBoundingClientRect?.();
      onSpawnHearts?.(
        event.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2),
        event.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2),
        6
      );
    }
    setActiveLightboxIndex(idx);
  };

  const closeLightbox = () => {
    audioEngine.playSoftClick();
    setActiveLightboxIndex(null);
  };

  const showPrev = useCallback(
    (e) => {
      e?.stopPropagation();
      if (displayedPhotos.length === 0) return;
      audioEngine.playSoftClick();
      setActiveLightboxIndex((prev) =>
        prev === null ? 0 : (prev - 1 + displayedPhotos.length) % displayedPhotos.length
      );
    },
    [displayedPhotos.length]
  );

  const showNext = useCallback(
    (e) => {
      e?.stopPropagation();
      if (displayedPhotos.length === 0) return;
      audioEngine.playSoftClick();
      setActiveLightboxIndex((prev) =>
        prev === null ? 0 : (prev + 1) % displayedPhotos.length
      );
    },
    [displayedPhotos.length]
  );

  // Keyboard navigation for both Fullscreen Lightbox and Spotlight view
  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeLightboxIndex !== null) {
        if (e.key === 'Escape') setActiveLightboxIndex(null);
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'ArrowRight') showNext();
        return;
      }
      const galleryEl = document.getElementById('gallery');
      if (!galleryEl) return;
      const rect = galleryEl.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.25;
      if (inView && (viewMode === 'spotlight' || viewMode === 'slideshow')) {
        if (e.key === 'ArrowLeft') goPrevSpotlight();
        if (e.key === 'ArrowRight') goNextSpotlight();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLightboxIndex, viewMode, showPrev, showNext, goPrevSpotlight, goNextSpotlight]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (onLeft, onRight) => (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX === 'number') {
      const dx = endX - touchStartXRef.current;
      if (Math.abs(dx) > 42) {
        if (dx < 0) onLeft();
        else onRight();
      }
    }
    touchStartXRef.current = null;
  };

  const activePhoto =
    activeLightboxIndex !== null ? displayedPhotos[activeLightboxIndex] : null;

  return (
    <section
      id="gallery"
      ref={galleryRef}
      className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-burgundy-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Camera className="h-3.5 w-3.5" />
          <span>Curated Portrait Collection</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          A COLLECTION OF BEAUTIFUL MOMENTS
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Explore each portrait in Featured Spotlight, view all unique frame designs side by side, or swipe seamlessly in fullscreen.
        </p>

        {/* View Mode Switch */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPlayingSlide(false);
              setViewMode('spotlight');
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              viewMode === 'spotlight'
                ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                : 'border border-champagne-300/25 bg-obsidian/55 text-champagne-200/75'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Featured Spotlight</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPlayingSlide(false);
              setViewMode('grid');
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              viewMode === 'grid'
                ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                : 'border border-champagne-300/25 bg-obsidian/55 text-champagne-200/75'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>All Portraits ({displayedPhotos.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setPlayingSlide(true);
              setViewMode('slideshow');
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              viewMode === 'slideshow'
                ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                : 'border border-champagne-300/25 bg-obsidian/55 text-champagne-200/75'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Cinematic Slideshow</span>
          </button>
        </div>

        {/* Collection Filter Tabs */}
        {photos.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'all', label: `All Portraits (${photos.length})` },
              ...(newlyAddedPhotos.length > 0
                ? [{ id: 'new', label: `Newly Added (${newlyAddedPhotos.length})` }]
                : []),
              ...(classicPhotos.length > 0
                ? [{ id: 'classic', label: `Classic Collection (${classicPhotos.length})` }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playSoftClick();
                  setFilterTab(tab.id);
                  setSlideIdx(0);
                  setActiveLightboxIndex(null);
                }}
                className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${
                  filterTab === tab.id
                    ? 'gold-shimmer-btn text-obsidian shadow-gold'
                    : 'border border-champagne-300/25 bg-obsidian/55 text-champagne-200/80 hover:border-champagne-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {secretNode && <div className="mt-4 flex justify-center">{secretNode}</div>}

        <AnimatePresence>
          {returnGreeting && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-burgundy-900/70 px-4 py-1.5 text-xs font-medium text-champagne-100 shadow-gold"
            >
              <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
              <span>Welcome back to Photo Memories — every frame holds a quiet glow.</span>
              <button
                type="button"
                onClick={() => setReturnGreeting(false)}
                aria-label="Dismiss welcome back note"
                className="ml-1 text-champagne-300 hover:text-champagne-100"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {(viewMode === 'spotlight' || viewMode === 'slideshow') && activeSpotlight ? (
        <div
          className="mx-auto mt-10 max-w-2xl"
          style={{ perspective: '1200px' }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd(goNextSpotlight, goPrevSpotlight)}
        >
          <div
            className={`relative overflow-hidden p-5 transition-all duration-500 sm:p-7 ${
              spotlightTheme.cardClass
            }`}
          >
              <div
                onClick={(e) => openLightbox(safeSlideIdx, e)}
                role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openLightbox(safeSlideIdx);
                }
              }}
              className={`relative mx-auto w-full cursor-pointer overflow-hidden ${
                activeSpotlight.aspect === 'wide'
                  ? 'aspect-[16/10]'
                  : activeSpotlight.aspect === 'landscape'
                  ? 'aspect-[4/3]'
                  : 'aspect-[4/5] max-h-[60vh]'
              } ${spotlightTheme.imgWrapClass}`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSpotlight.id}
                  initial={{ opacity: 0, scale: 1.04, rotateY: 5 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 0.96, rotateY: -5 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="h-full w-full"
                >
                  <LazyFadeImage
                    src={activeSpotlight.url}
                    alt={activeSpotlight.title || activeSpotlight.caption}
                    className={`photo-crisp h-full w-full ${getCardImageClasses(activeSpotlight)}`}
                  />
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/40 bg-obsidian/75 text-champagne-200">
                <Expand className="h-4 w-4" />
              </div>
              <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-champagne-300/35 bg-obsidian/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-champagne-300">
                {safeSlideIdx + 1} / {displayedPhotos.length} · {spotlightTheme.label}
              </span>
            </div>

            <div className="mt-5 text-center">
              <span className={`block text-[10px] font-bold uppercase tracking-[0.22em] ${spotlightTheme.titleClass}`}>
                {activeSpotlight.title || activeSpotlight.subtitle}
              </span>
              <p className={`mt-1.5 font-display text-2xl italic leading-snug ${spotlightTheme.quoteClass}`}>
                &ldquo;{activeSpotlight.caption}&rdquo;
              </p>
              {activeSpotlight.birthdayCaption && (
                <p className={`mt-2 inline-flex items-center justify-center gap-1.5 text-xs ${spotlightTheme.captionClass}`}>
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>{activeSpotlight.birthdayCaption}</span>
                </p>
              )}
              {displayedPhotos.length > 1 && safeSlideIdx === displayedPhotos.length - 1 && (
                <p className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-burgundy-900/75 px-3.5 py-1 text-[11px] font-semibold text-champagne-200">
                  <Sparkles className="h-3 w-3 text-champagne-300" />
                  <span>Final portrait in this gallery — wishing you sunlit moments all year!</span>
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={goPrevSpotlight}
                aria-label="Previous portrait"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/45 bg-obsidian/75 text-champagne-100 hover:border-champagne-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSoftClick();
                  setViewMode('slideshow');
                  setPlayingSlide((p) => !p);
                }}
                aria-label={playingSlide ? 'Pause slideshow' : 'Play slideshow'}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-champagne-300/45 bg-obsidian/75 px-4 text-xs font-semibold text-champagne-100 hover:border-champagne-300"
              >
                {playingSlide ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playingSlide ? 'Pause' : 'Auto Play'}</span>
              </button>
              <button
                type="button"
                onClick={goNextSpotlight}
                aria-label="Next portrait"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/45 bg-obsidian/75 text-champagne-100 hover:border-champagne-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => openLightbox(safeSlideIdx, e)}
                className="gold-shimmer-btn inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold text-obsidian"
              >
                <Expand className="h-3.5 w-3.5" />
                <span>Fullscreen</span>
              </button>
              {onToggleFavourite && activeSpotlight && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSoftClick();
                    onToggleFavourite(activeSpotlight.id);
                  }}
                  aria-pressed={favouriteIds.includes(activeSpotlight.id)}
                  aria-label={
                    favouriteIds.includes(activeSpotlight.id)
                      ? 'Remove from keepsake favourites'
                      : 'Save to keepsake favourites'
                  }
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${
                    favouriteIds.includes(activeSpotlight.id)
                      ? 'border-champagne-300 bg-champagne-300/20 text-champagne-200'
                      : 'border-champagne-300/40 bg-obsidian/75 text-champagne-200 hover:border-champagne-300'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 text-champagne-300 ${
                      favouriteIds.includes(activeSpotlight.id) ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {favouriteIds.includes(activeSpotlight.id) ? 'Favourited' : 'Favourite'}
                  </span>
                </button>
              )}
            </div>

            {/* Scrollable Thumbnail Selector Strip */}
            {displayedPhotos.length > 1 && (
              <div className="mt-5 flex items-center gap-2 overflow-x-auto border-t border-champagne-300/20 pb-1 pt-4">
                {displayedPhotos.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playSoftClick();
                      setSlideIdx(i);
                      setPlayingSlide(false);
                    }}
                    aria-label={`Select portrait ${i + 1}: ${p.title || p.caption}`}
                    className={`h-14 w-12 shrink-0 overflow-hidden rounded-xl border transition ${
                      i === safeSlideIdx
                        ? 'scale-105 border-champagne-300 ring-2 ring-champagne-300/60'
                        : 'border-champagne-300/25 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={p.url}
                      alt={p.title || p.caption}
                      loading="lazy"
                      className={`h-full w-full ${
                        needsContainFraming(p)
                          ? 'object-contain bg-obsidian'
                          : `object-cover ${p.objectPos || 'object-top'}`
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Varied Multi-Frame Curated Gallery Grid */
        <div
          className={`mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 ${
            displayedPhotos.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
          style={{ perspective: '1200px' }}
        >
          {displayedPhotos.map((item, idx) => {
            const theme = FRAME_THEMES[item.presentationStyle] || FRAME_THEMES['portrait-frame'];
            const aspectClass =
              item.aspect === 'wide'
                ? 'aspect-[16/10]'
                : item.aspect === 'landscape'
                ? 'aspect-[4/3]'
                : item.aspect === 'square'
                ? 'aspect-square'
                : 'aspect-[3/4]';

            return (
              <TiltPhotoCard
                key={item.id}
                item={item}
                idx={idx}
                onOpen={(e) => openLightbox(idx, e)}
                cardClassName={theme.cardClass}
              >
                <div className={`relative ${aspectClass} w-full overflow-hidden ${theme.imgWrapClass}`}>
                  <LazyFadeImage
                    src={item.url}
                    alt={item.title || item.caption}
                    className={`photo-crisp h-full w-full ${getCardImageClasses(
                      item
                    )} transition duration-700 ease-out group-hover:scale-105`}
                  />

                  <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full border border-champagne-300/35 bg-obsidian/80 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-champagne-200">
                    {idx + 1} / {displayedPhotos.length}
                  </span>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                  <div className="pointer-events-none absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/40 bg-obsidian/80 text-champagne-200 opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-center px-2.5 pb-2 pt-4 text-center">
                  <span className={`mb-1 text-[10px] font-bold uppercase tracking-[0.22em] ${theme.titleClass}`}>
                    {item.title || theme.label}
                  </span>
                  <p className={`font-display text-lg italic leading-relaxed sm:text-xl ${theme.quoteClass}`}>
                    &ldquo;{item.caption}&rdquo;
                  </p>
                  {item.birthdayCaption && (
                    <p className={`mt-1.5 text-[11px] leading-relaxed ${theme.captionClass}`}>
                      {item.birthdayCaption}
                    </p>
                  )}
                </div>
              </TiltPhotoCard>
            );
          })}
        </div>
      )}

      {/* Full-Screen Cinematic Lightbox with Touch Swipe & Full Identity */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd(showNext, showPrev)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4 backdrop-blur-xl sm:p-8"
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-950/85 text-champagne-100 transition hover:border-champagne-300 sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-950/85 text-champagne-100 transition hover:border-champagne-300 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={showNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-950/85 text-champagne-100 transition hover:border-champagne-300 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.92, rotateY: 8 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.35 }}
              onClick={(e) => e.stopPropagation()}
              className="luxury-glass-gold relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl p-4 sm:p-6"
            >
              <div className="relative flex max-h-[64vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-obsidian/80">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.title || activePhoto.caption}
                  className="photo-crisp max-h-[64vh] w-auto max-w-full rounded-2xl object-contain"
                />
              </div>

              <div className="mt-4 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                <div className="flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300">
                    {activePhoto.title || activePhoto.subtitle}
                  </span>
                  <p className="mt-0.5 font-display text-xl italic text-champagne-100 sm:text-2xl">
                    &ldquo;{activePhoto.caption}&rdquo;
                  </p>
                  {activePhoto.birthdayCaption && (
                    <p className="mt-1 text-xs text-champagne-200/75">
                      {activePhoto.birthdayCaption}
                    </p>
                  )}
                  {activeLightboxIndex === displayedPhotos.length - 1 && displayedPhotos.length > 1 && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 bg-champagne-300/10 px-3 py-1 text-[11px] font-medium text-champagne-200">
                      <Sparkles className="h-3 w-3 text-champagne-300" />
                      Every portrait holds its own quiet brightness — wishing you many more moments like these ahead.
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {onToggleFavourite && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSoftClick();
                        onToggleFavourite(activePhoto.id);
                      }}
                      aria-pressed={favouriteIds.includes(activePhoto.id)}
                      aria-label={
                        favouriteIds.includes(activePhoto.id)
                          ? 'Remove from keepsake favourites'
                          : 'Save to keepsake favourites'
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        favouriteIds.includes(activePhoto.id)
                          ? 'border-champagne-300 bg-champagne-300/25 text-champagne-200'
                          : 'border-champagne-300/35 bg-obsidian/70 text-champagne-200 hover:border-champagne-300'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 text-champagne-300 ${
                          favouriteIds.includes(activePhoto.id) ? 'fill-current' : ''
                        }`}
                      />
                      <span>
                        {favouriteIds.includes(activePhoto.id) ? 'Saved' : 'Favourite'}
                      </span>
                    </button>
                  )}
                  <span className="shrink-0 rounded-full border border-champagne-300/30 bg-obsidian/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-champagne-300">
                    {activeLightboxIndex + 1} / {displayedPhotos.length}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
