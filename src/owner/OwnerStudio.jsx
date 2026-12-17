import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Eye,
  Image as ImageIcon,
  Lock,
  LogOut,
  Music,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';

const BirthdayExperience = lazy(() => import('../components/BirthdayExperience'));
const TimeLockedCountdown = lazy(() => import('../components/TimeLockedCountdown'));

const TIMEZONE_OPTIONS = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Dubai',
  'Asia/Singapore',
  'Australia/Sydney',
];

const TABS = [
  { id: 'general', label: 'General & Countdown' },
  { id: 'museum', label: 'Museum' },
  { id: 'islands', label: 'Islands & Design' },
  { id: 'photos', label: 'Photos & Captions' },
  { id: 'wishes', label: 'Wishes' },
  { id: 'quotes', label: 'Quotes' },
  { id: 'letters', label: 'Notes & Secrets' },
  { id: 'music', label: 'Music' },
];

export default function OwnerStudio() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [store, setStore] = useState(null);
  const [draft, setDraft] = useState(null);
  const [activeTab, setActiveTab] = useState('general');
  const [statusBanner, setStatusBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const [previewMode, setPreviewMode] = useState(null); // null | 'unlocked' | 'countdown'
  const [previewPayload, setPreviewPayload] = useState(null);
  const [confirmResetMode, setConfirmResetMode] = useState(null);

  const openOwnerPreview = async (mode) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/owner/preview?mode=${mode}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        showToast('Unable to load private owner preview.');
        return;
      }
      const data = await res.json();
      setPreviewPayload(mode === 'unlocked' ? { ...data, ...draft } : data);
      setPreviewMode(mode);
    } catch {
      showToast('Preview request failed.');
    } finally {
      setBusy(false);
    }
  };

  const [newWish, setNewWish] = useState('');
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteCat, setNewQuoteCat] = useState('Positive Spirit');

  const showToast = (msg) => {
    setStatusBanner(msg);
    window.setTimeout(() => setStatusBanner(''), 3200);
  };

  const fetchOwnerState = async () => {
    const res = await fetch('/api/owner/state', { credentials: 'include' });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    const data = await res.json();
    setStore(data);
    setDraft(data.draft);
  };

  useEffect(() => {
    fetch('/api/owner/session', { credentials: 'include' })
      .then((r) => r.json())
      .then(async (data) => {
        if (data.authenticated) {
          setAuthenticated(true);
          await fetchOwnerState();
        }
        setAuthChecked(true);
      })
      .catch(() => setAuthChecked(true));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        setPassword('');
        setAuthenticated(true);
        await fetchOwnerState();
      }
    } catch {
      setAuthError('Unable to reach backend server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/owner/logout', { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setStore(null);
    setDraft(null);
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      const res = await fetch('/api/owner/draft', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast('Draft saved.');
      } else {
        showToast(data.error || 'Save failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      await fetch('/api/owner/draft', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(draft),
      });
      const res = await fetch('/api/owner/publish', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast('Published! Live birthday link is now active.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUnpublish = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/owner/unpublish', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        showToast('Site unpublished. Visitors now see the preparation screen.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (mode) => {
    setBusy(true);
    try {
      const res = await fetch('/api/owner/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast(mode === 'factory' ? 'Website reset to factory defaults.' : 'Draft reverted to published.');
      }
    } finally {
      setBusy(false);
      setConfirmResetMode(null);
    }
  };

  const handleDiscoverPhotos = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/owner/discover-photos', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        const added = data.discoveryReport?.newlyAdded?.length || 0;
        const errs = data.discoveryReport?.errors?.length || 0;
        showToast(
          `Folder scan complete: ${added} new photo(s) added${errs ? `, ${errs} error(s)` : ''}.`
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUploadPhoto = async (file, replaceId = '') => {
    setBusy(true);
    try {
      const form = new FormData();
      form.append('photo', file);
      if (replaceId) form.append('replaceId', replaceId);
      const res = await fetch('/api/owner/photos', {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast(replaceId ? 'Photo replaced & WebP-enhanced!' : 'New photo uploaded & enhanced!');
      } else {
        showToast(data.error || 'Photo upload failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePhoto = async (id) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/owner/photos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast('Photo removed from draft.');
      } else {
        showToast(data.error || 'Could not remove photo.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMovePhoto = async (index, dir) => {
    if (!draft) return;
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= draft.photos.length) return;
    const list = [...draft.photos];
    [list[index], list[nextIdx]] = [list[nextIdx], list[index]];
    setDraft({ ...draft, photos: list });
    await fetch('/api/owner/photos/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ orderedIds: list.map((p) => p.id) }),
    });
  };

  const handleUploadMusic = async (file) => {
    setBusy(true);
    try {
      const form = new FormData();
      form.append('audio', file);
      const res = await fetch('/api/owner/music', {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast('Music track uploaded to draft.');
      } else {
        showToast(data.error || 'Music upload failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleClearMusic = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/owner/music', {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setStore(data);
        setDraft(data.draft);
        showToast('Reverted to built-in celebration melody.');
      }
    } finally {
      setBusy(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-champagne-200">
        Verifying owner session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian px-5">
        <form
          onSubmit={handleLogin}
          className="luxury-glass-gold w-full max-w-md rounded-3xl p-8 text-center"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-900/70 text-champagne-300">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="gold-gradient-text mt-4 font-display text-3xl font-bold">
            Owner Studio
          </h1>
          <p className="mt-2 text-xs text-champagne-200/75">
            Enter your server-verified owner passcode to manage photos, wishes, quotes, and publish.
          </p>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Owner passcode"
            required
            className="mt-6 w-full rounded-xl border border-champagne-300/35 bg-obsidian/75 px-4 py-3 text-sm text-champagne-100 focus:border-champagne-300 focus:outline-none"
          />

          {authError && (
            <p className="mt-3 text-xs font-medium text-rosepetal-300">{authError}</p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="gold-shimmer-btn mt-5 w-full rounded-full py-3 text-xs font-bold uppercase tracking-wider text-obsidian disabled:opacity-60"
          >
            {loggingIn ? 'Authenticating...' : 'Unlock Owner Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-champagne-200">
        Loading Owner Studio...
      </div>
    );
  }

  if (previewMode === 'countdown' && previewPayload) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-obsidian text-champagne-200">
            Loading Countdown Preview...
          </div>
        }
      >
        <TimeLockedCountdown
          lockData={previewPayload}
          serverVerified
          isPreviewMode
          onExitPreview={() => {
            setPreviewMode(null);
            setPreviewPayload(null);
          }}
        />
      </Suspense>
    );
  }

  if (previewMode === 'unlocked' && previewPayload) {
    return (
      <div className="relative min-h-screen bg-obsidian">
        <div className="fixed bottom-4 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-full border border-champagne-300/60 bg-obsidian/90 px-5 py-2.5 shadow-gold backdrop-blur-xl">
          <span className="text-xs font-semibold text-champagne-200">
            Owner Unlocked Preview (Public Lock Unchanged)
          </span>
          <button
            type="button"
            onClick={() => {
              setPreviewMode(null);
              setPreviewPayload(null);
            }}
            className="gold-shimmer-btn rounded-full px-4 py-1 text-xs font-bold text-obsidian"
          >
            Exit Preview
          </button>
        </div>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-obsidian text-champagne-200">
              Loading Unlocked Preview...
            </div>
          }
        >
          <BirthdayExperience siteConfig={previewPayload} />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian px-4 pb-20 pt-8 text-champagne-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Top Owner Header */}
        <div className="luxury-glass-gold flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-champagne-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Private Owner Studio</span>
              <span
                className={`ml-1 rounded-full px-2.5 py-0.5 text-[10px] tracking-wider ${
                  store?.isPublished !== false
                    ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50'
                    : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                }`}
              >
                {store?.isPublished !== false ? 'Live' : 'Unpublished'}
              </span>
            </div>
            <h1 className="gold-gradient-text mt-1 font-display text-2xl font-bold sm:text-3xl">
              Birthday Experience Manager
            </h1>
            {store?.publishedAt && (
              <p className="mt-0.5 text-[11px] text-champagne-200/70">
                Last published: {new Date(store.publishedAt).toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-100 hover:border-champagne-300"
            >
              <Save className="h-3.5 w-3.5 text-champagne-300" />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => openOwnerPreview('countdown')}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
            >
              <Clock className="h-3.5 w-3.5 text-champagne-300" />
              <span>Preview Countdown</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => openOwnerPreview('unlocked')}
              className="inline-flex items-center gap-1.5 rounded-full border border-rosepetal-400/45 bg-burgundy-900/70 px-4 py-2 text-xs font-semibold text-rosepetal-200 hover:border-rosepetal-300"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Unlocked</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handlePublish}
              className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-obsidian shadow-gold"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{store?.isPublished !== false ? 'Publish Update' : 'Publish Live'}</span>
            </button>

            {store?.isPublished !== false && (
              <button
                type="button"
                disabled={busy}
                onClick={handleUnpublish}
                className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:border-amber-300"
              >
                <span>Unpublish</span>
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmResetMode('published')}
              className="inline-flex items-center gap-1 rounded-full border border-champagne-300/25 px-3.5 py-2 text-xs text-champagne-200 hover:border-champagne-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Revert</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-rosepetal-400/35 px-3.5 py-2 text-xs text-rosepetal-300 hover:border-rosepetal-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {statusBanner && (
          <div className="mt-4 rounded-2xl border border-champagne-300/45 bg-burgundy-900/75 px-4 py-2.5 text-center text-xs font-semibold text-champagne-100">
            {statusBanner}
          </div>
        )}

        {/* Section Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                  : 'border border-champagne-300/20 bg-obsidian/60 text-champagne-200/75 hover:text-champagne-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="luxury-glass-gold mt-5 rounded-3xl p-6 sm:p-8">
          {activeTab === 'general' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Birthday Girl&apos;s Name
                </label>
                <input
                  type="text"
                  value={draft.herName}
                  onChange={(e) => setDraft({ ...draft, herName: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Birthday Countdown Date (YYYY-MM-DD)
                </label>
                <input
                  type="date"
                  value={draft.birthdayDate || ''}
                  onChange={(e) => setDraft({ ...draft, birthdayDate: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  3D Opening Headline
                </label>
                <input
                  type="text"
                  value={draft.openingHeadline}
                  onChange={(e) => setDraft({ ...draft, openingHeadline: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Entrance Button Text
                </label>
                <input
                  type="text"
                  value={draft.openingButtonText}
                  onChange={(e) => setDraft({ ...draft, openingButtonText: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Hero Subtitle
                </label>
                <input
                  type="text"
                  value={draft.heroSubtitle}
                  onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
              </div>

              <div className="md:col-span-2 rounded-2xl border border-champagne-300/35 bg-obsidian/55 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-champagne-200">
                      <Lock className="h-4 w-4 text-champagne-300" />
                      <span>Scheduled Birthday Time-Lock Settings</span>
                    </h3>
                    <p className="mt-1 text-xs text-champagne-200/75">
                      Default release target: 2027-01-01 00:00:00 Asia/Kolkata. Public visitors stay on the locked countdown until server time reaches zero.
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      store?.unlockStatus?.locked
                        ? 'border border-amber-400/45 bg-amber-500/15 text-amber-200'
                        : 'border border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                    }`}
                  >
                    {store?.unlockStatus?.locked ? 'Public: Time-Locked' : 'Public: Unlocked'}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="flex items-center gap-2.5 rounded-xl border border-champagne-300/25 bg-obsidian/70 px-3.5 py-2.5 text-xs font-semibold text-champagne-100">
                    <input
                      type="checkbox"
                      checked={draft.unlockConfig?.enabled !== false}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          unlockConfig: {
                            ...(draft.unlockConfig || {
                              unlockDate: '2027-01-01',
                              unlockTime: '00:00:00',
                              timeZone: 'Asia/Kolkata',
                            }),
                            enabled: e.target.checked,
                          },
                        })
                      }
                    />
                    <span>Time-Lock Enabled</span>
                  </label>

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-champagne-300">
                      Unlock Date
                    </label>
                    <input
                      type="date"
                      value={draft.unlockConfig?.unlockDate || '2027-01-01'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          unlockConfig: {
                            ...(draft.unlockConfig || {
                              enabled: true,
                              unlockTime: '00:00:00',
                              timeZone: 'Asia/Kolkata',
                            }),
                            unlockDate: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-champagne-300/30 bg-obsidian/75 px-3 py-2 text-xs text-champagne-100"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-champagne-300">
                      Unlock Time
                    </label>
                    <input
                      type="time"
                      step="1"
                      value={draft.unlockConfig?.unlockTime || '00:00:00'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          unlockConfig: {
                            ...(draft.unlockConfig || {
                              enabled: true,
                              unlockDate: '2027-01-01',
                              timeZone: 'Asia/Kolkata',
                            }),
                            unlockTime: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-champagne-300/30 bg-obsidian/75 px-3 py-2 text-xs text-champagne-100"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-champagne-300">
                      Time Zone
                    </label>
                    <select
                      value={draft.unlockConfig?.timeZone || 'Asia/Kolkata'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          unlockConfig: {
                            ...(draft.unlockConfig || {
                              enabled: true,
                              unlockDate: '2027-01-01',
                              unlockTime: '00:00:00',
                            }),
                            timeZone: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-champagne-300/30 bg-obsidian/75 px-3 py-2 text-xs text-champagne-100"
                    >
                      {TIMEZONE_OPTIONS.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {store?.unlockStatus?.targetIso && (
                  <p className="mt-3 text-[11px] text-champagne-200/75">
                    Live public unlock target: <strong className="text-champagne-100">{store.unlockStatus.targetIso}</strong>. Click Save Draft then Publish Update to apply schedule changes publicly.
                  </p>
                )}
              </div>

              <div className="md:col-span-2 flex flex-wrap gap-6 border-t border-champagne-300/20 pt-4">
                <label className="flex items-center gap-2 text-xs text-champagne-200">
                  <input
                    type="checkbox"
                    checked={draft.animationSettings?.enable3DCamera !== false}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        animationSettings: {
                          ...draft.animationSettings,
                          enable3DCamera: e.target.checked,
                        },
                      })
                    }
                  />
                  Enable 3D Three.js Camera &amp; Cake
                </label>

                <label className="flex items-center gap-2 text-xs text-champagne-200">
                  <input
                    type="checkbox"
                    checked={draft.animationSettings?.enableConfetti !== false}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        animationSettings: {
                          ...draft.animationSettings,
                          enableConfetti: e.target.checked,
                        },
                      })
                    }
                  />
                  Enable Confetti &amp; Fireworks
                </label>

                <button
                  type="button"
                  onClick={() => setConfirmResetMode('factory')}
                  className="ml-auto text-xs text-rosepetal-300 underline"
                >
                  Reset Website to Defaults
                </button>
              </div>
            </div>
          )}

          {activeTab === 'photos' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-champagne-200/80">
                  Manage photographs, reorder gallery cards, mark featured/slideshow photos, or scan project folders.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDiscoverPhotos}
                    className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/70 px-4 py-2 text-xs font-semibold text-champagne-100 hover:border-champagne-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-champagne-300" />
                    <span>Scan Project Folders</span>
                  </button>
                  <label className="gold-shimmer-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-obsidian">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Add New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadPhoto(f);
                      }}
                    />
                  </label>
                </div>
              </div>

              {store?.discoveryReport && (
                <div className="mt-4 rounded-2xl border border-champagne-300/20 bg-obsidian/55 p-3.5 text-xs text-champagne-200/85">
                  <div className="flex flex-wrap items-center gap-4">
                    <span>
                      Scanned Files: <strong className="text-champagne-100">{store.discoveryReport.scannedCount}</strong>
                    </span>
                    <span>
                      Active Unique Photos: <strong className="text-champagne-100">{draft.photos.length}</strong>
                    </span>
                    <span>
                      Duplicates Skipped: <strong className="text-champagne-300">{store.discoveryReport.duplicatesSkipped?.length || 0}</strong>
                    </span>
                    <span>
                      Load Errors: <strong className={store.discoveryReport.errors?.length ? 'text-rosepetal-300' : 'text-emerald-300'}>{store.discoveryReport.errors?.length || 0}</strong>
                    </span>
                  </div>
                  {store.discoveryReport.errors?.length > 0 && (
                    <ul className="mt-2 list-disc pl-5 text-[11px] text-rosepetal-300">
                      {store.discoveryReport.errors.map((err, i) => (
                        <li key={`err-${i}`}>
                          {err.file}: {err.reason}
                        </li>
                      ))}
                    </ul>
                  )}
                  {store?.validationReport && (
                    <div className="mt-2 border-t border-champagne-300/15 pt-2 text-[11px]">
                      <span className={store.validationReport.valid ? 'text-emerald-300' : 'text-rosepetal-300'}>
                        Quote Registry: {store.validationReport.summary}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5 space-y-4">
                {draft.photos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="flex flex-col gap-4 rounded-2xl border border-champagne-300/25 bg-obsidian/60 p-4 sm:flex-row sm:items-center"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className="h-24 w-24 shrink-0 rounded-xl border border-champagne-300/30 object-cover"
                    />
                    <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => {
                          const next = [...draft.photos];
                          const val = e.target.value;
                          next[idx] = {
                            ...photo,
                            caption: val,
                            sectionQuotes: {
                              ...(photo.sectionQuotes || {}),
                              gallery: {
                                title: photo.subtitle || 'Featured Moment',
                                quote: val,
                              },
                            },
                          };
                          setDraft({ ...draft, photos: next });
                        }}
                        placeholder="Caption"
                        className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                      />
                      <input
                        type="text"
                        value={photo.subtitle}
                        onChange={(e) => {
                          const next = [...draft.photos];
                          const val = e.target.value;
                          next[idx] = {
                            ...photo,
                            subtitle: val,
                            sectionQuotes: {
                              ...(photo.sectionQuotes || {}),
                              gallery: {
                                title: val,
                                quote:
                                  photo.sectionQuotes?.gallery?.quote ||
                                  photo.caption ||
                                  '',
                              },
                            },
                          };
                          setDraft({ ...draft, photos: next });
                        }}
                        placeholder="Subtitle"
                        className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                      />
                      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne-300/30 px-3 py-1 text-[11px] text-champagne-200">
                          <ImageIcon className="h-3 w-3" />
                          <span>Replace</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadPhoto(f, photo.id);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const next = draft.photos.map((p) => ({
                              ...p,
                              isEntrance: p.id === photo.id,
                            }));
                            setDraft({ ...draft, photos: next });
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            photo.isEntrance
                              ? 'bg-champagne-300/25 text-champagne-100 ring-1 ring-champagne-300'
                              : 'border border-champagne-300/25 text-champagne-200/75'
                          }`}
                        >
                          {photo.isEntrance ? 'Entrance Eye Photo ✓' : 'Set as Entrance'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.photos];
                            next[idx] = { ...photo, featured: !photo.featured };
                            setDraft({ ...draft, photos: next });
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            photo.featured
                              ? 'bg-rosepetal-500/25 text-rosepetal-200 ring-1 ring-rosepetal-400/60'
                              : 'border border-champagne-300/25 text-champagne-200/75'
                          }`}
                        >
                          {photo.featured ? 'Featured ★' : 'Feature'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.photos];
                            next[idx] = { ...photo, inSlideshow: photo.inSlideshow === false };
                            setDraft({ ...draft, photos: next });
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            photo.inSlideshow !== false
                              ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50'
                              : 'border border-champagne-300/25 text-champagne-200/60'
                          }`}
                        >
                          {photo.inSlideshow !== false ? 'In Slideshow ✓' : 'Slideshow Off'}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move photo up"
                        className="rounded-full border border-champagne-300/25 p-2 text-champagne-200 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(idx, 1)}
                        disabled={idx === draft.photos.length - 1}
                        aria-label="Move photo down"
                        className="rounded-full border border-champagne-300/25 p-2 text-champagne-200 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        aria-label="Delete photo"
                        className="rounded-full border border-rosepetal-400/35 p-2 text-rosepetal-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'wishes' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newWish}
                  onChange={(e) => setNewWish(e.target.value)}
                  placeholder="Add a new positive birthday wish..."
                  className="flex-1 rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newWish.trim()) return;
                    setDraft({ ...draft, wishes: [newWish.trim(), ...draft.wishes] });
                    setNewWish('');
                  }}
                  className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-obsidian"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Wish</span>
                </button>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Surprise Final Wish (revealed after all {draft.wishes.length} wishes)
                </label>
                <input
                  type="text"
                  value={draft.finaleWish || ''}
                  onChange={(e) => setDraft({ ...draft, finaleWish: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                />
              </div>

              <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {draft.wishes.map((w, idx) => (
                  <div key={`w-${idx}`} className="flex items-center gap-2">
                    <span className="w-7 text-xs text-champagne-300">#{idx + 1}</span>
                    <input
                      type="text"
                      value={w}
                      onChange={(e) => {
                        const next = [...draft.wishes];
                        next[idx] = e.target.value;
                        setDraft({ ...draft, wishes: next });
                      }}
                      className="flex-1 rounded-xl border border-champagne-300/20 bg-obsidian/70 px-3 py-2 text-xs text-champagne-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          wishes: draft.wishes.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Delete wish"
                      className="rounded-full border border-rosepetal-400/30 p-2 text-rosepetal-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'quotes' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  value={newQuoteText}
                  onChange={(e) => setNewQuoteText(e.target.value)}
                  placeholder="Add an inspirational quote..."
                  className="rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2 text-xs text-champagne-100 sm:col-span-2"
                />
                <input
                  type="text"
                  value={newQuoteCat}
                  onChange={(e) => setNewQuoteCat(e.target.value)}
                  placeholder="Category"
                  className="rounded-xl border border-champagne-300/30 bg-obsidian/70 px-3 py-2 text-xs text-champagne-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newQuoteText.trim()) return;
                    const maxId = draft.quotes.reduce((m, q) => Math.max(m, q.id || 0), 0);
                    setDraft({
                      ...draft,
                      quotes: [
                        { id: maxId + 1, category: newQuoteCat || 'Inspiration', text: newQuoteText.trim() },
                        ...draft.quotes,
                      ],
                    });
                    setNewQuoteText('');
                  }}
                  className="gold-shimmer-btn inline-flex items-center justify-center gap-1 rounded-full px-4 py-2 text-xs font-bold text-obsidian"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Quote</span>
                </button>
              </div>

              <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {draft.quotes.map((q, idx) => (
                  <div key={q.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                    <input
                      type="text"
                      value={q.category}
                      onChange={(e) => {
                        const next = [...draft.quotes];
                        next[idx] = { ...q, category: e.target.value };
                        setDraft({ ...draft, quotes: next });
                      }}
                      className="w-36 rounded-xl border border-champagne-300/20 bg-obsidian/70 px-3 py-2 text-xs text-champagne-300"
                    />
                    <input
                      type="text"
                      value={q.text}
                      onChange={(e) => {
                        const next = [...draft.quotes];
                        next[idx] = { ...q, text: e.target.value };
                        setDraft({ ...draft, quotes: next });
                      }}
                      className="flex-1 rounded-xl border border-champagne-300/20 bg-obsidian/70 px-3 py-2 text-xs text-champagne-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          quotes: draft.quotes.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Delete quote"
                      className="rounded-full border border-rosepetal-400/30 p-2 text-rosepetal-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'letters' && (
            <div className="space-y-5">
              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Envelope Letter Message
                </label>
                <textarea
                  rows={4}
                  value={draft.letterBody}
                  onChange={(e) => setDraft({ ...draft, letterBody: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 p-3 text-xs leading-relaxed text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Dedicated Note Page Message (&ldquo;{draft.dedicatedTitle}&rdquo;)
                </label>
                <textarea
                  rows={4}
                  value={draft.dedicatedBody}
                  onChange={(e) => setDraft({ ...draft, dedicatedBody: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 p-3 text-xs leading-relaxed text-champagne-100"
                />
                <input
                  type="text"
                  value={draft.dedicatedSignature}
                  onChange={(e) => setDraft({ ...draft, dedicatedSignature: e.target.value })}
                  placeholder="Signature"
                  className="mt-2 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-3 py-2 text-xs text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Final Customizable Birthday Message (Film Finale)
                </label>
                <textarea
                  rows={3}
                  value={draft.finaleMessage || ''}
                  onChange={(e) => setDraft({ ...draft, finaleMessage: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 p-3 text-xs leading-relaxed text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  All-Chapters-Explored Discovery Message
                </label>
                <textarea
                  rows={2}
                  value={draft.allExploredMessage || ''}
                  onChange={(e) => setDraft({ ...draft, allExploredMessage: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 p-3 text-xs leading-relaxed text-champagne-100"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-champagne-300">
                  Hidden Stars Content ({draft.secrets?.length || 10} Stars)
                </label>
                <div className="mt-2 space-y-2">
                  {draft.secrets.map((sec, idx) => (
                    <div key={sec.id} className="rounded-xl border border-champagne-300/20 bg-obsidian/60 p-3">
                      <p className="text-[11px] font-semibold text-champagne-300">{sec.badge}</p>
                      <input
                        type="text"
                        value={sec.content}
                        onChange={(e) => {
                          const next = [...draft.secrets];
                          next[idx] = { ...sec, content: e.target.value };
                          setDraft({ ...draft, secrets: next });
                        }}
                        className="mt-1.5 w-full rounded-lg border border-champagne-300/20 bg-obsidian/80 px-3 py-1.5 text-xs text-champagne-100"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'islands' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-wider text-champagne-300">
                    3D World Map Title
                  </label>
                  <input
                    type="text"
                    value={draft.islandDesign?.mapTitle || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        islandDesign: {
                          ...(draft.islandDesign || {}),
                          mapTitle: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-champagne-300">
                    3D Atmosphere Palette
                  </label>
                  <select
                    value={draft.islandDesign?.atmosphereTheme || 'cosmic-gold'}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        islandDesign: {
                          ...(draft.islandDesign || {}),
                          atmosphereTheme: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                  >
                    <option value="cosmic-gold">Cosmic Gold</option>
                    <option value="royal-amethyst">Royal Amethyst</option>
                    <option value="starlit-emerald">Starlit Emerald</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-champagne-300">
                    Island Lighting Intensity
                  </label>
                  <select
                    value={draft.islandDesign?.glowLevel || 'radiant'}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        islandDesign: {
                          ...(draft.islandDesign || {}),
                          glowLevel: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                  >
                    <option value="radiant">Radiant Cinema Glow</option>
                    <option value="balanced">Soft Ambient Glow</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2.5 text-xs text-champagne-200">
                    <input
                      type="checkbox"
                      checked={draft.islandDesign?.requireAllIslandsForFinale !== false}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          islandDesign: {
                            ...(draft.islandDesign || {}),
                            requireAllIslandsForFinale: e.target.checked,
                          },
                        })
                      }
                    />
                    <span>Require exploring all 4 islands to unlock Final Surprise Island</span>
                  </label>
                </div>
              </div>

              <div className="space-y-3 border-t border-champagne-300/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  Five Floating Island Labels &amp; Taglines
                </p>
                {['star', 'memory', 'quote', 'celebration', 'final'].map((key) => {
                  const island = draft.islandDesign?.islands?.[key] || { name: '', tagline: '' };
                  return (
                    <div
                      key={key}
                      className="grid grid-cols-1 gap-2 rounded-2xl border border-champagne-300/20 bg-obsidian/60 p-4 sm:grid-cols-3"
                    >
                      <input
                        type="text"
                        value={island.name}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            islandDesign: {
                              ...(draft.islandDesign || {}),
                              islands: {
                                ...(draft.islandDesign?.islands || {}),
                                [key]: { ...island, name: e.target.value },
                              },
                            },
                          })
                        }
                        placeholder={`${key} island name`}
                        className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs font-semibold text-champagne-100"
                      />
                      <input
                        type="text"
                        value={island.tagline}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            islandDesign: {
                              ...(draft.islandDesign || {}),
                              islands: {
                                ...(draft.islandDesign?.islands || {}),
                                [key]: { ...island, tagline: e.target.value },
                              },
                            },
                          })
                        }
                        placeholder="Island description"
                        className="sm:col-span-2 rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-200"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Cinema Scene Ordering */}
              <div className="space-y-3 border-t border-champagne-300/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  Birthday Cinema Scene Order (Scenes 2 – 6)
                </p>
                <div className="space-y-2">
                  {(draft.cinemaConfig?.sceneOrder || [
                    'magic-world',
                    'photo-story',
                    'surprise-doors',
                    'celebration',
                    'finale',
                  ]).map((sceneId, sIdx, arr) => (
                    <div
                      key={sceneId}
                      className="flex items-center justify-between rounded-xl border border-champagne-300/20 bg-obsidian/65 px-4 py-2.5 text-xs"
                    >
                      <span className="font-semibold text-champagne-100">
                        Scene {sIdx + 2}:{' '}
                        {sceneId === 'magic-world'
                          ? 'The Magic World & Wishes'
                          : sceneId === 'photo-story'
                          ? 'The Photo Story & 3D Gallery'
                          : sceneId === 'surprise-doors'
                          ? 'The Surprise Doors & Gift Boxes'
                          : sceneId === 'celebration'
                          ? 'The Celebration (Cake & Balloons)'
                          : 'The Grand Cinema Finale'}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={sIdx === 0}
                          onClick={() => {
                            const next = [...arr];
                            [next[sIdx - 1], next[sIdx]] = [next[sIdx], next[sIdx - 1]];
                            setDraft({
                              ...draft,
                              cinemaConfig: { ...(draft.cinemaConfig || {}), sceneOrder: next },
                            });
                          }}
                          className="rounded-full border border-champagne-300/30 p-1.5 text-champagne-200 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={sIdx === arr.length - 1}
                          onClick={() => {
                            const next = [...arr];
                            [next[sIdx], next[sIdx + 1]] = [next[sIdx + 1], next[sIdx]];
                            setDraft({
                              ...draft,
                              cinemaConfig: { ...(draft.cinemaConfig || {}), sceneOrder: next },
                            });
                          }}
                          className="rounded-full border border-champagne-300/30 p-1.5 text-champagne-200 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Three Surprise Doors Labels */}
              <div className="space-y-3 border-t border-champagne-300/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  Surprise Room Door Labels
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    ['goldTitle', 'Golden Door Title'],
                    ['starTitle', 'Star Door Title'],
                    ['giftTitle', 'Gift Door Title'],
                  ].map(([k, lbl]) => (
                    <div key={k}>
                      <label className="text-[10px] uppercase tracking-wider text-champagne-200/75">
                        {lbl}
                      </label>
                      <input
                        type="text"
                        value={draft.cinemaConfig?.doorConfig?.[k] || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            cinemaConfig: {
                              ...(draft.cinemaConfig || {}),
                              doorConfig: {
                                ...(draft.cinemaConfig?.doorConfig || {}),
                                [k]: e.target.value,
                              },
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Five Secret Birthday Rooms Editor */}
              <div className="space-y-3 border-t border-champagne-300/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  5 Secret Birthday Rooms ({draft.cinemaConfig?.secretRooms?.length || 5})
                </p>
                <div className="space-y-3">
                  {(draft.cinemaConfig?.secretRooms || []).map((room, rIdx) => (
                    <div
                      key={room.id}
                      className="space-y-2 rounded-2xl border border-champagne-300/20 bg-obsidian/60 p-4"
                    >
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={room.title}
                          onChange={(e) => {
                            const next = [...(draft.cinemaConfig?.secretRooms || [])];
                            next[rIdx] = { ...room, title: e.target.value };
                            setDraft({
                              ...draft,
                              cinemaConfig: { ...(draft.cinemaConfig || {}), secretRooms: next },
                            });
                          }}
                          placeholder="Room title"
                          className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs font-semibold text-champagne-100"
                        />
                        <input
                          type="text"
                          value={room.interactionLabel || ''}
                          onChange={(e) => {
                            const next = [...(draft.cinemaConfig?.secretRooms || [])];
                            next[rIdx] = { ...room, interactionLabel: e.target.value };
                            setDraft({
                              ...draft,
                              cinemaConfig: { ...(draft.cinemaConfig || {}), secretRooms: next },
                            });
                          }}
                          placeholder="Surprise button text"
                          className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-200"
                        />
                      </div>
                      <input
                        type="text"
                        value={room.message}
                        onChange={(e) => {
                          const next = [...(draft.cinemaConfig?.secretRooms || [])];
                          next[rIdx] = { ...room, message: e.target.value };
                          setDraft({
                            ...draft,
                            cinemaConfig: { ...(draft.cinemaConfig || {}), secretRooms: next },
                          });
                        }}
                        placeholder="Room birthday message"
                        className="w-full rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 3D Time Machine & Destination Settings */}
              <div className="space-y-4 border-t border-champagne-300/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  3D Time Machine Configuration
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-champagne-200/75">
                      Entrance Headline
                    </label>
                    <input
                      type="text"
                      value={draft.timeMachineConfig?.entranceHeadline || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          timeMachineConfig: {
                            ...(draft.timeMachineConfig || {}),
                            entranceHeadline: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-champagne-200/75">
                      Entrance Button Text
                    </label>
                    <input
                      type="text"
                      value={draft.timeMachineConfig?.entranceButtonText || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          timeMachineConfig: {
                            ...(draft.timeMachineConfig || {}),
                            entranceButtonText: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-champagne-200/75">
                      Portal Energy Theme
                    </label>
                    <select
                      value={draft.timeMachineConfig?.portalTheme || 'gold-cyber'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          timeMachineConfig: {
                            ...(draft.timeMachineConfig || {}),
                            portalTheme: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-100"
                    >
                      <option value="gold-cyber">Gold &amp; Cyber Blue</option>
                      <option value="nebula-violet">Nebula Violet &amp; Gold</option>
                      <option value="solar-amber">Solar Amber</option>
                    </select>
                  </div>

                  <div className="flex items-center pt-4">
                    <label className="flex items-center gap-2 text-xs text-champagne-200">
                      <input
                        type="checkbox"
                        checked={draft.timeMachineConfig?.enableWarpTransitions !== false}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            timeMachineConfig: {
                              ...(draft.timeMachineConfig || {}),
                              enableWarpTransitions: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>Enable Time Travel Portal Warp Between Destinations</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {['wishes', 'memories', 'inspiration', 'surprises', 'celebration'].map((dKey) => {
                    const dest = draft.timeMachineConfig?.destinations?.[dKey] || {
                      title: '',
                      subtitle: '',
                    };
                    return (
                      <div
                        key={dKey}
                        className="grid grid-cols-1 gap-2 rounded-2xl border border-champagne-300/20 bg-obsidian/60 p-3.5 sm:grid-cols-2"
                      >
                        <input
                          type="text"
                          value={dest.title}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              timeMachineConfig: {
                                ...(draft.timeMachineConfig || {}),
                                destinations: {
                                  ...(draft.timeMachineConfig?.destinations || {}),
                                  [dKey]: { ...dest, title: e.target.value },
                                },
                              },
                            })
                          }
                          placeholder={`${dKey} title`}
                          className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs font-semibold text-champagne-100"
                        />
                        <input
                          type="text"
                          value={dest.subtitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              timeMachineConfig: {
                                ...(draft.timeMachineConfig || {}),
                                destinations: {
                                  ...(draft.timeMachineConfig?.destinations || {}),
                                  [dKey]: { ...dest, subtitle: e.target.value },
                                },
                              },
                            })
                          }
                          placeholder="Destination subtitle"
                          className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-200"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'museum' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-wider text-champagne-300">
                    Museum Experience Title
                  </label>
                  <input
                    type="text"
                    value={draft.museumConfig?.museumTitle || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        museumConfig: {
                          ...(draft.museumConfig || {}),
                          museumTitle: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-champagne-300">
                    Grand Entrance 3D Headline
                  </label>
                  <input
                    type="text"
                    value={draft.museumConfig?.welcomeHeadline || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        museumConfig: {
                          ...(draft.museumConfig || {}),
                          welcomeHeadline: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-champagne-300/30 bg-obsidian/70 px-4 py-2.5 text-sm text-champagne-100"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-champagne-200">
                <input
                  type="checkbox"
                  checked={draft.museumConfig?.unlockFinaleRequiresAllRooms !== false}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      museumConfig: {
                        ...(draft.museumConfig || {}),
                        unlockFinaleRequiresAllRooms: e.target.checked,
                      },
                    })
                  }
                />
                <span>Require visiting all 5 museum rooms before unlocking the Grand Museum Finale</span>
              </label>

              <div className="space-y-3 border-t border-champagne-300/20 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  Five Museum Rooms &amp; Interactive Guide Script
                </p>
                {['room1', 'room2', 'room3', 'room4', 'room5'].map((rk) => {
                  const rm = draft.museumConfig?.rooms?.[rk] || { title: '', guideText: '' };
                  return (
                    <div
                      key={rk}
                      className="grid grid-cols-1 gap-2 rounded-2xl border border-champagne-300/20 bg-obsidian/60 p-3.5 sm:grid-cols-3"
                    >
                      <input
                        type="text"
                        value={rm.title}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            museumConfig: {
                              ...(draft.museumConfig || {}),
                              rooms: {
                                ...(draft.museumConfig?.rooms || {}),
                                [rk]: { ...rm, title: e.target.value },
                              },
                            },
                          })
                        }
                        className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs font-semibold text-champagne-100"
                      />
                      <input
                        type="text"
                        value={rm.guideText}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            museumConfig: {
                              ...(draft.museumConfig || {}),
                              rooms: {
                                ...(draft.museumConfig?.rooms || {}),
                                [rk]: { ...rm, guideText: e.target.value },
                              },
                            },
                          })
                        }
                        className="sm:col-span-2 rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-200"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 border-t border-champagne-300/20 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-300">
                  Room 4 Mystery Exhibition Boxes
                </p>
                {(draft.museumConfig?.mysteryBoxes || []).map((box, bIdx) => (
                  <div
                    key={box.id}
                    className="grid grid-cols-1 gap-2 rounded-2xl border border-champagne-300/20 bg-obsidian/60 p-3.5 sm:grid-cols-3"
                  >
                    <input
                      type="text"
                      value={box.label}
                      onChange={(e) => {
                        const next = [...(draft.museumConfig?.mysteryBoxes || [])];
                        next[bIdx] = { ...box, label: e.target.value };
                        setDraft({
                          ...draft,
                          museumConfig: { ...(draft.museumConfig || {}), mysteryBoxes: next },
                        });
                      }}
                      className="rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs font-semibold text-champagne-100"
                    />
                    <input
                      type="text"
                      value={box.surprise}
                      onChange={(e) => {
                        const next = [...(draft.museumConfig?.mysteryBoxes || [])];
                        next[bIdx] = { ...box, surprise: e.target.value };
                        setDraft({
                          ...draft,
                          museumConfig: { ...(draft.museumConfig || {}), mysteryBoxes: next },
                        });
                      }}
                      className="sm:col-span-2 rounded-xl border border-champagne-300/25 bg-obsidian/80 px-3 py-2 text-xs text-champagne-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'music' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-2xl border border-champagne-300/25 bg-obsidian/60 p-4">
                <Music className="h-6 w-6 text-champagne-300" />
                <div>
                  <p className="text-sm font-semibold text-champagne-100">
                    Active Track: {draft.musicTrackName || 'Built-in Celebration Melody'}
                  </p>
                  <p className="text-xs text-champagne-200/70">
                    {draft.musicTrackUrl ? draft.musicTrackUrl : 'Built-in synthesized music-box melody'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="gold-shimmer-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-obsidian">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Birthday Music (MP3/WAV/M4A)</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadMusic(f);
                    }}
                  />
                </label>

                {draft.musicTrackUrl && (
                  <button
                    type="button"
                    onClick={handleClearMusic}
                    className="rounded-full border border-champagne-300/35 px-4 py-2 text-xs font-semibold text-champagne-200"
                  >
                    Use Built-in Melody
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {confirmResetMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-md">
          <div className="luxury-glass-gold w-full max-w-md rounded-3xl p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-champagne-100">
              {confirmResetMode === 'factory' ? 'Reset Website to Defaults?' : 'Revert Draft Changes?'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-champagne-200/80">
              {confirmResetMode === 'factory'
                ? 'This will overwrite your current draft wishes, quotes, notes, and settings with the original defaults. Click Publish Live afterward if you want the live site reset too.'
                : 'This will discard unsaved draft edits and restore the currently published version.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetMode(null)}
                className="rounded-full border border-champagne-300/30 px-5 py-2 text-xs font-semibold text-champagne-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleReset(confirmResetMode)}
                className="rounded-full bg-rosepetal-600 px-5 py-2 text-xs font-bold text-white hover:bg-rosepetal-500"
              >
                Confirm {confirmResetMode === 'factory' ? 'Reset' : 'Revert'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
