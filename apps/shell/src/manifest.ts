import { inject, type InjectionKey } from 'vue'
import type { AppDefinition, AppManifest } from '@microsh/core'

export const manifestKey: InjectionKey<AppManifest> = Symbol('appManifest')

export async function loadManifest(): Promise<AppManifest> {
  const filename = import.meta.env.DEV ? '/apps.dev.json' : '/apps.json'
  const response = await fetch(filename, { cache: 'no-store' })
  if (!response.ok) throw new Error(`应用清单加载失败：HTTP ${response.status}`)

  const data: unknown = await response.json()
  if (!data || typeof data !== 'object' || !('apps' in data) || !Array.isArray(data.apps)) {
    throw new Error('应用清单格式错误')
  }

  const names = new Set<string>()
  const routes = new Set<string>()
  const apps: AppDefinition[] = data.apps.map((item: unknown) => {
    if (!item || typeof item !== 'object') throw new Error('应用配置格式错误')
    const app = item as Record<string, unknown>
    if (
      typeof app.name !== 'string' ||
      !/^[a-z][a-z0-9-]*$/.test(app.name) ||
      typeof app.title !== 'string' ||
      !app.title ||
      typeof app.routeBase !== 'string' ||
      !/^\/[a-z][a-z0-9-]*$/.test(app.routeBase) ||
      typeof app.entry !== 'string' ||
      !app.entry
    )
      throw new Error('应用配置缺少合法的 name、title、routeBase 或 entry')
    if (names.has(app.name) || routes.has(app.routeBase))
      throw new Error('应用清单存在重复名称或路由')
    names.add(app.name)
    routes.add(app.routeBase)
    return {
      name: app.name,
      title: app.title,
      routeBase: app.routeBase,
      entry: new URL(app.entry, location.origin).href
    }
  })

  return { apps }
}

export function useManifest(): AppManifest {
  const manifest = inject(manifestKey)
  if (!manifest) throw new Error('应用清单未注入')
  return manifest
}
