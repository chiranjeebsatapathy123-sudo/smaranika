import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import express from 'express';
import multer from 'multer';
import {
  SESSION_COOKIE_NAME,
  checkLoginRateLimit,
  clearLoginRateLimit,
  ensureOwnerCredentials,
  isOwnerRequest,
  requireOwnerAuth,
  signSessionToken,
  verifyPassword,
} from './auth.js';
import {
  buildUnlockedPayload,
  getOwnerValidationReport,
  loadStore,
  resetDraftToDefaults,
  sanitizeDraftPatch,
  saveStore,
} from './store.js';
import { discoverWorkspacePhotos } from './photoDiscovery.js';
import { evaluateTimeLock } from './timeLock.js';

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const execFileAsync = promisify(execFile);
const app = express();

const ORIGINALS_DIR = path.resolve(process.cwd(), 'originals');
const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), 'public', 'images');
const PUBLIC_AUDIO_DIR = path.resolve(process.cwd(), 'public', 'audio');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!IS_SERVERLESS) {
  try {
    fs.mkdirSync(ORIGINALS_DIR, { recursive: true });
    fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });
    fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });
  } catch {
    // Ignore read-only environments
  }
}

ensureOwnerCredentials();
loadStore();

// Auto-discover any newly added workspace photos into draft + published on local startup
let lastDiscoveryReport = { scannedCount: 0, discovered: [], newlyAdded: [], duplicatesSkipped: [], errors: [] };
if (!IS_SERVERLESS) {
  discoverWorkspacePhotos(loadStore().draft.photos)
    .then((report) => {
      lastDiscoveryReport = report;
      if (report.newlyAdded.length > 0) {
        const store = loadStore();
        store.draft.photos.push(...report.newlyAdded);
        store.published.photos.push(...report.newlyAdded);
        saveStore(store);
        console.log(`[Photo Discovery] Auto-added ${report.newlyAdded.length} new unique photo(s).`);
      }
    })
    .catch((err) => {
      console.error('[Photo Discovery] Startup scan error:', err.message);
    });
}

app.use(express.json({ limit: '4mb' }));

const tempUploadDir = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'smaran-uploads')
  : path.resolve(process.cwd(), 'server', 'data', 'tmp');
try {
  fs.mkdirSync(tempUploadDir, { recursive: true });
} catch {
  // Ignore on read-only
}
const upload = multer({
  dest: tempUploadDir,
  limits: { fileSize: 20 * 1024 * 1024 },
});

app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Enforce server-side time-lock on private birthday photographs & audio before unlock time
app.use(['/images', '/audio'], (req, res, next) => {
  if (isOwnerRequest(req)) {
    next();
    return;
  }
  const store = loadStore();
  const status = evaluateTimeLock(store);
  if (status.locked || store.isPublished === false) {
    res.status(403).json({
      error: 'Surprise media is locked until the scheduled unlock time.',
      locked: true,
      targetIso: status.targetIso,
    });
    return;
  }
  next();
});

// Serve public media dynamically in both Express and Vercel Serverless mode
app.use('/images', express.static(PUBLIC_IMAGES_DIR));
app.use('/audio', express.static(PUBLIC_AUDIO_DIR));

// ==================== PUBLIC BIRTHDAY GIRL API ====================
app.get('/api/public/time', (_req, res) => {
  const store = loadStore();
  const status = evaluateTimeLock(store);
  res.json({
    ...status,
    isPublished: store.isPublished !== false,
  });
});

app.get('/api/public/config', (_req, res) => {
  const store = loadStore();
  const status = evaluateTimeLock(store);

  if (store.isPublished === false) {
    res.json({
      unpublished: true,
      locked: status.locked,
      herName: store.published?.herName || 'Subham Smaranika Angel',
      unlockStatus: status,
    });
    return;
  }

  if (status.locked || !status.verified) {
    res.json({
      locked: true,
      herName: store.published?.herName || 'Subham Smaranika Angel',
      unlockConfig: status.unlockConfig,
      targetIso: status.targetIso,
      serverNowMs: status.serverNowMs,
      targetMs: status.targetMs,
      remainingMs: status.remainingMs,
      verified: status.verified,
    });
    return;
  }

  res.json({
    locked: false,
    unlockStatus: status,
    ...buildUnlockedPayload(store.published),
  });
});

// ==================== OWNER AUTHENTICATION API ====================
app.get('/api/owner/session', (req, res) => {
  res.json({ authenticated: isOwnerRequest(req) });
});

app.post('/api/owner/login', (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'local';
  if (!checkLoginRateLimit(ip)) {
    res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
    return;
  }

  const password = String(req.body?.password || '');
  const creds = ensureOwnerCredentials();
  if (!verifyPassword(password, creds.salt, creds.hash)) {
    res.status(401).json({ error: 'Invalid owner passcode.' });
    return;
  }

  clearLoginRateLimit(ip);
  const token = signSessionToken();
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    path: '/',
    maxAge: 1000 * 60 * 60 * 12,
  });
  res.json({ authenticated: true });
});

app.post('/api/owner/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ authenticated: false });
});

// ==================== PROTECTED OWNER STUDIO API ====================
function buildOwnerEnvelope(store, extra = {}) {
  const publishedLock = evaluateTimeLock(store);
  const draftLock = evaluateTimeLock({
    ...store,
    unlockConfig: store?.draft?.unlockConfig || store?.unlockConfig,
  });
  return {
    ...store,
    discoveryReport: lastDiscoveryReport,
    validationReport: getOwnerValidationReport(store.draft),
    unlockStatus: publishedLock,
    draftUnlockStatus: draftLock,
    ...extra,
  };
}

app.get('/api/owner/state', requireOwnerAuth, (_req, res) => {
  const store = loadStore();
  res.json(buildOwnerEnvelope(store));
});

app.get('/api/owner/preview', requireOwnerAuth, (req, res) => {
  const store = loadStore();
  const mode = String(req.query?.mode || 'unlocked');
  if (mode === 'countdown') {
    const draftLock = evaluateTimeLock({
      ...store,
      unlockConfig: store?.draft?.unlockConfig || store?.unlockConfig,
    });
    res.json({
      previewMode: 'countdown',
      locked: true,
      herName: store.draft?.herName || 'Subham Smaranika Angel',
      unlockConfig: draftLock.unlockConfig,
      targetIso: draftLock.targetIso,
      serverNowMs: draftLock.serverNowMs,
      targetMs: draftLock.targetMs,
      remainingMs: draftLock.remainingMs,
      verified: draftLock.verified,
    });
    return;
  }

  res.json({
    previewMode: 'unlocked',
    locked: false,
    unlockStatus: evaluateTimeLock(store),
    ...buildUnlockedPayload(store.draft),
  });
});

app.post('/api/owner/discover-photos', requireOwnerAuth, async (_req, res) => {
  if (IS_SERVERLESS) {
    const store = loadStore();
    res.json(buildOwnerEnvelope(store));
    return;
  }
  const store = loadStore();
  const report = await discoverWorkspacePhotos(store.draft.photos);
  lastDiscoveryReport = report;
  if (report.newlyAdded.length > 0) {
    store.draft.photos.push(...report.newlyAdded);
    saveStore(store);
  }
  const updated = loadStore();
  res.json(buildOwnerEnvelope(updated, { discoveryReport: report }));
});

app.put('/api/owner/draft', requireOwnerAuth, (req, res) => {
  const store = loadStore();
  store.draft = sanitizeDraftPatch(store.draft, req.body || {});
  const saved = saveStore(store);
  res.json(buildOwnerEnvelope(saved));
});

app.post('/api/owner/publish', requireOwnerAuth, (_req, res) => {
  const store = loadStore();
  store.isPublished = true;
  store.published = JSON.parse(JSON.stringify(store.draft));
  if (store.draft?.unlockConfig) {
    store.unlockConfig = JSON.parse(JSON.stringify(store.draft.unlockConfig));
  }
  store.publishedAt = new Date().toISOString();
  const saved = saveStore(store);
  res.json(buildOwnerEnvelope(saved));
});

app.post('/api/owner/unpublish', requireOwnerAuth, (_req, res) => {
  const store = loadStore();
  store.isPublished = false;
  const saved = saveStore(store);
  res.json(buildOwnerEnvelope(saved));
});

app.post('/api/owner/reset', requireOwnerAuth, (req, res) => {
  const mode = req.body?.mode === 'factory' ? 'factory' : 'published';
  const saved = resetDraftToDefaults(mode);
  res.json(buildOwnerEnvelope(saved));
});

app.post('/api/owner/photos', requireOwnerAuth, upload.single('photo'), async (req, res) => {
  if (IS_SERVERLESS) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Direct image uploads require standalone Node server hosting.' });
    return;
  }
  if (!req.file) {
    res.status(400).json({ error: 'No photo file provided.' });
    return;
  }

  try {
    const ext = path.extname(req.file.originalname || '.jpg').toLowerCase() || '.jpg';
    const allowed = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
    if (!allowed.has(ext)) {
      fs.unlinkSync(req.file.path);
      res.status(400).json({ error: 'Unsupported image format.' });
      return;
    }

    const replaceId = req.body?.replaceId ? String(req.body.replaceId) : '';
    const photoId = replaceId || `photo-${crypto.randomBytes(4).toString('hex')}`;
    const originalBackupPath = path.join(ORIGINALS_DIR, `owner-${photoId}${ext}`);
    fs.copyFileSync(req.file.path, originalBackupPath);

    const webpFilename = `${photoId}-${Date.now()}.webp`;
    const webpPath = path.join(PUBLIC_IMAGES_DIR, webpFilename);

    try {
      const pyScript = path.resolve(process.cwd(), 'server', 'enhanceSinglePhoto.py');
      await execFileAsync('python', [pyScript, req.file.path, webpPath]);
    } catch {
      const fallbackName = `${photoId}-${Date.now()}${ext}`;
      fs.copyFileSync(req.file.path, path.join(PUBLIC_IMAGES_DIR, fallbackName));
      fs.unlinkSync(req.file.path);
      const url = `/images/${fallbackName}`;
      const store = loadStore();
      const idx = store.draft.photos.findIndex((p) => p.id === photoId);
      if (idx >= 0) {
        store.draft.photos[idx].url = url;
      } else {
        store.draft.photos.push({
          id: photoId,
          slotKey: photoId,
          url,
          caption: String(req.body?.caption || 'A cherished birthday moment.'),
          subtitle: String(req.body?.subtitle || 'Special Moment'),
          objectPos: String(req.body?.objectPos || 'object-top'),
          isEntrance: Boolean(req.body?.isEntrance === 'true'),
        });
      }
      const saved = saveStore(store);
      res.json(saved);
      return;
    }

    fs.unlinkSync(req.file.path);
    const url = `/images/${webpFilename}`;
    const store = loadStore();
    const idx = store.draft.photos.findIndex((p) => p.id === photoId);
    if (idx >= 0) {
      store.draft.photos[idx].url = url;
      if (req.body?.caption !== undefined) store.draft.photos[idx].caption = String(req.body.caption);
      if (req.body?.subtitle !== undefined) store.draft.photos[idx].subtitle = String(req.body.subtitle);
    } else {
      store.draft.photos.push({
        id: photoId,
        slotKey: photoId,
        url,
        caption: String(req.body?.caption || 'A cherished birthday moment.'),
        subtitle: String(req.body?.subtitle || 'Special Moment'),
        objectPos: String(req.body?.objectPos || 'object-top'),
        isEntrance: false,
      });
    }
    const saved = saveStore(store);
    res.json(saved);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: err.message || 'Photo processing failed.' });
  }
});

app.patch('/api/owner/photos/reorder', requireOwnerAuth, (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
  const store = loadStore();
  const byId = new Map(store.draft.photos.map((p) => [p.id, p]));
  const reordered = [];
  for (const id of orderedIds) {
    if (byId.has(id)) {
      reordered.push(byId.get(id));
      byId.delete(id);
    }
  }
  for (const leftover of byId.values()) {
    reordered.push(leftover);
  }
  store.draft.photos = reordered;
  const saved = saveStore(store);
  res.json(saved);
});

app.patch('/api/owner/photos/:id', requireOwnerAuth, (req, res) => {
  const store = loadStore();
  const target = store.draft.photos.find((p) => p.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Photo not found.' });
    return;
  }
  if (typeof req.body?.caption === 'string') target.caption = req.body.caption;
  if (typeof req.body?.subtitle === 'string') target.subtitle = req.body.subtitle;
  if (typeof req.body?.objectPos === 'string') target.objectPos = req.body.objectPos;
  if (typeof req.body?.featured === 'boolean') target.featured = req.body.featured;
  if (typeof req.body?.inSlideshow === 'boolean') target.inSlideshow = req.body.inSlideshow;
  if (req.body?.isEntrance === true) {
    for (const p of store.draft.photos) p.isEntrance = p.id === target.id;
  }
  const saved = saveStore(store);
  res.json(saved);
});

app.delete('/api/owner/photos/:id', requireOwnerAuth, (req, res) => {
  const store = loadStore();
  const target = store.draft.photos.find((p) => p.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Photo not found.' });
    return;
  }
  if (store.draft.photos.length <= 1) {
    res.status(400).json({ error: 'At least one photograph must remain.' });
    return;
  }
  const wasEntrance = target.isEntrance;
  store.draft.photos = store.draft.photos.filter((p) => p.id !== req.params.id);
  if (wasEntrance && store.draft.photos.length > 0) {
    store.draft.photos[0].isEntrance = true;
  }
  const saved = saveStore(store);
  res.json(saved);
});

app.post('/api/owner/music', requireOwnerAuth, upload.single('audio'), (req, res) => {
  if (IS_SERVERLESS) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Audio upload requires standalone Node server hosting.' });
    return;
  }
  if (!req.file) {
    res.status(400).json({ error: 'No audio file provided.' });
    return;
  }
  const ext = path.extname(req.file.originalname || '.mp3').toLowerCase() || '.mp3';
  const allowed = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac']);
  if (!allowed.has(ext)) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Unsupported audio format.' });
    return;
  }
  const filename = `birthday-music-${Date.now()}${ext}`;
  const dest = path.join(PUBLIC_AUDIO_DIR, filename);
  fs.copyFileSync(req.file.path, dest);
  fs.unlinkSync(req.file.path);

  const store = loadStore();
  store.draft.musicTrackUrl = `/audio/${filename}`;
  store.draft.musicTrackName = req.file.originalname || filename;
  const saved = saveStore(store);
  res.json(saved);
});

app.delete('/api/owner/music', requireOwnerAuth, (_req, res) => {
  const store = loadStore();
  store.draft.musicTrackUrl = '';
  store.draft.musicTrackName = 'Built-in Celebration Melody';
  const saved = saveStore(store);
  res.json(saved);
});

// Serve built production React bundle in standalone Node server mode
if (!IS_SERVERLESS && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api/') ||
      /\.[a-z0-9]+$/i.test(req.path)
    ) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

export default app;
