import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import type { AppManifest } from '@microsh/contracts'
import { currentSession } from './session'
import LoginView from './views/LoginView.vue'
import MicroAppView from './views/MicroAppView.vue'
import NotFoundView from './views/NotFoundView.vue'

export function safeDestination(raw: unknown, manifest: AppManifest): string {
  const fallback = manifest.apps[0]?.routeBase || '/'
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return fallback

  try {
    const url = new URL(raw, location.origin)
    if (url.origin !== location.origin) return fallback
    const allowed = manifest.apps.some(app => url.pathname === app.routeBase || url.pathname.startsWith(`${app.routeBase}/`))
    return allowed ? `${url.pathname}${url.search}${url.hash}` : fallback
  } catch {
    return fallback
  }
}

export function createAppRouter(manifest: AppManifest) {
  const routes: RouteRecordRaw[] = [
    { path: '/', redirect: manifest.apps[0]?.routeBase || '/login' },
    { path: '/login', name: 'login', component: LoginView },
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
    return true
  })
  return router
}
