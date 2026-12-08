import type { Directive } from 'vue'
import { defaultPlatformConfig } from '@microsh/core'

interface RippleState {
  originalPosition: string
  listener: (event: PointerEvent) => void
}
const states = new WeakMap<HTMLElement, RippleState>()

/** 涟漪只影响绑定元素，卸载时移除事件与临时节点。 */
export const vRipple: Directive<HTMLElement> = {
  mounted(el) {
    const originalPosition = el.style.position
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    const listener = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height) * 2
      const wave = document.createElement('span')
      wave.className = 'art-ripple-wave'
      wave.style.width = wave.style.height = `${size}px`
      wave.style.left = `${event.clientX - rect.left - size / 2}px`
      wave.style.top = `${event.clientY - rect.top - size / 2}px`
      wave.style.animationDuration = `${defaultPlatformConfig.directives.rippleDuration}ms`
      el.appendChild(wave)
      window.setTimeout(() => wave.remove(), defaultPlatformConfig.directives.rippleDuration)
    }
    el.addEventListener('pointerdown', listener)
    states.set(el, { originalPosition, listener })
  },
  unmounted(el) {
    const state = states.get(el)
    if (!state) return
    el.removeEventListener('pointerdown', state.listener)
    el.style.position = state.originalPosition
    el.querySelectorAll('.art-ripple-wave').forEach((wave) => wave.remove())
    states.delete(el)
  }
}
