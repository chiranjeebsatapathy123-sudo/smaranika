import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_SITE_STATE } from './defaultState.js';
import { DEFAULT_UNLOCK_CONFIG, sanitizeUnlockConfig } from './timeLock.js';
import { enrichPhotosForSection, validatePhotoQuoteRegistry } from '../src/utils/photoQuoteRegistry.js';
import { partitionPhotos } from '../src/utils/photoPartitions.js';
import { WISH_COLLECTION, OPTIONAL_WISH_SURPRISES } from '../src/data/birthdayWishes.js';
import { PERSONAL_BIRTHDAY_LETTER } from '../src/data/birthdayLetter.js';
import { SECRET_GARDEN_COPY, SECRET_GARDEN_OBJECTS } from '../src/data/secretGardenData.js';
import {
  KEEPSAKE_CURATED_IDS,
  KEEPSAKE_FINAL_MESSAGE_PARAGRAPHS,
  KEEPSAKE_NOTES,
} from '../src/data/keepsakeData.js';

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'smaran-data')
  : path.resolve(process.cwd(), 'server', 'data');
const STATE_FILE = path.join(DATA_DIR, 'site-state.json');
let memoryStore = null;

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function detectDiskMusicUrl() {
  const audioDir = path.resolve(process.cwd(), 'public', 'audio');
  if (!fs.existsSync(audioDir)) return '';
  const audioExts = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac']);
  const files = fs.readdirSync(audioDir).sort();
  for (const file of files) {
    if (audioExts.has(path.extname(file).toLowerCase())) {
      return `/audio/${file}`;
    }
  }
  return '';
}

function createInitialStore() {
  const base = clone(DEFAULT_SITE_STATE);
  const diskAudio = detectDiskMusicUrl();
  if (diskAudio) {
    base.musicTrackUrl = diskAudio;
    base.musicTrackName = path.basename(diskAudio);
  }
  return {
    isPublished: true,
    unlockConfig: clone(DEFAULT_UNLOCK_CONFIG),
    draft: {
      ...clone(base),
      unlockConfig: clone(DEFAULT_UNLOCK_CONFIG),
    },
    published: {
      ...clone(base),
      unlockConfig: clone(DEFAULT_UNLOCK_CONFIG),
    },
    updatedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
  };
}

export function loadStore() {
  if (IS_SERVERLESS && memoryStore) return memoryStore;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // Ignore read-only environments
  }
  if (!fs.existsSync(STATE_FILE)) {
    const initial = createInitialStore();
    memoryStore = initial;
    try {
      fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf8');
    } catch {
      // Ignore if read-only
    }
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (parsed?.draft && parsed?.published) {
      if (typeof parsed.isPublished !== 'boolean') {
        parsed.isPublished = true;
      }
      parsed.unlockConfig = sanitizeUnlockConfig(parsed.unlockConfig, DEFAULT_UNLOCK_CONFIG);
      parsed.draft.unlockConfig = sanitizeUnlockConfig(
        parsed.draft.unlockConfig,
        parsed.unlockConfig
      );
      parsed.published.unlockConfig = sanitizeUnlockConfig(
        parsed.published.unlockConfig,
        parsed.unlockConfig
      );
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    // Reinitialize if malformed
  }
  const initial = createInitialStore();
  memoryStore = initial;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf8');
  } catch {
    // Ignore if read-only
  }
  return initial;
}

export function buildUnlockedPayload(stateObj) {
  const safe = clone(stateObj || DEFAULT_SITE_STATE);
  return {
    ...safe,
    photoSets: partitionPhotos(safe.photos || [], enrichPhotosForSection),
    wishCollection: clone(WISH_COLLECTION),
    optionalWishSurprises: clone(OPTIONAL_WISH_SURPRISES),
    personalLetter: clone(PERSONAL_BIRTHDAY_LETTER),
    secretGardenConfig: {
      copy: clone(SECRET_GARDEN_COPY),
      objects: clone(SECRET_GARDEN_OBJECTS),
    },
    keepsakeConfig: {
      curatedIds: clone(KEEPSAKE_CURATED_IDS),
      notes: clone(KEEPSAKE_NOTES),
      finalMessageParagraphs: clone(KEEPSAKE_FINAL_MESSAGE_PARAGRAPHS),
    },
  };
}

export function getOwnerValidationReport(draftState) {
  return validatePhotoQuoteRegistry(draftState?.photos || []);
}

export function saveStore(store) {
  const next = {
    ...store,
    updatedAt: new Date().toISOString(),
  };
  memoryStore = next;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(next, null, 2), 'utf8');
  } catch {
    // Ignore read-only environments gracefully
  }
  return next;
}

export function resetDraftToDefaults(mode = 'published') {
  const store = loadStore();
  if (mode === 'factory') {
    const fresh = {
      ...clone(DEFAULT_SITE_STATE),
      unlockConfig: clone(DEFAULT_UNLOCK_CONFIG),
    };
    store.draft = fresh;
  } else {
    store.draft = clone(store.published);
  }
  return saveStore(store);
}

export function sanitizeDraftPatch(currentDraft, patch) {
  const next = clone(currentDraft);
  const stringFields = [
    'herName',
    'heroSubtitle',
    'openingHeadline',
    'openingButtonText',
    'birthdayDate',
    'letterTitle',
    'letterGreeting',
    'letterBody',
    'letterClosing',
    'dedicatedTitle',
    'dedicatedBody',
    'dedicatedSignature',
    'cheerMessage',
    'allExploredMessage',
    'finaleMessage',
    'finaleWish',
    'musicTrackUrl',
    'musicTrackName',
  ];

  for (const key of stringFields) {
    if (typeof patch[key] === 'string') {
      next[key] = patch[key];
    }
  }

  if (Array.isArray(patch.wishes)) {
    next.wishes = patch.wishes.map((w) => String(w).trim()).filter(Boolean);
  }

  if (Array.isArray(patch.quotes)) {
    next.quotes = patch.quotes
      .filter((q) => q && typeof q.text === 'string' && q.text.trim())
      .map((q, idx) => ({
        id: q.id || idx + 1,
        category: String(q.category || 'Positive Spirit').trim(),
        text: q.text.trim(),
      }));
  }

  if (Array.isArray(patch.giftNotes)) {
    next.giftNotes = patch.giftNotes.map((g) => String(g).trim()).filter(Boolean);
  }

  if (Array.isArray(patch.secrets)) {
    next.secrets = patch.secrets.map((s, idx) => ({
      id: s.id || `secret-${idx + 1}`,
      location: s.location || 'hero',
      badge: String(s.badge || ''),
      title: String(s.title || ''),
      type: String(s.type || ''),
      photoUrl: s.photoUrl ? String(s.photoUrl) : undefined,
      content: String(s.content || ''),
    }));
  }

  if (Array.isArray(patch.photos)) {
    next.photos = patch.photos.map((p) => {
      const sanitizedSectionQuotes = {};
      if (p.sectionQuotes && typeof p.sectionQuotes === 'object') {
        for (const [secKey, val] of Object.entries(p.sectionQuotes)) {
          if (val && typeof val === 'object') {
            sanitizedSectionQuotes[String(secKey)] = {
              title: String(val.title || ''),
              quote: String(val.quote || ''),
            };
          }
        }
      }
      return {
        id: String(p.id),
        slotKey: String(p.slotKey || p.id),
        url: String(p.url),
        caption: String(p.caption || ''),
        subtitle: String(p.subtitle || ''),
        birthdayCaption: p.birthdayCaption ? String(p.birthdayCaption) : undefined,
        objectPos: String(p.objectPos || 'object-top'),
        isEntrance: Boolean(p.isEntrance),
        featured: Boolean(p.featured),
        inSlideshow: p.inSlideshow !== false,
        ...(Object.keys(sanitizedSectionQuotes).length > 0
          ? { sectionQuotes: sanitizedSectionQuotes }
          : {}),
      };
    });
  }

  if (patch.animationSettings && typeof patch.animationSettings === 'object') {
    next.animationSettings = {
      particlesIntensity:
        patch.animationSettings.particlesIntensity === 'normal' ? 'normal' : 'high',
      enableConfetti: Boolean(patch.animationSettings.enableConfetti),
      enable3DCamera: Boolean(patch.animationSettings.enable3DCamera),
    };
  }

  if (patch.islandDesign && typeof patch.islandDesign === 'object') {
    const allowedThemes = ['cosmic-gold', 'royal-amethyst', 'starlit-emerald'];
    const cur = next.islandDesign || {};
    const incomingIslands = patch.islandDesign.islands || {};
    const sanitizedIslands = {};
    for (const key of ['star', 'memory', 'quote', 'celebration', 'final']) {
      const existingItem = cur.islands?.[key] || {};
      const item = incomingIslands[key] || existingItem;
      sanitizedIslands[key] = {
        name: String(item.name || existingItem.name || key),
        tagline: String(item.tagline || existingItem.tagline || ''),
      };
    }
    next.islandDesign = {
      mapTitle: String(patch.islandDesign.mapTitle || cur.mapTitle || "Angel's Floating Island Universe"),
      atmosphereTheme: allowedThemes.includes(patch.islandDesign.atmosphereTheme)
        ? patch.islandDesign.atmosphereTheme
        : cur.atmosphereTheme || 'cosmic-gold',
      glowLevel: patch.islandDesign.glowLevel === 'balanced' ? 'balanced' : 'radiant',
      requireAllIslandsForFinale:
        typeof patch.islandDesign.requireAllIslandsForFinale === 'boolean'
          ? patch.islandDesign.requireAllIslandsForFinale
          : cur.requireAllIslandsForFinale !== false,
      islands: sanitizedIslands,
    };
  }

  if (patch.cinemaConfig && typeof patch.cinemaConfig === 'object') {
    const validScenes = ['magic-world', 'photo-story', 'surprise-doors', 'celebration', 'finale'];
    const cur = next.cinemaConfig || {};
    const incomingOrder = Array.isArray(patch.cinemaConfig.sceneOrder)
      ? patch.cinemaConfig.sceneOrder.filter((id) => validScenes.includes(id))
      : cur.sceneOrder || validScenes;
    const dedupedOrder = [...new Set([...incomingOrder, ...validScenes])];

    const incomingDoors = patch.cinemaConfig.doorConfig || {};
    const curDoors = cur.doorConfig || {};

    next.cinemaConfig = {
      sceneOrder: dedupedOrder,
      doorConfig: {
        goldTitle: String(incomingDoors.goldTitle || curDoors.goldTitle || 'Golden Door · Wishes'),
        starTitle: String(incomingDoors.starTitle || curDoors.starTitle || 'Star Door · Quotes'),
        giftTitle: String(incomingDoors.giftTitle || curDoors.giftTitle || 'Gift Door · Photo Surprise'),
      },
      secretRooms: Array.isArray(patch.cinemaConfig.secretRooms)
        ? patch.cinemaConfig.secretRooms.map((r, idx) => ({
            id: String(r.id || `room-${idx + 1}`),
            location: String(r.location || 'hero'),
            badge: String(r.badge || `Secret Room ${idx + 1} of 5`),
            title: String(r.title || 'Secret Room'),
            animationStyle: String(r.animationStyle || 'rings'),
            interactionLabel: String(r.interactionLabel || 'Trigger Room Magic'),
            message: String(r.message || ''),
          }))
        : cur.secretRooms || [],
    };
  }

  if (patch.timeMachineConfig && typeof patch.timeMachineConfig === 'object') {
    const allowedPortals = ['gold-cyber', 'nebula-violet', 'solar-amber'];
    const cur = next.timeMachineConfig || {};
    const curDests = cur.destinations || {};
    const incDests = patch.timeMachineConfig.destinations || {};
    const sanitizedDests = {};
    for (const key of ['wishes', 'memories', 'inspiration', 'surprises', 'celebration']) {
      const ex = curDests[key] || {};
      const d = incDests[key] || ex;
      sanitizedDests[key] = {
        title: String(d.title || ex.title || key),
        subtitle: String(d.subtitle || ex.subtitle || ''),
      };
    }
    next.timeMachineConfig = {
      entranceHeadline: String(
        patch.timeMachineConfig.entranceHeadline ||
          cur.entranceHeadline ||
          'READY FOR A LITTLE ADVENTURE?'
      ),
      entranceButtonText: String(
        patch.timeMachineConfig.entranceButtonText ||
          cur.entranceButtonText ||
          'ENTER THE TIME MACHINE'
      ),
      portalTheme: allowedPortals.includes(patch.timeMachineConfig.portalTheme)
        ? patch.timeMachineConfig.portalTheme
        : cur.portalTheme || 'gold-cyber',
      enableWarpTransitions:
        typeof patch.timeMachineConfig.enableWarpTransitions === 'boolean'
          ? patch.timeMachineConfig.enableWarpTransitions
          : cur.enableWarpTransitions !== false,
      destinations: sanitizedDests,
    };
  }

  if (patch.museumConfig && typeof patch.museumConfig === 'object') {
    const cur = next.museumConfig || {};
    const curRooms = cur.rooms || {};
    const incRooms = patch.museumConfig.rooms || {};
    const sanitizedRooms = {};
    for (const rk of ['room1', 'room2', 'room3', 'room4', 'room5']) {
      const ex = curRooms[rk] || {};
      const r = incRooms[rk] || ex;
      sanitizedRooms[rk] = {
        title: String(r.title || ex.title || rk),
        guideText: String(r.guideText || ex.guideText || ''),
      };
    }

    next.museumConfig = {
      museumTitle: String(
        patch.museumConfig.museumTitle ||
          cur.museumTitle ||
          'THE ANGEL EXPERIENCE — A WORLD OF CELEBRATION'
      ),
      welcomeHeadline: String(
        patch.museumConfig.welcomeHeadline ||
          cur.welcomeHeadline ||
          'WELCOME, SUBHAM SMARANIKA ANGEL'
      ),
      unlockFinaleRequiresAllRooms:
        typeof patch.museumConfig.unlockFinaleRequiresAllRooms === 'boolean'
          ? patch.museumConfig.unlockFinaleRequiresAllRooms
          : cur.unlockFinaleRequiresAllRooms !== false,
      rooms: sanitizedRooms,
      mysteryBoxes: Array.isArray(patch.museumConfig.mysteryBoxes)
        ? patch.museumConfig.mysteryBoxes.map((m, i) => ({
            id: String(m.id || `mb-${i + 1}`),
            label: String(m.label || `Mystery Exhibit ${i + 1}`),
            surprise: String(m.surprise || ''),
          }))
        : cur.mysteryBoxes || [],
      hiddenExhibits: Array.isArray(patch.museumConfig.hiddenExhibits)
        ? patch.museumConfig.hiddenExhibits.map((h, i) => ({
            id: String(h.id || `ex-${i + 1}`),
            kind: String(h.kind || 'star'),
            location: String(h.location || 'entrance'),
            title: String(h.title || 'Hidden Exhibit'),
            photoUrl: h.photoUrl ? String(h.photoUrl) : undefined,
            message: String(h.message || ''),
          }))
        : cur.hiddenExhibits || [],
    };
  }

  if (patch.unlockConfig && typeof patch.unlockConfig === 'object') {
    next.unlockConfig = sanitizeUnlockConfig(patch.unlockConfig, next.unlockConfig || DEFAULT_UNLOCK_CONFIG);
  }

  return next;
}
