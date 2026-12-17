# DEPLOYMENT CHECKLIST — ONE CLICK, ONE WISH

**Project:** `smaranika-main`  
**Recipient:** SUBHAM SMARANIKA ANGEL  
**Public Entry Path:** `/`  
**Private Owner Studio Path:** `/owner`

---

## 1. Architecture & Hosting Modes

### Recommended: Full-Stack Node/Express Deployment (Supports `/owner` Studio + Live Publish + Photo Discovery)
- **Build Command:** `npm run build`
- **Start Command:** `npm start` (`node server/index.js`, default `PORT=3001` or platform-provided `process.env.PORT`)
- **SPA Routing:** Built-in Express fallback serves `dist/index.html` cleanly for `/`, `/owner`, and any SPA refresh while scoping API routes to `/api/*`.
- **Static Asset Serving:** Serves `dist/`, `public/images/`, and `public/audio/`.

### Note on Hosting Mode (Time-Lock Security Requirement)
- The **server-enforced Birthday Time-Lock (`2027-01-01T00:00:00+05:30` `Asia/Kolkata`)** requires running the full-stack Node/Express server (`npm start` / `server/index.js`). Because public `dist/` bundles intentionally contain zero birthday photos, letters, wishes, quotes, or music URLs before the unlock deadline, serving `dist/` strictly without the Express `/api/public/config` backend will fail closed and keep the countdown screen locked cleanly.

---

## 2. Environment & Secret Configuration

- [x] **No Secrets in Frontend:** Checked `src/` and all `39` compiled `dist/` files for credentials, hashes, session keys, or private birthday content (`0` exposed).
- [x] **Ignored Sensitive Files ([.gitignore](.gitignore)):** `server/OWNER_ACCESS.txt`, `server/data/`, `.env`, `.env.*`, `originals/`, and raw root media files are excluded from Git commits.
- [ ] **Production Secrets Setup (When Hosting Remotely):**
  - Set `OWNER_PASSWORD` (strong private owner passcode) in your host's environment variables, or update local credentials cleanly via `npm run set-password -- <your-new-password>`.
  - Set `SESSION_SECRET` (random 32+ character string) in environment variables for persistent signed `httpOnly` session cookies across restarts.
  - Set `NODE_ENV=production` behind HTTPS so session cookies are transmitted securely.

---

## 3. Pre-Release Technical Verification Checks

- [x] `npm test` passed (`13 / 13` automated unit, asset, content consistency, photo-quote uniqueness, and Asia/Kolkata midnight time-lock tests).
- [x] `npm run build` compiled cleanly (`dist/` up-to-date, `vite build` exit code `0`, initial `index` chunk `156.47 kB` / `50.60 kB` gzipped).
- [x] Compiled bundle secret scan passed (`39` files in `dist/` scanned: `0` leaked photo paths, audio URLs, wishes, quotes, keepsake text, or letter paragraphs).
- [x] Public `/api/public/config`, `/api/public/time`, `/images/*`, and `/audio/*` enforced by `server/timeLock.js` (`2027-01-01T00:00:00+05:30`): returns `locked: true` (`0` secrets) & HTTP `403` on locked media before midnight IST.
- [x] Live automatic unlock without manual refresh, cross-timezone display (`America/New_York` vs `Asia/Kolkata`), fail-closed `503` verification error handling, and `/owner` countdown + unlocked previews verified via headless Edge CDP (`verify_timelock.mjs`).
- [x] Unauthenticated `/api/owner/state`, `/api/owner/draft`, `/api/owner/publish`, and `/api/owner/preview` verified returning HTTP `401`.
- [x] Desktop (`1280×800`) and mobile (`390×844`, `360×800`) viewports verified with zero horizontal overflow and zero runtime console errors.

---

## 4. Sharing Instructions for the Birthday Link

1. Share only the root public URL (e.g., `https://<your-domain>/`).
2. Confirm `/api/public/config` returns published data (`unpublished` is `false` in [server/data/site-state.json](server/data/site-state.json)).
3. Keep `https://<your-domain>/owner` private; no link or UI reference to `/owner` is shown on the public birthday experience.
