/**
 * useCache — in-memory data cache composable with TTL support.
 *
 * The cache is module-level (shared across all component instances) so that
 * API responses fetched in one view are available instantly when the user
 * navigates back to it, without issuing a redundant network request.
 *
 * Usage:
 *   const { cached, invalidate } = useCache()
 *
 *   // Fetch with automatic caching (returns cached value if still fresh)
 *   const data = await cached('project:123', () => getProject('123'))
 *
 *   // Manually invalidate a cached entry
 *   invalidate('project:123')
 *
 *   // Invalidate everything
 *   invalidate()
 */

const store = new Map()

export function useCache(options = {}) {
  const { ttl = 5 * 60 * 1000, maxSize = 100 } = options

  /**
   * Return the cached value for `key`, or `undefined` if it has expired
   * or was never set.
   */
  const get = (key) => {
    const entry = store.get(key)
    if (!entry) return undefined
    if (Date.now() - entry.timestamp > (entry.ttl ?? ttl)) {
      store.delete(key)
      return undefined
    }
    return entry.value
  }

  /**
   * Store `value` under `key`. An optional per-entry `entryTtl` overrides
   * the composable-level `ttl`.
   */
  const set = (key, value, entryTtl) => {
    // LRU-style eviction: remove the oldest entry when the cache is full
    if (store.size >= maxSize && !store.has(key)) {
      store.delete(store.keys().next().value)
    }
    store.set(key, { value, timestamp: Date.now(), ttl: entryTtl })
  }

  /**
   * Remove a single entry by `key`, or clear the entire cache when called
   * without arguments.
   */
  const invalidate = (key) => {
    if (key !== undefined) {
      store.delete(key)
    } else {
      store.clear()
    }
  }

  /**
   * Return the cached value for `key` if fresh; otherwise call `fetcher`,
   * cache its result, and return it.
   *
   * @param {string}   key      Cache key (should be unique per resource)
   * @param {Function} fetcher  Async function that returns the fresh value
   * @param {number}  [entryTtl] Optional per-entry TTL override (ms)
   */
  const cached = async (key, fetcher, entryTtl) => {
    const hit = get(key)
    if (hit !== undefined) return hit
    const value = await fetcher()
    set(key, value, entryTtl)
    return value
  }

  /** Current number of entries in the cache. */
  const size = () => store.size

  return { get, set, invalidate, cached, size }
}
