import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type LimitResult = {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
};

// In-memory sliding-window fallback for local development when Upstash env vars are absent.
const memoryStore = new Map<string, number[]>();

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

const limiterCache = new Map<string, Ratelimit>();

function getUpstashLimiter(prefix: string, maxRequests: number, windowSeconds: number): Ratelimit | null {
  if (!redis) return null;
  const cacheKey = `${prefix}:${maxRequests}:${windowSeconds}`;
  let existing = limiterCache.get(cacheKey);
  if (!existing) {
    existing = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(maxRequests, `${windowSeconds} s`),
      prefix: `kkgs:${prefix}`,
      analytics: true,
    });
    limiterCache.set(cacheKey, existing);
  }
  return existing;
}

export async function checkRateLimit(
  bucket: string,
  identifier: string,
  maxRequests: number,
  windowSeconds: number
): Promise<LimitResult> {
  const upstash = getUpstashLimiter(bucket, maxRequests, windowSeconds);
  if (upstash) {
    const res = await upstash.limit(identifier);
    return {
      allowed: res.success,
      remaining: res.remaining,
      resetAtMs: res.reset,
    };
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const key = `${bucket}:${identifier}`;
  const timestamps = (memoryStore.get(key) ?? []).filter((ts) => now - ts < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    memoryStore.set(key, timestamps);
    return {
      allowed: false,
      remaining: 0,
      resetAtMs: oldest + windowMs,
    };
  }

  timestamps.push(now);
  memoryStore.set(key, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - timestamps.length),
    resetAtMs: now + windowMs,
  };
}
