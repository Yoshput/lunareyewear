interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_KEYS = 5000;
const STORE_KEY = "__lunarRateLimitBuckets";

function getStore(): Map<string, Bucket> {
  const g = globalThis as unknown as Record<string, Map<string, Bucket> | undefined>;
  if (!g[STORE_KEY]) {
    g[STORE_KEY] = new Map<string, Bucket>();
  }
  return g[STORE_KEY]!;
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number,
): { ok: boolean; retryAfterSeconds: number } {
  const store = getStore();
  const now = Date.now();

  if (store.size > MAX_KEYS) {
    for (const [k, v] of store) {
      if (v.resetAt <= now) store.delete(k);
    }
    if (store.size > MAX_KEYS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey) store.delete(oldestKey);
    }
  }

  const current = store.get(bucketKey);
  if (!current || current.resetAt <= now) {
    store.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  if (current.count >= limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { ok: true, retryAfterSeconds: 0 };
}
