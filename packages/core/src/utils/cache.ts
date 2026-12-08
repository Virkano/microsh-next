export interface CacheOptions {
  ttl?: number
  maxSize?: number
}

/** 表格请求缓存；调用方应把 userId、租户、筛选与页码都放入键中。 */
export function createTableCache<T>({ ttl = 5 * 60_000, maxSize = 50 }: CacheOptions = {}) {
  const entries = new Map<string, { value: T; expiresAt: number }>()
  const keyOf = (key: unknown) => (typeof key === 'string' ? key : JSON.stringify(key))
  return {
    get(key: unknown): T | undefined {
      const name = keyOf(key)
      const entry = entries.get(name)
      if (!entry) return undefined
      if (entry.expiresAt <= Date.now()) {
        entries.delete(name)
        return undefined
      }
      entries.delete(name)
      entries.set(name, entry)
      return entry.value
    },
    set(key: unknown, value: T): void {
      const name = keyOf(key)
      entries.delete(name)
      entries.set(name, { value, expiresAt: Date.now() + ttl })
      while (entries.size > Math.max(1, maxSize)) entries.delete(entries.keys().next().value!)
    },
    delete(key: unknown): boolean {
      return entries.delete(keyOf(key))
    },
    clear(): void {
      entries.clear()
    },
    get size(): number {
      return entries.size
    }
  }
}
