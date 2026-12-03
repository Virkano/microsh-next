import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/contracts'
import { createVueMicroApp } from '@microsh/micro-runtime'
import App from './App.vue'
import { localRoutes, workspacePages } from './page-routes'
import '@microsh/ui/element.css'
import '@microsh/ui/components.css'
import './style.css'

declare global {
  interface Window {
    __POWERED_BY_QIANKUN__?: boolean
  }
}

const lifecycle = createVueMicroApp(({ bridge }) => {
  const app = createApp(App)
  const router = createRouter({
    history: createWebHistory(!window.__POWERED_BY_QIANKUN__ && !import.meta.env.DEV ? import.meta.env.BASE_URL : '/workspace/'),
    routes: localRoutes
  })
  router.beforeEach(to => {
    if (to.name !== 'forbidden' && to.name !== 'not-found' && !bridge.canVisit(`${bridge.routeBase}${to.path}`)) return { name: 'forbidden' }
    return true
  })
  app.provide(hostBridgeKey, bridge)
  app.use(router)
  return app
})

export const { bootstrap, mount, unmount } = lifecycle

if (!window.__POWERED_BY_QIANKUN__) {
  const standaloneBridge: HostBridge = {
    routeBase: '/workspace',
    getSession: () => null,
    getAccess: () => ({ menus: [], routes: workspacePages.map(page => ({
      key: page.path, path: `/workspace${page.path}`, title: page.path,
      appName: 'workspace', menu: !page.path.includes(':')
    })), roles: [], permissions: ['*:*:*'] }),
    canVisit: () => true,
    hasPermission: () => true,
    async navigate(path) {
      if (!path.startsWith('/') || path.startsWith('//')) throw new Error('只能导航到站内地址')
      location.assign(path)
    }
  }
  void mount({ container: document.body, bridge: standaloneBridge })
}
