/** 升级时按指定旧版本逐一迁移，不扫描其他应用的 localStorage 键。 */
export function createVersionedStorage(
  namespace: string,
  version: string,
  legacyVersions: readonly string[] = [],
  storage?: Storage
) {
  const target = storage ?? (typeof window === 'undefined' ? undefined : window.localStorage)
  const keyOf = (release: string, key: string) => `${namespace}@${release}:${key}`
  return {
    get<T>(key: string, fallback: T): T {
      if (!target) return fallback
      const currentKey = keyOf(version, key)
      try {
        let raw = target.getItem(currentKey)
        if (raw === null) {
          for (const previous of legacyVersions) {
            raw = target.getItem(keyOf(previous, key))
            if (raw !== null) {
              target.setItem(currentKey, raw)
              break
            }
          }
        }
        return raw === null ? fallback : (JSON.parse(raw) as T)
      } catch {
        return fallback
      }
    },
    set<T>(key: string, value: T): boolean {
      try {
        target?.setItem(keyOf(version, key), JSON.stringify(value))
        return Boolean(target)
      } catch {
        return false
      }
    },
    remove(key: string): void {
      try {
        target?.removeItem(keyOf(version, key))
      } catch {
        /* 存储可能不可用 */
      }
    }
  }
}
