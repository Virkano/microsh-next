export interface LoadingHandle {
  close(): void
}

/** 由应用注入 Element Plus 或其他 Loading 实现，公共包只管理实例生命周期。 */
export function createLoadingService(open: () => LoadingHandle) {
  let instance: LoadingHandle | undefined
  return {
    show(): () => void {
      instance ??= open()
      return () => this.hide()
    },
    hide(): void {
      instance?.close()
      instance = undefined
    },
    get active(): boolean {
      return Boolean(instance)
    }
  }
}
