import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  KeyRound,
  MailOpen,
  Menu,
  Music,
  Pause,
  Play,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { JOURNEY_CHAPTERS } from '../data/birthdayContent';
import AnimatedMusicIcon from './AnimatedMusicIcon';

// Strictly Birthday Girl Mode navbar — ZERO admin/edit/personalize buttons or hints!
export default function NavigationAndControls({
  activeChapter,
  scrollProgress,
  onNavigateChapter,
  isMusicPlaying,
  isMuted,
  onToggleMusic,
  onToggleMute,
  volume,
  onVolumeChange,
  sfxEnabled,
  onToggleSfx,
  onReplay,
  secretsFoundCount,
  totalSecrets,
  isDedicatedPageOpen,
  onToggleDedicatedPage,
}) {
  const [showAudioPopover, setShowAudioPopover] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const audioControlsRef = useRef(null);

  useEffect(() => {
    if (!showAudioPopover) return undefined;
    const handleOutside = (e) => {
      if (audioControlsRef.current && !audioControlsRef.current.contains(e.target)) {
        setShowAudioPopover(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showAudioPopover]);

  const visibleChapters = JOURNEY_CHAPTERS.filter((c) => c.id !== 'portal');
  const activeIdx = Math.max(
    0,
    visibleChapters.findIndex((c) => c.id === activeChapter)
  );

  const handleShare = async () => {
    const shareData = {
      title: 'One Click, One Wish',
      text: 'A Special Day for Someone Special ✨',
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="luxury-glass mx-auto max-w-7xl rounded-2xl px-3.5 py-2.5 sm:px-5">
        <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-obsidian/70">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-rosepetal-500 via-champagne-300 to-rosepetal-400"
            style={{
              width: `${isDedicatedPageOpen ? 100 : Math.max(8, Math.round(scrollProgress * 100))}%`,
            }}
            transition={{ duration: 0.2 }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateChapter('hero')}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-left"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-champagne-300" />
            <div className="flex items-center">
              <span className="whitespace-nowrap font-display text-base font-bold text-champagne-100 sm:text-lg">
                One Click, One Wish
              </span>
              <span className="ml-2.5 hidden whitespace-nowrap rounded-full border border-champagne-300/25 bg-obsidian/60 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-champagne-300 2xl:inline-block">
                {isDedicatedPageOpen
                  ? 'Birthday Note'
                  : `Step ${activeIdx + 1}/${visibleChapters.length} · ${visibleChapters[activeIdx]?.label}`}
              </span>
            </div>
          </button>

          <nav
            aria-label="Birthday journey sections"
            className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-2 lg:flex"
          >
            {visibleChapters.map((chap) => {
              const isActive = !isDedicatedPageOpen && chap.id === activeChapter;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => onNavigateChapter(chap.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    isActive
                      ? 'bg-champagne-300/20 text-champagne-100 ring-1 ring-champagne-300/50'
                      : 'text-champagne-200/75 hover:text-champagne-100'
                  }`}
                >
                  {chap.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onToggleDedicatedPage}
              className={`ml-1 inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                isDedicatedPageOpen
                  ? 'bg-rosepetal-500/25 text-rosepetal-200 ring-1 ring-rosepetal-400/60'
                  : 'text-rosepetal-300/85 hover:text-rosepetal-200'
              }`}
            >
              <MailOpen className="h-3 w-3" />
              <span>For You</span>
            </button>
          </nav>

          <div ref={audioControlsRef} className="relative flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <span
              title={`${secretsFoundCount} of ${totalSecrets} hidden stars discovered`}
              className="hidden items-center gap-1 whitespace-nowrap rounded-full border border-champagne-300/25 bg-obsidian/60 px-2.5 py-1 text-[11px] font-semibold text-champagne-200 sm:inline-flex"
            >
              <KeyRound className="h-3 w-3 text-champagne-300" />
              <span>
                {secretsFoundCount}/{totalSecrets}
              </span>
            </span>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicPlaying ? 'Pause music' : 'Play music'}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 bg-obsidian/60 px-2.5 py-1.5 text-xs font-semibold text-champagne-100 transition hover:border-champagne-300 sm:px-3"
            >
              <AnimatedMusicIcon isPlaying={isMusicPlaying} isMuted={isMuted} />
              {isMusicPlaying ? (
                <Pause className="h-3 w-3 text-champagne-300" />
              ) : (
                <Play className="h-3 w-3 text-champagne-300" />
              )}
              <span className="hidden md:inline">{isMusicPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute music and sound' : 'Mute music and sound'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200 transition hover:border-champagne-300"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-rosepetal-300" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-champagne-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowAudioPopover((v) => !v)}
              aria-label="Audio settings and volume control"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200 transition hover:border-champagne-300"
            >
              <Music className="h-3.5 w-3.5 text-champagne-300" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share birthday website"
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200 transition hover:border-champagne-300 sm:inline-flex"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Share2 className="h-3.5 w-3.5 text-champagne-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <AnimatePresence>
              {showAudioPopover && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="luxury-glass-gold absolute right-0 top-11 z-50 w-64 rounded-2xl p-4 shadow-2xl"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-champagne-200">
                    <span className="flex items-center gap-1.5">
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-3.5 w-3.5 text-rosepetal-300" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-champagne-300" />
                      )}
                      Volume
                    </span>
                    <span>{isMuted ? 'Muted' : `${Math.round(volume * 100)}%`}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (isMuted && val > 0) onToggleMute();
                      onVolumeChange(val);
                    }}
                    aria-label="Music and sound volume"
                    className="mt-2 w-full accent-champagne-300"
                  />
                  <div className="mt-3 flex items-center justify-between border-t border-champagne-300/20 pt-3">
                    <span className="text-xs text-champagne-200">Mute All Audio</span>
                    <button
                      type="button"
                      onClick={onToggleMute}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        isMuted
                          ? 'bg-rosepetal-500/25 text-rosepetal-200 ring-1 ring-rosepetal-400/60'
                          : 'bg-obsidian/60 text-champagne-200/70'
                      }`}
                    >
                      {isMuted ? 'Muted' : 'Active'}
                    </button>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-xs text-champagne-200">Sound Effects</span>
                    <button
                      type="button"
                      onClick={onToggleSfx}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        sfxEnabled
                          ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300/60'
                          : 'bg-obsidian/60 text-champagne-200/60'
                      }`}
                    >
                      {sfxEnabled ? 'On' : 'Muted'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="luxury-glass-gold mx-auto mt-2 max-w-7xl rounded-2xl p-4 lg:hidden"
            >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {visibleChapters.map((chap, idx) => {
                const isActive = !isDedicatedPageOpen && chap.id === activeChapter;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => {
                      onNavigateChapter(chap.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      isActive
                        ? 'bg-champagne-300/20 text-champagne-100 ring-1 ring-champagne-300/60'
                        : 'bg-obsidian/45 text-champagne-200/80'
                    }`}
                  >
                    <span className="mr-1 text-champagne-300">{idx + 1}.</span>
                    {chap.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-champagne-300/20 pt-3">
              <button
                type="button"
                onClick={() => {
                  onToggleDedicatedPage();
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-rosepetal-400/45 bg-rosepetal-500/20 px-3.5 py-1.5 text-xs font-semibold text-rosepetal-200"
              >
                <MailOpen className="h-3.5 w-3.5" />
                <span>A Little Something For You 🎉</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleShare();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 px-3.5 py-1.5 text-xs font-semibold text-champagne-200"
                >
                  <Share2 className="h-3.5 w-3.5 text-champagne-300" />
                  <span>Share</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReplay();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-full border border-rosepetal-400/35 px-3.5 py-1.5 text-xs font-semibold text-rosepetal-300"
                >
                  Replay
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Back-to-Top Button */}
      <AnimatePresence>
        {scrollProgress > 0.16 && !isDedicatedPageOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            whileHover={{ scale: 1.08, boxShadow: '0 0 28px rgba(230,194,122,0.45)' }}
            whileTap={{ scale: 0.94 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="luxury-glass-gold fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/50 text-champagne-200 shadow-gold hover:text-champagne-100"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </header>
  );
}
