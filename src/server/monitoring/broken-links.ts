export interface BrokenLinkEntry {
  path: string;
  count: number;
  lastSeenAt: string;
}

export interface BrokenLinksReport {
  total404Count: number;
  uniquePathsCount: number;
  entries: BrokenLinkEntry[];
}

const MAX_DISTINCT_PATHS = 200;
const MAX_PATH_LENGTH = 200;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /@/;
const PHONE_RE = /^\+?\d[\d\s()-]{6,}$/;
const LONG_DIGITS_RE = /^\d{6,}$/;
const TOKEN_CHARS_RE = /^[A-Za-z0-9_.-]{16,}$/;
const LOWERCASE_SLUG_RE = /^[a-z]+(?:-[a-z]+)+$/;

interface BrokenLinkStore {
  entries: Map<string, BrokenLinkEntry>;
  total404Count: number;
}

const STORE_KEY = Symbol.for("kkgs.monitoring.brokenLinksStore");

function getStore(): BrokenLinkStore {
  const g = globalThis as Record<symbol, BrokenLinkStore | undefined>;
  if (!g[STORE_KEY]) {
    g[STORE_KEY] = {
      entries: new Map<string, BrokenLinkEntry>(),
      total404Count: 0,
    };
  }
  return g[STORE_KEY];
}

function shouldRedactSegment(segment: string): boolean {
  if (UUID_RE.test(segment)) return true;
  if (EMAIL_RE.test(segment)) return true;
  if (PHONE_RE.test(segment)) return true;
  if (LONG_DIGITS_RE.test(segment)) return true;

  // Redact long IDs/tokens (>= 16 chars) such as CUIDs, NanoIDs, hex hashes,
  // or mixed/non-slug tokens while preserving readable lowercase route slugs.
  if (segment.length >= 16 && !LOWERCASE_SLUG_RE.test(segment)) {
    if (TOKEN_CHARS_RE.test(segment) || segment.length >= 24) {
      return true;
    }
  }

  return false;
}

/**
 * Strips query strings, fragments, and origin, and redacts personal data or
 * long IDs/tokens (>= 16 chars) so zero PII or secrets are ever stored.
 */
export function sanitizeNotFoundPath(rawPath: string): string {
  if (typeof rawPath !== "string") return "/";

  let cleaned = rawPath.trim();
  if (!cleaned) return "/";

  // Strip scheme + host if a full URL was supplied.
  cleaned = cleaned.replace(/^https?:\/\/[^/?#]+/i, "");

  // Strip query string and fragment.
  const qIndex = cleaned.indexOf("?");
  if (qIndex !== -1) cleaned = cleaned.slice(0, qIndex);
  const hashIndex = cleaned.indexOf("#");
  if (hashIndex !== -1) cleaned = cleaned.slice(0, hashIndex);

  if (!cleaned) return "/";

  const rawSegments = cleaned.split("/").filter(Boolean);
  if (rawSegments.length === 0) return "/";

  const sanitizedSegments = rawSegments.map((seg) => {
    let decoded = seg;
    try {
      decoded = decodeURIComponent(seg);
    } catch {
      // Keep raw segment if malformed percent-encoding.
    }
    return shouldRedactSegment(decoded) ? "[id]" : seg;
  });

  const result = `/${sanitizedSegments.join("/")}`;
  return result.length > MAX_PATH_LENGTH
    ? result.slice(0, MAX_PATH_LENGTH)
    : result;
}

function evictLowestPriorityEntry(entries: Map<string, BrokenLinkEntry>): void {
  let victimKey: string | null = null;
  let victimEntry: BrokenLinkEntry | null = null;

  for (const [key, entry] of entries) {
    if (
      !victimEntry ||
      entry.count < victimEntry.count ||
      (entry.count === victimEntry.count &&
        entry.lastSeenAt < victimEntry.lastSeenAt)
    ) {
      victimKey = key;
      victimEntry = entry;
    }
  }

  if (victimKey !== null) {
    entries.delete(victimKey);
  }
}

/**
 * Records a 404 hit for the sanitized path in a bounded in-memory counter map.
 */
export function recordBrokenLink(rawPath: string): BrokenLinkEntry {
  const store = getStore();
  const path = sanitizeNotFoundPath(rawPath);
  const now = new Date().toISOString();

  store.total404Count += 1;

  const existing = store.entries.get(path);
  if (existing) {
    existing.count += 1;
    existing.lastSeenAt = now;
    return { ...existing };
  }

  if (store.entries.size >= MAX_DISTINCT_PATHS) {
    evictLowestPriorityEntry(store.entries);
  }

  const created: BrokenLinkEntry = {
    path,
    count: 1,
    lastSeenAt: now,
  };
  store.entries.set(path, created);
  return { ...created };
}

/**
 * Returns aggregated 404 counts sorted by count descending.
 */
export function getBrokenLinksReport(): BrokenLinksReport {
  const store = getStore();
  const entries = Array.from(store.entries.values())
    .map((entry) => ({ ...entry }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return b.lastSeenAt.localeCompare(a.lastSeenAt);
    });

  return {
    total404Count: store.total404Count,
    uniquePathsCount: store.entries.size,
    entries,
  };
}
