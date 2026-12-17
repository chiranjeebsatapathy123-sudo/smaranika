import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import TimeLockedCountdown from './components/TimeLockedCountdown';

const BirthdayExperience = lazy(() => import('./components/BirthdayExperience'));
const OwnerStudio = lazy(() => import('./owner/OwnerStudio'));

export default function App() {
  const isOwnerRoute =
    typeof window !== 'undefined' &&
    window.location.pathname.replace(/\/+$/, '') === '/owner';

  const [gateStatus, setGateStatus] = useState('loading'); // 'loading' | 'locked' | 'error' | 'unlocked' | 'unpublished'
  const [lockData, setLockData] = useState(null);
  const [siteConfig, setSiteConfig] = useState(null);

  const fetchPublicGate = useCallback(async () => {
    try {
      const res = await fetch('/api/public/config', { cache: 'no-store' });
      if (!res.ok) {
        setGateStatus('error');
        return;
      }
      const data = await res.json();
      if (!data || typeof data !== 'object') {
        setGateStatus('error');
        return;
      }
      if (data.unpublished) {
        setLockData(data.unlockStatus || null);
        setGateStatus('unpublished');
        return;
      }
      // Require explicit locked === false with verified payload from authoritative backend
      if (data.locked === false && data.herName && Array.isArray(data.photos)) {
        setSiteConfig(data);
        setGateStatus('unlocked');
        return;
      }
      if (data.verified === false || typeof data.serverNowMs !== 'number') {
        setLockData(data);
        setGateStatus('error');
        return;
      }
      setLockData(data);
      setGateStatus('locked');
    } catch {
      // Fail closed cleanly: if server time/status cannot be verified, stay locked
      setGateStatus('error');
    }
  }, []);

  useEffect(() => {
    if (isOwnerRoute) return undefined;
    fetchPublicGate();
    return undefined;
  }, [isOwnerRoute, fetchPublicGate]);

  if (isOwnerRoute) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-obsidian text-champagne-200">
            Loading Studio...
          </div>
        }
      >
        <OwnerStudio />
      </Suspense>
    );
  }

  if (gateStatus === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-5 text-center text-champagne-200">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-champagne-300/30 border-t-champagne-300" />
        <p className="mt-4 font-display text-xl italic text-champagne-200">
          Checking scheduled birthday surprise...
        </p>
      </div>
    );
  }

  if (gateStatus === 'unpublished') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-champagne-100">
        <h1 className="gold-gradient-text font-display text-3xl font-bold sm:text-4xl">
          Something Special Is Being Prepared
        </h1>
        <p className="mt-3 max-w-md text-sm text-champagne-200/80">
          Please check back again soon when the celebration goes live.
        </p>
      </div>
    );
  }

  if (gateStatus === 'unlocked' && siteConfig) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-obsidian text-champagne-200">
            Preparing a little birthday magic...
          </div>
        }
      >
        <BirthdayExperience siteConfig={siteConfig} />
      </Suspense>
    );
  }

  return (
    <TimeLockedCountdown
      lockData={lockData}
      serverVerified={gateStatus === 'locked'}
      onUnlockSuccess={(unlockedPayload) => {
        if (unlockedPayload?.locked === false && unlockedPayload?.herName) {
          setSiteConfig(unlockedPayload);
          setGateStatus('unlocked');
        }
      }}
      onRetryVerification={fetchPublicGate}
    />
  );
}
