# FINAL QA REPORT — ONE CLICK, ONE WISH

**Recipient:** SUBHAM SMARANIKA ANGEL  
**Project:** `smaranika-main` (`one-click-one-wish@1.0.0`)  
**Release Freeze Date:** 2026-12-17  
**Standalone Verification Server:** `http://localhost:3001/` (`npm start`)

---

## 1. Release Readiness Summary

| Metric / Gate | Observed Result | Status |
|---|---|---|
| **Features Inspected & Tested** | Eye Portal, Birthday Hero, Photo Memories Gallery + Lightbox, One Click One Wish, Personal Birthday Letter, 3D Birthday Cake + Candles, Finale + Fireworks + Slideshow, Digital Birthday Keepsake Gift Box + Revisit Controls, Optional Explorations (3D Angel Museum, Time Machine, Secret Garden, Island Universe, Timeline, Through the Moments, Surprise Doors, Photo Puzzle, Hidden Secret Stars), Replay Experience, Audio Controls, and Protected `/owner` Studio | Verified |
| **Bugs Discovered & Fixed Across Phases 10–12** | 1) Removed legacy `"Open My Heart"` copy in `src/main.jsx`; 2) Added all 11 discovered portraits (`discovered-*.webp`) to `DEFAULT_PHOTOS` in `server/defaultState.js` so static fallback bundles match live backend inventory (`21` photos); 3) Standardized partial name strings across `birthdayWishes.js`, `defaultState.js`, `site-state.json`, and `BirthdayCake.jsx` to **Subham Smaranika Angel**; 4) Removed empty `'photo-c5cbca': {}` metadata stub in `photoQuoteRegistry.js`; 5) Added per-cue SFX debounce cooldown + clean `<audio>` disposal in `audioEngine.js`; 6) Added `@media (prefers-reduced-motion: reduce)` CSS rules and instant scroll reset on Replay | Fixed |
| **Total Photographs** | **21** active `.webp` files in `public/images/` (`1` Eye Portal + `20` portraits; `22` untouched source files preserved in `originals/`) | Verified |
| **Unique Photo Quote Count** | **231** unique `(photo, sectionId)` entries (`21` photos × `11` sections) + `21` unique `birthdayCaption` values + `52` unique wishes + `52` unique Quote Garden items | Verified |
| **Duplicate Quote Count** | **0** | Passed |
| **Missing Quote / Empty Caption Count** | **0** | Passed |
| **Broken Asset / Missing Image Count** | **0** (`21 / 21` portraits + `dilruba-dilnasheen.mp3` verified on disk and live server) | Passed |
| **Broken Button Count** | **0** across verified main journey, keepsake, explorations, and `/owner` controls | Passed |
| **Production Build Result (`npm run build`)** | **Exit Code 0** (`vite build` compiled `2002` modules cleanly in `32.80s`; zero secrets in all `39` `dist/` output files) | Passed |
| **Automated Unit & Quality Gate Tests (`npm test`)** | **13 / 13 Passed** (`node --test tests/birthday.test.mjs`, including IST `2027-01-01T00:00:00+05:30` enforcement & fail-closed checks) | Passed |
| **Live Time-Lock & Browser Verification (`verify_timelock.mjs`)** | **7 / 7 Scenarios Passed** (locked countdown UI, refresh & direct `/letter` bypass lock, `403` locked photos/audio, `America/New_York` timezone equivalence, isolated `/owner` preview, `503` fail-closed handling, live automatic unlock at zero without manual refresh, and zero overflow across `1280×800`, `390×844`, `360×800`) | Passed |

---

## 2. Security, Privacy & Route Verification

- **Unauthenticated Public Isolation**:
  - Verified `GET /api/owner/state`, `PUT /api/owner/draft`, and `POST /api/owner/publish` all return **HTTP `401`** when called from an unauthenticated session.
  - Confirmed **Owner Studio** editing controls and internal configuration never render in public mode.
  - Scanned `src/` for accidental secrets (`OWNER_ACCESS`, `session-secret`, passwords) — **0 matches**.
- **Owner Studio Authentication & SPA Refresh (`/owner`)**:
  - Verified direct navigation and browser refresh (`Page.reload()`) on `http://localhost:3001/owner` cleanly serves `index.html` and presents the password-protected login screen.
  - Verified `POST /api/owner/login` rejects invalid credentials (`401`), grants HTTP-only cookie access on valid credentials (`200`), loads `GET /api/owner/state` (`200`), and revokes session cleanly on `POST /api/owner/logout` (`200` -> subsequent `/api/owner/state` `401`).
- **Local Storage Privacy**:
  - Optional favourite photo bookmarks store only photo IDs (`ocow_fav_photos_v1`) with graceful `try/catch` handling when storage is disabled and a **Clear Saved Favourites** button inside **Digital Birthday Keepsake**. No photographs are uploaded to third-party services.

---

## 3. Mobile, Accessibility & Audio Findings

- **Responsive Viewports**: Tested live against `1280×800` (desktop), `390×844` (iPhone mobile), and `360×800` (compact mobile) with horizontal overflow `false` at every breakpoint.
- **Reduced Motion & Keyboard**: Respects `prefers-reduced-motion: reduce` in both React (`useReducedMotion.js`) and CSS (`src/index.css`); Lightbox viewers (`PhotoGallery` and `DigitalKeepsakeBox`) close cleanly on `Escape`; focus outlines preserved via `:focus-visible`.
- **Audio Hygiene**: Confirmed zero pre-interaction autoplay (`audios.every(a => a.paused)` before Eye click); single active audio instance; global mute toggles music and throttled SFX cleanly.

---

## 4. Remaining Limitations

1. **ESLint Not Configured**: No ESLint script or dependency exists in `package.json`; automated verification relied on Node unit & static quality gates, Vite compilation, and headless Microsoft Edge CDP integration tests.
2. **Physical Mobile Hardware & Microphone Blowing**: Layout responsiveness and WebGL canvases were tested using headless Chromium viewport emulation (`Edge`), not on a physical low-end handset or real microphone hardware input.
3. **External Cloud Hosting Not Deployed From Agent**: Verification ran against the live local Node/Express production build (`http://localhost:3001/`); live external cloud host URLs require deployment with your chosen host credentials (see [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)).

---

> *"Happy Birthday, Subham Smaranika Angel!*  
> *May your days be filled with laughter, your dreams find their wings, and every new chapter bring beautiful reasons to smile.*  
> *Keep shining, keep growing, and keep creating wonderful memories.*  
> *You deserve a day as special as you are!"*
