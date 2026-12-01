import { createApp } from 'vue'
import App from './App.vue'
import { loadManifest, manifestKey } from './manifest'
import { createAppRouter } from './router'
import { initializeSession } from './session'
import './style.css'

async function start() {
  const manifest = await loadManifest()
  await initializeSession()

  const app = createApp(App)
  app.provide(manifestKey, manifest)
  app.use(createAppRouter(manifest))
  app.mount('#app')
}

start().catch(error => {
  const root = document.querySelector('#app')
  if (root) root.textContent = error instanceof Error ? error.message : '应用启动失败'
  console.error(error)
})
