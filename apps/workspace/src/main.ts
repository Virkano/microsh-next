import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { setDefaultFileViewerAssetBaseUrl } from '@file-viewer/core/assets'
import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/core'
import { createVueMicroApp } from '@microsh/core/runtime'
import { installUiDirectives } from '@microsh/ui'
import App from './App.vue'
import { localRoutes, workspacePages } from './page-routes'
import { useWorkspaceStore } from './stores/workspace'
import 'virtual:uno.css'
import '@microsh/ui/element.css'
import '@microsh/ui/components.css'
import './style.css'

declare global {
  interface Window {
    __POWERED_BY_QIANKUN__?: boolean
  }
}

// qiankun 开发时主子应用可能跨域；以当前脚本所在域名解析部署基址，避免 Worker 请求落到主应用。
setDefaultFileViewerAssetBaseUrl(new URL(import.meta.env.BASE_URL, import.meta.url))

const lifecycle = createVueMicroApp(({ bridge }) => {
  const app = createApp(App)
  // 子应用只通过桥接接口获取权限，不引用主应用 Store。
  installUiDirectives(app, () => bridge.getAccess())
  const pinia = createPinia()
  useWorkspaceStore(pinia).setAccess(bridge.getAccess())
  const mountedByShell = Boolean(window.__POWERED_BY_QIANKUN__)
  const localPath = (hostPath: string) => {
    const url = new URL(hostPath, location.origin)
    return url.pathname.startsWith(`${bridge.routeBase}/`)
      ? `${url.pathname.slice(bridge.routeBase.length)}${url.search}${url.hash}`
      : '/overview'
  }
  // qiankun 挂载时浏览器地址归主应用所有；子路由只保存自己的页面状态。
  const history = mountedByShell ? createMemoryHistory(`${bridge.routeBase}/`) : createWebHistory(
    !import.meta.env.DEV ? import.meta.env.BASE_URL : (import.meta.env.VITE_STANDALONE_ROUTE_BASE || '/workspace/')
  )
  if (mountedByShell) history.replace(localPath(bridge.getCurrentPath()))
  const router = createRouter({
    history,
    routes: localRoutes
  })
  router.beforeEach(to => {
    if (to.name === 'not-found') {
      void bridge.showException(404)
      return false
    }
    if (!bridge.canVisit(`${bridge.routeBase}${to.path}`)) {
      void bridge.showException(403)
      return false
    }
    return true
  })
  router.onError(error => {
    console.error(error)
    void bridge.showException(500)
  })
  app.config.errorHandler = error => {
    console.error(error)
    void bridge.showException(500)
  }
  app.provide(hostBridgeKey, bridge)
  if (mountedByShell) {
    // 子应用内部导航交给主路由更新地址；主应用菜单和标签跳转时反向同步页面。
    const stopHost = bridge.onPathChange(path => {
      if (!new URL(path, location.origin).pathname.startsWith(`${bridge.routeBase}/`)) return
      const target = localPath(path)
      if (router.currentRoute.value.fullPath !== target) void router.replace(target)
    })
    const stopChild = router.afterEach((to, _from, failure) => {
      if (failure) return
      const target = `${bridge.routeBase}${to.fullPath}`
      if (target !== bridge.getCurrentPath()) void bridge.navigate(target)
    })
    app.onUnmount(() => { stopHost(); stopChild() })
  }
  app.use(pinia)
  app.use(router)
  return app
})

export const { bootstrap, mount, unmount } = lifecycle

if (!window.__POWERED_BY_QIANKUN__) {
  const routeBase = (import.meta.env.VITE_STANDALONE_ROUTE_BASE || '/workspace/').replace(/\/$/, '')
  const shellOrigin = import.meta.env.DEV ? (import.meta.env.VITE_SHELL_ORIGIN || 'http://localhost:3000') : window.location.origin
  const standaloneBridge: HostBridge = {
    routeBase,
    getCurrentPath: () => `${location.pathname}${location.search}${location.hash}`,
    onPathChange: () => () => {},
    getSession: () => null,
    getAccess: () => ({ menus: [], routes: workspacePages.map(page => ({
      key: page.path, path: `${routeBase}${page.path}`, title: page.path,
      appName: 'workspace', menu: !page.path.includes(':')
    })), roles: [], permissions: ['*:*:*'] }),
    canVisit: () => true,
    hasPermission: () => true,
    async navigate(path) {
      if (!path.startsWith('/') || path.startsWith('//')) throw new Error('只能导航到站内地址')
      location.assign(path)
    },
    async showException(status) {
      // 独立开发时异常页仍由主应用提供；生产环境默认与主应用同源。
      location.assign(new URL(`/${status}`, shellOrigin).href)
    }
  }
  void mount({ container: document.body, bridge: standaloneBridge })
}
