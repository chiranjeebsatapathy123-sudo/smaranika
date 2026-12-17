import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Lock, LockOpen, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import { useReducedMotion } from '../utils/useReducedMotion';

function splitRemaining(ms) {
  const totalSec = Math.max(0, Math.ceil((ms || 0) / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

export default function TimeLockedCountdown({
  lockData,
  serverVerified = true,
  isPreviewMode = false,
  onExitPreview,
  onUnlockSuccess,
  onRetryVerification,
}) {
  const reducedMotion = useReducedMotion();
  const herName = lockData?.herName || 'Subham Smaranika Angel';
  const targetMs = typeof lockData?.targetMs === 'number' ? lockData.targetMs : null;

  const offsetMsRef = useRef(
    typeof lockData?.serverNowMs === 'number' ? lockData.serverNowMs - Date.now() : 0
  );
  const unlockingInFlightRef = useRef(false);

  const [remainingMs, setRemainingMs] = useState(() =>
    typeof lockData?.remainingMs === 'number' ? Math.max(0, lockData.remainingMs) : null
  );
  const [phase, setPhase] = useState('locked'); // 'locked' | 'verifying' | 'ready'
  const [statusError, setStatusError] = useState(!serverVerified);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    setStatusError(!serverVerified);
    if (typeof lockData?.serverNowMs === 'number') {
      offsetMsRef.current = lockData.serverNowMs - Date.now();
    }
    if (typeof lockData?.remainingMs === 'number') {
      setRemainingMs(Math.max(0, lockData.remainingMs));
    }
  }, [lockData, serverVerified]);

  const checkServerForUnlock = useCallback(async () => {
    if (isPreviewMode || unlockingInFlightRef.current) return;
    unlockingInFlightRef.current = true;
    try {
      const res = await fetch('/api/public/config', { cache: 'no-store' });
      if (!res.ok) {
        setStatusError(true);
        unlockingInFlightRef.current = false;
        return;
      }
      const data = await res.json();
      if (data?.locked === false && !data?.unpublished && data?.herName) {
        setStatusError(false);
        setRemainingMs(0);
        setPhase('ready');
        if (!reducedMotion) {
          confetti({
            particleCount: 90,
            spread: 85,
            origin: { y: 0.55 },
            colors: ['#e6c27a', '#fbf3e0', '#d95384'],
          });
        }
        window.setTimeout(() => {
          onUnlockSuccess?.(data);
        }, reducedMotion ? 600 : 1850);
        return;
      }

      // Server confirms still locked -> re-sync offset with server truth
      if (typeof data?.serverNowMs === 'number' && typeof data?.targetMs === 'number') {
        offsetMsRef.current = data.serverNowMs - Date.now();
        setRemainingMs(Math.max(0, data.targetMs - data.serverNowMs));
        setStatusError(false);
        setPhase('locked');
      } else {
        setStatusError(true);
      }
    } catch {
      setStatusError(true);
    } finally {
      unlockingInFlightRef.current = false;
    }
  }, [isPreviewMode, onUnlockSuccess, reducedMotion]);

  // Smooth server-offset ticker + automatic unlock trigger at zero without manual refresh
  useEffect(() => {
    if (!serverVerified || !targetMs || phase === 'ready' || isPreviewMode) return undefined;

    const tick = () => {
      const estimatedServerNow = Date.now() + offsetMsRef.current;
      const left = Math.max(0, targetMs - estimatedServerNow);
      setRemainingMs(left);
      if (left <= 0 && !unlockingInFlightRef.current) {
        setPhase('verifying');
        checkServerForUnlock();
      }
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [serverVerified, targetMs, phase, isPreviewMode, checkServerForUnlock]);

  // Periodic authoritative server clock sync (prevents local sleep/skew or clock tampering)
  useEffect(() => {
    if (isPreviewMode || phase === 'ready') return undefined;

    const syncClock = async () => {
      if (unlockingInFlightRef.current) return;
      try {
        const res = await fetch('/api/public/time', { cache: 'no-store' });
        if (!res.ok) {
          setStatusError(true);
          return;
        }
        const tData = await res.json();
        if (!tData?.verified || typeof tData?.serverNowMs !== 'number') {
          setStatusError(true);
          return;
        }
        offsetMsRef.current = tData.serverNowMs - Date.now();
        setStatusError(false);
        if (tData.locked === false && tData.isPublished !== false) {
          setPhase('verifying');
          checkServerForUnlock();
        } else if (typeof tData.remainingMs === 'number') {
          setRemainingMs(Math.max(0, tData.remainingMs));
        }
      } catch {
        setStatusError(true);
      }
    };

    const syncInterval = window.setInterval(syncClock, 20000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(syncInterval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isPreviewMode, phase, checkServerForUnlock]);

  const timeParts = useMemo(() => splitRemaining(remainingMs ?? 0), [remainingMs]);

  const handleManualRetry = async () => {
    setRetrying(true);
    try {
      if (onRetryVerification) {
        await onRetryVerification();
      } else {
        await checkServerForUnlock();
      }
    } finally {
      setRetrying(false);
    }
  };

  // Ambient subtle stardust dots via lightweight CSS (zero private photos or chunks)
  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96}%`,
        top: `${(i * 53 + 7) % 94}%`,
        size: i % 4 === 0 ? 3 : 2,
        delay: `${(i % 7) * 0.6}s`,
        duration: `${3.5 + (i % 4)}s`,
      })),
    []
  );

  return (
    <section
      id="countdown-lock"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-12 text-center sm:px-6"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(92, 17, 45, 0.56) 0%, rgba(20, 6, 30, 0.94) 56%, #060208 100%)',
      }}
    >
      {/* Subtle Golden Particles */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {stars.map((s) => (
            <motion.span
              key={s.id}
              animate={{ opacity: [0.2, 0.85, 0.2], y: [0, -10, 0] }}
              transition={{ duration: parseFloat(s.duration), repeat: Infinity, delay: parseFloat(s.delay) }}
              className="absolute rounded-full bg-champagne-300 shadow-[0_0_8px_rgba(230,194,122,0.85)]"
              style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
            />
          ))}
        </div>
      )}

      {/* Owner Preview Notice Banner (never updates public state) */}
      {isPreviewMode && (
        <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-champagne-300/60 bg-obsidian/90 px-5 py-2 shadow-gold backdrop-blur-xl">
          <span className="text-xs font-semibold text-champagne-200">
            Owner Countdown Preview (Public Lock Preserved)
          </span>
          {onExitPreview && (
            <button
              type="button"
              onClick={onExitPreview}
              className="gold-shimmer-btn rounded-full px-4 py-1 text-xs font-bold text-obsidian"
            >
              Exit Preview
            </button>
          )}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        className="luxury-glass-gold relative z-10 w-full max-w-3xl rounded-[2.2rem] border border-champagne-300/45 bg-gradient-to-b from-burgundy-950/90 via-[#1f0615]/92 to-obsidian/95 px-5 py-9 shadow-[0_30px_90px_rgba(0,0,0,0.8)] sm:px-10 sm:py-12"
      >
        {/* Eyebrow Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-obsidian/65 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-champagne-300 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
          <span>Scheduled Surprise</span>
        </div>

        {/* Animated Locked Gift / Celestial Vault Door Crest */}
        <div className="relative mx-auto mt-6 flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(230,194,122,0.34),rgba(136,24,65,0.2)_60%,transparent)] blur-xl"
          />
          <motion.div
            animate={
              reducedMotion
                ? {}
                : phase === 'ready'
                ? { scale: [1, 1.12, 1.04], rotate: [0, -4, 0] }
                : { y: [0, -5, 0] }
            }
            transition={
              phase === 'ready'
                ? { duration: 0.7, ease: 'easeOut' }
                : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-champagne-300/75 bg-gradient-to-br from-[#6b1434] via-[#410a20] to-[#210410] shadow-[0_18px_45px_rgba(0,0,0,0.65),0_0_32px_rgba(230,194,122,0.28)] sm:h-32 sm:w-32"
          >
            {/* Crossed Champagne Gold Gift Ribbons */}
            <div className="pointer-events-none absolute inset-y-0 w-4 bg-gradient-to-r from-[#b8893a] via-[#fbf3e0] to-[#b8893a] opacity-90" />
            <div className="pointer-events-none absolute inset-x-0 h-4 bg-gradient-to-b from-[#b8893a] via-[#fbf3e0] to-[#b8893a] opacity-90" />

            {/* Central Brass Medallion & Lock / Unlock Animation */}
            <AnimatePresence mode="wait">
              {phase === 'ready' ? (
                <motion.div
                  key="vault-unlocked"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-champagne-100 bg-gradient-to-br from-champagne-200 to-champagne-400 text-obsidian shadow-gold"
                >
                  <LockOpen className="h-7 w-7" />
                </motion.div>
              ) : (
                <motion.div
                  key="vault-locked"
                  className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-champagne-200/90 bg-obsidian/95 text-champagne-300 shadow-[0_0_24px_rgba(230,194,122,0.5)]"
                >
                  {statusError ? (
                    <ShieldAlert className="h-6 w-6 text-rosepetal-300" />
                  ) : (
                    <Lock className="h-6 w-6" />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'ready' ? (
            <motion.div
              key="ready-state"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55 }}
              className="mt-6"
            >
              <h1 className="gold-gradient-text font-display text-3xl font-bold sm:text-5xl">
                Your Surprise Is Ready!
              </h1>
              <p className="mt-2 font-display text-xl italic text-champagne-200 sm:text-2xl">
                Happy Birthday, {herName}!
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm text-champagne-100/85">
                Opening your birthday celebration now...
              </p>
            </motion.div>
          ) : (
            <motion.div key="locked-state" initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-5">
              <h1 className="gold-gradient-text font-display text-3xl font-bold tracking-wide sm:text-4xl md:text-5xl">
                A Special Surprise Is Waiting for You!
              </h1>

              <p className="mt-3 font-display text-2xl font-semibold italic text-champagne-200 sm:text-3xl">
                {herName}
              </p>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-champagne-100/85 sm:text-base">
                Your surprise is waiting. Come back when the countdown reaches zero!
              </p>

              {statusError || targetMs === null ? (
                <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-rosepetal-400/35 bg-obsidian/70 px-5 py-6 text-center">
                  <p className="text-sm font-medium text-champagne-100">
                    The official server clock could not be verified right now, so the surprise remains safely locked.
                  </p>
                  <button
                    type="button"
                    onClick={handleManualRetry}
                    disabled={retrying}
                    className="gold-shimmer-btn mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`} />
                    <span>{retrying ? 'Verifying...' : 'Verify Server Time'}</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* 4 Live Tabular Countdown Tiles */}
                  <div
                    role="timer"
                    aria-live="polite"
                    aria-label="Countdown to surprise unlock"
                    className="mx-auto mt-7 grid max-w-xl grid-cols-4 gap-2.5 sm:gap-4"
                  >
                    {[
                      { label: 'Days', value: pad2(timeParts.days) },
                      { label: 'Hours', value: pad2(timeParts.hours) },
                      { label: 'Minutes', value: pad2(timeParts.minutes) },
                      { label: 'Seconds', value: pad2(timeParts.seconds) },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="flex flex-col items-center justify-center rounded-2xl border border-champagne-300/35 bg-obsidian/75 px-2 py-4 shadow-[inset_0_1px_0_rgba(251,243,224,0.14)] sm:py-5"
                      >
                        <span className="gold-gradient-text font-display text-3xl font-bold tabular-nums sm:text-5xl">
                          {unit.value}
                        </span>
                        <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-champagne-200/75 sm:text-xs">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Warm Non-Spoiler Waiting Quote */}
                  <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-champagne-300/25 bg-obsidian/55 px-5 py-4">
                    <p className="font-display text-sm italic text-champagne-100/85 sm:text-base">
                      &ldquo;Some moments are worth waiting for &mdash; every ticking second brings this surprise closer to opening.&rdquo;
                    </p>
                  </div>
                </>
              )}

              <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-medium text-champagne-300/75">
                <Gift className="h-3.5 w-3.5 text-champagne-300" />
                <span>Keep this page open &mdash; it unlocks automatically the moment the countdown reaches zero.</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
