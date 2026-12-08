import { addCollection } from '@iconify/vue'
import coreIcons from './core.json'

// 入口只注册项目常用图标；服务端菜单使用其他 Remix 图标时再加载完整集合。
let registered = false
let fullLoaded = false
let fullCollectionPromise: Promise<string[]> | undefined
const coreIconNames = Object.keys(coreIcons.icons)
const coreIconSet = new Set(coreIconNames)

export { coreIconNames }

export function ensureRemixIcons(): void {
  if (registered) return
  addCollection(coreIcons)
  registered = true
}

/** 图标选择器打开时才加载全集；多个组件复用同一次请求。 */
export function loadRemixIconNames(): Promise<string[]> {
  ensureRemixIcons()
  fullCollectionPromise ??= import('@iconify-json/ri/icons.json')
    .then(({ default: collection }) => {
      addCollection(collection)
      fullLoaded = true
      return Object.keys(collection.icons)
    })
    .catch((error) => {
      fullCollectionPromise = undefined
      throw error
    })
  return fullCollectionPromise
}

/** 非常用菜单图标在首次出现时按需加载，保持离线部署可用。 */
export function loadRemixIcon(name?: string): Promise<string[]> | undefined {
  ensureRemixIcons()
  if (!name?.startsWith('ri:') || coreIconSet.has(name.slice(3)) || fullLoaded) return
  return loadRemixIconNames()
}
