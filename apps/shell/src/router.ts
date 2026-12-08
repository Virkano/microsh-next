import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import type { AppManifest } from '@microsh/core'
import { canVisit } from '@microsh/core'
import { currentAccess, currentSession, isDemoMode } from './session'
import LoginView from './pages/LoginView.vue'
import MicroAppView from './pages/MicroAppView.vue'
import ExceptionView from './pages/ExceptionView.vue'
import ReleaseNotesView from './pages/ReleaseNotesView.vue'
import { shellPages } from './page-routes'

export function safeDestination(raw: unknown): string {
  const fallback = currentAccess.value.routes.find((route) => route.menu)?.path || '/403'
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return fallback

  try {
    const url = new URL(raw, location.origin)
    if (url.origin !== location.origin) return fallback
    // 同源未知路径也交给主路由显示 404；只排除登录页以免登录后循环跳转。
    return url.pathname === '/login' ? fallback : `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}

export function createAppRouter(manifest: AppManifest) {
  for (const page of shellPages) {
    if (
      manifest.apps.some(
        (app) => page.path === app.routeBase || page.path.startsWith(`${app.routeBase}/`)
      )
    ) {
      throw new Error(`主应用页面与子应用路由冲突：${page.path}`)
    }
  }
  const routes: RouteRecordRaw[] = [
    {
      path: '/',
      redirect: () => currentAccess.value.routes.find((route) => route.menu)?.path || '/403'
    },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/forbidden', redirect: '/403' },
    {
      path: '/403',
      name: 'forbidden',
      component: ExceptionView,
      props: { status: 403 },
      meta: { title: '访问受限' }
    },
    {
      path: '/404',
      name: 'not-found',
      component: ExceptionView,
      props: { status: 404 },
      meta: { title: '页面不存在' }
    },
    {
      path: '/500',
      name: 'server-error',
      component: ExceptionView,
      props: { status: 500 },
      meta: { title: '页面加载失败' }
    },
    {
      path: '/changes',
      name: 'release-notes',
      component: ReleaseNotesView,
      meta: { title: '更新日志' }
    },
    ...shellPages.map((page) => ({
      path: page.path,
      name: `shell:${page.path}`,
      component: page.load
    })),
    ...manifest.apps.map((app) => ({
      path: `${app.routeBase}/:pathMatch(.*)*`,
      name: `micro:${app.name}`,
      component: MicroAppView,
      props: { definition: app }
    })),
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found-catch',
      component: ExceptionView,
      props: { status: 404 },
      meta: { title: '页面不存在' }
    }
  ]

  const router = createRouter({ history: createWebHistory(), routes })
  router.beforeEach((to) => {
    if (to.name === 'login') {
      return currentSession.value ? safeDestination(to.query.redirect) : true
    }
    if (!currentSession.value) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.name?.toString().startsWith('micro:')) {
      if (to.path === manifest.apps.find((app) => app.routeBase === to.path)?.routeBase) {
        if (isDemoMode) return true
        return (
          currentAccess.value.routes.find(
            (route) => route.path.startsWith(`${to.path}/`) && route.menu
          )?.path || '/403'
        )
      }
      // 子应用自行维护页面列表，并通过 HostBridge 区分不存在的页面（404）
      // 和存在但未获得若依授权的页面（403）。
    }
    if (
      to.name?.toString().startsWith('shell:') &&
      !isDemoMode &&
      !canVisit(currentAccess.value, to.path)
    )
      return { name: 'forbidden' }
    return true
  })
  router.onError((error) => {
    // 懒加载页面发生不可恢复的错误时使用主应用的统一 500 页面。
    console.error(error)
    void router.replace({ name: 'server-error' })
  })
  return router
}
