import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import type { AppManifest } from '@microsh/contracts'
import { canVisit, matchesRoute } from '@microsh/access'
import { currentAccess, currentSession, isDemoMode } from './session'
import LoginView from './pages/LoginView.vue'
import MicroAppView from './pages/MicroAppView.vue'
import NotFoundView from './pages/NotFoundView.vue'
import ForbiddenView from './pages/ForbiddenView.vue'
import { shellPages } from './page-routes'

export function safeDestination(raw: unknown, manifest: AppManifest): string {
  const fallback = currentAccess.value.routes.find(route => route.menu)?.path || '/forbidden'
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return fallback

  try {
    const url = new URL(raw, location.origin)
    if (url.origin !== location.origin) return fallback
    const allowed = manifest.apps.some(app => url.pathname === app.routeBase || url.pathname.startsWith(`${app.routeBase}/`)) || shellPages.some(page => matchesRoute(page.path, url.pathname))
    return allowed ? `${url.pathname}${url.search}${url.hash}` : fallback
  } catch {
    return fallback
  }
}

export function createAppRouter(manifest: AppManifest) {
  for (const page of shellPages) {
    if (manifest.apps.some(app => page.path === app.routeBase || page.path.startsWith(`${app.routeBase}/`))) {
      throw new Error(`主应用页面与子应用路由冲突：${page.path}`)
    }
  }
  const routes: RouteRecordRaw[] = [
    { path: '/', redirect: () => currentAccess.value.routes.find(route => route.menu)?.path || '/forbidden' },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/forbidden', name: 'forbidden', component: ForbiddenView },
    ...shellPages.map(page => ({
      path: page.path,
      name: `shell:${page.path}`,
      component: page.load
    })),
    ...manifest.apps.map(app => ({
      path: `${app.routeBase}/:pathMatch(.*)*`,
      name: `micro:${app.name}`,
      component: MicroAppView,
      props: { definition: app }
    })),
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
  ]

  const router = createRouter({ history: createWebHistory(), routes })
  router.beforeEach(to => {
    if (to.name === 'login') {
      return currentSession.value ? safeDestination(to.query.redirect, manifest) : true
    }
    if (!currentSession.value) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.name?.toString().startsWith('micro:')) {
      if (to.path === manifest.apps.find(app => app.routeBase === to.path)?.routeBase) {
        if (isDemoMode) return true
        return currentAccess.value.routes.find(route => route.path.startsWith(`${to.path}/`) && route.menu)?.path || '/forbidden'
      }
      // Child apps own their page list: they distinguish an unknown page (404)
      // from an existing page without a RuoYi grant (403) using HostBridge.
    }
    if (to.name?.toString().startsWith('shell:') && !isDemoMode && !canVisit(currentAccess.value, to.path)) return { name: 'forbidden' }
    return true
  })
  return router
}
