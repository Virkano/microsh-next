import type {
  AccessSnapshot,
  AppManifest,
  MenuNode,
  RouteGrant,
  Session
} from '../contracts/index.js'
import { normalizeMenuIcon } from './menu-icon.js'
export { normalizeMenuIcon, ruoyiMenuIconMap } from './menu-icon.js'
export { discoverPages } from './file-routes.js'

/** 主应用只提供自己的页面；子应用页面由权限接口提供，不在主应用维护。 */
export interface ShellPage {
  path: string
}

export interface RuoYiRoute {
  path?: string
  component?: string
  hidden?: boolean
  meta?: { title?: string; icon?: string }
  icon?: string
  children?: RuoYiRoute[]
}

function isExternalUrl(path: string): boolean {
  return /^https?:\/\//i.test(path)
}

function demoMenuTree(grants: RouteGrant[], manifest: AppManifest): MenuNode[] {
  const shellGroups: MenuNode[] = []
  for (const route of grants.filter((item) => item.appName === 'shell' && item.menu)) {
    const base = `/${route.path.split('/').filter(Boolean)[0]}`
    let group = shellGroups.find((item) => item.path === base)
    if (!group) {
      group = { path: base, title: base, icon: normalizeMenuIcon(base.slice(1)), children: [] }
      shellGroups.push(group)
    }
    group.children?.push({ path: route.path, title: route.title, icon: route.icon })
  }
  const childGroups = manifest.apps.flatMap((app) => {
    const children = grants
      .filter((route) => route.appName === app.name && route.menu && route.path !== app.routeBase)
      .map((route) => ({ path: route.path, title: route.title, icon: route.icon }))
    if (children.length)
      return [
        { path: app.routeBase, title: app.title, icon: normalizeMenuIcon('dashboard'), children }
      ]
    return grants.some(
      (route) => route.appName === app.name && route.path === app.routeBase && route.menu
    )
      ? [{ path: app.routeBase, title: app.title, icon: normalizeMenuIcon('dashboard') }]
      : []
  })
  return [...shellGroups, ...childGroups]
}

/** getRouters 已按各父菜单下的 sys_menu.order_num 排序，前端保留该顺序。 */
function backendMenuTree(
  backendRoutes: RuoYiRoute[],
  parent: string,
  visible: boolean,
  shellPaths: ReadonlySet<string>,
  manifest: AppManifest,
  grants: RouteGrant[]
): MenuNode[] {
  const menus: MenuNode[] = []
  for (const backend of backendRoutes) {
    if (typeof backend.path !== 'string') continue
    const show = visible && !backend.hidden
    const title = backend.meta?.title || backend.path.split('/').at(-1) || backend.path
    const icon = normalizeMenuIcon(backend.meta?.icon || backend.icon || 'menu')
    if (isExternalUrl(backend.path)) {
      if (show) menus.push({ path: backend.path, title, icon })
      continue
    }

    const path = `/${[parent, backend.path].join('/').split('/').filter(Boolean).join('/')}`
    const shellPage = shellPaths.has(path)
    const childApp = manifest.apps.find((app) => path.startsWith(`${app.routeBase}/`))
    if (shellPage || (childApp && !backend.children?.length)) {
      grants.push({
        key: shellPage ? `shell:${path}` : `${childApp!.name}:${path}`,
        path,
        appName: shellPage ? 'shell' : childApp!.name,
        title,
        menu: show,
        icon
      })
    }
    const children = backendMenuTree(
      backend.children || [],
      path,
      show,
      shellPaths,
      manifest,
      grants
    )

    if (!show || (!children.length && !shellPage && !childApp)) continue
    if (children.length) {
      // 若依会用不带 meta 的 path="/" 节点包裹根级页面菜单。
      if (path === '/' && !backend.meta?.title) menus.push(...children)
      else menus.push({ path, title, icon, children })
    } else if (shellPage || childApp) {
      menus.push({ path, title, icon })
    }
  }
  return menus
}

export function buildAccess(
  backendRoutes: RuoYiRoute[],
  shellPages: readonly ShellPage[],
  manifest: AppManifest,
  session: Session,
  demo = false
): AccessSnapshot {
  const routes: RouteGrant[] = []
  if (demo) {
    for (const page of shellPages)
      routes.push({
        key: `shell:${page.path}`,
        path: page.path,
        appName: 'shell',
        title: page.path.split('/').at(-1) || '首页',
        menu: true,
        icon: normalizeMenuIcon(page.path.split('/').at(-1))
      })
    for (const app of manifest.apps)
      routes.push({
        key: app.name,
        path: app.routeBase,
        appName: app.name,
        title: app.title,
        menu: true,
        icon: normalizeMenuIcon('dashboard')
      })
    return {
      routes,
      menus: demoMenuTree(routes, manifest),
      roles: session.roles,
      permissions: session.permissions
    }
  }
  const shellPaths = new Set(shellPages.map((page) => page.path))
  const menus = backendMenuTree(backendRoutes, '', true, shellPaths, manifest, routes)
  return { routes, menus, roles: session.roles, permissions: session.permissions }
}

export function matchesRoute(pattern: string, actual: string): boolean {
  const patternParts = pattern.split('/').filter(Boolean)
  const actualParts = actual.split('/').filter(Boolean)
  return (
    patternParts.length === actualParts.length &&
    patternParts.every((part, index) =>
      part.startsWith(':') ? Boolean(actualParts[index]) : part === actualParts[index]
    )
  )
}

export function canVisit(access: AccessSnapshot, path: string): boolean {
  return access.routes.some((route) => matchesRoute(route.path, path))
}

export function hasPermission(access: AccessSnapshot, permission: string): boolean {
  return hasAnyPermission(access.permissions, permission)
}

/** 操作权限和角色判断供路由守卫、按钮以及 Vue 指令共用。 */
export function hasAnyPermission(
  granted: readonly string[],
  required: string | readonly string[]
): boolean {
  const rules = typeof required === 'string' ? [required] : required
  return granted.includes('*:*:*') || rules.some((rule) => granted.includes(rule))
}

export function hasAnyRole(
  granted: readonly string[],
  required: string | readonly string[]
): boolean {
  const rules = typeof required === 'string' ? [required] : required
  return granted.includes('admin') || rules.some((rule) => granted.includes(rule))
}
