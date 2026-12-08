import { createApp } from 'vue'
import { isHttpError } from '@microsh/core'
import App from './App.vue'
import ExceptionView from './pages/ExceptionView.vue'
import { installUiDirectives } from '@microsh/ui'
import { loadManifest, manifestKey } from './manifest'
import { createAppRouter } from './router'
import { currentAccess, initializeSession, loadAccess } from './session'
import { platformPinia } from './stores/platform'
import 'virtual:uno.css'
import '@microsh/ui/element.css'
import '@microsh/ui/components.css'
import '@microsh/layout/style.css'
import './style.css'
import './styles/admin-pages.css'

async function start() {
  const manifest = await loadManifest()
  await initializeSession()
  await loadAccess(manifest)

  const app = createApp(App)
  // 每次渲染读取当前会话权限，切换账号后不保留旧指令结果。
  installUiDirectives(app, () => currentAccess.value)
  const router = createAppRouter(manifest)
  app.use(platformPinia)
  app.provide(manifestKey, manifest)
  app.use(router)
  app.config.errorHandler = (error) => {
    console.error(error)
    if (router.currentRoute.value.name !== 'server-error') void router.replace('/500')
  }
  app.mount('#app')
}

start().catch((error) => {
  // 请求层已安排跳转登录页，启动阶段不再覆盖成 500 视图。
  if (isHttpError(error) && error.status === 401) return
  const root = document.querySelector('#app')
  console.error(error)
  if (root) {
    // 清单或权限初始化失败时路由尚未创建，直接挂载同一份 500 视图。
    root.replaceChildren()
    createApp(ExceptionView, { status: 500 }).mount(root)
  }
})
