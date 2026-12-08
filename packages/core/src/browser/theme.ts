/** 主题过渡只调用应用提供的切换函数，不依赖上游 Pinia Store。 */
export function runThemeTransition(
  event: Pick<MouseEvent, 'clientX' | 'clientY'>,
  applyTheme: () => void
): void {
  const root = document.documentElement
  const x = event.clientX
  const y = event.clientY
  root.style.setProperty('--theme-transition-x', `${x}px`)
  root.style.setProperty('--theme-transition-y', `${y}px`)
  root.style.setProperty(
    '--theme-transition-radius',
    `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`
  )
  const start = (document as Document & { startViewTransition?: (callback: () => void) => unknown })
    .startViewTransition
  if (start) start.call(document, applyTheme)
  else applyTheme()
}
