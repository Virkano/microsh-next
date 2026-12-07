import { addCollection } from '@iconify/vue'
import remixIcons from '@iconify-json/ri/icons.json'

// 随包提供 Remix 图标集合，使常用菜单图标离线可用。
let registered = false
export function ensureRemixIcons(): void {
  if (registered) return
  addCollection(remixIcons)
  registered = true
}
