import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  'originals',
  'tmp',
]);

// Known multi-panel collage duplicate of the first 4 images
const EXCLUDED_COLLAGE_FILES = new Set([
  'WhatsApp Image 2026-12-16 at 10.03.11 (2).jpeg',
]);

const AUTO_PHOTO_QUOTES = [
  'May every new step ahead bring bright smiles and calm joy.',
  'Shine softly in your own light and keep growing every day.',
  'Great energy turns ordinary moments into bright memories.',
  'Grace, confidence, and warmth make every frame unforgettable.',
  'Here is to sunny mornings, clear dreams, and joyful milestones.',
  'A cheerful spirit makes every chapter brighter than the last.',
  'Walk forward with pride, curiosity, and effortless elegance.',
  'May optimism and peace guide every adventure this year brings.',
  'Every joyful portrait holds a bright moment worth celebrating.',
  'Keep reaching higher—wonderful chapters are always unfolding.',
  'May golden moments and genuine smiles follow you everywhere.',
];

// Known source-to-WebP mapping so already-processed root JPEGs aren't duplicated
const KNOWN_SOURCE_MAP = {
  'WhatsApp Image 2026-12-16 at 10.03.10.jpeg': '/images/birthday-eye.webp',
  'WhatsApp Image 2026-12-16 at 10.03.11.jpeg': '/images/birthday-photo-1.webp',
  'WhatsApp Image 2026-12-16 at 10.03.10 (1).jpeg': '/images/birthday-photo-2.webp',
  'WhatsApp Image 2026-12-16 at 10.03.11 (1).jpeg': '/images/birthday-photo-3.webp',
  'WhatsApp Image 2026-12-16 at 10.08.32.jpeg': '/images/birthday-photo-4.webp',
  'WhatsApp Image 2026-12-16 at 10.08.21.jpeg': '/images/birthday-photo-5.webp',
  'WhatsApp Image 2026-12-16 at 11.53.16.jpeg': '/images/birthday-photo-6.webp',
  'WhatsApp Image 2026-12-16 at 11.53.17.jpeg': '/images/birthday-photo-7.webp',
  'WhatsApp Image 2026-12-16 at 11.53.18.jpeg': '/images/birthday-photo-8.webp',
  'WhatsApp Image 2026-12-16 at 11.53.19.jpeg': '/images/birthday-photo-9.webp',
};

function scanDirectoryRecursive(dir, collected = []) {
  if (!fs.existsSync(dir)) return collected;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        scanDirectoryRecursive(path.join(dir, entry.name), collected);
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTS.has(ext)) {
        collected.push(path.join(dir, entry.name));
      }
    }
  }
  return collected;
}

function fileSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function isReadableImageHeader(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    fs.closeSync(fd);
    if (bytesRead < 4) return false;
    // JPEG (FFD8FF), PNG (89504E47), WEBP (RIFF....WEBP), AVIF (ftyp)
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    const isAvif = buf.toString('ascii', 4, 8) === 'ftyp';
    return isJpg || isPng || isWebp || isAvif;
  } catch {
    return false;
  }
}

export async function discoverWorkspacePhotos(existingPhotos = []) {
  const workspace = process.cwd();
  const publicImagesDir = path.join(workspace, 'public', 'images');
  const originalsDir = path.join(workspace, 'originals');
  fs.mkdirSync(publicImagesDir, { recursive: true });
  fs.mkdirSync(originalsDir, { recursive: true });

  const searchDirs = [
    publicImagesDir,
    path.join(workspace, 'assets'),
    path.join(workspace, 'uploads'),
    path.join(workspace, 'gallery'),
    path.join(workspace, 'images'),
    path.join(workspace, 'public', 'uploads'),
    path.join(workspace, 'public', 'gallery'),
  ];

  const allFiles = [];
  for (const dir of searchDirs) {
    scanDirectoryRecursive(dir, allFiles);
  }

  // Also check top-level workspace root images
  for (const entry of fs.readdirSync(workspace, { withFileTypes: true })) {
    if (entry.isFile() && IMAGE_EXTS.has(path.extname(entry.name).toLowerCase())) {
      allFiles.push(path.join(workspace, entry.name));
    }
  }

  const seenHashes = new Set();
  const existingUrls = new Set(existingPhotos.map((p) => p.url));
  const discovered = [];
  const duplicatesSkipped = [];
  const errors = [];
  const newlyAdded = [];

  for (const fullPath of allFiles) {
    const baseName = path.basename(fullPath);

    if (EXCLUDED_COLLAGE_FILES.has(baseName)) {
      duplicatesSkipped.push({ file: baseName, reason: 'Multi-photo collage duplicate' });
      continue;
    }

    if (!isReadableImageHeader(fullPath)) {
      errors.push({ file: path.relative(workspace, fullPath), reason: 'Invalid or unreadable image file' });
      continue;
    }

    const hash = fileSha256(fullPath);
    if (seenHashes.has(hash)) {
      duplicatesSkipped.push({ file: path.relative(workspace, fullPath), reason: 'Exact duplicate content' });
      continue;
    }
    seenHashes.add(hash);

    // If this raw root photo already has its enhanced WebP in public/images/, map cleanly
    if (KNOWN_SOURCE_MAP[baseName]) {
      const mappedUrl = KNOWN_SOURCE_MAP[baseName];
      if (fs.existsSync(path.join(workspace, 'public', mappedUrl))) {
        duplicatesSkipped.push({ file: baseName, reason: `Enhanced copy active at ${mappedUrl}` });
        continue;
      }
    }

    let publicUrl = '';
    if (fullPath.startsWith(publicImagesDir)) {
      const rel = path.relative(publicImagesDir, fullPath).replace(/\\/g, '/');
      publicUrl = `/images/${rel}`;
    } else {
      // Preserve original and convert/copy into public/images/
      const slug = baseName
        .replace(path.extname(baseName), '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32);
      const shortHash = hash.slice(0, 6);
      const targetWebp = `discovered-${slug}-${shortHash}.webp`;
      const targetPath = path.join(publicImagesDir, targetWebp);
      const backupPath = path.join(originalsDir, baseName);

      if (!fs.existsSync(backupPath)) {
        fs.copyFileSync(fullPath, backupPath);
      }

      if (!fs.existsSync(targetPath)) {
        try {
          const pyScript = path.join(workspace, 'server', 'enhanceSinglePhoto.py');
          await execFileAsync('python', [pyScript, fullPath, targetPath]);
        } catch {
          const fallbackName = `discovered-${slug}-${shortHash}${path.extname(baseName).toLowerCase()}`;
          fs.copyFileSync(fullPath, path.join(publicImagesDir, fallbackName));
          publicUrl = `/images/${fallbackName}`;
        }
      }
      if (!publicUrl) {
        publicUrl = `/images/${targetWebp}`;
      }
    }

    discovered.push({
      url: publicUrl,
      source: path.relative(workspace, fullPath),
      hash: hash.slice(0, 12),
    });

    if (!existingUrls.has(publicUrl)) {
      const id = `photo-${hash.slice(0, 8)}`;
      const qIdx = (newlyAdded.length + existingUrls.size) % AUTO_PHOTO_QUOTES.length;
      newlyAdded.push({
        id,
        slotKey: id,
        url: publicUrl,
        caption: AUTO_PHOTO_QUOTES[qIdx],
        subtitle: `Radiant Moment`,
        objectPos: 'object-top',
        isEntrance: false,
        featured: false,
        inSlideshow: true,
      });
      existingUrls.add(publicUrl);
    }
  }

  return {
    scannedCount: allFiles.length,
    discovered,
    newlyAdded,
    duplicatesSkipped,
    errors,
  };
}
