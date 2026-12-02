const store = new Map();
const inflight = new Map();
const STALE_MS = 24 * 60 * 60 * 1000;

export function cacheKey(source, region) {
  return `${source}:${region}`;
}

export async function getCached(source, region, loader, ttlMs, { force = false } = {}) {
  const key = cacheKey(source, region);
  const now = Date.now();
  const entry = store.get(key);

  if (!force && entry && entry.expires > now) {
    return { ...entry.data, cached: true, stale: false };
  }
  if (inflight.has(key)) return inflight.get(key);

  const promise = (async () => {
    try {
      const data = await loader();
      const wrapped = { ...data, cached: false, stale: false, updatedAt: new Date().toISOString() };
      store.set(key, { data: wrapped, expires: now + ttlMs, savedAt: now });
      return wrapped;
    } catch (err) {
      if (entry && now - entry.savedAt < STALE_MS) {
        return { ...entry.data, cached: true, stale: true, error: err.message };
      }
      throw err;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}

export function clearCache() {
  store.clear();
  inflight.clear();
}
