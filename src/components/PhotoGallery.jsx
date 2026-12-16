import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Expand, Film, Grid, Pause, Play, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

function LazyFadeImage({ src, alt, className }) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`${className} ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}

function TiltPhotoCard({ item, idx, onOpen, children }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 10,
      ry: (nx - 0.5) * 12,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, rotateX: 12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay: idx * 0.08 }}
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
      aria-label={`View ${item.caption} in full-screen gallery`}
      className="luxury-glass-gold group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl p-3 transition-shadow duration-500 hover:border-champagne-300/75 hover:shadow-gold"
    >
      {children}
    </motion.article>
  );
}

export default function PhotoGallery({ photos = [], secretNode }) {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'slideshow'
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'new' | 'classic'
  const [slideIdx, setSlideIdx] = useState(0);
  const [playingSlide, setPlayingSlide] = useState(true);

  const newlyAddedPhotos = photos.filter((p) => p.url.includes('discovered-'));
  const classicPhotos = photos.filter((p) => !p.url.includes('discovered-'));
  const displayedPhotos =
    filterTab === 'new' && newlyAddedPhotos.length > 0
      ? newlyAddedPhotos
      : filterTab === 'classic' && classicPhotos.length > 0
      ? classicPhotos
      : photos;

  useEffect(() => {
    if (viewMode !== 'slideshow' || !playingSlide || displayedPhotos.length <= 1) return undefined;
    const t = window.setInterval(() => {
      setSlideIdx((p) => (p + 1) % displayedPhotos.length);
    }, 3200);
    return () => clearInterval(t);
  }, [viewMode, playingSlide, displayedPhotos.length]);

  const openLightbox = (idx) => {
    audioEngine.playSoftClick();
    setActiveLightboxIndex(idx);
  };

  const closeLightbox = () => {
    audioEngine.playSoftClick();
    setActiveLightboxIndex(null);
  };

  const showPrev = (e) => {
    e?.stopPropagation();
    if (displayedPhotos.length === 0) return;
    audioEngine.playSoftClick();
    setActiveLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + displayedPhotos.length) % displayedPhotos.length
    );
  };

  const showNext = (e) => {
    e?.stopPropagation();
    if (displayedPhotos.length === 0) return;
    audioEngine.playSoftClick();
    setActiveLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % displayedPhotos.length
    );
  };

  useEffect(() => {
    if (activeLightboxIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveLightboxIndex(null);
      if (e.key === 'ArrowLeft') {
        setActiveLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + displayedPhotos.length) % displayedPhotos.length
        );
      }
      if (e.key === 'ArrowRight') {
        setActiveLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % displayedPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLightboxIndex, displayedPhotos.length]);

  const activePhoto =
    activeLightboxIndex !== null ? displayedPhotos[activeLightboxIndex] : null;

  return (
    <section
      id="gallery"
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
          <span>Cinematic 3D Gallery</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          A COLLECTION OF BEAUTIFUL MOMENTS
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Move across the floating 3D frames, switch to Cinematic Slideshow, or click any portrait for full-screen view.
        </p>

        {/* View Mode Switch */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
              setViewMode('grid');
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              viewMode === 'grid'
                ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                : 'border border-champagne-300/25 bg-obsidian/55 text-champagne-200/75'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>3D Frame Grid</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSoftClick();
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
      </motion.div>

      {viewMode === 'slideshow' && displayedPhotos.length > 0 ? (
        <div className="mx-auto mt-12 max-w-xl" style={{ perspective: '1200px' }}>
          <div className="luxury-glass-gold relative overflow-hidden rounded-3xl p-4 sm:p-6">
            <div
              onClick={() => openLightbox(slideIdx % displayedPhotos.length)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openLightbox(slideIdx % displayedPhotos.length);
                }
              }}
              className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl border border-champagne-300/30 bg-obsidian/80"
            >
              <AnimatePresence mode="wait">
                {displayedPhotos[slideIdx % displayedPhotos.length] && (
                  <motion.div
                    key={displayedPhotos[slideIdx % displayedPhotos.length].id}
                    initial={{ opacity: 0, scale: 1.05, rotateY: 6 }}
                    animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                    exit={{ opacity: 0, scale: 0.96, rotateY: -6 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    className="h-full w-full"
                  >
                    <img
                      src={displayedPhotos[slideIdx % displayedPhotos.length].url}
                      alt={displayedPhotos[slideIdx % displayedPhotos.length].caption}
                      className={`photo-crisp h-full w-full ${
                        displayedPhotos[slideIdx % displayedPhotos.length].isEntrance ||
                        displayedPhotos[slideIdx % displayedPhotos.length].slotKey === 'eye'
                          ? 'object-contain p-3'
                          : `object-cover ${displayedPhotos[slideIdx % displayedPhotos.length].objectPos || 'object-top'}`
                      }`}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/40 bg-obsidian/75 text-champagne-200">
                <Expand className="h-4 w-4" />
              </div>
            </div>

            <p className="mt-4 text-center font-display text-2xl italic text-champagne-100">
              &ldquo;{displayedPhotos[slideIdx % displayedPhotos.length]?.caption}&rdquo;
            </p>

            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSoftClick();
                  setSlideIdx((p) => (p - 1 + displayedPhotos.length) % displayedPhotos.length);
                }}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/65 text-champagne-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlayingSlide((p) => !p)}
                aria-label={playingSlide ? 'Pause slideshow' : 'Play slideshow'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/65 text-champagne-200"
              >
                {playingSlide ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSoftClick();
                  setSlideIdx((p) => (p + 1) % displayedPhotos.length);
                }}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/65 text-champagne-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Floating 3D Gallery Grid (read-only for Birthday Girl Mode) */
        <div
          className={`mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
            displayedPhotos.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
          style={{ perspective: '1200px' }}
        >
          {displayedPhotos.map((item, idx) => (
            <TiltPhotoCard key={item.id} item={item} idx={idx} onOpen={() => openLightbox(idx)}>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-champagne-300/25 bg-burgundy-950">
                <LazyFadeImage
                  src={item.url}
                  alt={item.caption}
                  className={`photo-crisp h-full w-full ${
                    item.isEntrance || item.slotKey === 'eye'
                      ? 'object-contain bg-obsidian/80 p-1'
                      : `object-cover ${item.objectPos || 'object-top'}`
                  } transition duration-700 ease-out group-hover:scale-105`}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                <div className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/40 bg-obsidian/75 text-champagne-200 opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-center px-3 pb-3 pt-4 text-center">
                {item.subtitle && (
                  <span className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-champagne-300/85">
                    {item.subtitle}
                  </span>
                )}
                <p className="font-display text-lg italic leading-relaxed text-champagne-100 sm:text-xl">
                  &ldquo;{item.caption || 'May every new step ahead bring bright smiles and calm joy.'}&rdquo;
                </p>
              </div>
            </TiltPhotoCard>
          ))}
        </div>
      )}

      {/* Full-Screen Cinematic Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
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
              className="luxury-glass-gold relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl p-4 sm:p-6"
            >
              <div className="relative flex max-h-[68vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-obsidian/70">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.caption}
                  className="photo-crisp max-h-[68vh] w-auto max-w-full rounded-2xl object-contain"
                />
              </div>

              <div className="mt-4 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                <p className="font-display text-xl italic text-champagne-100 sm:text-2xl">
                  &ldquo;{activePhoto.caption}&rdquo;
                </p>
                <span className="text-xs uppercase tracking-[0.2em] text-champagne-300/80">
                  {activeLightboxIndex + 1} / {displayedPhotos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
