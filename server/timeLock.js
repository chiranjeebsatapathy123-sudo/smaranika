/**
 * Server-Authoritative Birthday Time-Lock Engine
 * ----------------------------------------------
 * Default target: 2027-01-01 00:00:00 Asia/Kolkata (IST, UTC+05:30)
 * Converts wall-clock date/time in any valid IANA timezone to exact UTC epoch ms
 * without external dependencies, and fails closed if server/config time is invalid.
 */

export const DEFAULT_UNLOCK_CONFIG = {
  enabled: true,
  unlockDate: '2027-01-01',
  unlockTime: '00:00:00',
  timeZone: 'Asia/Kolkata',
};

export function isValidTimeZone(tz) {
  if (!tz || typeof tz !== 'string') return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz.trim() }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function normalizeUnlockTime(rawTime) {
  const str = String(rawTime || '').trim();
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(str);
  if (!match) return DEFAULT_UNLOCK_CONFIG.unlockTime;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const ss = Number(match[3] || '0');
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) {
    return DEFAULT_UNLOCK_CONFIG.unlockTime;
  }
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export function sanitizeUnlockConfig(raw, fallback = DEFAULT_UNLOCK_CONFIG) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const fb = fallback && typeof fallback === 'object' ? fallback : DEFAULT_UNLOCK_CONFIG;

  const enabled = typeof src.enabled === 'boolean' ? src.enabled : fb.enabled !== false;
  const dateCandidate = String(src.unlockDate || fb.unlockDate || DEFAULT_UNLOCK_CONFIG.unlockDate).trim();
  const unlockDate = /^\d{4}-\d{2}-\d{2}$/.test(dateCandidate)
    ? dateCandidate
    : DEFAULT_UNLOCK_CONFIG.unlockDate;

  const unlockTime = src.unlockTime
    ? normalizeUnlockTime(src.unlockTime)
    : normalizeUnlockTime(fb.unlockTime);

  const tzCandidate = String(src.timeZone || fb.timeZone || DEFAULT_UNLOCK_CONFIG.timeZone).trim();
  const timeZone = isValidTimeZone(tzCandidate)
    ? tzCandidate
    : DEFAULT_UNLOCK_CONFIG.timeZone;

  return {
    enabled,
    unlockDate,
    unlockTime,
    timeZone,
  };
}

function getZonedWallClockParts(utcMs, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = {};
  for (const part of formatter.formatToParts(new Date(utcMs))) {
    if (part.type !== 'literal') {
      parts[part.type] = Number(part.value);
    }
  }
  // Normalize midnight '24' hour returned by some ICU builds to 0
  if (parts.hour === 24) parts.hour = 0;
  return parts;
}

/**
 * Resolves `{ unlockDate, unlockTime, timeZone }` cleanly to exact UTC milliseconds.
 * Returns `null` if invalid so callers always fail closed (keep locked).
 */
export function resolveUnlockTargetUtcMs(unlockConfig) {
  try {
    if (!unlockConfig || typeof unlockConfig !== 'object') return null;
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(unlockConfig.unlockDate || '').trim());
    const timeMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(unlockConfig.unlockTime || '00:00:00').trim());
    const timeZone = String(unlockConfig.timeZone || '').trim();
    if (!dateMatch || !timeMatch || !isValidTimeZone(timeZone)) return null;

    const y = Number(dateMatch[1]);
    const m = Number(dateMatch[2]);
    const d = Number(dateMatch[3]);
    const hh = Number(timeMatch[1]);
    const mm = Number(timeMatch[2]);
    const ss = Number(timeMatch[3] || '0');
    if (m < 1 || m > 12 || d < 1 || d > 31 || hh > 23 || mm > 59 || ss > 59) return null;

    const probe = new Date(Date.UTC(y, m - 1, d, hh, mm, ss));
    if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) {
      return null;
    }
    const desiredWallUtc = probe.getTime();
    if (!Number.isFinite(desiredWallUtc)) return null;

    // Two-pass Newton/offset convergence handles DST and half-hour offsets like +05:30 cleanly
    let estimate = desiredWallUtc;
    for (let pass = 0; pass < 3; pass += 1) {
      const zoned = getZonedWallClockParts(estimate, timeZone);
      const zonedAsUtc = Date.UTC(
        zoned.year,
        zoned.month - 1,
        zoned.day,
        zoned.hour,
        zoned.minute,
        zoned.second
      );
      const diff = desiredWallUtc - zonedAsUtc;
      if (diff === 0) break;
      estimate += diff;
    }

    return Number.isFinite(estimate) ? estimate : null;
  } catch {
    return null;
  }
}

export function formatOffsetIsoForZone(utcMs, unlockConfig) {
  if (!Number.isFinite(utcMs)) return null;
  try {
    const parts = getZonedWallClockParts(utcMs, unlockConfig.timeZone);
    const localAsUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second
    );
    const offsetMinutes = Math.round((localAsUtc - utcMs) / 60000);
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const abs = Math.abs(offsetMinutes);
    const oh = String(Math.floor(abs / 60)).padStart(2, '0');
    const om = String(abs % 60).padStart(2, '0');
    return `${unlockConfig.unlockDate}T${normalizeUnlockTime(unlockConfig.unlockTime)}${sign}${oh}:${om}`;
  } catch {
    return null;
  }
}

/**
 * Evaluates whether the public birthday experience is currently locked.
 * Fails closed (`locked: true`) whenever server time or target time cannot be verified.
 */
export function evaluateTimeLock(store, nowMs = Date.now()) {
  const unlockConfig = sanitizeUnlockConfig(
    store?.unlockConfig,
    DEFAULT_UNLOCK_CONFIG
  );

  if (!Number.isFinite(nowMs) || nowMs <= 0) {
    return {
      locked: true,
      enabled: true,
      verified: false,
      error: 'Unable to verify authoritative server time.',
      serverNowMs: null,
      serverNowIso: null,
      targetMs: null,
      targetIso: null,
      remainingMs: null,
      unlockConfig,
    };
  }

  const targetMs = resolveUnlockTargetUtcMs(unlockConfig);
  if (targetMs === null) {
    return {
      locked: true,
      enabled: unlockConfig.enabled,
      verified: false,
      error: 'Invalid or unverifiable target unlock timestamp.',
      serverNowMs: nowMs,
      serverNowIso: new Date(nowMs).toISOString(),
      targetMs: null,
      targetIso: null,
      remainingMs: null,
      unlockConfig,
    };
  }

  const targetIso = formatOffsetIsoForZone(targetMs, unlockConfig);
  if (!unlockConfig.enabled) {
    return {
      locked: false,
      enabled: false,
      verified: true,
      error: null,
      serverNowMs: nowMs,
      serverNowIso: new Date(nowMs).toISOString(),
      targetMs,
      targetIso,
      remainingMs: 0,
      unlockConfig,
    };
  }

  const remainingMs = Math.max(0, targetMs - nowMs);
  const locked = nowMs < targetMs;

  return {
    locked,
    enabled: true,
    verified: true,
    error: null,
    serverNowMs: nowMs,
    serverNowIso: new Date(nowMs).toISOString(),
    targetMs,
    targetIso,
    remainingMs,
    unlockConfig,
  };
}
