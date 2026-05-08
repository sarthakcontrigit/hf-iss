const CACHE_PREFIX = 'pocketwise_';

/**
 * Read a cached value from localStorage.
 * Returns null if expired or not found.
 * @param {string} key
 * @param {number} ttlMs - Time-to-live in milliseconds
 */
export function readCache(key, ttlMs = 15 * 60 * 1000) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const { data, savedAt } = JSON.parse(raw);
    if (Date.now() - savedAt > ttlMs) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

/**
 * Write a value to localStorage cache.
 * @param {string} key
 * @param {*} data
 */
export function writeCache(key, data) {
  try {
    localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ data, savedAt: Date.now() }),
    );
  } catch {
    // localStorage might be full – silently ignore
  }
}

/**
 * Remove a cached entry.
 */
export function clearCache(key) {
  localStorage.removeItem(CACHE_PREFIX + key);
}

/**
 * Read raw value from localStorage (no TTL).
 */
export function readLocal(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Write raw value to localStorage (no TTL).
 */
export function writeLocal(key, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(data));
  } catch {}
}
