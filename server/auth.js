import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const AUTH_FILE = path.join(DATA_DIR, 'owner-auth.json');
const SECRET_KEY_FILE = path.join(DATA_DIR, 'session-secret.key');
const ACCESS_HINT_FILE = path.resolve(process.cwd(), 'server', 'OWNER_ACCESS.txt');
export const SESSION_COOKIE_NAME = 'ocow_owner_session';

const loginAttempts = new Map();

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getSessionSecret() {
  ensureDataDir();
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24) {
    return process.env.SESSION_SECRET;
  }
  if (fs.existsSync(SECRET_KEY_FILE)) {
    return fs.readFileSync(SECRET_KEY_FILE, 'utf8').trim();
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_KEY_FILE, generated, { encoding: 'utf8', mode: 0o600 });
  return generated;
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export function ensureOwnerCredentials() {
  ensureDataDir();
  if (fs.existsSync(AUTH_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
      if (parsed?.salt && parsed?.hash) return parsed;
    } catch {
      // Regenerate below if corrupted
    }
  }

  const initialPassword =
    process.env.OWNER_PASSWORD || `Birth-${crypto.randomBytes(6).toString('base64url')}`;
  const creds = hashPassword(initialPassword);
  fs.writeFileSync(AUTH_FILE, JSON.stringify(creds, null, 2), { encoding: 'utf8', mode: 0o600 });

  if (!process.env.OWNER_PASSWORD) {
    fs.writeFileSync(
      ACCESS_HINT_FILE,
      `Owner Studio Password (keep private — never commit this file):\n${initialPassword}\n\nYou can change this anytime by running:\nnpm run set-password -- <your-new-password>\n`,
      { encoding: 'utf8', mode: 0o600 }
    );
    console.log(`[Owner Auth] Initialized owner password. Stored privately in server/OWNER_ACCESS.txt`);
  }

  return creds;
}

export function setOwnerPassword(newPassword) {
  if (!newPassword || newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  ensureDataDir();
  const creds = hashPassword(newPassword);
  fs.writeFileSync(AUTH_FILE, JSON.stringify(creds, null, 2), { encoding: 'utf8', mode: 0o600 });
  return creds;
}

export function signSessionToken() {
  const secret = getSessionSecret();
  const payload = {
    role: 'owner',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return false;

  const secret = getSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const a = Buffer.from(sigB64);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.role !== 'owner' || typeof payload.exp !== 'number') return false;
    return payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function parseCookies(req) {
  const header = req.headers.cookie || '';
  const map = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      map[k] = v;
    }
  }
  return map;
}

export function isOwnerRequest(req) {
  const cookies = parseCookies(req);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
}

export function checkLoginRateLimit(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  loginAttempts.set(ip, entry);
  return entry.count <= 10;
}

export function clearLoginRateLimit(ip) {
  loginAttempts.delete(ip);
}

export function requireOwnerAuth(req, res, next) {
  if (!isOwnerRequest(req)) {
    res.status(401).json({ error: 'Unauthorized: Owner authentication required.' });
    return;
  }
  next();
}
