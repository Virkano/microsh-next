/** 按应用实例创建事件总线，避免主子应用共享不可控的全局单例。 */
export function createEventBus<Events extends object>() {
  type Key = keyof Events
  type Handler<K extends Key> = (payload: Events[K]) => void
  const listeners = new Map<Key, Set<(payload: never) => void>>()
  return {
    on<K extends Key>(type: K, handler: Handler<K>): () => void {
      const group = listeners.get(type) ?? new Set()
      group.add(handler as (payload: never) => void)
      listeners.set(type, group)
      return () => {
        group.delete(handler as (payload: never) => void)
        if (!group.size) listeners.delete(type)
      }
    },
    once<K extends Key>(type: K, handler: Handler<K>): () => void {
      let off = () => {}
      off = this.on(type, (payload) => {
        off()
        handler(payload)
      })
      return off
    },
    emit<K extends Key>(type: K, payload: Events[K]): void {
      for (const handler of [...(listeners.get(type) ?? [])]) handler(payload as never)
    },
    clear(): void {
      listeners.clear()
    }
  }
}
