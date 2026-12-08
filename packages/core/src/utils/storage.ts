/** 通用命名空间存储；令牌和角色权限仍由主应用管理，组件包不接触认证状态。 */
export function createNamespacedStorage(namespace: string, storage?: Storage) {
  const target = storage ?? (typeof window === 'undefined' ? undefined : window.localStorage)
  const keyOf = (key: string) => `${namespace}:${key}`
  return {
    get<T>(key: string, fallback: T): T {
      try {
        const raw = target?.getItem(keyOf(key))
        return raw === undefined || raw === null ? fallback : (JSON.parse(raw) as T)
      } catch {
        return fallback
      }
    },
    set<T>(key: string, value: T): boolean {
      try {
        target?.setItem(keyOf(key), JSON.stringify(value))
        return Boolean(target)
      } catch {
        return false
      }
    },
    remove(key: string): void {
      try {
        target?.removeItem(keyOf(key))
      } catch {
        /* 隐私模式可能禁用存储 */
      }
    }
  }
}
