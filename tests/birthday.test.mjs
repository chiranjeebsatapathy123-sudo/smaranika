import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  enrichPhotosForSection,
  getPhotoPresentation,
  validatePhotoQuoteRegistry,
} from '../src/utils/photoQuoteRegistry.js';
import { partitionPhotos } from '../src/utils/photoPartitions.js';
import {
  evaluateTimeLock,
  resolveUnlockTargetUtcMs,
} from '../server/timeLock.js';
import {
  DEFAULT_WISH_STRINGS,
  validateWishCollection,
} from '../src/data/birthdayWishes.js';
import { PERSONAL_BIRTHDAY_LETTER } from '../src/data/birthdayLetter.js';
import { SECRET_GARDEN_COPY, SECRET_GARDEN_OBJECTS } from '../src/data/secretGardenData.js';
import {
  KEEPSAKE_CURATED_IDS,
  KEEPSAKE_FINAL_MESSAGE_PARAGRAPHS,
  KEEPSAKE_NOTES,
} from '../src/data/keepsakeData.js';
import { DEFAULT_QUOTES } from '../server/defaultState.js';
import { sanitizeDraftPatch } from '../server/store.js';

const siteState = JSON.parse(fs.readFileSync('./server/data/site-state.json', 'utf8'));

test('Photo Quote Registry validates all 21 photos x 11 sections with zero duplicates', () => {
  const report = validatePhotoQuoteRegistry(siteState.published.photos);
  assert.equal(report.valid, true, report.summary);
  assert.equal(report.photoCount, 21);
  assert.equal(report.checkedPairs, 231);
  assert.equal(report.uniqueQuotesCount, 231);
  assert.equal(report.uniqueCaptionsCount, 21);
  assert.deepEqual(report.duplicateQuotes, []);
  assert.deepEqual(report.duplicateCaptions, []);
  assert.deepEqual(report.duplicateIds, []);
  assert.deepEqual(report.invalidUrls, []);
});

test('Owner Studio photo quote override preserves other sections', () => {
  const sample = { ...siteState.published.photos[1], sectionQuotes: { gallery: { title: 'Custom Title', quote: 'Owner custom gallery quote.' } } };
  const gal = getPhotoPresentation(sample, 'gallery');
  const fin = getPhotoPresentation(sample, 'finale');
  assert.equal(gal.title, 'Custom Title');
  assert.equal(gal.quote, 'Owner custom gallery quote.');
  assert.notEqual(fin.quote, 'Owner custom gallery quote.');
});

test('partitionPhotos exposes all 20 portraits in gallery, finale, Keepsake & Secret Garden without quote repetition', () => {
  const sets = partitionPhotos(siteState.published.photos, enrichPhotosForSection);
  assert.equal(sets.entrance?.id, 'eye');
  assert.equal(sets.photoGallery.length, 20);
  assert.equal(sets.finaleSlideshow.length, 20);
  assert.equal(sets.secretGardenPhotos.length, 20);
  assert.equal(sets.keepsakePhotos.length, 20);
  const allQuotes = [];
  for (const val of Object.values(sets)) {
    if (Array.isArray(val)) {
      for (const p of val) allQuotes.push(p.caption);
    }
  }
  assert.equal(allQuotes.length, 115);
  assert.equal(new Set(allQuotes).size, 115);
});

test('Phase 11 Digital Birthday Keepsake copy contains exact closing message and non-romantic notes', () => {
  assert.equal(KEEPSAKE_CURATED_IDS.length, 6);
  assert.equal(KEEPSAKE_NOTES.length, 3);
  assert.equal(KEEPSAKE_FINAL_MESSAGE_PARAGRAPHS.length, 3);
  assert.equal(
    KEEPSAKE_FINAL_MESSAGE_PARAGRAPHS[2],
    'Keep smiling, Subham Smaranika Angel. Happy Birthday!'
  );
  const forbidden = /\b(girlfriend|boyfriend|lover|romance|romantic|valentine|kiss|soulmate|marry|proposal|dating)\b/i;
  for (const item of [...KEEPSAKE_NOTES.map((n) => n.text), ...KEEPSAKE_FINAL_MESSAGE_PARAGRAPHS]) {
    assert.equal(forbidden.test(item), false);
  }
});

test('Secret Garden contains 5 unique non-romantic objects & completion copy', () => {
  assert.equal(SECRET_GARDEN_COPY.title, 'THE SECRET GARDEN');
  assert.equal(SECRET_GARDEN_OBJECTS.length, 5);
  const forbidden = /\b(girlfriend|boyfriend|lover|romance|romantic|valentine|kiss|soulmate|marry|proposal|dating)\b/i;
  const msgs = SECRET_GARDEN_OBJECTS.map((o) => o.message).filter(Boolean);
  assert.equal(msgs.length, 4);
  assert.equal(new Set(msgs).size, 4);
  for (const m of [...msgs, SECRET_GARDEN_COPY.entrancePrompt, SECRET_GARDEN_COPY.completionMessage]) {
    assert.equal(forbidden.test(m), false);
  }
});

test('Wish collection validates 52 unique friendly wishes without restricted words', () => {
  const report = validateWishCollection(DEFAULT_WISH_STRINGS);
  assert.equal(report.valid, true, report.summary);
  assert.equal(report.totalCount, 52);
  assert.equal(report.uniqueCount, 52);
  assert.deepEqual(report.forbiddenMatches, []);
  assert.deepEqual(report.repeatedOpeners, []);
});

test('Quote Garden contains 52 unique non-romantic quotes', () => {
  const seen = new Set();
  const forbidden = /\b(girlfriend|boyfriend|lover|romance|romantic|valentine|kiss|soulmate|marry|proposal|dating)\b/i;
  for (const q of DEFAULT_QUOTES) {
    assert.ok(q.text && q.text.trim().length > 0);
    assert.equal(forbidden.test(q.text), false);
    const norm = q.text.trim().toLowerCase();
    assert.equal(seen.has(norm), false, `Duplicate quote: ${q.text}`);
    seen.add(norm);
  }
  assert.equal(seen.size, 52);
});

test('Personal Birthday Letter data has valid greeting, 6 paragraphs, and closing gift', () => {
  assert.equal(PERSONAL_BIRTHDAY_LETTER.greeting, 'Dear Subham Smaranika Angel,');
  assert.equal(PERSONAL_BIRTHDAY_LETTER.paragraphs.length, 6);
  assert.ok(PERSONAL_BIRTHDAY_LETTER.closingSurprise.message.length > 20);
});

test('sanitizeDraftPatch preserves photo sectionQuotes without dropping customizations', () => {
  const draft = siteState.draft;
  const patched = sanitizeDraftPatch(draft, {
    photos: [
      {
        ...draft.photos[1],
        sectionQuotes: { gallery: { title: 'Edited Title', quote: 'Edited Quote' } },
      },
    ],
  });
  assert.equal(patched.photos[0].sectionQuotes?.gallery?.title, 'Edited Title');
  assert.equal(patched.photos[0].sectionQuotes?.gallery?.quote, 'Edited Quote');
});

test('Phase 10 Asset Gate: every published photo & audio file exists on disk', () => {
  for (const p of siteState.published.photos) {
    assert.ok(p.url && p.url.startsWith('/images/'), `Unexpected URL: ${p.url}`);
    const disk = `./public${p.url}`;
    assert.equal(fs.existsSync(disk), true, `Missing asset on disk: ${disk}`);
  }
  if (siteState.published.musicTrackUrl) {
    const audioDisk = `./public${siteState.published.musicTrackUrl}`;
    assert.equal(fs.existsSync(audioDisk), true, `Missing audio track: ${audioDisk}`);
  }
});

test('Phase 10 Content Consistency Gate: exact name spelling, no placeholders or romantic words', () => {
  const forbidden = /\b(girlfriend|boyfriend|lover|romance|romantic|valentine|kiss|soulmate|marry|proposal|dating|open my heart|TODO|FIXME|lorem ipsum)\b/i;
  const strings = [];
  function collect(node) {
    if (typeof node === 'string') strings.push(node);
    else if (Array.isArray(node)) node.forEach(collect);
    else if (node && typeof node === 'object') Object.values(node).forEach(collect);
  }
  collect(siteState.published);

  for (const s of strings) {
    assert.equal(forbidden.test(s), false, `Forbidden text found: ${s}`);
    if (/\b(Subham|Smaranika)\b/i.test(s)) {
      assert.ok(/Subham Smaranika Angel/i.test(s), `Partial name variant found: ${s}`);
    }
  }
});

test('Phase 10 Route & DOM Gate: zero duplicate static section IDs in components', () => {
  const dir = './src/components';
  const idOwners = new Map();
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = `${d}/${entry.name}`;
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|jsx)$/.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        const matches = text.match(/\bid=["'][a-zA-Z0-9_-]+["']/g) || [];
        for (const m of matches) {
          const id = m.slice(4, -1);
          if (!idOwners.has(id)) idOwners.set(id, []);
          idOwners.get(id).push(full);
        }
      }
    }
  }
  walk(dir);
  for (const [id, owners] of idOwners.entries()) {
    assert.equal(owners.length, 1, `Duplicate DOM ID #${id} in: ${owners.join(', ')}`);
  }
});

test('Time-Lock Engine enforces exact 2027-01-01 00:00:00 Asia/Kolkata midnight UTC conversion', () => {
  const cfg = siteState.unlockConfig;
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.unlockDate, '2027-01-01');
  assert.equal(cfg.unlockTime, '00:00:00');
  assert.equal(cfg.timeZone, 'Asia/Kolkata');

  const targetUtcMs = resolveUnlockTargetUtcMs(cfg);
  assert.equal(new Date(targetUtcMs).toISOString(), '2026-12-31T18:30:00.000Z');

  // 1 second before midnight IST -> strictly locked
  const before = evaluateTimeLock({ unlockConfig: cfg }, targetUtcMs - 1000);
  assert.equal(before.locked, true);
  assert.equal(before.remainingMs, 1000);
  assert.equal(before.targetIso, '2027-01-01T00:00:00+05:30');

  // Exact midnight IST -> unlocked
  const exact = evaluateTimeLock({ unlockConfig: cfg }, targetUtcMs);
  assert.equal(exact.locked, false);
  assert.equal(exact.remainingMs, 0);

  // Invalid server time -> fail closed (keeps locked)
  const unverifiable = evaluateTimeLock({ unlockConfig: cfg }, NaN);
  assert.equal(unverifiable.locked, true);
  assert.equal(unverifiable.verified, false);

  // Global timezone equivalence check (e.g. America/New_York visitor still sees exact UTC moment)
  assert.equal(resolveUnlockTargetUtcMs({ unlockDate: '2026-12-31', unlockTime: '13:30:00', timeZone: 'America/New_York' }), targetUtcMs);
});

test('Shared Link Preview HTML metadata hides birthday text & recipient name discreetly', () => {
  const html = fs.readFileSync('./index.html', 'utf8');
  assert.ok(html.includes('<title>A Little Surprise Is Waiting</title>'));
  assert.ok(html.includes('content="A Little Surprise Is Waiting"'));
  assert.ok(html.includes('content="Something special is waiting for you. Open the link to discover it."'));
  assert.ok(html.includes('property="og:url"'));
  assert.ok(html.includes('property="og:image" content="/link-preview.png"'));
  assert.ok(html.includes('name="twitter:image" content="/link-preview.png"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  assert.equal(/birthday|subham|smaranika|angel/i.test(html), false, 'HTML metadata leaked birthday or recipient name');
  assert.equal(fs.existsSync('./public/link-preview.png'), true);
});
