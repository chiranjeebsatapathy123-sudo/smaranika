import React, { Suspense, lazy, useEffect, useState } from 'react';
import BirthdayExperience from './components/BirthdayExperience';
import { DEFAULT_SITE_STATE } from '../server/defaultState';
import audioManifest from 'virtual:audio-manifest';

const OwnerStudio = lazy(() => import('./owner/OwnerStudio'));

export default function App() {
  const isOwnerRoute =
    typeof window !== 'undefined' &&
    window.location.pathname.replace(/\/+$/, '') === '/owner';

  const [siteConfig, setSiteConfig] = useState(() => ({
    ...DEFAULT_SITE_STATE,
    musicTrackUrl: audioManifest?.track || DEFAULT_SITE_STATE.musicTrackUrl,
  }));

  useEffect(() => {
    if (isOwnerRoute) return undefined;
    let active = true;
    fetch('/api/public/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && (data.herName || data.unpublished)) {
          setSiteConfig(data);
        }
      })
      .catch(() => {
        // Fallback cleanly to bundled public defaults if standalone static server is used
      });
    return () => {
      active = false;
    };
  }, [isOwnerRoute]);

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

  return <BirthdayExperience siteConfig={siteConfig} />;
}
