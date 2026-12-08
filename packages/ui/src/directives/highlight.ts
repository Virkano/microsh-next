import type { Directive } from 'vue'
import { defaultPlatformConfig } from '@microsh/core'

type Language = 'typescript' | 'javascript' | 'json' | 'css' | 'xml' | 'bash'
const supported: readonly string[] = ['typescript', 'javascript', 'json', 'css', 'xml', 'bash']
const originals = new WeakMap<HTMLElement, string>()
const buttons = new WeakMap<HTMLElement, HTMLButtonElement>()

async function highlight(el: HTMLElement, rawLanguage: string) {
  const code = originals.get(el) ?? el.textContent ?? ''
  originals.set(el, code)
  const language: Language = supported.includes(rawLanguage)
    ? (rawLanguage as Language)
    : 'typescript'
  const [
    { default: highlighter },
    { default: typescript },
    { default: javascript },
    { default: json },
    { default: css },
    { default: xml },
    { default: bash }
  ] = await Promise.all([
    import('highlight.js/lib/core'),
    import('highlight.js/lib/languages/typescript'),
    import('highlight.js/lib/languages/javascript'),
    import('highlight.js/lib/languages/json'),
    import('highlight.js/lib/languages/css'),
    import('highlight.js/lib/languages/xml'),
    import('highlight.js/lib/languages/bash')
  ])
  highlighter.registerLanguage('typescript', typescript)
  highlighter.registerLanguage('javascript', javascript)
  highlighter.registerLanguage('json', json)
  highlighter.registerLanguage('css', css)
  highlighter.registerLanguage('xml', xml)
  highlighter.registerLanguage('bash', bash)
  if (!el.isConnected) return
  el.innerHTML = highlighter.highlight(code, { language }).value
  el.classList.add('art-highlight-code')
}

/** 代码高亮按需加载，复制按钮只使用纯文本，避免执行代码块内容。 */
export const vHighlight: Directive<HTMLElement, string> = {
  mounted(el, binding) {
    originals.set(el, el.textContent ?? '')
    const parent = el.parentElement
    if (parent instanceof HTMLPreElement) {
      parent.classList.add('art-highlight-block')
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'art-highlight-copy'
      button.textContent = defaultPlatformConfig.directives.copyLabel
      button.addEventListener('click', async () => {
        await navigator.clipboard.writeText(originals.get(el) ?? '')
        button.textContent = defaultPlatformConfig.directives.copiedLabel
        window.setTimeout(() => {
          button.textContent = defaultPlatformConfig.directives.copyLabel
        }, 1500)
      })
      parent.appendChild(button)
      buttons.set(el, button)
    }
    void highlight(el, binding.value).catch(console.error)
  },
  updated(el, binding) {
    if (binding.value !== binding.oldValue) void highlight(el, binding.value).catch(console.error)
  },
  unmounted(el) {
    buttons.get(el)?.remove()
    buttons.delete(el)
    originals.delete(el)
  }
}
