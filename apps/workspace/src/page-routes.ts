import type { RouteRecordRaw } from 'vue-router'
import { discoverPages } from '@microsh/core'

/** 子应用只从自身的 views 目录生成页面路由。 */
export const workspacePages = discoverPages(import.meta.glob('./views/**/*.vue'))
for (const page of workspacePages) {
  if (page.path === '/') throw new Error(`页面路径由子应用框架保留：${page.path}`)
}

export const localRoutes: RouteRecordRaw[] = [
  { path: '/', redirect: '/overview' },
  ...workspacePages.map((page) => ({
    path: page.path,
    name: `workspace:${page.path}`,
    component: page.load
  })),
  // 兜底记录只负责识别未知路径，不包含异常页内容。
  { path: '/:pathMatch(.*)*', name: 'not-found', component: { render: () => null } }
]
