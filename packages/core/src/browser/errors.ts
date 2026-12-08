export type BrowserErrorEvent =
  | { type: 'script'; error: ErrorEvent }
  | { type: 'promise'; error: PromiseRejectionEvent }
  | { type: 'resource'; error: Event }

/** 全局错误监听由应用显式安装，卸载子应用时必须调用清理函数。 */
export function installBrowserErrorHandlers(
  onError: (event: BrowserErrorEvent) => void
): () => void {
  if (typeof window === 'undefined') return () => {}
  const onScript = (event: ErrorEvent) => onError({ type: 'script', error: event })
  const onPromise = (event: PromiseRejectionEvent) => onError({ type: 'promise', error: event })
  const onResource = (event: Event) => {
    const target = event.target
    if (
      target instanceof HTMLImageElement ||
      target instanceof HTMLScriptElement ||
      target instanceof HTMLLinkElement
    ) {
      onError({ type: 'resource', error: event })
    }
  }
  window.addEventListener('error', onScript)
  window.addEventListener('unhandledrejection', onPromise)
  window.addEventListener('error', onResource, true)
  return () => {
    window.removeEventListener('error', onScript)
    window.removeEventListener('unhandledrejection', onPromise)
    window.removeEventListener('error', onResource, true)
  }
}
