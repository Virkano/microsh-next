<script setup lang="ts">
import { MicroApp } from '@qiankunjs/vue'
import { useRouter } from 'vue-router'
import type { AppDefinition, ExceptionStatus, HostBridge } from '@microsh/core'
import { canVisit, hasPermission } from '@microsh/core'
import { useManifest } from '@/manifest'
import { currentAccess, currentSession, isDemoMode } from '@/session'
import MicroAppErrorRedirect from './MicroAppErrorRedirect.vue'

const { definition } = defineProps<{ definition: AppDefinition }>()
const router = useRouter()
const manifest = useManifest()

const bridge: HostBridge = {
  routeBase: definition.routeBase,
  getCurrentPath: () => router.currentRoute.value.fullPath,
  onPathChange: (listener) => router.afterEach((to) => listener(to.fullPath)),
  getSession: () => currentSession.value,
  getAccess: () => currentAccess.value,
  canVisit: (path) => isDemoMode || canVisit(currentAccess.value, path),
  hasPermission: (permission) => hasPermission(currentAccess.value, permission),
  async navigate(path) {
    const url = new URL(path, location.origin)
    const allowed =
      url.origin === location.origin &&
      manifest.apps.some(
        (app) => url.pathname === app.routeBase || url.pathname.startsWith(`${app.routeBase}/`)
      )
    if (!allowed || (!isDemoMode && !canVisit(currentAccess.value, url.pathname)))
      throw new Error('当前角色无权访问目标路由')
    await router.push(`${url.pathname}${url.search}${url.hash}`)
  },
  async showException(status: ExceptionStatus) {
    await router.replace(`/${status}`)
  }
}

const appProps = { bridge }
// Element Plus 将变量定义在 :root；qiankun 的 CSS @scope 会遮蔽这些变量。
// 子应用样式必须使用应用专属根类，避免主子应用之间出现选择器冲突。
const settings = { sandbox: { styleIsolation: false } }
function onMicroAppError(error: Error) {
  console.error(error)
  void bridge.showException(500)
}
</script>

<template>
  <div class="micro-stage">
    <MicroApp
      :key="definition.name"
      :name="definition.name"
      :entry="definition.entry"
      :app-props="appProps"
      :settings="settings"
      auto-set-loading
      auto-capture-error
    >
      <template #loader="{ loading }">
        <div v-if="loading" class="micro-feedback" role="status">
          正在载入 {{ definition.title }}…
        </div>
      </template>
      <template #error-boundary="{ error }">
        <MicroAppErrorRedirect :error="error" @failed="onMicroAppError" />
      </template>
    </MicroApp>
  </div>
</template>
