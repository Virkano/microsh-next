import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/contracts'
import { createVueMicroApp } from '@microsh/micro-runtime'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import DetailView from './views/DetailView.vue'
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
    routes: [
      { path: '/', component: HomeView },
      { path: '/detail/:id', component: DetailView },
      { path: '/:pathMatch(.*)*', redirect: '/' }
    ]
  })
  app.provide(hostBridgeKey, bridge)
  app.use(router)
  return app
})

export const { bootstrap, mount, unmount } = lifecycle

if (!window.__POWERED_BY_QIANKUN__) {
  const standaloneBridge: HostBridge = {
    getSession: () => null,
    async navigate(path) {
      if (!path.startsWith('/') || path.startsWith('//')) throw new Error('只能导航到站内地址')
      location.assign(path)
    }
  }
  void mount({ container: document.body, bridge: standaloneBridge })
}
