import type { RouteRecordRaw } from 'vue-router'
import { discoverPages } from '@microsh/access'
import ForbiddenView from './pages/ForbiddenView.vue'
import NotFoundView from './pages/NotFoundView.vue'

/** Child routes come only from this app's views directory. */
export const workspacePages = discoverPages(import.meta.glob('./views/**/*.vue'))
for (const page of workspacePages) {
  if (['/', '/forbidden'].includes(page.path)) throw new Error(`页面路径由子应用框架保留：${page.path}`)
}

export const localRoutes: RouteRecordRaw[] = [
  { path: '/', redirect: '/overview' },
  ...workspacePages.map(page => ({ path: page.path, name: `workspace:${page.path}`, component: page.load })),
  { path: '/forbidden', name: 'forbidden', component: ForbiddenView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
]
