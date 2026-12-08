import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { setDefaultFileViewerAssetBaseUrl } from '@file-viewer/core/assets'
import { createMemoryHistory, createRouter } from 'vue-router'
import { hostBridgeKey } from '@microsh/core'
import { createVueMicroApp } from '@microsh/core/runtime'
import { installUiDirectives } from '@microsh/ui'
import App from './App.vue'
import { localRoutes } from './page-routes'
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
  const localPath = (hostPath: string) => {
    const url = new URL(hostPath, location.origin)
    return url.pathname.startsWith(`${bridge.routeBase}/`)
      ? `${url.pathname.slice(bridge.routeBase.length)}${url.search}${url.hash}`
      : '/overview'
  }
  // 浏览器地址由主应用管理；子路由只保存当前页面状态。
  const history = createMemoryHistory(`${bridge.routeBase}/`)
  history.replace(localPath(bridge.getCurrentPath()))
  const router = createRouter({
    history,
    routes: localRoutes
  })
  router.beforeEach((to) => {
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
  router.onError((error) => {
    console.error(error)
    void bridge.showException(500)
  })
  app.config.errorHandler = (error) => {
    console.error(error)
    void bridge.showException(500)
  }
  app.provide(hostBridgeKey, bridge)
  // 子应用内部导航交给主路由更新地址；主应用菜单和标签跳转时反向同步页面。
  const stopHost = bridge.onPathChange((path) => {
    if (!new URL(path, location.origin).pathname.startsWith(`${bridge.routeBase}/`)) return
    const target = localPath(path)
    if (router.currentRoute.value.fullPath !== target) void router.replace(target)
  })
  const stopChild = router.afterEach((to, _from, failure) => {
    if (failure) return
    const target = `${bridge.routeBase}${to.fullPath}`
    if (target !== bridge.getCurrentPath()) void bridge.navigate(target)
  })
  app.onUnmount(() => {
    stopHost()
    stopChild()
  })
  app.use(pinia)
  app.use(router)
  return app
})

export const { bootstrap, mount, unmount } = lifecycle

if (!window.__POWERED_BY_QIANKUN__) {
  const routeBase = (import.meta.env.VITE_STANDALONE_ROUTE_BASE || '/workspace/').replace(/\/$/, '')
  const shellOrigin = import.meta.env.DEV
    ? import.meta.env.VITE_SHELL_ORIGIN || 'http://localhost:3000'
    : window.location.origin
  // 直接打开子应用地址时保留页面路径，交回主应用的登录和角色路由守卫。
  // 子应用不再构造全权限桥接对象，避免绕过若依菜单授权。
  const path =
    location.pathname === routeBase || location.pathname.startsWith(`${routeBase}/`)
      ? location.pathname
      : `${routeBase}/overview`
  const destination = new URL(`${path}${location.search}${location.hash}`, shellOrigin)
  if (destination.href === location.href) {
    throw new Error('子应用直访地址与主应用地址相同，请检查 VITE_SHELL_ORIGIN 和部署路由')
  }
  location.replace(destination.href)
}
