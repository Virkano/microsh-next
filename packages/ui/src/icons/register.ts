import { addCollection } from '@iconify/vue'
import remixIcons from '@iconify-json/ri/icons.json'

// Bundled Remix collection keeps common menu icons available offline.
let registered = false
export function ensureRemixIcons(): void {
  if (registered) return
  addCollection(remixIcons)
  registered = true
}
